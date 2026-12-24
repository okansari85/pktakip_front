// Hidrant kabini (TS 9811, yangın hortumu ve malzeme dolabı) 3B bulgu görünümü (sahne: sahne.js). Hidrantın kendisi ayrı model: hidrant.js.
// Model: ayaklı, iki kapağı açık sac dolap; üstte askıda lanslar ve anahtarlar, rafta rakor / dağıtıcı, altta rulo hortumlar. Önü +z, ölçüler metre.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const W = 1.1, Y0 = 0.35, Y1 = 1.45, D = 0.32, ZO = D / 2, T = 0.014 // kabin genişliği, alt / üst kot, derinlik, ön yüz, sac kalınlığı
const YM = (Y0 + Y1) / 2, H = Y1 - Y0, KW = W / 2 - 0.004, RY = 0.86 // kapak genişliği, raf kotu
const AZ = -ZO + 0.06 // askıdaki malzemenin z'si
const LY = [1.33, 1.22], NY = 1.1, RX = [-0.36, 0, 0.36], HR = 0.165, HY = Y0 + T + HR // lans / anahtar kotları, rulo hortum x'leri, yarıçapı, merkez kotu
const HZ = 0.075 // öndeki ruloların ön yüzü (yaklaşık)
const KA = THREE.MathUtils.degToRad(150) // kapak açıklığı
// Kapak üstündeki yerel (x = menteşeden uzaklık, z = kapağın dışına doğru) nokta → sahne; s = -1 sol, 1 sağ kapak
const kapida = (s, x, y, z) => [s * (W / 2 - x * Math.cos(KA) + z * Math.sin(KA)), y, ZO + x * Math.sin(KA) + z * Math.cos(KA)]

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  govde: [0.25, Y1, 0.05], kapi: kapida(1, 0.27, 0.55, -0.01), kapi_kilidi: kapida(1, KW - 0.05, 0.9, -0.03), mentese: [-W / 2, 1.25, ZO + 0.012], ayak: [0.45, 0.17, 0.14], raf: [0.45, RY, ZO - 0.02],
  hortum: [RX[0], HY + 0.09, HZ], hortum_rakoru: [RX[1] - 0.02, HY + HR + 0.05, HZ - 0.01], lans: [0.1, LY[0], AZ + 0.03], anahtar: [-0.2, NY, AZ + 0.02], rakor_anahtari: [0.3, NY + 0.017, AZ + 0.018],
  reduksiyon: [-0.36, RY + 0.09, 0.06], dagitici: [0.2, RY + 0.08, 0.05], levha: [0, Y1 + 0.16, 0.012], talimat: kapida(-1, 0.27, 1.12, -0.004), pk_etiketi: kapida(1, 0.27, 1.22, -0.004)
}
const IC_SAG = [-0.5, 0, 0.87], IC_SOL = [0.5, 0, 0.87], ON = [0, 0, 1] // açık kapakların iç yüzü birbirine bakar
const YON = { kapi: IC_SAG, kapi_kilidi: IC_SAG, talimat: IC_SOL, pk_etiketi: IC_SAG, raf: ON, hortum: ON, hortum_rakoru: ON, lans: ON, anahtar: ON, rakor_anahtari: ON, reduksiyon: ON, dagitici: ON, levha: ON, mentese: ON }
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı) ----
const rulo = r => `<path class="cz" d="M50 50${Array.from({ length: 49 }, (_, i) => { const a = i * Math.PI / 6, q = 4 + i * (r - 4) / 48; return `L${(50 + q * Math.cos(a)).toFixed(1)} ${(50 + q * Math.sin(a)).toFixed(1)}` }).join('')}" stroke-width="3"/>`
const dolap = `<rect class="cz dolu" x="26" y="12" width="48" height="66" rx="2"/><rect class="cz ak" x="31" y="17" width="38" height="56"/><path class="cz ince" d="M31 42H69"/>`
const CIZIM = {
  govde: `${dolap}<path class="cz koyu" d="M30 78h6v12h-6ZM64 78h6v12h-6Z"/><path class="kus dolu" d="M36 60q5-4 9 0q3 5-2 8q-7 1-7-8Z"/><circle class="kus dolu" cx="56" cy="66" r="3"/><path class="kus" d="M26 24L34 30L28 36L36 42"/>`,
  kapi: `${dolap}<path class="cz dolu" d="M26 12L8 20V88L26 78Z"/><path class="kus" d="M74 12L92 26V92L74 78Z" stroke-dasharray="3 2.5"/><path class="kus" d="M80 44l8 12M88 44l-8 12"/>`,
  kapi_kilidi: `<rect class="cz dolu" x="8" y="10" width="40" height="80"/><rect class="cz dolu" x="52" y="10" width="40" height="80"/><rect class="cz koyu" x="56" y="34" width="13" height="34" rx="4"/><path class="cz" d="M62 42H44" stroke-width="5"/><circle class="cz ak" cx="62.5" cy="58" r="3.5"/><path class="kus" d="M50 14V86" stroke-dasharray="4 3"/><path class="kus" d="M76 44l10 12M86 44l-10 12"/>`,
  mentese: `<path class="cz dolu" d="M8 14H44V86H8ZM56 14H92V86H56Z"/><rect class="cz koyu" x="44" y="26" width="12" height="16" rx="3"/><rect class="cz koyu" x="44" y="58" width="12" height="16" rx="3"/>${[34, 66].map(y => `<circle class="cz ak" cx="36" cy="${y}" r="3"/><circle class="cz ak" cx="64" cy="${y}" r="3"/>`).join('')}<path class="kus" d="M40 54L48 62L44 68L54 78"/><path class="kus" d="M58 82q8 4 4 10"/>`,
  ayak: `<rect class="cz dolu" x="10" y="8" width="80" height="22"/><rect class="cz koyu" x="22" y="30" width="10" height="54"/><rect class="cz koyu" x="68" y="30" width="10" height="54"/><path class="cz koyu" d="M14 84h26v6H14ZM60 84h26v6H60Z"/><path class="kus" d="M66 48L74 54L69 59L80 66"/><path class="kus" d="M56 94H92" stroke-dasharray="3 2.5"/>`,
  raf: `<path class="cz" d="M14 10V90M86 10V90" stroke-width="3"/><path class="kus" d="M14 38L86 52" stroke-width="4"/><path class="cz koyu" d="M14 40L26 40L14 54Z"/><path class="kus" d="M86 40H74L86 54Z" stroke-dasharray="3 2"/><path class="cz koyu" d="M34 28h18v14H34Z"/><path class="cz ince" d="M14 80H86"/><path class="kus" d="M46 62v14M41 70l5 7 5-7"/>`,
  hortum: `${rulo(36)}<path class="cz dolu" d="M50 86H88V78H56Z"/><path class="kus" d="M22 34L32 40L27 46L38 52" stroke-width="3"/><circle class="kus dolu" cx="70" cy="34" r="3"/><circle class="kus dolu" cx="76" cy="42" r="2.2"/><path class="kus" d="M62 28Q78 28 80 48" stroke-dasharray="3 2.5"/>`,
  hortum_rakoru: `<path class="cz ak" d="M4 36H46V64H4Z"/><path class="cz koyu" d="M34 34h5v32h-5ZM42 34h5v32h-5Z"/><rect class="cz dolu" x="47" y="32" width="18" height="36"/><rect class="cz koyu" x="65" y="24" width="14" height="52" rx="2"/><path class="cz dolu" d="M79 26H88V38H79ZM79 62H88V74H79Z"/><path class="kus" d="M50 34L58 44L53 50L62 58L56 66"/>${damla(38, 80)}${damla(48, 86)}`,
  lans: `<rect class="cz koyu" x="6" y="38" width="13" height="24" rx="2"/><path class="cz dolu" d="M19 42L58 44V56L19 58Z"/><path class="cz koyu" d="M34 43h16v14H34Z"/><path class="cz dolu" d="M58 40H76L92 34V66L76 60H58Z"/><path class="cz" d="M42 43L48 26H60"/><path class="kus" d="M66 40L72 48L67 54L74 61"/>${damla(82, 78)}${damla(72, 82)}`,
  anahtar: `<rect class="cz koyu" x="10" y="20" width="9" height="60" rx="3"/><rect class="cz dolu" x="19" y="46" width="56" height="8"/><path class="cz koyu" d="M75 38H88L92 50L88 62H75Z"/><path class="kus" d="M8 14H94V86H8Z" stroke-dasharray="4 3"/><path class="kus" d="M42 30l14 40M56 30l-14 40"/>`,
  rakor_anahtari: `<path class="cz dolu" d="M8 62L50 44L56 54L14 74Q6 74 8 62Z"/><path class="cz dolu" d="M50 44A24 24 0 0 1 92 40L82 46A14 14 0 0 0 60 56L54 60Z"/><path class="cz koyu" d="M82 36h12v12H82Z"/><path class="kus" d="M62 72a22 22 0 0 0 28-10" stroke-dasharray="3 2.5"/><path class="kus" d="M26 48L34 56L30 62L38 70"/>`,
  reduksiyon: `<rect class="cz koyu" x="10" y="20" width="14" height="60" rx="2"/><path class="cz dolu" d="M24 26H40L60 38V62L40 74H24Z"/><rect class="cz koyu" x="60" y="32" width="13" height="36" rx="2"/><path class="cz dolu" d="M73 34H82V44H73ZM73 56H82V66H73Z"/><path class="kus" d="M84 28v44" stroke-dasharray="3 2.5"/><path class="kus" d="M36 36L44 46L38 52L47 62"/>`,
  dagitici: `<rect class="cz koyu" x="40" y="8" width="20" height="12" rx="2"/><path class="cz dolu" d="M43 20H57V42L82 66L72 76L50 56L28 76L18 66L43 42Z"/><path class="cz koyu" d="M66 78L84 60L92 68L74 86ZM34 78L16 60L8 68L26 86Z"/><path class="cz" d="M66 54L80 42M34 54L20 42" stroke-width="4"/>${damla(50, 74)}${damla(50, 88)}<path class="kus" d="M74 34l12 12M86 34l-12 12"/>`,
  levha: `<path class="cz" d="M32 68V88M68 68V88"/><rect class="cz" x="6" y="26" width="88" height="42" rx="3" style="fill:#c62828"/><path d="M18 40H82M28 54H72" stroke="#fff" stroke-width="6" fill="none"/><path class="kus" d="M12 66L28 28M34 66L50 28M58 66L74 28" stroke-dasharray="3 2.5" style="stroke:#7f0000"/>`,
  talimat: `<rect class="cz ak" x="20" y="8" width="60" height="84" rx="2"/><path class="cz" d="M28 20H72" stroke-width="4"/><path class="cz ince" d="M36 34H72M36 46H72M36 58H72M36 70H72"/><circle cx="30" cy="34" r="2.4" fill="#2b2f34"/><circle cx="30" cy="46" r="2.4" fill="#2b2f34"/><circle cx="30" cy="58" r="2.4" fill="#2b2f34"/><path class="kus" d="M80 74L62 92L66 76Z"/><path class="kus" d="M26 80L48 28M44 84L66 30" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (kırmızı sac dolap, açık gri iç, bez hortum, alüminyum rakorlar) ----
const malzemeler = mat => ({
  sac: mat('#b01c1f', 0.3, 0.42), ic: mat('#e4e1d9', 0.1, 0.7), alu: mat('#c9ced4', 0.9, 0.3), celik: mat('#3d4146', 0.7, 0.45), cinko: mat('#b9bfc6', 0.9, 0.3), hortum: mat('#ece3cc', 0, 0.85), serit: mat('#b3261e', 0, 0.8),
  siyah: mat('#1c1e21', 0.1, 0.6), pirinc: mat('#c99a35', 1, 0.28), sari: mat('#f2b200', 0.1, 0.45), beton: mat('#c2beb5', 0, 0.95), dokum: mat('#a3161b', 0.25, 0.5)
})

const xs = (r0, r1, x0, x1, y, z, m, n = 20) => mesh(new THREE.CylinderGeometry(r1, r0, x1 - x0, n).rotateZ(-Math.PI / 2), m, [(x0 + x1) / 2, y, z]) // r0: x0 ucundaki yarıçap
const ys = (r, y0, y1, x, z, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, y1 - y0, n), m, [x, (y0 + y1) / 2, z])
const zs = (r, z0, z1, x, y, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, z1 - z0, n).rotateX(Math.PI / 2), m, [x, y, (z0 + z1) / 2])
const kutu = (w, h, d, x, y, z, m, r = 0.004) => mesh(yb(w, h, d, r), m, [x, y, z])
const yazili = doku => new THREE.MeshStandardMaterial({ map: doku, roughness: 0.55 })

function modelKur(model, sahneEkle, M) {
  // Dolap zaten kırmızı: seçilince hafif ışıma da verilsin (hidrant.js ile aynı yol)
  const ekle = (ad, ...nesneler) => {
    if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && !m.material.emissive.getHex()) m.material.emissive.set('#010000') })
    sahneEkle(ad, ...nesneler)
  }

  // ---- Beton zemin, ayaklar, kabin gövdesi ----
  ekle(null, kutu(1.3, 0.05, 0.6, 0, 0.025, 0, M.beton, 0.012))
  for (const x of [-0.45, 0.45]) {
    for (const z of [-0.11, 0.11]) ekle('ayak', kutu(0.045, Y0 - 0.05, 0.045, x, (Y0 + 0.05) / 2, z, M.celik), kutu(0.1, 0.01, 0.1, x, 0.055, z, M.celik), ...[-0.034, 0.034].map(d => ys(0.007, 0.06, 0.072, x + d, z + (z > 0 ? 0.034 : -0.034), M.cinko, 6)))
    ekle('ayak', kutu(0.03, 0.03, 0.2, x, 0.16, 0, M.celik))
  }
  ekle('govde', kutu(W, H, T, 0, YM, -ZO + T / 2, M.sac), ...[-1, 1].map(s => kutu(T, H, D, s * (W / 2 - T / 2), YM, 0, M.sac)), kutu(W, T, D, 0, Y0 + T / 2, 0, M.sac), kutu(W + 0.05, T, D + 0.06, 0, Y1 + T / 2, 0.012, M.sac, 0.006))
  ekle(null, kutu(W - 2 * T, H - 2 * T, 0.003, 0, YM, -ZO + T + 0.002, M.ic, 0.001), ...[-1, 1].map(s => kutu(0.003, H - 2 * T, D - T - 0.012, s * (W / 2 - T - 0.0015), YM, 0.003, M.ic, 0.001)))
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) ekle(null, kutu(0.003, 0.012, 0.14, s * (W / 2 + 0.001), 0.46 + i * 0.03, 0, M.siyah, 0.001)) // havalandırma yarıkları

  // ---- Raf ve askı kancaları ----
  ekle('raf', kutu(W - 2 * T - 0.006, 0.012, D - 0.05, 0, RY, -0.01, M.cinko), kutu(W - 2 * T - 0.006, 0.035, 0.008, 0, RY + 0.01, D / 2 - 0.036, M.cinko))
  const kanca = (x, y) => [zs(0.005, -ZO + T, AZ + 0.026, x, y, M.celik, 8), ys(0.005, y, y + 0.024, x, AZ + 0.026, M.celik, 8)]
  for (const y of LY) ekle('raf', ...kanca(-0.2, y - 0.03), ...kanca(0.13, y - 0.03))
  ekle('raf', ...kanca(-0.36, NY - 0.017), ...kanca(-0.05, NY - 0.017), ...kanca(0.17, NY - 0.017))

  // ---- Kapaklar (ikisi de açık): sac, iç çerçeve, menteşeler, kilit; dış yüzde beyaz yazı ----
  const kapak = s => { const g = new THREE.Group(); g.position.set(s * W / 2, YM, ZO); g.rotation.y = s * KA; return g } // yerel x: menteşeden kabin ortasına doğru -s
  const disYazi = tuvalDoku(520, 200, (c, w, h) => { c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 92px Segoe UI, Arial'; c.fillText('HİDRANT', w / 2, h / 2 - 36); c.font = '700 52px Segoe UI, Arial'; c.fillText('MALZEME DOLABI', w / 2, h / 2 + 46) })
  for (const s of [-1, 1]) {
    const g = kapak(s), m = -s * KW / 2
    g.add(kutu(KW, H - 0.01, T, m, 0, T / 2, M.sac), ...[-1, 1].flatMap(i => [kutu(0.018, H - 0.05, 0.016, m + i * (KW / 2 - 0.018), 0, -0.007, M.sac), kutu(KW - 0.05, 0.018, 0.016, m, i * (H / 2 - 0.03), -0.007, M.sac)]))
    ekle('kapi', g)
    const yz = kapak(s); yz.add(mesh(new THREE.PlaneGeometry(0.44, 0.17), new THREE.MeshStandardMaterial({ map: disYazi, roughness: 0.5, transparent: true, alphaTest: 0.1 }), [m, 0.2, T + 0.001])); ekle(null, yz)
    for (const y of [Y0 + 0.16, YM, Y1 - 0.2]) ekle('mentese', ys(0.011, y - 0.04, y + 0.04, s * (W / 2 + 0.004), ZO + 0.004, M.cinko, 14), kutu(0.004, 0.06, 0.04, s * (W / 2 + 0.002), y, ZO - 0.022, M.cinko, 0.001))
  }
  const kl = kapak(1), kx = -(KW - 0.05)
  kl.add(kutu(0.035, 0.12, 0.014, kx, 0, T + 0.006, M.siyah), kutu(0.02, 0.08, 0.014, kx, 0.01, T + 0.02, M.celik), zs(0.008, T + 0.01, T + 0.018, kx, -0.045, M.cinko, 12), // dışta kol
    kutu(0.045, 0.06, 0.025, kx, 0, -0.013, M.celik), kutu(0.07, 0.02, 0.008, kx - 0.02, 0, -0.03, M.cinko, 0.002), ...[-1, 1].map(i => ys(0.005, i > 0 ? 0.03 : -0.48, i > 0 ? 0.48 : -0.03, kx, -0.016, M.cinko, 8))) // içte dil ve sürgü çubukları
  ekle('kapi_kilidi', kl)

  // ---- Lanslar (askıda): düz ağızlı ve sis / jet ayarlı ----
  const tirnak = (x, y, z, r) => [-1, 1].map(i => kutu(0.016, 0.016, 0.018, x, y + i * r, z, M.alu, 0.003))
  ekle('lans', xs(0.034, 0.034, -0.32, -0.28, LY[0], AZ, M.alu), ...tirnak(-0.325, LY[0], AZ, 0.026), xs(0.024, 0.022, -0.28, -0.14, LY[0], AZ, M.alu), xs(0.028, 0.028, -0.14, 0.02, LY[0], AZ, M.siyah), xs(0.022, 0.011, 0.02, 0.26, LY[0], AZ, M.alu), xs(0.015, 0.015, 0.26, 0.28, LY[0], AZ, M.alu),
    xs(0.034, 0.034, -0.32, -0.28, LY[1], AZ, M.alu), ...tirnak(-0.325, LY[1], AZ, 0.026), xs(0.024, 0.024, -0.28, -0.1, LY[1], AZ, M.alu), kutu(0.07, 0.056, 0.056, -0.065, LY[1], AZ, M.alu, 0.01), xs(0.024, 0.024, -0.03, 0.1, LY[1], AZ, M.siyah), xs(0.026, 0.04, 0.1, 0.18, LY[1], AZ, M.serit), xs(0.043, 0.043, 0.18, 0.215, LY[1], AZ, M.siyah),
    ...[-1, 1].map(i => cubuk([-0.065, LY[1] + 0.02, AZ + i * 0.033], [-0.02, LY[1] + 0.055, AZ + i * 0.033], 0.005, M.siyah)), xs(0.007, 0.007, -0.02, -0.018, LY[1] + 0.055, AZ, M.siyah), zs(0.007, AZ - 0.038, AZ + 0.038, -0.02, LY[1] + 0.055, M.siyah, 10))

  // ---- Hidrant anahtarı (T kollu, beşgen lokmalı) ve rakor (storz) anahtarı ----
  ekle('anahtar', ys(0.011, NY - 0.09, NY + 0.09, -0.44, AZ, M.celik, 12), xs(0.01, 0.01, -0.44, 0.02, NY, AZ, M.celik, 12), xs(0.03, 0.03, 0.02, 0.075, NY, AZ, M.celik, 5), xs(0.017, 0.017, 0.075, 0.077, NY, AZ, M.siyah, 5))
  const ra = new THREE.Group(); ra.position.set(0.4, NY - 0.005, AZ + 0.004)
  ra.add(mesh(new THREE.TorusGeometry(0.052, 0.011, 8, 24, Math.PI * 1.15), M.alu, [0, 0, 0], [0, 0, -Math.PI * 0.6]), cubuk([-0.02, 0.05, 0], [-0.24, 0, 0], 0.011, M.alu, true), kutu(0.02, 0.026, 0.02, -0.034, -0.046, 0, M.alu))
  ekle('rakor_anahtari', ra)

  // ---- Rafta: rakor / redüksiyonlar ve Y dağıtıcı ----
  const storz = (x, y, z, r, h = 0.035) => [ys(r, y, y + h, x, z, M.alu, 28), ys(r * 0.72, y + h, y + h + 0.002, x, z, M.siyah, 24), ...[0, 1].map(i => kutu(0.02, 0.018, 0.022, x + (i ? 1 : -1) * r * 0.86, y + h + 0.007, z, M.alu, 0.003))]
  const RU = RY + 0.007
  ekle('reduksiyon', ys(0.058, RU, RU + 0.03, -0.36, 0.0, M.alu, 28), mesh(new THREE.CylinderGeometry(0.036, 0.052, 0.045, 28), M.alu, [-0.36, RU + 0.052, 0.0]), ...storz(-0.36, RU + 0.074, 0.0, 0.042, 0.022), ...storz(-0.2, RU, 0.01, 0.052), ...storz(-0.2, RU + 0.05, 0.01, 0.052))
  const dg = new THREE.Group(); dg.position.set(0.2, RU + 0.055, 0) // yatık: giriş solda, iki çıkış sağda
  dg.add(xs(0.052, 0.052, -0.16, -0.12, 0, 0, M.alu, 28), xs(0.034, 0.034, -0.12, -0.02, 0, 0, M.dokum), mesh(new THREE.SphereGeometry(0.048, 20, 14), M.dokum, [0, 0, 0]))
  for (const i of [-1, 1]) {
    const uc = (a, b, r, m) => cubuk([a * 0.87, 0, i * a * 0.5], [b * 0.87, 0, i * b * 0.5], r, m)
    dg.add(uc(0.02, 0.14, 0.032, M.dokum), uc(0.14, 0.175, 0.045, M.alu), ys(0.012, 0.028, 0.05, 0.08, i * 0.046, M.cinko, 12), mesh(yb(0.09, 0.01, 0.018, 0.003), M.sari, [0.055, 0.054, i * 0.032], [0, i * -0.52, 0]))
  }
  ekle('dagitici', dg)

  // ---- Rulo hortumlar (altta, dik duran üç rulo önde, üç rulo arkada) + storz rakorları ----
  const serit = (tur, r0, r1, kal) => { // sarmal bez şerit kesiti
    const s = new THREE.Shape(), n = tur * 28, u = (i, d) => { const a = -i / 28 * Math.PI * 2 + Math.PI / 2, r = r0 + (r1 - r0) * i / n + d; return [r * Math.cos(a), r * Math.sin(a)] }
    s.moveTo(...u(0, 0)); for (let i = 1; i <= n; i++) s.lineTo(...u(i, 0)); for (let i = n; i >= 0; i--) s.lineTo(...u(i, kal)); s.closePath()
    return new THREE.ExtrudeGeometry(s, { depth: 0.085, bevelEnabled: false })
  }
  const geo = serit(8, 0.03, HR - 0.014, 0.0125)
  for (const z of [-0.11, -0.012]) for (const x of RX) {
    ekle('hortum', mesh(geo, M.hortum, [x, HY, z]))
    if (z < -0.05) continue
    ekle(null, mesh(new THREE.TorusGeometry(HR - 0.001, 0.0025, 5, 48), M.serit, [x, HY, z + 0.043])) // hortum ortasındaki renk çizgisi
    // Dış uç: rulonun üstünden sola yatan rakor; iç uç: göbekte önden görünen rakor
    const zc = z + 0.043
    ekle('hortum_rakoru', xs(0.022, 0.026, x - 0.02, x + 0.05, HY + HR + 0.02, zc, M.alu), xs(0.04, 0.04, x - 0.055, x - 0.02, HY + HR + 0.024, zc, M.alu, 28), ...[-1, 1].map(i => kutu(0.014, 0.016, 0.02, x - 0.061, HY + HR + 0.024 + i * 0.03, zc, M.alu, 0.003)),
      zs(0.024, z + 0.02, z + 0.1, x, HY, M.alu, 24), zs(0.018, z + 0.1, z + 0.101, x, HY, M.siyah, 20))
  }

  // ---- Levha (üstte, iki kısa ayak), kapak içinde kullanım talimatı, periyodik kontrol etiketi ----
  const lv = tuvalDoku(700, 210, (c, w, h) => { c.fillStyle = '#c62828'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffffff'; c.lineWidth = 9; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#ffffff'; c.font = '800 74px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HİDRANT KABİNİ', w / 2, h / 2 + 4) })
  for (const x of [-0.2, 0.2]) ekle(null, ys(0.009, Y1 + T, Y1 + 0.1, x, 0, M.celik, 10))
  ekle('levha', kutu(0.66, 0.2, 0.012, 0, Y1 + 0.17, 0, M.sac), mesh(new THREE.PlaneGeometry(0.65, 0.195), yazili(lv), [0, Y1 + 0.17, 0.0065]))
  const tl = tuvalDoku(400, 560, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#b71c1c'; c.fillRect(0, 0, w, 64); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 30px Segoe UI, Arial'; c.fillText('KULLANIM TALİMATI', w / 2, 33)
    c.fillStyle = '#22272b'; c.textAlign = 'left'; c.font = '600 23px Segoe UI, Arial'
    ;['1. Hortumu hidranta bağla.', '2. Lansı hortumun ucuna tak.', '3. Hortumu bükmeden ser.', '4. Hidrantı anahtarla yavaş aç.'].forEach((t, i) => c.fillText(t, 24, 100 + i * 38))
    c.fillStyle = '#1e8e5a'; c.fillRect(0, 256, w, 50); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '800 26px Segoe UI, Arial'; c.fillText('MALZEME LİSTESİ', w / 2, 282)
    c.fillStyle = '#22272b'; c.font = '600 23px Segoe UI, Arial'
    ;[['Yangın hortumu', '6'], ['Lans', '2'], ['Hidrant anahtarı', '1'], ['Rakor anahtarı', '1'], ['Rakor / redüksiyon', '3'], ['Dağıtıcı', '1']].forEach(([a, n], i) => { const y = 334 + i * 38; c.textAlign = 'left'; c.fillText(a, 24, y); c.textAlign = 'right'; c.fillText(n + ' adet', w - 24, y); c.fillRect(24, y + 18, w - 48, 1) })
  })
  const ta = kapak(-1); ta.add(mesh(new THREE.PlaneGeometry(0.3, 0.42).rotateY(Math.PI), yazili(tl), [KW / 2, 1.12 - YM, -0.0015])); ekle('talimat', ta)
  const pk = kapak(1); pk.add(mesh(new THREE.CircleGeometry(0.06, 28).rotateY(Math.PI), yazili(pkDoku()), [-KW / 2, 1.22 - YM, -0.0015])); ekle('pk_etiketi', pk)
}

export default {
  ADLAR: MODEL_PARCALARI['hidrant-kabini'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2, platform: { r: [1.15, 1.18], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
