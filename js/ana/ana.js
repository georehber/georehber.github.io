// Ana sayfa giriş noktası: çalışmaları veri dosyasından kurar, arazi sahnesini ve çalışma şeridini yönetir.

import { isleriYukle, etkinlikleriYukle } from '../atolye/veri.js?v=20261207-20';
import { ogeOlustur, baglantiOzellikleri } from '../atolye/yardimci.js?v=20261207-20';
import { toplulukKur } from '../atolye/topluluk.js?v=20261207-20';
import { olayGonder, ortakKur, temaKoyuMu, temaDegisince, toplulukDurumu } from '../atolye/ortak.js?v=20261207-20';
import { SAHNELER, YEDEK, KUNYE } from './sahneler.js?v=20261231-7';

const $ = (s) => document.querySelector(s);
const kok = document.documentElement;

/* ---------- Çalışmalar ---------- */

const TURLER = { analiz: 'Analiz', 'web-harita': 'Web haritası' };

function eylemMetni(is) {
    if (/storymaps/.test(is.link)) return 'Hikâyeyi aç';
    return /\.html$/.test(is.link) ? 'Analizi incele' : 'Uygulamayı aç';
}

function eserOlustur(is) {
    const s = SAHNELER[is.id] || YEDEK;
    const k = KUNYE[is.id];
    const bag = baglantiOzellikleri(is);
    const yer = is.konum ? is.konum.etiket : s.yerAdi || 'Türkiye';
    // Dar ekranda ve üç boyutlu çizim açılmadığında arazinin hazır görseli kullanılır.
    const arazi = ogeOlustur('img', { sinif: 'eser-arazi', src: `/assets/kabartma/gorsel/${SAHNELER[is.id] ? is.id : 'yedek'}.webp?v=20261231-7`, alt: '', width: 1100, height: s.genis ? 500 : 800, loading: 'lazy', decoding: 'async' });
    const metin = ogeOlustur('div', { sinif: 'eser-metin' }, [
        ogeOlustur('p', { sinif: 'eser-yer' }, [ogeOlustur('span', { metin: yer }), TURLER[is.katman] ? ogeOlustur('span', { metin: TURLER[is.katman] }) : null]),
        ogeOlustur('h3', { id: `b-${is.id}` }, ogeOlustur('a', { ...bag, 'data-is': is.id, metin: is.baslik })),
        ogeOlustur('p', { sinif: 'eser-ozet', metin: is.ozet }),
        k ? ogeOlustur('p', { sinif: 'eser-bilgi' }, [ogeOlustur('strong', { metin: k.buyuk }), ogeOlustur('span', { metin: k.kucuk })]) : null,
        ogeOlustur('div', { sinif: 'eser-eylem' }, [
            ogeOlustur('a', { ...bag, sinif: 'tus dolu', 'data-is': is.id, metin: eylemMetni(is) }),
            is.gorsel ? ogeOlustur('a', { ...bag, sinif: 'eser-gorsel', tabindex: '-1', 'aria-hidden': 'true' }, ogeOlustur('img', { src: is.gorsel, alt: '', width: 800, height: 500, loading: 'lazy', decoding: 'async' })) : null,
        ]),
    ]);
    const oge = ogeOlustur('article', { id: `is-${is.id}`, sinif: 'eser', 'data-sahne': is.id, 'aria-labelledby': `b-${is.id}` }, [arazi, metin]);
    oge.style.setProperty('--e-acik', s.vurgu);
    oge.style.setProperty('--e-koyu', s.vurguKoyu);
    return oge;
}

// Çalışmalar arasında gezinme şeridi: hangi çalışmada olunduğunu gösterir, dokununca o çalışmaya götürür.
function seritKur(isler) {
    const serit = $('#eser-serit');
    const bag = new Map(isler.map((is) => [is.id, ogeOlustur('a', { href: `#is-${is.id}`, metin: KUNYE[is.id]?.kisa || is.baslik })]));
    serit.replaceChildren(...[...bag.values()].map((a) => ogeOlustur('li', {}, a)));
    $('#eserler').append(...isler.map(eserOlustur));
    const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
    const gozcu = new IntersectionObserver((kayitlar) => {
        for (const k of kayitlar) {
            const a = bag.get(k.target.dataset.sahne);
            if (!a) continue;
            if (!k.isIntersecting) { a.removeAttribute('aria-current'); continue; }
            a.setAttribute('aria-current', 'true');
            const yol = a.offsetLeft - (serit.clientWidth - a.offsetWidth) / 2;
            serit.scrollTo({ left: yol, behavior: azHareket.matches ? 'auto' : 'smooth' });
        }
    }, { rootMargin: '-50% 0px -49% 0px' });
    document.querySelectorAll('.eser').forEach((e) => gozcu.observe(e));
}

// Yayına alınan içerik veri dosyasında "yayinda" yapıldığında bağlantısı kendiliğinden açılır.
function durumKur(isler) {
    document.querySelectorAll('[data-is-kap]').forEach((kap) => {
        const is = isler.find((x) => x.id === kap.dataset.isKap);
        const durum = kap.querySelector('[data-durum]');
        if (!is || !durum || is.yakinda) return;
        durum.replaceWith(ogeOlustur('a', { ...baglantiOzellikleri(is), sinif: 'tus dolu', 'data-is': is.id, metin: is.eylem || 'Aç' }));
    });
}

/* ---------- Geodata arama kutusu ---------- */

function aramaKur() {
    $('#geodata-ara').addEventListener('submit', (olay) => {
        const girdi = olay.currentTarget.querySelector('input');
        if (!girdi.value.trim()) {
            olay.preventDefault();
            girdi.focus();
            return;
        }
        olayGonder('geodata_ara', { event_category: 'engagement' });
    });
}

/* ---------- Başlat ---------- */

async function baslat() {
    // Çizim dosyaları çalışma listesiyle aynı anda inmeye başlar.
    const sahneSozu = import('./sahne.js?v=20261231-7');
    sahneSozu.catch(() => {});
    const istenen = new URLSearchParams(location.search).get('katman');
    if (istenen === 'egitim') history.replaceState(null, '', `${location.pathname}#ogren`);
    aramaKur();
    ortakKur();

    const [{ isler, hata }, etkinlikler, topluluk] = await Promise.all([isleriYukle(), etkinlikleriYukle(), toplulukDurumu()]);
    if (hata) $('#liste-hatasi').classList.remove('gizli');
    const calismalar = isler.filter((is) => is.bolum === 'calisma' && !is.yakinda).sort((a, b) => a.sira - b.sira);
    seritKur(calismalar);
    durumKur(isler);
    toplulukKur($('#topluluk'), topluluk, etkinlikler, { haritadaGor: () => {} });

    try {
        const { sahneKur } = await sahneSozu;
        const s = sahneKur({
            kap: $('#sahne'), yuvalar: { giris: $('#giris-yuva'), eser: $('#eser-yuva') }, tuval: $('#sahne-tuval'), ustKatman: $('#sahne-ust'),
            gosterge: $('#gosterge'), isler: calismalar, koyuMu: temaKoyuMu, temaDegisince,
        });
        window.sahne = s;
        await s.ilk;
    } catch (e) {
        console.warn(`[GeoRehber] Arazi sahnesi açılamadı, hazır görseller kullanılıyor. ${e.message}`);
        kok.classList.add('sahne-yok');
    }
    kok.classList.add('hazir');

    // Çalışmalar sonradan eklendiği için adresteki bölüme yeniden gidilir.
    if (location.hash && location.hash !== '#iletisim') document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' });
}

baslat();
