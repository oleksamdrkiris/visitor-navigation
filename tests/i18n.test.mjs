import {test} from 'node:test';import assert from 'node:assert/strict';
test('All five languages translate destinations and controls',async()=>{
 globalThis.document={documentElement:{lang:''}};const {t,setLanguage}=await import('../i18n.mjs');
 const expected={pl:'Kadry',uk:'Відділ кадрів',en:'Human resources',de:'Personalabteilung',es:'Recursos humanos'};
 for(const [lang,name] of Object.entries(expected)){setLanguage(lang);assert.equal(t('Кадры'),name);assert.notEqual(t('Показать вход и маршрут →'),'Показать вход и маршрут →');assert.notEqual(t('Сохранено для офлайн-доступа'),'Сохранено для офлайн-доступа');assert.equal(document.documentElement.lang,lang);}
 setLanguage('pl');assert.equal(t('Human resources'),'Kadry');delete globalThis.document;
});
