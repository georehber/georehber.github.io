// Sahne ayarları: her çalışmanın arazisi, renkleri, ışığı ve bakış açısı.
// Renk sırası araziye göredir: alçak, orta, yüksek. "abart" düşey abartma katsayısıdır.

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

const renkler = (alcak, orta, yuksek, golge, { komsu = golge, sig = '#4895DF', derin = '#004AAD', kaya = golge, kaya2 = kaya, cizgi = golge } = {}) => ({
    uAlcak: hex(alcak), uOrta: hex(orta), uYuksek: hex(yuksek), uGolgeR: hex(golge), uKomsu: hex(komsu),
    uSig: hex(sig), uDerin: hex(derin), uKaya: hex(kaya), uKaya2: hex(kaya2), uCizgiR: hex(cizgi),
});

const BLOK = { yon: 14, egim: 46, en: 0.50, boy: 0.70, kx: 0.44, ky: 0.05 };
const KESIT = { yon: -10, egim: 48, en: 0.53, boy: 0.62, kx: 0.42, ky: 0.04 };
// Bloklar il ya da ülke sınırından kesilir; "kalin" yan yüzün yüksekliğidir.
const blokAyar = { deniz: 0, derinlik: 100, komsuAlfa: 1, suAlfa: 0, kenar: 0, zeminGolge: 0.30, duvar: 1, kalin: 0.17 };
const kesitAyar = { ...blokAyar, arazi: 'turkiye-kesit', abart: 17, tepe: 4200, aralik: 500, kalin: 0.10, zeminGolge: 0.22, genis: 1 };

export const SAHNELER = {
    // Uzaydan Türkiye. geri: kameranın güneye kayması (derece), yuk: yerden yüksekliği (yerküre yarıçapı), aci: mercek açısı.
    giris: {
        arazi: 'dunya', abart: 14, tepe: 4200,
        dunya: { geri: 12.5, yuk: 0.20, aci: 37.5, yon: 0, kx: 0, ky: -0.16, gunesYer: [0.085, 0.31], ayYer: [0.93, 0.32], gunesR: 21, ayR: 34 },
        dunyaDar: { geri: 9, yuk: 0.235, aci: 47, yon: 0, kx: 0, ky: -0.30, gunesYer: [0.12, 0.12], ayYer: [0.88, 0.12], gunesR: 13, ayR: 23 },
    },
    'kurtulustan-kurulusa': {
        ...blokAyar, olcek: "İstanbul ili. Yükseklik 9 kat abartılı.", vurgu: '#004AAD', vurguKoyu: '#7DB6F2',
        arazi: 'istanbul', abart: 9, tepe: 500, aralik: 50, cizgi: 0.24, genis: 1, kalin: 0.14,
        renk: renkler('#DCE8FB', '#F2F7FF', '#FFFFFF', '#123177', { sig: '#5BA6EA', derin: '#0B4FB0', kaya: '#1D3F8F', kaya2: '#2C56B4', cizgi: '#2F63BF' }),
        kamera: { ...BLOK, yon: -12, en: 0.53 },
    },
    'hatay-kent-rehberi': {
        ...blokAyar, olcek: "Hatay ili. Yükseklik 4 kat abartılı.", vurgu: '#5A35B0', vurguKoyu: '#B9A2F2',
        arazi: 'hatay', abart: 4, tepe: 2000, aralik: 200, cizgi: 0.2,
        renk: renkler('#CDBBF3', '#E8DEFB', '#FFFFFF', '#2A1266', { sig: '#8F70E4', derin: '#5B38B8', kaya: '#2C1766', kaya2: '#4A2C8F', cizgi: '#4A2C8F' }),
        kamera: { ...BLOK, yon: -16, boy: 0.74 },
    },
    'guvenli-sehir': {
        ...blokAyar, olcek: "İzmir ili, koyu alan Menemen. Yükseklik 5 kat abartılı.", vurgu: '#0B6E65', vurguKoyu: '#6FD3C7',
        arazi: 'izmir', abart: 5, tepe: 1900, aralik: 200, cizgi: 0.2,
        renk: renkler('#1E9A8C', '#3FB5A6', '#A6E3D8', '#04403C', { komsu: '#A5D8CB', sig: '#3FB5AB', derin: '#127E75', kaya: '#07504A', kaya2: '#0F7A70', cizgi: '#0F7A70' }),
        kamera: { ...BLOK, yon: 12, boy: 0.76 },
    },
    'bayburt-ges': {
        ...blokAyar, olcek: "Bayburt ili. Yükseklik 3 kat abartılı.", vurgu: '#A34E00', vurguKoyu: '#FFC423',
        arazi: 'bayburt', abart: 3, tepe: 3200, aralik: 250, yer: 1300, cizgi: 0.2,
        renk: renkler('#FFC423', '#FFD75A', '#FFF6D8', '#7D3300', { kaya: '#A44B00', kaya2: '#D97A0C', cizgi: '#B25A00' }),
        kamera: { ...BLOK, yon: 14 },
    },
    'arta-kalanlar': {
        ...kesitAyar, olcek: "Türkiye kabartması. Yükseklik 17 kat abartılı.", vurgu: '#1F6B3F', vurguKoyu: '#8FD19E', cizgi: 0.14,
        renk: renkler('#2F7D47', '#86BC72', '#EEF5D6', '#062417', { kaya: '#14452C', cizgi: '#0B2419' }),
        kamera: KESIT,
    },
    'meke-maari': {
        ...blokAyar, olcek: "Meke Maarı krateri, göl dolu hâliyle. Yükseklik 2,6 kat abartılı.", vurgu: '#A8412A', vurguKoyu: '#F0A184',
        pinsiz: true, arazi: 'meke', abart: 2.6, tepe: 192, aralik: 10, yer: 65, cizgi: 0, // yükseklikler 900 m'den başlar
        // "Dünyanın nazar boncuğu" üstten bakınca görünür: krater, mavi göl halkası, koyu koni.
        deniz: 1, su: 87.5, derinlik: 5, suAlfa: 1,
        renk: renkler('#EFE8DA', '#CFC5B0', '#A89B82', '#231A18', { komsu: '#7C3524', sig: '#58C4EC', derin: '#0A5FB4', kaya: '#4A2C24', kaya2: '#6E4536', cizgi: '#7A3420' }),
        kamera: { ...BLOK, yon: 0, egim: 74, en: 0.47, boy: 0.78 },
    },
    'artemis-ay-inis': {
        ...blokAyar, yerAdi: "Ay'ın güney kutbu", vurgu: '#3A3D47', vurguKoyu: '#D5D7DD',
        olcek: "Ay küresi, güney kutbuna bakış. Noktalar 9 aday iniş bölgesi. Yükseklik 2,5 kat abartılı.",
        arazi: 'ay', kure: true,
        // Uzaktan, Dünya'dan görünen yüzle başlar; yaklaşırken güney kutbuna döner.
        uzaktan: { enlem: -8, boylam: 0, uzak: 7, boy: 0.62, en: 0.40, kx: 0.44, ky: 0.05, abart: 2.5 },
        kamera: { enlem: -77, boylam: 24, uzak: 1.55, boy: 0.76, en: 0.48, kx: 0.44, ky: 0.05, abart: 2.5 },
    },
    'her-yerde-ataturk': {
        ...kesitAyar, olcek: "Türkiye kabartması. Yükseklik 17 kat abartılı.", vurgu: '#C8102E', vurguKoyu: '#FF8A98', cizgi: 0.1,
        renk: renkler('#D91A38', '#F0647A', '#FFFFFF', '#56040F', { kaya: '#7A0618', cizgi: '#7A0618' }),
        kamera: { ...KESIT, yon: 8 },
    },
};

// Sahnesi tanımlanmamış yeni bir çalışma eklenirse kesilmiş Türkiye haritası kullanılır.
export const YEDEK = { ...kesitAyar, vurgu: '#004AAD', vurguKoyu: '#7DB6F2', cizgi: 0.12, renk: renkler('#2F7AD6', '#7FB3EE', '#FFFFFF', '#0A2768', { kaya: '#1D3F8F', cizgi: '#0A2768' }), kamera: KESIT };

// Tek bir araziyi geçişsiz çizmek için gereken değerler.
export function tekSahne(motor, s, kamera, gunes = [315, 50]) {
    const A = motor.araziler.get(s.arazi);
    const kat = s.abart / (A.yari[1] * 1000), taban = s.yer ?? 0;
    return {
        a: s.arazi, b: s.arazi, t: 0,
        g: {
            yari: [A.yari[0] / A.yari[1], 1], katA: kat, katB: kat, tabanA: taban, tabanB: taban,
            deniz: s.deniz, denizY: s.deniz ? ((s.su || 0) - taban) * kat : 0, dip: -s.kalin, tepe: (s.tepe - taban) * kat, aralik: s.aralik * kat, derinlik: s.derinlik * kat,
            suSev: -1e5 * kat, esik: A.q * kat * 0.5, cizgi: s.cizgi, suAlfa: s.suAlfa, komsuAlfa: s.komsuAlfa, kenar: s.kenar, zeminGolge: s.zeminGolge, duvar: s.duvar,
            gunesYon: gunes[0], gunesYuk: gunes[1], renk: s.renk, kamera,
        },
    };
}

// Artemis uygulamasındaki aday bölgelerin en iyi noktaları (boylam, enlem), sıralamaya göre.
export const AY_NOKTALAR = [
    ['Mons Mouton Plateau', 39.36, -83.72], ['Mons Mouton', 31.87, -85.31], ['Haworth', -23.26, -86.37],
    ['Nobile Rim 2', 58.36, -83.58], ['Slater Plain', 127.96, -87.28], ['de Gerlache Rim 2', -71.57, -88.19],
    ['Nobile Rim 1', 36.49, -85.20], ['Malapert Massif', 2.24, -86.00], ['Peak Near Cabeus B', -68.06, -83.56],
];

// Bölümlerde öne çıkan, sayfada başka yerde de geçen doğrulanmış bilgiler.
export const KUNYE = {
    'kurtulustan-kurulusa': { kisa: 'Kurtuluştan Kuruluşa', buyuk: '1919-1923', kucuk: '16 Mayıs 1919\'dan 29 Ekim 1923\'e, gün gün' },
    'hatay-kent-rehberi': { kisa: 'Hatay', buyuk: '438', kucuk: 'sağlık noktası ve 27 gezilecek yer aynı atlasta' },
    'guvenli-sehir': { kisa: 'Güvenli Şehir', buyuk: '5 risk türü', kucuk: 'her bildirim 1 ile 5 arasında puanlanıyor' },
    'bayburt-ges': { kisa: 'Bayburt GES', buyuk: '%24,2', kucuk: 'il alanının en yüksek uygunluk sınıfına giren payı' },
    'arta-kalanlar': { kisa: 'Arta Kalanlar', buyuk: 'IUCN', kucuk: 'Kırmızı Liste verileriyle kara, deniz ve uçan memeliler' },
    'meke-maari': { kisa: 'Meke Maarı', buyuk: '%73', kucuk: '1990 ile 2015 arasında küçülen su yüzeyi' },
    'artemis-ay-inis': { kisa: 'Artemis', buyuk: '9 aday bölge', kucuk: 'güneş, iletişim, buz ve eğime göre sıralandı' },
    'her-yerde-ataturk': { kisa: 'Her Yerde Atatürk', buyuk: '310 anıt', kucuk: 'caddeler ve ziyaretçi katkılarıyla aynı haritada' },
};

export { hex };
