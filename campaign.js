'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const fmt=n=>n.toLocaleString('en-US');
 const money=n=>n.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2});
 const MAX=999999999;
 function safeUrl(s){try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}}
 function validate(c){
  if(!c||typeof c!=='object'||Array.isArray(c))throw Error('Invalid campaign data');
  for(const k of ['builders','builderGoal','giving','givingGoal','match','matchGoal']){
   const n=c[k], count=k==='builders'||k==='builderGoal';
   if(typeof n!=='number'||!Number.isFinite(n)||n<0||n>MAX||(count?!Number.isSafeInteger(n):Math.abs(n*100-Math.round(n*100))>0.0001)||(/Goal$/.test(k)&&n<=0))throw Error('Invalid value: '+k);
  }
  if(typeof c.asOf!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(c.asOf))throw Error('Invalid date');
  const d=new Date(c.asOf+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==c.asOf)throw Error('Invalid calendar date');
  if(!safeUrl(c.donationUrl))throw Error('Invalid donation URL');
  return c;
 }
 function bar(id,n,g){const el=$(id+'Bar');el.querySelector('.fill').style.width=Math.min(100,n/g*100)+'%';el.setAttribute('aria-valuemax',g);el.setAttribute('aria-valuenow',Math.min(n,g));el.setAttribute('aria-valuetext',(id==='builders'?fmt(n)+' of '+fmt(g):money(n)+' of '+money(g)));}
 function render(c){
  $('date').classList.remove('error');$('date').textContent='As of '+new Date(c.asOf+'T00:00:00Z').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'});
  $('builders').textContent=fmt(c.builders);$('builderGoal').textContent='Goal: '+fmt(c.builderGoal)+' builders';$('builderPct').textContent=Math.round(c.builders/c.builderGoal*100)+'% of goal';bar('builders',c.builders,c.builderGoal);
  for(const k of ['giving','match']){$(k).textContent=money(c[k]);$(k+'Goal').textContent='of '+money(c[k+'Goal']);bar(k,c[k],c[k+'Goal']);}
  $('combined').textContent=money(Math.round((c.giving+c.match)*100)/100);$('combinedGoal').textContent='Goal: '+money(Math.round((c.givingGoal+c.matchGoal)*100)/100);
  $('donate').href=safeUrl(c.donationUrl);
 }
 $('donate').addEventListener('click',()=>window.HopeBuilds?.track('hope_builds_donate_click'));
 $('tax').onclick=()=>$('taxModal').showModal();
 const img=document.querySelector('.wall img');const fail=()=>{$('imageError').hidden=false;};img.addEventListener('error',fail);if(img.complete&&!img.naturalWidth)fail();
 async function init(){try{const r=await fetch('campaign.json',{cache:'no-store'});if(!r.ok)throw Error('Data unavailable');render(validate(await r.json()));}catch(e){$('date').textContent='Campaign figures temporarily unavailable.';$('date').classList.add('error');}document.dispatchEvent(new Event('campaign-ready'));}
 init();
})();
