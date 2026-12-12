import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderGuestPage} from '../render-page.mjs';
import {renderDestinations,splitDestinations} from '../guest-content.mjs';
const template=await readFile(new URL('../index.html',import.meta.url),'utf8');
const data=JSON.parse(await readFile(new URL('../locations.json',import.meta.url),'utf8'));

test('First HTTP response contains four main routes and six native disclosed greenhouse routes',()=>{
 const html=renderGuestPage(template,data);
 assert.equal((html.match(/<a class="destination"/g)||[]).length,10);
 for(const place of data.locations)assert.ok(html.includes('destination='+place.lat+'%2C'+place.lng));
 assert.ok(!html.includes('aria-busy="true"'));
 const inline=html.match(/id="initial-locations">([\s\S]*?)<\/script>/)[1];
 assert.equal(JSON.parse(inline).locations.length,10);
 assert.equal((html.match(/<details class="greenhouse-picker">/g)||[]).length,1);
 assert.ok(!html.includes('<details class="greenhouse-picker" open'));
 const groups=splitDestinations(data);assert.equal(groups.main.locations.length,4);assert.equal(groups.greenhouses.locations.length,6);
});
test('Untrusted names remain text in HTML and cannot terminate the embedded data script',()=>{
 const next={version:1,locations:[{id:'gate',name:'</script><img src=x onerror=alert(1)>',lat:51,lng:17}]};
 const html=renderGuestPage(template,next);
 assert.ok(!html.includes('</script><img'));
 assert.ok(html.includes('&lt;/script&gt;&lt;img'));
 const inline=html.match(/id="initial-locations">([\s\S]*?)<\/script>/)[1];
 assert.equal(JSON.parse(inline).locations[0].name,next.locations[0].name);
});
test('All fifty language/destination combinations preserve the exact route coordinates',()=>{
 for(const locale of ['pl','uk','en','de','es']){
  const html=renderDestinations(data,locale);assert.equal((html.match(/<a /g)||[]).length,10);
  for(const place of data.locations)assert.ok(html.includes('destination='+place.lat+'%2C'+place.lng));
 }
});
test('Greenhouse entrances retain the exact Hydra mappings, including intentional shared pins',()=>{
 const greenhouse=splitDestinations(data).greenhouses.locations;
 const expected=[[51.0202872,17.1525459],[51.0202872,17.1525459],[51.0173459,17.1570148],[51.0173459,17.1570148],[51.0157336,17.1520641],[51.0174876,17.1521731]];
 assert.deepEqual(greenhouse.map(place=>[place.lat,place.lng]),expected);
 assert.deepEqual(greenhouse.map(place=>place.id),expected.map((_,index)=>'greenhouse-'+(index+1)));
});
test('Dollar signs in owner content remain literal during template rendering',()=>{
 const next={version:1,locations:[{id:'gate',name:'Gate $& $$',lat:51,lng:17}]};
 const html=renderGuestPage(template,next);
 assert.equal((html.match(/<a class="destination"/g)||[]).length,1);
 const inline=html.match(/id="initial-locations">([\s\S]*?)<\/script>/)[1];
 assert.equal(JSON.parse(inline).locations[0].name,'Gate $& $$');
});
test('An invalid or empty destination publication cannot replace the working site',()=>{
 assert.throws(()=>renderGuestPage(template,{version:1,locations:[]}));
 assert.throws(()=>renderGuestPage(template,{version:1,locations:[{...data.locations[0],lat:100}]}));
});
