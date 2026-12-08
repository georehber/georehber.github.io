// Katman paneli: hangi katmanların açık olduğunu tutar ve değişiklikleri bildirir.
// "Yakında" durumundaki katman panelde görünür ama kapalıdır ve değiştirilemez.

import { ogeOlustur } from './yardimci.js?v=20261207-20';

export function katmanPaneliKur(kap, katmanlar, haritaIsleri, degisince, { yakinda = new Set() } = {}) {
    const acik = new Set(katmanlar.filter((k) => !yakinda.has(k.id)).map((k) => k.id));
    const kutular = new Map();

    const liste = ogeOlustur('ul', { sinif: 'katman-listesi' });
    for (const katman of katmanlar) {
        const pasif = yakinda.has(katman.id);
        const sayi = haritaIsleri.filter((i) => i.katman === katman.id).length;
        const kutu = ogeOlustur('input', { type: 'checkbox', 'data-katman': katman.id, disabled: pasif });
        kutu.checked = !pasif;
        kutu.setAttribute('role', 'switch');
        if (!pasif) kutular.set(katman.id, kutu);

        const anahtar = ogeOlustur('span', { sinif: 'anahtar', 'aria-hidden': 'true' }, ogeOlustur('span', { sinif: 'anahtar-dugme' }));
        const ek = pasif
            ? ogeOlustur('span', { sinif: 'yakinda-etiket', metin: 'Yakında' })
            : ogeOlustur('span', { sinif: 'sayi', metin: String(sayi), 'aria-label': `${sayi} kayıt` });
        const etiket = ogeOlustur('label', { sinif: pasif ? 'katman pasif' : 'katman', stil: `--k-renk:${katman.renk}` }, [
            kutu,
            anahtar,
            ogeOlustur('span', { sinif: 'katman-ad', metin: katman.ad }),
            ek,
        ]);
        liste.append(ogeOlustur('li', {}, etiket));

        kutu.addEventListener('change', () => {
            if (kutu.checked) acik.add(katman.id);
            else acik.delete(katman.id);
            degisince(new Set(acik), { katman: katman.id, acik: kutu.checked });
        });
    }
    kap.replaceChildren(liste);

    return {
        acikKatmanlar: () => new Set(acik),
        // Yalnızca verilen katmanları açar, diğerlerini kapatır. Pasif katmanlar etkilenmez.
        sadece(idler) {
            const hedef = new Set(idler);
            acik.clear();
            for (const [id, kutu] of kutular) {
                kutu.checked = hedef.has(id);
                if (kutu.checked) acik.add(id);
            }
            degisince(new Set(acik), { sadece: [...hedef] });
        },
    };
}
