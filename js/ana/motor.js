// Kabartma motoru: yükseklik verisini WebGL2 ile üç boyutlu arazi olarak çizer.
// Işık, gölge ve eşyükselti eğrileri ekran kartında hesaplanır; yalnızca bir şey değiştiğinde yeniden çizilir.

const TAM_EKRAN = `#version 300 es
out vec2 v;
void main() {
    v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    gl_Position = vec4(v * 2.0 - 1.0, 0.0, 1.0);
}`;

// İki arazi arasında geçiş: zemin merkezden kenarlara doğru yatışır, sonra yeni araziye dönüşür; sınır da birinden ötekine akar.
// Kanallar: yükseklik, sınıra uzaklık (içeride artı), öne çıkan alan.
const ZEMIN = `#version 300 es
precision highp float;
in vec2 v;
out vec4 o;
uniform sampler2D uA, uB;
uniform float uT, uKatA, uKatB, uTabanA, uTabanB;
vec3 oku(sampler2D t, float kat, float taban) {
    vec3 h = texture(t, v).rgb;
    return vec3((h.r * 1000.0 - taban) * kat, h.g, h.b);
}
void main() {
    vec3 a = oku(uA, uKatA, uTabanA);
    if (uT <= 0.0) { o = vec4(a, 1.0); return; }
    vec3 b = oku(uB, uKatB, uTabanB);
    float d = min(1.0, length(v - 0.5) * 1.25);
    float t = smoothstep(d * 0.45, d * 0.45 + 0.55, uT);
    vec3 c = mix(a, b, t);
    c.r *= 1.0 - 0.72 * sin(3.14159265 * t);
    c.g = mix(a.g, b.g, uT);
    o = vec4(c, 1.0);
}`;

// Işık haritası: eğime göre aydınlanma, ışın yürüterek gölge ve çukurlarda koyulaşma.
const ISIK = `#version 300 es
precision highp float;
in vec2 v;
out vec4 o;
uniform sampler2D uZ;
uniform vec2 uYari, uHucre;
uniform vec3 uGunes;
uniform float uDeniz, uDenizY, uTaban, uTepe;
float Y(vec2 p) {
    float y = textureLod(uZ, p, 0.0).r;
    return mix(y, max(y, uDenizY), uDeniz);
}
float H(vec2 p) {
    return textureLod(uZ, p, 0.0).g < 0.0 ? uTaban : Y(p);
}
void main() {
    vec2 px = uHucre;
    vec2 dunya = px * uYari * 2.0;
    float h = Y(v);
    float dx = (Y(v + vec2(px.x, 0.0)) - Y(v - vec2(px.x, 0.0))) / (2.0 * dunya.x);
    float dz = (Y(v + vec2(0.0, px.y)) - Y(v - vec2(0.0, px.y))) / (2.0 * dunya.y);
    vec3 n = normalize(vec3(-dx, 1.0, -dz));
    float isik = max(0.0, dot(n, uGunes)) / max(0.25, uGunes.y);

    float cukur = 0.0;
    for (int i = 0; i < 8; i++) {
        float a = float(i) * 0.7853982;
        vec2 yon = vec2(cos(a), sin(a));
        cukur += max(0.0, H(v + yon * px * 3.0) - h) / (3.0 * dunya.x);
        cukur += max(0.0, H(v + yon * px * 10.0) - h) / (10.0 * dunya.x);
    }
    float ao = 1.0 / (1.0 + cukur * 0.16);

    vec2 yatay = uGunes.xz / max(0.001, length(uGunes.xz));
    float egim = uGunes.y / max(0.02, length(uGunes.xz));
    float s = max(dunya.x, dunya.y) * 1.5, adim = s, ortu = 0.0;
    for (int i = 0; i < 44; i++) {
        vec2 p = v + yatay * s / (uYari * 2.0);
        float isin = h + s * egim;
        if (isin > uTepe || p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) break;
        ortu = max(ortu, (H(p) - isin) / (s * 0.09 + 0.0015));
        adim *= 1.045;
        s += adim;
    }
    float golge = 1.0 - smoothstep(0.0, 1.0, ortu);
    o = vec4(clamp(isik * 0.5, 0.0, 1.0), golge, ao, 1.0);
}`;

const ARAZI_V = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aUv;
layout(location = 1) in float aAlt;
uniform sampler2D uZ;
uniform mat4 uKamera;
uniform vec2 uYari;
uniform float uDeniz, uDenizY, uTaban, uKip;
out vec2 vUv;
out float vY;
void main() {
    vUv = aUv;
    vec3 z = textureLod(uZ, aUv, 0.0).rgb;
    float y = mix(z.r, max(z.r, uDenizY), uDeniz);
    y = mix(y, uTaban, aAlt);
    vec2 yer = (aUv - 0.5) * 2.0 * uYari;
    if (uKip > 1.5) { yer *= 2.2; y = uTaban - 0.002; }
    vY = y;
    gl_Position = uKamera * vec4(yer.x, y, yer.y, 1.0);
}`;

const ARAZI_F = `#version 300 es
precision highp float;
in vec2 vUv;
in float vY;
out vec4 o;
uniform sampler2D uZ, uL;
uniform vec2 uYari;
uniform vec3 uGunes, uAlcak, uOrta, uYuksek, uGolgeR, uKomsu, uSig, uDerin, uKaya, uKaya2, uCizgiR;
uniform float uDeniz, uDenizY, uTaban, uTepe, uKip, uSuAlfa, uKomsuAlfa, uKenar, uAralik, uCizgi, uDerinlik, uSuSev, uZeminGolge, uDuvar, uEsik;

float cizgi(float q, float kalin) {
    float g = fwidth(q);
    float d = abs(fract(q - 0.5) - 0.5) / max(g, 1e-5);
    return (1.0 - smoothstep(kalin - 0.5, kalin + 0.5, d)) * (1.0 - smoothstep(0.22, 0.5, g));
}

void main() {
    if (uKip > 1.5) {
        vec2 p = (vUv - 0.5) * 2.0 * uYari * 2.2 + uGunes.xz * 0.12;
        vec2 q = p / (2.0 * uYari) + 0.5, k = clamp(q, 0.0, 1.0);
        float a = uZeminGolge * smoothstep(-0.36, 0.10, texture(uZ, k).g - length((q - k) * 2.0 * uYari));
        o = vec4(uGolgeR * a, a);
        return;
    }
    vec3 z = texture(uZ, vUv).rgb;
    if (uKip > 0.5) {
        // Bloğun kesit yüzleri: sınır boyunca katmanlar, güneşe bakan yüz daha aydınlık.
        float ust = z.r;
        bool su = uDeniz > 0.5 && vY > ust && vY <= uDenizY + 0.0005;
        vec2 e = vec2(0.004, 0.0);
        vec2 dis = -vec2(texture(uZ, vUv + e.xy).g - texture(uZ, vUv - e.xy).g, texture(uZ, vUv + e.yx).g - texture(uZ, vUv - e.yx).g) / uYari;
        float yuz = 0.86 + 0.20 * dot(normalize(dis + 1e-6), normalize(uGunes.xz)) - 0.16 * smoothstep(0.0, 1.0, (ust - vY) / max(0.01, ust - uTaban));
        float kat = (min(ust, uDenizY + 0.12) - vY) * 26.0 + sin(vUv.x * 9.0 + vUv.y * 7.0) * 0.35;
        float bant = smoothstep(0.35, 0.5, fract(kat * 0.5)) - smoothstep(0.85, 1.0, fract(kat * 0.5));
        vec3 r = mix(uKaya, uKaya2, bant);
        if (su) r = mix(uSig, uDerin, smoothstep(0.0, uDerinlik, uDenizY - vY));
        r *= yuz;
        float a = uDuvar;
        o = vec4(r * a, a);
        return;
    }
    float ortu = clamp(z.g / max(fwidth(z.g), 1e-5) + 0.5, 0.0, 1.0);
    if (ortu < 0.02) discard;
    vec4 L = texture(uL, vUv);
    float isik = L.r * 2.0 * L.g;
    float y = z.r;
    float deniz = max(uDenizY, uSuSev);
    float g = fwidth(y) + 1e-6;
    float kiyi = deniz + uEsik;
    float kara = mix(1.0, smoothstep(kiyi - g * 0.7, kiyi + g * 0.7, y), uDeniz);

    float e = clamp((y - uDenizY * uDeniz) / uTepe, 0.0, 1.0);
    vec3 renk = mix(mix(uAlcak, uOrta, smoothstep(0.0, 0.32, e)), uYuksek, smoothstep(0.30, 0.85, e));
    vec3 col = mix(uGolgeR, renk, clamp(isik * 0.92 + 0.10, 0.0, 1.0));
    col = mix(col, mix(renk, vec3(1.0), 0.75), clamp(isik - 1.0, 0.0, 1.0) * 0.85);
    col = mix(uGolgeR, col, 0.35 + 0.65 * L.b);

    float q = y / uAralik;
    float c = cizgi(q, 0.55) * 0.55 + cizgi(q / 5.0, 0.9) * 0.45;
    col = mix(col, uCizgiR, c * uCizgi);

    float alfa = 1.0;
    float ulke = smoothstep(0.4, 0.6, z.b);
    vec3 kom = uKomsu * mix(0.42 + 0.58 * clamp(isik, 0.0, 1.25), 0.80 + 0.26 * clamp(isik, 0.0, 1.5), uKenar);
    col = mix(kom, col, max(ulke, 1.0 - step(0.001, uKomsuAlfa)));
    alfa = mix(max(uKomsuAlfa * mix(1.0, smoothstep(0.05, 0.34, vUv.y), uKenar), 1.0 - step(0.001, uKomsuAlfa)), 1.0, ulke);

    float der = smoothstep(0.0, uDerinlik, uDenizY - y);
    vec3 suR = mix(uSig, uDerin, der);
    float sq = (uDenizY - y) / (uDerinlik * 0.2);
    float iso = cizgi(sq, 0.5) * step(0.02, sq);
    suR = mix(suR, uGolgeR, (1.0 - L.g) * 0.45);
    suR = mix(suR, uCizgiR, iso * 0.10);
    float suA = max(uSuAlfa, (1.0 - L.g) * 0.42);
    suA = max(suA, iso * 0.16);
    vec3 suK = uSuAlfa > 0.5 ? suR : mix(uGolgeR, vec3(1.0), iso * step(0.99, L.g));

    float dalga = (1.0 - smoothstep(0.0, g * 2.5, abs(y - uSuSev))) * step(uDenizY + 0.004, uSuSev);

    vec3 son = mix(suK, col, kara);
    float a = mix(suA, alfa, kara);
    son = mix(son, vec3(1.0), dalga);
    a = max(a, dalga);

    vec2 k = min(vUv, 1.0 - vUv);
    float kenar = smoothstep(0.0, 0.10, k.x) * smoothstep(0.0, 0.14, k.y);
    a *= mix(1.0, kenar, uKenar) * ortu;
    o = vec4(son * a, a);
}`;

/* ---------- Matris yardımcıları ---------- */

function carp(a, b) {
    const o = new Float32Array(16);
    for (let s = 0; s < 4; s++)
        for (let r = 0; r < 4; r++) o[s * 4 + r] = a[r] * b[s * 4] + a[4 + r] * b[s * 4 + 1] + a[8 + r] * b[s * 4 + 2] + a[12 + r] * b[s * 4 + 3];
    return o;
}

function tersi(m) {
    const [a, b, c, d, e, f, g, h, i, j, k, l, n, o, p, q] = m;
    const A = a * f - b * e, B = a * g - c * e, C = a * h - d * e, D = b * g - c * f, E = b * h - d * f, F = c * h - d * g;
    const G = i * o - j * n, H = i * p - k * n, I = i * q - l * n, J = j * p - k * o, K = j * q - l * o, L = k * q - l * p;
    const t = 1 / (A * L - B * K + C * J + D * I - E * H + F * G);
    return [
        (f * L - g * K + h * J) * t, (c * K - b * L - d * J) * t, (o * F - p * E + q * D) * t, (k * E - j * F - l * D) * t,
        (g * I - e * L - h * H) * t, (a * L - c * I + d * H) * t, (p * C - n * F - q * B) * t, (i * F - k * C + l * B) * t,
        (e * K - f * I + h * G) * t, (b * I - a * K - d * G) * t, (n * E - o * C + q * A) * t, (j * C - i * E - l * A) * t,
        (f * H - e * J - g * G) * t, (a * J - b * H + c * G) * t, (o * B - n * D - p * A) * t, (i * D - j * B + k * A) * t,
    ];
}

function noktaCarp(m, x, y, z) {
    const w = m[3] * x + m[7] * y + m[11] * z + m[15];
    return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w];
}

const FOV = (27 * Math.PI) / 180;
const TAN = Math.tan(FOV / 2);
const RAD = Math.PI / 180;

/* ---------- Dosya indirme ---------- */

// Mobil bağlantı kopup gelirse dosya iki kez daha denenir.
export async function indir(adres, oku) {
    for (let i = 0; ; i++) {
        try {
            const yanit = await fetch(adres, i ? { cache: 'reload' } : undefined);
            if (!yanit.ok) throw new Error(`${adres} alınamadı (HTTP ${yanit.status})`);
            return await oku(yanit);
        } catch (e) {
            if (i > 1) throw e;
            await new Promise((r) => setTimeout(r, 400 * (i + 1)));
        }
    }
}

/* ---------- Yükseklik dosyası ---------- */

// Dosya: gzip içinde başlık (JSON) ve satır satır farkı alınmış yükseklikler. Çözülmüş hâli metre cinsindendir.
export async function kabartmaOku(adres) {
    const b = new Uint8Array(await indir(adres, (yanit) => new Response(yanit.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()));
    const n = b[0] | (b[1] << 8) | (b[2] << 16) | (b[3] << 24);
    const bas = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n)));
    const { g, y, q } = bas;
    const boy = g * y;
    const alt = b.subarray(4 + n, 4 + n + boy);
    const ust = b.subarray(4 + n + boy, 4 + n + boy * 2);
    let yer = 4 + n + boy * 2;
    const bit = bas.maske ? b.subarray(yer, (yer += Math.ceil(boy / 8))) : null;
    // Sınıra uzaklık: kökü alınmış tek bayt; sınırın yakınında hassas, uzağında kaba.
    const sinir = bas.sinir ? new Int8Array(b.buffer, b.byteOffset + yer, boy) : null;
    const uzak = sinir ? new Float32Array(boy) : null;
    const v = new Int32Array(boy);
    const kanal = 4;
    const rg = new Float32Array(boy * kanal);
    for (let s = 0, i = 0; s < y; s++) {
        let d = 0;
        for (let k = 0; k < g; k++, i++) {
            const zz = alt[i] | (ust[i] << 8);
            const fark = (zz >>> 1) ^ -(zz & 1);
            const a = k ? v[i - 1] : 0;
            const c1 = s ? v[i - g] : 0;
            const c2 = k && s ? v[i - g - 1] : 0;
            const pa = Math.abs(c1 - c2), pb = Math.abs(a - c2), pc = Math.abs(a + c1 - 2 * c2);
            v[i] = fark + (pa <= pb && pa <= pc ? a : pb <= pc ? c1 : c2);
            rg[i * kanal] = (v[i] * q) / 1000;
            rg[i * kanal + 1] = 1;
            rg[i * kanal + 2] = bit ? (bit[i >> 3] >> (7 - (i & 7))) & 1 : 1;
            if (sinir) {
                d = ((d + sinir[i]) << 24) >> 24;
                uzak[i] = rg[i * kanal + 1] = Math.sign(d) * (d / 127) ** 2 * bas.sm;
            }
        }
    }
    return { g, y, q, yari: bas.yari, merkez: bas.merkez, taban: bas.taban || 0, rg, kanal, uzak };
}

/* ---------- Sınır çizgisi ve yan yüzler ---------- */

const KABA = [320, 220];

// Uzaklık alanını ortak ve küçük bir ızgaraya indirir; geçişlerde iki sınır bu ızgarada karıştırılır.
function kabaIndir({ uzak, g, y }) {
    const [G, Y] = KABA, o = new Float32Array(G * Y);
    for (let j = 0, i = 0; j < Y; j++) {
        const b = Math.min(y - 1.001, Math.max(0, ((j + 0.5) / Y) * y - 0.5)), b0 = b | 0, bf = b - b0;
        for (let k = 0; k < G; k++, i++) {
            const a = Math.min(g - 1.001, Math.max(0, ((k + 0.5) / G) * g - 0.5)), a0 = a | 0, af = a - a0, n = b0 * g + a0;
            o[i] = (uzak[n] * (1 - af) + uzak[n + 1] * af) * (1 - bf) + (uzak[n + g] * (1 - af) + uzak[n + g + 1] * af) * bf;
        }
    }
    return o;
}

// Sıfır çizgisini bulur (yürüyen kareler) ve her parçasından aşağı inen bir yüz üretir.
function duvarOr(d, g, y) {
    const o = [];
    const yuz = (a, b, c, e) => o.push(a, b, 0, a, b, 1, c, e, 0, c, e, 0, a, b, 1, c, e, 1);
    for (let j = 0; j < y - 1; j++)
        for (let i = 0; i < g - 1; i++) {
            const n = j * g + i, a = d[n], b = d[n + 1], c = d[n + g + 1], e = d[n + g];
            const k = (a > 0) + (b > 0) + (c > 0) + (e > 0);
            if (k === 0 || k === 4) continue;
            const s = [];
            if (a > 0 !== b > 0) s.push(i + a / (a - b), j);
            if (b > 0 !== c > 0) s.push(i + 1, j + b / (b - c));
            if (c > 0 !== e > 0) s.push(i + e / (e - c), j + 1);
            if (e > 0 !== a > 0) s.push(i, j + a / (a - e));
            for (let m = 0; m + 3 < s.length; m += 4) yuz((s[m] + 0.5) / g, (s[m + 1] + 0.5) / y, (s[m + 2] + 0.5) / g, (s[m + 3] + 0.5) / y);
        }
    return new Float32Array(o);
}

/* ---------- Motor ---------- */

export class Kabartma {
    constructor(tuval, { dar = false } = {}) {
        const gl = tuval.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
        if (!gl) throw new Error('WebGL2 yok');
        if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('Kayan noktalı çizim hedefi yok');
        this.gl = gl;
        this.tuval = tuval;
        this.dar = dar;
        this.araziler = new Map();
        this.oran = Math.min(window.devicePixelRatio || 1, dar ? 2 : 1.75);
        this.zeminBoy = dar ? [896, 430] : [1536, 736];
        this.isikBoy = dar ? [560, 280] : [1280, 640];
        this.sonZemin = '';
        this.derlenen = [];
        this.kur();
    }

    kur() {
        const gl = this.gl;
        this.pZemin = this.program(TAM_EKRAN, ZEMIN);
        this.pIsik = this.program(TAM_EKRAN, ISIK);
        if (!this.dar) void this.pArazi;
        this.bosDizi = gl.createVertexArray();
        this.zemin = this.hedef(...this.zeminBoy, gl.RGBA16F, gl.HALF_FLOAT);
        this.isik = this.hedef(...this.isikBoy, gl.RGBA8, gl.UNSIGNED_BYTE);
    }

    // Derlemeyi başlatır, sonucunu beklemez; adresler ilk kullanımda okunur.
    program(v, f) {
        const gl = this.gl;
        const p = gl.createProgram();
        const parca = [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].map(([tur, kod]) => {
            const s = gl.createShader(tur);
            gl.shaderSource(s, kod);
            gl.compileShader(s);
            gl.attachShader(p, s);
            return s;
        });
        gl.linkProgram(p);
        let u = null;
        const cizici = {
            p,
            get u() {
                if (u) return u;
                if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(parca.map((s) => gl.getShaderInfoLog(s)).join(' ') || gl.getProgramInfoLog(p) || 'Çizim programı derlenemedi');
                u = {};
                const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
                for (let i = 0; i < n; i++) {
                    const ad = gl.getActiveUniform(p, i).name;
                    u[ad] = gl.getUniformLocation(p, ad);
                }
                return u;
            },
        };
        this.derlenen.push(cizici);
        return cizici;
    }

    // Derlemeler arka planda bitene kadar bekler; sayfa bu sırada donmaz.
    async derle() {
        const gl = this.gl, ek = gl.getExtension('KHR_parallel_shader_compile');
        while (this.derlenen.length) {
            const c = this.derlenen[0];
            for (let i = 0; ek && i < 400 && !gl.getProgramParameter(c.p, ek.COMPLETION_STATUS_KHR); i++) await new Promise((r) => setTimeout(r, 12));
            void c.u;
            this.derlenen.shift();
            await new Promise((r) => setTimeout(r));
        }
    }

    // İl bloklarını çizen parçalar: telefonda girişte gerekmez, ilk gerektiğinde hazırlanır.
    get pArazi() {
        return (this.araziCizici ||= this.program(ARAZI_V, ARAZI_F));
    }

    dokuAyar(tekrar) {
        const gl = this.gl;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, tekrar || gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, tekrar || gl.CLAMP_TO_EDGE);
    }

    hedef(g, y, ic, tur) {
        const gl = this.gl;
        const doku = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, doku);
        gl.texImage2D(gl.TEXTURE_2D, 0, ic, g, y, 0, gl.RGBA, tur, null);
        this.dokuAyar();
        const fbo = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, doku, 0);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('Çizim hedefi kurulamadı');
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        return { doku, fbo, g, y };
    }

    orguKur(nx, nz) {
        const gl = this.gl;
        const nokta = [];
        const ucgen = [];
        for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) nokta.push(i / nx, j / nz, 0);
        for (let j = 0; j < nz; j++)
            for (let i = 0; i < nx; i++) {
                const a = j * (nx + 1) + i;
                ucgen.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
            }
        this.ustSayi = ucgen.length;
        const bas = nokta.length / 3;
        nokta.push(0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0);
        ucgen.push(bas, bas + 2, bas + 1, bas + 1, bas + 2, bas + 3);

        this.orgu = gl.createVertexArray();
        gl.bindVertexArray(this.orgu);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(nokta), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 12, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 12, 8);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ucgen), gl.STATIC_DRAW);
        this.duvar = gl.createVertexArray();
        this.duvarYer = gl.createBuffer();
        gl.bindVertexArray(this.duvar);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.duvarYer);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 12, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 12, 8);
        gl.bindVertexArray(null);
    }

    // Yan yüzleri sınıra göre yeniler: durağan sahnede tam ayrıntı, geçişte karışmış sınır.
    duvarKur(a, b, t, A, B) {
        const anahtar = t <= 0 || a === b ? a : `${a}|${b}|${t.toFixed(4)}`;
        if (anahtar === this.sonDuvar) return;
        this.sonDuvar = anahtar;
        let v;
        if (anahtar === a) v = A.duvar ||= A.uzak ? duvarOr(A.uzak, A.g, A.y) : new Float32Array(0);
        else if (!A.uzak || !B.uzak) v = new Float32Array(0);
        else {
            const x = A.kaba ||= kabaIndir(A), y = B.kaba ||= kabaIndir(B);
            const d = this.karisim ||= new Float32Array(x.length);
            for (let i = 0; i < d.length; i++) d[i] = x[i] + (y[i] - x[i]) * t;
            v = duvarOr(d, ...KABA);
        }
        const gl = this.gl;
        gl.bindBuffer(gl.ARRAY_BUFFER, this.duvarYer);
        gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW);
        this.duvarSayi = v.length / 3;
    }

    araziEkle(ad, veri) {
        const gl = this.gl;
        const doku = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, doku);
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, veri.g, veri.y, 0, gl.RGBA, gl.FLOAT, veri.rg);
        this.dokuAyar();
        this.araziler.set(ad, { ...veri, doku });
        this.sonZemin = '';
    }

    boyutla() {
        const g = this.tuval.clientWidth, y = this.tuval.clientHeight;
        const W = Math.max(1, Math.round(g * this.oran)), H = Math.max(1, Math.round(y * this.oran));
        if (this.tuval.width !== W || this.tuval.height !== H) {
            this.tuval.width = W;
            this.tuval.height = H;
        }
        this.en = g;
        this.boy = y;
    }

    kameraKur(k, yari) {
        const en = this.en / this.boy;
        const p = k.egim * RAD, a = k.yon * RAD;
        const derinlik = yari[1] * Math.sin(p) + 0.1;
        const uzak = Math.max(yari[0] / (TAN * en * k.en), derinlik / (TAN * k.boy)) + yari[1] * Math.cos(p) * 0.6;
        const goz = [Math.sin(a) * Math.cos(p) * uzak, Math.sin(p) * uzak, Math.cos(a) * Math.cos(p) * uzak];
        const f = goz.map((v) => -v / uzak);
        const s = [-f[2], 0, f[0]];
        const sl = Math.hypot(s[0], s[2]) || 1;
        s[0] /= sl; s[2] /= sl;
        const u = [s[1] * f[2] - s[2] * f[1], s[2] * f[0] - s[0] * f[2], s[0] * f[1] - s[1] * f[0]];
        const bak = new Float32Array([
            s[0], u[0], -f[0], 0, s[1], u[1], -f[1], 0, s[2], u[2], -f[2], 0,
            -(s[0] * goz[0] + s[1] * goz[1] + s[2] * goz[2]), -(u[0] * goz[0] + u[1] * goz[1] + u[2] * goz[2]), f[0] * goz[0] + f[1] * goz[1] + f[2] * goz[2], 1,
        ]);
        const yk = Math.max(0.05, uzak - 4), uz = uzak + 6;
        // kx, ky: görüntüyü ekranda kaydırır (merceği kaydırma); perspektif bozulmaz.
        const iz = new Float32Array([1 / (TAN * en), 0, 0, 0, 0, 1 / TAN, 0, 0, -k.kx, -k.ky, -(uz + yk) / (uz - yk), -1, 0, 0, (-2 * uz * yk) / (uz - yk), 0]);
        this.kamera = carp(iz, bak);
        this.goz = goz;
    }

    // Zemin dokusunu ve ışık haritasını günceller; güneşin yönünü ve deniz düzeyini verir.
    isikKur(a, b, t, g) {
        const gl = this.gl;
        const A = this.araziler.get(a);
        const B = this.araziler.get(b) || A;
        const yari = g.yari;
        gl.disable(gl.BLEND);
        gl.disable(gl.DEPTH_TEST);
        gl.bindVertexArray(this.bosDizi);

        const anahtar = `${a}|${b}|${t.toFixed(4)}|${g.katA}|${g.katB}`;
        const zeminDegisti = anahtar !== this.sonZemin;
        if (zeminDegisti) {
            this.sonZemin = anahtar;
            const { p, u } = this.pZemin;
            gl.useProgram(p);
            gl.bindFramebuffer(gl.FRAMEBUFFER, this.zemin.fbo);
            gl.viewport(0, 0, this.zemin.g, this.zemin.y);
            gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.doku); gl.uniform1i(u.uA, 0);
            gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B.doku); gl.uniform1i(u.uB, 1);
            gl.uniform1f(u.uT, a === b ? 0 : t);
            gl.uniform1f(u.uKatA, g.katA); gl.uniform1f(u.uKatB, g.katB);
            gl.uniform1f(u.uTabanA, g.tabanA); gl.uniform1f(u.uTabanB, g.tabanB);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }

        const az = g.gunesYon * RAD, yk = g.gunesYuk * RAD;
        const gunes = [Math.sin(az) * Math.cos(yk), Math.sin(yk), -Math.cos(az) * Math.cos(yk)];
        const denizY = g.denizY, suSev = Math.max(denizY, g.suSev);
        const isikAnahtar = `${this.sonZemin}|${g.gunesYon.toFixed(2)}|${g.gunesYuk.toFixed(2)}|${suSev.toFixed(4)}|${g.deniz.toFixed(3)}`;
        if (isikAnahtar !== this.sonIsik) {
            this.sonIsik = isikAnahtar;
            const { p, u } = this.pIsik;
            gl.useProgram(p);
            gl.bindFramebuffer(gl.FRAMEBUFFER, this.isik.fbo);
            gl.viewport(0, 0, this.isik.g, this.isik.y);
            gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.zemin.doku); gl.uniform1i(u.uZ, 0);
            gl.uniform2f(u.uYari, yari[0], yari[1]);
            gl.uniform2f(u.uHucre, 1 / this.isik.g, 1 / this.isik.y);
            gl.uniform3fv(u.uGunes, gunes);
            gl.uniform1f(u.uDeniz, g.deniz); gl.uniform1f(u.uDenizY, suSev);
            gl.uniform1f(u.uTaban, g.dip); gl.uniform1f(u.uTepe, g.tepe * 1.15);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        return { gunes, denizY, suSev };
    }

    // Durum: a, b (arazi adları), t (0-1 geçiş), g (görünüm sayıları)
    ciz({ a, b, t, g }) {
        const gl = this.gl;
        const A = this.araziler.get(a);
        const B = this.araziler.get(b) || A;
        if (!A) return false;
        if (!this.orgu) this.orguKur(this.dar ? 280 : 500, this.dar ? 200 : 360);
        this.boyutla();
        const yari = g.yari;
        const { gunes, denizY, suSev } = this.isikKur(a, b, t, g);

        this.kameraKur(g.kamera, yari);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, this.tuval.width, this.tuval.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clearDepth(1);
        gl.depthMask(true);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        if (g.duvar > 0.01) this.duvarKur(a, b, a === b ? 0 : t, A, B);
        const { p, u } = this.pArazi;
        gl.useProgram(p);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.zemin.doku); gl.uniform1i(u.uZ, 0);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.isik.doku); gl.uniform1i(u.uL, 1);
        gl.uniformMatrix4fv(u.uKamera, false, this.kamera);
        gl.uniform2f(u.uYari, yari[0], yari[1]);
        gl.uniform3fv(u.uGunes, gunes);
        for (const [ad, r] of Object.entries(g.renk)) if (u[ad]) gl.uniform3f(u[ad], r[0], r[1], r[2]);
        const sayilar = {
            uDeniz: g.deniz, uDenizY: denizY, uTaban: g.dip, uTepe: g.tepe, uSuAlfa: g.suAlfa, uKomsuAlfa: g.komsuAlfa, uKenar: g.kenar,
            uAralik: g.aralik, uCizgi: g.cizgi, uDerinlik: g.derinlik, uSuSev: suSev, uZeminGolge: g.zeminGolge, uDuvar: g.duvar, uEsik: g.esik,
        };
        for (const [ad, d] of Object.entries(sayilar)) if (u[ad]) gl.uniform1f(u[ad], d);

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.bindVertexArray(this.orgu);
        if (g.zeminGolge > 0.01) {
            gl.disable(gl.DEPTH_TEST);
            gl.uniform1f(u.uKip, 2);
            gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_INT, this.ustSayi * 4);
        }
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        if (g.duvar > 0.01) {
            gl.uniform1f(u.uKip, 1);
            gl.bindVertexArray(this.duvar);
            gl.drawArrays(gl.TRIANGLES, 0, this.duvarSayi);
            gl.bindVertexArray(this.orgu);
        }
        gl.uniform1f(u.uKip, 0);
        gl.drawElements(gl.TRIANGLES, this.ustSayi, gl.UNSIGNED_INT, 0);
        gl.bindVertexArray(null);
        this.son = { A, g };
        return true;
    }

    /* ---------- Yer hesapları ---------- */

    yukseklik(A, u, v) {
        const x = Math.min(A.g - 1, Math.max(0, Math.round(u * A.g - 0.5)));
        const y = Math.min(A.y - 1, Math.max(0, Math.round(v * A.y - 0.5)));
        const i = (y * A.g + x) * A.kanal;
        return { m: A.rg[i] * 1000, ulke: A.rg[i + 2] > 0.5 };
    }

    // Enlem ve boylamı ekrandaki yerine çevirir.
    ekrana(ad, boylam, enlem, g, ek = 0) {
        const A = this.araziler.get(ad);
        if (!A || !this.kamera) return null;
        const [x, y] = izdusum(boylam, enlem, A.merkez);
        const u = (x / A.yari[0] + 1) / 2, v = (1 - y / A.yari[1]) / 2;
        if (u < 0 || u > 1 || v < 0 || v > 1) return null;
        const yuk = Math.max((this.yukseklik(A, u, v).m - g.tabanA) * g.katA, g.deniz ? g.denizY : -9) + ek;
        const n = noktaCarp(this.kamera, (u - 0.5) * 2 * g.yari[0], yuk, (v - 0.5) * 2 * g.yari[1]);
        return [(n[0] * 0.5 + 0.5) * this.en, (0.5 - n[1] * 0.5) * this.boy];
    }

    // Ekrandaki noktanın araziye düştüğü yer: enlem, boylam ve yükseklik.
    yerBul(ad, px, py, g) {
        const A = this.araziler.get(ad);
        if (!A || !this.kamera) return null;
        const ters = tersi(this.kamera);
        const nx = (px / this.en) * 2 - 1, ny = 1 - (py / this.boy) * 2;
        const o = noktaCarp(ters, nx, ny, -1), s = noktaCarp(ters, nx, ny, 1);
        const d = [s[0] - o[0], s[1] - o[1], s[2] - o[2]];
        if (d[1] >= 0) return null;
        const t0 = (g.tepe * 1.2 - o[1]) / d[1], t1 = (Math.min(0, g.denizY) - 0.02 - o[1]) / d[1];
        for (let i = 0; i <= 260; i++) {
            const t = t0 + ((t1 - t0) * i) / 260;
            const x = o[0] + d[0] * t, y = o[1] + d[1] * t, z = o[2] + d[2] * t;
            const u = x / g.yari[0] / 2 + 0.5, v = z / g.yari[1] / 2 + 0.5;
            if (u < 0 || u > 1 || v < 0 || v > 1) continue;
            const h = this.yukseklik(A, u, v);
            const yer = (h.m - g.tabanA) * g.katA;
            if (y <= (g.deniz ? Math.max(yer, g.denizY) : yer)) {
                const [boylam, enlem] = tersIzdusum((u * 2 - 1) * A.yari[0], (1 - v * 2) * A.yari[1], A.merkez);
                return { boylam, enlem, m: h.m, ulke: h.ulke, u, v };
            }
        }
        return null;
    }
}

/* ---------- Lambert eşit alanlı izdüşüm (kilometre) ---------- */

const R = 6371;

export function izdusum(boylam, enlem, [b0, e0]) {
    const l = (boylam - b0) * RAD, f = enlem * RAD, f0 = e0 * RAD;
    const k = Math.sqrt(2 / (1 + Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l)));
    return [R * k * Math.cos(f) * Math.sin(l), R * k * (Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l))];
}

export function tersIzdusum(x, y, [b0, e0]) {
    const r = Math.hypot(x, y) || 1e-9, c = 2 * Math.asin(r / (2 * R)), f0 = e0 * RAD;
    const enlem = Math.asin(Math.cos(c) * Math.sin(f0) + (y * Math.sin(c) * Math.cos(f0)) / r) / RAD;
    const boylam = b0 + Math.atan2(x * Math.sin(c), r * Math.cos(f0) * Math.cos(c) - y * Math.sin(f0) * Math.sin(c)) / RAD;
    return [boylam, enlem];
}
