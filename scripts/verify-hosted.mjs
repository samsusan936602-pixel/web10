import {gateway,hostedRequest} from '../server/payments.mjs';
const address={firstName:'Integration',lastName:'Check',address:'123 Main Street',city:'New York',state:'NY',zip:'10001',country:'US'};
try{
 const merchant=await gateway(process.env,'getMerchantDetailsRequest');
 console.log(JSON.stringify({merchantAuthenticated:true,isTestMode:merchant.isTestMode,currencies:merchant.currencies}));
 const response=await gateway(process.env,'getHostedPaymentPageRequest',hostedRequest([{name:'Integration check',unitAmount:1499,quantity:1}],{email:'support@geranoveltis.com',billTo:address,shipTo:address},'check'+Date.now(),'https://geranoveltis.com'));
 console.log(JSON.stringify({tokenCreated:typeof response.token==='string',paymentSubmitted:false}));
}catch{console.log('Hosted token validation failed. No payment submitted.');process.exitCode=1;}
