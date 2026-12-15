'use strict';
const {commerceSandbox}=require('../..');
const {randomUUID}=require('node:crypto');

function createShop(){
  const store=commerceSandbox({products:[
    {id:'sky',productId:'air',name:'Air Studio',variant:'Cloud blue',description:'Headphones',price:8990,currency:'RON',scale:2,available:true,maxQuantity:4},
    {id:'pro',productId:'air',name:'Air Pro',description:'Headphones',price:15900,currency:'RON',scale:2,available:true},
    {id:'mini',productId:'air',name:'Air Mini',description:'Headphones',price:6900,currency:'RON',scale:2,available:false}
  ]});
  function search(){
    return store.catalog({q:'headphones'}).products.filter(p=>p.available && p.currency==='RON' && p.scale===2 && p.price<10000);
  }
  function add(requestId=randomUUID()){
    const item=search()[0];
    return store.add({
      productId:item.productId,variantId:item.id,quantity:1,confirm:true,requestId,
      expectedPrice:{minor:item.price,currency:item.currency,scale:item.scale}
    },{sessionId:'local-demo'});
  }
  return {search,add};
}
module.exports={createShop};
if(require.main===module){
  const shop=createShop();
  console.table(shop.search());
  console.log('Simulated cart:',shop.add());
}
