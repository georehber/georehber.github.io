// Tek arazi bloğu: analiz sayfalarının başında durur, sürükleyince ya da ok tuşlarıyla döner, ışığı imleci izler.

import { Kabartma, kabartmaOku } from './motor.js?v=20261231-7';
import { SAHNELER, tekSahne } from './sahneler.js?v=20261231-7';

const SURUM = '20261231-7';

export async function blokKur(kap) {
    const s = SAHNELER[kap.dataset.blok];
    if (!s) return;
    const tuval = document.createElement('canvas');
    tuval.tabIndex = 0;
    tuval.setAttribute('role', 'img');
    tuval.setAttribute('aria-label', `Üç boyutlu arazi modeli: ${s.olcek} Sol ve sağ ok tuşlarıyla döner.`);
    const not = document.createElement('p');
    not.textContent = `Sürükleyerek döndür. ${s.olcek}`;
    kap.append(tuval, not);

    let motor;
    try {
        motor = new Kabartma(tuval, { dar: innerWidth < 760 });
        motor.araziEkle(s.arazi, await kabartmaOku(`/assets/kabartma/${s.arazi}.kbr?v=${SURUM}`));
    } catch (e) {
        console.warn(`[GeoRehber] Arazi modeli açılamadı. ${e.message}`);
        kap.remove();
        return;
    }

    const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let yon = s.kamera.yon, hedefYon = yon, gunes = [315, 50], hedefGunes = [315, 50], bekliyor = false;
    if (!azHareket) yon -= 70;

    function kare() {
        bekliyor = false;
        const k = azHareket ? 1 : 0.09;
        yon += (hedefYon - yon) * k;
        const f = ((hedefGunes[0] - gunes[0] + 540) % 360) - 180;
        gunes = [(gunes[0] + f * k + 360) % 360, gunes[1] + (hedefGunes[1] - gunes[1]) * k];
        motor.ciz(tekSahne(motor, s, { yon, egim: s.kamera.egim > 60 ? 62 : 36, en: 0.7, boy: 0.7, kx: 0, ky: 0 }, gunes));
        if (Math.abs(hedefYon - yon) > 0.05 || Math.abs(f) > 0.2) istek();
    }
    const istek = () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(kare); } };

    let bas = null;
    tuval.addEventListener('pointerdown', (o) => { bas = [o.clientX, hedefYon]; tuval.setPointerCapture(o.pointerId); });
    tuval.addEventListener('pointermove', (o) => {
        if (bas) hedefYon = bas[1] - (o.clientX - bas[0]) * 0.45;
        else if (o.pointerType === 'mouse') {
            const r = tuval.getBoundingClientRect();
            const dx = (o.clientX - r.left) / r.width - 0.5, dy = (o.clientY - r.top) / r.height - 0.5;
            hedefGunes = [((Math.atan2(dx, -dy) * 180) / Math.PI + yon + 360) % 360, Math.max(16, 66 - Math.hypot(dx, dy) * 80)];
        }
        istek();
    });
    ['pointerup', 'pointercancel'].forEach((t) => tuval.addEventListener(t, () => { bas = null; }));
    tuval.addEventListener('keydown', (o) => {
        const d = { ArrowLeft: 15, ArrowRight: -15 }[o.key];
        if (!d) return;
        o.preventDefault();
        hedefYon += d;
        istek();
    });
    new ResizeObserver(istek).observe(tuval);
    istek();
}
