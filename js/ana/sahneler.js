// Sahne ayarları: her çalışmanın arazisi, renkleri, ışığı ve bakış açısı.
// Renk sırası araziye göredir: alçak, orta, yüksek. "abart" düşey abartma katsayısıdır.

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

const renkler = (alcak, orta, yuksek, golge, { komsu = golge, sig = '#4895DF', derin = '#004AAD', kaya = golge, kaya2 = kaya, cizgi = golge } = {}) => ({
    uAlcak: hex(alcak), uOrta: hex(orta), uYuksek: hex(yuksek), uGolgeR: hex(golge), uKomsu: hex(komsu),
    uSig: hex(sig), uDerin: hex(derin), uKaya: hex(kaya), uKaya2: hex(kaya2), uCizgiR: hex(cizgi),
});

const BLOK = { yon: 32, egim: 36, en: 0.37, boy: 0.7, kx: 0.42, ky: 0.05 };
const KESIT = { yon: -14, egim: 46, en: 0.52, boy: 0.62, kx: 0.42, ky: 0.04 };
const blokAyar = { komsuAlfa: 0, suAlfa: 1, kenar: 0, zeminGolge: 0.28, duvar: 1, kes: 0 };
const kesitAyar = { arazi: 'turkiye', abart: 17, tepe: 4200, aralik: 500, deniz: 0, kes: 1, derinlik: 2400, komsuAlfa: 0, suAlfa: 0, kenar: 0, zeminGolge: 0, duvar: 0 };

export const SAHNELER = {
    giris: {
        arazi: 'turkiye', abart: 19, tepe: 4200, aralik: 500, deniz: 1, kes: 0, derinlik: 2400,
        komsuAlfa: 0.7, suAlfa: 0, kenar: 1, cizgi: 0.14, zeminGolge: 0, duvar: 0,
        renk: renkler('#2F7AD6', '#7FB3EE', '#FFFFFF', '#0A2768', { komsu: '#DCE7F6', cizgi: '#0A2768' }),
        gece: { komsuAlfa: 0.55, renk: renkler('#1B3B7D', '#4A7FD0', '#CFE2FF', '#02060F', { komsu: '#10244F', cizgi: '#9CC4FF' }) },
        kamera: { yon: 0, egim: 55, en: 1.0, boy: 1.0, kx: 0, ky: -0.03 },
        kameraDar: { yon: 0, egim: 62, en: 1.04, boy: 1.1, kx: 0, ky: -0.04 },
    },
    'kurtulustan-kurulusa': {
        ...blokAyar, olcek: "İstanbul çevresi, 64 × 64 km. Yükseklik 5 kat abartılı.", vurgu: '#004AAD', vurguKoyu: '#7DB6F2',
        arazi: 'istanbul', abart: 5, tepe: 520, aralik: 50, deniz: 1, derinlik: 1100, cizgi: 0.3,
        renk: renkler('#DCE8FB', '#F2F7FF', '#FFFFFF', '#123177', { sig: '#5BA6EA', derin: '#0B4FB0', kaya: '#1D3F8F', kaya2: '#2C56B4', cizgi: '#2F63BF' }),
        kamera: { ...BLOK, yon: -28 },
    },
    'hatay-kent-rehberi': {
        ...blokAyar, olcek: "Hatay ve Amanoslar, 72 × 72 km. Yükseklik 3 kat abartılı.", vurgu: '#5A35B0', vurguKoyu: '#B9A2F2',
        arazi: 'hatay', abart: 3, tepe: 1800, aralik: 200, deniz: 1, derinlik: 60, cizgi: 0.24,
        renk: renkler('#CDBBF3', '#E8DEFB', '#FFFFFF', '#2A1266', { sig: '#8F70E4', derin: '#5B38B8', kaya: '#2C1766', kaya2: '#4A2C8F', cizgi: '#4A2C8F' }),
        kamera: { ...BLOK, yon: -38 },
    },
    'guvenli-sehir': {
        ...blokAyar, olcek: "Menemen ve İzmir Körfezi, 72 × 72 km. Yükseklik 3,4 kat abartılı.", vurgu: '#0B6E65', vurguKoyu: '#6FD3C7',
        arazi: 'menemen', abart: 3.4, tepe: 1350, aralik: 100, deniz: 1, derinlik: 160, cizgi: 0.22,
        renk: renkler('#A9DFCF', '#D6F2E7', '#FFFFFF', '#04403C', { sig: '#3FB5AB', derin: '#127E75', kaya: '#07504A', kaya2: '#0F7A70', cizgi: '#0F7A70' }),
        kamera: { ...BLOK, yon: 30 },
    },
    'bayburt-ges': {
        ...blokAyar, olcek: "Bayburt çevresi, 90 × 90 km. Yükseklik 3 kat abartılı.", vurgu: '#A34E00', vurguKoyu: '#FFC423',
        arazi: 'bayburt', abart: 3, tepe: 2700, aralik: 250, deniz: 0, derinlik: 100, yer: 640, cizgi: 0.2,
        renk: renkler('#FFC423', '#FFD75A', '#FFF6D8', '#7D3300', { kaya: '#A44B00', kaya2: '#D97A0C', cizgi: '#B25A00' }),
        kamera: { ...BLOK, yon: 24 },
    },
    'arta-kalanlar': {
        ...kesitAyar, olcek: "Türkiye kabartması. Yükseklik 17 kat abartılı.", vurgu: '#1F6B3F', vurguKoyu: '#8FD19E', cizgi: 0.14,
        renk: renkler('#2F7D47', '#86BC72', '#EEF5D6', '#062417', { kaya: '#14452C', cizgi: '#0B2419' }),
        kamera: KESIT,
    },
    'meke-maari': {
        ...blokAyar, olcek: "Meke Maarı ve çevresi, 7 × 7 km. Yükseklik 3 kat abartılı.", vurgu: '#A8412A', vurguKoyu: '#F0A184',
        pinAdi: 'Meke Maarı', arazi: 'meke', abart: 3, tepe: 290, aralik: 10, deniz: 0, derinlik: 20, yer: 970, cizgi: 0.32,
        renk: renkler('#F3DEC8', '#DE9C74', '#B4512F', '#4A1A10', { kaya: '#6B2A1A', kaya2: '#A8412A', cizgi: '#7A3420' }),
        kamera: { ...BLOK, yon: 38, egim: 34 },
    },
    'artemis-ay-inis': {
        ...blokAyar, yerAdi: "Ay'ın güney kutbu", vurgu: '#3A3D47', vurguKoyu: '#D5D7DD',
        olcek: "Ay'ın güney kutbu, 150 × 150 km. Yükseklik 2,1 kat abartılı.",
        arazi: 'ay', abart: 2.1, tepe: 6900, aralik: 500, deniz: 0, derinlik: 100, yer: -300, cizgi: 0, alcakGunes: true,
        renk: renkler('#8E9097', '#B9BBC0', '#F4F4F2', '#08080B', { kaya: '#2A2C33', kaya2: '#3E414B', cizgi: '#FFFFFF' }),
        kamera: { ...BLOK, yon: 18, egim: 40 },
    },
    'her-yerde-ataturk': {
        ...kesitAyar, olcek: "Türkiye kabartması. Yükseklik 17 kat abartılı.", vurgu: '#C8102E', vurguKoyu: '#FF8A98', cizgi: 0.1,
        renk: renkler('#D91A38', '#F0647A', '#FFFFFF', '#56040F', { kaya: '#7A0618', cizgi: '#7A0618' }),
        kamera: { ...KESIT, yon: 12 },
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
            yari: [A.yari[0] / A.yari[1], 1], katA: kat, katB: kat, tabanA: taban, tabanB: taban, kesA: s.kes, kesB: s.kes,
            deniz: s.deniz, denizY: s.deniz ? -taban * kat : 0, dip: s.kes ? -0.05 : -0.2, tepe: (s.tepe - taban) * kat, aralik: s.aralik * kat, derinlik: s.derinlik * kat,
            suSev: -1e5 * kat, esik: A.q * kat * 0.5, cizgi: s.cizgi, suAlfa: s.suAlfa, komsuAlfa: s.komsuAlfa, kenar: s.kenar, zeminGolge: s.zeminGolge, duvar: s.duvar,
            gunesYon: gunes[0], gunesYuk: gunes[1], renk: s.renk, kamera,
        },
    };
}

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
