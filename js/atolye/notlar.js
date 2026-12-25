// Atölye notları: tarihli kısa akış. İlk birkaç not görünür, devamı açılabilir.

import { ogeOlustur } from './yardimci.js?v=20261207-20';

const GORUNEN = 5;
const tarihBicimi = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

function notOgesi(not) {
    const [y, a, g] = not.tarih.split('-').map(Number);
    const zaman = ogeOlustur('time', { datetime: not.tarih, metin: tarihBicimi.format(new Date(y, a - 1, g)) });
    const metin = ogeOlustur('div', { sinif: 'metin' });
    if (not.link) {
        const disari = /^https?:\/\//.test(not.link);
        metin.append(
            ogeOlustur('a', disari
                ? { href: not.link, target: '_blank', rel: 'noopener noreferrer', metin: not.metin }
                : { href: not.link, metin: not.metin })
        );
    } else {
        metin.textContent = not.metin;
    }
    return ogeOlustur('li', {}, [zaman, metin]);
}

export function notlariKur(bolum, liste, devamDugmesi, notlar) {
    if (!notlar.length) {
        bolum.classList.add('gizli');
        document.querySelectorAll('[data-notlar-baglanti]').forEach((a) => a.classList.add('gizli'));
        return;
    }
    bolum.classList.remove('gizli');
    document.querySelectorAll('[data-notlar-baglanti]').forEach((a) => a.classList.remove('gizli'));

    const ogeler = notlar.map(notOgesi);
    ogeler.forEach((oge, i) => oge.classList.toggle('gizli', i >= GORUNEN));
    liste.replaceChildren(...ogeler);

    if (notlar.length > GORUNEN) {
        devamDugmesi.classList.remove('gizli');
        devamDugmesi.textContent = 'Tüm notlar';
        devamDugmesi.addEventListener('click', () => {
            ogeler.forEach((oge) => oge.classList.remove('gizli'));
            devamDugmesi.classList.add('gizli');
        }, { once: true });
    }
}
