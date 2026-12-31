// Giriş sahnesi: uzaydan Türkiye. Küre üzerinde gerçek kabartma, gündüz güneş, gece ay ve ilçe nüfusuna göre yanan ışıklar.
// Yerler Türkiye merkezli eşit alanlı izdüşümdedir; birim yerkürenin yarıçapıdır (x doğu, y kuzey, z yukarı).

import { izdusum, tersIzdusum, indir } from './motor.js?v=20261231-7';

const YER = 6371;
const RAD = Math.PI / 180;
const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const adim = (a, b, x) => { const t = kis((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ara = (a, b, t) => a + (b - a) * t;
const araDizi = (a, b, t) => a.map((v, i) => ara(v, b[i], t));
const ic = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vektor = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const birim = (a) => { const u = Math.hypot(...a) || 1; return a.map((v) => v / u); };
const yon3 = (yon, yuk) => [Math.sin(yon * RAD) * Math.cos(yuk * RAD), Math.cos(yon * RAD) * Math.cos(yuk * RAD), Math.sin(yuk * RAD)];

const GOK_V = `#version 300 es
out vec2 v;
void main() {
    v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2) * 2.0 - 1.0;
    gl_Position = vec4(v, 1.0, 1.0); // en uzakta: kürenin örttüğü yerde hiç hesaplanmaz
}`;

// Gökyüzü saydamdır: arkadaki düz zemin görünür, üstüne hava tabakası, güneş, ay ve yıldızlar eklenir.
const GOK_F = `#version 300 es
precision highp float;
in vec2 v;
out vec4 o;
uniform vec3 uGoz, uSag, uUst, uIleri, uHava;
uniform vec4 uMercek; // yatay ve düşey açılım, kaydırma
uniform vec2 uGunesY, uAyY, uEkran;
uniform float uGece, uAlaca, uGunesR, uAyR;
uniform sampler2D uAyYuz;
float rast(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
    vec2 q = (v - uMercek.zw) * uMercek.xy;
    vec3 d = normalize(uIleri + uSag * q.x + uUst * q.y);
    float t = dot(uGoz, d);
    float b = sqrt(max(0.0, dot(uGoz, uGoz) - t * t)) - 1.0;
    float ust = max(b, 0.0);
    vec2 p = (v * 0.5 + 0.5) * uEkran;
    float gd = length(p - uGunesY), ad = length(p - uAyY);
    // Hava: ufka yakın yoğun, yukarı doğru hızla incelir
    float yak = exp(-gd / (uEkran.y * 0.55));
    vec3 hr = mix(mix(vec3(0.27, 0.58, 0.93), uHava, max(exp(-ust * 45.0), smoothstep(0.2, 0.7, uGece))), vec3(1.0, 0.50, 0.18), uAlaca * (0.35 + 0.65 * yak));
    float ha = exp(-ust * 62.0) * mix(0.95, 0.75, uGece) + exp(-ust * mix(7.5, 13.0, uGece)) * mix(0.80, 0.20, uGece) + uAlaca * exp(-ust * 7.0) * (0.25 + 0.5 * yak);
    ha = clamp(ha, 0.0, 1.0);
    vec4 c = vec4(hr * ha, ha);
    // Yıldızlar
    if (uGece > 0.01) {
        vec2 h = floor(p / 26.0), y = (fract(p / 26.0) - 0.5) * 26.0;
        float r = rast(h);
        vec2 kay = (vec2(rast(h + 7.0), rast(h + 13.0)) - 0.5) * 20.0;
        float par = step(0.72, r) * (1.0 - smoothstep(0.35, 0.6 + 1.1 * rast(h + 3.0), length(y - kay)));
        par *= (0.45 + 0.55 * rast(h + 21.0)) * uGece * (1.0 - ha);
        c = c * (1.0 - par) + vec4(vec3(0.86, 0.92, 1.0) * par, par);
    }
    // Güneş: ışığı kendisini bastıran beyaz çekirdek; çevresindeki parlama en üst katmanda eklenir
    float gg = (1.0 - smoothstep(uGunesR * 0.72, uGunesR * 1.05, gd)) * (1.0 - step(0.999, uGece));
    c = mix(c, vec4(mix(vec3(1.0, 0.995, 0.96), vec3(1.0, 0.78, 0.42), uAlaca), 1.0), gg);
    // Ay: NASA haritasından üretilmiş gerçek yüz
    // Ayrıntı düzeyi elle verilir; yoksa telefonlarda resmin kare kenarı görünür. Resim daireyle kesilir.
    vec2 n = (p - uAyY) / uAyR;
    float duzey = max(0.0, log2(240.0 * abs(dFdx(p.x)) / (2.04 * uAyR)));
    vec4 a = textureLod(uAyYuz, clamp(vec2(n.x, -n.y) / 1.02 * 0.5 + 0.5, 0.0, 1.0), duzey);
    float daire = 1.0 - smoothstep(1.0 - 1.5 / uAyR, 1.0, length(n));
    c = mix(c, vec4(a.rgb, 1.0), daire * smoothstep(0.35, 0.7, uGece));
    o = c;
}`;

// Parlama: güneşin ve ayın ışığı merceğe dağılır; kürenin ve gökyüzünün üstüne eklenir.
const PARLAMA_F = `#version 300 es
precision highp float;
in vec2 v;
out vec4 o;
uniform vec2 uGunesY, uAyY, uEkran;
uniform vec4 uGuc; // güneşin ve ayın gücü, güneş ve ay yarıçapı
uniform float uAlaca;
void main() {
    vec2 p = (v * 0.5 + 0.5) * uEkran, k = p - uGunesY;
    float x = length(k) / uGuc.z, a = atan(k.y, k.x);
    // Işınlar: farklı uzunlukta, ince ve düzensiz
    float isin = pow(abs(sin(a * 3.0 + 0.5)), 90.0) + 0.6 * pow(abs(sin(a * 4.0 + 1.9)), 120.0) + 0.35 * pow(abs(sin(a * 7.0 + 0.9)), 60.0);
    float hale = 1.0 / (1.0 + x * x * 0.55), genis = exp(-x / 7.0), uzun = exp(-x / 5.5) * isin;
    float g = uGuc.x * clamp(hale * 1.25 + genis * 0.36 + uzun * 0.34, 0.0, 1.0);
    vec3 gr = mix(vec3(1.0, 0.99, 0.93), vec3(1.0, 0.86, 0.56), smoothstep(0.6, 7.0, x));
    gr = mix(gr, mix(vec3(1.0, 0.76, 0.40), vec3(1.0, 0.40, 0.12), smoothstep(0.5, 6.0, x)), uAlaca);
    float y = length(p - uAyY) / uGuc.w;
    float m = uGuc.y * ((0.20 * exp(-y * 0.8) + 0.15 * exp(-y / 4.5)) * mix(0.45, 1.0, smoothstep(0.7, 1.3, y)));
    vec4 c = vec4(gr * g, g);
    o = c * (1.0 - m) + vec4(vec3(0.74, 0.84, 1.0) * m, m);
}`;

const ORTAK = `
uniform sampler2D uZ, uKiyi;
uniform vec2 uYari;   // yakın arazinin yarım eni ve boyu
uniform float uKat;   // arazi dokusundan küre birimine
vec2 yakin(vec2 p) { return vec2(p.x, -p.y) / uYari * 0.5 + 0.5; }
float payi(vec2 u) { vec2 k = min(u, 1.0 - u); return smoothstep(0.0, 0.07, k.x) * smoothstep(0.0, 0.11, k.y); }
`;

const KURE_V = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aYer;
uniform mat4 uKamera;
uniform float uYakinMi;
out vec2 vP;
out vec3 vD;
${ORTAK}
void main() {
    vec2 p = uYakinMi > 0.5 ? (aYer * 2.0 - 1.0) * uYari : aYer;
    float r2 = dot(p, p);
    vD = vec3(p * sqrt(max(0.0, 1.0 - r2 * 0.25)), 1.0 - r2 * 0.5);
    float h = 0.0;
    if (uYakinMi > 0.5) { vec2 u = yakin(p); h = max(0.0, textureLod(uZ, u, 0.0).r) * uKat * payi(u); }
    vP = p;
    gl_Position = uKamera * vec4(vD * (1.0 + h), 1.0);
}`;

const KURE_F = `#version 300 es
precision highp float;
const float SE = 0.62932, CE = 0.77715; // 39. enlemin sinüsü ve kosinüsü
in vec2 vP;
in vec3 vD;
out vec4 o;
uniform sampler2D uL, uIsik;
uniform vec3 uGunes, uAy, uGoz, uHava, uGunesG, uAyG, uGunesU, uAyU; // G: gökte görünen yön, U: yansıma yolunun öteki ucu
uniform vec2 uParla;
uniform float uYakinMi, uGece, uAlaca, uTepeM, uKiyiR;
${ORTAK}
float rast(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float cizgi(float q, float kalin) {
    float g = fwidth(q);
    return (1.0 - smoothstep(kalin - 0.5, kalin + 0.5, abs(fract(q - 0.5) - 0.5) / max(g, 1e-5))) * (1.0 - smoothstep(0.22, 0.5, g));
}
float gurultu(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(rast(i), rast(i + vec2(1.0, 0.0)), f.x), mix(rast(i + vec2(0.0, 1.0)), rast(i + vec2(1.0, 1.0)), f.x), f.y);
}
// Işığın denizdeki yansıması: dalgalı yüzeyde ışığa doğru uzayan yol
float yansima(vec3 n, vec3 b, vec3 s, vec3 uc, vec2 yer) {
    float kir = 0.45 + 0.55 * pow(1.0 - max(0.0, dot(n, b)), 2.0), yol = 0.0;
    float dalga = 0.55 + 1.5 * gurultu(yer * 1100.0) * gurultu(yer * 380.0 + 7.0);
    for (int i = 0; i < 4; i++) {
        vec3 h = normalize(mix(s, uc, float(i) / 3.0) + b);
        float c = max(0.001, dot(n, h)), t = (1.0 - c * c) / (c * c);
        yol = max(yol, exp(-t / 0.0035) * dalga + exp(-t / 0.018) * 0.55);
    }
    return yol * kir;
}
vec3 kabartma(float m) {
    vec3 c = mix(vec3(0.33, 0.62, 0.30), vec3(0.60, 0.76, 0.38), smoothstep(0.0, 520.0, m));
    c = mix(c, vec3(0.90, 0.80, 0.52), smoothstep(450.0, 1050.0, m));
    c = mix(c, vec3(0.80, 0.58, 0.34), smoothstep(1100.0, 1900.0, m));
    c = mix(c, vec3(0.60, 0.40, 0.30), smoothstep(1900.0, 2600.0, m));
    return mix(c, vec3(1.0), smoothstep(2600.0, 3300.0, m));
}
void main() {
    vec2 u = yakin(vP);
    float ic = payi(u);
    bool kutu = all(greaterThan(u, vec2(0.0))) && all(lessThan(u, vec2(1.0)));
    if (uYakinMi < 0.5 && all(greaterThan(u, vec2(0.012))) && all(lessThan(u, vec2(0.988)))) discard;
    vec3 d = normalize(vD), bak = normalize(uGoz - d);
    float ks = (texture(uKiyi, vec2(vP.x, -vP.y) / uKiyiR * 0.5 + 0.5).r - 0.5) * 255.0 / 127.5 * 130.0; // kıyıya uzaklık, km
    float genis = max(fwidth(ks), 2.0);
    float kara = smoothstep(-genis * 0.5, genis * 0.5, ks), m = ks > 0.0 ? 250.0 : -1500.0, ulke = 0.0, sinirda = 0.0;
    vec3 L = vec3(0.5, 1.0, 1.0);
    float duz = max(0.0, dot(d, uGunes));
    if (kutu) {
        vec3 z = texture(uZ, u).rgb;
        float mm = z.r * uTepeM, g = fwidth(mm) + 1.0;
        kara = mix(kara, smoothstep(5.0 - g * 0.5, 5.0 + g * 0.5, mm), smoothstep(0.0, 0.5, ic));
        m = mix(m, mm, ic);
        ulke = smoothstep(0.4, 0.6, z.b);
        L = mix(L, texture(uL, u).rgb, ic);
    }
    float isik = L.r * 2.0 * L.g;
    float gun = smoothstep(-0.12, 0.22, dot(d, uGunes));

    // Kara
    // Uzak karalar enleme göre: güneyde kum, kuzeyde yeşil, kutba yakın beyaz
    float enlem = degrees(asin(clamp(d.z * SE + d.y * CE, -1.0, 1.0))), boylam = degrees(atan(d.x, d.z * CE - d.y * SE)) + 35.2;
    float nk = gurultu(vP * 42.0) * 0.6 + gurultu(vP * 110.0) * 0.4;
    float ye = enlem + (nk - 0.5) * 9.0;
    vec3 kom = mix(vec3(0.94, 0.86, 0.68), vec3(0.76, 0.85, 0.63), smoothstep(33.0, 43.0, ye));
    kom = mix(kom, vec3(0.62, 0.77, 0.58), smoothstep(46.0, 56.0, ye));
    kom = mix(kom, vec3(0.95, 0.97, 1.0), smoothstep(62.0, 70.0, ye));
    kom *= 0.93 + 0.12 * nk;
    kom = mix(kom, vec3(0.94, 0.91, 0.85), smoothstep(700.0, 2300.0, m) * 0.8);
    vec3 tr = kabartma(m);
    vec3 taban = mix(kom, tr, ulke);
    vec3 gol = taban * mix(vec3(0.30, 0.38, 0.62), vec3(0.56, 0.62, 0.78), 1.0 - ulke);
    vec3 karaR = mix(gol, taban, clamp(isik * 0.95 + 0.04, 0.0, 1.0)) * (0.62 + 0.38 * L.b);
    karaR += taban * 0.22 * clamp(isik - 1.0, 0.0, 1.0);
    // Deniz: kıyıda açık, derinde koyu
    float der = kutu ? mix(smoothstep(0.0, -70.0, ks), smoothstep(0.0, -2200.0, m), ic) : smoothstep(0.0, -70.0, ks);
    vec3 deniz = mix(vec3(0.27, 0.62, 0.90), vec3(0.03, 0.33, 0.70), der);
    deniz *= 0.72 + 0.28 * L.g;
    float pg = pow(max(0.0, dot(reflect(-uGunes, d), bak)), 26.0);
    deniz += vec3(1.0, 0.95, 0.80) * pg * 0.18;
    if (kara < 0.99 && uParla.x > 0.01) deniz = mix(deniz, mix(vec3(1.0, 0.97, 0.86), vec3(1.0, 0.62, 0.28), uAlaca), clamp(yansima(d, bak, uGunesG, uGunesU, vP) * uParla.x, 0.0, 0.96));
    vec3 gunduz = mix(deniz, karaR, kara);
    gunduz = mix(gunduz, gunduz * vec3(1.18, 0.78, 0.58), uAlaca * 0.75);

    // Gece: ay ışığında belli belirsiz arazi
    vec3 gk = mix(vec3(0.050, 0.085, 0.175), vec3(0.085, 0.165, 0.350), ulke);
    gk *= 0.55 + 0.75 * isik * uGece + 0.25 * smoothstep(0.0, 2600.0, m);
    vec3 gd = mix(vec3(0.030, 0.075, 0.180), vec3(0.016, 0.040, 0.110), der);
    gd += vec3(0.35, 0.50, 0.85) * pow(max(0.0, dot(reflect(-uAy, d), bak)), 18.0) * 0.26;
    if (kara < 0.99 && uParla.y > 0.01) gd = mix(gd, vec3(0.70, 0.80, 0.98), clamp(yansima(d, bak, uAyG, uAyU, vP) * uParla.y * 0.75, 0.0, 0.8));
    vec3 gece = mix(gd, gk, kara);
    vec3 col = mix(gece, gunduz, gun);

    // Şehir ışıkları teker teker yanar
    if (kutu) {
        float e = rast(floor(vP * ${YER}.0 / 26.0));
        float yan = smoothstep(e * 0.6, e * 0.6 + 0.18, 1.0 - smoothstep(-0.10, 0.14, dot(d, uGunes)));
        float s = texture(uIsik, u).r * ic;
        s *= yan;
        col += vec3(1.0, 0.63, 0.22) * s * 0.85 + vec3(1.0, 0.93, 0.74) * pow(s, 2.6) * 0.95;
    }

    // Enlem ve boylam ağı: 10 derecede bir
    float ag = max(cizgi(enlem / 10.0, 0.5), cizgi(boylam / 10.0, 0.5)) * (1.0 - ulke);
    col = mix(col, mix(vec3(1.0), vec3(0.45, 0.65, 1.0), uGece), ag * mix(0.34, 0.20, uGece));

    // Hava perspektifi: ufka doğru yoğunlaşır
    float hava = pow(1.0 - max(0.0, dot(d, bak)), 3.2);
    vec3 hr = mix(uHava, vec3(1.0, 0.56, 0.26), uAlaca * 0.7);
    col = mix(col, hr, clamp(hava * mix(0.95, 0.70, uGece), 0.0, 1.0));
    // Güneşe ve aya yakın ufuk daha parlaktır
    float gy = pow(max(0.0, dot(-bak, uGunesG)), 60.0) * uParla.x, ay = pow(max(0.0, dot(-bak, uAyG)), 90.0) * uParla.y;
    col = mix(col, mix(vec3(1.0, 0.95, 0.82), vec3(1.0, 0.58, 0.24), uAlaca), gy * hava * 0.85);
    col = mix(col, vec3(0.55, 0.70, 1.0), ay * hava * 0.45);
    o = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export class DunyaKuresi {
    static async kur(motor, kok, surum) {
        const resim = (ad) => indir(`${kok}${ad}.webp?v=${surum}`, async (y) => createImageBitmap(await y.blob(), { colorSpaceConversion: 'none' }));
        const k = new DunyaKuresi(motor);
        const [, ...resimler] = await Promise.all([motor.derle(), resim('dunya-kiyi'), resim(motor.dar ? 'turkiye-isik-kucuk' : 'turkiye-isik'), resim('ay-yuz')]);
        k.resimEkle(...resimler);
        return k;
    }

    constructor(motor) {
        this.motor = motor;
        this.pGok = motor.program(GOK_V, GOK_F);
        this.pKure = motor.program(KURE_V, KURE_F);
        this.pParlama = motor.program(GOK_V, PARLAMA_F);
        this.yakin = this.orgu(this.izgara(motor.dar ? 260 : 560, motor.dar ? 126 : 270, false));
        this.uzak = this.orgu(this.izgara(motor.dar ? 110 : 150, motor.dar ? 48 : 70, true));
    }

    resimEkle(kiyi, isik, ay) {
        const { motor } = this;
        const gl = motor.gl;
        [this.kiyi, this.isik, this.ayYuz] = [kiyi, isik, ay].map((r) => {
            const d = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, d);
            gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
            const [ic, bicim] = r === ay ? [gl.RGBA8, gl.RGBA] : [gl.R8, gl.RED];
            gl.texImage2D(gl.TEXTURE_2D, 0, ic, bicim, gl.UNSIGNED_BYTE, r);
            motor.dokuAyar();
            if (r === ay) {
                gl.generateMipmap(gl.TEXTURE_2D);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
            }
            return d;
        });
    }

    izgara(nx, ny, kutupsal) {
        const n = [], u = [];
        for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
            if (!kutupsal) { n.push(i / nx, j / ny); continue; }
            const r = 0.92 * j / ny, a = (i / nx) * Math.PI * 2;
            n.push(r * Math.sin(a), r * Math.cos(a));
        }
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
            const a = j * (nx + 1) + i;
            u.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
        }
        return [n, u];
    }

    orgu([n, u]) {
        const gl = this.motor.gl, d = gl.createVertexArray();
        gl.bindVertexArray(d);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(n), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(u), gl.STATIC_DRAW);
        gl.bindVertexArray(null);
        return { d, sayi: u.length };
    }

    // Kamera Türkiye'nin güneyinden, alçak yörüngeden kuzeye bakar.
    kameraKur(k) {
        const m = this.motor, en = m.en / m.boy;
        const a = k.geri * RAD, y = k.yon * RAD, R = 1 + k.yuk;
        const goz = [-Math.sin(y) * Math.sin(a) * R, -Math.cos(y) * Math.sin(a) * R, Math.cos(a) * R];
        const hedef = [0, k.ileri || 0, 1];
        const v = birim(goz.map((q, i) => q - hedef[i])), s = birim(vektor([Math.sin(y), Math.cos(y), 0], v).map((q) => q));
        const u = vektor(v, s);
        // Ekran daraldıkça mercek açılır, Türkiye'nin iki ucu da görünür kalır.
        const ty = Math.max(Math.tan((k.aci * RAD) / 2), 0.5 / en), tx = ty * en;
        const yk = 0.02, uz = 3.5, z1 = -(uz + yk) / (uz - yk), z2 = (-2 * uz * yk) / (uz - yk);
        const K = new Float32Array(16);
        for (let i = 0; i < 3; i++) {
            K[i * 4] = s[i] / tx - k.kx * v[i];
            K[i * 4 + 1] = u[i] / ty - k.ky * v[i];
            K[i * 4 + 2] = z1 * v[i];
            K[i * 4 + 3] = -v[i];
        }
        const gs = ic(goz, s), gu = ic(goz, u), gv = ic(goz, v);
        K[12] = -gs / tx + k.kx * gv; K[13] = -gu / ty + k.ky * gv; K[14] = -z1 * gv + z2; K[15] = gv;
        Object.assign(this, { kamera: K, goz, sag: s, ust: u, geri: v, tx, ty, kx: k.kx, ky: k.ky });
    }

    kureye(x, y, ek = 0) {
        const r2 = x * x + y * y, c = Math.sqrt(Math.max(0, 1 - r2 / 4));
        return [x * c * (1 + ek), y * c * (1 + ek), (1 - r2 / 2) * (1 + ek)];
    }

    ekranda(p) {
        const K = this.kamera, w = K[3] * p[0] + K[7] * p[1] + K[11] * p[2] + K[15];
        const x = (K[0] * p[0] + K[4] * p[1] + K[8] * p[2] + K[12]) / w, y = (K[1] * p[0] + K[5] * p[1] + K[9] * p[2] + K[13]) / w;
        return [(x * 0.5 + 0.5) * this.motor.en, (0.5 - y * 0.5) * this.motor.boy];
    }

    // d: kamera, gece (0-1), g (arazi katsayıları), gunesYer ve ayYer (ekran payı)
    ciz(d) {
        const m = this.motor, gl = m.gl, { gece, g } = d;
        const A = m.araziler.get('turkiye');
        m.boyutla();
        this.g = g;
        this.kameraKur(d.kamera);
        // Güneş batıya iner, gece çizgisi doğudan batıya yürür; sonra ay ışığı devralır.
        const gunes = yon3(ara(d.gunes[0], 262, adim(0, 0.75, gece)), ara(d.gunes[1], -34, gece));
        const ay = yon3(28, 40), aydinlik = gece < 0.62;
        const alaca = adim(0.12, 0.42, gece) * (1 - adim(0.55, 0.85, gece));
        const isik = aydinlik ? gunes : ay;
        // Telefonda tema geçişinde ışık haritası iki karede bir yenilenir
        const ara2 = m.dar && gece > 0 && gece < 1 && (this.kareNo = (this.kareNo || 0) + 1) % 2;
        if (!ara2) m.isikKur('turkiye', 'turkiye', 0, { ...g, gunesYon: Math.atan2(isik[0], isik[1]) / RAD, gunesYuk: Math.max(5, Math.asin(isik[2]) / RAD) });

        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, m.tuval.width, m.tuval.height);
        gl.clearColor(0, 0, 0, 0);
        gl.depthMask(true);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.BLEND);
        const hava = araDizi([0.60, 0.80, 0.98], [0.16, 0.38, 0.86], adim(0.3, 0.9, gece));
        const [gokG, gokA] = [d.gunesYer, d.ayYer].map((y) => this.gokYonu(y));
        // Ufkun arkasına geçen ışık söner
        const parla = [gokG.gorunur * (1 - adim(0.6, 0.8, gece)), gokA.gorunur * adim(0.5, 0.95, gece)];
        const yerler = (u) => {
            gl.uniform2f(u.uEkran, m.en, m.boy);
            gl.uniform2f(u.uGunesY, d.gunesYer[0] * m.en, (1 - d.gunesYer[1]) * m.boy);
            gl.uniform2f(u.uAyY, d.ayYer[0] * m.en, (1 - d.ayYer[1]) * m.boy);
        };
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        let { p, u } = this.pKure;
        gl.useProgram(p);
        [[u.uZ, m.zemin.doku], [u.uL, m.isik.doku], [u.uKiyi, this.kiyi], [u.uIsik, this.isik]].forEach(([yer, doku], i) => {
            gl.activeTexture(gl.TEXTURE0 + i);
            gl.bindTexture(gl.TEXTURE_2D, doku);
            gl.uniform1i(yer, i);
        });
        gl.uniformMatrix4fv(u.uKamera, false, this.kamera);
        gl.uniform2f(u.uYari, A.yari[0] / YER, A.yari[1] / YER);
        this.kat = A.yari[1] / YER;
        gl.uniform1f(u.uKat, this.kat); gl.uniform1f(u.uTepeM, 1 / g.katA); gl.uniform1f(u.uKiyiR, 0.92);
        gl.uniform3fv(u.uGunes, gunes); gl.uniform3fv(u.uAy, ay); gl.uniform3fv(u.uGoz, this.goz); gl.uniform3fv(u.uHava, hava);
        gl.uniform1f(u.uGece, gece); gl.uniform1f(u.uAlaca, alaca);
        gl.uniform3fv(u.uGunesG, gokG.d); gl.uniform3fv(u.uAyG, gokA.d);
        gl.uniform3fv(u.uGunesU, this.yansimaYonu(-1230, -330)); gl.uniform3fv(u.uAyU, this.yansimaYonu(1420, 330)); gl.uniform2f(u.uParla, ...parla);
        for (const [parca, y] of [[this.yakin, 1], [this.uzak, 0]]) {
            gl.uniform1f(u.uYakinMi, y);
            gl.bindVertexArray(parca.d);
            gl.drawElements(gl.TRIANGLES, parca.sayi, gl.UNSIGNED_INT, 0);
        }

        ({ p, u } = this.pGok);
        gl.useProgram(p);
        gl.bindVertexArray(m.bosDizi);
        gl.uniform3fv(u.uGoz, this.goz); gl.uniform3fv(u.uSag, this.sag); gl.uniform3fv(u.uUst, this.ust);
        gl.uniform3fv(u.uIleri, this.geri.map((x) => -x)); gl.uniform3fv(u.uHava, hava);
        gl.uniform4f(u.uMercek, this.tx, this.ty, this.kx, this.ky);
        yerler(u);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.ayYuz); gl.uniform1i(u.uAyYuz, 0); gl.uniform1f(u.uAyR, d.ayR);
        gl.uniform1f(u.uGunesR, d.gunesR); gl.uniform1f(u.uGece, gece); gl.uniform1f(u.uAlaca, alaca);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        if (parla[0] + parla[1] > 0.005) {
            ({ p, u } = this.pParlama);
            gl.useProgram(p);
            gl.disable(gl.DEPTH_TEST);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            yerler(u);
            gl.uniform4f(u.uGuc, ...parla, d.gunesR, d.ayR); gl.uniform1f(u.uAlaca, alaca);
            gl.bindVertexArray(m.bosDizi);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            gl.disable(gl.BLEND);
        }
        gl.bindVertexArray(null);
    }

    // Işığı verilen yerden (km) kameraya yansıtan yön
    yansimaYonu(x, y) {
        const n = this.kureye(x / YER, y / YER), b = birim(this.goz.map((v, i) => v - n[i])), k = 2 * ic(n, b);
        return n.map((v, i) => v * k - b[i]);
    }

    // Ekran payı verilen noktanın gökteki yönü ve ufkun üstünde görünüp görünmediği
    gokYonu([x, y]) {
        const qx = (x * 2 - 1 - this.kx) * this.tx, qy = (1 - y * 2 - this.ky) * this.ty;
        const d = birim([0, 1, 2].map((i) => -this.geri[i] + this.sag[i] * qx + this.ust[i] * qy)), t = ic(this.goz, d);
        return { d, gorunur: adim(-0.006, 0.006, Math.sqrt(Math.max(0, ic(this.goz, this.goz) - t * t)) - 1) };
    }

    ekrana(boylam, enlem) {
        const A = this.motor.araziler.get('turkiye');
        if (!A || !this.kamera) return null;
        const [x, y] = izdusum(boylam, enlem, A.merkez);
        const h = this.motor.yukseklik(A, (x / A.yari[0] + 1) / 2, (1 - y / A.yari[1]) / 2);
        return this.ekranda(this.kureye(x / YER, y / YER, Math.max(0, h.m) * this.g.katA * this.kat));
    }

    // Ekrandaki noktanın yeryüzünde düştüğü yer: enlem, boylam ve yükseklik.
    yerBul(px, py) {
        const A = this.motor.araziler.get('turkiye');
        if (!A || !this.kamera) return null;
        const qx = ((px / this.motor.en) * 2 - 1 - this.kx) * this.tx, qy = (1 - (py / this.motor.boy) * 2 - this.ky) * this.ty;
        const d = birim([0, 1, 2].map((i) => -this.geri[i] + this.sag[i] * qx + this.ust[i] * qy));
        const b = ic(this.goz, d), c = ic(this.goz, this.goz);
        const uzaklik = (R) => { const kok = b * b - c + R * R; return kok < 0 ? null : -b - Math.sqrt(kok); };
        const t1 = uzaklik(1), t0 = uzaklik(1 + this.g.tepe * 1.25 * this.kat);
        if (t1 === null) return null;
        // Işın dağların tepesinden deniz düzeyine kadar yürünür; araziye ilk değdiği yer alınır.
        const bak = (t) => {
            const q = this.goz.map((v, i) => v + d[i] * t), r = Math.hypot(...q), k = Math.sqrt(2 / (1 + q[2] / r));
            const x = (q[0] / r) * k * YER, y = (q[1] / r) * k * YER;
            if (Math.abs(x) > A.yari[0] || Math.abs(y) > A.yari[1]) return null;
            const h = this.motor.yukseklik(A, (x / A.yari[0] + 1) / 2, (1 - y / A.yari[1]) / 2);
            return { x, y, h, icte: r <= 1 + Math.max(0, h.m) * this.g.katA * this.kat + 1e-6 };
        };
        let a = t0, e = t1, n = null;
        for (let i = 0; i <= 160; i++) {
            const t = t0 + ((t1 - t0) * i) / 160, v = bak(t);
            if (v && v.icte) { n = v; e = t; break; }
            a = t;
        }
        if (!n) return null;
        for (let i = 0; i < 7; i++) {
            const t = (a + e) / 2, v = bak(t);
            if (v && v.icte) { n = v; e = t; } else a = t;
        }
        const [boylam, enlem] = tersIzdusum(n.x, n.y, A.merkez);
        return { boylam, enlem, m: n.h.m, ulke: n.h.ulke };
    }
}
