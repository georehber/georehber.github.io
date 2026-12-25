// Hatay Kent Rehberi altlığı: OpenFreeMap vektör karoları (OpenMapTiles şeması) üzerine kendi çizimimiz.
// Bina katmanı bilerek yok: OpenStreetMap bina verisi 6 Şubat 2023 öncesini gösterebiliyor.

const ACIK = {
  zemin: '#f5f3ec', yerlesim: '#ebe8df', orman: '#d3e3c4', cayir: '#e3ecd3', park: '#d5e8c8', kum: '#f1e6c8',
  su: '#a8d0ea', suYazi: '#3f7ba6', suHale: '#d6ebf7', yol: '#ffffff', yolKenar: '#d9d4c7', ana: '#fff0c9', anaKenar: '#e2c98f',
  otoyol: '#ffd98c', otoyolKenar: '#dda84a', ray: '#b9b4a8', patika: '#c5b99b', sinir: '#8f7fa6',
  yazi: '#2c3442', yazi2: '#6a7180', hale: '#ffffff', maske: '#f5f3ec', maskeOp: 0.62,
  golge: '#5d6b52', isik: '#ffffff', vurgu: '#6e6a4e', golgeGuc: 0.34, ilce: '#003286'
};
const KOYU = {
  zemin: '#161c28', yerlesim: '#1c2432', orman: '#18291f', cayir: '#1a2723', park: '#1a2f22', kum: '#2a2a26',
  su: '#0c2c49', suYazi: '#6fa6cf', suHale: '#0a2238', yol: '#2e394b', yolKenar: '#111722', ana: '#3d495e', anaKenar: '#111722',
  otoyol: '#6b5a34', otoyolKenar: '#111722', ray: '#3a4456', patika: '#38445a', sinir: '#7d73a0',
  yazi: '#dfe6f1', yazi2: '#94a1b7', hale: '#121824', maske: '#10151f', maskeOp: 0.6,
  golge: '#05070b', isik: '#46536a', vurgu: '#0b0f16', golgeGuc: 0.42, ilce: '#8fb4ff'
};

const AD = ['coalesce', ['get', 'name:tr'], ['get', 'name']];
// OpenStreetMap'te Antakya kentinin Türkçe adı il adıyla (Hatay) kayıtlı; haritada kentin kendi adını yazarız.
const SEHIR = ['case', ['==', AD, 'Hatay'], 'Antakya', AD];
const sinif = (...s) => ['match', ['get', 'class'], s, true, false];
const kalinlik = (...d) => ['interpolate', ['exponential', 1.5], ['zoom'], ...d];
const omt = (id, type, kaynakKatman, ek) => ({ id, type, source: 'omt', 'source-layer': kaynakKatman, ...ek });

// Yükselti karoları bölgede 12. yakınlaştırma düzeyine kadar var; sonrası aynı karodan büyütülür.
const YUKSELTI = { type: 'raster-dem', tiles: ['https://tiles.mapterhorn.com/{z}/{x}/{y}.webp'], encoding: 'terrarium', tileSize: 512, maxzoom: 12,
  attribution: '<a href="https://mapterhorn.com/attribution" target="_blank" rel="noopener">© Mapterhorn</a>' };

export function altlik(koyu) {
  const r = koyu ? KOYU : ACIK;
  const yazi = (boyut, ek = {}) => ({
    'text-field': AD, 'text-font': ['Noto Sans Regular'], 'text-size': boyut, 'text-max-width': 8, 'text-padding': 6, ...ek
  });
  const hale = (renk = r.yazi, h = r.hale) => ({ 'text-color': renk, 'text-halo-color': h, 'text-halo-width': 1.5 });
  return {
    renk: r,
    kaynaklar: {
      omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
      golge: { ...YUKSELTI }, arazi: { ...YUKSELTI }
    },
    alt: [
      { id: 'zemin', type: 'background', paint: { 'background-color': r.zemin } },
      omt('yerlesim', 'fill', 'landuse', { filter: sinif('residential', 'suburb', 'neighbourhood', 'commercial', 'industrial', 'retail'), paint: { 'fill-color': r.yerlesim } }),
      omt('orman', 'fill', 'landcover', { filter: sinif('wood'), paint: { 'fill-color': r.orman, 'fill-opacity': 0.85 } }),
      omt('cayir', 'fill', 'landcover', { filter: sinif('grass', 'wetland'), paint: { 'fill-color': r.cayir, 'fill-opacity': 0.8 } }),
      omt('kum', 'fill', 'landcover', { filter: sinif('sand'), paint: { 'fill-color': r.kum } }),
      omt('park', 'fill', 'park', { paint: { 'fill-color': r.park, 'fill-opacity': 0.45 } }),
      { id: 'yukselti', type: 'hillshade', source: 'golge', paint: {
        'hillshade-exaggeration': ['interpolate', ['linear'], ['zoom'], 7, r.golgeGuc, 13, r.golgeGuc * 0.75, 16, 0.12],
        'hillshade-shadow-color': r.golge, 'hillshade-highlight-color': r.isik, 'hillshade-accent-color': r.vurgu } },
      { id: 'maske', type: 'fill', source: 'maske', paint: { 'fill-color': r.maske, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 11, r.maskeOp, 13, 0] } },
      omt('su', 'fill', 'water', { paint: { 'fill-color': r.su } }),
      omt('dere', 'line', 'waterway', { paint: { 'line-color': r.su, 'line-width': kalinlik(9, 0.6, 13, 1.6, 17, 6) } }),
      omt('pist', 'line', 'aeroway', { minzoom: 10, filter: sinif('runway', 'taxiway'), paint: { 'line-color': r.yolKenar, 'line-width': kalinlik(10, 1, 15, 14) } }),
      omt('patika', 'line', 'transportation', { minzoom: 13.5, filter: sinif('path', 'track'), paint: { 'line-color': r.patika, 'line-width': kalinlik(14, 0.8, 18, 2.4), 'line-dasharray': [2, 1.6] } }),
      omt('ray', 'line', 'transportation', { minzoom: 9, filter: sinif('rail'), paint: { 'line-color': r.ray, 'line-width': kalinlik(9, 0.6, 16, 2.2) } }),
      omt('sokak-k', 'line', 'transportation', { minzoom: 12.5, filter: sinif('minor', 'service'), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': r.yolKenar, 'line-width': kalinlik(12.5, 0.8, 15, 5, 18, 17) } }),
      omt('ana-k', 'line', 'transportation', { minzoom: 8, filter: sinif('primary', 'secondary', 'tertiary', 'trunk'), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': r.anaKenar, 'line-width': kalinlik(8, 1.4, 12, 4, 15, 9, 18, 27) } }),
      omt('oto-k', 'line', 'transportation', { minzoom: 6, filter: sinif('motorway'), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': r.otoyolKenar, 'line-width': kalinlik(6, 1.4, 10, 3.6, 14, 9, 18, 30) } }),
      omt('sokak', 'line', 'transportation', { minzoom: 12.5, filter: sinif('minor', 'service'), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': r.yol, 'line-width': kalinlik(12.5, 0.3, 15, 3.6, 18, 14) } }),
      omt('ana', 'line', 'transportation', { minzoom: 8, filter: sinif('primary', 'secondary', 'tertiary', 'trunk'), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': r.ana, 'line-width': kalinlik(8, 0.7, 12, 2.6, 15, 7, 18, 23) } }),
      omt('oto', 'line', 'transportation', { minzoom: 6, filter: sinif('motorway'), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': r.otoyol, 'line-width': kalinlik(6, 0.7, 10, 2.2, 14, 6.5, 18, 26) } }),
      omt('ulke', 'line', 'boundary', { filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]], paint: { 'line-color': r.sinir, 'line-width': kalinlik(6, 1.2, 14, 3), 'line-dasharray': [4, 2] } })
    ],
    yazilar: [
      omt('y-dere', 'symbol', 'waterway', { minzoom: 11, layout: yazi(11, { 'symbol-placement': 'line', 'text-font': ['Noto Sans Italic'] }), paint: hale(r.suYazi, r.suHale) }),
      omt('y-su', 'symbol', 'water_name', { layout: yazi(12.5, { 'text-font': ['Noto Sans Italic'], 'text-letter-spacing': 0.08 }), paint: hale(r.suYazi, r.suHale) }),
      omt('y-sokak', 'symbol', 'transportation_name', { minzoom: 14.5, filter: sinif('minor', 'service', 'path'), layout: yazi(10.5, { 'symbol-placement': 'line' }), paint: hale(r.yazi2) }),
      omt('y-ana', 'symbol', 'transportation_name', { minzoom: 12.5, filter: sinif('primary', 'secondary', 'tertiary', 'trunk'), layout: yazi(11.5, { 'symbol-placement': 'line' }), paint: hale(r.yazi2) }),
      omt('y-zirve', 'symbol', 'mountain_peak', { minzoom: 10.5, filter: ['has', 'name'], layout: yazi(10.5, { 'text-field': ['concat', '▲ ', AD], 'text-font': ['Noto Sans Italic'] }), paint: hale(r.yazi2) }),
      omt('y-mahalle', 'symbol', 'place', { minzoom: 11.5, filter: sinif('suburb', 'quarter', 'neighbourhood', 'hamlet', 'village'), layout: yazi(['interpolate', ['linear'], ['zoom'], 11, 10.5, 15, 13]), paint: hale(r.yazi2) }),
      omt('y-kasaba', 'symbol', 'place', { minzoom: 7.5, filter: sinif('town'), layout: yazi(['interpolate', ['linear'], ['zoom'], 8, 11.5, 13, 16], { 'text-font': ['Noto Sans Bold'], 'symbol-sort-key': ['get', 'rank'] }), paint: hale() }),
      omt('y-sehir', 'symbol', 'place', { filter: sinif('city'), layout: yazi(['interpolate', ['linear'], ['zoom'], 6, 12, 12, 19], { 'text-field': SEHIR, 'text-font': ['Noto Sans Bold'], 'symbol-sort-key': ['get', 'rank'] }), paint: hale() }),
      omt('y-ulke', 'symbol', 'place', { maxzoom: 9, filter: sinif('country'), layout: yazi(14, { 'text-transform': 'uppercase', 'text-letter-spacing': 0.18 }), paint: hale(r.yazi2) })
    ]
  };
}
