// Hatay Kent Rehberi altlığı: OpenFreeMap vektör karoları (OpenMapTiles şeması) üzerine kendi çizimimiz.
// Binalar OpenStreetMap'ten alınmaz (6 Şubat 2023 öncesini gösterebiliyor); kendi karolarımız kullanılır.

const ACIK = {
  zemin: '#f5f3ec', yerlesim: '#ebe8df', orman: '#d3e3c4', cayir: '#e3ecd3', park: '#d5e8c8', kum: '#f1e6c8',
  su: '#a8d0ea', suYazi: '#3f7ba6', suHale: '#d6ebf7', yol: '#ffffff', yolKenar: '#d9d4c7', ana: '#fff0c9', anaKenar: '#e2c98f',
  otoyol: '#ffd98c', otoyolKenar: '#dda84a', ray: '#b9b4a8', patika: '#c5b99b', sinir: '#8f7fa6',
  yazi: '#2c3442', yazi2: '#6a7180', hale: '#ffffff', maske: '#f5f3ec', maskeOp: 0.62,
  golge: '#5d6b52', isik: '#ffffff', vurgu: '#6e6a4e', golgeGuc: 0.34, ilce: '#003286', cephe: ['#fbf0d9', '#fbf8f1', '#f7e3bb', '#f3d0b5', '#ebe9e5', '#e8ead6', '#f0e0c8', '#dde6ec'], bina: '#e0d9ca', binaKenar: '#c4bba7', cati: ['#d64541', '#f7e07a', '#c3da62', '#7fbf4d', '#3a9447', '#125a34'], catiOp: 0.998
};
const KOYU = {
  zemin: '#121826', yerlesim: '#182033', orman: '#14382b', cayir: '#1b3a30', park: '#1d4a35', kum: '#4a4230',
  su: '#0e4a7a', suYazi: '#9fd0f5', suHale: '#0a2c4a', yol: '#3c4964', yolKenar: '#0c111c', ana: '#6b6352', anaKenar: '#0c111c',
  otoyol: '#b0873c', otoyolKenar: '#0c111c', ray: '#566380', patika: '#56705f', sinir: '#9a8cc4',
  yazi: '#eef3fb', yazi2: '#a9b6cc', hale: '#0c111c', maske: '#0d121c', maskeOp: 0.6,
  golge: '#05070b', isik: '#46536a', vurgu: '#0b0f16', golgeGuc: 0.42, ilce: '#8fb4ff', cephe: ['#66707f', '#746f6c', '#5f7078', '#6a6b7c', '#777a80', '#6a7168', '#7b7068', '#5d6c84'], bina: '#56617a', binaKenar: '#8290ab', cati: ['#c2403d', '#e6d478', '#b3cb5c', '#74b34c', '#3a9549', '#167043'], catiOp: 0.996
};

// Temsilî cephe: pencereler resimle değil, MapLibre'nin bina gölgelendiricisine eklenen birkaç satırla çizilir; kat sayısı yükseklikten bulunur.
// Çatı potansiyeli açıkken çatı sınıf renginde, duvar sade kalır: katmanın saydamlığı (catiOp) gölgelendiriciye işaret olarak geçer.
// Kütüphanenin iç yazımına bağlıdır: sürüm değişirse hiçbir şey eklenmez, binalar düz renkle çizilir.
const PARCA = ['in vec4 v_color;void main() {fragColor=v_color;', `in vec4 v_color;in highp vec4 v_cephe;
float serit(highp float x,float a,float b,float w){return clamp((x-a)/w+.5,0.,1.)-clamp((x-b)/w+.5,0.,1.);}
void main() {vec4 c=v_color;highp float w=v_cephe.w;bool ges=w>3.5;if(ges)w-=4.;
highp float kat=max(1.,floor((v_cephe.z-1.)/3.1+.5));
highp vec2 g=vec2(v_cephe.x/3.4,v_cephe.y/v_cephe.z*kat);
highp vec2 fw=max(fwidth(g),vec2(.001));
if(ges&&(w>2.5||(w>.5&&w<1.5))){}
else if(w>.5&&w<1.5){bool kiremit=v_cephe.z<7.&&c.r-c.b>.1;c.rgb=kiremit?mix(c.rgb,vec3(.8,.52,.4),.52):mix(c.rgb,vec3(.93,.92,.9),.55);}
else if(w<2.5){
if(ges)c.rgb=mix(w<.5?vec3(.9,.885,.85):vec3(.2,.24,.33),c.rgb,.22);
float yakin=1.-smoothstep(.22,.6,max(fw.x,fw.y));
highp vec2 f=fract(g),n=floor(g);bool dukkan=n.y<.5&&kat>3.5;
float pen=dukkan?serit(f.x,.08,.92,fw.x)*serit(f.y,.06,.74,fw.y):serit(f.x,.27,.73,fw.x)*serit(f.y,.3,.78,fw.y);
pen=mix(.2,pen,yakin);
float doseme=serit(f.y,-.05,.07,fw.y)*yakin,dip=exp(-v_cephe.y*.28);
highp float z=fract(sin(dot(n,vec2(12.9898,78.233))+v_cephe.z*3.7)*43758.5453);
if(w<.5){c.rgb*=(1.-.1*doseme)*(1.-.2*dip);
c.rgb=mix(c.rgb,mix(vec3(.3,.4,.48),vec3(.58,.7,.78),f.y*.7+z*.3)*(.55+.45*c.g),pen*.72);}
else{float isik=mix(.34,step(.64,z),yakin),parlak=.72+.28*fract(z*7.3);
vec3 lamba=fract(z*31.7)>.8?vec3(.8,.9,1.):vec3(1.,.8,.47);
c.rgb=c.rgb*(1.+.15*doseme)+vec3(.36,.2,.06)*dip;
c.rgb=mix(c.rgb,mix(c.rgb*.5,lamba*parlak,isik),pen*.95);}
}else{c.rgb=mix(c.rgb,vec3(.47,.51,.58),.5);}
fragColor=c;`];
const KOSE = [
  ['out vec4 v_color;', 'out vec4 v_color;out highp vec4 v_cephe;'],
  // Karo birimi 15. düzeyde, Hatay enleminde 0,12 m. w: 0 gündüz duvarı, 1 gündüz çatısı, 2 gece duvarı, 3 gece çatısı; çatı potansiyeli açıkken 4 fazlası
  ['v_color*=u_opacity;', 'v_cephe=vec4(a_normal_ed.w*.12,t>0.0?height-height_terrain3d_offset:base-base_terrain3d_offset,max(1.0,height-height_terrain3d_offset),(normal.y==0.0&&normal.z==16384.0?1.0:0.0)+(u_opacity<.9995?(u_opacity<.997?6.0:4.0):colorvalue<.5?2.0:0.0));v_color*=u_opacity;']
];
export function cepheKur() {
  const G = window.WebGL2RenderingContext?.prototype;
  if (!G || G.cephe || window.maplibregl?.getVersion?.() !== '5.24.1') return;
  const asil = G.shaderSource;
  G.cephe = true;
  G.shaderSource = function (golge, kod) {
    if (kod.includes(PARCA[0])) kod = kod.replace(PARCA[0], PARCA[1]);
    else if (kod.includes('a_normal_ed') && KOSE.every(([a]) => kod.includes(a))) KOSE.forEach(([a, b]) => { kod = kod.replace(a, b); });
    return asil.call(this, golge, kod);
  };
}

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
      ...(koyu ? [omt('cadde-isik', 'line', 'transportation', { minzoom: 13, filter: sinif('primary', 'secondary', 'tertiary', 'trunk', 'motorway'), paint: { 'line-color': '#e0a24e', 'line-opacity': ['interpolate', ['linear'], ['zoom'], 13, 0, 14.5, 0.55], 'line-width': kalinlik(13, 8, 15, 24, 18, 90), 'line-blur': kalinlik(13, 6, 15, 18, 18, 70) } })] : []),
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
