import {validateData} from './core.mjs?v=21';
import {renderDestinations,splitDestinations} from './guest-content.mjs?v=21';
import {t,translatePage,setLanguage,getLanguage} from './i18n.mjs?v=21';

const places=document.querySelector('#places');
let data={version:1,locations:[]};
try{data=validateData(JSON.parse(document.querySelector('#initial-locations').textContent));}catch{}
function render(){const groups=splitDestinations(data);places.innerHTML=renderDestinations(groups.main,getLanguage());document.querySelector('#greenhouse-places').innerHTML=renderDestinations(groups.greenhouses,getLanguage());}
function syncLanguage(){
 for(const button of document.querySelectorAll('[data-language]')){
  const active=button.dataset.language===getLanguage();button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));
 }
 translatePage();render();
}
for(const button of document.querySelectorAll('[data-language]'))button.onclick=()=>{setLanguage(button.dataset.language);syncLanguage();};
syncLanguage();

// Updating the published data never blocks the already working map links.
async function refresh(){
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),6000);
 try{
  const response=await fetch('./locations.json',{cache:'no-store',signal:controller.signal});
  if(!response.ok)throw Error('Unavailable');
  const next=validateData(await response.json());if(!next.locations.length)throw Error('No destinations');
  if(JSON.stringify(next)!==JSON.stringify(data)){data=next;render();}
 }catch{
  if(!data.locations.length){const notice=document.querySelector('#notice');notice.textContent=t('Не удалось загрузить список мест. Попробуйте открыть приложение при наличии связи.');notice.hidden=false;}
 }finally{clearTimeout(timeout);}
}
refresh();
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js?v=21').catch(()=>{});
