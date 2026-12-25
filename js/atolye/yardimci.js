// Küçük DOM yardımcıları. Veriden gelen metinler her zaman textContent ile yazılır.

export function ogeOlustur(etiket, ozellikler = {}, cocuklar = []) {
    const oge = document.createElement(etiket);
    for (const [ad, deger] of Object.entries(ozellikler)) {
        if (deger === null || deger === undefined || deger === false) continue;
        if (ad === 'sinif') oge.className = deger;
        else if (ad === 'metin') oge.textContent = deger;
        else if (ad === 'stil') oge.style.cssText = deger;
        else oge.setAttribute(ad, deger === true ? '' : deger);
    }
    for (const cocuk of [].concat(cocuklar)) {
        if (cocuk) oge.append(cocuk);
    }
    return oge;
}

export function katmanBul(katmanlar, id) {
    return katmanlar.find((k) => k.id === id) || { id, ad: id, renk: '#4895DF' };
}

export function baglantiOzellikleri(is) {
    if (!is.link) return {};
    return is.disLink
        ? { href: is.link, target: '_blank', rel: 'noopener noreferrer' }
        : { href: is.link };
}

export function yerTutucu() {
    return ogeOlustur('div', { sinif: 'yer-tutucu izgara' }, [
        ogeOlustur('img', { src: '/assets/logo.webp', alt: '', width: 64, height: 64, loading: 'lazy' }),
    ]);
}
