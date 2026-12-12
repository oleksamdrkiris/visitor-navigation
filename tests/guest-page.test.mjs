import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderGuestPage} from '../render-page.mjs';
import {renderDestinations} from '../guest-content.mjs';
const template=await readFile(new URL('../index.html',import.meta.url),'utf8');
const data=JSON.parse(await readFile(new URL('../locations.json',import.meta.url),'utf8'));

test('First HTTP response already contains all four working maps links without JavaScript',()=>{
 const html=renderGuestPage(template,data);
 assert.equal((html.match(/<a class="destination"/g)||[]).length,4);
 for(const place of data.locations)assert.ok(html.includes('destination='+place.lat+'%2C'+place.lng));
 assert.ok(!html.includes('aria-busy="true"'));
 const inline=html.match(/id="initial-locations">([\s\S]*?)<\/script>/)[1];
 assert.equal(JSON.parse(inline).locations.length,4);
});
test('Untrusted names remain text in HTML and cannot terminate the embedded data script',()=>{
 const next={version:1,locations:[{id:'gate',name:'</script><img src=x onerror=alert(1)>',lat:51,lng:17}]};
 const html=renderGuestPage(template,next);
 assert.ok(!html.includes('</script><img'));
 assert.ok(html.includes('&lt;/script&gt;&lt;img'));
 const inline=html.match(/id="initial-locations">([\s\S]*?)<\/script>/)[1];
 assert.equal(JSON.parse(inline).locations[0].name,next.locations[0].name);
});
test('All twenty language/destination combinations preserve the exact route coordinates',()=>{
 for(const locale of ['pl','uk','en','de','es']){
  const html=renderDestinations(data,locale);assert.equal((html.match(/<a /g)||[]).length,4);
  for(const place of data.locations)assert.ok(html.includes('destination='+place.lat+'%2C'+place.lng));
 }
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
