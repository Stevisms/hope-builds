'use strict';
(() => {
 const trigger=document.getElementById('wallEnlarge'), original=trigger.querySelector('img');
 const dialog=document.getElementById('wallViewer'), viewport=document.getElementById('viewerViewport'), image=document.getElementById('viewerImage');
 const close=document.getElementById('viewerClose'), plus=document.getElementById('zoomIn'), minus=document.getElementById('zoomOut'), fitButton=document.getElementById('zoomFit'), status=document.getElementById('zoomStatus');
 let scale=1, fitScale=1, pointers=new Map(), savedOverflow='';
 let W=1755,H=1146;
 function fitValue(){return Math.min(viewport.clientWidth/W,viewport.clientHeight/H,1);}
 function apply(next,x=viewport.clientWidth/2,y=viewport.clientHeight/2,oldX=x,oldY=y){
  const prior=image.getBoundingClientRect(), area=viewport.getBoundingClientRect();
  const ix=(area.left+oldX-prior.left)/Math.max(prior.width,1),iy=(area.top+oldY-prior.top)/Math.max(prior.height,1);
  scale=Math.max(fitScale,Math.min(3,next));
  image.style.width=(W*scale)+'px';image.style.height=(H*scale)+'px';
  const current=image.getBoundingClientRect();
  viewport.scrollLeft+=current.left-area.left+ix*current.width-x;
  viewport.scrollTop+=current.top-area.top+iy*current.height-y;
  status.textContent=Math.abs(scale-fitScale)<.0001?'Fit · '+Math.round(scale*100)+'%':Math.round(scale*100)+'%';
  minus.disabled=scale<=fitScale+.0001;plus.disabled=scale>=3-.0001;
 }
 function reset(){fitScale=fitValue();apply(fitScale);viewport.scrollLeft=0;viewport.scrollTop=0;}
 function sync(){trigger.hidden=!(original.complete&&original.naturalWidth>0);}
 original.addEventListener('load',sync);original.addEventListener('error',sync);sync();
 trigger.addEventListener('click',()=>{
  if(!original.naturalWidth||dialog.open)return;
  W=original.naturalWidth;H=original.naturalHeight;
  image.src=original.currentSrc||original.src;image.alt=original.alt;
  savedOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
  dialog.showModal();reset();close.focus({preventScroll:true});window.HopeBuilds?.track('hope_builds_wall_enlarge');
 });
 close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{pointers.clear();document.body.style.overflow=savedOverflow;trigger.focus({preventScroll:true});});
 plus.addEventListener('click',()=>apply(scale*1.5));minus.addEventListener('click',()=>apply(scale/1.5));fitButton.addEventListener('click',reset);
 window.addEventListener('resize',()=>{if(dialog.open)reset();});
 viewport.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(pointers.size>=2)return;viewport.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});});
 viewport.addEventListener('pointermove',e=>{
  const old=pointers.get(e.pointerId);if(!old)return;
  const next={x:e.clientX,y:e.clientY};
  if(pointers.size===1){viewport.scrollLeft-=next.x-old.x;viewport.scrollTop-=next.y-old.y;}
  else{const other=[...pointers.entries()].find(([id])=>id!==e.pointerId)[1], rect=viewport.getBoundingClientRect();
   const before=Math.hypot(old.x-other.x,old.y-other.y), after=Math.hypot(next.x-other.x,next.y-other.y);
   if(before>1&&after>1)apply(scale*after/before,(next.x+other.x)/2-rect.left,(next.y+other.y)/2-rect.top,(old.x+other.x)/2-rect.left,(old.y+other.y)/2-rect.top);
  }
  pointers.set(e.pointerId,next);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(type,e=>pointers.delete(e.pointerId));
})();
