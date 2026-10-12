const url='https://geranoveltis.com/api/payments/webhook';
const eventTypes=['net.authorize.payment.authcapture.created','net.authorize.payment.void.created','net.authorize.payment.refund.created','net.authorize.payment.fraud.held','net.authorize.payment.fraud.approved','net.authorize.payment.fraud.declined'];
const headers={Authorization:'Basic '+Buffer.from(process.env.AUTHORIZENET_API_LOGIN_ID+':'+process.env.AUTHORIZENET_TRANSACTION_KEY).toString('base64'),'Content-Type':'application/json'};
const base='https://api.authorize.net/rest/v1/webhooks';
try{
 const list=await fetch(base,{headers});if(!list.ok)throw new Error();const data=await list.json();
 const items=Array.isArray(data)?data:data._embedded?.webhooks??data.webhooks??[];
 const existing=items.find(x=>x.url===url);
 const response=await fetch(existing?base+'/'+existing.webhookId:base,{method:existing?'PUT':'POST',headers,body:JSON.stringify({name:'Geranoveltis order events',url,eventTypes,status:'active'})});
 if(!response.ok){console.log('Webhook registration HTTP '+response.status);process.exitCode=1;}else{const result=await response.json();console.log(JSON.stringify({registered:true,status:result.status,id:result.webhookId}));}
}catch{console.log('Webhook registration unavailable');process.exitCode=1;}
