// Ay küresi: NASA'nın renk ve yükseklik haritalarıyla güney kutbuna yakından bakan tam küre.
// Haritalar güney kutbu merkezli eşit alanlı izdüşümdedir; kutup çevresinde daha ayrıntılı ikinci bir yama vardır.

const ORTAK = `
uniform sampler2D uKure, uKutup;
uniform vec4 uOlcu; // küre yarım eni, yama yarım eni, küre hücresi, yama hücresi
vec2 duz(vec3 d) { return d.xy * sqrt(2.0 / max(1e-4, 1.0 - d.z)); }
float genel(vec3 d) { vec2 p = duz(d) / uOlcu.x; return textureLod(uKure, vec2(p.x, -p.y) * 0.5 + 0.5, 0.0).r; }
float yama(vec3 d) { vec2 p = duz(d) / uOlcu.y; return textureLod(uKutup, vec2(p.x, -p.y) * 0.5 + 0.5, 0.0).r; }
float payi(vec3 d) { return 1.0 - smoothstep(0.86, 0.985, length(duz(d)) / uOlcu.y); }
`;

const KURE_V = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aAci;
uniform mat4 uKamera;
uniform float uAbart;
out vec3 vYon;
${ORTAK}
void main() {
    vYon = vec3(sin(aAci.x) * sin(aAci.y), sin(aAci.x) * cos(aAci.y), -cos(aAci.x));
    gl_Position = uKamera * vec4(vYon * (1.0 + genel(vYon) * uAbart), 1.0);
}`;

const KURE_F = `#version 300 es
precision highp float;
in vec3 vYon;
out vec4 o;
uniform sampler2D uRenk;
uniform vec3 uGunes, uGoz;
uniform float uAbart;
${ORTAK}
float H(vec3 d, float w) {
    d = normalize(d);
    if (w > 0.999) return yama(d);
    return w > 0.001 ? mix(genel(d), yama(d), w) : genel(d);
}
void main() {
    vec3 d = normalize(vYon);
    vec3 t1 = normalize(cross(d, abs(d.x) < 0.8 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0)));
    vec3 t2 = cross(d, t1);
    float w = payi(d), e = mix(uOlcu.z, uOlcu.w * 1.1, step(0.5, w));
    float h = H(d, w);
    vec2 g = vec2(H(d + t1 * e, w) - H(d - t1 * e, w), H(d + t2 * e, w) - H(d - t2 * e, w)) / (2.0 * e) * uAbart;
    vec3 n = normalize(d - t1 * g.x - t2 * g.y);

    // Gölge: güneşe doğru yürünür, arazi ışını keserse nokta karanlıkta kalır.
    float dik = dot(d, uGunes);
    vec3 yatay = normalize(uGunes - d * dik + 1e-5);
    float egim = dik / max(0.05, sqrt(1.0 - dik * dik)), s = e * 1.6, ortu = 0.0;
    for (int i = 0; i < 20; i++) {
        vec3 q = d + yatay * s;
        float isin = h * uAbart + s * egim + s * s * 0.5;
        ortu = max(ortu, (H(q, payi(normalize(q)) * step(0.001, w)) * uAbart - isin) / (s * 0.10 + 0.0004));
        s *= 1.24;
    }
    float isik = max(0.0, dot(n, uGunes)) * (1.0 - smoothstep(0.0, 1.0, ortu)) * smoothstep(-0.06, 0.10, dik);

    vec2 p = duz(d) / uOlcu.x;
    vec3 renk = texture(uRenk, vec2(p.x, -p.y) * 0.5 + 0.5).rgb;
    renk = pow(renk, vec3(1.25)) * 1.75;
    float bakis = max(0.0, dot(n, normalize(uGoz - d)));
    vec3 col = renk * (isik * 1.12 + 0.035 + 0.05 * bakis);
    col = col / (1.0 + max(0.0, max(col.r, col.g) - 0.75) * 0.6);
    o = vec4(pow(clamp(col, 0.0, 1.0), vec3(0.86)), 1.0);
}`;

const RAD = Math.PI / 180;
const yonu = (boylam, enlem) => {
    const c = Math.cos(enlem * RAD);
    return [c * Math.sin(boylam * RAD), c * Math.cos(boylam * RAD), Math.sin(enlem * RAD)];
};
const vektor = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const ic = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const YARICAP = 1737.4;

export class AyKuresi {
    static async kur(motor, oku, kok, surum) {
        const resim = fetch(`${kok}ay-renk.webp?v=${surum}`).then((y) => {
            if (!y.ok) throw new Error(`Ay görseli alınamadı (HTTP ${y.status})`);
            return y.blob();
        }).then((b) => createImageBitmap(b));
        const [kure, kutup, renk] = await Promise.all([oku(`${kok}ay.kbr?v=${surum}`), oku(`${kok}ay-kutup.kbr?v=${surum}`), resim]);
        const k = new AyKuresi(motor, kure, kutup, renk);
        await motor.derle();
        return k;
    }

    constructor(motor, kure, kutup, renk) {
        const gl = motor.gl;
        this.motor = motor;
        this.p = motor.program(KURE_V, KURE_F);
        this.olcu = [kure.yari[0], kutup.yari[0], (2 * kure.yari[0]) / kure.g, (2 * kutup.yari[0]) / kutup.g];
        this.dokular = [kure, kutup].map((v) => {
            const r = new Float32Array(v.g * v.y);
            for (let i = 0; i < r.length; i++) r[i] = (v.rg[i * v.kanal] * 1000 - v.taban) / 1000 / YARICAP;
            const d = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, d);
            gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, v.g, v.y, 0, gl.RED, gl.FLOAT, r);
            motor.dokuAyar();
            return d;
        });
        const d = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, d);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, renk);
        motor.dokuAyar();
        this.dokular.push(d);
        this.orguKur(150, 220);
    }

    orguKur(nt, nl) {
        const gl = this.motor.gl, nokta = [], ucgen = [];
        for (let j = 0; j <= nt; j++) for (let i = 0; i <= nl; i++) nokta.push((j / nt) * Math.PI * 0.86, (i / nl) * Math.PI * 2);
        for (let j = 0; j < nt; j++)
            for (let i = 0; i < nl; i++) {
                const a = j * (nl + 1) + i;
                ucgen.push(a, a + nl + 1, a + 1, a + 1, a + nl + 1, a + nl + 2);
            }
        this.sayi = ucgen.length;
        this.orgu = gl.createVertexArray();
        gl.bindVertexArray(this.orgu);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(nokta), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ucgen), gl.STATIC_DRAW);
        gl.bindVertexArray(null);
    }

    // k: enlem, boylam (bakılan yer), uzak (yarıçap cinsinden), boy (kürenin yarım yüksekliğe oranı), kx, ky
    ciz(k, [gunesYon, gunesYuk]) {
        const m = this.motor, gl = m.gl;
        m.boyutla();
        const en = m.en / m.boy, boy = Math.min(k.boy, en * k.en);
        const v = yonu(k.boylam, k.enlem);
        const c = Math.cos(k.enlem * RAD), s = Math.sin(k.enlem * RAD);
        const u = [-s * Math.sin(k.boylam * RAD), -s * Math.cos(k.boylam * RAD), c];
        const r = vektor(u, v);
        const f = boy * Math.sqrt(k.uzak * k.uzak - 1), yk = Math.max(0.02, k.uzak - 1.1), uz = k.uzak + 1.2;
        const z1 = -(uz + yk) / (uz - yk), z2 = (-2 * uz * yk) / (uz - yk);
        const K = new Float32Array(16);
        for (let i = 0; i < 3; i++) {
            K[i * 4] = (f / en) * r[i] - k.kx * v[i];
            K[i * 4 + 1] = f * u[i] - k.ky * v[i];
            K[i * 4 + 2] = z1 * v[i];
            K[i * 4 + 3] = -v[i];
        }
        K[12] = k.kx * k.uzak; K[13] = k.ky * k.uzak; K[14] = -z1 * k.uzak + z2; K[15] = k.uzak;
        const a = gunesYon * RAD, h = gunesYuk * RAD;
        const g = [Math.sin(a) * Math.cos(h), Math.cos(a) * Math.cos(h), Math.sin(h)];
        const gunes = [0, 1, 2].map((i) => r[i] * g[0] + u[i] * g[1] + v[i] * g[2]);
        this.kamera = K;
        this.goz = v.map((x) => x * k.uzak);

        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, m.tuval.width, m.tuval.height);
        gl.clearColor(0, 0, 0, 0);
        gl.depthMask(true);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.disable(gl.BLEND);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        const { p, u: y } = this.p;
        gl.useProgram(p);
        ['uKure', 'uKutup', 'uRenk'].forEach((ad, i) => {
            gl.activeTexture(gl.TEXTURE0 + i);
            gl.bindTexture(gl.TEXTURE_2D, this.dokular[i]);
            gl.uniform1i(y[ad], i);
        });
        gl.uniformMatrix4fv(y.uKamera, false, K);
        gl.uniform4fv(y.uOlcu, this.olcu);
        gl.uniform3fv(y.uGunes, gunes);
        gl.uniform3fv(y.uGoz, this.goz);
        gl.uniform1f(y.uAbart, k.abart);
        gl.bindVertexArray(this.orgu);
        gl.drawElements(gl.TRIANGLES, this.sayi, gl.UNSIGNED_INT, 0);
        gl.bindVertexArray(null);
    }

    ekrana(boylam, enlem) {
        const d = yonu(boylam, enlem), K = this.kamera;
        if (!K || ic(d, this.goz) < 1.02) return null;
        const w = K[3] * d[0] + K[7] * d[1] + K[11] * d[2] + K[15];
        const x = (K[0] * d[0] + K[4] * d[1] + K[8] * d[2] + K[12]) / w, y = (K[1] * d[0] + K[5] * d[1] + K[9] * d[2] + K[13]) / w;
        return [(x * 0.5 + 0.5) * this.motor.en, (0.5 - y * 0.5) * this.motor.boy];
    }
}
