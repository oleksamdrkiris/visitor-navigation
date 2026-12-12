import {validateData, mapsUrl, publicLink} from './core.mjs?v=9';
import {t, translatePage, setLanguage, getLanguage} from './i18n.mjs?v=9';

const $ = selector => document.querySelector(selector);
const form = $('#placeForm');
const APP_URL = 'https://oleksamdrkiris.github.io/visitor-navigation/';
let data = {version: 1, locations: []};
let published = data;
let currentSection = 'places';
let qrBlob = '', installPrompt;

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = t(text);
  if (className) node.className = className;
  return node;
}
function action(text, handler, className) {
  const button = el('button', text, className);
  button.type = 'button';
  button.onclick = handler;
  return button;
}
function notice(text) { $('#notice').textContent = t(text); }
function icon(name) {
  const paths = {
    sekretariat: ['M4 21V5h10v16M14 10h6v11M2 21h20M7 9h4M7 13h4M7 17h4M17 14h1M17 18h1'],
    kadry: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75', 'circle:9,7,4'],
    'logistyka-sortownia': ['M1 3h14v14H1zM15 8h4l3 5v4h-7M1 17h2M8 17h8', 'circle:5.5,18.5,2.5', 'circle:18.5,18.5,2.5'],
    'ochrona-roslin': ['M12 21V11M12 16C4 16 3 12 3 7c7 0 9 3 9 9ZM12 12c0-6 3-9 9-9 0 6-3 9-9 9Z'],
    pin: ['M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z', 'circle:12,10,2.5'],
    chevron: ['m9 5 7 7-7 7']
  };
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  for (const path of paths[name] || paths.pin) {
    const circle = path.startsWith('circle:');
    const shape = document.createElementNS(svg.namespaceURI, circle ? 'circle' : 'path');
    if (circle) {
      const [cx, cy, r] = path.slice(7).split(',');
      for (const [key, value] of Object.entries({cx, cy, r})) shape.setAttribute(key, value);
    } else shape.setAttribute('d', path);
    svg.append(shape);
  }
  return svg;
}
function marker(name) { const node = el('span', null, 'marker'); node.append(icon(name)); return node; }
function syncLanguage() {
  $('#language').value = getLanguage();
  for (const button of document.querySelectorAll('[data-language]')) {
    const active = button.dataset.language === getLanguage();
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  }
}
function changeLanguage(language) { setLanguage(language); syncLanguage(); translatePage(); render(); }
function showSection(section) {
  currentSection = section;
  history.replaceState(null, '', location.pathname + location.search);
  $('#editor').hidden = true;
  showDetail();
  window.scrollTo({top: 0, behavior: 'instant'});
  const heading = document.querySelector(section === 'info' ? '#information h1' : '.hero h1');
  heading.setAttribute('tabindex', '-1'); heading.focus({preventScroll: true});
}
function render() {
  const root = $('#places');
  root.replaceChildren();
  const query = $('#search').value.toLocaleLowerCase();
  const places = data.locations.filter(place =>
    `${t(place.name)} ${t(place.category)} ${place.name} ${place.category}`.toLocaleLowerCase().includes(query));
  $('#placeCount').textContent = places.length;
  if (!places.length) root.append(el('div', data.locations.length
    ? 'Ничего не найдено. Попробуйте другое название.'
    : 'Места пока не добавлены. Владелец объекта скоро укажет входы и маршруты.', 'empty'));
  for (const place of places) {
    const button = action('', () => {
      currentSection = 'places';
      location.hash = new URLSearchParams({place: place.id});
    }, 'destination');
    const label = el('span', null, 'destination-label');
    label.append(el('strong', place.name, 'destination-name'), el('span', 'Показать маршрут', 'destination-caption'));
    const arrow = icon('chevron'); arrow.classList.add('chevron');
    button.append(marker(place.id), label, arrow);
    root.append(button);
  }
  const list = $('#editList'); list.replaceChildren();
  for (const place of data.locations) {
    const row = el('div', null, 'edit-row');
    row.append(el('span', place.name), action('Изменить', () => edit(place), 'quiet'),
      action('Удалить', () => {
        if (confirm(t('Удалить это место из черновика?'))) {
          try { save({...data, locations: data.locations.filter(item => item.id !== place.id)}); }
          catch { notice('Проверьте данные: название, координаты, размер фото и формат файла.'); }
        }
      }, 'quiet'));
    list.append(row);
  }
  showDetail();
}
function showDetail() {
  const id = new URLSearchParams(location.hash.slice(1)).get('place');
  const place = data.locations.find(item => item.id === id);
  const detail = $('#detail'); detail.replaceChildren();
  const information = currentSection === 'info';
  $('.hero').hidden = information || Boolean(place);
  $('#places').hidden = information || Boolean(place);
  $('#information').hidden = !information;
  detail.hidden = !place || information;
  $('#navPlaces').classList.toggle('active', !information);
  $('#navInfo').classList.toggle('active', information);
  for (const id of ['navPlaces', 'navInfo']) {
    const button = $('#' + id);
    if (button.classList.contains('active')) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  if (id && !place) notice('Эта точка не найдена в сохранённом списке. Выберите место из списка или откройте приложение при наличии связи.');
  if (!place || information) return;
  const box = el('article', null, 'detail-box');
  box.append(action('← Все места', () => showSection('places'), 'back-button'));
  const heading = el('div', null, 'detail-heading');
  const title = el('div'); title.append(el('h1', place.name));
  heading.append(marker(place.id), title); box.append(heading);
  if (place.photo) { const image = el('img'); image.src = place.photo; image.alt = t(place.name); box.append(image); }
  const pin = el('div', null, 'location-pin');
  const coordinates = el('div');
  coordinates.append(el('strong', 'Точная точка назначения'), el('p', `${place.lat}, ${place.lng}`, 'coordinates'));
  pin.append(marker('pin'), coordinates); box.append(pin);
  const instructions = place.instructions && place.instructions !== 'Точка назначения указана по ссылке, предоставленной администрацией объекта.'
    ? place.instructions : 'Точка отмечена на карте. Откройте маршрут, чтобы добраться до выбранного места.';
  box.append(el('p', instructions, 'instructions'));
  const link = el('a', 'Начать маршрут', 'button route-button');
  link.href = mapsUrl(place); link.target = '_blank'; link.rel = 'noopener';
  box.append(link, el('p', 'Маршрут откроется в Google Картах', 'maps-caption'));
  detail.append(box);
}
function save(next) {
  const checked = validateData(next);
  localStorage.setItem('visitor-draft-v1', JSON.stringify(checked)); data = checked;
  notice('Черновик сохранён на этом устройстве. Скачайте locations.json для публикации всем посетителям.'); render();
}
function edit(place) {
  for (const key of ['id', 'name', 'category', 'lat', 'lng', 'instructions']) form.elements[key].value = place[key];
  form.scrollIntoView({behavior: 'smooth'});
}
function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], {type}));
  const link = el('a'); link.href = url; link.download = name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function openQr() {
  $('#qrTitle').textContent = t('QR приложения');
  $('#qrDialog').showModal(); makeQr();
}
function makeQr() {
  try {
    const url = publicLink(APP_URL);
    const qr = window.qrcode(0, 'M'); qr.addData(url, 'Byte'); qr.make();
    const svg = qr.createSvgTag({cellSize: 6, margin: 24, scalable: true});
    $('#qrImage').innerHTML = svg;
    if (qrBlob) URL.revokeObjectURL(qrBlob);
    qrBlob = URL.createObjectURL(new Blob([svg], {type: 'image/svg+xml'}));
    $('#downloadQr').href = qrBlob; $('#downloadQr').hidden = false; $('#qrError').textContent = url;
  } catch {
    $('#qrError').textContent = t('Укажите публичный HTTPS-адрес после размещения приложения.');
    $('#qrImage').replaceChildren(); $('#downloadQr').hidden = true;
  }
}
form.onsubmit = async event => {
  event.preventDefault();
  try {
    const fields = new FormData(form), id = fields.get('id') || crypto.randomUUID();
    let photo = data.locations.find(place => place.id === id)?.photo || '';
    const file = fields.get('photo');
    if (file.size) {
      if (file.size > 2 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw Error('Invalid image');
      photo = await new Promise((resolve, reject) => {
        const reader = new FileReader(); reader.onload = () => resolve(reader.result);
        reader.onerror = reject; reader.readAsDataURL(file);
      });
    }
    const place = {id, name: fields.get('name'), category: fields.get('category'), lat: Number(fields.get('lat')),
      lng: Number(fields.get('lng')), instructions: fields.get('instructions'), photo};
    save({version: 1, locations: [...data.locations.filter(item => item.id !== id), place]}); form.reset();
  } catch { notice('Проверьте данные: название, координаты, размер фото и формат файла.'); }
};
$('#search').oninput = render;
$('#navPlaces').onclick = () => showSection('places');
$('#navInfo').onclick = () => showSection('info');
$('.brand').onclick = event => { event.preventDefault(); showSection('places'); };
$('#editorToggle').onclick = () => { $('#editor').hidden = !$('#editor').hidden; if (!$('#editor').hidden) $('#editor').scrollIntoView({behavior: 'smooth'}); };
$('#cancelEdit').onclick = () => form.reset();
$('#export').onclick = () => download('locations.json', JSON.stringify(data, null, 2), 'application/json');
$('#import').onchange = async event => {
  try {
    const file = event.target.files[0]; if (!file) return;
    if (file.size > 20 * 1024 * 1024) throw Error('File too large');
    const next = validateData(JSON.parse(await file.text()));
    if (confirm(t('Заменить местный черновик загруженным списком?'))) save(next);
  } catch { notice('Проверьте данные: название, координаты, размер фото и формат файла.'); }
  finally { event.target.value = ''; }
};
$('#reset').onclick = () => {
  if (confirm(t('Удалить местный черновик? Опубликованный список останется.'))) {
    localStorage.removeItem('visitor-draft-v1'); data = published; form.reset(); notice('Показан опубликованный список.'); render();
  }
};
$('#qrMain').onclick = () => openQr();
$('#closeQr').onclick = () => $('#qrDialog').close();
window.onhashchange = () => {
  currentSection = 'places'; $('#editor').hidden = true; showDetail(); window.scrollTo({top: 0, behavior: 'instant'});
  const heading = document.querySelector('#detail h1:not([hidden])') || document.querySelector('.hero h1');
  if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({preventScroll: true}); }
};
for (const button of document.querySelectorAll('[data-language]')) button.onclick = () => changeLanguage(button.dataset.language);
$('#language').onchange = event => changeLanguage(event.target.value);
window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt = event; $('#install').hidden = false; });
$('#install').onclick = async () => { if (installPrompt) { await installPrompt.prompt(); installPrompt = null; $('#install').hidden = true; } };
async function offline() {
  if (!('serviceWorker' in navigator)) { $('#status').textContent = t('Браузер не поддерживает офлайн-сохранение'); return; }
  try {
    const registration = await navigator.serviceWorker.register('./sw.js?v=9');
    const check = () => {
      const worker = navigator.serviceWorker.controller;
      if (!worker) { $('#status').textContent = t('Подготовка офлайн-доступа…'); return; }
      const channel = new MessageChannel();
      channel.port1.onmessage = event => {
        $('#status').textContent = t(event.data.ready ? (navigator.onLine ? 'Сохранено для офлайн-доступа' : 'Без связи · сохранённая версия') : 'Офлайн-копия ещё не готова');
        $('.connection').classList.toggle('offline', !navigator.onLine);
      };
      worker.postMessage({type: 'CHECK_READY'}, [channel.port2]);
    };
    navigator.serviceWorker.addEventListener('controllerchange', check);
    window.addEventListener('online', check); window.addEventListener('offline', check); check();
    const installing = registration.installing;
    if (installing) installing.addEventListener('statechange', () => {
      if (installing.state === 'redundant' && !navigator.serviceWorker.controller) $('#status').textContent = t('Офлайн-сохранение недоступно');
    });
  } catch { $('#status').textContent = t('Офлайн-сохранение недоступно'); }
}
syncLanguage(); translatePage();
$('#places').setAttribute('aria-busy', 'true');
$('#places').append(el('div', 'Загружаем места…', 'empty'));
try {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  let response;
  try { response = await fetch('./locations.json', {cache: 'no-store', signal: controller.signal}); }
  finally { clearTimeout(timeout); }
  if (!response.ok) throw Error('Unavailable');
  published = validateData(await response.json()); data = published;
} catch { notice('Не удалось загрузить список мест. Попробуйте открыть приложение при наличии связи.'); }
try {
  const stored = localStorage.getItem('visitor-draft-v1');
  if (stored) { data = validateData(JSON.parse(stored)); notice('Показан местный черновик. Для публикации скачайте locations.json.'); }
} catch { notice('Местный черновик недоступен. Показан опубликованный список.'); }
$('#places').removeAttribute('aria-busy');
render(); offline();
