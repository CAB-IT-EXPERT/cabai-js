'use strict';
const {bookingSandbox}=require('../..');
const {randomUUID}=require('node:crypto');

function createCalendar(){
  // Frozen clock keeps the same Tuesday available whenever the demo runs.
  const day='2030-01-08T';
  const slots=[['10:00','10:30'],['11:30','12:00'],['15:00','15:30']].map(([id,end])=>({
    id,start:day+id+':00+02:00',end:day+end+':00+02:00',serviceId:'styling'
  }));
  const schedule=bookingSandbox({slots,timeZone:'Europe/Bucharest',now:()=>Date.parse('2030-01-07T08:00:00Z')});
  let current;
  async function reserve(slotId,requestId=randomUUID()){
    const person={customerId:'demo-visitor',serviceId:'styling',slotId};
    const options={confirm:true,requestId};
    current=current
      ? await schedule.reschedule({...person,id:current.id,version:current.version},options)
      : await schedule.book(person,options);
    return current;
  }
  return {availability:()=>schedule.availability({serviceId:'styling'}),reserve};
}
module.exports={createCalendar};
if(require.main===module){
  const day=createCalendar();
  (async()=>{
    console.table((await day.availability()).slots);
    console.log('Booked:',await day.reserve('10:00'));
    console.log('Moved:',await day.reserve('11:30'));
  })().catch(error=>{console.error(error.message);process.exitCode=1;});
}
