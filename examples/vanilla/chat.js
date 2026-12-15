'use strict';
function connectChat(){
  const button=document.querySelector('#open');
  button.disabled=false;
  button.onclick=()=>window.CABAI.open();
  document.querySelector('#status').textContent='Ready';
}
if(window.CABAI) connectChat();
else window.addEventListener('cabai:ready',connectChat,{once:true});
