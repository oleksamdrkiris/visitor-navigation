export function validateData(data) {
  if (!data || data.version !== 1 || !Array.isArray(data.locations) || data.locations.length > 200) throw Error('Нужен файл locations.json версии 1, не более 200 мест.');
  const ids = new Set();
  return {version:1, locations:data.locations.map(p => {
    if (!p || typeof p.id !== 'string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(p.id) || ids.has(p.id)) throw Error('Некорректный или повторяющийся ID места.');
    ids.add(p.id);
    if (typeof p.name !== 'string' || !p.name.trim() || p.name.length > 100) throw Error('Укажите название места до 100 символов.');
    if (!Number.isFinite(p.lat) || Math.abs(p.lat)>90 || !Number.isFinite(p.lng) || Math.abs(p.lng)>180) throw Error('Проверьте координаты.');
    if (typeof (p.category ?? '') !== 'string' || (p.category ?? '').length>60 || typeof (p.instructions ?? '') !== 'string' || (p.instructions ?? '').length>4000) throw Error('Слишком длинное описание.');
    if (p.photo && (typeof p.photo !== 'string' || p.photo.length>2800000 || !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(p.photo))) throw Error('Фото должно быть JPEG, PNG или WebP до 2 МБ.');
    return {id:p.id,name:p.name.trim(),category:p.category??'',lat:p.lat,lng:p.lng,instructions:p.instructions??'',photo:p.photo??''};
  })};
}
export function mapsUrl(p) {
  return 'https://www.google.com/maps/dir/?'+new URLSearchParams({api:'1',destination:`${p.lat},${p.lng}`,travelmode:'driving',dir_action:'navigate'});
}
export function publicLink(base,id) {
  const u = new URL(base);
  if (u.protocol!=='https:' || /^(localhost|127\.|\[::1\])/.test(u.hostname) || u.username || u.password) throw Error('Укажите публичный HTTPS-адрес после размещения приложения.');
  u.search=''; u.hash=id?new URLSearchParams({place:id}).toString():''; return u.href;
}
