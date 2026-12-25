// Topluluk bölümü: Telegram çağrısı, sıradaki ve geçmiş yayınlar, topluluk haritası kartı.
// Her şey data/topluluk.json ve data/etkinlikler.json dosyalarından okunur; veri yoksa ilgili parça gizlenir.

import { ogeOlustur } from './yardimci.js?v=20261207-20';

const GECMIS_GORUNEN = 3;
const TARIH = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long', timeZone: 'Europe/Istanbul' });
const SAAT = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' });
const KISA_TARIH = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' });

function telegramDugmesi(durum, metin, sinif = 'dugme ana') {
    if (!durum.aktif) {
        return ogeOlustur('span', { sinif: `${sinif} pasif`, 'aria-disabled': 'true' }, [
            document.createTextNode(metin),
            ogeOlustur('span', { sinif: 'yakinda-etiket', metin: 'Yakında' }),
        ]);
    }
    return ogeOlustur('a', { sinif, href: durum.telegram, target: '_blank', rel: 'noopener noreferrer', metin });
}

function siradakiKur(kap, etkinlikler, durum) {
    const simdi = Date.now();
    const siradaki = etkinlikler.find((e) => e.zaman.getTime() > simdi);
    if (!siradaki) {
        kap.classList.add('gizli');
        return;
    }
    kap.replaceChildren(
        ogeOlustur('span', { sinif: 'ust-etiket', metin: 'Sıradaki yayın' }),
        ogeOlustur('h3', { metin: siradaki.baslik }),
        ogeOlustur('p', { sinif: 'yayin-zaman' }, [
            ogeOlustur('time', { datetime: siradaki.zaman.toISOString(), metin: `${TARIH.format(siradaki.zaman)} · ${SAAT.format(siradaki.zaman)}` }),
            document.createTextNode(' (Türkiye saati)'),
        ]),
        siradaki.aciklama ? ogeOlustur('p', { metin: siradaki.aciklama }) : null,
        telegramDugmesi(durum, "Telegram'da izle", 'dugme ana kucuk')
    );
    kap.classList.remove('gizli');
}

function gecmisKur(kap, liste, devam, etkinlikler) {
    const simdi = Date.now();
    const gecmis = etkinlikler.filter((e) => e.zaman.getTime() <= simdi && e.kayit).reverse();
    if (!gecmis.length) {
        kap.classList.add('gizli');
        return;
    }
    const ogeler = gecmis.map((e) =>
        ogeOlustur('li', {}, [
            ogeOlustur('time', { datetime: e.zaman.toISOString(), metin: KISA_TARIH.format(e.zaman) }),
            ogeOlustur('a', { href: e.kayit, target: '_blank', rel: 'noopener noreferrer', metin: e.baslik }),
        ])
    );
    ogeler.forEach((oge, i) => oge.classList.toggle('gizli', i >= GECMIS_GORUNEN));
    liste.replaceChildren(...ogeler);
    devam.classList.toggle('gizli', gecmis.length <= GECMIS_GORUNEN);
    devam.addEventListener('click', () => {
        ogeler.forEach((oge) => oge.classList.remove('gizli'));
        devam.classList.add('gizli');
    }, { once: true });
    kap.classList.remove('gizli');
}

function haritaKartiKur(kap, durum, haritadaGor) {
    const eylem = kap.querySelector('[data-topluluk-harita-eylem]');
    const etiket = kap.querySelector('[data-topluluk-harita-yakinda]');
    if (!durum.haritaAktif) return;
    etiket?.remove();
    const gor = ogeOlustur('button', { type: 'button', sinif: 'dugme ana kucuk', metin: 'Haritada gör' });
    gor.addEventListener('click', haritadaGor);
    eylem.replaceChildren(gor, telegramDugmesi(durum, 'Çalışmanı gönder', 'dugme kucuk'));
    eylem.classList.remove('gizli');
}

export function toplulukKur(bolum, durum, etkinlikler, { haritadaGor }) {
    if (!bolum) return;
    const $ = (s) => bolum.querySelector(s);

    $('[data-topluluk-cagri]')?.replaceChildren(telegramDugmesi(durum, "Telegram'a katıl"));
    $('[data-topluluk-yakinda-notu]')?.classList.toggle('gizli', durum.aktif);
    bolum.classList.toggle('yakinda', !durum.aktif);

    siradakiKur($('#siradaki-yayin'), etkinlikler, durum);
    gecmisKur($('#gecmis-yayinlar'), $('#gecmis-listesi'), $('#gecmis-devam'), etkinlikler);
    haritaKartiKur($('#topluluk-haritasi'), durum, haritadaGor);
}
