import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
test('Printed assets contain one app QR and one print page',async()=>{
  const files=await readdir(new URL('../qr/',import.meta.url));
  assert.deepEqual(files.filter(name=>name.endsWith('.svg')),['app.svg']);
  assert.deepEqual(files.filter(name=>name.endsWith('.png')),['app.png']);
  const html=await readFile(new URL('../qr/print.html',import.meta.url),'utf8');
  assert.equal((html.match(/<section>/g)||[]).length,1);
  assert.equal((html.match(/class="qr"/g)||[]).length,1);
  assert.ok(html.includes('https://oleksamdrkiris.github.io/visitor-navigation/'));
  assert.ok(!html.includes('#place='));
});
