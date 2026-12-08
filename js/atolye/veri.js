// Veri dosyalarını okur ve doğrular. Hatalı kayıtlar atlanır, sayfa çalışmaya devam eder.

const ON_TANIMLI_KATMANLAR = [
    { id: 'analiz', ad: 'Analizler', renk: '#004AAD' },
    { id: 'web-harita', ad: 'Web haritaları', renk: '#279087' },
    { id: 'topluluk', ad: 'Topluluk', renk: '#068B2F' },
];

// Ana sayfadaki bölümler. "calisma" ve "topluluk" kayıtları bir harita katmanına bağlıdır.
export const BOLUMLER = ['kullan', 'calisma', 'ogren', 'topluluk'];
const KATMANLI_BOLUMLER = new Set(['calisma', 'topluluk']);

// Katmanı olmayan kayıtların listelerde görünen etiketi.
const BOLUM_ETIKETI = {
    kullan: { id: 'kullan', ad: 'Araçlar', renk: '#1D3F8F' },
    ogren: { id: 'ogren', ad: 'Eğitimler', renk: '#4895DF' },
};

async function jsonOku(yol) {
    const yanit = await fetch(yol, { cache: 'no-cache' });
    if (!yanit.ok) throw new Error(`${yol} alınamadı (HTTP ${yanit.status})`);
    const metin = await yanit.text();
    try {
        return JSON.parse(metin);
    } catch (hata) {
        throw new Error(`${yol} geçerli JSON değil: ${hata.message}`);
    }
}

// Doldurulmamış alanlar boş sayılır.
export function dolu(deger) {
    return typeof deger === 'string' && deger.trim() !== '' && !deger.includes('DOLDURULACAK');
}

function metinVeyaNull(deger) {
    return dolu(deger) ? deger : null;
}

function gecerliKonum(konum) {
    if (!konum || typeof konum !== 'object') return null;
    const lat = Number(konum.lat);
    const lng = Number(konum.lng);
    if (konum.lat === null || konum.lng === null) return null;
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
    return { lat, lng, etiket: konum.etiket || null };
}

function katmanlariHazirla(ham) {
    if (!Array.isArray(ham) || ham.length === 0) return ON_TANIMLI_KATMANLAR;
    const temiz = ham.filter((k) => k && typeof k.id === 'string' && typeof k.ad === 'string');
    temiz.forEach((k) => {
        if (typeof k.renk !== 'string') k.renk = '#4895DF';
    });
    return temiz.length ? temiz : ON_TANIMLI_KATMANLAR;
}

function isiHazirla(kayit, sira, katmanIdleri, gorulenIdler) {
    const yer = `isler.json kayıt #${sira + 1}`;
    if (!kayit || typeof kayit !== 'object') {
        console.warn(`[GeoRehber] ${yer}: kayıt bir nesne değil, atlandı.`);
        return null;
    }
    if (typeof kayit.id !== 'string' || !kayit.id) {
        console.warn(`[GeoRehber] ${yer}: "id" eksik, atlandı.`);
        return null;
    }
    if (gorulenIdler.has(kayit.id)) {
        console.warn(`[GeoRehber] ${yer}: "${kayit.id}" kimliği tekrar ediyor, atlandı.`);
        return null;
    }
    if (typeof kayit.baslik !== 'string' || !kayit.baslik) {
        console.warn(`[GeoRehber] ${yer} (${kayit.id}): "baslik" eksik, atlandı.`);
        return null;
    }
    const bolum = kayit.bolum === undefined ? 'calisma' : kayit.bolum;
    if (!BOLUMLER.includes(bolum)) {
        console.warn(`[GeoRehber] ${yer} (${kayit.id}): bilinmeyen bölüm "${bolum}", atlandı.`);
        return null;
    }
    const katman = KATMANLI_BOLUMLER.has(bolum) ? kayit.katman : null;
    if (KATMANLI_BOLUMLER.has(bolum) && !katmanIdleri.has(katman)) {
        console.warn(`[GeoRehber] ${yer} (${kayit.id}): bilinmeyen katman "${kayit.katman}", atlandı.`);
        return null;
    }
    if (bolum === 'topluluk' && !dolu(kayit.yazar)) {
        console.warn(`[GeoRehber] ${yer} (${kayit.id}): topluluk kaydında "yazar" zorunlu, atlandı.`);
        return null;
    }
    gorulenIdler.add(kayit.id);

    return {
        id: kayit.id,
        baslik: kayit.baslik,
        bolum,
        katman,
        ozet: typeof kayit.ozet === 'string' ? kayit.ozet : '',
        kartOzet: metinVeyaNull(kayit.kart_ozet),
        not: metinVeyaNull(kayit.not),
        konum: gecerliKonum(kayit.konum),
        gorsel: typeof kayit.gorsel === 'string' && kayit.gorsel ? kayit.gorsel : null,
        link: metinVeyaNull(kayit.link),
        disLink: kayit.dis_link === true,
        etiketler: Array.isArray(kayit.etiketler) ? kayit.etiketler.filter((e) => typeof e === 'string') : [],
        tarih: typeof kayit.tarih === 'string' ? kayit.tarih : null,
        oneCikan: kayit.one_cikan === true,
        eylem: metinVeyaNull(kayit.eylem),
        yakinda: kayit.durum === 'yakinda' || (bolum === 'kullan' && !dolu(kayit.link)),
        yazar: metinVeyaNull(kayit.yazar),
        yazarLink: metinVeyaNull(kayit.yazar_link),
        sira,
    };
}

function sirala(a, b) {
    if (a.oneCikan !== b.oneCikan) return a.oneCikan ? -1 : 1;
    if (a.tarih && b.tarih && a.tarih !== b.tarih) return a.tarih < b.tarih ? 1 : -1;
    return a.sira - b.sira;
}

// Listelerde kaydın katman ya da bölüm etiketi.
export function etiketBul(katmanlar, is) {
    if (is.katman) return katmanlar.find((k) => k.id === is.katman) || { id: is.katman, ad: is.katman, renk: '#4895DF' };
    return BOLUM_ETIKETI[is.bolum] || { id: is.bolum, ad: '', renk: '#4895DF' };
}

export async function isleriYukle(yol = '/data/isler.json') {
    let ham;
    try {
        ham = await jsonOku(yol);
    } catch (hata) {
        console.error(`[GeoRehber] İş listesi yüklenemedi. ${hata.message}`);
        return { katmanlar: ON_TANIMLI_KATMANLAR, isler: [], hata: true };
    }

    // Dosya düz bir dizi ya da { katmanlar, isler } nesnesi olabilir.
    const kayitlar = Array.isArray(ham) ? ham : ham && Array.isArray(ham.isler) ? ham.isler : null;
    if (!kayitlar) {
        console.error('[GeoRehber] isler.json beklenen yapıda değil: bir dizi ya da "isler" alanı olan bir nesne olmalı.');
        return { katmanlar: ON_TANIMLI_KATMANLAR, isler: [], hata: true };
    }

    const katmanlar = katmanlariHazirla(Array.isArray(ham) ? null : ham.katmanlar);
    const katmanIdleri = new Set(katmanlar.map((k) => k.id));
    const gorulenIdler = new Set();
    const isler = kayitlar
        .map((kayit, i) => isiHazirla(kayit, i, katmanIdleri, gorulenIdler))
        .filter(Boolean)
        .sort(sirala);

    return { katmanlar, isler, hata: false };
}

export async function notlariYukle(yol = '/data/notlar.json') {
    let ham;
    try {
        ham = await jsonOku(yol);
    } catch (hata) {
        console.error(`[GeoRehber] Atölye notları yüklenemedi. ${hata.message}`);
        return [];
    }
    if (!Array.isArray(ham)) {
        console.error('[GeoRehber] notlar.json bir dizi olmalı.');
        return [];
    }
    return ham
        .filter((n) => n && dolu(n.metin) && /^\d{4}-\d{2}-\d{2}$/.test(n.tarih || ''))
        .map((n) => ({ tarih: n.tarih, metin: n.metin, link: dolu(n.link) ? n.link : null }))
        .sort((a, b) => (a.tarih < b.tarih ? 1 : a.tarih > b.tarih ? -1 : 0));
}

// Topluluk ayarı: "yakinda" ya da "aktif". Telegram bağlantısı yoksa topluluk aktif sayılmaz.
export async function toplulukYukle(yol = '/data/topluluk.json') {
    let ham = {};
    try {
        ham = (await jsonOku(yol)) || {};
    } catch (hata) {
        console.error(`[GeoRehber] Topluluk ayarı okunamadı, "Yakında" hâli gösteriliyor. ${hata.message}`);
    }
    const telegram = dolu(ham.telegram_url) && /^https:\/\//.test(ham.telegram_url) ? ham.telegram_url : null;
    return {
        aktif: ham.durum === 'aktif' && Boolean(telegram),
        telegram,
        haritaAktif: ham.topluluk_haritasi_durum === 'aktif',
    };
}

// Etkinlikler: tarihi gelecekte olanlar "sıradaki", geçmişte olup kaydı olanlar "geçmiş" yayındır.
export async function etkinlikleriYukle(yol = '/data/etkinlikler.json') {
    let ham;
    try {
        ham = await jsonOku(yol);
    } catch (hata) {
        console.error(`[GeoRehber] Etkinlikler yüklenemedi. ${hata.message}`);
        return [];
    }
    if (!Array.isArray(ham)) {
        console.error('[GeoRehber] etkinlikler.json bir dizi olmalı.');
        return [];
    }
    return ham
        .filter((e) => e && dolu(e.baslik) && !Number.isNaN(Date.parse(e.tarih)))
        .map((e) => ({
            id: dolu(e.id) ? e.id : null,
            baslik: e.baslik,
            aciklama: dolu(e.aciklama) ? e.aciklama : null,
            zaman: new Date(e.tarih),
            kayit: dolu(e.kayit_url) ? e.kayit_url : null,
            etiketler: Array.isArray(e.etiketler) ? e.etiketler.filter(dolu) : [],
        }))
        .sort((a, b) => a.zaman - b.zaman);
}
