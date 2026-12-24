// Duman / yangın damperi (duvar geçişinde, çok kanatlı, servomotorlu; TS EN 12101-8, TS EN 15650) 3B bulgu görünümü (sahne: sahne.js).
// Model: x = hava yönü (duvar x = 0'da), y yukarı, z öne; ölçüler metre. Damper gövdesinin duvar dışındaki ön ve üst sacı saydam: kanatlar görünür.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const EY = 1.05, HY = 0.27, HZ = 0.32 // kanal ekseni yüksekliği, yarı yükseklik ve yarı genişlik
const W0 = -0.13, W1 = 0.09 // duvar kalınlığı (x)
const G0 = -0.2, G1 = 0.56 // damper gövdesi
const K0 = -1.0, K1 = 1.06 // sol / sağ kanal uçları
const BX = 0.13, BH = 0.176, ACI = 50 // kanat ekseni (x), kanat adımı, açıklık (0 = kapalı)
const SX = 0.24, SY = EY - 0.11 // servomotor
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  govde: [0.32, EY + HY, HZ], kanat: [BX + 0.015, EY + 0.015, -0.1], kanat_contasi: [BX + 0.07, EY + 0.12, -0.12], baglanti_kolu: [BX + 0.1, EY + 0.06, 0.24], servomotor: [SX, SY - 0.06, HZ + 0.115],
  konum_gostergesi: [SX, SY + 0.05, HZ + 0.125], limit_salteri: [0.43, EY - 0.19, HZ + 0.07], ergir_baglanti: [0.43, EY - 0.02, HZ + 0.06], mudahale_kapagi: [-0.55, EY + 0.05, HZ + 0.025],
  duvar_yalitimi: [W1 + 0.012, EY + HY + 0.035, 0.15], kanal: [-0.8, EY + HY, 0.1], flans: [G1 + 0.01, EY + HY + 0.03, 0.2], destek: [0.86, 0.4, 0.3], kablo: [0.17, 0.5, 0.42],
  kimlik_etiketi: [0.72, EY + 0.12, HZ + 0.008], yon_oku: [0.8, EY - 0.12, HZ + 0.008], pk_etiketi: [0.93, EY + 0.12, HZ + 0.008]
}
// Tek yöne bakan parçalar (kamera yüzün gerisindeyse nokta soluk); ötekiler her açıdan görünür
const ON = [0, 0, 1]
const YON = { servomotor: ON, konum_gostergesi: ON, limit_salteri: ON, ergir_baglanti: ON, mudahale_kapagi: ON, kimlik_etiketi: ON, yon_oku: ON, pk_etiketi: ON, duvar_yalitimi: [1, 0, 0], kanat: [1, 0, 0.5], kanat_contasi: [1, 0, 0.5], baglanti_kolu: [1, 0, 0.5], kablo: [1, 0, 0.3] }
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı) ----
const cerceve = '<rect class="cz dolu" x="12" y="12" width="76" height="76" rx="2"/><rect class="cz ak" x="20" y="20" width="60" height="60"/>'
const CIZIM = {
  govde: `${cerceve}<path class="cz" d="M20 40H80M20 60H80"/><path class="kus" d="M12 30L22 34L16 42L26 48"/><circle class="kus dolu" cx="84" cy="66" r="2.6"/><circle class="kus dolu" cx="82" cy="74" r="2"/><circle class="kus dolu" cx="85" cy="58" r="1.8"/>`,
  kanat: `${cerceve}<path class="cz koyu" d="M22 26L78 22V34L22 38Z"/><path class="cz koyu" d="M22 66L78 62V74L22 78Z"/><path class="kus" d="M22 42L48 48L78 42L76 54L50 60L22 56Z"/><path class="kus" d="M44 44l6 8-5 6"/>`,
  kanat_contasi: `<path class="cz koyu" d="M10 30H90V46H10Z"/><path class="cz koyu" d="M10 58H90V74H10Z"/><path class="cz" d="M10 52H34M72 52H90" stroke-width="7"/><path class="kus" d="M34 52Q44 46 50 54T62 66M72 52L66 48"/><path class="kus" d="M46 84q6-6 0-12M56 86q6-6 0-10"/>`,
  baglanti_kolu: `<path class="cz" d="M62 10V90" stroke-width="6"/>${[24, 50, 76].map(y => `<path class="cz" d="M30 ${y}L62 ${y - 6}" stroke-width="5"/><circle class="cz koyu" cx="30" cy="${y}" r="6"/><circle class="cz ak" cx="62" cy="${y - 6}" r="4"/>`).join('')}<path class="kus" d="M54 30L70 36M54 36L70 30" stroke-width="3.2"/><path class="kus" d="M76 40l10 6-10 6"/>`,
  servomotor: `<rect class="cz dolu" x="26" y="10" width="48" height="76" rx="6"/><circle class="cz ak" cx="50" cy="34" r="14"/><path class="cz" d="M50 34L58 24"/><path class="cz ince" d="M34 58H66M34 66H66"/><path class="cz" d="M42 86V96M58 86V96"/><path class="kus" d="M80 24L88 34L80 40L90 52"/><path class="kus" d="M34 54L66 76M66 54L34 76"/>`,
  konum_gostergesi: `<circle class="cz ak" cx="50" cy="50" r="38"/><path class="cz" d="M50 18V26M82 50H74"/><text class="olcu" x="50" y="38">90</text><text class="olcu" x="68" y="54">0</text><path class="cz kesik" d="M50 50L73 27"/><path class="kus" d="M50 50L28 62" stroke-width="3.6"/><circle cx="50" cy="50" r="5" fill="#2b2f34"/><path class="kus" d="M30 74A32 32 0 0 0 62 78" stroke-dasharray="3 2.5"/>`,
  limit_salteri: `<rect class="cz dolu" x="20" y="38" width="48" height="42" rx="4"/><path class="cz koyu" d="M38 28H50V38H38Z"/><path class="cz" d="M44 28L72 14"/><circle class="cz ak" cx="74" cy="13" r="6"/><path class="cz" d="M68 66H92"/><path class="kus" d="M84 16l8-6M84 24h10"/><path class="kus" d="M32 48L56 70M56 48L32 70"/>`,
  ergir_baglanti: `<path class="cz" d="M4 50H26M74 50H96"/><circle class="cz" cx="30" cy="50" r="5"/><circle class="cz" cx="70" cy="50" r="5"/><rect class="cz dolu" x="26" y="38" width="48" height="24" rx="4"/><text class="olcu" x="50" y="54">72°C</text><path class="kus" d="M52 34L46 44L54 52L47 66"/><path class="kus" d="M36 26q4-6 0-12M62 26q4-6 0-12"/>`,
  mudahale_kapagi: `<path class="cz dolu" d="M4 14H96V86H4Z"/><rect class="cz koyu" x="24" y="26" width="52" height="48" rx="3"/><path class="cz" d="M42 50H58" stroke-width="4"/>${[[24, 34], [76, 34], [24, 66]].map(([x, y]) => `<rect class="cz ak" x="${x - 5}" y="${y - 4}" width="10" height="8" rx="2"/>`).join('')}<rect class="kus" x="71" y="62" width="10" height="8" rx="2" stroke-dasharray="3 2"/><path class="kus" d="M80 78q8 2 10 10M70 80q6 4 6 12"/>`,
  duvar_yalitimi: `<path class="cz koyu" d="M8 6H92V94H8Z"/><path class="cz ince" d="M8 20H92M8 80H92M30 6V20M64 6V20M30 80V94M64 80V94"/><rect x="22" y="26" width="56" height="48" fill="#e9d9a0" stroke="#2b2f34" stroke-width="2"/><rect class="cz ak" x="32" y="36" width="36" height="28"/><path class="kus" d="M24 30L31 42L25 50L31 60L24 72" stroke-width="3.2"/><path class="kus" d="M44 30q6-6 0-14M56 30q6-6 0-14"/>`,
  kanal: `<path class="cz dolu" d="M6 28H94V72H6Z"/><path class="cz ince" d="M6 28L50 72M50 28L6 72M50 28L94 72M94 28L50 72"/><rect class="cz koyu" x="46" y="20" width="8" height="60"/><path class="kus" d="M62 28Q74 44 88 28"/><path class="kus" d="M56 74q4 6 0 14M62 74q6 4 4 12"/>`,
  flans: `<path class="cz dolu" d="M4 34H38V66H4ZM62 34H96V66H62Z"/><rect class="cz koyu" x="38" y="14" width="9" height="72" rx="2"/><rect class="cz koyu" x="54" y="14" width="9" height="72" rx="2"/><path class="cz" d="M30 22H70" stroke-width="5"/><path class="kus" d="M30 78H70" stroke-dasharray="4 3"/><path class="kus" d="M50 10V4M50 30V70" stroke-width="3"/>`,
  destek: `<rect class="cz dolu" x="16" y="12" width="68" height="36"/><path class="cz koyu" d="M8 48H92V56H8Z"/><path class="cz" d="M20 56V90M80 56V90M12 90H28M72 90H88" stroke-width="4"/><path class="kus" d="M74 66L86 72L74 78" stroke-width="3.2"/><path class="kus" d="M34 60Q50 70 66 60"/>`,
  kablo: `<rect class="cz dolu" x="26" y="34" width="48" height="40" rx="4"/><path class="cz koyu" d="M34 48H66V58H34Z"/><path d="M50 34V18Q50 10 60 10H90" fill="none" stroke="#e8792b" stroke-width="6"/><path d="M50 74V94" fill="none" stroke="#e8792b" stroke-width="6"/><path class="kus" d="M64 4L72 16M72 4L64 16"/><path class="kus" d="M26 34L36 24H84L74 34" stroke-dasharray="4 3"/>`,
  kimlik_etiketi: `<rect class="cz ak" x="12" y="20" width="76" height="60" rx="4"/><rect x="12" y="20" width="76" height="15" fill="#b71c1c"/><text class="olcu" x="50" y="50">EI 120 S</text><path class="cz ince" d="M22 60H78M22 69H60"/><path class="kus" d="M20 40L80 76M30 74L74 38" stroke-dasharray="4 3"/>`,
  yon_oku: `<rect class="cz ak" x="10" y="26" width="80" height="48" rx="4"/><path d="M22 44H58V34L80 50L58 66V56H22Z" fill="#1565c0"/><path class="kus" d="M16 30L84 70M84 30L16 70" stroke-dasharray="4 3"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (galvaniz kanal ve damper, beton duvar, taş yünü dolgu + kırmızı yangın mastiği) ----
const malzemeler = mat => ({
  beton: mat('#cfcac0', 0, 0.95), kanal: mat('#c9ced3', 0.65, 0.4), ic: mat('#59626b', 0.3, 0.65), damper: mat('#9aa3ab', 0.65, 0.38), flans: mat('#7d858d', 0.6, 0.42), kanat: mat('#eef1f3', 0.45, 0.35), conta: mat('#23262a', 0, 0.85),
  cam: mat('#cfe0ea', 0.2, 0.1, { transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }), yun: mat('#d8c27a', 0, 1), mastik: mat('#b5402f', 0, 0.75, { emissive: '#010000' }), // iz ışık: seçilince vurgu ışığı alır
  cinko: mat('#b9bfc6', 0.9, 0.3), pirinc: mat('#c99a35', 1, 0.28), motor: mat('#e07b1a', 0.1, 0.5), siyah: mat('#1c1e21', 0.1, 0.6), kutu: mat('#e4e7ea', 0.15, 0.5), kablo: mat('#e8792b', 0, 0.55), sasi: mat('#39404a', 0.45, 0.5),
  kirmizi: mat('#c62828', 0.1, 0.4, { emissive: '#010000' })
})

const ys = (r, y0, y1, x, z, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, y1 - y0, n), m, [x, (y0 + y1) / 2, z])
const zs = (r, z0, z1, x, y, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, z1 - z0, n).rotateX(Math.PI / 2), m, [x, y, (z0 + z1) / 2])
const kutu = (w, h, d, m, p, don) => mesh(yb(w, h, d, Math.min(0.012, Math.min(w, h, d) * 0.3)), m, p, don)
const sac = (w, h, d, m, p) => mesh(new THREE.BoxGeometry(w, h, d), m, p)
const egri = (n, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n.map(p => V(...p))), 32, r, 8), m)
const levha = (w, h, doku, p) => [mesh(yb(w + 0.01, h + 0.01, 0.004, 0.001), new THREE.MeshStandardMaterial({ color: '#f4f5f6', roughness: 0.6 }), p), mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.55 }), [p[0], p[1], p[2] + 0.003])]
// Kanal çevresinde dikdörtgen halka: iç yarı ölçüler (hy, hz), e = dışa genişlik, x0..x1
const halka = (hy, hz, e, x0, x1, m) => [...[-1, 1].map(s => sac(x1 - x0, e, 2 * (hz + e), m, [(x0 + x1) / 2, EY + s * (hy + e / 2), 0])), ...[-1, 1].map(s => sac(x1 - x0, 2 * hy, e, m, [(x0 + x1) / 2, EY, s * (hz + e / 2)]))]

function modelKur(model, ekle, M) {
  const T = 0.004 // sac kalınlığı

  // ---- Duvar (ortası açık); açıklıkla kanal arasında taş yünü dolgu, iki yüzde yangın mastiği ----
  const DH = 1.85, DZ = 0.54, A = 0.065, uy = EY + HY + A, ay = EY - HY - A, az = HZ + A
  const dik = (T2, z, y0, y1) => [[-z, y0], [z, y0], [z, y1], [-z, y1]].reduce((s, [a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b), s), new T2())
  const duvar = dik(THREE.Shape, DZ, 0, DH); duvar.holes.push(dik(THREE.Path, az, ay, uy))
  ekle(null, mesh(new THREE.ExtrudeGeometry(duvar, { depth: W1 - W0, bevelEnabled: false }).rotateY(Math.PI / 2), M.beton, [W0, 0, 0]))
  ekle('duvar_yalitimi', ...halka(HY + T, HZ + T, A - T, W0 - 0.004, W1 + 0.004, M.yun), ...[W0 - 0.008, W1 + 0.008].flatMap(x => halka(HY + T, HZ + T, 0.022, x - 0.008, x + 0.008, M.mastik)))

  // ---- Hava kanalı: solda ve sağda açık uçlu sac kanal, çapraz takviye izleri ----
  const boru = (x0, x1, m) => halka(HY - T, HZ - T, T, x0, x1, m)
  const kn = []
  for (const [a, b] of [[K0, G0], [G1, K1]]) {
    kn.push(...boru(a, b, M.kanal))
    for (const s of [-1, 1]) for (const k of [-1, 1]) kn.push(cubuk([a + 0.03, EY - k * (HY - 0.02), s * (HZ + 0.001)], [b - 0.03, EY + k * (HY - 0.02), s * (HZ + 0.001)], 0.0022, M.kanal))
  }
  ekle('kanal', ...kn, ...halka(HY, HZ, 0.03, K0, K0 + 0.012, M.flans), ...halka(HY, HZ, 0.03, K1 - 0.012, K1, M.flans))

  // ---- Flanş çiftleri: damper ile kanal arasında, cıvatalı ----
  for (const x of [G0, G1]) {
    const c = []
    for (const s of [-1, 1]) { for (const z of [-0.33, -0.17, 0, 0.17, 0.33]) c.push(cubuk([x - 0.026, EY + s * (HY + 0.022), z], [x + 0.026, EY + s * (HY + 0.022), z], 0.0075, M.cinko)); for (const y of [-0.14, 0, 0.14]) c.push(cubuk([x - 0.026, EY + y, s * (HZ + 0.022)], [x + 0.026, EY + y, s * (HZ + 0.022)], 0.0075, M.cinko)) }
    ekle('flans', ...halka(HY, HZ, 0.042, x - 0.015, x - 0.002, M.flans), ...halka(HY, HZ, 0.042, x + 0.002, x + 0.015, M.flans), ...c)
  }

  // ---- Damper gövdesi: duvar içinde dolu, duvar dışında ön ve üst sacı saydam ----
  const gm = (W1 + G1) / 2, gl = G1 - W1
  ekle('govde', ...boru(G0, W1 + 0.02, M.damper), sac(gl, T, 2 * HZ, M.ic, [gm, EY - HY + T / 2, 0]), sac(gl, 2 * HY, T, M.damper, [gm, EY, -HZ + T / 2]), sac(gl, 2 * HY - 0.01, T, M.ic, [gm, EY, -HZ + T * 1.5]),
    ...[[HY, HZ], [HY, -HZ], [-HY, HZ]].map(([y, z]) => cubuk([W1, EY + y, z], [G1, EY + y, z], 0.009, M.damper, true)),
    mesh(new THREE.PlaneGeometry(gl, 2 * HY), M.cam, [gm, EY, HZ]), mesh(new THREE.PlaneGeometry(gl, 2 * HZ), M.cam, [gm, EY + HY, 0], [-Math.PI / 2, 0, 0]),
    sac(0.4, 0.3, 0.005, M.damper, [0.33, EY - 0.12, HZ + 0.001])) // donanımın bağlandığı ön sac

  // ---- Kanatlar (yarı açık), kenar contaları, milleri; kanatları birlikte döndüren düşey kol ----
  const uc = [] // kolun kanat bağlantı noktaları
  for (const i of [-1, 0, 1]) {
    const y = EY + i * BH, a = rad(ACI), g = new THREE.Group(), c = new THREE.Group()
    for (const n of [g, c]) { n.position.set(BX, y, 0); n.rotation.z = a }
    g.add(kutu(0.014, BH - 0.02, 2 * HZ - 0.03, M.kanat), kutu(0.03, 0.03, 2 * HZ - 0.03, M.kanat), ...[-0.05, 0.05].map(d => kutu(0.02, 0.012, 2 * HZ - 0.03, M.kanat, [0, d, 0])))
    c.add(...[-1, 1].map(s => kutu(0.02, 0.012, 2 * HZ - 0.03, M.conta, [0, s * (BH / 2 - 0.006), 0])), ...[-1, 1].map(s => kutu(0.018, BH - 0.02, 0.01, M.conta, [0, 0, s * (HZ - 0.012)])))
    ekle('kanat', g); ekle('kanat_contasi', c)
    ekle(null, zs(0.009, -HZ, HZ, BX, y, M.cinko, 12))
    uc.push([BX + 0.1, y + 0.02])
    ekle('baglanti_kolu', cubuk([BX, y, 0.24], [BX + 0.1, y + 0.02, 0.24], 0.009, M.pirinc, true), zs(0.017, 0.225, 0.255, BX, y, M.pirinc, 16), zs(0.012, 0.225, 0.262, BX + 0.1, y + 0.02, M.cinko, 14))
  }
  ekle('baglanti_kolu', cubuk([uc[0][0], uc[0][1] - 0.02, 0.252], [uc[2][0], uc[2][1] + 0.02, 0.252], 0.008, M.pirinc, true),
    cubuk([uc[0][0], uc[1][1] - 0.07, 0.252], [SX, SY + 0.05, 0.252], 0.008, M.pirinc, true), zs(0.011, 0.24, HZ + 0.02, SX, SY + 0.05, M.cinko, 14)) // servomotor miline bağlanan çubuk

  // ---- Servomotor: yay geri dönüşlü, damper miline kelepçeli; üstünde konum göstergesi ----
  const Z0 = HZ + 0.006
  const mk = tuvalDoku(200, 150, (c, w, h) => { c.fillStyle = '#f4f5f6'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 24px Segoe UI, Arial'; c.fillText('SERVOMOTOR', w / 2, 36); c.font = '700 23px Segoe UI, Arial'; c.fillText('24 V   20 Nm', w / 2, 78); c.fillText('Yay geri dönüş', w / 2, 116) })
  ekle('servomotor', kutu(0.15, 0.27, 0.085, M.motor, [SX, SY, Z0 + 0.046]), kutu(0.12, 0.25, 0.02, M.siyah, [SX, SY, Z0 + 0.09]), ...levha(0.1, 0.075, mk, [SX, SY - 0.07, Z0 + 0.102]), kutu(0.05, 0.03, 0.05, M.siyah, [SX, SY - 0.145, Z0 + 0.045]))
  const kd = tuvalDoku(256, 256, (c, w) => {
    const m = w / 2; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m, m, 126, 0, Math.PI * 2); c.fill(); c.lineWidth = 16
    c.strokeStyle = '#2e9d3a'; c.beginPath(); c.arc(m, m, 104, rad(-90), rad(-45)); c.stroke(); c.strokeStyle = '#d32f2f'; c.beginPath(); c.arc(m, m, 104, rad(-45), 0); c.stroke()
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 30px Segoe UI, Arial'; c.fillText('AÇIK', m, 58); c.font = '800 26px Segoe UI, Arial'; c.fillText('KAPALI', 176, m + 30)
  })
  const ky = SY + 0.05, kz = Z0 + 0.1, ia = rad(90 - 40)
  ekle('konum_gostergesi', zs(0.056, kz - 0.002, kz + 0.008, SX, ky, M.siyah, 36), mesh(new THREE.CircleGeometry(0.052, 36), new THREE.MeshStandardMaterial({ map: kd, roughness: 0.5 }), [SX, ky, kz + 0.009]),
    cubuk([SX - 0.014 * Math.cos(ia), ky - 0.014 * Math.sin(ia), kz + 0.016], [SX + 0.044 * Math.cos(ia), ky + 0.044 * Math.sin(ia), kz + 0.016], 0.005, M.kirmizi, true), zs(0.011, kz + 0.008, kz + 0.024, SX, ky, M.cinko, 16))

  // ---- Limit şalteri: makaralı kolu servomotor miline bakar ----
  const LX = 0.43, LY = EY - 0.19
  ekle('limit_salteri', kutu(0.1, 0.075, 0.05, M.kutu, [LX, LY, Z0 + 0.026]), kutu(0.08, 0.03, 0.006, M.siyah, [LX, LY, Z0 + 0.053]), zs(0.01, Z0 + 0.01, Z0 + 0.06, LX - 0.03, LY + 0.048, M.cinko, 12),
    cubuk([LX - 0.03, LY + 0.048, Z0 + 0.055], [LX - 0.095, LY + 0.075, Z0 + 0.055], 0.005, M.cinko, true), zs(0.012, Z0 + 0.048, Z0 + 0.064, LX - 0.1, LY + 0.077, M.siyah, 16))

  // ---- Ergir bağlantı: ön sacda gövdesi, kanal içine uzanan algılama ucu ----
  const RY = EY - 0.02, ed = tuvalDoku(128, 80, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#b71c1c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 42px Segoe UI, Arial'; c.fillText('72 °C', w / 2, 42) })
  ekle('ergir_baglanti', kutu(0.1, 0.07, 0.04, M.kirmizi, [LX, RY, Z0 + 0.021]), ...levha(0.07, 0.044, ed, [LX, RY, Z0 + 0.0425]), zs(0.01, HZ - 0.13, HZ, LX, RY, M.pirinc, 14), ...[-0.012, 0.012].map(d => cubuk([LX + d, RY, HZ - 0.13], [LX + d, RY, HZ - 0.2], 0.0035, M.pirinc)), kutu(0.04, 0.012, 0.05, M.kirmizi, [LX, RY, HZ - 0.2]))

  // ---- Müdahale kapağı: sol kanalda, dört mandallı, kulplu ----
  const CX = -0.6
  ekle('mudahale_kapagi', kutu(0.36, 0.32, 0.01, M.flans, [CX, EY, HZ + 0.006]), kutu(0.31, 0.27, 0.02, M.kanat, [CX, EY, HZ + 0.016]), ...[-0.05, 0.05].map(d => zs(0.007, HZ + 0.02, HZ + 0.055, CX + d, EY, M.siyah, 10)), cubuk([CX - 0.055, EY, HZ + 0.055], [CX + 0.055, EY, HZ + 0.055], 0.009, M.siyah),
    ...[-1, 1].flatMap(a => [-0.09, 0.09].map(y => kutu(0.05, 0.026, 0.018, M.siyah, [CX + a * 0.158, EY + y, HZ + 0.032]))))

  // ---- Kanal destekleri: her iki yanda ayaklı travers ----
  for (const x of [-0.8, 0.86]) ekle('destek', kutu(0.05, 0.045, 0.86, M.sasi, [x, EY - HY - 0.0235, 0]), ...[-0.37, 0.37].flatMap(z => [kutu(0.045, EY - HY - 0.05, 0.045, M.sasi, [x, (EY - HY - 0.04) / 2, z]), kutu(0.12, 0.012, 0.12, M.sasi, [x, 0.006, z]), ys(0.009, 0.01, 0.024, x + 0.04, z + 0.04, M.cinko, 6)]))

  // ---- Kablo: servomotor, limit şalteri ve ergir bağlantıdan duvardaki bağlantı kutusuna ----
  const JY = 0.46, JZ = 0.42
  ekle('kablo', kutu(0.07, 0.16, 0.16, M.kutu, [W1 + 0.036, JY, JZ]), kutu(0.012, 0.17, 0.17, M.kutu, [W1 + 0.073, JY, JZ]), ...[-0.045, 0, 0.045].map(d => ys(0.013, JY + 0.078, JY + 0.1, W1 + 0.036, JZ + d, M.siyah, 10)),
    egri([[SX, SY - 0.155, Z0 + 0.045], [SX, SY - 0.24, Z0 + 0.06], [W1 + 0.06, JY + 0.2, JZ - 0.045], [W1 + 0.036, JY + 0.09, JZ - 0.045]], 0.008, M.kablo), egri([[LX, LY - 0.035, Z0 + 0.025], [LX - 0.02, LY - 0.16, Z0 + 0.06], [W1 + 0.1, JY + 0.22, JZ], [W1 + 0.036, JY + 0.09, JZ]], 0.008, M.kablo),
    egri([[LX + 0.05, RY, Z0 + 0.02], [LX + 0.085, RY - 0.08, Z0 + 0.035], [LX + 0.07, LY - 0.14, Z0 + 0.05], [W1 + 0.14, JY + 0.21, JZ + 0.04], [W1 + 0.036, JY + 0.09, JZ + 0.045]], 0.007, M.siyah),
    egri([[W1 + 0.036, JY - 0.08, JZ], [W1 + 0.03, 0.2, JZ], [W1 + 0.03, 0.012, JZ]], 0.01, M.kablo))

  // ---- Levhalar: kimlik etiketi, hava yönü oku, periyodik kontrol etiketi ----
  const kim = tuvalDoku(300, 220, (c, w, h) => {
    c.fillStyle = '#f4f5f6'; c.fillRect(0, 0, w, h); c.fillStyle = '#b71c1c'; c.fillRect(0, 0, w, 54); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.font = '800 28px Segoe UI, Arial'; c.fillText('DUMAN DAMPERİ', w / 2, 29)
    c.fillStyle = '#1f2328'; c.font = '900 46px Segoe UI, Arial'; c.fillText('EI 120 S', w / 2, 94); c.font = '700 25px Segoe UI, Arial'; c.fillText('Damper No: DD-01', w / 2, 146); c.font = '600 21px Segoe UI, Arial'; c.fillText('TS EN 12101-8', w / 2, 186)
  })
  ekle('kimlik_etiketi', ...levha(0.19, 0.14, kim, [0.72, EY + 0.12, HZ + 0.006]))
  const ok = tuvalDoku(320, 150, c => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 320, 150); c.fillStyle = '#1565c0'; c.beginPath(); for (const [x, y] of [[30, 78], [200, 78], [200, 52], [292, 96], [200, 140], [200, 114], [30, 114]]) c.lineTo(x, y); c.fill(); c.font = '800 28px Segoe UI, Arial'; c.fillText('HAVA YÖNÜ', 24, 36) })
  ekle('yon_oku', ...levha(0.24, 0.1125, ok, [0.8, EY - 0.12, HZ + 0.006]))
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.055, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [0.93, EY + 0.12, HZ + 0.006]))
}

export default {
  ADLAR: MODEL_PARCALARI['duman-damperi'], NOKTA, CIZIM, malzemeler, modelKur, arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam),
  golgeKutusu: 2, platform: { r: [1.25, 1.28], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' }
}
