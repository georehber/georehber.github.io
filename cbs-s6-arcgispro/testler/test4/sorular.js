/* Test 4: CBS Uzmani (Seviye 6) ArcGIS Pro deneme 4 - soru, yontem ve cevap verisi
   Yapi Test 1-3 ile ayni: once + yontemler[{ad, not, adimlar}] + sonra; tek yontemde sadece adimlar.
   Calisma alani Antalya. Veriler acik kaynaklardan (OSM, geoBoundaries, Copernicus DEM, ESA WorldCover, GDW, TUIK) hazirlandi. */
window.TESTLER_VERI = window.TESTLER_VERI || {};
window.TESTLER_VERI.test4 = {
kok: "veri/CBS_S6_ArcGISPro_deneme4_veri/",
indir: "indir/test4/",
tumZip: {dosya: "CBS_S6_ArcGISPro_deneme4_veri.zip", boyut: "22 MB"},
kaynaklar: [
  ["OpenStreetMap", "Aday alanlar, konut alanları, yollar, plajlar, antik kent konumları · © OpenStreetMap katkıda bulunanlar", "ODbL 1.0", "https://www.openstreetmap.org/copyright"],
  ["geoBoundaries gbOpen TUR ADM1 / ADM2", "İl ve ilçe sınırları; kıyı çizgisi ilçe sınırlarından türetildi", "CC BY-SA 2.0 / ODbL 1.0", "https://www.geoboundaries.org"],
  ["Global Dam Watch (GDW) v1.0", "Soru 2'deki baraj servisi · Lehner ve diğerleri, 2024", "CC BY 4.0", "https://www.globaldamwatch.org"],
  ["Copernicus DEM GLO-30 / GLO-90", "Yükseklik rasterları bu veriden kesildi · © DLR e.V. 2010-2014 ve © Airbus Defence and Space GmbH 2014-2018, Avrupa Birliği ve ESA tarafından COPERNICUS kapsamında sağlanmıştır", "Copernicus DEM lisansı (ücretsiz, atıf zorunlu)", "https://dataspace.copernicus.eu"],
  ["ESA WorldCover 10 m 2021 v200", "Arazi örtüsü · © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium", "CC BY 4.0", "https://esa-worldcover.org"],
  ["TÜİK ADNKS 2024 / 2025", "İlçe nüfusları", "TÜİK açık istatistik", "https://data.tuik.gov.tr"]
],
sinav: {ad: "CBS Uzmanı (Seviye 6) ArcGIS Pro Uygulama Denemesi 4", dk: 150, gecme: 8},
sorular: [
{
  n: 1, ad: "Güneş enerjisi santrali için yer seçimi", by: "BY.6 / BY.7", kritik: true, dk: 20, klasor: "soru01_ges",
  dosyalar: ["aday_alanlar.shp", "yollar.shp", "konut_alanlari.shp", "yukseklik.tif"],
  soru: `Antalya'nın kuzeyindeki Korkuteli - Döşemealtı platosunda güneş enerjisi santrali (GES) kurulacaktır. aday_alanlar.shp içinden aşağıdaki dört koşulu birlikte sağlayanları bulunuz:
  - Alanın ortalama eğimi 5°'den az olacak (eğimi yukseklik.tif'ten siz üreteceksiniz),
  - Yollardan en az birine 1 km veya daha yakın olacak,
  - Konut alanlarına 300 m'den yakın olmayacak,
  - Alanı 2 hektardan büyük olacak.
Sonucu cevap.shp adıyla kaydediniz.

Koordinat sistemi: TUREF / TM30 (EPSG:5254), birim metre.`,
  once: [
    {t: "Eğim rasterı üret", s: "Spatial Analyst Tools > Surface > <b>Slope</b>", kv: [["Input raster", "yukseklik.tif"], ["Output raster", "egim.tif"], ["Output measurement", "Degree"]], h: "Percent rise seçersen değerler yüzde olur ve 5 eşiği başka anlama gelir."},
    {t: "Her aday alanın ortalama eğimini hesapla", s: "Spatial Analyst Tools > Zonal > <b>Zonal Statistics as Table</b>", kv: [["Input raster or feature zone data", "aday_alanlar"], ["Zone field", "aday_id"], ["Input value raster", "egim.tif"], ["Output table", "egim_ort"], ["Statistics type", "Mean"]], h: "Tabloda her aday_id için MEAN alanı ortalama eğimdir. 97 satır çıkmalı."},
    {t: "Ortalamayı katmana ekle", s: "Data Management > Joins and Relates > <b>Join Field</b>", kv: [["Input Table", "aday_alanlar"], ["Input Join Field", "aday_id"], ["Join Table", "egim_ort"], ["Join Table Field", "aday_id"], ["Transfer Fields", "MEAN"]], h: "Add Join da olur; Join Field alanı kalıcı ekler, sonraki seçimlerde alan adı kısa kalır."},
    {t: "Eğim koşulunu uygula", s: "<b>Select By Attributes</b>: New selection. Where satırında: MEAN, <b>is less than</b>, 5.", h: "Seçili: 84 alan."}
  ],
  yontemler: [
    {ad: "Select By Location (art arda)", not: "Mesafe koşullarını seçimi daraltarak uygular.", adimlar: [
      {t: "Yola yakın olanlarla daralt", s: "Map > <b>Select By Location</b>", kv: [["Input Features", "aday_alanlar"], ["Relationship", "Within a distance"], ["Selecting Features", "yollar"], ["Search Distance", "1000 Meters"], ["Selection type", "Select subset from the current selection"]], h: "Kalan: 67 alan."},
      {t: "Konuta yakın olanları çıkar", s: "<b>Select By Location</b>", kv: [["Input Features", "aday_alanlar"], ["Relationship", "Within a distance"], ["Selecting Features", "konut_alanlari"], ["Search Distance", "300 Meters"], ["Selection type", "Remove from the current selection"]], h: "Kalan: 21 alan."}
    ]},
    {ad: "Buffer + Select By Location", not: "Tamponları ayrı katman olarak üretir.", adimlar: [
      {t: "Tamponları oluştur", s: "Analysis > <b>Buffer</b> iki kez:", kv: [["yollar", "1000 Meters, Dissolve all > yol_1km"], ["konut_alanlari", "300 Meters, Dissolve all > konut_300m"]]},
      {t: "Yol tamponuyla daralt", s: "<b>Select By Location</b>: aday_alanlar, <b>Intersect</b>, yol_1km, <b>Select subset from the current selection</b>."},
      {t: "Konut tamponuna değenleri çıkar", s: "<b>Select By Location</b>: aday_alanlar, <b>Intersect</b>, konut_300m, <b>Remove from the current selection</b>.", h: "Kalan: 21 alan."}
    ]}
  ],
  sonra: [
    {t: "Alan koşulunu ekle", s: "<b>Add Field</b>: alan_m2, Double > <b>Calculate Geometry</b>: Area, Square meters. Sonra <b>Select By Attributes</b>, <b>Select subset from the current selection</b>: alan_m2 <b>is greater than</b> 20000.", h: "Kalan: 10 alan."},
    {t: "cevap.shp olarak kaydet", s: "aday_alanlar > Data > <b>Export Features</b> > <b>cevap.shp</b>."}
  ],
  kontroller: [
    {soru: "Ortalama eğimi 5°'den az aday sayısı", tip: "sayi", dogru: [84], ipucu: "Eğimi Degree olarak üret; ortalamayı her aday için ayrı al."},
    {soru: "cevap.shp kaç kayıt içeriyor?", tip: "sayi", dogru: [10]},
    {soru: "Seçilen alanların toplam alanı", tip: "sayi", dogru: [159.11], tol: 1.6, birim: "hektar", ipucu: "alan_m2 toplamını 10.000'e böl."}
  ]
},
{
  n: 2, ad: "Web servisinden vektör veri alma", by: "BY.8", kritik: true, dk: 10, klasor: "soru02_servis",
  dosyalar: ["il_siniri.shp"],
  soru: `Aşağıdaki adreste dünya barajlarını içeren herkese açık bir ArcGIS detay (feature) servisi vardır:
https://services8.arcgis.com/oTalEaSXAuyNT7xf/arcgis/rest/services/GDW_v1_epsilon_gdb/FeatureServer/0
Servisi haritaya ekleyiniz. Antalya il sınırı (il_siniri.shp) içinde kalan barajları cevap.shp olarak kaydediniz.
Antalya'daki baraj sayısını, toplam rezervuar kapasitesini (CAP_MCM, milyon m³) ve kapasitesi en büyük barajın adını cevap.txt dosyasına yazınız.`,
  adimlar: [
    {t: "Servisi ekle", s: "Map > Add Data > <b>Data From Path</b>. Path kutusuna adresi yapıştır > Add.", kopya: ["https://services8.arcgis.com/oTalEaSXAuyNT7xf/arcgis/rest/services/GDW_v1_epsilon_gdb/FeatureServer/0"], h: "Adresin sonundaki /0 servisin ilk katmanıdır (Dam locations). Katman dünyadaki 41.000'den fazla barajı içerir; harita yaklaştıkça noktalar gelir."},
    {t: "il_siniri'ni ekle", s: "Map > <b>Add Data</b> ile il_siniri.shp'yi ekle."},
    {t: "Antalya'dakileri seç", s: "Map > <b>Select By Location</b>", kv: [["Input Features", "Dam locations"], ["Relationship", "Intersect"], ["Selecting Features", "il_siniri"], ["Selection type", "New selection"]], h: "Seçili kayıt sayısı tablonun altında yazar."},
    {t: "Yerel kopya al", s: "Dam locations > Data > <b>Export Features</b> > <b>cevap.shp</b>.", h: "Servisteki veri sunucuda durur; dışa aktarınca bilgisayarına kaydedilir ve servis kapansa da elinde kalır."},
    {t: "Kapasiteyi incele", s: "cevap tablosunda CAP_MCM sütununa sağ tık > <b>Sort Descending</b>: ilk satır en büyük barajdır. Sütuna sağ tık > <b>Statistics</b>: Sum toplam kapasitedir.", h: "Bazı barajların adı (DAM_NAME) boştur; en büyük barajın adı doludur."},
    {t: "cevap.txt'ye yaz", s: "Üç bilgiyi yaz.", kopya: ["Baraj sayısı: ___, toplam kapasite: ___ milyon m³, en büyük: ___"]}
  ],
  kontroller: [
    {soru: "Antalya il sınırındaki baraj sayısı", tip: "sayi", dogru: [12], ipucu: "Sadece ekrandaki noktalar değil, il sınırına göre konumla seç."},
    {soru: "Toplam kapasite", tip: "sayi", dogru: [823.8], tol: 1, birim: "milyon m³"},
    {soru: "Kapasitesi en büyük baraj", tip: "metin", dogru: ["Dim", "Dim Barajı", "Dim Baraji"], ipucu: "CAP_MCM'ye göre büyükten küçüğe sırala."}
  ]
},
{
  n: 3, ad: "Kıyı uzunluğu ve plaj yoğunluğu endeksi", by: "BY.4 + BY.10", kritik: true, dk: 15, klasor: "soru03_kiyi",
  dosyalar: ["ilceler.shp", "kiyi_cizgisi.shp", "plajlar.shp"],
  soru: `Antalya'nın ilçeleri (ilceler.shp), kıyı çizgisi (kiyi_cizgisi.shp) ve plajları (plajlar.shp) verilmiştir. Kıyı çizgisi ilçelere bölünmemiştir.
Her ilçenin kıyı uzunluğunu (km) hesaplayınız. Kıyısı olan ilçeler için 10 km kıyıya düşen plaj sayısını bulunuz.
Kıyısı olan ilçe sayısını, toplam kıyı uzunluğunu, endeksi en yüksek ve en düşük ilçeyi cevap.txt dosyasına yazınız. Kıyı ilçelerini endekse göre 5 sınıflı tematik haritada gösteriniz.`,
  once: [
    {t: "Verileri aç", s: "Map > <b>Add Data</b> ile üç katmanı ekle.", h: "Kıyı çizgisi ilçe sınırlarının denize bakan kenarıdır; bu yüzden ilçe poligonlarıyla tam çakışır."}
  ],
  yontemler: [
    {ad: "Intersect + Summary Statistics", not: "Çizgiyi ilçelere böler, sonra ilçe başına uzunluğu toplar.", adimlar: [
      {t: "Kıyıyı ilçelere böl", s: "Analysis > <b>Pairwise Intersect</b>", kv: [["Input Features", "kiyi_cizgisi, ilceler"], ["Output Feature Class", "kiyi_ilce"]], h: "Çıktıyı geodatabase'e yazarsan Shape_Length alanı metre olarak hazırdır."},
      {t: "İlçe başına topla", s: "Analysis > <b>Summary Statistics</b>", kv: [["Input Table", "kiyi_ilce"], ["Output Table", "kiyi_ozet"], ["Statistics Field(s)", "Shape_Length, Sum"], ["Case field", "ilce_adi"]], h: "SUM_Shape_Length metredir; km için 1.000'e böl."}
    ]},
    {ad: "Summarize Within", not: "Her ilçenin içindeki çizgi uzunluğunu tek araçla toplar.", adimlar: [
      {t: "Kıyı uzunluğunu topla", s: "Analysis > Tools > <b>Summarize Within</b>", kv: [["Input Polygons", "ilceler"], ["Input Summary Features", "kiyi_cizgisi"], ["Output Feature Class", "ilce_kiyi"], ["Keep all input polygons", "işaretli"], ["Add shape summary attributes", "işaretli, Length Unit Kilometers"]], h: "sum_Length_KILOMETERS alanı ilçenin kıyı uzunluğudur. Çıktı adını uzantısız yaz."}
    ]}
  ],
  sonra: [
    {t: "Plajları say", s: "<b>Summarize Within</b>: Input Polygons ilceler, Input Summary Features plajlar, Output ilce_plaj.", h: "Point_Count her ilçedeki plaj sayısıdır. Spatial Join (Join one to one, Keep all) de aynı sayıyı Join_Count alanında verir."},
    {t: "Tabloları birleştir", s: "Kıyı uzunluğu ve plaj sayısı aynı katmanda olsun: ilce_plaj'a <b>Join Field</b> ile kıyı uzunluğu alanını ilce_adi üzerinden ekle.", h: "Hangi yöntemi kullandıysan o tablodaki km ya da metre alanını taşı."},
    {t: "Endeksi hesapla", s: "Kıyısı olanları seç: Select By Attributes, kıyı alanı <b>is greater than</b> 0. <b>Add Field</b>: plaj_10km, Double > <b>Calculate Field</b> (km alanı ile):", kopya: ["!Point_Count! / (!kiyi_km! / 10)"], h: "Alan adları sende farklı olabilir; ifade kutusunda listeden çift tıklayarak ekle. Kıyısı olmayan ilçede payda 0 olur, o yüzden önce seçim yap.", uyari: "Double seç; Long seçersen ondalıklar kaybolur."},
    {t: "Tematik harita", s: "Kıyı ilçelerini Definition Query ile ayrı katman yap (kıyı alanı > 0). <b>Symbology</b>: Graduated Colors, Field plaj_10km, 5 sınıf."}
  ],
  kontroller: [
    {soru: "Kıyısı olan ilçe sayısı", tip: "sayi", dogru: [12]},
    {soru: "Toplam kıyı uzunluğu", tip: "sayi", dogru: [655.3], tol: 3, birim: "km"},
    {soru: "10 km kıyıya düşen plaj sayısı en yüksek ilçe", tip: "metin", dogru: ["Serik"], ipucu: "Değeri yaklaşık 9,9."},
    {soru: "En düşük ilçe", tip: "metin", dogru: ["Kumluca"]}
  ]
},
{
  n: 4, ad: "Derece-dakika-saniye koordinatları ve alan bozulması", by: "BY.2 + BY.3", kritik: true, dk: 15, klasor: "soru04_koordinat",
  dosyalar: ["antik_kentler.xlsx", "ilceler.shp"],
  soru: `antik_kentler.xlsx, Antalya'daki 16 antik kentin coğrafi koordinatlarını derece-dakika-saniye olarak içerir (ör. 36°56'26.0"N). ilceler.shp TUREF / TM30 sistemindedir.
a) Tablodaki kentleri nokta katmanına çevirip TUREF / TM30 sistemine dönüştürünüz. Aspendos'un X ve Y koordinatlarını (metre) ve Kaş ilçesi sınırları içinde kalan antik kent sayısını yazınız.
b) Antalya'nın toplam alanını (19 ilçenin toplamı) TUREF / TM30 ve WGS 1984 Web Mercator sistemlerinde km² olarak hesaplayınız. Web Mercator'daki alanın yüzde kaç büyük çıktığını yazınız.`,
  once: [
    {t: "Tabloyu ekle", s: "antik_kentler.xlsx'i ekle ve <b>kentler$</b> sayfasını seç.", h: "enlem ve boylam alanları metin; içlerinde derece, dakika ve saniye işaretleri var. Bu haliyle XY Table To Point ile noktaya çevrilemez."}
  ],
  adimlar: [
    {t: "Metin koordinatı noktaya çevir", s: "Data Management Tools > Projections and Transformations > <b>Convert Coordinate Notation</b>", kv: [["Input Table", "kentler$"], ["Output Feature Class", "kent_wgs"], ["X Field (Longitude, UTM, MGRS, USNG, GARS, GEOREF)", "boylam"], ["Y Field (Latitude)", "enlem"], ["Input Coordinate Format", "DMS 2 Fields"], ["Output Coordinate Format", "DD 2 Fields"], ["Spatial Reference", "GCS WGS 1984"]], h: "Araç enlem ve boylamı ayrı alanlarda derece-dakika-saniye olarak okur ve WGS 84 noktası üretir."},
    {t: "TUREF / TM30'a dönüştür", s: "<b>Project</b>: Input kent_wgs, Output kent_tm30, Output Coordinate System <b>TUREF TM30 (5254)</b>.", h: "Pro bir coğrafi dönüşüm önerirse önerileni bırak; WGS 84 ile TUREF arasındaki fark bu iş için metrenin altındadır."},
    {t: "Aspendos koordinatı", s: "kent_tm30 tablosunda <b>Add Field</b>: x, y (Double) > <b>Calculate Geometry</b>: Point x-coordinate ve Point y-coordinate.", h: "X 600.000 civarında, Y 4.090.000 civarında olmalı."},
    {t: "Kaş'takileri say", s: "ilceler'de <b>Select By Attributes</b>: ilce_adi <b>is equal to</b> Kaş. Sonra <b>Select By Location</b>: kent_tm30, Intersect, ilceler (sadece seçili Kaş kullanılır)."},
    {t: "İki sistemde alan", s: "ilceler tablosunda <b>Add Field</b> iki kez: alan_tm, alan_wm (Double). alan_tm > <b>Calculate Geometry</b>: Area, <b>Square kilometers</b>, Coordinate System katmanın kendi sistemi. alan_wm > aynı ayar, Coordinate System <b>WGS 1984 Web Mercator (auxiliary sphere)</b>.", h: "Her sütuna sağ tık > Statistics > Sum. Calculate Geometry'de koordinat sistemini değiştirmek veriyi dönüştürmeden alanı o sistemde hesaplar."},
    {t: "Farkı hesapla", s: "Fark (%) = (Web Mercator toplamı / TM30 toplamı - 1) x 100.", h: "Web Mercator ekvatordan uzaklaştıkça alanı büyütür; 37° enlemde büyüme yaklaşık 1 / cos²(37°) kadardır."},
    {t: "cevap.txt'ye yaz", s: "Değerleri yaz.", kopya: ["Aspendos X: ___, Y: ___\nKaş'taki antik kent: ___\nAlan TM30: ___ km², Web Mercator: ___ km², fark: %___"]}
  ],
  kontroller: [
    {soru: "Aspendos X (TUREF / TM30)", tip: "sayi", dogru: [604201.96], tol: 2, birim: "m", ipucu: "Derece değeri çıktıysa Calculate Geometry'de koordinat sistemini değiştirmişsin."},
    {soru: "Aspendos Y (TUREF / TM30)", tip: "sayi", dogru: [4090553.30], tol: 2, birim: "m"},
    {soru: "Kaş ilçesindeki antik kent sayısı", tip: "sayi", dogru: [2]},
    {soru: "Web Mercator'da alan kaç yüzde büyük?", tip: "sayi", dogru: [56.24], tol: 0.3, birim: "%", ipucu: "TM30 toplamı yaklaşık 20.335 km², Web Mercator toplamı yaklaşık 31.771 km²."}
  ]
},
{
  n: 5, ad: "Orman yangını risk haritası", by: "BY.3", kritik: true, dk: 20, klasor: "soru05_yangin",
  dosyalar: ["yukseklik.tif", "arazi_ortusu.tif"],
  soru: `yukseklik.tif ve arazi_ortusu.tif, Kemer - Olimpos arasındaki 20 x 20 km'lik bir alana aittir (30 m hücre). Arazi örtüsü kodları: 10 ağaç, 20 çalı, 30 otlak, 40 tarım, 50 yapı, 60 çıplak alan, 90 sulak alan. Deniz hücreleri NoData'dır.
Aşağıdaki tablolara göre üç katmanı 1-5 puana çeviriniz:
  - Eğim (derece): 0-10: 1, 10-20: 2, 20-30: 3, 30-40: 4, 40 üzeri: 5
  - Bakı: düz (-1) ve kuzey (0-45, 315-360): 1, doğu (45-135): 3, güney (135-225): 5, batı (225-315): 4
  - Arazi örtüsü: ağaç 5, çalı 4, otlak 3, tarım 2, yapı / çıplak / sulak 1
Risk = 40 x örtü + 35 x eğim + 25 x bakı olsun (100-500 arası). Riski 400 ve üzeri olan alanı km² olarak ve kara alanına oranını yüzde olarak bulunuz.`,
  adimlar: [
    {t: "Eğim ve bakı üret", s: "Spatial Analyst Tools > Surface > <b>Slope</b> (Output measurement <b>Degree</b>) > egim. Aynı yerden <b>Aspect</b> > baki.", h: "Bakı 0-360 derece arası değer verir; düz hücreler -1 olur."},
    {t: "Eğimi puanla", s: "Spatial Analyst Tools > Reclass > <b>Reclassify</b>: Input egim, Reclass field Value. Tabloyu soruya göre doldur:", kv: [["0 - 10", "1"], ["10 - 20", "2"], ["20 - 30", "3"], ["30 - 40", "4"], ["40 - 90", "5"]], h: "Classify düğmesiyle 5 sınıf açıp sınırları elle yaz. Çıktı: egim_p."},
    {t: "Bakıyı puanla", s: "<b>Reclassify</b>: Input baki. Satırlar:", kv: [["-1 - 0", "1"], ["0 - 45", "1"], ["45 - 135", "3"], ["135 - 225", "5"], ["225 - 315", "4"], ["315 - 360", "1"]], h: "Kuzey iki parçadır (0-45 ve 315-360); ikisine de 1 ver. Çıktı: baki_p."},
    {t: "Arazi örtüsünü puanla", s: "<b>Reclassify</b>: Input arazi_ortusu.tif, Reclass field Value. Her kodun yanına puanını yaz:", kv: [["10", "5"], ["20", "4"], ["30", "3"], ["40", "2"], ["50, 60, 90", "1"]], h: "Çıktı: ortu_p. Deniz NoData olduğu için risk de denizde NoData kalır."},
    {t: "Ağırlıklı toplam", s: "Spatial Analyst Tools > Map Algebra > <b>Raster Calculator</b>:", kopya: ["40 * \"ortu_p\" + 35 * \"egim_p\" + 25 * \"baki_p\""], h: "Ağırlıkları 0,40 / 0,35 / 0,25 yerine 40 / 35 / 25 yazınca sonuç tam sayı olur ve 400 eşiğinde yuvarlama sorunu çıkmaz. Çıktı: risk."},
    {t: "400 ve üzerini say", s: "risk katmanına sağ tık > <b>Attribute Table</b>. <b>Select By Attributes</b>: Value <b>is greater than or equal to</b> 400. Count sütununa sağ tık > Statistics > Sum.", h: "Alan = Count toplamı x 900 / 1.000.000 km². Oran için tüm satırların Count toplamını payda yap (kara hücreleri). Tablo yoksa Build Raster Attribute Table çalıştır."},
    {t: "cevap.txt'ye yaz", s: "İki değeri yaz.", kopya: ["Yüksek risk: ___ km², kara alanına oran: %___"]}
  ],
  kontroller: [
    {soru: "Riski 400 ve üzeri alan", tip: "sayi", dogru: [70.64], tol: 1.5, birim: "km²", ipucu: "Çok farklıysa Reclassify tablolarını ve eğimin Degree olduğunu kontrol et."},
    {soru: "Kara alanına oranı", tip: "sayi", dogru: [22.97], tol: 0.5, birim: "%"}
  ]
},
{
  n: 6, ad: "Lisans ve kurulum bilgisi", by: "Genel", kritik: false, dk: 5, klasor: null, veriNot: "Bu soru için veri yok; kendi bilgisayarında çözülür.",
  dosyalar: [],
  soru: `Kullandığınız bilgisayarda aşağıdaki bilgileri bulunuz ve cevap.txt dosyasına yazınız:
  - ArcGIS Pro lisans seviyesi (Basic, Standard veya Advanced)
  - Spatial Analyst uzantısının açık olup olmadığı
  - Bilgisayarın toplam bellek (RAM) miktarı
  - ArcGIS Pro'nun kurulu olduğu klasör`,
  adimlar: [
    {t: "Lisans seviyesi ve uzantılar", s: "Project sekmesi > <b>Licensing</b>. Üstte lisans seviyesi, altta Esri Extensions listesinde her uzantının durumu yazar.", h: "Spatial Analyst kapalıysa bu testteki eğim, bölge istatistiği ve hidroloji araçları çalışmaz."},
    {t: "Bellek", s: "Ctrl + Shift + Esc > <b>Görev Yöneticisi</b> > Performans > <b>Bellek</b>. Sağ üstte toplam bellek yazar.", h: "Başka yol: Ayarlar > Sistem > Hakkında > Yüklü RAM."},
    {t: "Kurulum klasörü", s: "Analysis sekmesi > Python > <b>Python Window</b>. Aşağıdaki satırı yazıp Enter'a bas:", kopya: ["arcpy.GetInstallInfo()['InstallDir']"], h: "Genelde C:\\Program Files\\ArcGIS\\Pro\\ çıkar. Başka yol: masaüstündeki ArcGIS Pro kısayoluna sağ tık > Dosya konumunu aç."},
    {t: "cevap.txt'ye yaz", s: "Dört bilgiyi alt alta yaz.", kopya: ["Lisans: ___\nSpatial Analyst: ___\nRAM: ___ GB\nKurulum klasörü: ___"]}
  ],
  gorsel: true,
  liste: ["Lisans seviyesi yazılı (Basic / Standard / Advanced)", "Spatial Analyst durumu yazılı", "RAM miktarı GB olarak", "Kurulum klasörünün tam yolu", "Dosya adı cevap.txt"]
},
{
  n: 7, ad: "Uyuşmayan anahtarlarla tablo birleştirme", by: "BY.6", kritik: true, dk: 15, klasor: "soru07_anahtar",
  dosyalar: ["ilceler.shp", "ilce_nufus.xlsx"],
  soru: `ilce_nufus.xlsx, Antalya ilçelerinin 2024 ve 2025 nüfuslarını içerir. Tablodaki ilçe adları büyük harfle yazılmıştır ve bazılarının sonunda boşluk vardır.
a) Tabloyu ilceler.shp'ye ilçe adları üzerinden olduğu gibi bağlamayı deneyiniz. Kaç ilçenin eşleştiğini yazınız.
b) İki taraftaki adları aynı biçime getirip tabloyu yeniden bağlayınız; 19 ilçenin hepsi eşleşmelidir.
Nüfusu en hızlı artan ilçeyi, artış oranını (%) ve nüfusu azalan ilçe sayısını bulunuz.`,
  adimlar: [
    {t: "Olduğu gibi bağlamayı dene", s: "ilceler'e sağ tık > Joins and Relates > <b>Add Join</b>: ilce_adi - nufus$ - ilce. Pencerede <b>Validate Join</b>'e tıkla.", h: "Rapor eşleşen kayıt sayısını verir. Kepez ile KEPEZ farklı metinlerdir; büyük-küçük harf ve sondaki boşluk eşleşmeyi bozar. Join'i sonra kaldır (Remove All Joins)."},
    {t: "Katmanda anahtar üret", s: "ilceler tablosunda <b>Add Field</b>: anahtar, Text. <b>Calculate Field</b> (Python):", kopya: ["!ilce_adi!.replace(\"i\", \"İ\").upper()"], h: "Python'un upper() işlevi küçük i'yi I yapar; Türkçede İ olmalı. Önce i'leri İ'ye çevirip sonra büyütüyoruz: Finike > FİNİKE. Küçük ı zaten I olur.", uyari: "Sadece upper() kullanırsan adında küçük i geçen ilçeler (Finike, Serik, Korkuteli...) eşleşmez."},
    {t: "Tabloyu düzenlenebilir yap", s: "nufus$'a sağ tık > Data > <b>Export Table</b> > proje geodatabase'ine nufus olarak kaydet.", h: "Excel sayfası ArcGIS Pro'da salt okunurdur; alan eklemek için önce geodatabase tablosuna aktarmak gerekir."},
    {t: "Tabloda anahtar üret", s: "nufus tablosunda <b>Add Field</b>: anahtar, Text > <b>Calculate Field</b>:", kopya: ["!ilce!.strip()"], h: "strip() baştaki ve sondaki boşlukları siler."},
    {t: "Yeniden bağla", s: "<b>Add Join</b>: ilceler.anahtar - nufus - anahtar. Validate Join 19 eşleşme göstermeli. Sonra Export Features ile ilce_nufus olarak kaydet."},
    {t: "Değişimi hesapla", s: "<b>Add Field</b>: degisim, Double > <b>Calculate Field</b>:", kopya: ["(!nufus_2025! - !nufus_2024!) / !nufus_2024! * 100"], h: "Sort Descending ile en hızlı artan en üste gelir; Select By Attributes degisim is less than 0 ile azalanları say."}
  ],
  kontroller: [
    {soru: "Olduğu gibi bağlayınca eşleşen ilçe sayısı", tip: "sayi", dogru: [0], ipucu: "Hiçbir ad birebir aynı değil; ArcGIS Pro metin eşleşmesinde büyük-küçük harfe duyarlıdır."},
    {soru: "Nüfusu en hızlı artan ilçe", tip: "metin", dogru: ["Döşemealtı"]},
    {soru: "Bu ilçenin artış oranı", tip: "sayi", dogru: [7.23], tol: 0.02, birim: "%"},
    {soru: "Nüfusu azalan ilçe sayısı", tip: "sayi", dogru: [4], ipucu: "Elmalı, Gündoğmuş, İbradı ve Korkuteli."}
  ]
},
{
  n: 8, ad: "Baraj havzası ve en uzun akış yolu", by: "BY.4 + BY.7", kritik: true, dk: 20, klasor: "soru08_havza",
  dosyalar: ["yukseklik.tif", "baraj.shp"],
  soru: `yukseklik.tif, Korkuteli Barajı'nın çevresine ait 30 m çözünürlüklü yükseklik rasterıdır. baraj.shp barajın konumudur.
Yükseklik verisindeki çukurları doldurduktan sonra akış yönü ve akış birikimini hesaplayınız. Baraj noktasını 150 m içindeki en yüksek akış birikimli hücreye oturtunuz ve barajın su toplama havzasını bulunuz.
Havza alanını (km²) ve havzadaki en uzun akış yolunun barajdaki uzunluğunu (km) cevap.txt dosyasına yazınız.`,
  adimlar: [
    {t: "Çukurları doldur", s: "Spatial Analyst Tools > Hydrology > <b>Fill</b>: yukseklik.tif > dolu.", h: "Yükseklik verisindeki küçük çukurlar akışı keser; Fill bunları komşu hücre seviyesine yükseltir."},
    {t: "Akış yönü", s: "Hydrology > <b>Flow Direction</b>: Input dolu > yon. Flow direction type <b>D8</b>.", h: "Her hücre suyu 8 komşusundan en dik inene gönderir."},
    {t: "Akış birikimi", s: "Hydrology > <b>Flow Accumulation</b>: Input yon > birikim.", h: "Değer, o hücreye akan hücre sayısıdır; vadiler parlak çizgi olarak görünür."},
    {t: "Baraj noktasını oturt", s: "Hydrology > <b>Snap Pour Point</b>", kv: [["Input raster or feature pour point data", "baraj"], ["Input accumulation raster", "birikim"], ["Snap distance", "150"]], h: "Nokta, akarsu hücresinin birkaç metre yanında olabilir; oturtmazsan havza çok küçük çıkar."},
    {t: "Havzayı çıkar", s: "Hydrology > <b>Watershed</b>: Input D8 flow direction raster yon, Input pour point data oturtulan nokta > havza.", h: "Havza tek değerli bir rasterdır. Attribute table'daki Count x 900 / 1.000.000 alanı km² olarak verir; ya da Raster to Polygon ile poligona çevirip Calculate Geometry kullan."},
    {t: "En uzun akış yolu", s: "Hydrology > <b>Flow Length</b>: Input yon, Direction of measurement <b>Upstream</b> > uzunluk. Oturtulan noktanın hücresine Explore aracıyla tıkla.", h: "Upstream akış uzunluğu, o hücreye yukarıdan gelen en uzun yolun uzunluğudur (metre). Barajın hücresindeki değer havzanın en uzun akış yoludur."},
    {t: "cevap.txt'ye yaz", s: "İki değeri yaz.", kopya: ["Havza alanı: ___ km², en uzun akış yolu: ___ km"]}
  ],
  kontroller: [
    {soru: "Havza alanı", tip: "sayi", dogru: [246.62], tol: 2.5, birim: "km²", ipucu: "1 km²'den küçükse noktayı akış birikimine oturtmamışsın. Global Dam Watch bu baraj için yaklaşık 255 km² verir; farklı yükseklik verisiyle hesaplandığı için birkaç km² fark normaldir."},
    {soru: "En uzun akış yolu", tip: "sayi", dogru: [35.92], tol: 0.4, birim: "km", ipucu: "Değer metre olarak gelir; 1.000'e böl."}
  ]
},
{
  n: 9, ad: "Yükseklik ile nüfus yoğunluğu ilişkisi", by: "BY.9", kritik: false, dk: 15, klasor: "soru09_iliski",
  dosyalar: ["ilceler.shp", "yukseklik.tif"],
  soru: `ilceler.shp, Antalya ilçelerini ve 2025 nüfuslarını (nufus_2025) içerir. yukseklik.tif ilin 100 m çözünürlüklü yükseklik rasterıdır.
Her ilçenin ortalama yüksekliğini ve nüfus yoğunluğunu (kişi/km²) hesaplayınız. Yatay eksende ortalama yükseklik, dikey eksende yoğunluk olan bir saçılım grafiği hazırlayınız ve doğrusal eğilim çizgisini ekleyiniz.
Ortalama yüksekliği en fazla olan ilçeyi, eğilim çizgisinin R² değerini ve ilişkinin yönünü (pozitif / negatif) cevap.txt dosyasına yazınız. Grafiği cevap.png olarak kaydediniz.`,
  once: [
    {t: "Ortalama yüksekliği hesapla", s: "Spatial Analyst Tools > Zonal > <b>Zonal Statistics as Table</b>", kv: [["Input raster or feature zone data", "ilceler"], ["Zone field", "ilce_adi"], ["Input value raster", "yukseklik.tif"], ["Output table", "ilce_yuk"], ["Statistics type", "Mean"]]},
    {t: "Katmana ekle", s: "<b>Join Field</b>: ilceler - ilce_adi - ilce_yuk - ilce_adi, Transfer Fields <b>MEAN</b>."},
    {t: "Yoğunluğu hesapla", s: "<b>Add Field</b> iki kez: alan_km2, yogunluk (Double). alan_km2 > Calculate Geometry: Area, Square kilometers. yogunluk > Calculate Field:", kopya: ["!nufus_2025! / !alan_km2!"]}
  ],
  yontemler: [
    {ad: "Saçılım grafiği", not: "Grafik eğilim çizgisini ve R² değerini kendisi gösterir.", adimlar: [
      {t: "Grafiği oluştur", s: "ilceler'e sağ tık > Create Chart > <b>Scatter Plot</b>. Chart Properties > Data: X-axis Number <b>MEAN</b>, Y-axis Number <b>yogunluk</b>.", h: "Muratpaşa ve Kepez çok yüksek yoğunlukla grafiğin üstünde ayrı durur."},
      {t: "Eğilim çizgisi ve R²", s: "Chart Properties'te <b>Show linear trend</b> kutusunu işaretle. R² değeri grafiğin üstünde ya da lejantta görünür.", h: "Eğilim çizgisi aşağı iniyorsa ilişki negatiftir."}
    ]}
  ],
  sonra: [
    {t: "Başlık ve kaydet", s: "General sekmesinden başlık ve eksen adlarını yaz (ör. 'Ortalama yükseklik (m)', 'Nüfus yoğunluğu (kişi/km²)'). Export > Export as graphic > PNG > <b>cevap.png</b>."},
    {t: "cevap.txt'ye yaz", s: "Üç bilgiyi yaz.", kopya: ["En yüksek ilçe: ___, R²: ___, yön: ___"]}
  ],
  kontroller: [
    {soru: "Ortalama yüksekliği en fazla ilçe", tip: "metin", dogru: ["Gündoğmuş"], ipucu: "Elmalı çok yakın ikinci; MEAN'e göre sırala."},
    {soru: "Doğrusal eğilimin R² değeri", tip: "sayi", dogru: [0.27], tol: 0.01, ipucu: "Değer 0 ile 1 arasında olmalı. Eksenleri ters koysan da R² aynı çıkar."},
    {soru: "İlişkinin yönü", tip: "metin", dogru: ["negatif", "eksi", "ters"], ipucu: "Yükseldikçe yoğunluk azalıyor mu artıyor mu?"}
  ],
  gorsel: true,
  liste: ["Yatay eksen ortalama yükseklik, dikey eksen yoğunluk", "19 ilçenin hepsi grafikte", "Doğrusal eğilim çizgisi ve R² görünüyor", "Başlık ve eksen adları birimli", "Dosya adı cevap.png"]
},
{
  n: 10, ad: "Grafik ve tablolu A3 rapor paftası", by: "BY.10", kritik: false, dk: 20, klasor: "soru10_rapor",
  dosyalar: ["il_siniri.shp", "ilceler.shp"],
  soru: `Antalya için A3 yatay bir rapor paftası hazırlayınız:
  - Ana haritada ilçeler 2025 nüfusuna göre 5 sınıfta renklendirilsin.
  - Antalya'yı 25 x 25 km'lik paftalara bölen bir dizin ızgarası üretiniz; sadece il sınırına değen paftalar kalsın. Izgarayı haritada dolgusuz çizgiyle ve pafta numaralarıyla gösteriniz.
  - Paftaya ilçe nüfuslarını gösteren bir çubuk grafik ve en kalabalık 5 ilçeyi listeleyen bir tablo ekleyiniz.
  - Başlık, lejant, ölçek çubuğu, kuzey oku ve kaynak notu olsun.
  - Başlık: "Antalya: İlçe Nüfusları (2025)"
  - Kaynak notu: "Kaynak: geoBoundaries, TÜİK ADNKS 2025"
Dizin ızgarasındaki pafta sayısını cevap.txt dosyasına yazınız. Paftayı 300 dpi PDF olarak cevap.pdf adıyla kaydediniz.`,
  adimlar: [
    {t: "İlçeleri renklendir", s: "ilceler > <b>Symbology</b>: Graduated Colors, Field nufus_2025, 5 sınıf."},
    {t: "Dizin ızgarası", s: "Cartography Tools > Map Series > <b>Grid Index Features</b>", kv: [["Output Feature Class", "pafta_izgara"], ["Input Features", "il_siniri"], ["Generate polygons that intersect input feature layer", "işaretli"], ["Polygon Width", "25 Kilometers"], ["Polygon Height", "25 Kilometers"]], h: "Origin değerlerini boş bırak; araç girdinin sol alt köşesinden başlar. Çıktıdaki PageName alanı pafta numarasıdır.", uyari: "Intersect kutusu kapalıysa il sınırının dışındaki paftalar da üretilir ve sayı büyük çıkar."},
    {t: "Izgarayı çiz ve etiketle", s: "pafta_izgara > Symbology: dolgusuz, ince gri kenar. Labeling > Field <b>PageName</b>."},
    {t: "Pafta ve harita", s: "Insert > <b>New Layout</b> > ISO - <b>A3 Landscape</b>. Insert > Map Frame."},
    {t: "Grafik ve tablo", s: "ilceler'e sağ tık > Create Chart > Bar Chart: Category ilce_adi, Numeric nufus_2025, Sort Y descending. Layout'ta Insert > <b>Chart Frame</b> ile grafiği koy. Insert > <b>Table Frame</b> ile ilceler tablosunu koy; Properties'ten sadece ilce_adi ve nufus_2025 alanlarını bırak, nufus_2025'e göre azalan sırala ve satır sayısını 5 ile sınırla.", h: "Tablo çerçevesinde satır sınırı için Table Frame Properties > Options bölümüne bak; sınır bulamazsan seçili kayıtları göster (Show selected rows) ve önce en kalabalık 5 ilçeyi seç."},
    {t: "Diğer öğeler", s: "Insert'ten başlık, Legend, Scale Bar (Kilometers), North Arrow ve kaynak notu.", kopya: ["Antalya: İlçe Nüfusları (2025)", "Kaynak: geoBoundaries, TÜİK ADNKS 2025"]},
    {t: "300 dpi PDF", s: "Share > <b>Export Layout</b> > PDF, Resolution <b>300 DPI</b> > <b>cevap.pdf</b>."}
  ],
  kontroller: [
    {soru: "Dizin ızgarasındaki pafta sayısı", tip: "sayi", dogru: [55], ipucu: "25 km x 25 km, sadece il sınırına değenler."},
    {soru: "Nüfusu en kalabalık ilçe", tip: "metin", dogru: ["Kepez"]}
  ],
  gorsel: true,
  liste: ["Sayfa A3 yatay", "İlçeler nüfusa göre 5 sınıf", "25 km dizin ızgarası, pafta numaralı", "Çubuk grafik paftada", "En kalabalık 5 ilçe tablosu paftada", "Başlık ve kaynak notu birebir", "Lejant, ölçek çubuğu (km), kuzey oku", "300 dpi PDF, adı cevap.pdf"]
}
]
};
