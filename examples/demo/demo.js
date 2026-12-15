'use strict';
const el=id=>document.getElementById(id);
let salon=false;
function node(tag,text,style){
  const n=document.createElement(tag);
  if(text)n.textContent=text;
  if(style)n.className=style;
  return n;
}
function say(text,style){el('chat').append(node('p',text,style));}
function option(text,callback){
  const button=node('button',text);
  button.onclick=()=>run(callback);
  el('choices').append(button);
}
async function request(path){
  const response=await fetch('/'+path,{method:'POST',headers:{'X-CAB-Demo':'1'}});
  if(!response.ok)throw Error('Request failed');
  return response.json();
}
function reset(){
  el('chat').replaceChildren();
  el('choices').replaceChildren();
  el('shop').setAttribute('aria-pressed',String(!salon));
  el('salon').setAttribute('aria-pressed',String(salon));
  el('scene').src=salon?'/salon.webp':'/audio.webp';
  el('tag').textContent=salon?'02   /   APPOINTMENTS':'01   /   COMMERCE';
  document.querySelector('h1').textContent=salon?'Plans changed?':'Find the right pair.';
  el('subtitle').textContent=salon?'Pick another time without a phone call.':'From a budget to a basket, in one chat.';
  say(salon?'When would you like to visit the salon?':'What are you looking for today?');
  if(salon)option('What’s free on Tuesday?',()=>slots());
  else option('Show headphones under 100 RON',search);
}
async function search(){
  el('chat').replaceChildren();
  say('Any headphones under 100 RON?','ask');
  const item=await request('search');
  say('I found a pair in your budget.');
  const product=node('div',null,'product'),img=node('img'),description=node('div');
  img.src='/audio.webp';img.alt='';
  description.append(node('span',item.name),node('small',item.variant+' · In stock'),
    node('strong',(item.price/10**item.scale).toFixed(2)+' '+item.currency));
  product.append(img,description);el('chat').append(product);
  option('Add to cart',async()=>{
    const result=await request('add');
    if(result.added)say('✓  Added to your cart · '+result.quantity+' item','success');
  });
}
async function slots(previous){
  const times=await request('slots');
  el('chat').replaceChildren();
  say(previous?'Can I move my '+previous+' visit?':'What’s free on Tuesday?','ask');
  say('Choose a time for Tuesday, 8 January. All times are local to Bucharest.');
  for(const time of times)option(time,async()=>{
    const visit=await request('reserve/'+encodeURIComponent(time));
    say('✓  '+(previous?'Moved from '+previous+' to ':'Booked for ')+visit.slotId,'success');
    option('Change time',()=>slots(visit.slotId));
  });
}
async function restart(next=salon){
  await request('reset');salon=next;reset();
}
el('shop').onclick=()=>run(()=>restart(false));
el('salon').onclick=()=>run(()=>restart(true));
el('reset').onclick=()=>run(()=>restart());
let busy=false;
async function run(action){
  if(busy)return;
  busy=true;
  el('choices').replaceChildren();
  try{await action();}
  catch{say('Could not complete the demo. Try Reset.');}
  finally{busy=false;}
}
run(()=>restart());
