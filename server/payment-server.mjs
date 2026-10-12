import {createServer} from 'node:http';
import {mkdirSync,appendFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {randomBytes} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {loadCatalog,resolveCheckoutLines} from './checkout/catalog.mjs';
import {parseCheckoutRequest} from './checkout/policy.mjs';
import {gateway,hostedRequest,validateCustomer,verifySignature,GatewayRejected} from './payments.mjs';
const origin='https://geranoveltis.com';
const events=new Set(['net.authorize.payment.authcapture.created','net.authorize.payment.void.created','net.authorize.payment.refund.created','net.authorize.payment.fraud.held','net.authorize.payment.fraud.approved','net.authorize.payment.fraud.declined']);
export function createPaymentServer({env=process.env,call=gateway}={}){
 let db;
 function database(){
  if(!db){mkdirSync(dirname(env.PAYMENT_EVENT_LOG_PATH),{recursive:true,mode:0o700});db=new DatabaseSync(join(dirname(env.PAYMENT_EVENT_LOG_PATH),'payments.sqlite'));db.exec('CREATE TABLE IF NOT EXISTS orders (reference TEXT PRIMARY KEY, access TEXT, amount INTEGER, expires INTEGER, transaction_id TEXT, status TEXT); CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY, type TEXT, transaction_id TEXT, done INTEGER DEFAULT 0)');}
  if(!db.prepare('PRAGMA table_info(orders)').all().some(c=>c.name==='request'))db.exec('ALTER TABLE orders ADD COLUMN request TEXT');
  if(!db.prepare('PRAGMA table_info(orders)').all().some(c=>c.name==='verified_at'))db.exec('ALTER TABLE orders ADD COLUMN verified_at INTEGER DEFAULT 0');
  return db;
 }
 function log(record){appendFileSync(env.PAYMENT_EVENT_LOG_PATH,JSON.stringify({receivedAt:new Date().toISOString(),...record})+'\n',{mode:0o600});}
 async function confirm(transactionId,reference){
  if(!/^\d{1,30}$/.test(transactionId)) throw new Error('Invalid transaction');
  const {transaction:t}=await call(env,'getTransactionDetailsRequest',{transId:transactionId});
  const order=database().prepare('SELECT * FROM orders WHERE reference=? OR transaction_id=?').get(t?.order?.invoiceNumber??'',String(t?.refTransId??''));
  if(String(t?.transId)!==transactionId)throw new Error('Transaction identity mismatch');
  const invoice=order?.reference;
  const refund=String(t?.transactionStatus).startsWith('refund');
  if(order?.transaction_id&&!refund&&order.transaction_id!==transactionId)throw new Error('Order already linked to another transaction');
  if(!order || (reference&&reference!==invoice)||(!refund&&Math.round(Number(t.authAmount)*100)!==order.amount)||(refund&&Math.round(Number(t.authAmount)*100)>order.amount)) throw new Error('Unmatched transaction');
  const allowed=['capturedPendingSettlement','settledSuccessfully','authorizedPendingCapture','declined','voided','refundPendingSettlement','refundSettledSuccessfully','underReview','FDSPendingReview','FDSAuthorizedPendingReview'];
  const status=allowed.includes(t.transactionStatus)?t.transactionStatus:'verificationPending';
  database().prepare('UPDATE orders SET transaction_id=?,status=?,verified_at=? WHERE reference=?').run(refund?order.transaction_id:transactionId,status,Date.now(),invoice);
  log({eventType:'transaction.verified',transactionId,merchantReference:invoice,responseCode:t.responseCode,amount:order.amount/100,status});
  return {status,reference:invoice};
 }
 let working=false;
 let reconciling=false;
 async function reconcile(){
  if(reconciling)return;reconciling=true;
  try{
   const orders=database().prepare("SELECT reference,transaction_id FROM orders WHERE transaction_id IS NOT NULL AND status NOT IN ('declined','voided','refundSettledSuccessfully') AND verified_at<? ORDER BY verified_at LIMIT 20").all(Date.now()-300000);
   for(const order of orders){try{await confirm(order.transaction_id,order.reference);}catch{ /* Keep last verified state; never infer a failed payment from a network error. */ }}
  }finally{reconciling=false;}
 }
 async function drain(){
  if(working)return;working=true;
  try{for(const event of database().prepare('SELECT * FROM events WHERE done=0 LIMIT 10').all()){
   try{const result=await confirm(event.transaction_id);log({eventType:event.type,transactionId:event.transaction_id,merchantReference:result.reference,status:result.status});db.prepare('UPDATE events SET done=1 WHERE id=?').run(event.id);}catch{ /* Retry transaction verification; never persist raw gateway responses. */ }
  }}catch{ /* Storage will be retried on the next interval. */ }finally{working=false;}
 }
 async function handle({method,path,headers={},rawBody=Buffer.alloc(0)}){
  if(method==='GET'&&path==='/api/health')return {status:200,body:{ok:true}};
  if(method==='GET'&&path==='/api/payments/config'){
   try{const merchant=await call(env,'getMerchantDetailsRequest');if(merchant.isTestMode||!merchant.publicClientKey)throw new Error();return {status:200,body:{apiLoginId:env.AUTHORIZENET_API_LOGIN_ID,clientKey:merchant.publicClientKey}};}catch{return {status:503,body:{error:'Payment is temporarily unavailable.'}};}
  }
  if(method==='POST'&&path==='/api/payments/webhook'){
   if(!verifySignature(rawBody,headers['x-anet-signature'],env.AUTHORIZENET_WEBHOOK_SIGNATURE_KEY))return {status:401,body:{error:'Invalid signature'}};
   try{const event=JSON.parse(rawBody.toString());if(events.has(event.eventType)&&typeof event.notificationId==='string'&&/^\d{1,30}$/.test(String(event.payload?.id))){database().prepare('INSERT OR IGNORE INTO events(id,type,transaction_id) VALUES (?,?,?)').run(event.notificationId,event.eventType,String(event.payload.id));setTimeout(()=>void drain(),0);}return {status:200,body:{received:true}};}catch{return {status:400,body:{error:'Invalid event'}};}
  }
  if(method!=='POST'||!['/api/payments/prepare','/api/payments/charge','/api/payments/verify'].includes(path))return {status:404,body:{error:'Not found'}};
  if(headers.origin!==origin)return {status:403,body:{error:'Request not allowed'}};
  if(!env.AUTHORIZENET_API_LOGIN_ID||!env.AUTHORIZENET_TRANSACTION_KEY||!env.PAYMENT_EVENT_LOG_PATH)return {status:503,body:{error:'Payment is temporarily unavailable.'}};
  let data;try{data=JSON.parse(rawBody.toString());}catch{return {status:400,body:{error:'Invalid request'}};}
  if(path==='/api/payments/charge'){
   const order=database().prepare('SELECT * FROM orders WHERE reference=? AND access=?').get(String(data.reference??''),String(data.access??''));
   if(!order)return {status:404,body:{error:'Order not found'}};
   if(order.expires<Date.now())return {status:410,body:{error:'Your payment session has expired. Start checkout again.'}};
   const opaque=data.opaqueData;
   if(!opaque||opaque.dataDescriptor!=='COMMON.ACCEPT.INAPP.PAYMENT'||typeof opaque.dataValue!=='string'||opaque.dataValue.length>4096||opaque.dataValue.length<10)return {status:422,body:{error:'Please enter your payment details again.'}};
   if(database().prepare("UPDATE orders SET status='processing' WHERE reference=? AND status='awaitingPayment'").run(order.reference).changes!==1)return {status:202,body:{status:order.status,message:'Your payment is being verified. Please do not submit another payment.'}};
   try{
    const transactionRequest=JSON.parse(order.request);
    const request={transactionType:transactionRequest.transactionType,amount:transactionRequest.amount,payment:{opaqueData:{dataDescriptor:opaque.dataDescriptor,dataValue:opaque.dataValue}},...transactionRequest};
    const r=await call(env,'createTransactionRequest',{transactionRequest:request});const t=r.transactionResponse;const code=String(t?.responseCode??'3');const id=String(t?.transId??'');
    const status=code==='1'?'verificationPending':code==='4'?'underReview':code==='2'?'declined':'error';
    database().prepare('UPDATE orders SET transaction_id=?,status=?,request=NULL WHERE reference=?').run(/^\d+$/.test(id)&&id!=='0'?id:null,status,order.reference);
    log({eventType:'payment.response',transactionId:id,merchantReference:order.reference,responseCode:code,amount:order.amount/100,status});
    let verified=status;if(code==='1'){try{verified=(await confirm(id,order.reference)).status;}catch{ /* Webhook or status polling will verify. */ }}
    return {status:200,body:{responseCode:code,status:verified,transactionId:id}};
   }catch(error){
    if(error instanceof GatewayRejected){database().prepare("UPDATE orders SET status='notSubmitted',request=NULL WHERE reference=?").run(order.reference);log({eventType:'payment.notSubmitted',merchantReference:order.reference,amount:order.amount/100,status:'notSubmitted',reason:error.code});return {status:200,body:{status:'notSubmitted'}};}
    database().prepare("UPDATE orders SET status='verificationPending' WHERE reference=?").run(order.reference);return {status:202,body:{status:'verificationPending',message:'Your payment is being verified. Please do not submit another payment.'}};
   }
  }
  if(path==='/api/payments/verify'){
   const order=database().prepare('SELECT * FROM orders WHERE reference=? AND access=?').get(String(data.reference??''),String(data.access??''));
   if(!order)return {status:404,body:{error:'Order not found'}};
   try{return {status:200,body:await confirm(String(data.transactionId??order.transaction_id??''),order.reference)}}catch{
    // A webhook worker may already have verified the transaction before this poll.
    const saved=database().prepare('SELECT status,transaction_id,verified_at FROM orders WHERE reference=?').get(order.reference);
    if(saved?.transaction_id&&saved.verified_at>Date.now()-60000&&['capturedPendingSettlement','settledSuccessfully','authorizedPendingCapture','declined','voided','refundPendingSettlement','refundSettledSuccessfully','underReview','FDSPendingReview','FDSAuthorizedPendingReview'].includes(saved.status))return {status:200,body:{status:saved.status,reference:order.reference,verifiedAt:saved.verified_at,source:'recentVerification'}};
    return {status:202,body:{status:'verificationPending'}};
   }
  }
  let customer,lines;
  try{customer=validateCustomer(data.customer);}catch(error){return {status:422,body:{error:error.message}};}
  try{const parsed=parseCheckoutRequest(data);const ids=new Set();for(const l of parsed.lines){if(ids.has(l.variantId))throw new Error();ids.add(l.variantId);}lines=resolveCheckoutLines(loadCatalog(env.CHECKOUT_CATALOG_PATH),parsed.lines);}catch{return {status:400,body:{error:'Please review the items and quantities in your cart.'}};}
  const reference=randomBytes(10).toString('hex'),access=randomBytes(24).toString('hex'),expires=Date.now()+15*60000;
  const request=hostedRequest(lines,customer,reference,origin);
  try{database().prepare('INSERT INTO orders(reference,access,amount,expires,status,request) VALUES (?,?,?,?,?,?)').run(reference,access,Math.round(Number(request.transactionRequest.amount)*100),expires,'awaitingPayment',JSON.stringify(request.transactionRequest));return {status:201,body:{reference,access,expiresAt:expires}};}catch{return {status:502,body:{error:'Payment is temporarily unavailable. Please try again.'}};}
 }
 return {handle,drain,reconcile};
}
function run(){
 const app=createPaymentServer();
 createServer(async(req,res)=>{
  try{
   const path=new URL(req.url,'http://localhost').pathname;
   const chunks=[];let length=0;for await(const chunk of req){length+=chunk.length;if(length>32768){res.writeHead(413);res.end();return;}chunks.push(chunk);}
   const result=await app.handle({method:req.method,path,headers:req.headers,rawBody:Buffer.concat(chunks)});
   res.writeHead(result.status,{'content-type':'application/json','cache-control':'no-store'});res.end(JSON.stringify(result.body));
  }catch{res.writeHead(503,{'content-type':'application/json'});res.end('{"error":"Payment is temporarily unavailable."}');}
 }).listen(3101,'127.0.0.1');setInterval(()=>void app.drain(),30000).unref();
 setInterval(()=>void app.reconcile().catch(()=>console.error('Payment reconciliation temporarily unavailable')),60000).unref();
 void app.reconcile().catch(()=>console.error('Payment reconciliation temporarily unavailable'));
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)run();
