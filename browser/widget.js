(()=>{"use strict";const stub=document.currentScript;const runtime=document.createElement('script');
  for(const key of ['assistant','assistantId','integration','revision','sessionUrl'])if(stub.dataset[key])runtime.dataset[key]=stub.dataset[key];
  runtime.dataset.api="https://ai.cab-it.ro";runtime.dataset.cdn="https://cdn.cab-it.ro";
  runtime.src="https://cdn.cab-it.ro/v1/widget.47f82f659d7a098cc6ca.js";runtime.async=true;
  runtime.onerror=()=>{
    if(stub.dataset.cabRetried==='1'){window.dispatchEvent(new CustomEvent('cabai:error',{detail:{code:'assets_unavailable'}}));return;}
    const fresh=document.createElement('script');for(const key of ['assistant','assistantId','integration','revision','sessionUrl'])if(stub.dataset[key])fresh.dataset[key]=stub.dataset[key];
    fresh.dataset.cabRetried='1';const url=new URL(stub.src);url.searchParams.set('refresh',Date.now());fresh.src=url.href;
    fresh.onerror=()=>window.dispatchEvent(new CustomEvent('cabai:error',{detail:{code:'assets_unavailable'}}));document.head.append(fresh);
  };
  document.head.append(runtime);})();