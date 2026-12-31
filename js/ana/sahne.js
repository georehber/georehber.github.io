// Sahne yöneticisi: sayfa kaydıkça araziler arasında geçiş yapar, güneşi imlece göre taşır,
// pinleri ve koordinat göstergesini günceller. Tek çizim yüzeyi vardır; ekranda hangi bölüm varsa onun yuvasına
// taşınır ve bölümüyle birlikte kayar. Dar ekranda yalnızca giriş haritası çizilir.

import { Kabartma, kabartmaOku } from './motor.js?v=20261231-7';
import { SAHNELER, YEDEK, AY_NOKTALAR, KUNYE } from './sahneler.js?v=20261231-7';

const SURUM = '20261231-7';
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const yumusat = (x) => { const t = kis(x); return t * t * (3 - 2 * t); };
const ara = (a, b, t) => a + (b - a) * t;
const araDizi = (a, b, t) => a.map((v, i) => ara(v, b[i], t));
const sayi = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });
const derece = (d) => Math.abs(d).toFixed(3).replace('.', ',');

export const DAR = '(max-width: 899px), (max-aspect-ratio: 85/100)';

// Gölgeli bloktan gölgesiz haritaya geçerken gölge, biçim değişmeden önce söner.
const golge = (a, b, t) => (a && b ? a + (b - a) * t : a * Math.max(0, 1 - 2.5 * t) + b * Math.max(0, 2.5 * t - 1.5));

export function sahneKur({ kap, yuvalar, tuval, ustKatman, gosterge, isler, koyuMu, temaDegisince }) {
    const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
    const ince = matchMedia('(hover: hover) and (pointer: fine)');
    const dar = matchMedia(DAR);
    const darMi = () => dar.matches;
    const motor = new Kabartma(tuval, { dar: innerWidth < 760 });
    const kapsayici = [...document.querySelectorAll('[data-sahne]')];
    const adlar = kapsayici.map((k) => k.dataset.sahne);
    const tanim = (ad) => {
        const s = SAHNELER[ad] || YEDEK;
        return koyuMu() && s.gece ? { ...s, ...s.gece } : s;
    };

    /* ---------- Arazi dosyaları: yaklaşınca indirilir ---------- */

    const yuklenen = new Map();
    const dosya = (arazi) => `/assets/kabartma/${arazi === 'turkiye' && motor.dar ? 'turkiye-kucuk' : arazi}.kbr?v=${SURUM}`;
    const yukle = (arazi) => {
        if (!yuklenen.has(arazi)) {
            const is = arazi === 'dunya'
                ? Promise.all([yukle('turkiye'), import(`./dunya.js?v=${SURUM}`).then(({ DunyaKuresi }) => DunyaKuresi.kur(motor, '/assets/kabartma/', SURUM))]).then(([, k]) => { motor.dunya = k; })
                : arazi === 'ay'
                ? import(`./ay.js?v=${SURUM}`).then(({ AyKuresi }) => AyKuresi.kur(motor, kabartmaOku, '/assets/kabartma/', SURUM)).then((k) => { motor.kure = k; })
                : kabartmaOku(dosya(arazi)).then((v) => { motor.araziEkle(arazi, v); });
            yuklenen.set(arazi, is.catch((hata) => {
                yuklenen.delete(arazi);
                throw hata;
            }));
        }
        return yuklenen.get(arazi);
    };
    const hazirMi = (arazi) => (arazi === 'dunya' ? Boolean(motor.dunya) : arazi === 'ay' ? Boolean(motor.kure) : motor.araziler.has(arazi));

    /* ---------- Durum ---------- */

    let yerler = [];
    let gunes = { yon: 62, yuk: 14 };
    let hedef = { yon: 315, yuk: 40 };
    let imlec = null;
    let fare = null;
    let alan = null;
    let salinim = 0;
    let acilis = azHareket.matches ? 1 : 0;
    let ilkCizim = false;
    let acilisBas = 0;
    let sonDurum = null;
    let sonAktif = '';

    function olc() {
        yerler = (darMi() ? kapsayici.slice(0, 1) : kapsayici).map((k) => {
            const r = k.getBoundingClientRect();
            return { ust: r.top + scrollY, alt: r.bottom + scrollY };
        });
    }

    function konum() {
        const orta = scrollY + innerHeight / 2;
        let i = 0;
        while (i < yerler.length - 1 && orta > yerler[i + 1].ust) i++;
        const pay = innerHeight * 0.4;
        let a = i, b = i, t = 0;
        if (i < yerler.length - 1 && orta > yerler[i + 1].ust - pay) { a = i; b = i + 1; t = (orta - (yerler[b].ust - pay)) / (2 * pay); }
        else if (i > 0 && orta < yerler[i].ust + pay) { a = i - 1; b = i; t = (orta - (yerler[b].ust - pay)) / (2 * pay); }
        // Araya giren dolu bölüm varsa (giriş ile dizin arası) geçiş görünmez; doğrudan yeni sahneye atlanır.
        if (a !== b && yerler[b].ust - yerler[a].alt > 40) {
            const ortada = (yerler[a].alt + yerler[b].ust) / 2;
            const s = orta < ortada ? a : b;
            return { a: s, b: s, t: 0 };
        }
        if (a === i && b === i && i < yerler.length - 1 && yerler[i + 1].ust - yerler[i].alt > 40 && orta > (yerler[i].alt + yerler[i + 1].ust) / 2) return { a: i + 1, b: i + 1, t: 0 };
        t = azHareket.matches ? (t < 0.5 ? 0 : 1) : yumusat(t);
        return { a, b, t };
    }

    function sayilar(ad) {
        const s = tanim(ad);
        const A = motor.araziler.get(s.arazi);
        const kat = s.abart / (A.yari[1] * 1000);
        const taban = s.yer ?? 0;
        return { s, A, kat, taban };
    }

    function gorunum(adA, adB, t) {
        const x = sayilar(adA), y = sayilar(adB);
        const dar = darMi();
        const ka = (dar && x.s.kameraDar) || x.s.kamera, kb = (dar && y.s.kameraDar) || y.s.kamera;
        const sal = (k) => ara(x.s[k], y.s[k], t);
        const donme = Math.sin(Math.PI * t) * 16;
        const renk = {};
        for (const k of Object.keys(x.s.renk)) renk[k] = araDizi(x.s.renk[k], y.s.renk[k], t);
        const suM = acilis < 1 ? 4300 * (1 - acilis) ** 2.2 : -1e5;
        return {
            yari: [ara(x.A.yari[0] / x.A.yari[1], y.A.yari[0] / y.A.yari[1], t), 1],
            katA: x.kat, katB: y.kat, tabanA: x.taban, tabanB: y.taban,
            deniz: sal('deniz'), denizY: x.s.deniz || y.s.deniz ? ara(((x.s.su || 0) - x.taban) * x.kat, ((y.s.su || 0) - y.taban) * y.kat, x.s.deniz ? (y.s.deniz ? t : 0) : 1) : 0,
            dip: -ara(x.s.kalin || 0.05, y.s.kalin || 0.05, t),
            tepe: ara((x.s.tepe - x.taban) * x.kat, (y.s.tepe - y.taban) * y.kat, t),
            aralik: ara(x.s.aralik * x.kat, y.s.aralik * y.kat, t), derinlik: ara(x.s.derinlik * x.kat, y.s.derinlik * y.kat, t),
            suSev: suM * x.kat, esik: ara(x.A.q * x.kat, y.A.q * y.kat, t) * 0.5, cizgi: sal('cizgi') + Math.sin(Math.PI * t) * 0.5 + (1 - acilis) * 0.5,
            suAlfa: t === 0 ? x.s.suAlfa : y.s.suAlfa, komsuAlfa: sal('komsuAlfa'), kenar: sal('kenar'), zeminGolge: golge(x.s.zeminGolge, y.s.zeminGolge, t), duvar: sal('duvar'),
            gunesYon: gunes.yon, gunesYuk: gunes.yuk, renk,
            kamera: {
                yon: ara(ka.yon, kb.yon, t) + donme + (imlec ? (imlec[0] - 0.5) * 5 : 0) + salinim,
                egim: ara(ka.egim, kb.egim, t) - (imlec ? (imlec[1] - 0.5) * 3 : 0), en: ara(ka.en, kb.en, t), boy: ara(ka.boy, kb.boy, t), kx: ara(ka.kx, kb.kx, t), ky: ara(ka.ky, kb.ky, t),
            },
        };
    }

    // Ay: gelirken uzaktan yaklaşır, giderken uzaklaşır. pay 0 iken uzaktaki, 1 iken yakındaki görünüm.
    function ayCiz(pay) {
        const { uzaktan: u, kamera: y } = SAHNELER['artemis-ay-inis'];
        const k = {};
        for (const ad of Object.keys(y)) k[ad] = ara(u[ad], y[ad], pay);
        k.uzak = 1 / ara(1 / u.uzak, 1 / y.uzak, pay);
        if (imlec) { k.boylam += (imlec[0] - 0.5) * 14; k.enlem -= (imlec[1] - 0.5) * 6; }
        motor.kure.ciz(k, [gunes.yon, gunes.yuk]);
    }

    /* ---------- Giriş: uzaydan Türkiye ---------- */

    const giris = kapsayici[0], girisBaslik = giris.querySelector('h1');
    const GECIS = 4000, ACILIS = 2400;
    const RENK = { gok: [[255, 255, 255], [255, 214, 178], [74, 70, 122], [6, 13, 30]], yazi: [[11, 42, 107], [11, 42, 107], [255, 255, 255], [255, 255, 255]] };
    const karis = (d, t) => { const i = Math.min(d.length - 2, Math.floor(t * (d.length - 1))); return `rgb(${araDizi(d[i], d[i + 1], t * (d.length - 1) - i).map(Math.round).join(' ')})`; };
    let gece = koyuMu() ? 1 : 0, geceHam = gece, sonCizim = 0;

    // Tema değişince güneş batar ya da doğar; zemin ve başlık rengi de aynı anda döner.
    function geceIlerle(fark) {
        const istenen = koyuMu() ? 1 : 0;
        if (geceHam === istenen) return false;
        geceHam = azHareket.matches ? istenen : istenen ? Math.min(1, geceHam + fark / GECIS) : Math.max(0, geceHam - fark / GECIS);
        gece = ara(geceHam, yumusat(geceHam), 0.5);
        const bitti = geceHam === istenen;
        giris.style.backgroundColor = bitti ? '' : karis(RENK.gok, gece);
        girisBaslik.style.color = bitti ? '' : karis(RENK.yazi, gece);
        return !bitti;
    }

    function dunyaCiz() {
        const s = SAHNELER.giris, kat = s.abart / (motor.araziler.get('turkiye').yari[1] * 1000);
        const A = motor.araziler.get('turkiye');
        const k = { ...(darMi() ? s.dunyaDar : s.dunya) };
        const u = 1 - (1 - acilis) ** 3;
        k.yuk = ara(1.9, k.yuk, u); k.geri = ara(34, k.geri, u); k.yon = ara(-46, k.yon, u);
        if (imlec) { k.yon -= (imlec[0] - 0.5) * 5; k.geri += (imlec[1] - 0.5) * 2.4; }
        // Güneş ufkun arkasına batar, ay öteki yandan yükselir.
        const gb = yumusat(gece / 0.7), ab = yumusat((gece - 0.45) / 0.55);
        motor.dunya.ciz({
            kamera: k, gece, gunes: [318, 44],
            gunesYer: [ara(k.gunesYer[0], k.gunesYer[0] - 0.05, gb), ara(k.gunesYer[1], k.gunesYer[1] + 0.3, gb)],
            ayYer: [ara(k.ayYer[0] + 0.05, k.ayYer[0], ab), ara(k.ayYer[1] + 0.55, k.ayYer[1], ab)],
            gunesR: k.gunesR, ayR: k.ayR,
            g: { yari: [A.yari[0] / A.yari[1], 1], katA: kat, katB: kat, tabanA: 0, tabanB: 0, deniz: 1, denizY: 0, suSev: -9, dip: -0.05, tepe: s.tepe * kat },
        });
    }

    /* ---------- Güneş ---------- */

    function gunesHedefi(ad) {
        const s = tanim(ad);
        if (imlec && ince.matches) {
            const dx = (imlec[0] - 0.5) * (alan.width / alan.height), dy = imlec[1] - 0.55;
            hedef.yon = (Math.atan2(dx, -dy) * 180) / Math.PI;
            hedef.yuk = kis(66 - Math.hypot(dx, dy) * 58, 16, 62);
        } else {
            // İmleç yoksa güneş sayfayla birlikte yol alır.
            const y = yerler.length ? scrollY / Math.max(1, yerler[yerler.length - 1].alt) : 0;
            hedef.yon = -45 - y * 150;
            hedef.yuk = 42;
        }
        if (s.kure) {
            hedef.yuk = kis(hedef.yuk * 0.65, 16, 32);
            if (!(imlec && ince.matches)) hedef.yon = -58;
        }
    }

    function gunesIlerle() {
        let f = ((hedef.yon - gunes.yon + 540) % 360) - 180;
        const h = hedef.yuk - gunes.yuk;
        if (Math.abs(f) < 0.15 && Math.abs(h) < 0.15) return false;
        const k = azHareket.matches ? 1 : 0.085;
        gunes.yon = (gunes.yon + f * k + 360) % 360;
        gunes.yuk += h * k;
        return true;
    }

    /* ---------- Pinler ---------- */

    const olcekYazi = document.createElement('p');
    olcekYazi.className = 'sahne-olcek';
    ustKatman.append(olcekYazi);
    const pinler = [];
    function pinEkle(sahne, arazi, is, etiketli) {
        const el = document.createElement('a');
        el.className = `pin${etiketli ? ' etiketli' : ''}`;
        el.dataset.id = is.id;
        el.href = `#is-${is.id}`;
        const ad = document.createElement('span');
        ad.className = 'pin-ad';
        const yer = document.createElement('small');
        yer.textContent = is.konum.etiket.split(',')[0];
        if (etiketli) { const b = document.createElement('b'); b.textContent = KUNYE[is.id]?.kisa || is.baslik; ad.append(b); }
        ad.append(yer);
        const im = document.createElement('span');
        im.className = 'pin-im';
        el.append(ad, im);
        if (!etiketli) { el.removeAttribute('href'); el.setAttribute('aria-hidden', 'true'); }
        ustKatman.append(el);
        pinler.push({ sahne, arazi, is, el });
    }
    for (const is of isler) {
        if (!is.konum) continue;
        pinEkle('giris', 'turkiye', is, true);
        if (SAHNELER[is.id] && !SAHNELER[is.id].pinsiz) pinEkle(is.id, SAHNELER[is.id].arazi, is, false);
    }

    const ayPinleri = AY_NOKTALAR.map(([ad, boylam, enlem], i) => {
        const el = document.createElement('span');
        el.className = i ? 'pin ay-nokta' : 'pin ay-nokta ilk';
        el.setAttribute('aria-hidden', 'true');
        const im = document.createElement('span');
        im.className = 'pin-im';
        if (!i) {
            const yazi = document.createElement('span');
            yazi.className = 'pin-ad';
            yazi.textContent = ad;
            el.append(yazi);
        }
        el.append(im);
        ustKatman.append(el);
        return { el, boylam, enlem };
    });

    function pinleriYerlestir(aktif, g) {
        const ayda = Boolean(aktif && tanim(aktif).kure);
        for (const p of ayPinleri) {
            const n = ayda ? motor.kure.ekrana(p.boylam, p.enlem) : null;
            p.el.classList.toggle('gorunur', Boolean(n));
            if (n) p.el.style.transform = `translate(${n[0].toFixed(1)}px, ${n[1].toFixed(1)}px)`;
        }
        for (const p of pinler) {
            const gor = p.sahne === aktif && acilis >= 0.82;
            p.el.classList.toggle('gorunur', gor);
            if (!gor) continue;
            const n = aktif === 'giris' ? motor.dunya.ekrana(p.is.konum.lng, p.is.konum.lat) : motor.ekrana(p.arazi, p.is.konum.lng, p.is.konum.lat, g);
            if (n) p.el.style.transform = `translate(${n[0].toFixed(1)}px, ${n[1].toFixed(1)}px)`;
        }
    }

    /* ---------- Koordinat göstergesi ---------- */

    function gostergeYaz(aktif) {
        if (!gosterge) return;
        const acik = aktif === 'giris' && imlec && !darMi() && ince.matches && acilis >= 1;
        gosterge.classList.toggle('gorunur', Boolean(acik));
        if (!acik) return;
        const yer = motor.dunya.yerBul(imlec[0] * alan.width, imlec[1] * alan.height);
        gosterge.style.transform = `translate(${(imlec[0] * alan.width).toFixed(0)}px, ${(imlec[1] * alan.height).toFixed(0)}px)`;
        gosterge.classList.toggle('sol', imlec[0] > 0.8);
        if (!yer) { gosterge.classList.remove('gorunur'); return; }
        gosterge.children[0].textContent = `${sayi.format(yer.m)} m`;
        gosterge.children[1].textContent = `${derece(yer.enlem)}° K, ${derece(yer.boylam)}° D`;
    }

    /* ---------- Çizim döngüsü ---------- */

    let calisiyor = false;
    let gorunur = true;
    let olcum = [];
    // Hareket sürerken gerekirse düşük, durunca her zaman tam çözünürlük
    const tamOran = motor.oran;
    let hizliOran = tamOran;

    function kare(simdi) {
        calisiyor = false;
        if (!yerler.length) olc();
        const k = konum();
        const adA = adlar[k.a], adB = adlar[k.b];
        const yuva = adA === 'giris' ? yuvalar.giris : yuvalar.eser;
        if (kap.parentNode !== yuva) yuva.append(kap);
        alan = kap.getBoundingClientRect();
        gorunur = alan.height > 0 && alan.top < innerHeight && alan.bottom > 0;
        imlec = fare && gorunur ? [(fare[0] - alan.left) / alan.width, (fare[1] - alan.top) / alan.height] : null;
        const aktif = k.t < 0.5 ? adA : adB;
        if (aktif !== sonAktif) {
            sonAktif = aktif;
            document.dispatchEvent(new CustomEvent('sahne', { detail: aktif }));
            // Komşu araziler önceden indirilir.
            [k.a, k.b, k.b + 1].forEach((i) => yerler[i] && adlar[i] && yukle(tanim(adlar[i]).arazi).then(istek, () => {}));
        }
        if (!gorunur) return;

        gunesHedefi(aktif);
        const sa = tanim(adA).arazi, sb = tanim(adB).arazi;
        const fark = Math.min(100, simdi - (sonCizim || simdi));
        sonCizim = simdi;
        const hazir = hazirMi(sa) && hazirMi(sb);
        let devam = false;
        if (hazir) {
            if (adA !== 'giris') acilis = 1;
            if (acilis < 1) {
                if (!acilisBas) acilisBas = simdi;
                acilis = Math.min(1, (simdi - acilisBas) / ACILIS);
                devam = true;
            }
            const giriste = adA === 'giris' && adB === 'giris';
            devam = (giriste ? geceIlerle(fark) : gunesIlerle()) || devam;
            motor.oran = devam ? hizliOran : tamOran;
            // Ay ile arazi birbirine dönüşmez: biri sönerken öteki belirir.
            const ayA = sa === 'ay', ayB = sb === 'ay', ayVar = ayA || ayB;
            const sol = ayVar && adA !== adB ? kis(Math.abs(2 * k.t - 1) * 1.25) : 1;
            tuval.style.opacity = sol === 1 ? '' : sol.toFixed(3);
            let g = null;
            if (giriste) {
                dunyaCiz();
                if (!ilkCizim) { ilkCizim = true; document.documentElement.classList.add('kure-hazir'); }
            } else if (ayVar && (ayA && ayB || ayB === k.t >= 0.5)) {
                ayCiz(adA === adB ? 1 : yumusat(ayB ? 2 * k.t - 1 : 1 - 2 * k.t));
            } else if (ayVar) {
                const ad = ayA ? adB : adA;
                g = gorunum(ad, ad, 0);
                motor.ciz({ a: tanim(ad).arazi, b: tanim(ad).arazi, t: 0, g });
            } else {
                g = gorunum(adA, adB, k.t);
                motor.ciz({ a: sa, b: sb, t: k.t, g });
            }
            const net = k.t < 0.06 ? adA : k.t > 0.94 ? adB : '';
            pinleriYerlestir(net, g);
            const olcek = net && net !== 'giris' ? tanim(net).olcek || '' : '';
            olcekYazi.classList.toggle('gorunur', Boolean(olcek));
            if (olcek) olcekYazi.textContent = olcek;
            gostergeYaz(net);
            sonDurum = { ad: aktif, g };
            // Cihaz yetişemiyorsa çözünürlük düşürülür.
            if (devam) {
                olcum.push(simdi);
                if (olcum.length > 24) {
                    const sure = (olcum[olcum.length - 1] - olcum[0]) / (olcum.length - 1);
                    olcum = [];
                    if (sure > (motor.dar ? 26 : 34) && sure < 400 && hizliOran > 0.9) hizliOran = Math.max(0.9, hizliOran * 0.8);
                }
            } else olcum = [];
        } else {
            Promise.all([yukle(sa), yukle(sb)]).then(istek, () => {});
        }
        if (devam) istek();
    }

    function istek() {
        if (calisiyor) return;
        calisiyor = true;
        requestAnimationFrame(kare);
    }

    addEventListener('scroll', istek, { passive: true });
    addEventListener('resize', () => { olc(); istek(); });
    addEventListener('load', () => { olc(); istek(); });
    new ResizeObserver(() => { olc(); istek(); }).observe(document.body);
    if (ince.matches) {
        addEventListener('pointermove', (o) => {
            fare = [o.clientX, o.clientY];
            istek();
        }, { passive: true });
        document.documentElement.addEventListener('pointerleave', () => { fare = null; istek(); });
    }
    temaDegisince(() => {
        // Giriş ekranda değilse geçiş beklemez, sahne doğrudan yeni temayla açılır.
        if (!gorunur || sonAktif !== 'giris' || !motor.dunya) {
            gece = geceHam = koyuMu() ? 1 : 0;
            giris.style.backgroundColor = girisBaslik.style.color = '';
        } else if (!azHareket.matches) {
            giris.style.backgroundColor = karis(RENK.gok, gece);
            girisBaslik.style.color = karis(RENK.yazi, gece);
        }
        istek();
    });
    dar.addEventListener('change', () => { olc(); istek(); });

    const ilk = yukle('dunya').then(() => { olc(); istek(); });
    olc();
    istek();
    return { ilk, yenile: () => { olc(); istek(); }, durum: () => sonDurum, motor };
}
