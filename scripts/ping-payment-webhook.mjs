const headers={Authorization:'Basic '+Buffer.from(process.env.AUTHORIZENET_API_LOGIN_ID+':'+process.env.AUTHORIZENET_TRANSACTION_KEY).toString('base64'),'Content-Type':'application/json'};
const base='https://api.authorize.net/rest/v1/webhooks';
const all=await (await fetch(base,{headers})).json();
const endpoint=all.find(x=>x.url==='https://geranoveltis.com/api/payments/webhook');
if(!endpoint)throw new Error('Endpoint missing');
const url=base+'/'+endpoint.webhookId;
try{
 const inactive=await fetch(url,{method:'PUT',headers,body:JSON.stringify({status:'inactive'})});if(!inactive.ok)throw new Error('Cannot prepare ping');
 const ping=await fetch(url+'/pings',{method:'POST',headers});const text=await ping.text();
 console.log(JSON.stringify({pingHttp:ping.status,delivered:ping.ok,response:text.slice(0,600)}));
}finally{const active=await fetch(url,{method:'PUT',headers,body:JSON.stringify({status:'active'})});console.log('webhookRestoredActive='+active.ok);}
