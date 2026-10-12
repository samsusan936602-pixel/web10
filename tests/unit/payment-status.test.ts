import {expect,it} from 'vitest';
import {paymentStatus} from '@/src/components/checkout/payment-status';
it('does not treat an approval response alone as confirmed payment',()=>{
 expect(paymentStatus({responseCode:'1'}).terminal).toBe(false);
 expect(paymentStatus({status:'capturedPendingSettlement'}).message).toContain('Payment confirmed.');
});
it('keeps held payments locked and makes verified declines retryable',()=>{
 expect(paymentStatus({status:'FDSAuthorizedPendingReview'})).toMatchObject({terminal:true,retry:false});
 expect(paymentStatus({status:'declined'})).toMatchObject({terminal:true,retry:true});
});
it('never labels a pending or voided payment successful',()=>{
 expect(paymentStatus({status:'notSubmitted'})).toMatchObject({terminal:true,retry:true});
 expect(paymentStatus({status:'verificationPending'}).terminal).toBe(false);
 expect(paymentStatus({status:'voided'}).message).toContain('voided');
});
