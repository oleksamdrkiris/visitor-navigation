import {test} from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFile} from 'node:fs/promises';
test('Service worker stores the complete shell and serves locations and navigation without network',async()=>{
 const scope='https://example.test/guide/',handlers={},stored=new Map(),key=x=>new URL(typeof x==='string'?x:x.url,scope).href;
 const cache={addAll:async files=>{for(const f of files){assert.equal(f.cache,'reload');const filename=new URL(f.url).pathname.replace('/guide/','')||'index.html';await readFile(new URL('../'+filename,import.meta.url));stored.set(key(f),new Response(filename==='locations.json'?'{"version":1,"locations":[]}':'saved'));}},match:async req=>stored.get(key(req))?.clone(),put:async(req,res)=>stored.set(key(req),res)};
 const self={registration:{scope},location:{origin:'https://example.test'},clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(name,fn)=>handlers[name]=fn};
 vm.runInNewContext(await readFile(new URL('../sw.js',import.meta.url),'utf8'),{self,caches:{open:async()=>cache,keys:async()=>[],match:cache.match},fetch:async()=>{throw Error('offline');},URL,Request,Response});
 let done;handlers.install({waitUntil:p=>done=p});await done;assert.equal(stored.size,13);
 let ready;handlers.message({data:{type:'CHECK_READY'},ports:[{postMessage:m=>ready=m.ready}],waitUntil:p=>done=p});await done;assert.equal(ready,true);
 for(const [url,mode]of [['locations.json','cors'],['?from=qr','navigate']]){let response;handlers.fetch({request:{url:new URL(url,scope).href,method:'GET',mode},respondWith:p=>response=p});const r=await response;assert.equal(r.status,200);assert.ok((await r.text()).length>0);}
});
