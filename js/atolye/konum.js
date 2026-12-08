// Proje sayfalarındaki küçük konum haritası. Görünür alana girince yüklenir; yüklenemezse yer adı yeterlidir.

import { kaynakYukle, STILLER, YERELLESTIRME } from './harita.js?v=20261207-20';

export function konumHaritasiKur(kap, { koyu, temaDegisince }) {
    const lng = Number(kap.dataset.lng);
    const lat = Number(kap.dataset.lat);
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) return;

    const baslat = async () => {
        try {
            const maplibregl = await kaynakYukle();
            const harita = new maplibregl.Map({
                container: kap,
                style: koyu ? STILLER.koyu : STILLER.acik,
                center: [lng, lat],
                zoom: Number(kap.dataset.yakinlik) || 6,
                interactive: false,
                attributionControl: { compact: true },
                locale: YERELLESTIRME,
            });
            harita.on('styleimagemissing', (olay) => {
                if (!harita.hasImage(olay.id)) harita.addImage(olay.id, { width: 1, height: 1, data: new Uint8Array(4) });
            });
            const pin = document.createElement('img');
            pin.src = '/assets/logo.webp';
            pin.alt = '';
            pin.width = 40;
            pin.height = 40;
            pin.className = 'konum-pini';
            new maplibregl.Marker({ element: pin, anchor: 'bottom' }).setLngLat([lng, lat]).addTo(harita);
            harita.once('load', () => kap.classList.add('hazir'));
            temaDegisince((k) => harita.setStyle(k ? STILLER.koyu : STILLER.acik));
        } catch (hata) {
            console.warn('[GeoRehber] Konum haritası açılamadı.', hata);
        }
    };

    if (!('IntersectionObserver' in window)) {
        baslat();
        return;
    }
    const gozcu = new IntersectionObserver((girdiler) => {
        if (girdiler.some((g) => g.isIntersecting)) {
            gozcu.disconnect();
            baslat();
        }
    }, { rootMargin: '200px' });
    gozcu.observe(kap);
}
