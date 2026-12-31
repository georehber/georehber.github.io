import { altlik, cepheKur } from './stil.js?v=20270102-13';

const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];
const kacis = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sayi = (n, b = 0) => n.toLocaleString('tr-TR', { maximumFractionDigits: b });
const mobil = matchMedia('(max-width: 860px)');
const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
const fareVar = matchMedia('(hover: hover)').matches;

/* ---------- Simgeler ---------- */
const CIZ = 'fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"';
const cipler = $('#cipler');
const S = {
  hastane: `<path d="M12 5v14M5 12h14" ${CIZ} stroke-width="4.4"/>`,
  eczane: `<g transform="rotate(45 12 12)"><rect x="7.6" y="2.6" width="8.800" height="18.800" rx="4.400" ${CIZ} stroke-width="1.900"/><path d="M7.600 12V7a4.400 4.400 0 0 1 8.800 0v5z" fill="currentColor"/></g>`,
  dis: '<path d="M7.500 3.500C5 3.500 3.700 5.600 3.700 8c0 2 1 3.300 1.400 5.100.5 2.400.6 7.400 2.600 7.400 2 0 1.500-5.500 4.300-5.500s2.300 5.500 4.300 5.500 2.100-5 2.600-7.400c.4-1.800 1.400-3.100 1.400-5.100 0-2.400-1.300-4.500-3.800-4.500-1.800 0-3 1-4.500 1s-2.700-1-4.500-1z" fill="currentColor"/>',
  cami: '<path d="M3 21v-6.500h13V21h-4.500v-2.200a2 2 0 0 0-4 0V21zM3.600 13.500a6 6 0 0 1 5.200-5.700V5.500h1.400v2.300a6 6 0 0 1 5.200 5.700zM17.700 21V8.500L19.500 4l1.800 4.500V21z" fill="currentColor"/>',
  kilise: `<path d="M12 2v7M9.300 4.500h5.400" ${CIZ} stroke-width="2"/><path d="M4.500 21v-7.500L12 8.500l7.500 5V21H14v-3.500a2 2 0 0 0-4 0V21z" fill="currentColor"/>`,
  muze: '<path d="M2.500 9L12 3.500 21.500 9v1.600h-19zM4.500 12h3v6h-3zM10.500 12h3v6h-3zM16.500 12h3v6h-3zM2.500 19.300h19v1.900h-19z" fill="currentColor"/>',
  kale: '<path d="M3.500 21V4h3.200v2.600h3.200V4h4.200v2.600h3.200V4h3.200v17H14.500v-4a2.500 2.500 0 0 0-5 0v4z" fill="currentColor"/>',
  magara: '<path d="M2.500 20.500C2.500 10 6.500 4 12 4s9.500 6 9.500 16.500H16c0-5.500-1.500-8.500-4-8.500s-4 3-4 8.500z" fill="currentColor"/>',
  carsi: `<path d="M4.500 8.500h15L18.300 21H5.700z" fill="currentColor"/><path d="M8.500 8.500V7a3.500 3.500 0 0 1 7 0v1.500" ${CIZ} stroke-width="2"/>`,
  koy_: '<path d="M12 3.500l9.500 8.300H19V20.500h-4.800V15H9.800v5.500H5v-8.700H2.500z" fill="currentColor"/>',
  sokak: `<path d="M8 3.500L4 20.500M16 3.500l4 17M12 4.500v2.500M12 11v2.500M12 17.500V20" ${CIZ} stroke-width="2.200"/>`,
  kemer: '<path d="M2.500 4.500h19V21h-4v-5.500a5.500 5.500 0 0 0-11 0V21h-4z" fill="currentColor"/>',
  deniz: `<path d="M3 8c2.200-2 3.800-2 6 0s3.800 2 6 0 3.800-2 6 0M3 13c2.200-2 3.800-2 6 0s3.800 2 6 0 3.800-2 6 0M3 18c2.200-2 3.800-2 6 0s3.800 2 6 0 3.800-2 6 0" ${CIZ} stroke-width="2.200"/>`,
  dag: '<path d="M1.500 20L9 6.500l4.200 7.300L15.500 10l7 10z" fill="currentColor"/>',
  bina: '<path d="M12 2.500L21 7.500v2H3v-2zM4.500 11h2.800v6.500H4.500zM10.600 11h2.800v6.500h-2.800zM16.700 11h2.800v6.500h-2.800zM3 19h18v2.500H3z" fill="currentColor"/>',
  agac: '<path d="M12 2.500a5.500 5.500 0 0 1 5.300 4 4.800 4.800 0 0 1-.8 9.500H13.300V21.500h-2.600V16H7.500a4.800 4.800 0 0 1-.8-9.500 5.500 5.500 0 0 1 5.300-4z" fill="currentColor"/>',
  geri: `<path d="M15 5l-7 7 7 7" ${CIZ} stroke-width="2.200"/>`,
  ileri: `<path d="M9 5l7 7-7 7" ${CIZ} stroke-width="2.200"/>`,
  cift: `<path d="M6 6l6 6-6 6M13 6l6 6-6 6" ${CIZ} stroke-width="2.400"/>`,
  ara: `<circle cx="10.500" cy="10.500" r="6.500" ${CIZ} stroke-width="2"/><path d="M15.500 15.500L20.500 20.500" ${CIZ} stroke-width="2"/>`,
  kapat: `<path d="M6 6l12 12M18 6L6 18" ${CIZ} stroke-width="2"/>`,
  yildiz: `<path d="M12 3.200l2.700 5.700 6.200.8-4.600 4.300 1.200 6.200L12 17.200l-5.500 3 1.200-6.200L3.100 9.700l6.200-.8z" ${CIZ.replace('fill="none" ', '')} stroke-width="1.800"/>`,
  paylas: `<path d="M12 15V4M8 7.500L12 3.500l4 4M5 12.500V20h14v-7.500" ${CIZ} stroke-width="2"/>`,
  tel: `<path d="M5 4h4l1.700 4.500-2.300 1.600a12 12 0 0 0 5.500 5.500l1.600-2.300L20 15v4a1.500 1.500 0 0 1-1.700 1.500C10.500 19.700 4.300 13.500 3.500 5.700A1.500 1.500 0 0 1 5 4z" ${CIZ} stroke-width="1.900"/>`,
  yol: `<path d="M12 2.800l9.200 9.200-9.200 9.200L2.800 12z" ${CIZ} stroke-width="1.900"/><path d="M9 15v-3.500h6M12.800 9l2.500 2.500-2.500 2.500" ${CIZ} stroke-width="1.900"/>`,
  web: `<circle cx="12" cy="12" r="9" ${CIZ} stroke-width="1.800"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" ${CIZ} stroke-width="1.800"/>`,
  igne: `<path d="M12 21.500S5 15 5 9.800a7 7 0 0 1 14 0C19 15 12 21.500 12 21.500z" ${CIZ} stroke-width="1.900"/><circle cx="12" cy="9.800" r="2.400" ${CIZ} stroke-width="1.900"/>`,
  konum: `<circle cx="12" cy="12" r="3.200" fill="currentColor"/><circle cx="12" cy="12" r="7" ${CIZ} stroke-width="1.900"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3" ${CIZ} stroke-width="1.900"/>`,
  tum: `<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" ${CIZ} stroke-width="2.100"/>`,
  arti: `<path d="M12 5v14M5 12h14" ${CIZ} stroke-width="2.200"/>`,
  eksi: `<path d="M5 12h14" ${CIZ} stroke-width="2.200"/>`,
  rota: `<circle cx="6" cy="18.500" r="2.500" ${CIZ} stroke-width="2"/><circle cx="18" cy="5.500" r="2.500" ${CIZ} stroke-width="2"/><path d="M8.500 18.500H16a3.300 3.300 0 0 0 0-6.500H8a3.300 3.300 0 0 1 0-6.500h7.500" ${CIZ} stroke-width="2"/>`,
  ay: `<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z" ${CIZ} stroke-width="1.900"/>`,
  cati: `<path d="M2.500 14.500L12 7.500l9.500 7M5.500 13v7.500h13V13" ${CIZ} stroke-width="2"/><path d="M12 1.500v2.500M5.800 3.800l1.600 1.900M18.200 3.800l-1.600 1.900" ${CIZ} stroke-width="1.900"/>`,
  simsek: `<path d="M13 2.500L5 13.500h6l-1 8 8-11h-6z" ${CIZ} stroke-width="1.900"/>`,
  gunes: `<circle cx="12" cy="12" r="4.200" ${CIZ} stroke-width="1.900"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400" ${CIZ} stroke-width="1.900"/>`
};
const sv = (ad, b = 20) => `<svg width="${b}" height="${b}" viewBox="0 0 24 24" aria-hidden="true">${S[ad]}</svg>`;

/* ---------- Çatı güneş potansiyeli: sabitler ---------- */
// Geometrik aralık (her sınır öncekinin iki katı): üretim dağılımı sağa çok çarpık. Birim MWh/yıl; karodaki m bunun 10 katıdır
const CATI_SINIR = [10, 20, 40, 80], CATI_DILIM = ['10 altı', '10 - 20', '20 - 40', '40 - 80', '80 üstü'];
// İlçe başına uygun çatı sayısı: CBS_Calismalari/hatay_cati_ges/kod/04_sonuc.py çıktısı
const CATI_ADET = { Antakya: 50348, İskenderun: 37093, Arsuz: 33444, Samandağ: 27942, Dörtyol: 25963, Kırıkhan: 24997, Defne: 24735, Reyhanlı: 22279, Altınözü: 19411, Hassa: 15298, Erzin: 13294, Yayladağı: 13236, Belen: 10298, Payas: 8196, Kumlu: 4678 };
const catiAdet = (ilce) => CATI_ADET[ilce] || Object.values(CATI_ADET).reduce((t, n) => t + n, 0);
const CATI_UST = 0.6 / 0.28, CATI_RENK = '#0f7c86';
const koyuMu = () => document.body.classList.contains('dark');

/* ---------- Kategoriler ---------- */
const KAT = {
  kultur: { ad: 'Kültür', uzun: 'Kültürel miras', renk: '#a8480c', simge: 'muze' },
  inanc: { ad: 'İnanç', uzun: 'İnanç mekânları', renk: '#6d3fc4', simge: 'cami' },
  doga: { ad: 'Doğa', uzun: 'Doğa ve gezi', renk: '#2f7a3a', simge: 'dag' },
  hastane: { ad: 'Hastane', uzun: 'Hastaneler', renk: '#cf2740', simge: 'hastane' },
  eczane: { ad: 'Eczane', uzun: 'Eczaneler', renk: '#d9480f', simge: 'eczane' },
  dis: { ad: 'Diş', uzun: 'Diş sağlığı', renk: '#0b76c5', simge: 'dis' },
  resmi: { ad: 'Resmî', uzun: 'Resmî kurumlar', renk: '#46566e', simge: 'bina' }
};
const TIP = { church: 'kilise', mosque: 'cami', masjid: 'cami', museum: 'muze', castle: 'kale', cave_tunnel: 'magara', bazaar: 'carsi', historic_settlement: 'koy_', historic_street: 'sokak', historic_complex: 'kemer', cove: 'deniz', water: 'deniz', tree: 'agac', canyon: 'dag', resmi: 'bina', hospital: 'hastane', pharmacy: 'eczane', Dentist: 'dis' };
const GEZI = ['kultur', 'inanc', 'doga'], SAGLIK = ['hastane', 'eczane', 'dis'];
const NOBETCI = 'https://www.hatayeo.org.tr/nobetci-eczaneler';
const DURUM_AD = { acik: 'Yeniden açıldı', onarim: 'Onarım sürüyor', yikik: 'Depremde yıkıldı', bilgi: 'Ziyaretten önce' };
// Aynı tip altında toplanan ama başka simgeyi hak eden yerler
const OZEL_SIMGE = { 17: 'kemer', 20: 'magara' };

/* ---------- Veri ---------- */
// Yer ve rotaların kendi adresi var (/hatay-kent-rehberi/titus-tuneli/); sayfa hangi adreste açılırsa açılsın kök burasıdır.
const KOK = new URL('.', import.meta.url).pathname;
const veriAl = (ad) => fetch(`${KOK}../data/hatay/${ad}`).then((r) => { if (!r.ok) throw new Error(ad); return r.json(); });
const [turizm, saglik, eczaneler, resmi, il, ilceler, rehber] = await Promise.all(
  ['turizm.geojson', 'saglik-diger.geojson', 'eczane.geojson', 'resmi.geojson', 'il.geojson', 'ilce.geojson', 'rehber.json'].map(veriAl)
).catch((h) => { $('.gr-yukle-metin').textContent = 'Veri yüklenemedi. Sayfayı yenileyin.'; throw h; });

const N = [turizm, saglik, eczaneler, resmi].flatMap((k, kaynak) => k.features.map((f) => {
  const p = f.properties, gezi = kaynak === 0;
  const kat = gezi ? { KM: 'kultur', IT: 'inanc', DG: 'doga' }[p.tema_kod] : { hospital: 'hastane', Dentist: 'dis', pharmacy: 'eczane', resmi: 'resmi' }[p.tip];
  return { k: `${p.slug}-${p.id}`, no: gezi ? p.id : null, yol: gezi ? p.slug.replace(/_/g, '-').replace(/ı/g, 'i') : '', ad: p.ad, kat, tur: p.alt_kategori, simge: (gezi && OZEL_SIMGE[p.id]) || TIP[p.tip] || KAT[kat].simge,
    ilce: p.ilce, mahalle: p.mahalle || '', tel: p.telefon || '', web: p.web || '', adres: p.adres || '', teyitsiz: !!p.teyitsiz, tema: p.tema, ll: f.geometry.coordinates, ...(gezi ? rehber.yerler[p.id] : {}) };
}));
const byK = new Map(N.map((n) => [n.k, n]));
const byYol = new Map(N.filter((n) => n.yol).map((n) => [n.yol, n]));
const byNo = new Map(N.filter((n) => n.no).map((n) => [n.no, n]));
const ROTA = Object.fromEntries(rehber.rotalar.map((r) => [r.kod, r]));
const KOL = Object.fromEntries(rehber.koleksiyonlar.map((r) => [r.kod, r]));
const trSira = (a, b) => a.ad.localeCompare(b.ad, 'tr');
const ILCE = ilceler.features.map((f) => f.properties.ad).sort((a, b) => a.localeCompare(b, 'tr'));

const kutu = (nler) => nler.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [180, 90, -180, -90]);
const duz = (g) => (g.type === 'MultiPolygon' ? g.coordinates.flat(2) : g.type === 'Polygon' ? g.coordinates.flat() : g.type === 'LineString' ? g.coordinates : g.coordinates.flat());
const IL_KUTU = kutu(il.features.flatMap((f) => duz(f.geometry)));
const maske = { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [
  [[25, 30], [48, 30], [48, 43], [25, 43], [25, 30]],
  ...il.features.flatMap((f) => (f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates.map((p) => p[0]) : f.geometry.type === 'Polygon' ? [f.geometry.coordinates[0]] : []))
] } };

const km = ([x1, y1], [x2, y2]) => {
  const r = Math.PI / 180, a = Math.sin((y2 - y1) * r / 2) ** 2 + Math.cos(y1 * r) * Math.cos(y2 * r) * Math.sin((x2 - x1) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
};
const kmYaz = (d) => (d < 1 ? `${sayi(Math.max(10, Math.round(d * 100) * 10))} m` : `${sayi(d, d < 10 ? 1 : 0)} km`);
const dkYaz = (dk) => (dk < 60 ? `${dk} dk` : `${Math.floor(dk / 60)} sa${dk % 60 ? ` ${dk % 60} dk` : ''}`);
const sureYaz = (d) => { const y = d * 1.3; return y <= 2.5 ? `yürüyerek ~${Math.max(1, Math.round(y / 0.08))} dk` : `araçla ~${dkYaz(Math.max(3, Math.round(y * 1.5)))}`; };
const foto = (f, en) => f.url.replace('{w}', Math.min(en, f.enb || 960));
const resim = (f, en, alt = '') => `<img src="${kacis(foto(f, en))}" alt="${kacis(alt)}" loading="lazy" decoding="async">`;

/* ---------- Durum ve geçmiş ---------- */
let durum = { ekran: 'ana', ilce: '', derin: 0 };
let sorgu = '', konum = null, harita = null, hazir = false, hedefKademe = 'orta';

const FAV = 'hatay-kent-rehberi-favoriler';
let favoriler = [];
try { favoriler = JSON.parse(localStorage.getItem(FAV) || '[]').filter((k) => byK.has(k)); } catch (_) { /* depolama kapalı */ }
const favYaz = () => { try { localStorage.setItem(FAV, JSON.stringify(favoriler)); } catch (_) { /* yalnızca bu oturum */ } };

const baglamAl = (d) => (d.ekran === 'yer' ? d.baglam || { ekran: 'ana' } : d);
const oncelikli = (a, b) => (a.foto ? 0 : 1) - (b.foto ? 0 : 1) || trSira(a, b);
function ogeler(b, ilce = durum.ilce) {
  const icinde = (n) => !ilce || n.ilce === ilce;
  switch (b.ekran) {
    case 'kategori': {
      const l = N.filter((n) => n.kat === b.kod && icinde(n));
      if (konum) return l.sort((x, y) => km(konum, x.ll) - km(konum, y.ll));
      return l.sort(GEZI.includes(b.kod) ? oncelikli : trSira);
    }
    case 'rota': return ROTA[b.kod].duraklar.map((i) => byNo.get(i));
    case 'liste': return KOL[b.kod].yerler.map((i) => byNo.get(i));
    case 'favori': return favoriler.map((k) => byK.get(k));
    case 'cati': return [];
    case 'yakin': return b.nokta ? yakinlar(b.nokta).flatMap((g) => g.l) : [];
    default: return N.filter(icinde);
  }
}
const enYakin = (nokta, kosul, adet) => N.filter(kosul).map((n) => ({ n, d: km(nokta, n.ll) })).sort((a, b) => a.d - b.d).slice(0, adet);
const yakinlar = (p) => [
  ['Eczaneler', (n) => n.kat === 'eczane', 5], ['Hastaneler', (n) => n.kat === 'hastane', 3], ['Gezilecek yerler', (n) => n.no, 6], ['Resmî kurumlar', (n) => n.kat === 'resmi', 3]
].map(([ad, kosul, adet]) => ({ ad, l: enYakin(p, kosul, adet).map((x) => x.n) }));

function adres(d) {
  if (d.ekran === 'yer' && byK.get(d.k).yol) return `${KOK}${byK.get(d.k).yol}/`;
  if (d.ekran === 'rota') return `${KOK}rota/${d.kod}/`;
  const u = new URL(KOK, location.origin);
  if (d.ekran === 'yer') u.searchParams.set('yer', d.k);
  if (['kategori', 'liste'].includes(d.ekran)) u.searchParams.set(d.ekran, d.kod);
  if (d.ekran === 'cati') u.searchParams.set('katman', 'cati');
  if (d.ilce && ['ana', 'kategori', 'cati'].includes(d.ekran)) u.searchParams.set('ilce', d.ilce);
  return u.pathname + u.search;
}
function adrestenOku() {
  const p = new URLSearchParams(location.search), ilce = ILCE.includes(p.get('ilce')) ? p.get('ilce') : '';
  const [bir, iki] = location.pathname.slice(KOK.length).split('/');
  if (byYol.has(bir)) return { ekran: 'yer', k: byYol.get(bir).k, ilce: '', derin: 0 };
  if (bir === 'rota' && Object.hasOwn(ROTA, iki ?? '')) return { ekran: 'rota', kod: iki, ilce: '', derin: 0 };
  if (byK.has(p.get('yer'))) return { ekran: 'yer', k: p.get('yer'), ilce: '', derin: 0 };
  if (KAT[p.get('kategori')]) return { ekran: 'kategori', kod: p.get('kategori'), ilce, derin: 0 };
  if (Object.hasOwn(ROTA, p.get('rota') ?? '')) return { ekran: 'rota', kod: p.get('rota'), ilce: '', derin: 0 };
  if (Object.hasOwn(KOL, p.get('liste') ?? '')) return { ekran: 'liste', kod: p.get('liste'), ilce: '', derin: 0 };
  if (p.get('katman') === 'cati') return { ekran: 'cati', ilce, derin: 0 };
  return { ekran: 'ana', ilce, derin: 0 };
}
const kameraAl = () => (hazir ? { center: harita.getCenter().toArray(), zoom: harita.getZoom(), pitch: harita.getPitch(), bearing: harita.getBearing() } : null);
// Ayrılırken görünüm ve kaydırma yeri geçmişe yazılır; geri dönüş tam o noktaya, tek hareketle olur.
const yeriSakla = () => history.replaceState({ ...durum, kam: kameraAl(), kaydir: $('#govde').scrollTop, kademe: hedefKademe }, '', location.href);

function git(yeni, { yerine = false, kamera = true } = {}) {
  sorguTemizle();
  if (!yerine) yeriSakla();
  durum = { ilce: durum.ilce, ...yeni, derin: durum.derin + (yerine ? 0 : 1) };
  [...acik.keys()].filter((k) => k.startsWith(`${ekranAnahtar(durum)}|`)).forEach((k) => acik.delete(k));
  history[yerine ? 'replaceState' : 'pushState'](durum, '', adres(durum));
  panelAc();
  if (mobil.matches && !(yerine && hedefKademe !== 'buyuk')) kademe('orta');
  ciz();
  $('#govde').scrollTop = 0;
  if (kamera) kameraGit();
  else if (hazir && ucBoyut() && harita.getPitch() < 25) hareket({});
}
function geri() {
  if (sorgu) { sorguTemizle(); ciz(); return; }
  if (durum.derin > 0) history.back();
  else git({ ekran: 'ana', ilce: durum.ilce }, { yerine: true });
}
addEventListener('popstate', (e) => {
  const s = e.state || adrestenOku();
  sorguTemizle();
  durum = { ...s }; delete durum.kam; delete durum.kaydir; delete durum.kademe;
  if (mobil.matches) kademe(s.kademe || 'orta');
  ciz();
  $('#govde').scrollTop = s.kaydir || 0;
  if (s.kam && hazir) hareket(s.kam); else kameraGit();
});

/* ---------- Kamera ---------- */
const sure = (ms) => (azHareket.matches ? 0 : ms);
const panelPay = () => (mobil.matches ? boylar()[hedefKademe === 'buyuk' ? 'orta' : hedefKademe] : 0);
// 3B açıkken her geçiş hafif eğimli biter; uzak görünümde eğim daha azdır
const aci = (zoom) => (ucBoyut() ? { pitch: zoom > 13.5 ? 48 : 32, ...(zoom > 13.5 && { bearing: harita.getBearing() || -18 }) } : {});
const hareket = (k, ms = 520) => harita.easeTo({ ...aci(k.zoom ?? harita.getZoom()), ...k, duration: sure(ms), essential: true });
function sigdir(k, ust = {}) {
  const pay = mobil.matches ? { top: 124, bottom: panelPay() + 24, left: 34, right: 62 } : { top: 84, bottom: 56, left: 64, right: 84 };
  const c = harita.cameraForBounds([[k[0], k[1]], [k[2], k[3]]], { padding: pay, maxZoom: 15.5, bearing: harita.getBearing(), ...ust });
  if (c) hareket({ center: c.center, zoom: Math.max(c.zoom - (ucBoyut() ? 0.2 : 0), harita.getMinZoom()) }, 650);
}
function yereGit(n) {
  const yakin = n.ilce === 'Antakya' || !n.no ? 15.6 : 14;
  const zoom = Math.max(yakin, Math.min(harita.getZoom(), 17));
  harita.flyTo({ ...aci(zoom), center: n.ll, zoom, offset: mobil.matches ? [0, (124 - panelPay()) / 2 + 22] : [0, 20], duration: sure(750), curve: 1.2, essential: true });
}
const ilceKutu = (ad) => kutu(duz(ilceler.features.find((f) => f.properties.ad === ad).geometry));
function kameraGit() {
  if (!hazir) return;
  if (durum.ekran === 'yer') return yereGit(byK.get(durum.k));
  if (durum.ekran === 'cati') return catiKamera();
  if (durum.ekran === 'rota') return sigdir(kutu(ROTA[durum.kod].cizgi));
  if (durum.ekran === 'ana' && ilceRota(durum.ilce)) return sigdir(kutu(ilceRota(durum.ilce).cizgi));
  if (['ana', 'kategori'].includes(durum.ekran) && durum.ilce) return sigdir(ilceKutu(durum.ilce));
  const l = durum.ekran === 'ana' ? [] : ogeler(durum);
  if (durum.ekran === 'yakin' && durum.nokta) return sigdir(kutu([durum.nokta, ...l.sort((a, b) => km(durum.nokta, a.ll) - km(durum.nokta, b.ll)).slice(0, 8).map((n) => n.ll)]));
  sigdir(l.length ? kutu(l.map((n) => n.ll)) : IL_KUTU);
}

/* ---------- Panel ekranları ---------- */
const katRenk = (n) => `--r:${KAT[n.kat].renk}`;
const altYazi = (n) => [n.tur, n.ilce].filter(Boolean).join(' · ');
const durumEtk = (n) => (n.durum && n.durum.tur !== 'bilgi' ? `<span class="etk t-${n.durum.tur}">${DURUM_AD[n.durum.tur]}</span>` : '');
const satir = (n, { sag = '', ad = kacis(n.ad), alt } = {}) => `<button class="satir${n.no ? '' : ' sade'}" type="button" data-yer="${kacis(n.k)}" style="${katRenk(n)}">
  <span class="kucuk">${sv(n.simge, n.no ? 26 : 20)}${n.foto ? resim(n.foto, 250) : ''}</span>
  <span class="yazi"><b>${ad}</b><small>${kacis(alt ?? (n.no ? altYazi(n) : [n.ilce, n.mahalle].filter(Boolean).join(' · ')))}</small>${n.no ? durumEtk(n) : ''}</span>${sag ? `<span class="sag">${sag}</span>` : ''}</button>`;
const nobetci = () => `<a class="nobetci" href="${NOBETCI}" target="_blank" rel="noopener"><span class="top">${sv('eczane', 22)}</span><span><b>Bugünün nöbetçi eczaneleri</b><small>Hatay Eczacı Odası'nın güncel listesi, yeni sekmede açılır</small></span>${sv('ileri', 18)}</a>`;
const uzak = (n) => (konum ? kmYaz(km(konum, n.ll)) : '');
const fkart = (n) => `<button class="fkart" type="button" data-yer="${kacis(n.k)}" style="${katRenk(n)}">${sv(n.simge, 52)}${n.foto ? resim(n.foto, 500) : ''}<span><b>${kacis(n.ad)}</b><small>${kacis(n.ilce)}</small></span></button>`;

function iz(r) {
  const b = kutu(r.cizgi), o = Math.cos((b[1] + b[3]) / 2 * Math.PI / 180), w = (b[2] - b[0]) * o, h = b[3] - b[1], k = 74 / Math.max(w * 0.86, h);
  const xy = ([x, y]) => [((x - b[0]) * o - w / 2) * k + 48, (h / 2 - (y - b[1])) * k + 42].map((v) => v.toFixed(1));
  return `<svg class="iz" viewBox="0 0 96 84" aria-hidden="true"><polyline points="${r.cizgi.map((p) => xy(p).join()).join(' ')}" ${CIZ} stroke="#fff" stroke-width="2.400"/>${r.duraklar.map((i) => { const [x, y] = xy(byNo.get(i).ll); return `<circle cx="${x}" cy="${y}" r="3.600" fill="${r.renk}" stroke="#fff" stroke-width="1.800"/>`; }).join('')}</svg>`;
}
// Seçili ilçenin kendi rotası; rotası olmayan ilçede (Kumlu) en yakın iki rota önerilir
const ilceRota = (ilce) => rehber.rotalar.find((r) => r.ilce && r.ilce === ilce);
const ilceRotalar = (ilce) => {
  const kendi = ilceRota(ilce), gecen = rehber.rotalar.filter((r) => r !== kendi && r.duraklar.some((i) => byNo.get(i).ilce === ilce)).sort((a, b) => (a.ilce ? 1 : 0) - (b.ilce ? 1 : 0));
  if (kendi || gecen.length) return { l: [kendi, ...gecen].filter(Boolean), ad: 'İlçenin rotaları' };
  const ic = N.filter((n) => n.ilce === ilce), m = [0, 1].map((i) => ic.reduce((t, n) => t + n.ll[i], 0) / (ic.length || 1));
  return { l: ic.length ? rehber.rotalar.map((r) => ({ r, d: Math.min(...r.duraklar.map((i) => km(m, byNo.get(i).ll))) })).sort((a, b) => a.d - b.d).slice(0, 2).map((x) => x.r) : [], ad: 'Yakındaki rotalar' };
};
const ulasim = (r) => (r.ulasim === 'yaya' ? 'yürüyerek' : 'araçla');
const rkart = (r) => `<button class="rkart" type="button" data-git="rota:${r.kod}" style="--r:${r.renk}">${byNo.get(r.kapak).foto ? resim(byNo.get(r.kapak).foto, 500) : ''}<span><b>${kacis(r.ad)}</b><small class="olcu">${r.duraklar.length} durak · ${sayi(r.km, 1)} km · ${ulasim(r)}</small></span>${iz(r)}</button>`;

// İlçe rotası kartı: kapağın fotoğrafı yoksa fotoğraflı ilk durak, o da yoksa rotanın çizimi
const ikart = (r) => {
  const f = [r.kapak, ...r.duraklar].map((i) => byNo.get(i).foto).find(Boolean);
  return `<button class="fkart ilce-kart" type="button" data-git="rota:${r.kod}" style="--r:${r.renk}">${f ? resim(f, 500) : iz(r)}<span><b>${kacis(r.ilce)}</b><small>${r.duraklar.length} durak, ${sayi(r.km, 1)} km</small></span></button>`;
};
// Uzun listelerin önce başı gösterilir; açılan miktar hatırlanır, geri dönünce liste aynı yerde kalır
const acik = new Map();
const ekranAnahtar = (d) => [d.ekran, d.kod || d.k || '', d.ilce || ''].join('|');
function kisalt(ad, l, ilk, cizim, { adim = 10, sinif = 'liste' } = {}) {
  const anahtar = `${sorgu ? `ara|${sorgu}` : ekranAnahtar(durum)}|${ad}`, istenen = acik.get(anahtar) || ilk;
  const n = l.length - istenen <= 1 ? l.length : istenen, kalan = l.length - n;
  return `<div class="${sinif}">${l.slice(0, n).map(cizim).join('')}</div>${kalan || n > ilk + 1 ? `<div class="dahalar">${n > ilk + 1 || (n > ilk && kalan) ? `<button class="daha" type="button" data-daha="${kacis(anahtar)}" data-adet="0">Daha az göster</button>` : ''}${kalan ? `<button class="daha" type="button" data-daha="${kacis(anahtar)}" data-adet="${n + adim}">Daha fazla göster<small>${sayi(kalan)}</small></button>` : ''}</div>` : ''}`;
}
const seritBas = (ad, adet) => `<div class="serit-bas"><h3>${ad}</h3>${adet > 2 ? `<span><button type="button" data-kay="-1" aria-label="Önceki kartlar">${sv('geri', 16)}</button><button type="button" data-kay="1" aria-label="Sonraki kartlar">${sv('ileri', 16)}</button></span>` : ''}</div>`;

const EKRAN = {
  ana() {
    const icinde = N.filter((n) => !durum.ilce || n.ilce === durum.ilce), adet = (k) => icinde.filter((n) => n.kat === k).length;
    const gezi = icinde.filter((n) => n.no && n.foto), sira = [1, 2, 5, 27, 28, 30, 22, 17, 4, 15, 7, 18, 21, 3];
    // Manşet her gün değişir; yalnızca yapının bugünkü halini gösteren fotoğraflardan seçilir
    const gunluk = [1, 5, 22, 17, 27, 15, 6], manset = durum.ilce ? gezi[0] : byNo.get(gunluk[Math.floor(Date.now() / 864e5) % gunluk.length]);
    const one = (durum.ilce ? icinde.filter((n) => n.no).sort(oncelikli) : sira.map((i) => byNo.get(i))).filter((n) => n !== manset);
    const { l: rotalar, ad: rotaBas } = durum.ilce ? ilceRotalar(durum.ilce) : { l: rehber.rotalar.filter((r) => !r.ilce || ['Antakya', 'Samandağ'].includes(r.ilce)), ad: 'Hazır rotalar' };
    const rotaBolum = rotalar.length ? `<section class="bolum"><h3>${rotaBas}</h3><p>${durum.ilce && ilceRota(durum.ilce) ? 'İlk rotanın yolu haritada çizili. Durakları görmek için açın.' : 'Durakları sırayla gezin, yolu haritada izleyin.'}</p>${kisalt('rota', rotalar, 3, rkart, { sinif: 'rotalar' })}</section>` : '';
    return { baslik: 'Keşfet', html: `
      <div class="katlar">${[['Gezi', GEZI], ['Sağlık', SAGLIK], ['', ['resmi']]].map(([ad, l]) => `<div${ad ? '' : ' class="tum-en"'}>${ad ? `<h3>${ad}</h3>` : ''}${l.map((k) => `<button class="kat" type="button" data-git="kategori:${k}" style="--r:${KAT[k].renk}"><span class="top">${sv(KAT[k].simge, 18)}</span><b>${k === 'resmi' ? KAT[k].uzun : KAT[k].ad}</b><small>${sayi(adet(k))}</small></button>`).join('')}${ad ? '' : `<button class="kat" type="button" data-git="cati" style="--r:${CATI_RENK}"><span class="top">${sv('cati', 18)}</span><b>Çatı güneş potansiyeli</b><small>${sayi(catiAdet(durum.ilce))}</small></button>`}</div>`).join('')}</div>
      <div class="kisayol tek"><button class="kisa dolu" type="button" data-is="yakin">${sv('konum', 18)}Yakınımda ne var</button></div>
      ${durum.ilce ? rotaBolum : ''}
      ${manset ? `<button class="manset" type="button" data-yer="${kacis(manset.k)}" style="${katRenk(manset)}">${resim(manset.foto, 960)}<span><small>${durum.ilce ? `${kacis(durum.ilce)} ilçesinden` : 'Bugünün önerisi'}</small><b>${kacis(manset.ad)}</b><em>${kacis(manset.ozet)}</em></span></button>` : ''}
      ${one.length ? `<section class="bolum">${seritBas(durum.ilce ? 'İlçede gezilecekler' : 'Mutlaka görün', one.length)}<div class="serit">${one.map(fkart).join('')}</div></section>` : ''}
      ${durum.ilce ? '' : `${rotaBolum}<section class="bolum">${seritBas('İlçe rotaları', 14)}<div class="serit">${rehber.rotalar.filter((r) => r.ilce).sort((a, b) => a.ilce.localeCompare(b.ilce, 'tr')).map(ikart).join('')}</div></section>`}
      ${durum.ilce ? '' : `<section class="bolum"><h3>Listeler</h3>${kisalt('listeler', rehber.koleksiyonlar, 2, (l) => `<button class="krow" type="button" data-git="liste:${l.kod}"><span class="kume">${l.yerler.map((i) => byNo.get(i)).filter((n) => n.foto).slice(0, 2).map((n) => resim(n.foto, 120)).join('')}</span><span><b>${kacis(l.ad)}</b><small>${kacis(l.ozet)}</small></span>${sv('ileri', 18)}</button>`, { sinif: 'kolon' })}</section>`}
      ${!manset && !one.length && !rotalar.length ? `<p class="bos">${kacis(durum.ilce)} için henüz gezi noktası eklenmedi. Sağlık noktalarını ve resmî kurumları yukarıdan açabilirsiniz.</p>` : ''}
      <p class="dipnot">Depremden etkilenen yapıların durumu değişebilir; ziyaretten önce teyit edin.</p>` };
  },
  kategori() {
    const v = KAT[durum.kod], l = ogeler(durum), nerede = durum.ilce || 'Hatay geneli';
    return { baslik: v.uzun, ek: `${sayi(l.length)} nokta`, html: `
      ${durum.kod === 'eczane' ? `${nobetci()}<p class="uyari">Resmî listede kayıtlı olup konumu bulunabilen eczaneler gösterilir. Nöbet durumu yazmaz; yeri değişen eczaneler olabilir, gitmeden önce arayın.</p>` : ''}
      ${durum.kod === 'resmi' ? '<p class="uyari">Kurumların tamamı değildir; konumu doğrulanabilenler listelenir. Depremden sonra taşınan birimler olabilir, gitmeden önce teyit edin.</p>' : ''}
      ${durum.kod === 'hastane' ? '<p class="uyari">Acil durumda <a href="tel:112">112</a> numarasını arayın.</p>' : ''}
      <p class="altbaslik">${kacis(nerede)}${konum ? ', size en yakından uzağa' : ''}</p>
      ${l.length ? `${kisalt('liste', l, 5, (n) => satir(n, { sag: uzak(n), alt: n.no ? undefined : [durum.kod === 'resmi' ? n.tur : '', durum.ilce ? '' : n.ilce, n.mahalle].filter(Boolean).join(' · ') || n.ilce }))}`
        : `<div class="bos">${kacis(durum.ilce)} ilçesinde bu kategoride nokta yok.<button class="kisa" type="button" data-is="tumilce">Tüm ilçelerde göster</button></div>`}` };
  },
  rota() {
    const r = ROTA[durum.kod], d = r.duraklar.map((i) => byNo.get(i)), g = d.map((n) => n.ll.slice().reverse().join());
    const gmaps = `https://www.google.com/maps/dir/?api=1&origin=${g[0]}&destination=${g.at(-1)}&waypoints=${encodeURIComponent(g.slice(1, -1).join('|'))}&travelmode=${r.ulasim === 'yaya' ? 'walking' : 'driving'}`;
    return { baslik: r.ad, paylas: true, html: `
      ${byNo.get(r.kapak).foto ? `<div class="kapak" style="--r:${r.renk}">${resim(byNo.get(r.kapak).foto, 960, r.ad)}${kunye(byNo.get(r.kapak).foto)}</div>` : ''}
      <div class="ic"><p class="metin">${kacis(r.ozet)}.</p></div>
      <div class="sayilar"><div><b>${sayi(r.km, 1)} km</b>${ulasim(r)}</div><div><b>${dkYaz(r.dk)}</b>yolda</div><div><b>${d.length}</b>durak</div></div>
      <div class="kisayol"><button class="kisa dolu" type="button" data-yer="${kacis(d[0].k)}">Turu başlat</button><a class="kisa" style="text-decoration:none" href="${kacis(gmaps)}" target="_blank" rel="noopener">${sv('yol', 18)}Google Haritalar</a></div>
      <p class="durum"><b>İpucu</b>${kacis(r.ipucu)}</p>
      <ol class="duraklar" style="--r:${r.renk}">${d.map((n, i) => `<li><span class="no">${i + 1}</span>${satir(n)}${i < d.length - 1 ? `<span class="bacak">${r.bacak[i] < 1 ? `${sayi(r.bacak[i] * 1000)} m` : `${sayi(r.bacak[i], 1)} km`}</span>` : ''}</li>`).join('')}</ol>
      <p class="dipnot">Süre yalnızca yolda geçen zamandır. Yol kapanmaları hesaba katılmaz.</p>` };
  },
  liste() {
    const l = KOL[durum.kod];
    return { baslik: l.ad, paylas: true, html: `<p class="altbaslik">${kacis(l.ozet)}</p>${kisalt('liste', ogeler(durum), 5, (n) => satir(n, { sag: uzak(n), alt: n.ozet }))}` };
  },
  favori() {
    const l = ogeler(durum);
    return { baslik: 'Kaydettiklerim', ek: l.length ? `${l.length} yer` : '', html: l.length ? `${kisalt('liste', l, 5, (n) => satir(n, { sag: uzak(n) }))}<p class="dipnot">Bu liste yalnızca bu tarayıcıda saklanır.</p>`
      : '<p class="bos">Henüz bir yer kaydetmediniz. Bir yeri açıp "Kaydet" düğmesine dokunun, burada listelensin.</p>' };
  },
  yakin() {
    if (!durum.nokta) return { baslik: 'Yakınımda', html: `<div class="bos">${kacis(durum.neden || 'Konumunuza ulaşılamadı.')}<br>Haritayı istediğiniz yere getirip oraya en yakın noktaları görebilirsiniz.<button class="kisa dolu" type="button" data-is="merkez">Haritanın ortasına göre bul</button></div>` };
    return { baslik: 'Yakınımda', html: `<p class="uyari">${durum.kaynak === 'konum' ? 'Konumunuza göre sıralandı.' : 'Haritanın ortasına göre sıralandı.'} Süreler kuş uçuşu mesafeden tahmindir.</p>
      ${yakinlar(durum.nokta).map((g) => `<h3 class="altbaslik">${g.ad}</h3>${kisalt(g.ad, g.l, 3, (n) => { const d = km(durum.nokta, n.ll); return satir(n, { sag: kmYaz(d), alt: `${n.ilce} · ${sureYaz(d)}` }); })}`).join('')}` };
  },
  cati() {
    const b = durum.bina, c = altlik(koyuMu()).renk.cati;
    if (b) {
      const d = CATI_SINIR.filter((e) => b.m >= e * 10).length, kwh = (x) => sayi(Math.round(x * 10) * 10);
      const bas = (ad, alt, renk) => `<div class="yer-bas" style="--r:${renk}"><span class="top">${sv('cati', 26)}</span><div><h3>${ad}</h3><p>${alt}</p></div></div>`;
      return { baslik: 'Seçilen çatı', html: b.s ? `${bas('Güneş paneline uygun', `<i class="cati-renk" style="background:${c[d + 1]}"></i>${['Düşük', 'Ortanın altı', 'Orta', 'Yüksek', 'Çok yüksek'][d]} üretim`, CATI_RENK)}
      <div class="bilgi">
        <span>${sv('gunes')}Yılda ${kwh(b.m)} - ${kwh(b.m * CATI_UST)} kWh elektrik</span>
        <span>${sv('simsek')}${sayi(b.k / 10)} - ${sayi(b.k / 10 * CATI_UST)} kW panel kurulabilir</span>
        <span>${sv('bina')}${b.g ? `Bina ve dağ gölgesi üretimi %${b.g} azaltıyor` : 'Bina ve dağ gölgesi yok denecek kadar az'}</span>
      </div>
      <p class="dipnot">Tahminidir; sonuç, çatının ne kadarının panelle kaplandığına göre bu aralıkta değişir.</p>`
        : `${bas('Uygun değil', 'Güneş paneli için önerilmez', c[0])}
      <div class="ic"><p class="metin">Panele uygun alan 30 m² altında kalıyor ya da yapı değerlendirme dışında tutuldu (ibadet yapısı, stadyum gibi).</p></div>` };
    }
    return { baslik: 'Çatı güneş potansiyeli', html: `
      <div class="ic"><p class="metin">Çatıların yılda ne kadar elektrik üretebileceğini gösterir. Ayrıntı için haritada bir çatıya dokunun.</p></div>
      <div class="cati-serit">${CATI_DILIM.map((a, i) => `<span><i style="background:${c[i + 1]}"></i>${a}</span>`).join('')}</div>
      <p class="cati-alt"><span>MWh / yıl</span><span><i class="cati-renk" style="background:${c[0]}"></i>Uygun değil</span></p>
      <p class="altbaslik">İlçelerdeki uygun çatılar</p>
      ${kisalt('cati', Object.entries(CATI_ADET), 5, ([ad, n]) => `<button class="satir sade" type="button" data-git="cati:${ad}" style="--r:${CATI_RENK}"${ad === durum.ilce ? ' aria-current="true"' : ''}><span class="kucuk">${sv('cati', 20)}</span><span class="yazi"><b>${ad}</b></span><span class="sag">${sayi(n)} çatı</span></button>`)}
      <p class="dipnot">Ön değerlendirmedir. Yöntem Hakkında bölümündedir.</p>` };
  },
  yer() {
    const n = byK.get(durum.k), v = KAT[n.kat], kayitli = favoriler.includes(n.k), [x, y] = n.ll;
    const rotalar = n.no ? rehber.rotalar.filter((r) => r.duraklar.includes(n.no)) : [];
    const cevre = n.no ? enYakin(n.ll, (m) => m.no && m !== n, 5) : [];
    const pratik = [enYakin(n.ll, (m) => m.kat === 'eczane' && m !== n, 1)[0], enYakin(n.ll, (m) => m.kat === 'hastane' && m !== n, 1)[0]].filter(Boolean);
    const d = n.durum;
    return { baslik: mobil.matches ? n.ad : v.uzun, html: `
      ${n.foto ? `<div class="kapak" style="${katRenk(n)}">${resim(n.foto, 960, n.ad)}${n.foto.not === 'deprem öncesi' ? '<span class="rozet">Deprem öncesi fotoğraf</span>' : ''}${kunye(n.foto)}</div>` : ''}
      <div class="yer-bas" style="${katRenk(n)}">${n.foto ? '' : `<span class="top">${sv(n.simge, 26)}</span>`}<div><h3>${kacis(n.ad)}</h3><p>${n.ozet ? `${kacis(n.ozet)}<br>` : ''}${kacis([n.tur, n.ilce, n.mahalle].filter(Boolean).join(' · '))}${konum ? `<br>Size ${kmYaz(km(konum, n.ll))}, ${sureYaz(km(konum, n.ll))}` : ''}</p></div></div>
      <div class="eylem"><a class="ey dolu" href="https://www.google.com/maps/dir/?api=1&destination=${y.toFixed(6)},${x.toFixed(6)}" target="_blank" rel="noopener">${sv('yol')}Yol tarifi</a>
        ${n.tel ? `<a class="ey" href="tel:${kacis(n.tel.replace(/[^\d+]/g, ''))}">${sv('tel')}Ara</a>` : ''}
        <button class="ey" type="button" data-is="kaydet" aria-pressed="${kayitli}">${sv('yildiz').replace('<svg', '<svg fill="none"')}<span>${kayitli ? 'Kayıtlı' : 'Kaydet'}</span></button>
        <button class="ey" type="button" data-is="paylas">${sv('paylas')}Paylaş</button></div>
      ${d ? `<p class="durum ${d.tur}"><b>${DURUM_AD[d.tur]}</b>${kacis(d.metin)}${d.kaynak ? ` <a href="${kacis(d.kaynak)}" target="_blank" rel="noopener">Kaynak</a>` : ''}</p>` : ''}
      ${n.kat === 'eczane' ? `${n.teyitsiz ? '<p class="durum bilgi"><b>Gitmeden önce arayın</b>Eczane resmî listede kayıtlı; haritadaki yerinin güncel olduğu doğrulanamadı.</p>' : ''}${nobetci()}` : ''}
      ${n.metin ? `<div class="ic"><p class="metin">${kacis(n.metin)}</p></div>` : ''}
      ${rotalar.length ? `<section class="bolum"><h3>Bu durağın olduğu rotalar</h3>${kisalt('rota', rotalar, 2, rkart, { sinif: 'rotalar' })}</section>` : ''}
      <div class="bilgi">
        ${n.adres ? `<span>${sv('igne')}${kacis(n.adres)}</span>` : ''}
        ${n.tel ? `<a href="tel:${kacis(n.tel.replace(/[^\d+]/g, ''))}">${sv('tel')}${kacis(n.tel)}</a>` : ''}
        ${/^https?:/.test(n.web) ? `<a href="${kacis(n.web)}" target="_blank" rel="noopener">${sv('web')}${kacis(new URL(n.web).hostname.replace(/^www\./, ''))}</a>` : ''}
        <button type="button" data-is="koordinat">${sv('igne')}${y.toFixed(5)}, ${x.toFixed(5)}</button>
      </div>
      ${cevre.length ? `<section class="bolum">${seritBas('Yakındaki yerler', cevre.length)}<div class="serit">${cevre.map((c) => fkart(c.n).replace(/<small>.*?<\/small>/, `<small>${kmYaz(c.d)}</small>`)).join('')}</div></section>` : ''}
      <h3 class="altbaslik">En yakın eczane ve hastane</h3><div class="liste">${pratik.map((p) => satir(p.n, { sag: kmYaz(p.d) })).join('')}</div>` };
  }
};
function kunye(f) {
  return `<a class="kunye" href="${kacis(f.sayfa)}" target="_blank" rel="noopener">${f.not && f.not !== 'deprem öncesi' ? `${kacis(f.not)} · ` : ''}${kacis(f.sahip)}${f.yil ? `, ${f.yil}` : ''} · ${kacis(f.lisans)}</a>`;
}

function ciz() {
  document.body.dataset.ekran = sorgu ? 'arama' : durum.ekran;
  const e = sorgu ? aramaEkrani() : EKRAN[durum.ekran]();
  $('#panel-baslik').textContent = e.baslik;
  $('#geri').hidden = !sorgu && durum.ekran === 'ana';
  $('#bas-ek').innerHTML = `${e.ek ? `<span>${kacis(e.ek)}</span>` : ''}${e.paylas ? `<button class="ikon-dugme" type="button" data-is="paylas" aria-label="Paylaş">${sv('paylas')}</button>` : ''}`;
  $('#govde').innerHTML = `<div class="icerik">${e.html}</div>`;
  $('#ilce').value = durum.ilce || '';
  const yer = durum.ekran === 'yer' && byK.get(durum.k);
  document.title = sorgu || durum.ekran === 'ana' ? 'Hatay Kent Rehberi: Gezilecek Yerler Haritası | GeoRehber' : `${yer ? (yer.ad.includes(yer.ilce) ? yer.ad : `${yer.ad}, ${yer.ilce}`) : e.baslik} | Hatay Kent Rehberi`;
  // Bazı tarayıcılar paylaşırken adresi buradan okur
  $('link[rel="canonical"]').href = `https://georehber.com${yer?.yol || durum.ekran === 'rota' ? adres(durum) : KOK}`;
  // Sıradaki / önceki
  const b = durum.baglam, gz = $('#gezgin');
  gz.hidden = sorgu !== '' || durum.ekran !== 'yer' || !b || b.ekran === 'ana';
  if (!gz.hidden) {
    const l = ogeler(b), i = l.findIndex((n) => n.k === durum.k);
    if (i < 0) gz.hidden = true;
    else {
      const ad = b.ekran === 'rota' ? ROTA[b.kod].ad : b.ekran === 'liste' ? KOL[b.kod].ad : b.ekran === 'kategori' ? KAT[b.kod].uzun : b.ekran === 'favori' ? 'Kaydettiklerim' : 'Yakınımda';
      gz.innerHTML = `<button type="button" data-adim="-1" ${i ? '' : 'disabled'}>${sv('geri', 16)}Önceki</button><span>${kacis(ad)}<br><b>${i + 1} / ${l.length}</b></span><button type="button" data-adim="1" ${i < l.length - 1 ? '' : 'disabled'}>Sonraki${sv('ileri', 16)}</button>`;
    }
  }
  const etkin = baglamAl(durum);
  $$('.cip').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.git === `${etkin.ekran}:${etkin.kod || ''}`)));
  const basili = $('.cip[aria-pressed="true"]');
  if (basili) cipler.scrollTo({ left: basili.offsetLeft - 60 });
  if (hazir) veriBas();
}
document.addEventListener('error', (e) => { if (e.target instanceof HTMLImageElement && e.target.closest('#panel')) e.target.remove(); }, true);

/* ---------- Arama: Türkçe harf ve bir harf hatası toleranslı ---------- */
const KATLA = { İ: 'i', I: 'i', ı: 'i', Ş: 's', ş: 's', Ğ: 'g', ğ: 'g', Ü: 'u', ü: 'u', Ö: 'o', ö: 'o', Ç: 'c', ç: 'c', â: 'a', î: 'i', û: 'u' };
const katla = (s) => Array.from(String(s || ''), (c) => KATLA[c] || c.toLowerCase()).join('');
const sozcukler = (m) => m.split(/[^a-z0-9]+/).filter(Boolean);
const dizin = N.map((n) => ({ n, alan: [[n.ad, 10], [n.tur, 4], [n.mahalle, 3], [n.ilce, 3], [n.tema, 1]].map(([d, agirlik]) => { const m = katla(d); return { m, kel: sozcukler(m), agirlik }; }) }));
function birHarfFark(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (i === a.length && i === b.length) return true;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  const [uzun, kisa] = a.length > b.length ? [a, b] : [b, a];
  return uzun.slice(i + 1) === kisa.slice(i);
}
const sozcukPuani = (kel, m, t) => { let en = 0; for (const k of kel) { if (k === t) return 3; if (k.startsWith(t)) en = 2; } return en || (m.includes(t) ? 1 : 0); };
function ara(q) {
  const tam = katla(q).trim(), t = sozcukler(tam), sonuc = [];
  if (!t.length) return sonuc;
  for (const { n, alan } of dizin) {
    let toplam = 0, tamam = true;
    for (const k of t) {
      let en = 0;
      for (const a of alan) en = Math.max(en, sozcukPuani(a.kel, a.m, k) * a.agirlik);
      if (!en && k.length >= 4) for (const a of alan) if (a.kel.some((w) => birHarfFark(w, k))) en = Math.max(en, 0.6 * a.agirlik);
      if (!en) { tamam = false; break; }
      toplam += en;
    }
    if (tamam) sonuc.push({ n, p: toplam + (alan[0].m.startsWith(tam) ? 8 : 0) + (n.no ? 0.5 : 0) });
  }
  return sonuc.sort((a, b) => b.p - a.p || trSira(a.n, b.n)).map((x) => x.n);
}
function isaretle(ad, q) {
  const m = katla(ad), ar = [];
  sozcukler(katla(q)).forEach((k) => { const i = m.indexOf(k); if (i >= 0) ar.push([i, i + k.length]); });
  ar.sort((a, b) => a[0] - b[0]);
  let c = '', son = 0;
  ar.forEach(([a, b]) => { if (b <= son) return; a = Math.max(a, son); c += `${kacis(ad.slice(son, a))}<mark>${kacis(ad.slice(a, b))}</mark>`; son = b; });
  return c + kacis(ad.slice(son));
}
function aramaEkrani() {
  const l = ara(sorgu), k = katla(sorgu).trim();
  const uyan = (ad) => k.length > 1 && sozcukler(katla(ad)).some((w) => w.startsWith(k));
  const kisa = [
    ...ILCE.filter((i) => uyan(i) || (k.length > 3 && birHarfFark(katla(i), k))).map((i) => ({ is: `data-ilce="${kacis(i)}"`, ad: `${i} ilçesi`, alt: `${N.filter((n) => n.ilce === i).length} nokta`, s: 'igne', r: '#003286' })),
    ...Object.entries(KAT).filter(([, v]) => uyan(v.uzun) || uyan(v.ad)).map(([kod, v]) => ({ is: `data-git="kategori:${kod}"`, ad: v.uzun, alt: 'Kategori', s: v.simge, r: v.renk })),
    ...rehber.rotalar.filter((r) => uyan(r.ad) || uyan('rota')).map((r) => ({ is: `data-git="rota:${r.kod}"`, ad: r.ad, alt: `Rota · ${r.duraklar.length} durak`, s: 'rota', r: r.renk }))
  ];
  if (['nobetci', 'nobet'].some((w) => k.length > 3 && (w.startsWith(k) || k.startsWith(w)))) return { baslik: 'Arama', html: nobetci() };
  return { baslik: 'Arama', ek: l.length ? `${sayi(l.length)} sonuç` : '', html: !l.length && !kisa.length
    ? `<p class="bos">"${kacis(sorgu)}" için sonuç bulunamadı. Daha kısa bir sözcük, ilçe adı ya da "eczane" gibi bir tür deneyin.</p>`
    : kisalt('sonuc', [...kisa, ...l], 6, (x) => (x.is ? `<button class="satir sade" type="button" ${x.is} style="--r:${x.r}"><span class="kucuk">${sv(x.s, 20)}</span><span class="yazi"><b>${kacis(x.ad)}</b><small>${kacis(x.alt)}</small></span></button>`
      : satir(x, { ad: isaretle(x.ad, sorgu), alt: altYazi(x), sag: uzak(x) }))) };
}
const araK = $('#ara');
function sorguTemizle() { sorgu = ''; araK.value = ''; $('#ara-sil').hidden = true; }
let araBekle = 0;
araK.addEventListener('input', () => {
  clearTimeout(araBekle);
  $('#ara-sil').hidden = !araK.value;
  araBekle = setTimeout(() => { sorgu = araK.value.trim(); if (sorgu && mobil.matches) kademe('buyuk'); ciz(); $('#govde').scrollTop = 0; }, 70);
});
araK.addEventListener('focus', () => { panelAc(); if (mobil.matches && sorgu) kademe('buyuk'); });
araK.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); $('#govde .satir')?.focus(); }
  if (e.key === 'Enter') { e.preventDefault(); clearTimeout(araBekle); sorgu = araK.value.trim(); if (sorgu) { ciz(); $('#govde .satir')?.click(); araK.blur(); } }
  if (e.key === 'Escape') { sorguTemizle(); ciz(); }
});
$('#ara-sil').addEventListener('click', () => { sorguTemizle(); ciz(); araK.focus(); });

/* ---------- Etkileşim ---------- */
let bildirimZ = 0;
function bildir(m) { const b = $('#bildirim'); b.textContent = m; b.classList.add('goster'); clearTimeout(bildirimZ); bildirimZ = setTimeout(() => b.classList.remove('goster'), 2800); }
const kopyala = (m, tamam) => (navigator.clipboard ? navigator.clipboard.writeText(m) : Promise.reject()).then(() => bildir(tamam)).catch(() => bildir(m));

function yerAc(k) {
  const b = sorgu ? { ekran: 'ana' } : baglamAl(durum);
  const { ekran, kod, nokta, kaynak } = b, icinde = ekran !== 'ana' && ogeler(b).some((n) => n.k === k);
  git({ ekran: 'yer', k, baglam: icinde ? { ekran, kod, nokta, kaynak } : { ekran: 'ana' } }, { yerine: durum.ekran === 'yer' && icinde && !sorgu });
}
function konumAl() {
  return new Promise((tamam, olmadi) => {
    if (!navigator.geolocation) return olmadi('Bu tarayıcı konum bilgisini desteklemiyor.');
    navigator.geolocation.getCurrentPosition((p) => {
      const ll = [p.coords.longitude, p.coords.latitude];
      if (km(ll, [36.2, 36.4]) > 150) return olmadi('Hatay dışında görünüyorsunuz.');
      konum = ll; tamam(ll);
    }, (h) => olmadi(h.code === 1 ? 'Konum izni verilmedi.' : 'Konumunuza ulaşılamadı.'), { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  });
}
const ISLER = {
  async yakin(d) {
    d.disabled = true;
    try { const ll = await konumAl(); konumIsareti(); git({ ekran: 'yakin', nokta: ll, kaynak: 'konum', ilce: '' }); }
    catch (neden) { git({ ekran: 'yakin', neden: String(neden), ilce: '' }, { kamera: false }); }
    finally { d.disabled = false; }
  },
  merkez() {
    if (!hazir) return;
    const orta = mobil.matches ? harita.unproject([innerWidth / 2, (harita.getContainer().clientHeight - panelPay() + 124) / 2]) : harita.getCenter();
    git({ ekran: 'yakin', nokta: orta.toArray(), kaynak: 'merkez', ilce: '' }, { yerine: true });
  },
  tumilce() { git({ ekran: durum.ekran, kod: durum.kod, ilce: '' }); },
  kaydet(d) {
    const var_ = favoriler.includes(durum.k);
    favoriler = var_ ? favoriler.filter((k) => k !== durum.k) : [...favoriler, durum.k];
    favYaz();
    d.setAttribute('aria-pressed', String(!var_)); $('span', d).textContent = var_ ? 'Kaydet' : 'Kayıtlı';
    bildir(var_ ? 'Kaydedilenlerden çıkarıldı.' : 'Kaydedildi. Ana ekranda "Kaydettiklerim" altında.');
  },
  paylas() {
    const url = location.origin + adres(durum), title = document.title;
    if (navigator.share && mobil.matches) navigator.share({ title, url }).catch(() => {});
    else kopyala(url, 'Bağlantı kopyalandı.');
  },
  koordinat() { const [x, y] = byK.get(durum.k).ll; kopyala(`${y.toFixed(6)}, ${x.toFixed(6)}`, 'Koordinat kopyalandı.'); }
};
document.addEventListener('click', (e) => {
  const d = e.target.closest('[data-yer],[data-git],[data-is],[data-ilce],[data-adim],[data-kay],[data-daha]');
  if (!d) return;
  if (d.dataset.kay) { const s = $('.serit', d.closest('section')); return s.scrollBy({ left: d.dataset.kay * (s.clientWidth - 80), behavior: 'smooth' }); }
  if (d.dataset.daha) {
    const g = $('#govde'), y = g.scrollTop, liste = d.parentElement.previousElementSibling, eski = liste.children.length, sinif = liste.className;
    const kacinci = $$(`#govde .${sinif}`).indexOf(liste);
    const adet = Number(d.dataset.adet);
    if (adet) acik.set(d.dataset.daha, adet); else acik.delete(d.dataset.daha);
    ciz();
    $('.icerik').style.animation = 'none';
    g.scrollTop = y;
    const yeni = $$(`#govde .${sinif}`)[kacinci];
    if (adet) return yeni?.children[eski]?.focus({ preventScroll: true });
    // Kapanınca listenin başına dönülür; yoksa görünüm alttaki bölümlerde kalır
    const fark = yeni.getBoundingClientRect().top - g.getBoundingClientRect().top;
    if (fark < 50) g.scrollTop += fark - 50;
    return yeni.nextElementSibling?.querySelector('.daha')?.focus({ preventScroll: true });
  }
  if (d.dataset.yer) return yerAc(d.dataset.yer);
  if (d.dataset.is) return ISLER[d.dataset.is](d);
  if (d.dataset.ilce) return git({ ekran: 'ana', ilce: d.dataset.ilce });
  if (d.dataset.adim) {
    const l = ogeler(durum.baglam), i = l.findIndex((n) => n.k === durum.k) + Number(d.dataset.adim);
    if (l[i]) git({ ekran: 'yer', k: l[i].k, baglam: durum.baglam }, { yerine: true });
    return;
  }
  const [ekran, kod] = d.dataset.git.split(':');
  if (d.classList.contains('cip') && d.getAttribute('aria-pressed') === 'true') return git({ ekran: 'ana' });
  if (ekran === 'cati') return git({ ekran, ilce: kod || durum.ilce });
  git({ ekran, kod: kod || undefined, ilce: ekran === 'kategori' ? durum.ilce : '' });
});
$('#geri').addEventListener('click', geri);
$('#ilce').addEventListener('change', (e) => {
  const kategori = !sorgu && ['kategori', 'cati'].includes(baglamAl(durum).ekran) ? baglamAl(durum) : null;
  git(kategori ? { ekran: kategori.ekran, kod: kategori.kod, ilce: e.target.value } : { ekran: 'ana', ilce: e.target.value });
});
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && !$('#hakkinda').open) { e.preventDefault(); panelAc(); araK.focus(); }
  if (e.key === 'Escape' && !$('#hakkinda').open && e.target !== araK && durum.ekran !== 'ana') geri();
  if (/^Arrow(Up|Down)$/.test(e.key) && e.target.closest?.('#govde .satir')) {
    const l = $$('#govde .satir'), i = l.indexOf(e.target.closest('.satir')) + (e.key === 'ArrowDown' ? 1 : -1);
    e.preventDefault(); (i < 0 ? araK : l[i])?.focus();
  }
});

/* ---------- Yana kapanan panel (bilgisayar) ---------- */
const PANEL = 'hatay-kent-rehberi-panel', kol = $('#panel-kol');
kol.innerHTML = sv('geri', 18);
function panelDurum(kapali, sakla = true, ilk = false) {
  if (!ilk && document.body.classList.contains('kapali') === kapali) return;
  const gen = () => $('#harita').getBoundingClientRect().left, once = gen();
  document.body.classList.toggle('kapali', kapali);
  // Harita genişler ya da daralır ama altındaki yerler ekranda kıpırdamaz
  if (hazir) { const fark = gen() - once; harita.resize(); if (fark) harita.panBy([fark / 2, 0], { duration: 0 }); }
  const ad = kapali ? 'Paneli göster' : 'Paneli gizle';
  kol.setAttribute('aria-expanded', String(!kapali)); kol.setAttribute('aria-label', ad); kol.title = ad;
  ['#panel', '#arama'].forEach((s) => { $(s).inert = kapali && !mobil.matches; });
  if (sakla) try { localStorage.setItem(PANEL, kapali ? 'kapali' : 'acik'); } catch (_) { /* yalnızca bu oturum */ }
  requestAnimationFrame(cipOk);
}
const panelAc = () => panelDurum(false, false);
kol.addEventListener('click', () => panelDurum(!document.body.classList.contains('kapali')));

/* ---------- Üç kademeli alt panel (telefon) ---------- */
const panel = $('#panel');
const boylar = () => { const h = $('#duzen').clientHeight; return { kucuk: 62 + guvenli, orta: Math.round(h * 0.47), buyuk: h - 68 }; };
const guvenli = (() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;height:env(safe-area-inset-bottom)'; document.body.append(d); const h = d.offsetHeight; d.remove(); return h; })();
function kademe(ad) {
  hedefKademe = ad;
  document.body.dataset.kademe = ad;
  const b = boylar();
  panel.style.setProperty('--boy', `${b[ad]}px`);
  document.documentElement.style.setProperty('--alt-pay', `${Math.min(b[ad], b.orta)}px`);
}
const sirali = ['kucuk', 'orta', 'buyuk'];
let sur = null;
function surBasla(y, t) { sur = { y, bas: panel.offsetHeight, son: y, t, hiz: 0, oynadi: false }; }
function surOyna(y, t) {
  if (!sur) return;
  if (!sur.oynadi && Math.abs(y - sur.y) < 5) return;
  sur.oynadi = true; panel.classList.add('surukle');
  sur.hiz = 0.7 * ((y - sur.son) / Math.max(1, t - sur.t)) + 0.3 * sur.hiz; sur.son = y; sur.t = t;
  const b = boylar();
  panel.style.setProperty('--boy', `${Math.min(b.buyuk, Math.max(b.kucuk, sur.bas + sur.y - y))}px`);
}
function surBitir() {
  if (!sur) return false;
  const { oynadi, hiz } = sur; sur = null; panel.classList.remove('surukle');
  if (!oynadi) return false;
  const b = boylar(), h = panel.offsetHeight;
  let i = sirali.reduce((en, k, n) => (Math.abs(b[k] - h) < Math.abs(b[sirali[en]] - h) ? n : en), 0);
  if (Math.abs(hiz) > 0.45) { const yon = hiz < 0 ? 1 : -1; i = yon > 0 ? sirali.findIndex((k) => b[k] > h) : sirali.findLastIndex((k) => b[k] < h); if (i < 0) i = yon > 0 ? 2 : 0; }
  kademe(sirali[i]);
  return true;
}
const bas = $('#panel-bas');
let surTik = false;
bas.addEventListener('pointerdown', (e) => { if (!mobil.matches || e.target.closest('#geri,.ikon-dugme')) return; surBasla(e.clientY, e.timeStamp); bas.setPointerCapture(e.pointerId); });
bas.addEventListener('pointermove', (e) => surOyna(e.clientY, e.timeStamp));
bas.addEventListener('pointerup', () => { const vardi = !!sur; surTik = surBitir(); if (vardi && !surTik) kademe(hedefKademe === 'orta' ? 'buyuk' : 'orta'); });
bas.addEventListener('pointercancel', surBitir);
$('#tutamac').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kademe(sirali[(sirali.indexOf(hedefKademe) + 1) % 3]); } });
// Liste en üstteyken aşağı çekmek paneli küçültür, orta kademede yukarı çekmek büyütür
const govde = $('#govde');
let dk = null;
govde.addEventListener('touchstart', (e) => { dk = mobil.matches && e.touches.length === 1 && !e.target.closest('.serit') ? { y: e.touches[0].clientY, x: e.touches[0].clientX, karar: false } : null; }, { passive: true });
govde.addEventListener('touchmove', (e) => {
  if (!dk) return;
  const y = e.touches[0].clientY, dy = y - dk.y;
  if (!dk.karar) {
    if (Math.abs(dy) < 6) return;
    if ((dy > 0 && govde.scrollTop <= 0) || (dy < 0 && hedefKademe !== 'buyuk')) { dk.karar = true; surBasla(y, e.timeStamp); } else { dk = null; return; }
  }
  if (e.cancelable) e.preventDefault();
  surOyna(y, e.timeStamp);
}, { passive: false });
['touchend', 'touchcancel'].forEach((o) => govde.addEventListener(o, () => { if (dk?.karar) surBitir(); dk = null; }));
const boyutla = () => { kademe(hedefKademe); cipOk(); };
addEventListener('resize', boyutla);
mobil.addEventListener('change', () => { ['#panel', '#arama'].forEach((s) => { $(s).inert = document.body.classList.contains('kapali') && !mobil.matches; }); boyutla(); ciz(); });

/* ---------- Kategori düğmeleri ---------- */
cipler.innerHTML = [...Object.entries(KAT).map(([k, v]) => [`kategori:${k}`, v.ad, v.simge, v.renk]), ['cati:', 'Çatı güneş', 'cati', CATI_RENK], ['favori:', 'Kaydettiklerim', 'yildiz', '#9a6400']]
  .map(([g, ad, s, r]) => `<button class="cip" type="button" data-git="${g}" aria-pressed="false" style="--r:${r}"><span class="top">${sv(s, 16)}</span>${ad}</button>`).join('');
['#cip-sol', '#cip-sag'].forEach((s, i) => { $(s).innerHTML = `<span>${sv('cift', 18)}</span>`; $(s).addEventListener('click', () => cipler.scrollBy({ left: (i ? 1 : -1) * cipler.clientWidth * 0.7 })); });
function cipOk() { const son = cipler.scrollWidth - cipler.clientWidth; $('#cip-sol').hidden = cipler.scrollLeft < 8; $('#cip-sag').hidden = cipler.scrollLeft > son - 8; }
cipler.addEventListener('scroll', cipOk, { passive: true });

/* ---------- Harita ---------- */
const BOS = { type: 'FeatureCollection', features: [] };
const nokta = (n, ek = {}) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: n.ll }, properties: { k: n.k, ad: n.ad, pin: `pin-${n.kat}-${n.simge}`, foto: n.foto ? `foto-${n.no}` : 'yok', renk: KAT[n.kat].renk, oncelik: n.no ? (n.foto ? n.no : 50 + n.no) : n.kat === 'hastane' ? 100 : 200, ...ek } });
const PIN = ['coalesce', ['image', ['get', 'foto']], ['image', ['get', 'pin']]];

const sokakMi = (y) => ['y-dere', 'y-sokak', 'y-ana'].includes(y.id);
// Çatı potansiyeli katmanı: kapalıyken binalar temsilî cephe rengiyle, açıkken yıllık üretim dilimiyle boyanır
const catiAcik = () => durum.ekran === 'cati';
const binaBoya = (koyu) => {
  const r = altlik(koyu).renk, dilim = ['case', ['==', ['get', 's'], 0], r.cati[0], ['step', ['get', 'm'], r.cati[1], ...CATI_SINIR.flatMap((e, i) => [e * 10, r.cati[i + 2]])]];
  return { duz: catiAcik() ? dilim : r.bina, govde: catiAcik() ? dilim : ['match', ['get', 'r'], ...r.cephe.flatMap((c, i) => [i, c]), r.bina], op: catiAcik() ? r.catiOp : 1 };
};
function stil(koyu) {
  const a = altlik(koyu), r = a.renk, boya = binaBoya(koyu), geo = (ek = {}) => ({ type: 'geojson', data: BOS, ...ek });
  const yazi = { 'text-font': ['Noto Sans Bold'], 'text-anchor': 'top', 'text-offset': [0, 0.35], 'text-max-width': 9, 'text-size': 12 };
  const hale = { 'text-color': r.yazi, 'text-halo-color': r.hale, 'text-halo-width': 1.8 };
  return {
    version: 8, light: koyu ? { anchor: 'map', position: [1.15, 215, 40], intensity: 0.3, color: '#dfe8ff' } : { anchor: 'map', position: [1.15, 215, 38], intensity: 0.36, color: '#fffaf0' }, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: { ...a.kaynaklar, maske: { type: 'geojson', data: maske }, ilceler: { type: 'geojson', data: ilceler }, il: { type: 'geojson', data: il },
      bina: { type: 'vector', tiles: ['bina://{z}/{x}/{y}'], minzoom: 15, maxzoom: 15, bounds: IL_KUTU },
      'cati-secili': geo(), rota: geo(), yer: geo(), secili: geo(), vurgu: geo(), eczane: geo({ cluster: true, clusterRadius: 46, clusterMaxZoom: 13 }) },
    layers: [
      ...a.alt,
      { id: 'ilce-cizgi', type: 'line', source: 'ilceler', paint: { 'line-color': r.ilce, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 11.5, 0.28, 13.5, 0], 'line-width': 1, 'line-dasharray': [3, 2.5] } },
      { id: 'il-cizgi', type: 'line', source: 'il', paint: { 'line-color': r.ilce, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 11.5, 0.55, 13.5, 0], 'line-width': 1.8 } },
      { id: 'ilce-secili', type: 'line', source: 'ilceler', filter: ['==', ['get', 'ad'], ''], paint: { 'line-color': r.ilce, 'line-width': 3, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 11.5, 1, 13.5, 0] } },
      // Düz görünümde bina tabanı, üç boyutlu görünümde basamaklı yükseklikte gövde çizilir (araziKur)
      { id: 'bina', type: 'fill', source: 'bina', 'source-layer': 'bina', minzoom: 15, paint: { 'fill-color': boya.duz, 'fill-outline-color': r.binaKenar, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 15, 0, 15.3, 1] } },
      { id: 'cati-secili', type: 'line', source: 'cati-secili', layout: { 'line-join': 'round' }, paint: { 'line-color': koyu ? '#ffffff' : '#003286', 'line-width': 4 } },
      // Sokak adları binaların altında kalır, çatıların üstüne yazılmaz
      ...a.yazilar.filter(sokakMi),
      // Yere düşen gölge: bina tabanı, güneşin karşı yönüne metre karşılığı kadar kaydırılarak çizilir (16. düzeyde 1 piksel yaklaşık 1 m)
      ...[[3, ['<', ['get', 'h'], 12]], [7, ['>=', ['get', 'h'], 12]]].map(([m, filter], i) => ({ id: `bina-golge-${i}`, type: 'fill', source: 'bina', 'source-layer': 'bina', minzoom: 15, filter, layout: { visibility: 'none' }, paint: { 'fill-color': koyu ? '#04070e' : '#4a4636', 'fill-antialias': false, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 15, 0, 15.5, koyu ? 0.45 : 0.24], 'fill-translate': ['interpolate', ['exponential', 2], ['zoom'], 15, ['literal', [m * 0.29, -m * 0.41]], 19, ['literal', [m * 4.6, -m * 6.55]]] } })),
      { id: 'bina-3b', type: 'fill-extrusion', source: 'bina', 'source-layer': 'bina', minzoom: 15, layout: { visibility: 'none' }, paint: { 'fill-extrusion-color': boya.govde, 'fill-extrusion-height': ['get', 'h'], 'fill-extrusion-opacity': boya.op, 'fill-extrusion-opacity-transition': { duration: 0 } } },
      { id: 'cati-secili-3b', type: 'fill-extrusion', source: 'cati-secili', layout: { visibility: 'none' }, paint: { 'fill-extrusion-color': koyu ? '#ffffff' : '#0b4fd0', 'fill-extrusion-base': ['get', 'h'], 'fill-extrusion-height': ['+', ['get', 'h'], 1], 'fill-extrusion-opacity': r.catiOp } },
      ...a.yazilar.filter((y) => !sokakMi(y)),
      { id: 'rota-kenar', type: 'line', source: 'rota', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': koyu ? '#0b101a' : '#ffffff', 'line-width': 10 } },
      { id: 'rota-cizgi', type: 'line', source: 'rota', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'renk'], 'line-width': 5.5 } },
      { id: 'vurgu', type: 'circle', source: 'vurgu', paint: { 'circle-radius': 17, 'circle-color': ['get', 'renk'], 'circle-opacity': 0.25, 'circle-stroke-color': ['get', 'renk'], 'circle-stroke-width': 2.5 } },
      { id: 'ecz-kume', type: 'circle', source: 'eczane', filter: ['has', 'point_count'], paint: { 'circle-color': KAT.eczane.renk, 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 2.5, 'circle-radius': ['step', ['get', 'point_count'], 15, 10, 18, 40, 23, 100, 28] } },
      { id: 'ecz-sayi', type: 'symbol', source: 'eczane', filter: ['has', 'point_count'], layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-allow-overlap': true }, paint: { 'text-color': '#ffffff' } },
      { id: 'ecz-pin', type: 'symbol', source: 'eczane', filter: ['!', ['has', 'point_count']], layout: { ...yazi, 'icon-image': ['get', 'pin'], 'icon-anchor': 'bottom', 'icon-size': 0.82, 'icon-allow-overlap': true, 'text-field': ['step', ['zoom'], '', 14.5, ['get', 'ad']], 'text-optional': true, 'text-size': 11 }, paint: hale },
      { id: 'yer-nokta', type: 'circle', source: 'yer', filter: ['!', ['has', 'sira']], paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 8, 4, 13, 6], 'circle-color': ['get', 'renk'], 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 1.6 } },
      { id: 'yer-pin', type: 'symbol', source: 'yer', filter: ['!', ['has', 'sira']], layout: { ...yazi, 'icon-image': PIN, 'icon-anchor': 'bottom', 'icon-offset': [0, 2], 'icon-padding': 0, 'symbol-sort-key': ['get', 'oncelik'], 'icon-size': ['interpolate', ['linear'], ['zoom'], 8, 0.8, 12, 1], 'text-field': ['step', ['zoom'], '', 10.5, ['get', 'ad']], 'text-optional': true }, paint: hale },
      { id: 'durak', type: 'circle', source: 'yer', filter: ['has', 'sira'], paint: { 'circle-radius': 14, 'circle-color': ['get', 'renk'], 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 3 } },
      { id: 'durak-no', type: 'symbol', source: 'yer', filter: ['has', 'sira'], layout: { 'text-field': ['get', 'sira'], 'text-font': ['Noto Sans Bold'], 'text-size': 13.5, 'text-allow-overlap': true, 'text-ignore-placement': true }, paint: { 'text-color': '#ffffff' } },
      { id: 'durak-ad', type: 'symbol', source: 'yer', filter: ['has', 'sira'], layout: { ...yazi, 'text-field': ['get', 'ad'], 'text-offset': [0, 1.4] }, paint: hale },
      { id: 'secili', type: 'symbol', source: 'secili', layout: { ...yazi, 'icon-image': PIN, 'icon-anchor': 'bottom', 'icon-size': 1.28, 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'text-field': ['get', 'ad'], 'text-size': 13.5, 'text-optional': true }, paint: { ...hale, 'text-halo-width': 2.2 } }
    ]
  };
}

// İğneler: yüksek çözünürlüklü tuvale bir kez çizilir
const ORAN = 3;
const resimYukle = (src, capraz) => new Promise((t, o) => { const r = new Image(); if (capraz) r.crossOrigin = 'anonymous'; r.onload = () => t(r); r.onerror = o; r.src = src; });
function tuval(w, h, ciz_) { const c = document.createElement('canvas'); c.width = w * ORAN; c.height = h * ORAN; const x = c.getContext('2d'); x.scale(ORAN, ORAN); ciz_(x); return x.getImageData(0, 0, c.width, c.height); }
async function igneler() {
  const cesit = [...new Set(N.map((n) => `${n.kat}-${n.simge}`))];
  await Promise.all(cesit.map(async (c) => {
    const [kat, simge] = c.split('-');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${42 * ORAN}" height="${52 * ORAN}" viewBox="0 0 42 52"><path d="M21 49l-8-12h16z" fill="#fff"/><circle cx="21" cy="21" r="18.500" fill="#fff"/><path d="M21 45.500l-6-9.500h12z" fill="${KAT[kat].renk}"/><circle cx="21" cy="21" r="16" fill="${KAT[kat].renk}"/><g transform="translate(11.500 11.500) scale(.79)" color="#fff">${S[simge]}</g></svg>`;
    const r = await resimYukle(`data:image/svg+xml,${encodeURIComponent(svg)}`);
    if (!harita.hasImage(`pin-${c}`)) harita.addImage(`pin-${c}`, tuval(42, 52, (x) => x.drawImage(r, 0, 0, 42, 52)), { pixelRatio: ORAN });
  }));
}
async function fotoIgneler() {
  await Promise.all(N.filter((n) => n.foto).map(async (n) => {
    try {
      const r = await resimYukle(foto(n.foto, 250), true), k = Math.min(r.width, r.height);
      const id = tuval(58, 70, (x) => {
        x.fillStyle = '#fff'; x.beginPath(); x.arc(29, 29, 27.5, 0, 7); x.fill();
        x.beginPath(); x.moveTo(19, 52); x.lineTo(39, 52); x.lineTo(29, 67); x.fill();
        x.fillStyle = KAT[n.kat].renk; x.beginPath(); x.arc(29, 29, 25.5, 0, 7); x.fill();
        x.beginPath(); x.moveTo(23, 52); x.lineTo(35, 52); x.lineTo(29, 62); x.fill();
        x.beginPath(); x.arc(29, 29, 23, 0, 7); x.clip();
        x.drawImage(r, (r.width - k) / 2, (r.height - k) / 2, k, k, 6, 6, 46, 46);
      });
      if (!harita.hasImage(`foto-${n.no}`)) harita.addImage(`foto-${n.no}`, id, { pixelRatio: ORAN });
    } catch (_) { /* fotoğraf gelmezse simgeli iğne kalır */ }
  }));
  veriBas();
}

let rotaKare = 0, cizilenRota = '';
function rotaCiz(r) {
  cancelAnimationFrame(rotaKare);
  const bas_ = (c) => harita.getSource('rota').setData(c.length > 1 ? { type: 'Feature', properties: { renk: r.renk }, geometry: { type: 'LineString', coordinates: c } } : BOS);
  if (!r) { cizilenRota = ''; return harita.getSource('rota').setData(BOS); }
  if (cizilenRota === r.kod || azHareket.matches) { cizilenRota = r.kod; return bas_(r.cizgi); }
  cizilenRota = r.kod;
  const boy = [0]; r.cizgi.forEach((p, i) => { if (i) boy.push(boy[i - 1] + km(r.cizgi[i - 1], p)); });
  const t0 = performance.now() + 350, toplam = boy.at(-1);
  const kare = (t) => {
    const o = Math.max(0, Math.min(1, (t - t0) / 1300)), h = toplam * (1 - (1 - o) ** 3), i = boy.findIndex((b) => b >= h);
    if (o >= 1 || i < 0) return bas_(r.cizgi);
    if (i > 0) { const p = r.cizgi[i - 1], q = r.cizgi[i], u = (h - boy[i - 1]) / (boy[i] - boy[i - 1] || 1); bas_([...r.cizgi.slice(0, i), [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]]); }
    rotaKare = requestAnimationFrame(kare);
  };
  rotaKare = requestAnimationFrame(kare);
}

function veriBas() {
  catiBas();
  const b = baglamAl(durum), secili = durum.ekran === 'yer' ? byK.get(durum.k) : null;
  let l = ogeler(b).filter((n) => n !== secili); const rota = b.ekran === 'rota' ? ROTA[b.kod] : b.ekran === 'ana' && durum.ilce ? ilceRota(durum.ilce) : null;
  // İlçe rotasının komşu ilçedeki durakları da görünsün
  if (rota && b.ekran === 'ana') l = [...new Set([...l, ...rota.duraklar.map((i) => byNo.get(i))])].filter((n) => n !== secili);
  harita.getSource('yer').setData({ type: 'FeatureCollection', features: l.filter((n) => n.kat !== 'eczane').map((n) => nokta(n, rota && rota.duraklar.includes(n.no) ? { sira: String(rota.duraklar.indexOf(n.no) + 1), renk: rota.renk } : {})) });
  harita.getSource('eczane').setData({ type: 'FeatureCollection', features: l.filter((n) => n.kat === 'eczane').map((n) => nokta(n)) });
  harita.getSource('secili').setData(secili ? nokta(secili) : BOS);
  harita.getSource('vurgu').setData(BOS);
  // Ana ekranda yüzlerce eczane haritayı boğmasın: ancak yaklaşınca görünür
  const enAz = b.ekran === 'ana' ? 12.5 : 0;
  ['ecz-kume', 'ecz-sayi', 'ecz-pin'].forEach((k) => harita.setLayerZoomRange(k, enAz, 24));
  harita.setFilter('ilce-secili', ['==', ['get', 'ad'], durum.ilce || '']);
  rotaCiz(rota);
}

let ipucu = null, uzerinde = null;
function vurgula(n) {
  if (n === uzerinde) return;
  uzerinde = n;
  $$('.satir.uzerinde').forEach((s) => s.classList.remove('uzerinde'));
  harita.getSource('vurgu').setData(n ? nokta(n) : BOS);
  ipucu?.remove(); ipucu = null;
  if (!n) return;
  $$('#govde .satir').find((s) => s.dataset.yer === n.k)?.classList.add('uzerinde');
  ipucu = new maplibregl.Popup({ closeButton: false, closeOnClick: false, offset: n.foto ? 60 : 44, className: 'ipucu', maxWidth: '270px' }).setLngLat(n.ll)
    .setHTML(`<div>${n.foto ? resim(n.foto, 120) : ''}<span><b>${kacis(n.ad)}</b><small>${kacis(altYazi(n))}</small></span></div>`).addTo(harita);
}
let isaret = null;
function konumIsareti() {
  if (!konum) return;
  if (!harita) return;
  if (!isaret) { const d = document.createElement('div'); d.className = 'benim'; isaret = new maplibregl.Marker({ element: d }); }
  isaret.setLngLat(konum).addTo(harita);
}

const NOKTA_K = ['secili', 'durak', 'yer-pin', 'yer-nokta', 'ecz-pin', 'ecz-kume'];
function altindaki(p, pay = 0) {
  const kutu_ = pay ? [[p.x - pay, p.y - pay], [p.x + pay, p.y + pay]] : p, l = harita.queryRenderedFeatures(kutu_, { layers: NOKTA_K });
  if (l.length < 2 || !pay) return l[0];
  const uz = (f) => { const q = harita.project(f.geometry.coordinates); return Math.hypot(q.x - p.x, q.y - p.y); };
  return l.sort((a, b) => uz(a) - uz(b))[0];
}

async function binaKaro({ url }, iptal) {
  const y = await fetch(`/data/hatay/bina/${url.slice(7)}.bin?v=3`, { signal: iptal.signal });
  if (!y.ok) return { data: new ArrayBuffer(0) };
  const b = new Uint8Array(await y.arrayBuffer());
  for (let i = 0; i < b.length; i++) b[i] ^= (i * 73 + 41) & 255;
  return { data: await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() };
}

// Ekran kartı zorlanıyorsa (hareket sırasında kareler yavaşsa) çözünürlük kademeli düşürülür
function hizAyari() {
  let son = 0, t = [];
  harita.on('movestart', () => { son = 0; t = []; });
  harita.on('render', () => { if (!harita.isMoving()) return; const s = performance.now(); if (son) t.push(s - son); son = s; });
  harita.on('moveend', () => {
    if (t.length < 20) return;
    const orta = t.sort((a, b) => a - b)[t.length >> 1], p = harita.getPixelRatio();
    t = [];
    if (orta > 26 && p > 0.8) harita.setPixelRatio(Math.max(0.8, p * 0.8));
  });
}

function haritaKur() {
  maplibregl.addProtocol('bina', binaKaro);
  const koyu = document.body.classList.contains('dark');
  cepheKur();
  harita = new maplibregl.Map({
    container: 'harita', style: stil(koyu), center: [36.2, 36.42], zoom: 8.6, minZoom: 6.5, maxZoom: 19, maxPitch: 60, attributionControl: false, pixelRatio: Math.min(devicePixelRatio || 1, 2),
    locale: { 'NavigationControl.ZoomIn': 'Yakınlaştır', 'NavigationControl.ZoomOut': 'Uzaklaştır', 'AttributionControl.ToggleAttribution': 'Kaynakları göster' }
  });
  harita.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a>' }), 'bottom-right');
  harita.addControl(new maplibregl.ScaleControl({ maxWidth: 90 }), 'bottom-left');
  harita.on('styleimagemissing', ({ id }) => { if (!/^(pin|foto|yok)/.test(id) && !harita.hasImage(id)) harita.addImage(id, { width: 1, height: 1, data: new Uint8Array(4) }); });
  harita.once('style.load', async () => {
    await igneler();
    hazir = true;
    const b = mobil.matches ? { top: 124, bottom: panelPay() + 16, left: 20, right: 20 } : { top: 70, bottom: 40, left: 40, right: 40 };
    harita.fitBounds([[IL_KUTU[0], IL_KUTU[1]], [IL_KUTU[2], IL_KUTU[3]]], { padding: b, duration: 0 });
    veriBas();
    if (durum.ekran !== 'ana' || durum.ilce) kameraGit();
    $('#yukleniyor').classList.add('bitti');
    fotoIgneler();
    $('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
    $('.maplibregl-ctrl-attrib')?.removeAttribute('open');
  });
  if (konum) konumIsareti();
  harita.on('moveend', araziKur);
  hizAyari();
  harita.on('click', async (e) => {
    const f = altindaki(e.point) || altindaki(e.point, fareVar ? 5 : 16);
    if (!f) return catiSec(e);
    if (f.properties.point_count) {
      const z = await harita.getSource('eczane').getClusterExpansionZoom(f.properties.cluster_id);
      return hareket({ center: f.geometry.coordinates, zoom: z + 0.3, offset: mobil.matches ? [0, (124 - panelPay()) / 2] : [0, 0] });
    }
    vurgula(null); yerAc(f.properties.k);
  });
  if (fareVar) {
    harita.on('mousemove', (e) => {
      if (harita.isMoving()) return;
      const f = altindaki(e.point);
      harita.getCanvas().style.cursor = f || catiBul(e.point) ? 'pointer' : '';
      vurgula(f && f.properties.k && f.properties.k !== durum.k ? byK.get(f.properties.k) : null);
    });
    harita.getCanvas().addEventListener('mouseleave', () => vurgula(null));
    govde.addEventListener('mouseover', (e) => { if (!hazir || mobil.matches) return; const s = e.target.closest('.satir[data-yer]'); vurgula(s ? byK.get(s.dataset.yer) : null); });
    govde.addEventListener('mouseleave', () => hazir && vurgula(null));
  }
}

/* ---------- Harita araçları ---------- */
$('#araclar').innerHTML = `<div class="arac-grup"><button class="arac" type="button" id="uc" aria-pressed="false" aria-label="Üç boyutlu görünüm" title="Üç boyutlu görünüm">3B</button>
  <button class="arac" type="button" id="tumu" aria-label="Hatay'ın tamamını göster" title="Hatay'ın tamamını göster">${sv('tum')}</button><button class="arac" type="button" id="benim" aria-label="Konumumu göster" title="Konumumu göster">${sv('konum')}</button></div>
  <div class="arac-grup yakinlik"><button class="arac" type="button" id="arti" aria-label="Yakınlaştır">${sv('arti')}</button><button class="arac" type="button" id="eksi" aria-label="Uzaklaştır">${sv('eksi')}</button></div>`;
$('#arti').addEventListener('click', () => hazir && harita.zoomIn());
$('#eksi').addEventListener('click', () => hazir && harita.zoomOut());
$('#tumu').addEventListener('click', () => hazir && sigdir(IL_KUTU));
$('#benim').addEventListener('click', async () => {
  if (!hazir) return;
  try { const ll = await konumAl(); konumIsareti(); ciz(); hareket({ center: ll, zoom: Math.max(harita.getZoom(), 14) }, 700); } catch (n) { bildir(String(n)); }
});
const ucBoyut = () => $('#uc').getAttribute('aria-pressed') === 'true';
// Arazi kabartması çizim süresini iki katına çıkarıyor; binaların göründüğü yakınlıkta kapanır, uzaklaşınca geri gelir
const araziKur = () => {
  if (!harita.getLayer('bina-3b')) return;
  const acik = !!harita.getTerrain(), gerek = ucBoyut() && harita.getZoom() < (acik ? 14.8 : 14.4);
  if (gerek !== acik) harita.setTerrain(gerek ? { source: 'arazi', exaggeration: 1.5 } : null);
  const gor = ucBoyut() ? 'visible' : 'none';
  if (harita.getLayoutProperty('bina-3b', 'visibility') === gor) return;
  harita.setLayoutProperty('bina-3b', 'visibility', gor);
  ['cati-secili-3b', 'bina-golge-0', 'bina-golge-1'].forEach((k) => harita.setLayoutProperty(k, 'visibility', gor));
  harita.setLayoutProperty('bina', 'visibility', ucBoyut() ? 'none' : 'visible');
};
$('#uc').addEventListener('click', () => {
  if (!hazir) return;
  $('#uc').setAttribute('aria-pressed', String(!ucBoyut()));
  araziKur();
  // Yakında eğim azaltılır: ufka doğru uzanan alan küçülür, çizilecek bina sayısı düşer
  const z = harita.getZoom(), kent = z > 13.5;
  hareket(ucBoyut() ? { pitch: kent ? 48 : 60, zoom: kent ? Math.max(z, 15.8) : z, bearing: harita.getBearing() || -18 } : { pitch: 0, bearing: 0 }, 900);
});

/* ---------- Çatı güneş potansiyeli ---------- */
// Binalar ancak yakından görünür; katman uzaktan açılırsa seçili ilçeye, ilçe seçili değilse il merkezine (Antakya) inilir
const MERKEZ = { Antakya: [36.16, 36.207], İskenderun: [36.168, 36.587], Arsuz: [35.89, 36.41], Erzin: [36.2, 36.955], Dörtyol: [36.225, 36.84], Samandağ: [35.98, 36.085], Defne: [36.14, 36.19], Reyhanlı: [36.567, 36.27], Kırıkhan: [36.36, 36.5], Altınözü: [36.247, 36.11], Hassa: [36.52, 36.8], Payas: [36.215, 36.757], Yayladağı: [36.06, 35.902], Belen: [36.195, 36.49], Kumlu: [36.45, 36.37] };
function catiKamera() {
  const o = harita.getCenter().toArray(), z = harita.getZoom();
  if (!durum.bina && !durum.ilce && z >= 15) { if (ucBoyut() && harita.getPitch() < 25) hareket({}); return; }
  const yakin = Object.values(MERKEZ).sort((a, b) => km(a, o) - km(b, o))[0];
  hareket({ center: durum.bina?.ll || MERKEZ[durum.ilce] || (z > 13 ? o : z > 11 ? yakin : MERKEZ.Antakya), zoom: Math.max(z, 15.8), offset: mobil.matches ? [0, (124 - panelPay()) / 2] : [0, 0] }, 900);
}
function catiBas() {
  const b = binaBoya(koyuMu()), s = durum.ekran === 'cati' && durum.bina;
  if (harita.getPaintProperty('bina-3b', 'fill-extrusion-opacity') !== b.op) {
    harita.setPaintProperty('bina', 'fill-color', b.duz);
    harita.setPaintProperty('bina-3b', 'fill-extrusion-color', b.govde);
    harita.setPaintProperty('bina-3b', 'fill-extrusion-opacity', b.op);
  }
  harita.getSource('cati-secili').setData(s ? { type: 'Feature', properties: { h: s.h }, geometry: s.sekil } : BOS);
}
const catiBul = (p) => (catiAcik() && harita.getZoom() >= 15 ? harita.queryRenderedFeatures(p, { layers: [ucBoyut() ? 'bina-3b' : 'bina'] })[0] : null);
function catiSec(e) {
  const f = catiBul(e.point);
  if (!f) return;
  const { s, k, m, g, h } = f.properties, { type, coordinates } = f.geometry;
  git({ ekran: 'cati', bina: { s, k, m, g, h, ll: e.lngLat.toArray(), sekil: { type, coordinates } } }, { yerine: !!durum.bina, kamera: false });
}

/* ---------- Tema ve Hakkında ---------- */
function temaDugme() { const k = document.body.classList.contains('dark'), d = $('#tema'); d.innerHTML = sv(k ? 'gunes' : 'ay', 18); d.setAttribute('aria-label', k ? 'Açık temaya geç' : 'Koyu temaya geç'); d.title = d.getAttribute('aria-label'); }
$('#tema').addEventListener('click', () => {
  const k = document.body.classList.toggle('dark');
  try { localStorage.setItem('theme', k ? 'dark' : 'light'); } catch (_) { /* yalnızca bu oturum */ }
  temaDugme();
  if (!hazir) return;
  // Arazi açıkken stil baştan kurulur ve iğne resimleri silinir; önce arazi kapatılır, yine de silinirse resimler yeniden eklenir
  harita.setTerrain(null);
  harita.setStyle(stil(k));
  harita.once('styledata', async () => {
    araziKur();
    if (!harita.hasImage(`pin-${N[0].kat}-${N[0].simge}`)) { await igneler(); fotoIgneler(); }
    if (catiAcik()) ciz(); else veriBas();
  });
});
const hk = $('#hakkinda');
$('#rakamlar').innerHTML = [[N.filter((n) => n.no).length, 'gezi noktası'], [rehber.rotalar.length, 'rota'], [N.filter((n) => SAGLIK.includes(n.kat)).length, 'sağlık noktası'], [N.filter((n) => n.kat === 'resmi').length, 'resmî kurum']].map(([s, a]) => `<div><b>${sayi(s)}</b>${a}</div>`).join('');
$('#hakkinda-kapat').innerHTML = sv('kapat', 20);
$('#hk-neler').innerHTML = [['ara', 'Arayın', 'Yer, ilçe, mahalle ya da tür yazın. Küçük yazım hataları sorun olmaz.'], ['rota', 'Rota izleyin', 'Bir rota açıp durakları sırayla gezin ya da Google Haritalar\'a aktarın.'], ['konum', 'Yakınınızı görün', 'Konum izni verin; en yakın eczane, hastane ve gezilecek yerler listelensin.'], ['yildiz', 'Kaydedin, paylaşın', 'Beğendiğiniz yerleri saklayın, bağlantısını gönderin.'], ['dag', 'Araziyi 3B görün', 'Haritadaki 3B düğmesi dağları ve vadileri kabartır.']]
  .map(([s, b, m]) => `<li><span>${sv(s, 20)}</span><div><b>${b}</b>${m}</div></li>`).join('');
const geziler = [...byNo.values()].sort(trSira);
$('#hk-haber').innerHTML = geziler.filter((n) => n.durum?.kaynak).map((n) => `<li><b>${kacis(n.ad)}</b><a href="${kacis(n.durum.kaynak)}" target="_blank" rel="noopener">${kacis(new URL(n.durum.kaynak).hostname.replace(/^www\./, ''))}</a></li>`).join('');
$('#hk-foto').innerHTML = geziler.filter((n) => n.foto).map((n) => `<li><b>${kacis(n.ad)}</b><a href="${kacis(n.foto.sayfa)}" target="_blank" rel="noopener">${kacis(n.foto.sahip)}, ${kacis(n.foto.lisans)}</a></li>`).join('');
const sekmeler = $$('[role="tab"]', hk);
function sekme(t, odak) {
  sekmeler.forEach((x) => { const b = x === t; x.setAttribute('aria-selected', String(b)); x.tabIndex = b ? 0 : -1; const p = $(`#${x.getAttribute('aria-controls')}`); p.hidden = !b; if (b) p.scrollTop = 0; });
  if (odak) t.focus();
}
sekmeler.forEach((t, i) => {
  t.addEventListener('click', () => sekme(t));
  t.addEventListener('keydown', (e) => { const y = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (y) { e.preventDefault(); sekme(sekmeler[(i + y + sekmeler.length) % sekmeler.length], true); } });
});
$('#hakkinda-ac').addEventListener('click', () => { sekme(sekmeler[0]); hk.showModal(); });
$('#hakkinda-kapat').addEventListener('click', () => hk.close());
hk.addEventListener('click', (e) => { if (e.target === hk) hk.close(); });

/* ---------- Başlat ---------- */
$('#ara-simge').innerHTML = sv('ara'); $('#ara-sil').innerHTML = sv('kapat', 18); $('#geri').innerHTML = sv('geri', 22);
$('#ilce').insertAdjacentHTML('beforeend', ILCE.map((i) => `<option>${kacis(i)}</option>`).join(''));
temaDugme();
durum = adrestenOku();
// Eski ?yer= ve ?rota= bağlantıları yeni adrese çevrilir
history.replaceState(durum, '', /[?&](yer|rota)=/.test(location.search) && durum.ekran !== 'ana' ? adres(durum) : location.href);
try { if (durum.ekran === 'ana' && localStorage.getItem(PANEL) === 'kapali') panelDurum(true, false, true); else document.body.classList.remove('kapali'); } catch (_) { /* depolama kapalı */ }
kademe('orta'); cipOk(); ciz();
// Panel harita kitaplığını beklemeden açılır; harita, kitaplık gelince kurulur
const ml = $('#ml');
if (!window.maplibregl && !ml.dataset.bitti) await new Promise((r) => { ml.addEventListener('load', r); ml.addEventListener('error', r); });
if (window.maplibregl) {
  try { haritaKur(); } catch (h) { console.error(h); $('.gr-yukle-metin').textContent = 'Bu cihazda harita açılamadı (WebGL gerekli).'; setTimeout(() => $('#yukleniyor').classList.add('bitti'), 1500); }
} else $('.gr-yukle-metin').textContent = 'Harita kitaplığı yüklenemedi. Bağlantınızı kontrol edip sayfayı yenileyin.';
if (location.hostname === 'localhost') window.__rehber = { get harita() { return harita; }, get durum() { return durum; } };
