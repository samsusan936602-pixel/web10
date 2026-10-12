import {createHmac} from 'node:crypto';
const raw=JSON.stringify({eventType:'integration.signature-check'});
const signature='sha512='+createHmac('sha512',process.env.AUTHORIZENET_WEBHOOK_SIGNATURE_KEY).update(raw).digest('hex');
for(const [label,sig] of [['valid',signature],['invalid','sha512='+'0'.repeat(128)]]){
 const r=await fetch('https://geranoveltis.com/api/payments/webhook',{method:'POST',headers:{'content-type':'application/json','x-anet-signature':sig},body:raw});console.log(label+' signature HTTP '+r.status);
 if(r.status!==(label==='valid'?200:401))process.exitCode=1;
}
