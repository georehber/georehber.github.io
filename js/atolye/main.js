// Ana sayfa giriş noktası. Veriyi okur; Hemen kullan, Çalışmalar, Öğren, Topluluk bölümlerini ve haritayı kurar.

import { isleriYukle, notlariYukle, etkinlikleriYukle } from './veri.js?v=20261207-20';
import { katmanPaneliKur } from './katmanlar.js?v=20261207-20';
import { listeKur } from './liste.js?v=20261207-20';
import { notlariKur } from './notlar.js?v=20261207-20';
import { vitrinKur } from './vitrin.js?v=20261207-20';
import { toplulukKur } from './topluluk.js?v=20261207-20';
import { olayGonder, ortakKur, temaKoyuMu, temaDegisince, toplulukDurumu } from './ortak.js?v=20261207-20';

const $ = (secici) => document.querySelector(secici);

// Harita kodu ve MapLibre, veri okunurken paralel olarak indirilmeye başlar.
const haritaModulu = import('./harita.js?v=20261207-20');
haritaModulu.then((m) => m.kaynakYukle()).catch(() => {});

/* ---------- Harita ---------- */

function yukleyiciBitir() {
    $('#harita-yukleniyor')?.classList.add('bitti');
}

function haritaMesaji(goster) {
    if (goster) yukleyiciBitir();
    $('#harita-mesaj')?.classList.toggle('gizli', !goster);
    $('#durum')?.classList.toggle('gizli', goster);
    document.body.classList.toggle('harita-yok', goster);
}

function haritaHatasi(hata) {
    console.error(`[GeoRehber] Harita açılamadı, liste görünümü kullanılıyor. ${hata && hata.message ? hata.message : ''}`);
    haritaMesaji(true);
}

/* ---------- Çalışmalar filtresi (katman paneliyle aynı durumu gösterir) ---------- */

function filtreCipleriKur(kap, panel, calismaKatmanlari) {
    const cipler = [...kap.querySelectorAll('[data-filtre]')];
    cipler.forEach((cip) =>
        cip.addEventListener('click', () => {
            const deger = cip.dataset.filtre;
            const acik = panel.acikKatmanlar();
            // Diğer katmanların (ör. topluluk) durumu korunur.
            const digerleri = [...acik].filter((id) => !calismaKatmanlari.includes(id));
            panel.sadece([...digerleri, ...(deger === 'hepsi' ? calismaKatmanlari : [deger])]);
        })
    );
    return (acik) => {
        const secili = calismaKatmanlari.filter((id) => acik.has(id));
        const etkin = secili.length === calismaKatmanlari.length ? 'hepsi' : secili.length === 1 ? secili[0] : null;
        cipler.forEach((cip) => cip.setAttribute('aria-pressed', String(cip.dataset.filtre === etkin)));
    };
}

/* ---------- Geodata arama kutusu ---------- */

function aramaKur() {
    const form = $('#geodata-ara');
    if (!form) return;
    form.addEventListener('submit', (olay) => {
        const girdi = form.querySelector('input');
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
    ortakKur();
    aramaKur();

    // Eski "?katman=egitim#isler" bağlantıları Öğren bölümüne yönlendirilir.
    const istenen = new URLSearchParams(location.search).get('katman');
    if (istenen === 'egitim') history.replaceState(null, '', `${location.pathname}#ogren`);

    const [{ katmanlar, isler, hata }, notlar, etkinlikler, topluluk] = await Promise.all([
        isleriYukle(),
        notlariYukle(),
        etkinlikleriYukle(),
        toplulukDurumu(),
    ]);

    if (hata) $('#liste-hatasi')?.classList.remove('gizli');

    const bolumIsleri = (bolum) => isler.filter((is) => is.bolum === bolum);
    const calismalar = bolumIsleri('calisma');
    // Haritada yalnızca konumu olan çalışmalar ve (açıksa) topluluk kayıtları yer alır.
    const haritaIsleri = isler.filter(
        (is) => is.konum && is.katman && (is.bolum === 'calisma' || (is.bolum === 'topluluk' && topluluk.haritaAktif))
    );
    const yakinda = new Set(topluluk.haritaAktif ? [] : ['topluluk']);
    const calismaKatmanlari = katmanlar.filter((k) => calismalar.some((is) => is.katman === k.id)).map((k) => k.id);

    vitrinKur($('#kullan'), $('#kullan-listesi'), bolumIsleri('kullan'));
    vitrinKur($('#ogren'), $('#ogren-listesi'), bolumIsleri('ogren'));

    let harita = null;
    let bekleyenGoster = null;
    const haritadaGoster = (id) => {
        if (harita) harita.goster(id);
        else bekleyenGoster = id;
    };

    const liste = listeKur($('#is-listesi'), null, katmanlar, calismalar, haritadaGoster, {
        sinir: 4,
        devamDugmesi: $('#calismalar-devam'),
    });

    let cipGuncelle = () => {};
    const panel = katmanPaneliKur(
        $('#katman-kutulari'),
        katmanlar,
        haritaIsleri,
        (acik, degisiklik) => {
            liste.filtrele(acik);
            cipGuncelle(acik);
            if (harita) harita.filtrele(acik);
            olayGonder('katman_degistir', { ...degisiklik, sadece: degisiklik.sadece ? degisiklik.sadece.join(',') : undefined });
        },
        { yakinda }
    );
    cipGuncelle = filtreCipleriKur($('#calismalar-filtre'), panel, calismaKatmanlari);
    liste.filtrele(panel.acikKatmanlar());
    cipGuncelle(panel.acikKatmanlar());

    if (istenen && katmanlar.some((k) => k.id === istenen) && !yakinda.has(istenen)) panel.sadece([istenen]);

    notlariKur($('#notlar'), $('#not-listesi'), $('#notlar-devam'), notlar);
    toplulukKur($('#topluluk'), topluluk, etkinlikler, {
        haritadaGor: () => {
            panel.sadece([...panel.acikKatmanlar(), 'topluluk']);
            $('#harita')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        },
    });

    haritaModulu
        .then((m) =>
            m.haritaBaslat({
                kap: $('#harita'),
                durum: $('#durum'),
                katmanlar,
                isler: haritaIsleri,
                acikKatmanlar: panel.acikKatmanlar(),
                koyu: temaKoyuMu(),
                yavas: () => {
                    console.warn('[GeoRehber] Harita geç yükleniyor; liste görünümü kullanılabilir.');
                    haritaMesaji(true);
                },
            })
        )
        .then((h) => {
            harita = h;
            haritaMesaji(false);
            yukleyiciBitir();
            // Harita yüklenirken katman değiştiyse son durum uygulanır.
            harita.filtrele(panel.acikKatmanlar());
            temaDegisince((koyu) => harita.temaDegistir(koyu));
            if (bekleyenGoster) harita.goster(bekleyenGoster);
        })
        .catch(haritaHatasi);
}

baslat();
