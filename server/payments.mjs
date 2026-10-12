import { createHmac, timingSafeEqual } from 'node:crypto';
const states=new Set('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY AS GU MP PR VI'.split(' '));
export function validateCustomer(value){
 if(!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email??'')) throw new Error('Enter a valid email address.');
 function address(input,shipping){
  if(!input) throw new Error('Enter a separate US shipping address.');
  const out={};
  for(const key of ['firstName','lastName','address','city','state','zip','country']) out[key]=String(input[key]??'').trim();
  if(['firstName','lastName','address','city','country'].some(k=>!out[k]||out[k].length>60)) throw new Error('Complete all address fields.');
  out.country=out.country.toUpperCase(); out.state=out.state.toUpperCase();
  if(!/^[A-Z]{2}$/.test(out.country)) throw new Error('Use a two-letter country code.');
  if(shipping && out.country!=='US') throw new Error('Shipping is available only to US addresses.');
  if(out.country==='US'){
   if(!states.has(out.state)) throw new Error('US state must use a valid two-letter abbreviation.');
   if(!/^\d{5}(-\d{4})?$/.test(out.zip)) throw new Error('Enter a valid US ZIP code.');
  } else if(!out.zip||out.zip.length>20||out.state.length>40) throw new Error('Enter a valid billing postal code and region.');
  return out;
 }
 return {email:String(value.email).trim().slice(0,255),billTo:address(value.billTo,false),shipTo:address(value.shipTo,true)};
}
export function verifySignature(raw,signature,key){
 if(!/^[a-f\d]{128}$/i.test(key??'')||!/^sha512=[a-f\d]{128}$/i.test(signature??'')) return false;
 const expected=createHmac('sha512',key).update(raw).digest();
 return timingSafeEqual(expected,Buffer.from(signature.slice(7),'hex'));
}
export function hostedRequest(lines,customer,invoice,origin){
 const subtotal=lines.reduce((sum,line)=>sum+line.unitAmount*line.quantity,0),shipping=subtotal>=7500?0:795;
 const setting=(settingName,value)=>({settingName,settingValue:JSON.stringify(value)});
 return {transactionRequest:{transactionType:'authCaptureTransaction',amount:((subtotal+shipping)/100).toFixed(2),order:{invoiceNumber:invoice},lineItems:{lineItem:lines.map((l,i)=>({itemId:String(i+1),name:l.name.slice(0,31),quantity:l.quantity,unitPrice:(l.unitAmount/100).toFixed(2) }))},tax:{amount:'0.00',name:'Tax'},shipping:{amount:(shipping/100).toFixed(2),name:'US shipping'},customer:{email:customer.email},billTo:customer.billTo,shipTo:customer.shipTo},hostedPaymentSettings:{setting:[
 setting('hostedPaymentReturnOptions',{showReceipt:false,url:origin+'/checkout/success/',cancelUrl:origin+'/cart/'}),
 setting('hostedPaymentButtonOptions',{text:'Pay'}),
 setting('hostedPaymentPaymentOptions',{cardCodeRequired:true,showCreditCard:true,showBankAccount:false}),
 setting('hostedPaymentBillingAddressOptions',{show:true,required:true}),
 setting('hostedPaymentShippingAddressOptions',{show:false,required:false}),
 setting('hostedPaymentCustomerOptions',{showEmail:false,requiredEmail:true,addPaymentProfile:false}),
 setting('hostedPaymentIFrameCommunicatorUrl',{url:origin+'/payment-communicator.html'})
 ]}};
}
export class GatewayRejected extends Error {
 constructor(code){super('Payment request was rejected before a transaction was created.');this.code=/^E\d+$/.test(code??'')?code:'E_UNKNOWN';}
}
export async function gateway(env,operation,params={}){
 const response=await fetch('https://api.authorize.net/xml/v1/request.api',{method:'POST',headers:{'content-type':'application/json'},signal:AbortSignal.timeout(20000),body:JSON.stringify({[operation]:{merchantAuthentication:{name:env.AUTHORIZENET_API_LOGIN_ID,transactionKey:env.AUTHORIZENET_TRANSACTION_KEY},...params}})});
 const result=JSON.parse((await response.text()).replace(/^\uFEFF/,''));
 if(response.ok&&operation==='createTransactionRequest'&&result.messages?.resultCode==='Error'&&!result.transactionResponse)throw new GatewayRejected(result.messages?.message?.[0]?.code);
 if(!response.ok||(result.messages?.resultCode!=='Ok'&&!(operation==='createTransactionRequest'&&result.transactionResponse))) throw new Error('Payment service unavailable. Please try again.');
 return result;
}
