(() => {
    const API = 'https://iletisim.georehber.com';
    const EPOSTA = 'georehber01@gmail.com';
    const form = document.getElementById('iletisim-form');
    if (!form) return;

    const durum = document.getElementById('iletisim-durum');
    const dugme = form.querySelector('button[type="submit"]');
    const konu = form.elements.topic;
    const eklenti = form.elements.plugin;
    const mesaj = form.elements.message;
    const sayac = document.getElementById('mesaj-sayac');
    const eklentiAlanlari = form.querySelectorAll('[data-eklenti-alani]');
    const telegramOnay = form.querySelector('[data-telegram-onay]');
    let token = null;

    const uzunluk = (s) => [...s].length;

    function durumYaz(metin, tur, html) {
        durum.className = 'iletisim-durum' + (tur ? ' ' + tur : '');
        if (html) durum.innerHTML = metin;
        else durum.textContent = metin;
    }

    function hataMesaji() {
        durumYaz('Mesaj gönderilemedi. Doğrudan e-posta atabilirsin: <a href="mailto:' + EPOSTA + '">' + EPOSTA + '</a>', 'hata', true);
    }

    function eklentiGuncelle() {
        const acik = konu.value === 'eklenti';
        eklentiAlanlari.forEach((el) => { el.hidden = !acik; });
        eklenti.required = acik;
    }

    function sayacGuncelle() {
        const kalan = 2000 - uzunluk(mesaj.value);
        sayac.textContent = kalan >= 0 ? kalan + ' karakter kaldı' : Math.abs(kalan) + ' karakter fazla';
    }

    function alanHatasi(ad, metin) {
        const alan = form.elements[ad];
        const kutu = document.getElementById('hata-' + ad);
        if (kutu) kutu.textContent = metin || '';
        if (alan && alan.setAttribute) {
            if (metin) alan.setAttribute('aria-invalid', 'true');
            else alan.removeAttribute('aria-invalid');
        }
    }

    function hatalariTemizle() {
        ['name', 'email', 'topic', 'plugin', 'qgisVersion', 'message', 'consent'].forEach((a) => alanHatasi(a, ''));
    }

    function dogrula() {
        const hatalar = {};
        const ad = form.elements.name.value.trim();
        if (uzunluk(ad) < 2 || uzunluk(ad) > 80) hatalar.name = 'Ad soyad 2 ile 80 karakter arasında olmalı.';
        const ep = form.elements.email.value.trim();
        if (!ep || ep.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(ep)) hatalar.email = 'Geçerli bir e-posta adresi yaz.';
        if (!konu.value) hatalar.topic = 'Bir konu seç.';
        if (konu.value === 'eklenti' && !eklenti.value) hatalar.plugin = 'Eklentiyi seç.';
        const m = mesaj.value.trim();
        if (uzunluk(m) < 10 || uzunluk(m) > 2000) hatalar.message = 'Mesaj 10 ile 2000 karakter arasında olmalı.';
        if (!form.elements.consent.checked) hatalar.consent = 'Göndermek için aydınlatma metnini onaylaman gerekiyor.';
        return hatalar;
    }

    async function tokenAl() {
        const yanit = await fetch(API + '/form-token', { cache: 'no-store' });
        if (!yanit.ok) throw new Error('token');
        const veri = await yanit.json();
        token = veri.token;
        if (telegramOnay) telegramOnay.hidden = veri.telegramMod === 'minimal';
        if (!veri.acik) {
            dugme.disabled = true;
            durumYaz('Form şu an geçici olarak kapalı. Doğrudan e-posta atabilirsin: <a href="mailto:' + EPOSTA + '">' + EPOSTA + '</a>', 'hata', true);
        }
        return veri;
    }

    const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

    async function gonder(govde) {
        const yanit = await fetch(API + '/contact', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(govde),
        });
        let veri = {};
        try { veri = await yanit.json(); } catch (e) { veri = {}; }
        return { kod: yanit.status, veri };
    }

    const parametreler = new URLSearchParams(location.search);
    const istenenKonu = parametreler.get('konu');
    if (istenenKonu && [...konu.options].some((o) => o.value === istenenKonu)) konu.value = istenenKonu;
    const istenenEklenti = parametreler.get('eklenti');
    if (istenenEklenti && [...eklenti.options].some((o) => o.value === istenenEklenti)) eklenti.value = istenenEklenti;

    eklentiGuncelle();
    sayacGuncelle();
    konu.addEventListener('change', eklentiGuncelle);
    mesaj.addEventListener('input', sayacGuncelle);
    tokenAl().catch(() => {});

    if (location.hash === '#iletisim') {
        const bolum = istenenKonu ? document.querySelector('.iletisim-kart') : document.getElementById('iletisim');
        const git = () => bolum.scrollIntoView({ block: 'start', behavior: 'instant' });
        if (document.readyState === 'complete') git(); else addEventListener('load', git, { once: true });
        setTimeout(git, 600);
        setTimeout(git, 1500);
    }

    form.addEventListener('submit', async (olay) => {
        olay.preventDefault();
        hatalariTemizle();
        durumYaz('');
        const hatalar = dogrula();
        const adlar = Object.keys(hatalar);
        if (adlar.length) {
            adlar.forEach((a) => alanHatasi(a, hatalar[a]));
            const ilk = form.elements[adlar[0]];
            if (ilk && ilk.focus) ilk.focus();
            return;
        }

        dugme.disabled = true;
        const eskiMetin = dugme.textContent;
        dugme.textContent = 'Gönderiliyor…';

        const govde = {
            name: form.elements.name.value,
            email: form.elements.email.value,
            topic: konu.value,
            plugin: konu.value === 'eklenti' ? eklenti.value : undefined,
            qgisVersion: konu.value === 'eklenti' ? form.elements.qgisVersion.value : undefined,
            message: mesaj.value,
            consent: form.elements.consent.checked,
            website: form.elements.website.value,
        };

        try {
            if (!token) await tokenAl();
            let sonuc = await gonder({ ...govde, token });
            if (sonuc.kod === 400 && sonuc.veri.hata === 'sure') {
                await tokenAl();
                await bekle(3200);
                sonuc = await gonder({ ...govde, token });
            }
            if (sonuc.kod === 200 && sonuc.veri.ok) {
                form.reset();
                eklentiGuncelle();
                sayacGuncelle();
                durumYaz('Mesajın ulaştı. En kısa sürede e-postayla dönüş yapacağım.', 'basari');
                tokenAl().catch(() => {});
            } else if (sonuc.kod === 429) {
                durumYaz('Çok fazla deneme yaptın, biraz sonra tekrar dene.', 'hata');
            } else if (sonuc.kod === 400 && sonuc.veri.alanlar) {
                Object.entries(sonuc.veri.alanlar).forEach(([a, m]) => alanHatasi(a, m));
            } else if (sonuc.kod === 503) {
                durumYaz('Form şu an geçici olarak kapalı. Doğrudan e-posta atabilirsin: <a href="mailto:' + EPOSTA + '">' + EPOSTA + '</a>', 'hata', true);
            } else {
                hataMesaji();
            }
        } catch (e) {
            hataMesaji();
        } finally {
            dugme.textContent = eskiMetin;
            if (!durum.textContent.startsWith('Form şu an')) dugme.disabled = false;
        }
    });
})();
