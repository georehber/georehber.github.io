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
    });
}
