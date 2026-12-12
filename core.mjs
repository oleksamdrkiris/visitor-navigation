import './validation.js?v=22';
export const validateData = globalThis.SiteNavigatorData.validateData;
export function mapsUrl(p) {
  return 'https://www.google.com/maps/dir/?'+new URLSearchParams({api:'1',destination:`${p.lat},${p.lng}`,travelmode:'driving',dir_action:'navigate'});
}
export function publicLink(base) {
  const u = new URL(base);
  if (u.protocol!=='https:' || /^(localhost|127\.|\[::1\])/.test(u.hostname) || u.username || u.password) throw Error('Укажите публичный HTTPS-адрес после размещения приложения.');
  u.search=''; u.hash=''; return u.href;
}
