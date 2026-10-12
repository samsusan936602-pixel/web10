import {DatabaseSync} from 'node:sqlite';
import {gateway} from '../server/payments.mjs';
const db=new DatabaseSync('/var/lib/geranoveltis-payments/payments.sqlite',{readOnly:true});
console.log('LOCAL_ORDERS',JSON.stringify(db.prepare('SELECT reference,amount,expires,transaction_id,status FROM orders ORDER BY rowid DESC LIMIT 15').all().map(r=>({reference:r.reference,amount:r.amount/100,preparedAt:new Date(r.expires-900000).toISOString(),transactionId:r.transaction_id,status:r.status}))));
console.log('LOCAL_EVENTS',JSON.stringify(db.prepare('SELECT id,type,transaction_id,done FROM events ORDER BY rowid DESC LIMIT 10').all()));
try{
 const r=await gateway(process.env,'getUnsettledTransactionListRequest',{paging:{limit:50,offset:1}});
 console.log('GATEWAY_RECENT',JSON.stringify((r.transactions??[]).map(t=>({transactionId:t.transId,time:t.submitTimeUTC,status:t.transactionStatus,amount:t.settleAmount,reference:t.invoiceNumber}))));
}catch{console.log('GATEWAY_RECENT_QUERY_FAILED');}
