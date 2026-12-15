'use strict';
const {client}=require('../..');
const credential=process.env.CAB_CLIENT_API_TOKEN;
if(!credential){
  console.error('Set CAB_CLIENT_API_TOKEN on your server or run npm start for the offline demo.');
  process.exitCode=1;
}else{
  const cab=client({origin:'https://ai.cab-it.ro',credential,onError:()=>{}});
  cab.permissions().then(({scopes})=>console.log('Granted scopes:',scopes))
    .catch(error=>{console.error('Permission check failed:',error.status||'network error');process.exitCode=1;});
}
