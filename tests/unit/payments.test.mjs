// @vitest-environment node
import { expect, it, vi } from 'vitest';
import { createHmac } from 'node:crypto';
import { validateCustomer, verifySignature, hostedRequest, gateway, GatewayRejected } from '../../server/payments.mjs';
it('distinguishes authoritative no-transaction rejection from an unknown network outcome',async()=>{
 const env={AUTHORIZENET_API_LOGIN_ID:'test',AUTHORIZENET_TRANSACTION_KEY:'test'};
 vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,text:async()=>JSON.stringify({messages:{resultCode:'Error',message:[{code:'E00117',text:'Field validation error'}]}})}));
 try{await expect(gateway(env,'createTransactionRequest',{})).rejects.toBeInstanceOf(GatewayRejected);
 vi.mocked(fetch).mockRejectedValue(new Error('connection lost'));await expect(gateway(env,'createTransactionRequest',{})).rejects.not.toBeInstanceOf(GatewayRejected);
 }finally{vi.unstubAllGlobals();}
});
const address = { firstName:'Test',lastName:'Buyer',address:'123 Main St',city:'New York',state:'NY',zip:'10001',country:'US' };
it('rejects invalid US state independently of the cart',()=>{
 expect(()=>validateCustomer({email:'test@example.com',billTo:{...address,state:'New York'},shipTo:address})).toThrow(/two-letter/);
});
it('verifies raw webhook bytes and rejects modified bytes',()=>{
 const key='ab'.repeat(64), raw=Buffer.from('{"id":1}');
 const signature='sha512='+createHmac('sha512',key).update(raw).digest('hex');
 expect(verifySignature(raw,signature,key)).toBe(true);
 expect(verifySignature(Buffer.from('{}'),signature,key)).toBe(false);
});
it('uses canonical cents, zero tax, unique invoice and hosted card collection',()=>{
 const req=hostedRequest([{name:'Binder',unitAmount:3499,quantity:2}],{email:'test@example.com',billTo:address,shipTo:address},'order123','https://geranoveltis.com');
 expect(req.transactionRequest.amount).toBe('77.93');
 expect(req.transactionRequest.tax.amount).toBe('0.00');
 expect(req.transactionRequest.payment).toBeUndefined();
 expect(req.transactionRequest.order.invoiceNumber).toBe('order123');
});
