import {readFile, mkdir, writeFile} from 'node:fs/promises';
import vm from 'node:vm';
import {validateData, publicLink} from './core.mjs';

const base = publicLink('https://oleksamdrkiris.github.io/visitor-navigation/');
const context = {};
vm.createContext(context);
vm.runInContext(await readFile('vendor/qrcode.js', 'utf8'), context);
const data = validateData(JSON.parse(await readFile('locations.json', 'utf8')));
await mkdir('qr', {recursive: true});
const titles = {
  sekretariat: ['Biuro / sekretariat', 'Бюро / секретаріат', 'Office / reception', 'Büro / Sekretariat', 'Oficina / secretaría'],
  kadry: ['Kadry', 'Відділ кадрів', 'Human resources', 'Personalabteilung', 'Recursos humanos'],
  'logistyka-sortownia': ['Logistyka / sortownia', 'Логістика / сортувальня', 'Logistics / sorting facility', 'Logistik / Sortieranlage', 'Logística / clasificación'],
  'ochrona-roslin': ['Ochrona roślin', 'Захист рослин', 'Plant protection', 'Pflanzenschutz', 'Protección vegetal']
};
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
let cards = '';
for (const place of [{id: '', name: 'Dokąd chcesz dotrzeć?'}, ...data.locations]) {
  const link = publicLink(base, place.id), qr = context.qrcode(0, 'M');
  qr.addData(link, 'Byte'); qr.make();
  const svg = qr.createSvgTag({cellSize: 8, margin: 32, scalable: true});
  const filename = place.id || 'app';
  await writeFile(`qr/${filename}.svg`, svg);
  const labels = titles[place.id] || [place.name, 'Куди вам потрібно?', 'Where do you need to go?', 'Wohin möchten Sie?', '¿Adónde necesitas ir?'];
  cards += `<section><header><img class="company-brand" src="../assets/company-logo.svg" alt="Siechnice — zaufaj naturze"><div>NAWIGACJA PO OBIEKCIE<small>SITE NAVIGATOR · SIECHNICE</small></div></header>
    <h1>${escape(labels[0])}</h1><p class="names">${labels.slice(1).map(escape).join(' · ')}</p>
    <img class="qr" src="${filename}.svg" alt="QR: ${escape(labels[0])}">
    <h2>Zeskanuj kod i wybierz trasę</h2><p class="scan">Скануйте код і виберіть маршрут<br>Scan the code and choose your route<br>Code scannen und Route wählen<br>Escanea el código y elige tu ruta</p>
    <p class="address">${escape(link)}</p><div class="note">Pierwsze otwarcie wymaga internetu.<br>Для першого відкриття потрібен інтернет.<br>Internet is required for the first visit.<br>Zum ersten Öffnen ist Internet erforderlich.<br>Se necesita internet para la primera visita.</div></section>`;
}
await writeFile('qr/print.html', `<!doctype html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Siechnice · QR nawigacji</title><style>
  @font-face{font-family:PPO;src:url('../assets/NotoSans-Variable.ttf')}@page{size:A4;margin:16mm}
  *{box-sizing:border-box}body{font-family:PPO,"Segoe UI",Arial,sans-serif;background:#e8ede8;color:#15241f;margin:0;padding:20px}
  section{background:white;max-width:760px;min-height:950px;margin:0 auto 24px;padding:30px 35px;text-align:center;break-after:page;border-top:9px solid #123f37}section:last-child{break-after:auto}
  header{display:flex;align-items:center;justify-content:center;gap:24px;padding-bottom:20px;border-bottom:1px solid #d7e0dc;font-size:12px;font-weight:750;letter-spacing:1.5px;text-align:left;color:#0d6656}
  header small{display:block;font-size:9px;color:#53645d;margin-top:7px;letter-spacing:1px}.company-brand{width:80px;height:72px;object-fit:contain;flex-shrink:0}
  h1{font-size:30px;line-height:1.25;letter-spacing:-.7px;margin:24px 0 12px}.names{font-size:13px;max-width:580px;margin:0 auto 8px;line-height:1.6;color:#53645d}.qr{display:block;width:285px;max-width:90%;margin:12px auto}
  h2{font-size:20px;color:#0d6656;margin:16px 0 8px}.scan{font-size:13px;line-height:1.65;margin:0}.address{font-size:10px;color:#53645d;overflow-wrap:anywhere;margin:18px 0}
  .note{font-size:10px;line-height:1.6;color:#53645d;border-top:1px solid #d7e0dc;padding-top:16px;margin-top:20px}
  @media print{body{background:white;padding:0}section{margin:0;min-height:250mm;padding:20px 25px}.qr{width:270px}}@media screen and (max-width:500px){body{padding:10px}section{padding:24px 18px;min-height:0}header{gap:15px}header>div{font-size:10px}h1{font-size:25px}}
  </style>${cards}</html>`);
console.log('Generated 5 branded QR SVGs and multilingual print sheets');
