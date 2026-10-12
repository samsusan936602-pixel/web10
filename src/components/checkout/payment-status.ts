export function paymentStatus(result: {status?:string;responseCode?:string|number}) {
  const status=result.status;
  if(status==='notSubmitted')return {message:'Your payment was not submitted. Re-enter your payment details and try again, or contact support if this continues.',terminal:true,retry:true};
  if(status==='settledSuccessfully')return {message:'Payment confirmed and settled. Your order has been received.',terminal:true,retry:false};
  if(status==='capturedPendingSettlement')return {message:'Payment confirmed. Your order has been received.',terminal:true,retry:false};
  if(status==='authorizedPendingCapture')return {message:'Your payment has been authorized and is awaiting completion. Please do not pay again.',terminal:true,retry:false};
  if(['underReview','FDSPendingReview','FDSAuthorizedPendingReview'].includes(status??'')||String(result.responseCode)==='4')return {message:'Your payment is being reviewed. Please do not submit another payment.',terminal:true,retry:false};
  if(status==='declined'||String(result.responseCode)==='2')return {message:'Your bank did not approve the payment. Try another card or contact your bank.',terminal:true,retry:true};
  if(status==='error'||String(result.responseCode)==='3')return {message:'We could not process the payment. Check your card details and try again.',terminal:true,retry:true};
  if(status==='voided')return {message:'This payment has been voided. Contact support about your order.',terminal:true,retry:false};
  if(status==='refundPendingSettlement'||status==='refundSettledSuccessfully')return {message:'A refund has been recorded for this payment. Contact support for details.',terminal:true,retry:false};
  return {message:String(result.responseCode)==='1'?'Payment approved. Your order confirmation is being verified.':'Your payment is being verified. Please do not submit another payment.',terminal:false,retry:false};
}
