// Harita katmanı. MapLibre sayfa açılırken paralel yüklenir; yüklenemezse liste görünümü yeterlidir.

import { ogeOlustur, katmanBul, baglantiOzellikleri } from './yardimci.js?v=20261207-20';

const MAPLIBRE_SURUM = '5.24.1';
const MAPLIBRE_JS = `https://cdn.jsdelivr.net/npm/maplibre-gl@${MAPLIBRE_SURUM}/dist/maplibre-gl.js`;
const MAPLIBRE_CSS = `https://cdn.jsdelivr.net/npm/maplibre-gl@${MAPLIBRE_SURUM}/dist/maplibre-gl.css`;

// OpenFreeMap: anahtarsız, ücretsiz altlık. Atıf bilgisi kaynakla birlikte gelir.
export const STILLER = {
    acik: 'https://tiles.openfreemap.org/styles/positron',
    koyu: 'https://tiles.openfreemap.org/styles/dark',
};

// Açılış görünümü her ekranda aynı merkez ve yakınlıktır. Yükleme sırasında gösterilen resimler
// (assets/harita/onizleme-*.webp) bu değerlerle çekilir ve ölçeklenmeden ortalanır; böylece resimden haritaya
// geçişte ne konum ne de yer adları değişir. Değerler değişirse resimler araclar/onizleme.py ile yenilenir.
export const ACILIS = {
    genis: { merkez: [35.25, 39.1], yakinlik: 5.25 },
    dar: { merkez: [35.25, 39.1], yakinlik: 3.65 },
};

// Dar ya da geniş görünüm, yükleme resmini seçen CSS kuralıyla (max-width: 599px) aynı ölçüte göre belirlenir.
const DAR_EKRAN = '(max-width: 599px)';

function acilisGorunumu() {
    const a = window.matchMedia(DAR_EKRAN).matches ? ACILIS.dar : ACILIS.genis;
    return { center: a.merkez, zoom: a.yakinlik };
}

const YUKLEME_SURESI = 15000;

export const YERELLESTIRME = {
    'CooperativeGesturesHandler.WindowsHelpText': 'Yakınlaştırmak için Ctrl + tekerleği kullanın',
    'CooperativeGesturesHandler.MacHelpText': 'Yakınlaştırmak için ⌘ + tekerleği kullanın',
    'CooperativeGesturesHandler.MobileHelpText': 'Haritayı kaydırmak için iki parmak kullanın',
    'NavigationControl.ZoomIn': 'Yakınlaştır',
    'NavigationControl.ZoomOut': 'Uzaklaştır',
    'NavigationControl.ResetBearing': 'Kuzeye döndür',
    'AttributionControl.ToggleAttribution': 'Kaynakları göster',
};

export function kaynakYukle() {
    if (window.maplibregl) return Promise.resolve(window.maplibregl);
    return new Promise((coz, reddet) => {
        const css = document.createElement('link');
        css.rel = 'stylesheet';
        css.href = MAPLIBRE_CSS;
        document.head.append(css);

        const betik = document.createElement('script');
        betik.src = MAPLIBRE_JS;
        betik.async = true;
        betik.onload = () => (window.maplibregl ? coz(window.maplibregl) : reddet(new Error('MapLibre yüklenemedi')));
        betik.onerror = () => reddet(new Error('MapLibre betiği indirilemedi'));
        document.head.append(betik);
    });
}

function geojsonUret(isler, katmanlar) {
    return {
        type: 'FeatureCollection',
        features: isler
            .filter((is) => is.konum)
            .map((is) => ({
                type: 'Feature',
                id: is.sira,
                geometry: { type: 'Point', coordinates: [is.konum.lng, is.konum.lat] },
                properties: { id: is.id, katman: is.katman, renk: katmanBul(katmanlar, is.katman).renk },
            })),
    };
}

function koordinatYaz(lngLat, yakinlik) {
    const enlem = `${Math.abs(lngLat.lat).toFixed(4)}° ${lngLat.lat >= 0 ? 'K' : 'G'}`;
    const boylam = `${Math.abs(lngLat.lng).toFixed(4)}° ${lngLat.lng >= 0 ? 'D' : 'B'}`;
    return `${enlem}  ${boylam}  ·  z ${yakinlik.toFixed(1)}`;
}

// Topluluk çalışmalarında hazırlayanın adı; bağlantısı varsa tıklanabilir.
function yazarSatiri(is) {
    const ad = is.yazarLink
        ? ogeOlustur('a', { href: is.yazarLink, target: '_blank', rel: 'noopener noreferrer', metin: is.yazar })
        : ogeOlustur('span', { metin: is.yazar });
    return ogeOlustur('p', { sinif: 'acilir-yazar' }, [document.createTextNode('Hazırlayan: '), ad]);
}

function acilirIcerik(is, katman) {
    const govde = ogeOlustur('div', { sinif: 'acilir-govde' }, [
        ogeOlustur('div', { sinif: 'is-ust', stil: `--k-renk:${katman.renk}` }, [
            ogeOlustur('span', { sinif: 'nokta', 'aria-hidden': 'true' }),
            ogeOlustur('span', { metin: is.konum && is.konum.etiket ? `${katman.ad} · ${is.konum.etiket}` : katman.ad }),
        ]),
        ogeOlustur('h3', { metin: is.baslik }),
        is.yazar ? yazarSatiri(is) : null,
        is.ozet ? ogeOlustur('p', { metin: is.ozet }) : null,
        is.link ? ogeOlustur('a', { ...baglantiOzellikleri(is), sinif: 'dugme ana kucuk', 'data-is': is.id, metin: 'İncele' }) : null,
    ]);
    return ogeOlustur('div', { sinif: 'acilir' }, [
        is.gorsel ? ogeOlustur('img', { src: is.gorsel, alt: '', width: 800, height: 500, loading: 'lazy' }) : null,
        govde,
    ]);
}

// Her katman için düz renkli bir damla pin: katman rengi dolgu, beyaz kenar ve beyaz iç nokta.
function pinleriUret(katmanlar) {
    const O = 2; // yüksek çözünürlük oranı
    const g = 26, y = 34;
    const pinler = {};
    for (const katman of katmanlar) {
        const tuval = document.createElement('canvas');
        tuval.width = g * O;
        tuval.height = y * O;
        const c = tuval.getContext('2d');
        c.scale(O, O);
        const cx = g / 2, cy = g / 2 - 0.5, r = g / 2 - 2;
        c.beginPath();
        c.arc(cx, cy, r, Math.PI * 0.82, Math.PI * 0.18);
        c.lineTo(cx, y - 2);
        c.closePath();
        c.shadowColor = 'rgba(0, 0, 0, 0.35)';
        c.shadowBlur = 3;
        c.shadowOffsetY = 1;
        c.fillStyle = katman.renk;
        c.fill();
        c.shadowColor = 'transparent';
        c.lineWidth = 1.6;
        c.strokeStyle = '#ffffff';
        c.stroke();
        c.beginPath();
        c.arc(cx, cy, 4.2, 0, Math.PI * 2);
        c.fillStyle = '#ffffff';
        c.fill();
        pinler[`pin-${katman.id}`] = c.getImageData(0, 0, g * O, y * O);
    }
    return { pinler, oran: O };
}

function kumeIcerik(kumeIsleri, katmanlar) {
    const satirlar = kumeIsleri.map((is) => {
        const katman = katmanBul(katmanlar, is.katman);
        const govde = [
            ogeOlustur('span', { sinif: 'nokta', 'aria-hidden': 'true' }),
            ogeOlustur('span', { sinif: 'kume-baslik', metin: is.baslik }),
        ];
        const satir = is.link
            ? ogeOlustur('a', { ...baglantiOzellikleri(is), sinif: 'kume-satir', 'data-is': is.id }, govde)
            : ogeOlustur('div', { sinif: 'kume-satir' }, govde);
        satir.style.setProperty('--k-renk', katman.renk);
        return ogeOlustur('li', {}, satir);
    });
    return ogeOlustur('div', { sinif: 'acilir kume' }, [
        ogeOlustur('p', { sinif: 'kume-ust', metin: `Bu konumda ${kumeIsleri.length} kayıt` }),
        ogeOlustur('ul', {}, satirlar),
    ]);
}

export async function haritaBaslat({ kap, durum, katmanlar, isler, acikKatmanlar, koyu, yavas }) {
    const maplibregl = await kaynakYukle();

    const harita = new maplibregl.Map({
        container: kap,
        style: koyu ? STILLER.koyu : STILLER.acik,
        ...acilisGorunumu(),
        cooperativeGestures: true,
        attributionControl: { compact: true },
        locale: YERELLESTIRME,
        dragRotate: false,
        pitchWithRotate: false,
    });
    harita.touchZoomRotate.disableRotation();
    // Altlık stilinde eksik bir simge olursa boş bir görselle tamamlanır.
    harita.on('styleimagemissing', (olay) => {
        if (!harita.hasImage(olay.id)) harita.addImage(olay.id, { width: 1, height: 1, data: new Uint8Array(4) });
    });
    harita.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    harita.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');

    // Yükleme uzarsa liste görünümüne yönlendiren not gösterilir; harita geç açılırsa not kaldırılır.
    await new Promise((coz) => {
        const sure = setTimeout(() => yavas && yavas(), YUKLEME_SURESI);
        harita.once('load', () => {
            clearTimeout(sure);
            coz();
        });
    });

    let pinSeti = null;
    try {
        pinSeti = pinleriUret(katmanlar);
    } catch (hata) {
        console.warn('[GeoRehber] Pin simgesi hazırlanamadı, noktalar daire olarak gösteriliyor.', hata);
    }

    const tumVeri = geojsonUret(isler, katmanlar);
    const isHaritasi = new Map(isler.map((is) => [is.id, is]));
    let acik = acikKatmanlar;
    let acilir = null;

    // Açık katmanlardaki noktalar. Aynı yerdeki işler kümelenir ve sayısıyla gösterilir.
    function gorunenVeri() {
        return { type: 'FeatureCollection', features: tumVeri.features.filter((f) => acik.has(f.properties.katman)) };
    }

    // Yer adlarını mümkünse Türkçe gösterir.
    function adlariTurkcelestir() {
        for (const katman of harita.getStyle().layers) {
            if (katman.type !== 'symbol') continue;
            const alan = harita.getLayoutProperty(katman.id, 'text-field');
            if (alan && JSON.stringify(alan).includes('name:latin')) {
                harita.setLayoutProperty(katman.id, 'text-field', ['coalesce', ['get', 'name:tr'], ['get', 'name:latin'], ['get', 'name']]);
            }
        }
    }

    // Koyu altlıkta kara, deniz, sınırlar ve yer adları birbirinden ayrılsın diye renkler açılır.
    const KOYU_RENKLER = [
        ['background', 'background-color', '#1f2329'],
        ['water', 'fill-color', '#0b1118'],
        ['waterway', 'line-color', '#0b1118'],
        ['landuse_park', 'fill-color', '#232a2a'],
        ['landcover_wood', 'fill-color', '#232a2a'],
        ['boundary_country_z0-4', 'line-color', '#5d6670'],
        ['boundary_country_z5-', 'line-color', '#5d6670'],
        ['boundary_state', 'line-color', '#454c55'],
        ['water_name', 'text-color', '#5f7c96'],
        ['water_name', 'text-halo-color', 'rgba(0,0,0,0)'],
        ['highway_name_other', 'text-color', '#8a9199'],
        ['highway_name_motorway', 'text-color', '#8a9199'],
    ];
    const KOYU_YER_ADLARI = ['place_other', 'place_suburb', 'place_village', 'place_town', 'place_city', 'place_city_large',
        'place_state', 'place_country_other', 'place_country_minor', 'place_country_major'];

    function koyuRenkleriUygula() {
        if (!koyu) return;
        const ayarla = (id, ozellik, deger) => {
            if (harita.getLayer(id)) harita.setPaintProperty(id, ozellik, deger);
        };
        KOYU_RENKLER.forEach(([id, ozellik, deger]) => ayarla(id, ozellik, deger));
        KOYU_YER_ADLARI.forEach((id) => {
            ayarla(id, 'text-color', id.startsWith('place_country') ? '#c9d0d8' : '#aab2bb');
            ayarla(id, 'text-halo-color', 'rgba(10,12,16,0.85)');
        });
    }

    function katmanlariEkle() {
        adlariTurkcelestir();
        koyuRenkleriUygula();
        const tekil = ['!', ['has', 'point_count']];
        const kume = ['has', 'point_count'];
        if (!harita.getSource('isler')) {
            harita.addSource('isler', {
                type: 'geojson',
                data: gorunenVeri(),
                cluster: true,
                clusterRadius: 10,
                clusterMaxZoom: 18,
                maxzoom: 19,
            });
        }
        if (!harita.getLayer('isler-hale')) {
            harita.addLayer({
                id: 'isler-hale',
                type: 'circle',
                source: 'isler',
                filter: tekil,
                paint: { 'circle-radius': pinSeti ? 7 : 14, 'circle-color': ['get', 'renk'], 'circle-opacity': 0.28, 'circle-blur': 0.4 },
            });
        }
        if (pinSeti) {
            for (const [ad, veri] of Object.entries(pinSeti.pinler)) {
                if (!harita.hasImage(ad)) harita.addImage(ad, veri, { pixelRatio: pinSeti.oran });
            }
        }
        if (!harita.getLayer('isler-nokta')) {
            harita.addLayer(
                pinSeti
                    ? {
                          id: 'isler-nokta',
                          type: 'symbol',
                          source: 'isler',
                          filter: tekil,
                          layout: {
                              'icon-image': ['concat', 'pin-', ['get', 'katman']],
                              'icon-anchor': 'bottom',
                              // Tıklanabilir kalması için yerleşim dizinine eklenir; alttaki yer adları pinin altından çekilir.
                              'icon-allow-overlap': true,
                          },
                      }
                    : {
                          id: 'isler-nokta',
                          type: 'circle',
                          source: 'isler',
                          filter: tekil,
                          paint: {
                              'circle-radius': 6.5,
                              'circle-color': ['get', 'renk'],
                              'circle-stroke-width': 2,
                              'circle-stroke-color': koyu ? '#0c0c0c' : '#ffffff',
                          },
                      }
            );
        }
        if (!harita.getLayer('kume-hale')) {
            harita.addLayer({
                id: 'kume-hale',
                type: 'circle',
                source: 'isler',
                filter: kume,
                paint: { 'circle-radius': 20, 'circle-color': '#279087', 'circle-opacity': 0.2 },
            });
        }
        if (!harita.getLayer('kume-daire')) {
            harita.addLayer({
                id: 'kume-daire',
                type: 'circle',
                source: 'isler',
                filter: kume,
                paint: {
                    'circle-radius': 14,
                    'circle-color': '#004AAD',
                    'circle-stroke-width': 3,
                    'circle-stroke-color': '#279087',
                },
            });
        }
        if (!harita.getLayer('kume-sayi')) {
            harita.addLayer({
                id: 'kume-sayi',
                type: 'symbol',
                source: 'isler',
                filter: kume,
                layout: {
                    'text-field': ['get', 'point_count_abbreviated'],
                    'text-font': ['Noto Sans Regular'],
                    'text-size': 12,
                    'text-allow-overlap': true,
                    'text-ignore-placement': true,
                },
                paint: { 'text-color': '#ffffff' },
            });
        }
    }

    // Pinin ucu konumdadır; pencere pinin başına göre hizalanır.
    const PIN_OFSET = {
        top: [0, 6], 'top-left': [0, 6], 'top-right': [0, 6],
        bottom: [0, -36], 'bottom-left': [0, -36], 'bottom-right': [0, -36],
        left: [14, -18], right: [-14, -18], center: [0, -18],
    };

    function acilirAc(konum, icerik, ofset = 14) {
        if (acilir) acilir.remove();
        const dar = kap.clientWidth < 600;
        acilir = new maplibregl.Popup({
            maxWidth: 'min(280px, 80vw)',
            offset: ofset,
            focusAfterOpen: false,
            anchor: dar ? 'bottom' : undefined,
        })
            .setLngLat(konum)
            .setDOMContent(icerik);
        // Dar ekranda nokta ekranın alt kısmına alınır; pencere noktanın üstünde, arama kutusunun altında tamamen görünür.
        const asagi = dar ? Math.max(60, Math.min(kap.clientHeight / 2 - 70, 260)) : 60;
        harita.easeTo({ center: konum, offset: [0, asagi], duration: 450 });
        acilir.addTo(harita);
    }

    function acilirGoster(is) {
        acilirAc([is.konum.lng, is.konum.lat], acilirIcerik(is, katmanBul(katmanlar, is.katman)), pinSeti ? PIN_OFSET : 14);
    }

    async function kumeGoster(oznitelik, konum) {
        const kaynak = harita.getSource('isler');
        const yapraklar = await kaynak.getClusterLeaves(oznitelik.cluster_id, 50, 0);
        const kumeIsleri = yapraklar.map((f) => isHaritasi.get(f.properties.id)).filter(Boolean);
        if (kumeIsleri.length) acilirAc(konum, kumeIcerik(kumeIsleri, katmanlar));
    }

    katmanlariEkle();

    harita.on('click', 'isler-nokta', (olay) => {
        const is = isHaritasi.get(olay.features[0].properties.id);
        if (is) acilirGoster(is);
    });
    harita.on('click', 'kume-daire', (olay) => {
        const oge = olay.features[0];
        kumeGoster(oge.properties, oge.geometry.coordinates).catch((hata) => console.error('[GeoRehber] Küme açılamadı.', hata));
    });
    for (const katman of ['isler-nokta', 'kume-daire']) {
        harita.on('mouseenter', katman, () => (harita.getCanvas().style.cursor = 'pointer'));
        harita.on('mouseleave', katman, () => (harita.getCanvas().style.cursor = ''));
    }

    if (durum) {
        const merkezYaz = () => (durum.textContent = koordinatYaz(harita.getCenter(), harita.getZoom()));
        merkezYaz();
        harita.on('moveend', merkezYaz);
        harita.on('mousemove', (olay) => (durum.textContent = koordinatYaz(olay.lngLat, harita.getZoom())));
        harita.getCanvasContainer().addEventListener('mouseleave', merkezYaz);
    }

    return {
        filtrele(yeni) {
            acik = yeni;
            const kaynak = harita.getSource('isler');
            if (kaynak) kaynak.setData(gorunenVeri());
            if (acilir) acilir.remove();
        },
        temaDegistir(yeniKoyu) {
            if (yeniKoyu === koyu) return;
            koyu = yeniKoyu;
            harita.once('style.load', katmanlariEkle);
            harita.setStyle(koyu ? STILLER.koyu : STILLER.acik, { diff: false });
        },
        goster(id) {
            const is = isHaritasi.get(id);
            if (!is || !is.konum) return;
            kap.scrollIntoView({ behavior: 'smooth', block: 'center' });
            acilirGoster(is);
        },
    };
}
