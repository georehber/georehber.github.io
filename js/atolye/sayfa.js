// Alt sayfaların giriş noktası: ortak parçalar, varsa konum haritası ve iş listesi.

import { ortakKur, temaKoyuMu, temaDegisince } from './ortak.js?v=20261207-20';

ortakKur();

const konum = document.querySelector('[data-konum-haritasi]');
if (konum) {
    import('./konum.js?v=20261207-20').then((m) => m.konumHaritasiKur(konum, { koyu: temaKoyuMu(), temaDegisince }));
}

// Tüm çalışmalar sayfası: liste sayfada hazır gelir, isler.json'daki güncel hâliyle yenilenir.
// Topluluk kayıtları ve henüz yayında olmayanlar bu listede yer almaz.
const liste = document.querySelector('[data-tum-isler]');
if (liste) {
    Promise.all([import('./veri.js?v=20261207-20'), import('./liste.js?v=20261207-20')]).then(async ([veri, listeModulu]) => {
        const { katmanlar, isler, hata } = await veri.isleriYukle();
        const gorunen = isler.filter((is) => is.bolum !== 'topluluk' && !is.yakinda);
        if (hata || !gorunen.length) return;
        const sayac = document.querySelector('[data-is-sayisi]');
        listeModulu.listeKur(liste, sayac, katmanlar, gorunen, null).filtrele(null);
        suzgecKur(sayac);
    });
}

// Tür düğmeleri: seçim adres satırında kalır, bağlantıyla paylaşılabilir (?tur=analiz).
function suzgecKur(sayac) {
    const dugmeler = [...document.querySelectorAll('.suzgec [data-tur]')];
    const sec = (tur) => {
        const kartlar = [...liste.querySelectorAll('.is')];
        for (const kart of kartlar) kart.classList.toggle('gizli', Boolean(tur) && kart.dataset.katman !== tur);
        for (const d of dugmeler) d.setAttribute('aria-pressed', String(d.dataset.tur === tur));
        if (sayac) sayac.textContent = `${kartlar.filter((k) => !k.classList.contains('gizli')).length} kayıt`;
    };
    for (const d of dugmeler) {
        d.addEventListener('click', () => {
            sec(d.dataset.tur);
            history.replaceState(null, '', d.dataset.tur ? `?tur=${d.dataset.tur}` : location.pathname);
        });
    }
    const istenen = new URLSearchParams(location.search).get('tur');
    if (dugmeler.some((d) => d.dataset.tur === istenen)) sec(istenen);
}

// Analiz sayfalarının başındaki döndürülebilen arazi modeli
const blok = document.querySelector('[data-blok]');
if (blok) import('../ana/blok.js?v=20261225-1').then((m) => m.blokKur(blok));
