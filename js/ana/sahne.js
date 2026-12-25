// Sahne yöneticisi: sayfa kaydıkça araziler arasında geçiş yapar, güneşi imlece göre taşır,
// pinleri ve koordinat göstergesini günceller. Tek çizim yüzeyi vardır; ekranda hangi bölüm varsa onun yuvasına
// taşınır ve bölümüyle birlikte kayar. Dar ekranda yalnızca giriş haritası çizilir.

import { Kabartma, kabartmaOku } from './motor.js?v=20261225-1';
import { SAHNELER, YEDEK } from './sahneler.js?v=20261225-1';

const SURUM = '20261225-1';
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const yumusat = (x) => { const t = kis(x); return t * t * (3 - 2 * t); };
const ara = (a, b, t) => a + (b - a) * t;
const araDizi = (a, b, t) => a.map((v, i) => ara(v, b[i], t));
const sayi = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });
const derece = (d) => Math.abs(d).toFixed(3).replace('.', ',');

export const DAR = '(max-width: 899px), (max-aspect-ratio: 85/100)';

// Gölgeli bloktan gölgesiz haritaya geçerken gölge, biçim değişmeden önce söner.
const golge = (a, b, t) => (a && b ? a + (b - a) * t : a * Math.max(0, 1 - 2.5 * t) + b * Math.max(0, 2.5 * t - 1.5));

export function sahneKur({ kap, yuvalar, tuval, ustKatman, gosterge, gunesBilgi, isler, koyuMu, temaDegisince }) {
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
            yuklenen.set(arazi, kabartmaOku(dosya(arazi)).then((v) => {
                motor.araziEkle(arazi, v);
            }).catch((hata) => {
                yuklenen.delete(arazi);
                throw hata;
            }));
        }
        return yuklenen.get(arazi);
    };

    /* ---------- Durum ---------- */

    let yerler = [];
    let gunes = { yon: 62, yuk: 14 };
    let hedef = { yon: 315, yuk: 40 };
    let imlec = null;
    let fare = null;
    let alan = null;
    let salinim = 0;
    let acilis = azHareket.matches ? 1 : 0;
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
            katA: x.kat, katB: y.kat, tabanA: x.taban, tabanB: y.taban, kesA: x.s.kes, kesB: y.s.kes,
            deniz: sal('deniz'), denizY: ara(-x.taban * x.kat, -y.taban * y.kat, t) * (x.s.deniz || y.s.deniz ? 1 : 0),
            dip: ara(x.s.kes ? -0.05 : -0.2, y.s.kes ? -0.05 : -0.2, t),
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
        if (s.alcakGunes) hedef.yuk = kis(hedef.yuk * 0.4, 7, 24);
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
        yer.textContent = (sahne === is.id && SAHNELER[sahne].pinAdi) || is.konum.etiket.split(',')[0];
        if (etiketli) { const b = document.createElement('b'); b.textContent = is.baslik; ad.append(b); }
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
        if (SAHNELER[is.id] && SAHNELER[is.id].arazi !== 'turkiye') pinEkle(is.id, SAHNELER[is.id].arazi, is, false);
    }

    function pinleriYerlestir(aktif, g) {
        for (const p of pinler) {
            const gor = p.sahne === aktif && acilis >= 0.82;
            p.el.classList.toggle('gorunur', gor);
            if (!gor) continue;
            const n = motor.ekrana(p.arazi, p.is.konum.lng, p.is.konum.lat, g);
            if (n) p.el.style.transform = `translate(${n[0].toFixed(1)}px, ${n[1].toFixed(1)}px)`;
        }
    }

    /* ---------- Koordinat göstergesi ---------- */

    function gostergeYaz(aktif, g) {
        if (!gosterge) return;
        const acik = aktif === 'giris' && imlec && !darMi() && ince.matches && acilis >= 1;
        gosterge.classList.toggle('gorunur', Boolean(acik));
        if (!acik) return;
        const yer = motor.yerBul('turkiye', imlec[0] * alan.width, imlec[1] * alan.height, g);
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
        const hazir = motor.araziler.has(sa) && motor.araziler.has(sb);
        let devam = false;
        if (hazir) {
            if (adA !== 'giris') acilis = 1;
            if (acilis < 1) {
                if (!acilisBas) acilisBas = simdi;
                acilis = Math.min(1, (simdi - acilisBas) / 2600);
                devam = true;
            }
            devam = gunesIlerle() || devam;
            const g = gorunum(adA, adB, k.t);
            motor.ciz({ a: sa, b: sb, t: k.t, g });
            const net = k.t < 0.06 ? adA : k.t > 0.94 ? adB : '';
            pinleriYerlestir(net, g);
            const olcek = net && net !== 'giris' ? tanim(net).olcek || '' : '';
            olcekYazi.classList.toggle('gorunur', Boolean(olcek));
            if (olcek) olcekYazi.textContent = olcek;
            gostergeYaz(net, g);
            if (gunesBilgi && net === 'giris') gunesBilgi.textContent = `Güneş ${Math.round(gunes.yon)}° yönünde, ${Math.round(gunes.yuk)}° yüksekte. Yükseklikler ${String(tanim('giris').abart)} kat abartılı.`;
            sonDurum = { ad: aktif, g };
            // Cihaz yetişemiyorsa çözünürlük düşürülür.
            if (devam) {
                olcum.push(simdi);
                if (olcum.length > 24) {
                    const sure = (olcum[olcum.length - 1] - olcum[0]) / (olcum.length - 1);
                    olcum = [];
                    if (sure > 34 && sure < 400 && motor.oran > 0.8) motor.oran = Math.max(0.8, motor.oran * 0.8);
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
    temaDegisince(istek);
    dar.addEventListener('change', () => { olc(); istek(); });

    const ilk = yukle('turkiye').then(() => { olc(); istek(); });
    olc();
    istek();
    return { ilk, yenile: () => { olc(); istek(); }, durum: () => sonDurum, motor };
}
