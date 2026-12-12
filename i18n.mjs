const languages=['pl','uk','en','de','es'];
const rows=[
['Ищу теплицу','Szukam szklarni','Шукаю теплицю','Find a greenhouse','Gewächshaus finden','Busco un invernadero'],
['Выберите номер 1–6','Wybierz numer 1–6','Виберіть номер 1–6','Choose number 1–6','Nummer 1–6 wählen','Elige el número 1–6'],
['Общий вход 1–2','Wspólne wejście 1–2','Спільний вхід 1–2','Shared entrance 1–2','Gemeinsamer Eingang 1–2','Entrada compartida 1–2'],
['Общий вход 3–4','Wspólne wejście 3–4','Спільний вхід 3–4','Shared entrance 3–4','Gemeinsamer Eingang 3–4','Entrada compartida 3–4'],
['Вход в теплицу','Wejście do szklarni','Вхід до теплиці','Greenhouse entrance','Gewächshauseingang','Entrada al invernadero'],
['Теплица №1','Szklarnia 1','Теплиця №1','Greenhouse 1','Gewächshaus 1','Invernadero 1'],
['Теплица №2','Szklarnia 2','Теплиця №2','Greenhouse 2','Gewächshaus 2','Invernadero 2'],
['Теплица №3','Szklarnia 3','Теплиця №3','Greenhouse 3','Gewächshaus 3','Invernadero 3'],
['Теплица №4','Szklarnia 4','Теплиця №4','Greenhouse 4','Gewächshaus 4','Invernadero 4'],
['Теплица №5','Szklarnia 5','Теплиця №5','Greenhouse 5','Gewächshaus 5','Invernadero 5'],
['Теплица №6','Szklarnia 6','Теплиця №6','Greenhouse 6','Gewächshaus 6','Invernadero 6'],
['IT · Легализация · Рекрутация','IT · Legalizacja · Rekrutacja','IT · Легалізація · Рекрутинг','IT · Legalisation · Recruitment','IT · Legalisierung · Recruiting','IT · Legalización · Reclutamiento'],
['Язык','Język','Мова','Language','Sprache','Idioma'],
['ДОБРО ПОЖАЛОВАТЬ','WITAMY W SIECHNICACH','ЛАСКАВО ПРОСИМО','WELCOME TO SIECHNICE','WILLKOMMEN IN SIECHNICE','BIENVENIDO A SIECHNICE'],
['Куда вам нужно?','Dokąd chcesz dotrzeć?','Куди вам потрібно?','Where are you heading?','Wohin möchten Sie?','¿Adónde quieres ir?'],
['Выберите место — маршрут сразу откроется в Google Картах.','Wybierz miejsce — trasa otworzy się od razu w Mapach Google.','Виберіть місце — маршрут одразу відкриється в Google Картах.','Choose your destination to open directions in Google Maps.','Wählen Sie Ihr Ziel — die Route öffnet sich direkt in Google Maps.','Elige tu destino y abre la ruta directamente en Google Maps.'],
['Навигация для гостей','Nawigacja dla gości','Навігація для гостей','Visitor directions','Navigation für Gäste','Navegación para visitantes'],
['Места назначения','Miejsca docelowe','Місця призначення','Destinations','Ziele','Destinos'],
['Открыть маршрут','Otwórz trasę','Відкрити маршрут','Open directions','Route öffnen','Abrir ruta'],
['Бюро / секретариат','Biuro / sekretariat','Бюро / секретаріат','Office / reception','Büro / Sekretariat','Oficina / secretaría'],
['Кадры','Kadry','Відділ кадрів','Human resources','Personalabteilung','Recursos humanos'],
['Логистика / сортовня','Logistyka / sortownia','Логістика / сортувальня','Logistics / sorting facility','Logistik / Sortieranlage','Logística / clasificación'],
['Охрана растений','Ochrona roślin','Захист рослин','Plant protection','Pflanzenschutz','Protección vegetal'],
['Загружаем места…','Wczytywanie miejsc…','Завантажуємо місця…','Loading destinations…','Ziele werden geladen…','Cargando destinos…'],
['Не удалось загрузить список мест. Попробуйте открыть приложение при наличии связи.','Nie udało się wczytać miejsc. Otwórz aplikację z dostępem do internetu.','Не вдалося завантажити місця. Відкрийте застосунок за наявності зв’язку.','Could not load destinations. Open the app with an internet connection.','Ziele konnten nicht geladen werden. Öffnen Sie die App mit Internetverbindung.','No se pudieron cargar los destinos. Abre la aplicación con conexión.']
];
let language=(globalThis.navigator?.language||'pl').split('-')[0];
try{language=localStorage.getItem('visitor-language')||language;}catch{}
if(!languages.includes(language))language='pl';
const source=new Map();for(const row of rows)for(const text of row)if(!source.has(text))source.set(text,row);
export const getLanguage=()=>language;
export function translate(text,locale){return source.get(text)?.[languages.indexOf(locale)+1]??text;}
export function t(text){return translate(text,language);}
export function setLanguage(value){if(languages.includes(value)){language=value;try{localStorage.setItem('visitor-language',value);}catch{}document.documentElement.lang=value;}}
const originals=new WeakMap();
export function translatePage(){
 document.documentElement.lang=language;
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode;if(['SCRIPT','STYLE'].includes(node.parentElement?.tagName))continue;
  const text=node.textContent.trim();
  if(!originals.has(node)&&source.has(text))originals.set(node,source.get(text)[0]);
  if(originals.has(node))node.textContent=node.textContent.replace(text,t(originals.get(node)));
 }
 document.querySelector('.destinations')?.setAttribute('aria-label',t('Места назначения'));
 document.querySelector('.language-switch')?.setAttribute('aria-label',t('Язык'));
 document.title='Siechnice · '+t('Навигация для гостей');
}
