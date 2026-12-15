'use strict';

const {isDeepStrictEqual}=require('node:util');
const {createHmac,randomUUID,timingSafeEqual}=require('node:crypto');
const bookingOperations=['availability','book','reschedule','cancel'];
const bookingReads=['availability','lookup'];
const identifier=value=>typeof value==='string'&&value.trim().length>0&&value.length<=200;
const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const bookingFailure=(code,status)=>Object.assign(new Error(code),{code,status});
const shopError=(code,status)=>Object.assign(new Error(code),{code,status});
const shopPrice=value=>record(value)&&Number.isSafeInteger(value.minor)&&value.minor>=0&&
  Number.isInteger(value.scale)&&value.scale>=0&&value.scale<=4&&/^[A-Z]{3}$/.test(value.currency);
function shopOrder(body){
  if(!record(body)||body.confirm!==true||!identifier(body.requestId)||!identifier(body.variantId)||
    !identifier(body.productId)||!Number.isInteger(body.quantity)||body.quantity<1||body.quantity>99||!shopPrice(body.expectedPrice)){
    throw shopError('invalid_cart_request',422);
  }
  const {requestId,variantId,productId,quantity,expectedPrice:{minor,currency,scale}}=body;
  const order={requestId,variantId,productId,quantity,expectedPrice:{minor,currency,scale}};
  if(body.parameters!==undefined){
    try{
      if(!record(body.parameters))throw Error();
      const json=JSON.stringify(body.parameters,(key,value)=>{
        if(['__proto__','constructor','prototype'].includes(key))throw Error();
        return value;
      });
      if(json.length>4096)throw Error();
      order.parameters=JSON.parse(json);
      if(!record(order.parameters))throw Error();
    }catch{throw shopError('invalid_cart_request',422);}
  }
  return order;
}
function commerceSandbox({products=[]}={}){
  if(!Array.isArray(products)||products.length>10000)throw new TypeError('Invalid shop fixtures');
  const items=new Map();
  for(const product of structuredClone(products)){
    if(!record(product)||!identifier(product.id)||!identifier(product.productId)||!identifier(product.name)||items.has(product.id))
      throw new TypeError('Invalid shop fixture');
    items.set(product.id,product);
  }
  const carts=new Map();
  const words=value=>String(value||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
  return Object.freeze({
    catalog({q='',variant='',limit=30}={}){
      const filters=words(q).trim().split(/\s+/).filter(Boolean);
      const rows=variant?[items.get(variant)].filter(Boolean):[...items.values()].filter(item=>{
        const content=words([item.name,item.sku,item.variant,item.description,...(item.attributes||[]).map(attribute=>attribute.value)].join(' '));
        return filters.every(term=>content.includes(term));
      });
      return {products:structuredClone(rows.slice(0,Math.max(1,Math.min(100,Number(limit)||30))))};
    },
    add(body,{sessionId}={}){
      const order=shopOrder(body);
      if(!identifier(sessionId))throw shopError('cart_session_required',403);
      const session=carts.get(sessionId)||{lines:new Map(),requests:new Map()};
      const previous=session.requests.get(order.requestId);
      if(previous){
        if(!isDeepStrictEqual(previous.order,order))throw shopError('cart_conflict',409);
        return {...previous.result};
      }
      const product=items.get(order.variantId);
      if(!product||product.productId!==order.productId||product.available!==true)throw shopError('cart_unavailable',409);
      const price={minor:product.price,currency:product.currency,scale:product.scale};
      if(!isDeepStrictEqual(price,order.expectedPrice))throw shopError('cart_price_changed',409);
      const quantity=(session.lines.get(product.id)||0)+order.quantity;
      if(product.maxQuantity&&quantity>product.maxQuantity)throw shopError('cart_unavailable',409);
      session.lines.set(product.id,quantity);
      const result={added:true,quantity};
      session.requests.set(order.requestId,{order,result});
      carts.set(sessionId,session);
      return {...result};
    },
    cart(sessionId){
      return Array.from(carts.get(sessionId)?.lines||[],([variantId,quantity])=>({variantId,quantity}));
    }
  });
}

const shopOperations=['products','recommend','compare','stock','cart','check'];
function commerceCatalog({search,find,map=row=>row,availability}={}){
  if([search,find,map].some(handler=>typeof handler!=='function')||availability!==undefined&&typeof availability!=='function')
    throw new TypeError('Expected catalog search, exact variant lookup and optional mapping and availability functions');
  const validId=value=>identifier(value)&&value.length<=180&&value===value.trim()&&!/\p{Cc}/u.test(value);
  return async(input={},context={})=>{
    const raw=input instanceof URLSearchParams?Object.fromEntries(input):input;
    if(!record(raw))throw shopError('invalid_catalog_query',422);
    const {q='',variant='',budget='',currency='',operation='check'}=raw;
    const limit=typeof raw.limit==='string'&&/^\d{1,3}$/.test(raw.limit)?Number(raw.limit):raw.limit??30;
    const onlyInStock=raw.onlyInStock===true||raw.onlyInStock==='1';
    if(typeof q!=='string'||q.length>120||variant!==''&&(!identifier(variant)||variant.length>180)||
      typeof budget!=='string'||budget&&!/^\d{1,13}(?:[.,]\d{1,4})?$/.test(budget)||typeof currency!=='string'||currency&&!/^[A-Z]{3}$/.test(currency)||
      !shopOperations.includes(operation)||!Number.isInteger(limit)||limit<1||limit>100||
      ![undefined,false,true,'0','1'].includes(raw.onlyInStock))throw shopError('invalid_catalog_query',422);
    const criteria={q,variant,budget,currency,operation,limit,onlyInStock};
    const source=variant?await find(variant,criteria,context):await search(criteria,context);
    if(!variant&&!Array.isArray(source))throw shopError('invalid_catalog_result',502);
    const rows=variant?(source==null?[]:[source]):source.slice(0,limit);
    const products=await Promise.all(rows.map(async row=>{
      const item=await map(row,criteria,context);
      if(item==null)return null;
      if(!record(item)||!validId(item.id)||!validId(item.productId)||!identifier(item.name))
        throw shopError('invalid_catalog_result',502);
      if(variant&&item.id!==variant)return null;
      const status=availability&&(onlyInStock||operation==='stock'||operation==='cart')?
        await availability(item,row,criteria,context):null;
      if(status==null)return item;
      if(typeof status==='boolean')return {...item,available:status};
      if(!record(status)||!Object.hasOwn(status,'available')||![true,false,null].includes(status.available)||
        status.maxQuantity!==undefined&&(!Number.isInteger(status.maxQuantity)||status.maxQuantity<1||status.maxQuantity>999)||
        status.requiresSelection!==undefined&&typeof status.requiresSelection!=='boolean')throw shopError('invalid_catalog_result',502);
      const {available,maxQuantity,requiresSelection}=status;
      return {...item,available,...(maxQuantity!==undefined&&{maxQuantity}),...(requiresSelection!==undefined&&{requiresSelection})};
    }));
    return {products:[...new Map(products.filter(item=>item&&(!onlyInStock||item.available===true)).map(item=>[item.id,item])).values()]};
  };
}
function instant(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/i.test(value))return NaN;
  const day=value.slice(0,10),local=new Date(day);
  return Number.isFinite(local.getTime())&&local.toISOString().slice(0,10)===day?Date.parse(value):NaN;
}
const interval=value=>record(value)&&instant(value.start)<instant(value.end);
const overlaps=(first,second)=>instant(first.start)<instant(second.end)&&instant(second.start)<instant(first.end);
const slot=value=>interval(value)&&identifier(value.id);

function bookingFlow({mode='conversation',fields=[]}={}){
  if(!['conversation','form'].includes(mode)||!Array.isArray(fields)||fields.length>20)throw new TypeError('Invalid booking flow');
  const previous=new Map();
  const inputs=fields.map(field=>{
    if(!record(field)||!identifier(field.id)||!/^[a-z][a-z0-9_-]{0,47}$/i.test(field.id)||previous.has(field.id)||
      !identifier(field.label)||!['text','email','tel','textarea','select','checkbox','switch','radio','date','time','number','datetime-local'].includes(field.type??'text')){
      throw new TypeError('Invalid booking field');
    }
    const type=field.type??'text';
    const operations=field.operations??['book'];
    if(!Array.isArray(operations)||!operations.length||operations.some(operation=>!bookingOperations.includes(operation))){
      throw new TypeError('Invalid booking field operations');
    }
    const input={id:field.id,label:field.label,type,required:field.required===true,operations:[...new Set(operations)]};
    for(const key of ['placeholder','help']){
      if(field[key]!==undefined){
        if(!identifier(field[key]))throw new TypeError('Invalid booking field '+key);
        input[key]=field[key];
      }
    }
    if(field.purpose!==undefined){
      if(!['service','location','resource','customerName','dateFrom','dateTo','timeFrom','timeTo'].includes(field.purpose)){
        throw new TypeError('Invalid booking field purpose');
      }
      input.purpose=field.purpose;
    }
    if(type==='select'||type==='radio'){
      if(!Array.isArray(field.options)||!field.options.length||field.options.length>50)throw new TypeError('Invalid booking field options');
      const values=new Set();
      input.options=field.options.map(option=>{
        if(!record(option)||!identifier(option.value)||!identifier(option.label)||values.has(option.value))throw new TypeError('Invalid booking field option');
        values.add(option.value);
        return {value:option.value,label:option.label};
      });
    }
    if(field.showWhen!==undefined){
      const rule=field.showWhen;
      const source=record(rule)&&previous.get(rule.field);
      const valid=source?.options?source.options.some(option=>option.value===rule.equals):
        ['checkbox','switch'].includes(source?.type)&&typeof rule.equals==='boolean';
      if(!valid||!input.operations.every(operation=>source.operations.includes(operation))){
        throw new TypeError('Invalid booking field condition');
      }
      input.showWhen={field:rule.field,equals:rule.equals};
    }
    previous.set(input.id,input);
    return input;
  });
  return {mode,fields:inputs};
}

function makeBookingRunner(handlers,{assistant,simulated,flow,authorize}){
  if(!record(handlers))throw new TypeError('Booking handlers are required');
  return Object.freeze(Object.fromEntries([...bookingOperations,'lookup'].map(operation=>[operation,async(input={},options={})=>{
    const {confirm,requestId,signal,visitor,browser,purpose}=options;
    if(!record(input))throw new TypeError('Booking input must be an object');
    if(!bookingReads.includes(operation)&&(confirm!==true||!identifier(requestId)))throw bookingFailure('confirmation_required',422);
    if(operation==='lookup'&&!['book','reschedule','cancel'].includes(purpose))throw bookingFailure('denied',403);
    const handler=handlers[operation];
    if(typeof handler!=='function')throw bookingFailure('booking_handler_missing',501);
    signal?.throwIfAborted();
    if(authorize)await authorize(operation,signal,purpose);
    signal?.throwIfAborted();
    const result=await handler.call(handlers,input,{operation,assistant,simulated,requestId,signal,visitor,browser,purpose,flow:structuredClone(flow)});
    if(operation==='availability'){
      if(!Array.isArray(result?.slots)||!result.slots.every(slot)||new Set(result.slots.map(item=>item.id)).size!==result.slots.length){
        throw bookingFailure('invalid_booking_result',502);
      }
    }else if(operation==='lookup'){
      if(!Array.isArray(result?.bookings)||!result.bookings.every(item=>interval(item)&&identifier(item.reference))||
        new Set(result.bookings.map(item=>item.reference)).size!==result.bookings.length)throw bookingFailure('invalid_booking_result',502);
    }else if(!identifier(result?.id)||!['pending',operation==='cancel'?'cancelled':'confirmed'].includes(result.state)){
      throw bookingFailure('invalid_booking_result',502);
    }
    if(authorize&&bookingReads.includes(operation))await authorize(operation,signal,purpose);
    return result;
  }])));
}

/** In-memory reference adapter. Pass fixture handlers to simulate a different CRM contract. */
function bookingSandbox({slots=[],bookings=[],handlers={},flow,timeZone='UTC',now=Date.now}={}){
  if(!Array.isArray(slots)||!slots.every(slot)||new Set(slots.map(item=>item.id)).size!==slots.length||
    !Array.isArray(bookings)||typeof now!=='function')throw new TypeError('Invalid booking fixtures');
  new Intl.DateTimeFormat('en',{timeZone});
  const inventory=structuredClone(slots).sort((a,b)=>instant(a.start)-instant(b.start));
  const schedule=new Map(),requests=new Map();
  let sequence=0;
  const bySlot=new Map(inventory.map(item=>[item.id,item]));
  for(const item of structuredClone(bookings)){
    const reserved=bySlot.get(item.slotId);
    if(!identifier(item.id)||!reserved||schedule.has(item.id)||!['pending','confirmed','cancelled'].includes(item.state??'confirmed')){
      throw new TypeError('Invalid booking fixture');
    }
    schedule.set(item.id,{...item,start:reserved.start,end:reserved.end,
      resourceId:reserved.resourceId??null,locationId:reserved.locationId??null,state:item.state??'confirmed',version:item.version??1});
  }
  const sameResource=(first,second)=>first.resourceId!=null||second.resourceId!=null?
    first.resourceId===second.resourceId:(first.locationId??null)===(second.locationId??null);
  const occupied=(item,except)=>[...schedule.values()].some(entry=>entry.id!==except&&
    entry.state!=='cancelled'&&sameResource(item,entry)&&overlaps(item,entry));
  function available(item,except){
    if(!item)throw bookingFailure('slot_missing',404);
    if(instant(item.start)<now()||occupied(item,except))throw bookingFailure('slot_busy',409);
    return item;
  }
  function change(operation,input,{requestId}){
    const prior=requests.get(requestId);
    if(prior){
      if(prior.operation!==operation||!isDeepStrictEqual(prior.input,input))throw bookingFailure('conflict',409);
      return structuredClone(prior.result);
    }
    const original=operation==='book'?null:schedule.get(input.id);
    if(operation!=='book'&&(!original||original.customerId!==input.customerId))throw bookingFailure('booking_missing',404);
    if(input.version!==undefined&&original?.version!==input.version)throw bookingFailure('conflict',409);
    if(original?.state==='cancelled'&&operation!=='cancel')throw bookingFailure('conflict',409);
    const target=operation==='cancel'?null:available(bySlot.get(input.slotId),original?.id);
    if(target&&input.serviceId!==undefined&&(target.serviceId!==undefined||target.serviceIds)&&
      target.serviceId!==input.serviceId&&!target.serviceIds?.includes(input.serviceId))throw bookingFailure('slot_missing',404);
    const savedInput=structuredClone(input);
    let id=original?.id;
    if(!id)do{id='booking-'+(++sequence);}while(schedule.has(id));
    const result=target?{
      ...original,id,reference:original?.reference??id,slotId:target.id,start:target.start,end:target.end,
      resourceId:target.resourceId??null,locationId:target.locationId??null,serviceId:input.serviceId??target.serviceId,
      customerId:input.customerId,browserId:input.browserId??original?.browserId,
      customerName:input.customerName??original?.customerName,metadata:savedInput.metadata??original?.metadata,
      state:'confirmed',version:(original?.version??0)+1
    }:original.state==='cancelled'?original:{...original,state:'cancelled',version:original.version+1};
    schedule.set(id,result);
    requests.set(requestId,{operation,input:savedInput,result});
    return structuredClone(result);
  }
  const fixtureHandlers={
    availability(input){
      const {start,end,serviceId,resourceId,locationId,cursor=0,limit=50}=input;
      if((start!==undefined&&!Number.isFinite(instant(start)))||(end!==undefined&&!Number.isFinite(instant(end)))||
        (start!==undefined&&end!==undefined&&!interval(input))||!Number.isSafeInteger(cursor)||cursor<0||
        !Number.isInteger(limit)||limit<1||limit>200)throw bookingFailure('invalid_booking_query',422);
      const earliest=Math.max(now(),start===undefined?-Infinity:instant(start)),latest=end===undefined?Infinity:instant(end);
      const matches=inventory.filter(item=>instant(item.start)>=earliest&&instant(item.end)<=latest&&
        (serviceId===undefined||item.serviceId===serviceId||item.serviceIds?.includes(serviceId))&&
        (resourceId===undefined||item.resourceId===resourceId)&&(locationId===undefined||item.locationId===locationId)&&!occupied(item));
      return {slots:structuredClone(matches.slice(cursor,cursor+limit)),timeZone,
        nextCursor:cursor+limit<matches.length?cursor+limit:null};
    },
    lookup(input,{visitor,browser,purpose}){
      const customerId=visitor?.id??input.customerId;
      const browserId=purpose==='book'?browser?.id??input.browserId:undefined;
      if(!identifier(customerId)&&!identifier(browserId))throw bookingFailure('denied',403);
      const {customerName,dateFrom,timeFrom}=input.criteria??{};
      const formatter=new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
      const matches=[...schedule.values()].filter(item=>{
        if(item.state==='cancelled'||(customerId?item.customerId!==customerId:item.browserId!==browserId))return false;
        if(customerName&&item.customerName?.toLowerCase()!==customerName.toLowerCase())return false;
        const parts=Object.fromEntries(formatter.formatToParts(new Date(item.start)).map(part=>[part.type,part.value]));
        return (!dateFrom||dateFrom===[parts.year,parts.month,parts.day].join('-'))&&
          (!timeFrom||timeFrom===parts.hour+':'+parts.minute);
      });
      return {bookings:structuredClone(matches.map(item=>({...item,reference:item.reference??item.id}))),timeZone};
    },
    book:(input,context)=>change('book',input,context),
    reschedule:(input,context)=>change('reschedule',input,context),
    cancel:(input,context)=>change('cancel',input,context)
  };
  if(!record(handlers))throw new TypeError('Invalid fixture handlers');
  return makeBookingRunner({...fixtureHandlers,...handlers},{simulated:true,flow:bookingFlow(flow)});
}

const manifestSkills={
  orderStatus:{id:'order',fields:['path','fields','instructions'],requires:[]},
  estimate:{id:'estimate',label:'Calculează o estimare',fields:['label','source','selection','serviceIds','fallback'],requires:['services-list']},
  webSearch:{id:'web-search',label:'Căutare pe internet',fields:['label','domains'],requires:[]},
  language:{id:'language',label:'Schimbarea limbii',fields:['languages','defaultLanguage','autoDetect','showSelector'],requires:[]}
};

function requestedSkills(setup){
  return Object.entries(manifestSkills).flatMap(([name,spec])=>{
    const options=setup[name];
    if(options===undefined)return [];
    if(!options||typeof options!=='object'||Array.isArray(options))throw new TypeError(name+' must be an object');
    const {enabled,...settings}=options;
    if(enabled!==undefined&&typeof enabled!=='boolean')throw new TypeError(name+'.enabled must be a boolean');
    if(Object.keys(settings).some(field=>!spec.fields.includes(field)))throw new TypeError('Unknown '+name+' option');
    return [{...spec,enabled,settings}];
  });
}

/** Use this client from your application's server. Store the credential in private configuration. */
function client({origin,credential,transport=fetch,onError=defaultError}){
  const base=new URL(origin);
  if(base.href!==base.origin+'/'||base.protocol!=='https:'&&!(base.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(base.hostname)))throw new TypeError('Invalid CAB AI API origin');
  if(typeof credential!=='string'||!credential)throw new TypeError('A CAB AI credential is required');
  function fail(status,code){
    const error=Object.assign(new Error(code),{status,code});
    onError?.(error);
    throw error;
  }
  async function request(path,{method='GET',query={},body,binary,key,raw=false,documentOptions,signal}={}){
    const url=new URL('/api/v1/'+path,base);
    for(const [name,value] of Object.entries(query))if(value!==undefined&&value!==null)url.searchParams.set(name,String(value));
    const headers={authorization:'Bearer '+credential};
    if(documentOptions)headers['x-cab-document-options']=encodeURIComponent(JSON.stringify(documentOptions));
    if(key)headers['idempotency-key']=key;
    if(binary!==undefined)headers['content-type']='application/octet-stream';
    else if(body!==undefined)headers['content-type']='application/json';
    const payload=binary??(body===undefined?undefined:JSON.stringify(body));
    const response=await transport(url,{method,headers,body:payload,redirect:'error',credentials:'omit',...(signal&&{signal})});
    if(!response.ok){
      const problem=await response.json().catch(()=>({}));
      const code=typeof problem?.error==='string'&&/^[a-zA-Z0-9._-]{1,60}$/.test(problem.error)?problem.error:'requestFailed';
      fail(response.status,code);
    }
    return raw?response:response.json();
  }
  const segment=encodeURIComponent;
  const read=(resource,query)=>request('client/'+resource,{query});
  const action=(operation,body)=>request('client/actions/'+operation,{method:'POST',body});
  const assistantPath=id=>'assistants/'+segment(id);
  const changeAssistant=(id,operation,body)=>request(assistantPath(id)+'/actions/'+segment(operation),{method:'POST',body});
  const shopSettings=(id,{signal}={})=>request(assistantPath(id)+'/shop/settings',{signal});
  async function configureShop(id,patch,{revision,catalogRevision,publish=false,signal}={}){
    if(!record(patch)||Object.keys(patch).some(key=>!['source','operations'].includes(key)))throw new TypeError('Invalid shop patch');
    if(revision===undefined||catalogRevision===undefined){
      const current=await shopSettings(id,{signal});
      revision??=current.revision;
      catalogRevision??=current.catalogRevision;
    }
    return request(assistantPath(id)+'/shop/settings',{method:'PATCH',body:{...patch,revision,catalogRevision,publish},signal});
  }
  const tool=(name,query)=>request('workspace-tools/'+name,{query});
  const toolWrite=(name,assistant,body)=>request('workspace-tools/'+name,{method:'POST',query:{assistant},body});
  const toolUpload=(name,assistant,binary,query)=>request('workspace-tools/'+name,{method:'POST',query:{assistant,...query},binary});
  const uploadDocument=(assistant,name,binary,documentOptions)=>request('workspace-tools/document-upload',{method:'POST',query:{assistant,name},binary,documentOptions});
  const setLiveMessaging=(assistant,enabled,confirm)=>toolWrite('live-settings',assistant,{enabled:enabled?1:0,confirm});
  const manageConnection=(assistant,body)=>toolWrite('connection',assistant,body);
  const syncCatalog=(assistant,items,revision,confirm)=>toolUpload('catalog-upload',assistant,JSON.stringify(items),{format:'json',revision,confirm:confirm===true?'yes':confirm});
  const bookingBrowsers=new WeakMap();
  function bookingSite(origin){
    const site=new URL(origin);
    if(site.origin!==origin||site.protocol!=='https:'&&!(site.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(site.hostname))){
      throw new TypeError('Use the exact origin of the widget website');
    }
    return site;
  }
  function bookingBrowserSession(assistant,{origin,cookie='',path='/'}){
    const site=bookingSite(origin);
    if(!identifier(assistant)||typeof cookie!=='string'||typeof path!=='string'||!/^\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]*$/.test(path)){
      throw new TypeError('Invalid booking browser session');
    }
    const sign=(...values)=>createHmac('sha256',credential)
      .update(JSON.stringify(['booking-browser-v1',assistant,site.origin,...values])).digest('base64url');
    const name='cab_booking_'+sign('cookie').slice(0,16);
    const token=cookie.split(';').map(part=>part.trim()).find(part=>part.startsWith(name+'='))?.slice(name.length+1);
    const match=/^([\da-f-]{36})\.(\d{10})\.([\w-]{43})$/.exec(token||'');
    const lifetime=30*24*60*60,now=Math.floor(Date.now()/1000);
    const valid=match&&+match[2]>now&&+match[2]<=now+lifetime&&
      timingSafeEqual(Buffer.from(match[3]),Buffer.from(sign('session',match[1],match[2])));
    const id=valid?match[1]:randomUUID();
    const browser=Object.freeze({id});
    bookingBrowsers.set(browser,{assistant,origin:site.origin});
    if(valid)return {browser};
    const expires=String(now+lifetime),value=[id,expires,sign('session',id,expires)].join('.');
    return {browser,setCookie:name+'='+value+'; Max-Age='+lifetime+'; Path='+path+'; HttpOnly; SameSite=Lax'+
      (site.protocol==='https:'?'; Secure':'')};
  }
  function bookingAdapter(assistant,handlers,{flow,widgetOrigin}={}){
    if(!identifier(assistant))throw new TypeError('An assistant ID is required');
    const path=assistantPath(assistant)+'/booking';
    const authorize=(operation,signal,purpose)=>bookingReads.includes(operation)?
      request(path,{query:{operation:operation==='lookup'?purpose:operation,lookup:operation==='lookup'?1:undefined,widgetOrigin},signal}):
      request(path+'/authorize',{method:'POST',body:{operation,widgetOrigin},signal});
    return makeBookingRunner(handlers,{assistant,simulated:false,authorize,flow:bookingFlow(flow)});
  }
  function bookingWidget(assistant,handlers,{origin,flow}={}){
    const site=bookingSite(origin);
    const adapter=bookingAdapter(assistant,handlers,{flow,widgetOrigin:site.origin});
    return async(body,{visitor,browser,signal}={})=>{
      if(body?.assistant!==assistant||![...bookingOperations,'lookup'].includes(body.operation))throw bookingFailure('denied',403);
      const {operation,input,confirm,requestId,purpose}=body;
      const binding=bookingBrowsers.get(browser);
      const device=binding?.assistant===assistant&&binding.origin===site.origin?browser:undefined;
      const verified=identifier(visitor?.id);
      const checkingExisting=operation==='lookup'&&purpose==='book';
      if(['reschedule','cancel','lookup'].includes(operation)&&!verified&&!(checkingExisting&&device))throw bookingFailure('denied',403);
      const result=await adapter[operation](input,{confirm,requestId,signal,visitor,browser:device,purpose:operation==='lookup'?purpose:undefined});
      if(operation==='availability')return {
        slots:result.slots.map(({id,start,end,label,serviceId,serviceLabel,resourceId,resourceLabel,locationId,locationLabel})=>
          ({id,start,end,label,serviceId,serviceLabel,resourceId,resourceLabel,locationId,locationLabel})),
        timeZone:result.timeZone,nextCursor:result.nextCursor
      };
      if(operation==='lookup'){
        const owned=checkingExisting?result.bookings.filter(item=>verified?item.customerId===visitor.id:item.browserId===device.id):result.bookings;
        const bookings=checkingExisting&&!verified?[]:owned.map(({reference,start,end,label,serviceLabel,locationLabel})=>
          ({reference,start,end,label,serviceLabel,locationLabel}));
        return {bookings,timeZone:result.timeZone,...(checkingExisting&&{existing:owned.length>0})};
      }
      return {state:result.state,...(identifier(result.reference)&&{reference:result.reference})};
    };
  }
  function orderStatusLookup(assistant,handler,{origin,path}={}){
    const site=bookingSite(origin);
    if(typeof handler!=='function'||typeof path!=='string'||!/^\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\/?$/.test(path))throw new TypeError('An order lookup handler and local path are required');
    const endpoint=assistantPath(assistant)+'/order-status';
    const authorize=(signal,ticket)=>request(endpoint,{query:{origin:site.origin,path,ticket},signal});
    return async(body,{requestOrigin,customerId,signal}={})=>{
      if(requestOrigin!==site.origin||body?.assistant!==assistant||!identifier(customerId))throw shopError('denied',403);
      const ticket=body.ticket;
      if(ticket!==undefined&&!identifier(ticket)||ticket===undefined&&!identifier(body.reference))throw shopError('invalid',422);
      const grant=await authorize(signal,ticket);
      if(grant.authorized!==true)throw shopError('denied',403);
      const identifiers=ticket?grant.identifiers:{reference:body.reference.trim()};
      if(!record(identifiers))throw shopError('denied',403);
      const {reference}=identifiers;
      const row=await handler({reference,identifiers,customerId,signal});
      if(!row||row.customerId!==customerId||reference!==undefined&&row.reference!==reference||!identifier(row.status))throw shopError('order_unavailable',404);
      if(ticket){
        // The adapter explicitly selects visitor-facing facts. Never forward the source record.
        const details=row.details??{};
        if(!record(details)||Buffer.byteLength(JSON.stringify(details))>6000)throw shopError('invalid_order_details',422);
        return request(endpoint+'/answer',{method:'POST',signal,body:{origin:site.origin,path,ticket,status:row.status.trim(),details}});
      }
      await authorize(signal);
      return {status:row.status.trim()};
    };
  }
  function commerceCart(assistant,handler,{origin}={}){
    const site=bookingSite(origin);
    if(typeof handler!=='function')throw new TypeError('An add-to-cart handler is required');
    return async(body,{requestOrigin,sessionId,signal,storeContext}={})=>{
      if(!identifier(sessionId)||requestOrigin!==site.origin||body?.assistant!==assistant||typeof body.version!=='string')throw shopError('denied',403);
      const order=shopOrder(body);
      await request(assistantPath(assistant)+'/shop/cart',{method:'POST',body:{origin:site.origin,version:body.version},signal});
      const result=await handler(order,{sessionId,signal,...(storeContext!==undefined&&{storeContext})});
      if(result?.added!==true)throw shopError('cart_unavailable',409);
      let cartUrl;
      if(typeof result.cartUrl==='string'){
        try{const url=new URL(result.cartUrl,site.origin);if(url.origin===site.origin&&!url.username&&!url.password)cartUrl=url.href;}catch{/* Invalid merchant link. */}
      }
      return {added:true,...(cartUrl&&{cartUrl})};
    };
  }
  async function applyConfiguration(id,setup,checkpoint){
    const {actions=[],faq=[],documents=[],websiteFaq,liveMessaging,connections=[],catalog,booking,commerce,shop,publish=false}=setup;
    const skills=requestedSkills(setup);
    const configuration=()=>read('configuration',{assistant:id});
    let current=await configuration();
    let updated=false,step=0;
    async function apply(work){
      step++;
      if(checkpoint&&step<=checkpoint.completed)return;
      await work();
      if(checkpoint)await checkpoint.advance(step);
    }
    function checkSkillAccess(){
      const granted=new Set((current.skills||[]).map(skill=>skill.id));
      if(skills.some(({id,requires})=>!granted.has(id)||requires.some(key=>!granted.has(key))))fail(403,'denied');
    }
    async function applyAction(operation,settings){
      await changeAssistant(id,operation,{...settings,revision:current.revision});
      current=await configuration();
      updated=true;
    }
    if(skills.length)checkSkillAccess();
    for(const {operation,settings={}} of actions){
      if(['createBot','deleteBot','publish','restore'].includes(operation))throw new TypeError('Use the explicit SDK method for '+operation);
      await apply(async()=>{
        if(operation==='instructions'&&current.instructions===settings.instructions)return;
        if(operation==='temperament'&&current.tone===settings.tone)return;
        if(operation==='bind'&&settings.mode==='add'&&current.domains?.find(site=>site.id===settings.website)?.bound)return;
        const parameters=operation==='skills'?{catalogRevision:current.skillCatalogRevision,...settings}:settings;
        await applyAction(operation,parameters);
      });
    }
    for(const skill of skills){
      await apply(async()=>{
        checkSkillAccess();
        const saved=current.skillConfiguration?.[skill.id];
        const changes=Object.fromEntries(Object.entries(skill.settings).filter(([,value])=>value!==undefined));
        if(!saved&&skill.enabled===false&&!Object.keys(changes).length)return;
        if(saved&&Object.entries(changes).every(([key,value])=>JSON.stringify(saved[key])===JSON.stringify(value)))return;
        await applyAction('skillSetup',{skill:skill.id,...changes,label:changes.label??saved?.label??skill.label});
      });
    }
    const activation=new Map(skills.filter(skill=>skill.enabled!==undefined).map(skill=>[skill.id,skill.enabled]));
    if(activation.size)await apply(async()=>{
      checkSkillAccess();
      if(!current.skills.some(skill=>activation.has(skill.id)&&skill.active!==activation.get(skill.id)))return;
      const enable=current.skills.filter(skill=>activation.get(skill.id)??skill.active).map(skill=>skill.id);
      await applyAction('skills',{catalogRevision:current.skillCatalogRevision,enable});
    });
    if(booking!==undefined)await apply(async()=>{
      if(!record(booking))throw new TypeError('booking must be an object');
      const saved=current.skillConfiguration?.['calendar-link'];
      if(booking.enabled===false?!saved:saved&&Object.entries(booking).every(([key,value])=>JSON.stringify(saved[key])===JSON.stringify(value)))return;
      await applyAction('skillSetup',{...booking,skill:'calendar-link'});
    });
    if(commerce!==undefined)await apply(async()=>{
      if(!record(commerce))throw new TypeError('commerce must be an object');
      const saved=current.skillConfiguration?.shop;
      const endpoint=commerce.endpoint&&new URL(commerce.endpoint).href;
      const same=saved&&Object.entries(commerce).every(([key,value])=>JSON.stringify(saved[key])===JSON.stringify(key==='endpoint'?endpoint:value));
      if(commerce.provider==='catalog'&&!saved){
        if(commerce.cart!=='custom')return;
        const catalogCart=current.skillConfiguration?.cart;
        if(catalogCart?.cartMethod==='api'&&['shopOrigin','cartPath','cartParameters'].every(key=>
          commerce[key]===undefined||isDeepStrictEqual(commerce[key],catalogCart[key])))return;
      }else if(same)return;
      await applyAction('skillSetup',{...commerce,skill:'shop'});
    });
    if(shop!==undefined)await apply(async()=>{
      const result=await configureShop(id,shop,{revision:current.revision,catalogRevision:current.skillCatalogRevision});
      updated||=result.revision!==current.revision;
      current=await configuration();
    });
    if(websiteFaq)await apply(async()=>{
      await request(assistantPath(id)+'/website-faq',{method:'PUT',body:{...websiteFaq,revision:current.revision}});
      current=await configuration();
      updated=true;
    });
    for(const {source,question,answer,origin} of faq){
      await apply(async()=>{
        const previous=current.knowledgeSources?.find(row=>row.source===source);
        const item=previous&&current.questions?.[previous.position];
        if(item?.question===question&&item.answer===answer)return;
        const body={revision:current.revision,question,answer,origin};
        await request(assistantPath(id)+'/knowledge/'+segment(source),{method:'PUT',key:crypto.randomUUID(),body});
        current=await configuration();
        updated=true;
      });
    }
    const uploaded=[];
    for(const {name,bytes,training=true,cite,instructions} of documents){
      await apply(async()=>{uploaded.push(await uploadDocument(id,name,bytes,{training,cite,instructions}));});
    }
    if(liveMessaging!==undefined)await apply(async()=>{
      if(typeof liveMessaging!=='boolean')throw new TypeError('liveMessaging must be a boolean');
      await setLiveMessaging(id,liveMessaging,true);
    });
    for(const {provider,mode,confirm} of connections){
      await apply(()=>manageConnection(id,{provider,action:'grant',mode,confirm}));
    }
    if(catalog)await apply(()=>syncCatalog(id,catalog.items,catalog.revision,catalog.confirm));
    if(publish)await apply(async()=>{
      if(current.draft||updated||!current.published)await changeAssistant(id,'publish',{revision:current.revision,confirm:true});
    });
    return {configuration:await configuration(),documents:uploaded};
  }
  const configureAssistant=(id,setup={})=>applyConfiguration(id,setup);
  async function initializeAssistant(id,setup={}){
    const {createHash}=require('node:crypto');
    if(Object.keys(setup).some(k=>!['actions','faq','documents','websiteFaq','liveMessaging','connections','catalog','booking','commerce','shop','publish'].includes(k)&&!Object.hasOwn(manifestSkills,k)))throw new TypeError('Unknown assistant initialization option');
    const skills=requestedSkills(setup);
    for(const {operation,settings={}} of setup.actions||[]){
      if(!['personalization','identity','instructions','temperament','skills','skillSetup','connectors','bind'].includes(operation)
        ||operation==='bind'&&settings.mode!=='add')throw new TypeError('Use an explicit SDK call for '+operation);
    }
    const documents=(setup.documents||[]).map(({bytes,...settings})=>({...settings,sha256:createHash('sha256').update(bytes).digest('hex')}));
    if(!skills.length&&!documents.length&&!setup.actions?.length&&!setup.faq?.length&&!setup.websiteFaq&&setup.liveMessaging===undefined&&!setup.connections?.length&&!setup.catalog&&setup.booking===undefined&&setup.commerce===undefined&&setup.shop===undefined&&!setup.publish)
      return {state:'unchanged',configuration:await read('configuration',{assistant:id}),documents:[]};
    const digest=createHash('sha256').update(JSON.stringify({...setup,documents})).digest('hex');
    const signal=body=>request(assistantPath(id)+'/initialization',{method:'POST',body});
    const start=await signal({action:'begin',digest});
    if(start.finished)return {state:'alreadyInitialized',configuration:await read('configuration',{assistant:id}),documents:[]};
    let completed=start.step;
    try{
      const result=await applyConfiguration(id,setup,{completed,advance:async step=>{
        await signal({action:'step',step,lease:start.lease});completed=step;
      }});
      await signal({action:'finish',step:completed,lease:start.lease});
      return {state:'initialized',...result};
    }catch(error){
      await signal({action:'release',lease:start.lease}).catch(()=>{});
      throw error;
    }
  }
  return Object.freeze({
    permissions:()=>read('permissions'),summary:query=>read('summary',query),dashboard:query=>read('dashboard',query),workspace:()=>read('workspace'),profile:()=>read('profile'),
    security:()=>read('security'),assistants:()=>read('assistants'),activity:query=>read('activity',query),paymentMethods:()=>read('payment-methods'),
    domains:query=>read('domains',query),
    addDomain:origin=>action('domains',{operation:'add',origin}),
    editDomain:(website,version,origin,confirm=false)=>action('domains',{operation:'edit',website,version,origin,confirm}),
    deleteDomain:(website,version,confirm=false)=>action('domains',{operation:'delete',website,version,confirm}),
    usage:query=>read('usage',query),subscription:()=>read('subscription'),packages:()=>read('packages'),offers:()=>read('offers'),billing:()=>read('billing'),
    billingLocations:query=>read('billing-locations',query),
    limits:async()=>(await read('subscription')).limits,nextPayment:async()=>(await read('subscription')).nextPayment,
    downloadUsage:query=>request('client/usage.csv',{query,raw:true}),
    downloadUsageExcel:query=>request('client/usage.xlsx',{query,raw:true}),
    payments:query=>read('payments',query),wallet:query=>read('wallet',query),invoices:()=>read('invoices'),invoice:id=>read('invoice',{id}),
    downloadInvoice:(id,format='pdf')=>request('client/invoice/'+segment(id),{query:{format},raw:true}),
    notifications:query=>read('notifications',query),notificationFeed:query=>read('notification-feed',query),
    support:ticket=>read('support',{ticket}),tickets:query=>read('support',query),configuration:assistant=>read('configuration',{assistant}),
    installation:(assistant,query)=>read('installation',{...query,assistant}),code:query=>read('code',query),
    checkInstallation:(assistant,website,check)=>read('installation-check',{assistant,website,check}),
    widgetSession:(assistant,origin)=>request(assistantPath(assistant)+'/widget-session',{method:'POST',body:{origin}}),
    updateProfile:(field,value)=>action('profile',{field,value}),
    updateBilling:details=>action('billing',details),
    purchase:quote=>action('purchase',quote),
    manageSubscription:input=>action('subscription',input),
    changePaymentMethod:input=>action('payment-method',input),
    checkout:order=>action('checkout',{order}),groupCheckout:()=>action('checkout',{group:true}),
    startWallet:input=>action('wallet',input),
    simulateWallet:(operation,outcome,confirm)=>action('wallet',{operation,outcome,confirm}),
    setUsageThresholds:thresholds=>action('thresholds',{thresholds}),
    markNotification:(id,mode)=>action('notifications',{id,action:mode}),
    createAssistant:input=>action('assistants',input),
    assets:()=>read('assets'),
    downloadAsset:id=>request('client/assets/'+segment(id),{raw:true}),
    uploadAsset:(binary,fit='contain')=>request('client/assets',{method:'POST',query:{fit},binary}),
    deleteAsset:(id,confirm=false)=>action('asset',{id,confirm}),
    updateKnowledge:(id,source,key,body)=>request(assistantPath(id)+'/knowledge/'+segment(source),{method:'PUT',key,body}),
    deleteKnowledge:(id,source,key,revision)=>request(assistantPath(id)+'/knowledge/'+segment(source),{method:'DELETE',key,body:{revision}}),
    changeAssistant,
    configureAssistant,initializeAssistant,
    selectAssistant:(id,revision)=>changeAssistant(id,'selectBot',{revision}),
    deleteAssistant:(id,revision,confirm=false)=>changeAssistant(id,'deleteBot',{revision,confirm}),
    bindDomain:(id,revision,website,confirm=false)=>changeAssistant(id,'bind',{revision,website,mode:'add',confirm}),
    unbindDomain:(id,revision,website,confirm=false)=>changeAssistant(id,'bind',{revision,website,mode:'remove',confirm}),
    setInstructions:(id,revision,instructions)=>changeAssistant(id,'instructions',{revision,instructions}),
    setLanguageSkill:(id,revision,settings)=>changeAssistant(id,'skillSetup',{...settings,revision,skill:'language'}),
    setContact:(id,revision,channel,value)=>{
      if(!['phone','whatsapp','email'].includes(channel))throw new TypeError('Unknown contact channel');
      return changeAssistant(id,'connectors',{revision,skill:channel==='phone'?'call':channel,[channel]:value});
    },
    serviceSuggestions:(id,language)=>request(assistantPath(id)+'/service-suggestions'+(language?'?lang='+encodeURIComponent(language):'')),
    setServices:(id,revision,{services,mode='manual',context='',label='Vezi toate serviciile'})=>
      changeAssistant(id,'skillSetup',{revision,skill:'services-list',mode,services,label,context}),
    setEstimate:(id,revision,{label='Calculează o estimare',source,selection,serviceIds,fallback}={})=>
      changeAssistant(id,'skillSetup',{revision,skill:'estimate',label,source,selection,serviceIds,fallback}),
    previewEstimate:(id,query={})=>request(assistantPath(id)+'/estimate-preview',{query}),
    setWebSearch:(id,revision,{label='Căutare pe internet',domains}={})=>
      changeAssistant(id,'skillSetup',{revision,skill:'web-search',label,domains}),
    callbackRequests:(id,query={})=>request(assistantPath(id)+'/callback-requests',{query}),
    setCallback:(id,revision,{label='Solicită un apel',recipientMode='account',email,form,context}={})=>
      changeAssistant(id,'skillSetup',{revision,skill:'callback',label,recipientMode,email,form,context}),
    setMap:(id,revision,{label,embedUrl,thumbnail=false,destination})=>
      changeAssistant(id,'skillSetup',{revision,skill:'map',label,mapSource:embedUrl,thumbnail:thumbnail?'1':'0',mapDestination:destination}),
    setQuickReplies:(id,revision,buttons)=>changeAssistant(id,'personalization',{revision,skill:'quick-replies',welcomeButtons:JSON.stringify(buttons)}),
    setWebsiteFaq:(id,revision,source)=>request(assistantPath(id)+'/website-faq',{method:'PUT',body:{...source,revision}}),
    saveCode:(id,body)=>request(assistantPath(id)+'/code',{method:'POST',body}),
    calendar:(id,body={})=>request(assistantPath(id)+'/connectors/calendar',{method:'POST',body}),
    calendarStatus:id=>request(assistantPath(id)+'/connectors/calendar'),
    manageCalendar:(id,body)=>request(assistantPath(id)+'/connectors/calendar/connection',{method:'POST',body}),
    conversations:query=>tool('conversations',query),
    conversation:(id,query)=>tool('conversation',{...query,id}),
    replyConversation:(id,body,requestId,assistant)=>toolWrite('conversation',assistant,{id,action:'reply',body,request:requestId}),
    changeConversation:(id,action,assistant)=>toolWrite('conversation',assistant,{id,action}),
    liveMessaging:assistant=>tool('live-settings',{assistant}),
    setLiveMessaging,
    documents:assistant=>tool('documents',{assistant}),
    uploadDocument,
    searchDocuments:(assistant,q)=>tool('document-search',{assistant,q}),
    changeDocument:(assistant,id,revision,action,confirm)=>toolWrite('document',assistant,{id,revision,action,confirm}),
    configureDocument:(assistant,id,revision,{training,cite,instructions},confirm)=>toolWrite('document',assistant,{id,revision,action:'configure',training,cite,instructions,confirm}),
    connections:assistant=>tool('connections',{assistant}),
    manageConnection,
    connectHubSpot:(assistant,body)=>toolWrite('hubspot',assistant,body),
    leads:assistant=>tool('leads',{assistant}),
    createLead:(assistant,body)=>toolWrite('lead',assistant,body),
    syncLead:(assistant,id,confirm)=>toolWrite('sync-lead',assistant,{id,confirm}),
    catalog:(assistant,query)=>tool('catalog',{...query,assistant}),
    syncCatalog,
    importCatalog:(assistant,binary,format,revision,confirm)=>toolUpload('catalog-upload',assistant,binary,{format,revision,confirm:confirm===true?'yes':confirm}),
    setCommerce:(assistant,revision,settings)=>changeAssistant(assistant,'skillSetup',{...settings,revision,skill:'shop'}),
    shopSettings,configureShop,
    checkCommerce:assistant=>request(assistantPath(assistant)+'/shop/check'),
    commerceCart,
    bookingCapabilities:assistant=>request(assistantPath(assistant)+'/booking'),
    setBookingFlow:(assistant,revision,settings)=>changeAssistant(assistant,'skillSetup',{...settings,revision,skill:'calendar-link'}),
    bookingAdapter,bookingWidget,bookingBrowserSession,
    setOrderStatus:(assistant,revision,options)=>changeAssistant(assistant,'skillSetup',{...(record(options)?options:{path:options}),revision,skill:'order'}),
    orderStatusLookup,
    calendarAvailability:(assistant,start,end)=>tool('availability',{assistant,start,end}),
    bookings:assistant=>tool('bookings',{assistant}),
    bookCalendar:(assistant,body)=>toolWrite('book',assistant,body),
    cancelBooking:(assistant,id,confirm)=>toolWrite('cancel',assistant,{id,confirm}),
    sendSupport:body=>request('client/support',{method:'POST',body})
  });
}
function defaultError({code,status}){
  const message='[CAB AI] '+code+' · HTTP '+status;
  const terminal=typeof process!=='undefined'&&process.stderr?.isTTY&&!process.env.NO_COLOR;
  console.error(terminal?'\x1b[31m'+message+'\x1b[0m':message);
}
module.exports={client,bookingSandbox,bookingFlow,commerceSandbox,commerceCatalog};
