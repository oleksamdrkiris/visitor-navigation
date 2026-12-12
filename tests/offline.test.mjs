import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';

const valid = {version: 1, locations: [{id:'gate',name:'Gate',lat:51.1,lng:17.2}]};
async function worker() {
  const scope='https://example.test/guide/', handlers={}, stored=new Map();
  const key=request=>new URL(typeof request==='string'?request:request.url,scope).href;
  let mode='online', deleted=[];
  const cache={
    addAll:async requests=>{for(const request of requests){
      assert.equal(request.cache,'reload');
      const filename=new URL(request.url).pathname.replace('/guide/','')||'index.html';
      await readFile(new URL('../'+filename,import.meta.url));
      stored.set(key(request),new Response('saved:'+filename));
    }},
    match:async(request,options)=>{
      const requested=key(request);
      const value=options?.ignoreSearch?[...stored].find(([url])=>url.split('?')[0]===requested.split('?')[0])?.[1]:stored.get(requested);
      return value?.clone();
    },
    put:async(request,response)=>stored.set(key(request),response)
  };
  const self={registration:{scope},location:{origin:'https://example.test'},clients:{claim:async()=>{}},
    skipWaiting:async()=>{},addEventListener:(name,handler)=>handlers[name]=handler};
  const validator=await readFile(new URL('../validation.js',import.meta.url),'utf8');
  const context=vm.createContext({self,URL,Request,Response,AbortController,
    setTimeout:(handler,delay)=>setTimeout(handler,Math.min(delay,20)),clearTimeout,
    caches:{open:async()=>cache,keys:async()=>['visitor-navigation-old','other-app'],delete:async name=>deleted.push(name)},
    fetch:async(request,options)=>{
      if(mode==='offline')throw Error('offline');
      if(mode==='slow')return new Promise((resolve,reject)=>options.signal.addEventListener('abort',()=>reject(Error('timeout'))));
      if(mode==='invalid')return new Response(JSON.stringify({...valid,locations:[{...valid.locations[0],lat:999}]}));
      return new Response(JSON.stringify(valid));
    }
  });
  context.importScripts=()=>vm.runInContext(validator,context);
  vm.runInContext(await readFile(new URL('../sw.js',import.meta.url),'utf8'),context);
  async function lifecycle(name){let work;handlers[name]({waitUntil:promise=>work=promise});await work;}
  async function request(url,mode='cors'){
    let response;handlers.fetch({request:{url:new URL(url,scope).href,method:'GET',mode},respondWith:promise=>response=promise});
    return response;
  }
  async function ready(){let result,work;handlers.message({data:{type:'CHECK_READY'},ports:[{postMessage:value=>result=value.ready}],waitUntil:promise=>work=promise});await work;return result;}
  return {lifecycle,request,ready,stored,deleted,setMode:value=>mode=value};
}
test('Complete branding, locations and QR navigation remain available offline',async()=>{
  const app=await worker();await app.lifecycle('install');assert.equal(await app.ready(),true);assert.equal(app.stored.size,20);
  app.setMode('offline');
  assert.equal((await (await app.request('locations.json')).json()).locations[0].lat,51.1);
  const shell=await app.request('?from=qr','navigate');assert.match(await shell.text(),/index.html/);
  for(const name of ['assets/company-logo.svg','assets/NotoSans-Variable.ttf','scene.mjs?v=12','vendor/three.module.js','vendor/three.core.js'])assert.equal((await app.request(name)).status,200);
  const print=await app.request('qr/print.html?print=1','navigate');assert.match(await print.text(),/qr\/print.html/);
});
test('Invalid coordinates cannot overwrite the last working offline locations',async()=>{
  const app=await worker();await app.lifecycle('install');app.setMode('invalid');
  const response=await app.request('locations.json?refresh=1');
  assert.deepEqual(await response.json(),{version:1,locations:[{...valid.locations[0],category:'',instructions:'',photo:''}]});
  app.setMode('offline');assert.equal((await (await app.request('locations.json')).json()).locations[0].lat,51.1);
});
test('A stalled network falls back to saved locations after its deadline',async()=>{
  const app=await worker();await app.lifecycle('install');app.setMode('slow');
  assert.equal((await (await app.request('locations.json')).json()).locations.length,1);
});
test('Invalid initial publication fails installation and only this app caches are cleaned on activation',async()=>{
  const app=await worker();app.setMode('invalid');await assert.rejects(app.lifecycle('install'));assert.equal(await app.ready(),false);
  assert.deepEqual(app.deleted,[]);
  app.setMode('online');await app.lifecycle('install');await app.lifecycle('activate');assert.deepEqual(app.deleted,['visitor-navigation-old']);
});
