import {validateData,mapsUrl} from './core.mjs?v=22';
import {translate} from './i18n.mjs?v=22';

export function escapeHtml(value){return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');}
const shapes={
 sekretariat:['M4 21V5h10v16M14 10h6v11M2 21h20M7 9h4M7 13h4M7 17h4M17 14h1M17 18h1'],
 kadry:['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75','circle:9,7,4'],
 'logistyka-sortownia':['M1 3h14v14H1zM15 8h4l3 5v4h-7M1 17h2M8 17h8','circle:5.5,18.5,2.5','circle:18.5,18.5,2.5'],
 'ochrona-roslin':['M12 21V11M12 16C4 16 3 12 3 7c7 0 9 3 9 9ZM12 12c0-6 3-9 9-9 0 6-3 9-9 9Z'],
 pin:['M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z','circle:12,10,2.5']
};
function icon(name){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(shapes[name]||shapes.pin).map(shape=>{if(shape.startsWith('circle:')){const [cx,cy,r]=shape.slice(7).split(',');return `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;}return `<path d="${shape}"/>`;}).join('')+'</svg>';}
export function renderDestinations(data,locale='pl'){
 return validateData(data).locations.map(place=>{
  const greenhouse=place.id.match(/^greenhouse-([1-6])$/);
  const number=greenhouse?Number(greenhouse[1]):null;
  const caption=number?(number<=2?'Общий вход 1–2':number<=4?'Общий вход 3–4':'Вход в теплицу'):(place.id==='kadry'?'IT · Легализация · Рекрутация':'Открыть маршрут');
  return `<a class="destination" href="${escapeHtml(mapsUrl(place))}" target="_blank" rel="noopener"><span class="marker" aria-hidden="true">${number?`<span class="entrance-number">${number}</span>`:icon(place.id)}</span><span class="destination-label"><strong class="destination-name">${escapeHtml(translate(place.name,locale))}</strong> <span class="destination-caption">${escapeHtml(translate(caption,locale))}</span></span><svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5"/></svg></a>`;
 }).join('\n');
}
export function splitDestinations(data){const checked=validateData(data);return{main:{version:1,locations:checked.locations.filter(place=>!/^greenhouse-[1-6]$/.test(place.id))},greenhouses:{version:1,locations:checked.locations.filter(place=>/^greenhouse-[1-6]$/.test(place.id))}};}
export function serializeData(data){return JSON.stringify(validateData(data)).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026');}
