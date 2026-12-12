import {validateData,mapsUrl} from './core.mjs?v=12';
import {t,translatePage,setLanguage,getLanguage} from './i18n.mjs?v=12';

const places=document.querySelector('#places');
let data={version:1,locations:[]};
let loading=true;
function el(tag,text,className){const node=document.createElement(tag);if(text)node.textContent=t(text);if(className)node.className=className;return node;}
function icon(name){
 const paths={
  sekretariat:['M4 21V5h10v16M14 10h6v11M2 21h20M7 9h4M7 13h4M7 17h4M17 14h1M17 18h1'],
  kadry:['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75','circle:9,7,4'],
  'logistyka-sortownia':['M1 3h14v14H1zM15 8h4l3 5v4h-7M1 17h2M8 17h8','circle:5.5,18.5,2.5','circle:18.5,18.5,2.5'],
  'ochrona-roslin':['M12 21V11M12 16C4 16 3 12 3 7c7 0 9 3 9 9ZM12 12c0-6 3-9 9-9 0 6-3 9-9 9Z'],
  arrow:['M5 12h14m-5-5 5 5-5 5'],pin:['M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z','circle:12,10,2.5']
 };
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 for(const path of paths[name]||paths.pin){const circle=path.startsWith('circle:');const shape=document.createElementNS(svg.namespaceURI,circle?'circle':'path');if(circle){const [cx,cy,r]=path.slice(7).split(',');for(const [key,value]of Object.entries({cx,cy,r}))shape.setAttribute(key,value);}else shape.setAttribute('d',path);svg.append(shape);}
 return svg;
}
function render(){
 places.replaceChildren();places.setAttribute('aria-busy',String(loading));
 if(loading){places.append(el('div','Загружаем места…','empty'));return;}
 for(const place of data.locations){
  const link=el('a',null,'destination');link.href=mapsUrl(place);link.target='_blank';link.rel='noopener';
  const marker=el('span',null,'marker');marker.append(icon(place.id));
  const label=el('span',null,'destination-label');label.append(el('strong',place.name,'destination-name'),el('span','Открыть маршрут','destination-caption'));
  const arrow=icon('arrow');arrow.classList.add('arrow');link.append(marker,label,arrow);places.append(link);
 }
}
function syncLanguage(){
 for(const button of document.querySelectorAll('[data-language]')){const active=button.dataset.language===getLanguage();button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));}
 translatePage();render();
}
for(const button of document.querySelectorAll('[data-language]'))button.onclick=()=>{setLanguage(button.dataset.language);syncLanguage();};
syncLanguage();
// Decorative real-time 3D loads independently of the visitor's route links.
import('./scene.mjs?v=12').catch(()=>{});
try{
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),6000);
 let response;try{response=await fetch('./locations.json',{cache:'no-store',signal:controller.signal});}finally{clearTimeout(timeout);}
 if(!response.ok)throw Error('Unavailable');data=validateData(await response.json());
 if(!data.locations.length)throw Error('No destinations');
}catch{const notice=document.querySelector('#notice');notice.textContent=t('Не удалось загрузить список мест. Попробуйте открыть приложение при наличии связи.');notice.hidden=false;}
loading=false;render();
// Guests only see published destinations. Old local editor drafts are never read.
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js?v=12').catch(()=>{});
