// İş listesi: haritadan bağımsız çalışır, harita yüklenmese de içerik görünür.

import { ogeOlustur, baglantiOzellikleri, yerTutucu } from './yardimci.js?v=20261207-20';
import { etiketBul } from './veri.js?v=20261207-20';

function kartOlustur(is, etiket, haritadaGoster) {
    const gorsel = ogeOlustur(
        'div',
        { sinif: 'is-gorsel' },
        is.gorsel
            ? ogeOlustur('img', { src: is.gorsel, alt: '', width: 800, height: 500, loading: 'lazy', decoding: 'async' })
            : yerTutucu()
    );

    const baslik = is.link
        ? ogeOlustur('a', { ...baglantiOzellikleri(is), 'data-is': is.id, metin: is.baslik })
        : ogeOlustur('span', { metin: is.baslik });

    const ust = ogeOlustur('div', { sinif: 'is-ust' }, [
        ogeOlustur('span', { sinif: 'nokta', 'aria-hidden': 'true' }),
        ogeOlustur('span', { metin: etiket.ad }),
        is.konum && is.konum.etiket ? ogeOlustur('span', { metin: `· ${is.konum.etiket}` }) : null,
    ]);

    const govde = ogeOlustur('div', { sinif: 'is-govde' }, [
        ust,
        ogeOlustur('h3', {}, baslik),
        is.ozet ? ogeOlustur('p', { metin: is.ozet }) : null,
        is.etiketler.length
            ? ogeOlustur('ul', { sinif: 'is-etiketler', 'aria-label': 'Etiketler' }, is.etiketler.map((e) => ogeOlustur('li', { metin: e })))
            : null,
    ]);

    // Yalnızca haritada yeri olan kayıtlarda görünür.
    if (is.konum && is.katman && haritadaGoster) {
        const dugme = ogeOlustur('button', { type: 'button', sinif: 'haritada-goster', metin: 'Haritada göster' });
        dugme.addEventListener('click', () => haritadaGoster(is.id));
        govde.append(dugme);
    }

    return ogeOlustur('li', { sinif: 'is', 'data-katman': etiket.id, stil: `--k-renk:${etiket.renk}` }, [gorsel, govde]);
}

// sinir: varsayılan olarak gösterilen kart sayısı; fazlası "Daha fazla göster" ile açılır.
export function listeKur(kap, sayac, katmanlar, isler, haritadaGoster, { sinir = 0, devamDugmesi = null } = {}) {
    const kartlar = isler.map((is) => ({ is, oge: kartOlustur(is, etiketBul(katmanlar, is), haritadaGoster) }));
    const bos = ogeOlustur('li', { sinif: 'bos-mesaj gizli', metin: 'Seçili katmanlarda gösterilecek çalışma yok.' });
    kap.replaceChildren(...kartlar.map((k) => k.oge), bos);

    let acik = null;
    let genis = false;

    function ciz() {
        const uyan = kartlar.filter(({ is }) => !acik || !is.katman || acik.has(is.katman));
        const gosterilen = new Set(sinir && !genis ? uyan.slice(0, sinir) : uyan);
        for (const kart of kartlar) kart.oge.classList.toggle('gizli', !gosterilen.has(kart));
        bos.classList.toggle('gizli', uyan.length > 0);
        if (sayac) sayac.textContent = `${uyan.length} kayıt`;
        if (devamDugmesi) {
            const fazla = sinir ? uyan.length - sinir : 0;
            devamDugmesi.classList.toggle('gizli', fazla <= 0);
            if (fazla > 0) devamDugmesi.textContent = genis ? 'Daha az göster' : `Daha fazla göster (${fazla})`;
            devamDugmesi.setAttribute('aria-expanded', String(genis));
        }
    }

    if (devamDugmesi) {
        devamDugmesi.addEventListener('click', () => {
            genis = !genis;
            ciz();
            if (!genis) kap.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    }

    return {
        filtrele(yeni) {
            acik = yeni;
            ciz();
        },
    };
}
