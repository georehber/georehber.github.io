// GeoRehber başa dön düğmesi. Sayfada #yukari düğmesi varsa kendiliğinden çalışır.
(function () {
    const dugme = document.getElementById('yukari');
    if (!dugme) return;
    const harita = document.querySelector('.harita-alani');
    const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
    let bekliyor = false;
    let son = scrollY;

    dugme.hidden = false;

    function guncelle() {
        bekliyor = false;
        const kok = document.documentElement;
        const toplam = kok.scrollHeight - kok.clientHeight;
        const ilerleme = toplam > 0 ? Math.min(1, scrollY / toplam) : 0;
        const esik = harita ? harita.offsetHeight * 0.6 : 400;
        const goster = scrollY > esik;
        // Dar ekranda aşağı kaydırırken gizlenir; sayfa sonunda yeniden görünür.
        if (Math.abs(scrollY - son) > 6) {
            dugme.classList.toggle('asagi', scrollY > son && ilerleme < 0.99);
            son = scrollY;
        }
        dugme.style.setProperty('--ilerleme', ilerleme.toFixed(3));
        dugme.classList.toggle('gorunur', goster);
        dugme.tabIndex = goster ? 0 : -1;
    }

    addEventListener('scroll', function () {
        if (!bekliyor) {
            bekliyor = true;
            requestAnimationFrame(guncelle);
        }
    }, { passive: true });
    addEventListener('resize', guncelle, { passive: true });

    dugme.addEventListener('click', function () {
        dugme.classList.remove('kalkiyor');
        void dugme.offsetWidth;
        dugme.classList.add('kalkiyor');
        scrollTo({ top: 0, behavior: azHareket.matches ? 'auto' : 'smooth' });
        if (typeof window.gtag === 'function') {
            window.gtag('event', 'basa_don', { event_category: 'engagement', page_path: location.pathname });
        }
    });
    dugme.addEventListener('animationend', function () {
        dugme.classList.remove('kalkiyor');
    });

    if (scrollY > 0) guncelle();
})();
