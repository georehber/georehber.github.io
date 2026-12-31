// "Hemen kullan" ve "Öğren" kartları: her kartta tek bir eylem düğmesi.
// "Yakında" durumundaki kart pasif görünür, düğmesi tıklanmaz.

import { ogeOlustur, baglantiOzellikleri, yerTutucu } from './yardimci.js?v=20261207-20';

function kartOlustur(is) {
    const gorsel = ogeOlustur('div', { sinif: 'vitrin-gorsel' }, [
        is.gorsel
            ? ogeOlustur('img', { src: is.gorsel, alt: '', width: 800, height: 500, loading: 'lazy', decoding: 'async' })
            : yerTutucu(),
        is.yakinda ? ogeOlustur('span', { sinif: 'yakinda-etiket', metin: 'Yakında' }) : null,
    ]);

    const eylemMetni = is.eylem || 'Aç';
    const dugme = is.yakinda
        ? ogeOlustur('span', { sinif: 'dugme ana pasif', 'aria-disabled': 'true', metin: 'Yakında' })
        : ogeOlustur('a', { ...baglantiOzellikleri(is), sinif: 'dugme ana', 'data-is': is.id, metin: eylemMetni });

    const govde = ogeOlustur('div', { sinif: 'vitrin-govde' }, [
        ogeOlustur('h3', { metin: is.baslik }),
        ogeOlustur('p', { metin: is.kartOzet || is.ozet }),
        is.not ? ogeOlustur('p', { sinif: 'vitrin-not', metin: is.not }) : null,
        dugme,
    ]);

    return ogeOlustur('li', { sinif: is.yakinda ? 'vitrin-kart pasif' : 'vitrin-kart' }, [gorsel, govde]);
}

export function vitrinKur(bolum, liste, isler) {
    if (!bolum || !liste) return;
    if (!isler.length) {
        bolum.classList.add('gizli');
        return;
    }
    // Kartlar veri dosyasındaki sırayla gösterilir.
    liste.replaceChildren(...[...isler].sort((a, b) => a.sira - b.sira).map(kartOlustur));
    bolum.classList.remove('gizli');
}
