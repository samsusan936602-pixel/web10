export function tokenError(codes:string[]){
 if(codes.some(c=>['E_WC_01','E_WC_03','E_WC_14'].includes(c)))return 'Secure payment could not initialize. Reload the payment connection and try again.';
 if(codes.some(c=>['E_WC_10','E_WC_18','E_WC_21','E_WC_22'].includes(c)))return 'Secure payment configuration could not be verified. Please contact support.';
 if(codes.includes('E_WC_05'))return 'Check your card number.';
 if(codes.includes('E_WC_06'))return 'Check your card expiry month.';
 if(codes.includes('E_WC_07'))return 'Check your card expiry year.';
 if(codes.includes('E_WC_08'))return 'Check your card expiry date. It must be in the future.';
 if(codes.includes('E_WC_15'))return 'Check your card security code.';
 return 'The payment connection could not complete the request. Please retry or contact support.';
}
