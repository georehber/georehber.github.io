// Ölçüm izni: Google Analytics yalnızca ziyaretçi kabul ederse yüklenir. Tercih tarayıcıda saklanır,
// alt bilgideki "Çerez tercihleri" düğmesiyle değiştirilir. data-sessiz verilen sayfalarda kutu kendiliğinden açılmaz.
(function () {
    var KIMLIK = 'G-3NJW4TZFDZ';
    var ANAHTAR = 'cerez-tercihi';
    var sessiz = document.currentScript && document.currentScript.hasAttribute('data-sessiz');
    var kutu = null;

    function oku() { try { return localStorage.getItem(ANAHTAR); } catch (e) { return null; } }
    function yaz(deger) { try { localStorage.setItem(ANAHTAR, deger); } catch (e) { } }

    function yukle() {
        if (window.gtag) return;
        window['ga-disable-' + KIMLIK] = false;
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date());
        window.gtag('config', KIMLIK);
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + KIMLIK;
        document.head.append(s);
    }

    // Kabul geri alınırsa ölçüm durur ve bırakılmış çerezler silinir.
    function durdur() {
        window['ga-disable-' + KIMLIK] = true;
        var alan = location.hostname.replace(/^www\./, '');
        document.cookie.split(';').forEach(function (c) {
            var ad = c.split('=')[0].trim();
            if (!/^_ga/.test(ad)) return;
            ['', ';domain=' + alan, ';domain=.' + alan].forEach(function (d) { document.cookie = ad + '=;max-age=0;path=/' + d; });
        });
    }

    function sec(deger) {
        yaz(deger);
        if (deger === 'kabul') { window['ga-disable-' + KIMLIK] = false; yukle(); } else durdur();
        kutu.remove();
        kutu = null;
    }

    function ac(odakla) {
        if (kutu) return;
        kutu = document.createElement('section');
        kutu.className = 'cerez';
        kutu.setAttribute('aria-label', 'Çerez tercihleri');
        kutu.innerHTML = '<p>Ziyaret istatistiği için Google Analytics kullanılsın mı? Reddedersen hiç yüklenmez. <a href="/gizlilik.html#cerezler">Ayrıntılar</a></p>'
            + '<div><button type="button" data-sec="ret">Reddet</button><button type="button" data-sec="kabul">Kabul et</button></div>';
        kutu.addEventListener('click', function (o) { var d = o.target.closest('[data-sec]'); if (d) sec(d.dataset.sec); });
        document.body.append(kutu);
        if (odakla) kutu.querySelector('button').focus();
    }

    function basla() {
        document.querySelectorAll('[data-cerez-ac]').forEach(function (d) { d.addEventListener('click', function () { ac(true); }); });
        if (!oku() && !sessiz) ac(false);
    }

    if (oku() === 'kabul') yukle();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();

    // Sayfa geçişi yarıda kalırsa konsola hata düşmesin.
    addEventListener('pagereveal', function (e) { if (e.viewTransition) { e.viewTransition.ready.catch(function () { }); e.viewTransition.finished.catch(function () { }); } });
})();
