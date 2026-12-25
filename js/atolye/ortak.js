// Ana sayfa ve alt sayfaların ortak parçaları: tema, mobil menü, bölüm işaretleme, Telegram bağlantısı ve analitik olayları.

const $ = (secici) => document.querySelector(secici);

/* ---------- Analitik ---------- */

export function olayGonder(ad, parametreler = {}) {
    if (typeof window.gtag === 'function') {
        window.gtag('event', ad, { page_path: location.pathname, ...parametreler });
    }
}

function tiklamaTakibi() {
    document.addEventListener('click', (olay) => {
        const hedef = olay.target.closest('a');
        if (!hedef) return;
        const adres = (hedef.href || '').toLowerCase();
        const metin = (hedef.textContent || '').trim().slice(0, 100);
        const temel = { link_text: metin, destination_url: hedef.href };

        if (hedef.dataset.is) olayGonder('is_ac', { ...temel, is_id: hedef.dataset.is });
        else if (adres.includes('instagram.com')) olayGonder('click_social_instagram', { ...temel, event_category: 'social_media' });
        else if (adres.includes('linkedin.com')) olayGonder('click_social_linkedin', { ...temel, event_category: 'social_media' });
        else if (adres.includes('youtube.com')) olayGonder('click_social_youtube', { ...temel, event_category: 'social_media' });
        else if (adres.startsWith('mailto:')) olayGonder('click_contact', { ...temel, event_category: 'contact', event_label: 'Email' });
        else if (adres.includes('t.me/')) olayGonder('click_social_telegram', { ...temel, event_category: 'social_media' });
        else if (adres.includes('wa.me')) olayGonder('click_contact', { ...temel, event_category: 'contact', event_label: 'WhatsApp' });
        else if (hedef.classList.contains('dugme')) olayGonder('click_cta', { ...temel, event_category: 'engagement' });
    });
}

/* ---------- Tema ---------- */

const temaDinleyicileri = [];

export function temaDegisince(f) {
    temaDinleyicileri.push(f);
}

export function temaKoyuMu() {
    return document.body.classList.contains('dark');
}

function temaKur() {
    const uygula = (koyu) => {
        document.body.classList.toggle('dark', koyu);
        try {
            localStorage.setItem('theme', koyu ? 'dark' : 'light');
        } catch (_) {
            // Depolama kapalıysa tema yalnızca bu oturumda geçerli olur.
        }
        const etiket = koyu ? 'Açık temaya geç' : 'Koyu temaya geç';
        document.querySelectorAll('[data-tema-dugmesi]').forEach((d) => {
            d.setAttribute('aria-label', etiket);
            d.title = etiket;
        });
        temaDinleyicileri.forEach((f) => f(koyu));
    };
    document.querySelectorAll('[data-tema-dugmesi]').forEach((d) => {
        d.addEventListener('click', () => uygula(!temaKoyuMu()));
    });
    uygula(temaKoyuMu());
}

/* ---------- Mobil menü ---------- */

function menuKur() {
    const dugme = $('#menu-dugmesi');
    const menu = $('#mobil-menu');
    if (!dugme || !menu) return;
    const ayarla = (acik) => {
        menu.hidden = !acik;
        dugme.setAttribute('aria-expanded', String(acik));
        dugme.setAttribute('aria-label', acik ? 'Menüyü kapat' : 'Menüyü aç');
    };
    dugme.addEventListener('click', () => ayarla(menu.hidden));
    menu.addEventListener('click', (olay) => {
        if (olay.target.closest('a')) ayarla(false);
    });
    document.addEventListener('keydown', (olay) => {
        if (olay.key === 'Escape' && !menu.hidden) ayarla(false);
    });
}

/* ---------- Topluluk (Telegram) ---------- */

// data/topluluk.json bir kez okunur; ana sayfa da aynı sonucu kullanır.
let toplulukSozu = null;
export function toplulukDurumu() {
    if (!toplulukSozu) toplulukSozu = import('./veri.js?v=20261207-20').then((m) => m.toplulukYukle());
    return toplulukSozu;
}

// Alt bilgideki Telegram düğmesi ve simgesi. Topluluk aktif değilse düğme pasif kalır, simge gizlenir.
async function telegramKur() {
    const dugmeler = document.querySelectorAll('[data-telegram]');
    const simgeler = document.querySelectorAll('[data-telegram-ikon]');
    if (!dugmeler.length && !simgeler.length) return;
    const durum = await toplulukDurumu();
    if (!durum.aktif) return;
    dugmeler.forEach((eski) => {
        const a = document.createElement('a');
        a.className = eski.className.replace(/\s*pasif/, '');
        a.href = durum.telegram;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.append(...[...eski.childNodes].filter((d) => !(d.classList && d.classList.contains('yakinda-etiket'))));
        eski.replaceWith(a);
    });
    simgeler.forEach((li) => {
        li.querySelector('a').href = durum.telegram;
        li.hidden = false;
    });
}

/* ---------- Gidilen bölümü vurgulama ---------- */

function hedefVurgula(hedef) {
    if (!hedef) return;
    const basla = () => {
        hedef.classList.remove('hedef-vurgu');
        void hedef.offsetWidth;
        hedef.classList.add('hedef-vurgu');
        setTimeout(() => hedef.classList.remove('hedef-vurgu'), 1600);
    };
    // Kaydırma bitince başlar; tarayıcı scrollend desteklemiyorsa kısa bir bekleme yeterli.
    if ('onscrollend' in window) {
        let bitti = false;
        const bitir = () => {
            if (bitti) return;
            bitti = true;
            basla();
        };
        addEventListener('scrollend', bitir, { once: true });
        setTimeout(bitir, 900);
    } else {
        setTimeout(basla, 500);
    }
}

function hedefTakibi() {
    document.addEventListener('click', (olay) => {
        const baglanti = olay.target.closest('a[href*="#"]');
        if (!baglanti) return;
        const adres = new URL(baglanti.href, location.href);
        if (adres.pathname !== location.pathname || !adres.hash) return;
        hedefVurgula(document.getElementById(decodeURIComponent(adres.hash.slice(1))));
    });
    // Başka sayfadan /#hakkinda gibi bir adresle gelindiğinde
    if (location.hash) {
        addEventListener('load', () => hedefVurgula(document.getElementById(decodeURIComponent(location.hash.slice(1)))), { once: true });
    }
}

/* ---------- Menüde bulunulan bölümü işaretleme ---------- */

function bolumTakibi() {
    // Aynı sayfadaki bölümlere giden menü bağlantıları; aynı bölüme giden ilk bağlantı işaretlenir.
    const gruplar = new Map();
    document.querySelectorAll('.ust-nav a[href*="#"], .mobil-menu a[href*="#"]').forEach((a) => {
        const adres = new URL(a.href, location.href);
        if (adres.pathname !== location.pathname || !adres.hash) return;
        const bolum = document.getElementById(decodeURIComponent(adres.hash.slice(1)));
        if (!bolum) return;
        if (!gruplar.has(bolum)) gruplar.set(bolum, { menu: [], ilk: new Set() });
        const grup = gruplar.get(bolum);
        const kap = a.closest('nav');
        if (!grup.ilk.has(kap)) {
            grup.ilk.add(kap);
            grup.menu.push(a);
        }
    });
    if (!gruplar.size) return;
    const bolumler = [...gruplar.keys()];
    let etkin = null;
    let kilitli = null;
    const isaretle = (secilen) => {
        if (secilen === etkin) return;
        if (etkin) gruplar.get(etkin).menu.forEach((a) => { a.classList.remove('aktif'); a.removeAttribute('aria-current'); });
        if (secilen) gruplar.get(secilen).menu.forEach((a) => { a.classList.add('aktif'); a.setAttribute('aria-current', 'true'); });
        etkin = secilen;
    };
    const guncelle = () => {
        if (kilitli) return;
        // Okuma çizgisi ekranın %40'ındadır; sayfa sonuna yaklaştıkça aşağı iner ki kısa son bölümler de seçilebilsin.
        const pay = innerHeight * 0.6;
        const kalan = document.documentElement.scrollHeight - innerHeight - scrollY;
        const cizgi = innerHeight * 0.4 + pay * Math.max(0, 1 - kalan / pay);
        let secilen = null;
        bolumler.forEach((b) => {
            const k = b.getBoundingClientRect();
            if (k.top <= cizgi && k.bottom > 0) secilen = b;
        });
        isaretle(secilen);
    };
    // Menüden bir bölüme gidildiğinde, kullanıcı yeniden kaydırana kadar o bağlantı işaretli kalır.
    document.addEventListener('click', (olay) => {
        const a = olay.target.closest('a');
        const bolum = a && [...gruplar].find(([, g]) => g.menu.includes(a));
        if (!bolum) return;
        kilitli = bolum[0];
        isaretle(kilitli);
    });
    const coz = () => {
        if (!kilitli) return;
        kilitli = null;
        guncelle();
    };
    ['wheel', 'touchstart', 'keydown'].forEach((t) => addEventListener(t, coz, { passive: true }));
    addEventListener('scroll', guncelle, { passive: true });
    addEventListener('resize', guncelle);
    guncelle();
}

export function ortakKur() {
    temaKur();
    menuKur();
    tiklamaTakibi();
    hedefTakibi();
    bolumTakibi();
    telegramKur();
    const yil = $('#yil');
    if (yil) yil.textContent = String(new Date().getFullYear());
}
