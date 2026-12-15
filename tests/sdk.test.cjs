'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {randomUUID}=require('node:crypto');
const {createShop}=require('../examples/shop/index.cjs');
const {createCalendar}=require('../examples/bookings/index.cjs');
const {client}=require('..');

test('only an in-stock pair in budget is returned and retries do not duplicate a cart line',()=>{
  const shop=createShop();
  assert.deepEqual(shop.search().map(p=>p.id),['sky']);
  const id=randomUUID();
  assert.deepEqual(shop.add(id),{added:true,quantity:1});
  assert.equal(shop.add(id).quantity,1);
  assert.equal(shop.add().quantity,2);
});
test('a visit moves to a free slot and releases its original slot',async()=>{
  const calendar=createCalendar();
  const first=await calendar.reserve('10:00');
  const moved=await calendar.reserve('11:30');
  assert.equal(first.id,moved.id);
  assert.equal(moved.version,2);
  assert.deepEqual((await calendar.availability()).slots.map(s=>s.id),['10:00','15:00']);
  await assert.rejects(calendar.reserve('14:20'),{code:'slot_missing'});
});
test('permissions check uses a read-only request with an isolated transport',async()=>{
  const cab=client({origin:'https://example.test',credential:randomUUID(),transport:async(url,options)=>{
    assert.equal(String(url),'https://example.test/api/v1/client/permissions');
    assert.equal(options.method,'GET');
    return Response.json({scopes:['workspace.read']});
  }});
  assert.deepEqual(await cab.permissions(),{scopes:['workspace.read']});
});
test('shop rejects stale prices and calendar requires confirmation',async()=>{
  const {commerceSandbox,bookingSandbox}=require('..');
  const shop=commerceSandbox({products:[{id:'p',productId:'s',price:1000,scale:2,currency:'RON',name:'A',available:true}]});
  assert.throws(()=>shop.add({requestId:randomUUID(),variantId:'p',productId:'s',quantity:1,confirm:true,
    expectedPrice:{minor:999,scale:2,currency:'RON'}},{sessionId:'a'}),{code:'cart_price_changed'});
  await assert.rejects(bookingSandbox().book({}),{code:'confirmation_required'});
});
