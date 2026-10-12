// @vitest-environment node
import {expect,it,vi} from 'vitest';
import {createHmac} from 'node:crypto';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createPaymentServer} from '../../server/payment-server.mjs';
it('returns the order status verified by a webhook when a subsequent gateway query is unavailable',async()=>{
 const directory=mkdtempSync(join(tmpdir(),'webhook-status-')),catalog=join(directory,'catalog.json');
 writeFileSync(catalog,JSON.stringify({currency:'usd',items:[{variantId:'binder',name:'Binder',unitAmount:3499,maxQuantity:5}]}));
 const key='ab'.repeat(64);let reference='',offline=false,status='capturedPendingSettlement';
 const app=createPaymentServer({env:{AUTHORIZENET_API_LOGIN_ID:'test',AUTHORIZENET_TRANSACTION_KEY:'test',AUTHORIZENET_WEBHOOK_SIGNATURE_KEY:key,PAYMENT_EVENT_LOG_PATH:join(directory,'events.ndjson'),CHECKOUT_CATALOG_PATH:catalog},call:async()=>{if(offline)throw new Error('network');return {transaction:{transId:'123456789',order:{invoiceNumber:reference},authAmount:'42.94',transactionStatus:status,responseCode:1}};}});
 const a={firstName:'Test',lastName:'Buyer',address:'123 Main St',city:'New York',state:'NY',zip:'10001',country:'US'};
 const headers={origin:'https://geranoveltis.com'};
 const order=await app.handle({method:'POST',path:'/api/payments/prepare',headers,rawBody:Buffer.from(JSON.stringify({lines:[{variantId:'binder',quantity:1}],customer:{email:'test@example.com',billTo:a,shipTo:a}}))});
 reference=order.body.reference;
 const rawBody=Buffer.from(JSON.stringify({notificationId:'verified-event',eventType:'net.authorize.payment.authcapture.created',payload:{id:'123456789'}}));
 const signature='sha512='+createHmac('sha512',key).update(rawBody).digest('hex');
 expect((await app.handle({method:'POST',path:'/api/payments/webhook',rawBody,headers:{'x-anet-signature':signature}})).status).toBe(200);
 await app.drain();offline=true;
 const result=await app.handle({method:'POST',path:'/api/payments/verify',headers,rawBody:Buffer.from(JSON.stringify({reference,access:order.body.access}))});
 expect(result).toMatchObject({status:200,body:{status:'capturedPendingSettlement'}});
 const now=Date.now();const clock=vi.spyOn(Date,'now').mockReturnValue(now+360000);
 try{
  const stale=await app.handle({method:'POST',path:'/api/payments/verify',headers,rawBody:Buffer.from(JSON.stringify({reference,access:order.body.access}))});
  expect(stale).toMatchObject({status:202,body:{status:'verificationPending'}});
  offline=false;status='settledSuccessfully';await app.reconcile();offline=true;
  const settled=await app.handle({method:'POST',path:'/api/payments/verify',headers,rawBody:Buffer.from(JSON.stringify({reference,access:order.body.access}))});
  expect(settled).toMatchObject({status:200,body:{status:'settledSuccessfully'}});
 }finally{clock.mockRestore();}
});
it('returns health and rejects removed payment APIs',async()=>{
 const app=createPaymentServer();
 expect((await app.handle({method:'GET',path:'/api/health'})).status).toBe(200);
 expect((await app.handle({method:'POST',path:'/api/stripe/webhook'})).status).toBe(404);
 expect((await app.handle({method:'GET',path:'/api/checkout/config'})).status).toBe(404);
});
it('submits only a nonce and prevents duplicate charge calls',async()=>{
 const directory=mkdtempSync(join(tmpdir(),'payment-unit-')),catalog=join(directory,'catalog.json');
 writeFileSync(catalog,JSON.stringify({currency:'usd',items:[{variantId:'binder',name:'Binder',unitAmount:3499,maxQuantity:5}]}));
 let charges=0;const app=createPaymentServer({env:{AUTHORIZENET_API_LOGIN_ID:'test',AUTHORIZENET_TRANSACTION_KEY:'test',PAYMENT_EVENT_LOG_PATH:join(directory,'events.ndjson'),CHECKOUT_CATALOG_PATH:catalog},call:async(env,operation,input)=>{
  if(operation==='createTransactionRequest'){charges++;expect(input.transactionRequest.payment.opaqueData.dataValue).toBe('single-use-test-nonce');expect(input.transactionRequest.amount).toBe('42.94');return {transactionResponse:{responseCode:'2',transId:'0'}};}
  throw new Error('Unexpected operation');
 }});
 const a={firstName:'Test',lastName:'Buyer',address:'123 Main St',city:'New York',state:'NY',zip:'10001',country:'US'};
 const headers={origin:'https://geranoveltis.com'};
 const prepared=await app.handle({method:'POST',path:'/api/payments/prepare',headers,rawBody:Buffer.from(JSON.stringify({lines:[{variantId:'binder',quantity:1}],customer:{email:'test@example.com',billTo:a,shipTo:a}}))});
 expect(prepared.status).toBe(201);
 const rawBody=Buffer.from(JSON.stringify({...prepared.body,opaqueData:{dataDescriptor:'COMMON.ACCEPT.INAPP.PAYMENT',dataValue:'single-use-test-nonce'}}));
 expect((await app.handle({method:'POST',path:'/api/payments/charge',headers,rawBody})).body.responseCode).toBe('2');
 expect((await app.handle({method:'POST',path:'/api/payments/charge',headers,rawBody})).status).toBe(202);
 expect(charges).toBe(1);
});
it('rejects invalid webhook signatures and acknowledges authentic non-payment events',async()=>{
 const key='ab'.repeat(64),app=createPaymentServer({env:{AUTHORIZENET_WEBHOOK_SIGNATURE_KEY:key}}),rawBody=Buffer.from('{"eventType":"test"}');
 expect((await app.handle({method:'POST',path:'/api/payments/webhook',rawBody})).status).toBe(401);
 const signature='sha512='+createHmac('sha512',key).update(rawBody).digest('hex');
 expect((await app.handle({method:'POST',path:'/api/payments/webhook',rawBody,headers:{'x-anet-signature':signature}})).status).toBe(200);
});
