'use strict';
(() => {
 const embedded=window.parent!==window;
 const permitted=new Set(['https://www.hope-toledo.org','https://hope-toledo.org',location.origin]);
 let parentOrigin=null;
 let visible=null,lastHeight=0,scheduled=false,viewSent=false;
 const main=document.querySelector('main');
 // Only a recognized parent can activate the bridge. No tag container is installed here.
 function send(message){if(embedded&&parentOrigin)parent.postMessage(message,parentOrigin);}
 function track(event){if(!['hope_builds_view','hope_builds_donate_click','hope_builds_wall_enlarge'].includes(event))return;document.dispatchEvent(new CustomEvent('hope-builds-event',{detail:{event}}));send({type:'hope-builds-event',event});}
 window.HopeBuilds=Object.freeze({track});
 if(!embedded)return;
 function publishHeight(){scheduled=false;const height=Math.ceil(main.getBoundingClientRect().height);if(parentOrigin&&height>0&&height!==lastHeight){lastHeight=height;send({type:'hope-builds-height',height});}}
 function requestHeight(){if(!scheduled){scheduled=true;requestAnimationFrame(publishHeight);}}
 function positionDialogs(){if(!visible||visible.height<100)return;
  const {top,height}=visible,inset=8,room=height-inset*2;
  for(const d of document.querySelectorAll('dialog')){
   d.style.position='fixed';d.style.bottom='auto';d.style.margin='0 auto';d.style.maxHeight=room+'px';
   if(d.id==='wallViewer')d.style.height=Math.min(900,room)+'px';
   const h=d.open?d.getBoundingClientRect().height:0;
   d.style.top=(top+Math.max(inset,(height-h)/2))+'px';
  }
 }
 window.addEventListener('message',e=>{
  if(e.source!==parent||!permitted.has(e.origin)||!e.data||e.data.type!=='hope-builds-viewport')return;
  const {top,height}=e.data;if(!Number.isFinite(top)||!Number.isFinite(height)||top<0||height<0||top>20000||height>20000)return;
  parentOrigin=e.origin;visible={top,height};positionDialogs();requestHeight();
  if(!viewSent&&height>0){viewSent=true;track('hope_builds_view');}
 });
 // A referrer lets the parent learn the content height even before its first geometry message.
 try{const origin=new URL(document.referrer).origin;if(permitted.has(origin))parentOrigin=origin;}catch{}
 new ResizeObserver(requestHeight).observe(main);
 window.addEventListener('load',requestHeight);window.addEventListener('resize',requestHeight);document.fonts?.ready.then(requestHeight);
 for(const d of document.querySelectorAll('dialog'))new MutationObserver(()=>{if(d.open)positionDialogs();}).observe(d,{attributes:true,attributeFilter:['open']});
 send({type:'hope-builds-ready'});requestHeight();
})();
