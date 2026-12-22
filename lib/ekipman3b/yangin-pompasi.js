// Yangın pompası grubu (elektrik motorlu ana pompa + jokey pompa + kontrol panosu) 3B bulgu görünümü (sahne: sahne.js).
// Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\yangin-pompasi-bulgu-3b.html. Model: x = mil ekseni (motor solda, pompa sağda), y yukarı, z öne; ölçüler metre.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const AY = 0.4 // ana pompa mil ekseni yüksekliği
const BZ = 0.15 // basma hattının (pompa çıkış ağzı ve kollektör) önde kaldığı z
const PX = -0.575, PY = 0.7, PZ = -0.48 // kontrol panosu gövde merkezi (kapak +z'ye bakar)
const JX = 0.8, JZ = -0.32 // jokey pompa ekseni
const rad = THREE.MathUtils.degToRad
const S = 0.4 / 256 // pano kapağı dokusunda 1 piksel (m)
const kp = (px, py) => [PX + (px - 128) * S, PY + (192 - py) * S] // doku pikselinden kapak üstündeki yere

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  kontrol_panosu: [PX, 0.664, -0.36], kaplin_koruyucu: [-0.14, AY + 0.085, 0], manometre: [0.22, 1.33, BZ + 0.025], jokey_pompa: [JX, 0.7, JZ + 0.068],
  vana: [0.48, AY + 0.17, 0], topraklama: [-0.97, 0.05, 0.32], motor: [-0.55, AY, 0.173], ana_pompa: [0.12, 0.35, 0.19], emme_hatti: [0.58, AY, 0.055],
  cek_valf: [0.12, 0.88, BZ + 0.115], basma_hatti: [0.3, 1.15, BZ + 0.055], basinc_salteri: [0.65, 1.26, 0.01], membranli_tank: [0.76, 0.74, BZ + 0.1],
  acil_stop: [...kp(128, 300), PZ + 0.144], pk_etiketi: [PX + 0.228, 0.62, PZ]
}

// Noktanın baktığı yön (yüzey normali): kamera bu yüzün gerisindeyse nokta arkada (soluk). Yalnız tek yüze bakan parçalar listede (pano kapağı,
// manometre kadranı, panonun sağ yanındaki etiket); motor, pompalar, borular, vana, tank, topraklama vb. her açıdan görünür, arkada sayılmaz.
const YON = { kontrol_panosu: [0, 0, 1], acil_stop: [0, 0, 1], manometre: [0, 0, 1], pk_etiketi: [1, 0, 0] }
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const ibre = (d, r) => `${50 + Math.sin(rad(-135 + d)) * r} ${46 - Math.cos(rad(-135 + d)) * r}`
const CIZIM = {
  ana_pompa: `<rect class="cz koyu" x="52" y="8" width="24" height="6"/><path class="cz dolu" d="M56 14H72V44A27 27 0 1 1 56 31Z"/>
    <circle class="cz koyu" cx="47" cy="58" r="10"/><circle cx="47" cy="58" r="3.5" fill="#2b2f34"/><path class="cz koyu" d="M30 84h34v6H30Z"/>
    ${damla(40, 76)}${damla(48, 84)}<path class="kus" d="M36 70Q47 76 58 70" stroke-dasharray="3 2.5"/>`,
  motor: `<rect class="cz dolu" x="22" y="32" width="56" height="38" rx="4"/><path class="cz ince" d="M28 40H72M28 47H72M28 54H72M28 61H72"/>
    <rect class="cz koyu" x="12" y="36" width="10" height="30" rx="3"/><rect class="cz dolu" x="40" y="20" width="20" height="12" rx="2"/>
    <path class="cz" d="M78 51H90"/><path class="cz koyu" d="M28 70h10v10H28ZM62 70h10v10H62Z"/>
    <path class="kus" d="M44 16q3-4 0-8M50 16q3-4 0-8M56 16q3-4 0-8"/>`,
  kaplin_koruyucu: `<rect class="cz dolu" x="6" y="44" width="22" height="12"/><rect class="cz koyu" x="28" y="36" width="14" height="28" rx="2"/><rect x="42" y="40" width="6" height="20" fill="#1c1e21"/>
    <rect class="cz koyu" x="48" y="36" width="14" height="28" rx="2"/><rect class="cz dolu" x="62" y="46" width="30" height="8"/>
    <path class="kus" d="M20 64V40Q20 18 45 18Q70 18 70 40V64" stroke-dasharray="4 3"/><path class="kus" d="M39 74l12 12M51 74l-12 12"/>`,
  jokey_pompa: `<rect class="cz koyu" x="36" y="8" width="28" height="30" rx="3"/><rect class="cz dolu" x="40" y="38" width="20" height="6"/>
    <rect class="cz dolu" x="41" y="44" width="18" height="30"/><path class="cz ince" d="M45 44V74M55 44V74"/>
    <rect class="cz koyu" x="34" y="74" width="32" height="12" rx="2"/><rect class="cz dolu" x="16" y="76" width="18" height="8"/><rect class="cz dolu" x="66" y="76" width="18" height="8"/>
    <path class="kus" d="M86 26A10 10 0 1 1 76 16"/><path class="kus dolu" d="M74 11L81 16L74 21Z"/>`,
  emme_hatti: `<rect class="cz dolu" x="6" y="30" width="50" height="16"/><rect class="cz koyu" x="24" y="24" width="6" height="28"/>
    <path class="cz dolu" d="M56 30Q74 30 74 48V88H58V48Q58 46 56 46Z"/><rect class="cz koyu" x="52" y="86" width="28" height="6"/>
    ${damla(27, 62)}${damla(31, 72)}<path class="kus" d="M22 56Q27 60 33 56"/>`,
  basma_hatti: `<rect class="cz dolu" x="20" y="40" width="16" height="52"/><path class="cz dolu" d="M20 40Q20 22 38 22H92V38H38Q36 38 36 40Z"/>
    <rect class="cz koyu" x="14" y="62" width="28" height="6"/><rect class="cz koyu" x="58" y="16" width="6" height="28"/>
    <circle class="kus dolu" cx="76" cy="31" r="2.6"/><circle class="kus dolu" cx="83" cy="27" r="1.8"/><circle class="kus dolu" cx="86" cy="33" r="2.2"/><path class="kus" d="M70 24Q80 18 90 24V40H70Z" stroke-dasharray="3 2.5"/>`,
  vana: `<rect class="cz dolu" x="6" y="58" width="22" height="16"/><rect class="cz dolu" x="72" y="58" width="22" height="16"/>
    <rect class="cz koyu" x="28" y="50" width="6" height="32"/><rect class="cz koyu" x="66" y="50" width="6" height="32"/><rect class="cz dolu" x="34" y="52" width="32" height="28" rx="3"/>
    <rect class="cz koyu" x="46" y="38" width="8" height="14"/><path class="cz dolu" d="M30 40A20 20 0 0 1 70 40Z"/><rect class="cz koyu" x="46" y="28" width="44" height="7" rx="3"/>
    <rect class="kus" x="12" y="16" width="16" height="13" rx="2" stroke-dasharray="3 2"/><path class="kus" d="M15 16v-4a5 5 0 0 1 10 0v4" stroke-dasharray="3 2"/>`,
  cek_valf: `<rect class="cz dolu" x="6" y="44" width="16" height="16"/><rect class="cz dolu" x="78" y="44" width="16" height="16"/>
    <rect class="cz koyu" x="22" y="36" width="6" height="32"/><rect class="cz koyu" x="72" y="36" width="6" height="32"/>
    <path class="cz dolu" d="M28 40H72V64H28Z"/><path class="cz dolu" d="M36 40V30Q36 24 50 24Q64 24 64 30V40"/><rect class="cz koyu" x="32" y="18" width="36" height="6" rx="2"/>
    <path class="cz ince" d="M38 52H58M52 47l6 5-6 5"/><path class="kus" d="M66 82H30M38 76l-8 6 8 6"/>`,
  manometre: `<circle class="cz" cx="50" cy="46" r="34" fill="#fff"/>${Array.from({ length: 9 }, (_, i) => `<path class="cz ince" d="M${ibre(i * 33.75, 26)}L${ibre(i * 33.75, 31)}"/>`).join('')}
    <path class="cz" d="M50 46L${ibre(0, 24)}" stroke-width="2.6"/><circle cx="50" cy="46" r="3" fill="#2b2f34"/><rect class="cz koyu" x="45" y="80" width="10" height="12"/>
    <path class="kus" d="M62 16L57 30L65 38L59 52M57 30L46 27"/><text class="olcu k" x="26" y="74">0</text>`,
  basinc_salteri: `<rect class="cz dolu" x="8" y="80" width="84" height="8"/><rect class="cz koyu" x="27" y="70" width="6" height="10"/><rect class="cz koyu" x="67" y="70" width="6" height="10"/>
    <rect class="cz dolu" x="16" y="32" width="28" height="38" rx="4"/><rect class="cz koyu" x="14" y="24" width="32" height="10" rx="3"/>
    <rect class="cz dolu" x="56" y="32" width="28" height="38" rx="4"/><rect class="cz koyu" x="54" y="24" width="32" height="10" rx="3"/>
    <path class="kus" d="M62 40L70 50L65 54L74 64"/>`,
  membranli_tank: `<rect class="cz koyu" x="46" y="6" width="8" height="12"/><path class="cz dolu" d="M26 34Q26 18 50 18Q74 18 74 34V72Q74 88 50 88Q26 88 26 72Z"/><path class="cz kesik" d="M26 53H74"/>
    <circle class="kus dolu" cx="38" cy="76" r="2.6"/><circle class="kus dolu" cx="50" cy="80" r="2"/><circle class="kus dolu" cx="60" cy="74" r="2.4"/><path class="kus" d="M30 66Q50 94 70 66" stroke-dasharray="3 2.5"/>`,
  kontrol_panosu: `<rect class="cz dolu" x="22" y="8" width="56" height="84" rx="4"/><rect x="28" y="14" width="44" height="10" fill="#b71c1c"/>
    <circle cx="36" cy="34" r="4" fill="#fff6d8" stroke="#2b2f34" stroke-width="1.2"/><circle cx="50" cy="34" r="4" fill="#2e7d32"/><circle cx="64" cy="34" r="4" fill="#8e1b1b"/>
    <circle class="cz koyu" cx="50" cy="58" r="9"/><path class="kus" d="M50 58L42 50" stroke-width="3.4"/><text class="olcu k" x="34" y="49">M</text><text class="olcu" x="66" y="49">O</text>
    <circle cx="50" cy="80" r="6" fill="#f2b200" stroke="#2b2f34" stroke-width="1.3"/><circle cx="50" cy="80" r="3.5" fill="#b71c1c"/>`,
  acil_stop: `<circle class="cz" cx="50" cy="50" r="34" fill="#f2b200"/><circle class="cz" cx="50" cy="50" r="20" fill="#b71c1c"/><circle cx="44" cy="44" r="5" fill="#e57373"/>
    <path class="kus" d="M20 36L28 44L23 50L32 58"/>`,
  topraklama: `<rect class="cz koyu" x="40" y="8" width="20" height="8"/><path class="cz" d="M50 16V52M30 52H70M36 62H64M43 72H57"/>
    <path class="kus" d="M14 24Q28 44 44 36" stroke-dasharray="4 3"/><path class="kus" d="M68 78l12 12M80 78l-12 12"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (kırmızı boyalı pompa ve borular, gri motor, sarı kaplin koruyucusu, gri pano) ----
const malzemeler = mat => ({
  kirmizi: mat('#a8201e', 0.3, 0.42), boru: mat('#b3231f', 0.3, 0.4), motor: mat('#56606a', 0.35, 0.45), fan: mat('#8a9097', 0.5, 0.4),
  sasi: mat('#3d4248', 0.45, 0.5), lastik: mat('#1c1e21', 0, 0.85), cinko: mat('#b9bfc6', 0.9, 0.3), krom: mat('#dfe3e8', 1, 0.15),
  sari: mat('#f2b200', 0.1, 0.45, { side: THREE.DoubleSide }), pano: mat('#c9cdd2', 0.3, 0.5), siyah: mat('#1c1e21', 0.1, 0.6),
  aluminyum: mat('#c4c8cd', 0.8, 0.35), tank: mat('#5f7f9c', 0.35, 0.42), bakir: mat('#c27a3a', 1, 0.3), pirinc: mat('#c99a35', 1, 0.28),
  presostat: mat('#8a9097', 0.2, 0.5), cam: mat('#ffffff', 0, 0.05, { transparent: true, opacity: 0.18 }),
  dugme: mat('#c62828', 0.1, 0.3, { emissive: '#7f0000', emissiveIntensity: 0.3 }),
  lambaBeyaz: mat('#fff6d8', 0, 0.2, { emissive: '#ffe9a8', emissiveIntensity: 0.8 }), lambaYesil: mat('#2e7d32', 0, 0.3), lambaKirmizi: mat('#8e1b1b', 0, 0.3)
})

// Eksen boyunca silindir (boru, flanş, gövde): xs = x yönünde, ys = dikey, zs = öne doğru
const xs = (r, x0, x1, y, z, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, x1 - x0, n).rotateZ(Math.PI / 2), m, [(x0 + x1) / 2, y, z])
const ys = (r, y0, y1, x, z, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, y1 - y0, n), m, [x, (y0 + y1) / 2, z])
const zs = (r, z0, z1, x, y, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, z1 - z0, n).rotateX(Math.PI / 2), m, [x, y, (z0 + z1) / 2])

function modelKur(model, sahneEkle, M) {
  // Seçilen parça kırmızı + hafif ışıma (kırmızı boyalı pompa ve borularda da fark edilsin; taslaktaki gibi). sahne.js ışımayı yalnız ışığı olan
  // malzemede değiştirdiği için anahtarlı parçalara görünmeyecek kadar küçük bir ışık verilir; seçilince vurgu.isik olur.
  const ekle = (ad, ...nesneler) => {
    if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && !m.material.emissive.getHex()) m.material.emissive.set('#010000') })
    sahneEkle(ad, ...nesneler)
  }
  const dirsek = (p, r = 0.06, m = M.boru) => mesh(new THREE.SphereGeometry(r, 16, 12), m, p)

  // ---- Şasi (iki U profil + üst sac) ve titreşim takozları ----
  const SX0 = -0.88, SX1 = 0.32, SXM = (SX0 + SX1) / 2, SL = SX1 - SX0
  for (const x of [-0.8, 0.25]) for (const z of [-0.21, 0.21])
    ekle(null, ys(0.045, 0, 0.008, x, z, M.cinko), ys(0.034, 0.008, 0.052, x, z, M.lastik), ys(0.04, 0.052, 0.06, x, z, M.cinko))
  for (const z of [-0.22, 0.22]) ekle(null, mesh(yb(SL, 0.108, 0.06, 0.006), M.sasi, [SXM, 0.114, z]))
  ekle(null, mesh(yb(SL, 0.012, 0.5, 0.004), M.sasi, [SXM, 0.174, 0]))

  // ---- Elektrik motoru: kanatlı gövde, fan kapağı, ön kapak, klemens kutusu, ayaklar, mil ----
  const MX0 = -0.8, MX1 = -0.3
  const motor = [xs(0.15, MX0, MX1, AY, 0, M.motor, 32), xs(0.135, MX1, MX1 + 0.03, AY, 0, M.motor, 28), xs(0.14, MX0 - 0.07, MX0, AY, 0, M.fan, 28),
    mesh(yb(0.14, 0.08, 0.14, 0.012), M.motor, [-0.52, AY + 0.19, 0])]
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2; if (Math.sin(a) < -0.5) continue // altta ayaklar var
    motor.push(mesh(yb(MX1 - MX0 - 0.04, 0.03, 0.012, 0.004), M.motor, [(MX0 + MX1) / 2, AY + Math.sin(a) * 0.158, Math.cos(a) * 0.158], [Math.PI / 2 - a, 0, 0]))
  }
  for (const x of [-0.72, -0.38]) for (const z of [-0.11, 0.11]) motor.push(mesh(yb(0.08, 0.1, 0.05, 0.008), M.motor, [x, 0.23, z]))
  ekle('motor', ...motor)
  ekle(null, xs(0.022, MX1 + 0.03, -0.18, AY, 0, M.krom, 12))

  // ---- Kaplin (iki göbek + elastik halka) ve sarı kaplin koruyucusu (yarım silindir kapak + ayaklar) ----
  ekle(null, xs(0.05, -0.2, -0.15, AY, 0, M.fan), xs(0.045, -0.15, -0.13, AY, 0, M.lastik), xs(0.05, -0.13, -0.08, AY, 0, M.fan), xs(0.022, -0.08, -0.04, AY, 0, M.krom, 12))
  const yarimKapak = x => mesh(new THREE.CircleGeometry(0.085, 16, 0, Math.PI).rotateY(Math.PI / 2), M.sari, [x, AY, 0])
  ekle('kaplin_koruyucu', mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.22, 24, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), M.sari, [-0.14, AY, 0]),
    yarimKapak(-0.25), yarimKapak(-0.03), ...[-0.088, 0.088].map(z => mesh(yb(0.03, AY - 0.18, 0.01, 0.003), M.sari, [-0.14, (AY + 0.18) / 2, z])))

  // ---- Ana pompa: yatak gövdesi, salyangoz gövde (spiral), emme ağzı (eksenel), basma ağzı (yukarı), ayaklar ----
  const sekil = new THREE.Shape(), SP = 40
  for (let i = 0; i <= SP; i++) { const d = 35 + i / SP * 325, f = rad(d), r = 0.13 + 0.06 * d / 360; i ? sekil.lineTo(r * Math.cos(f), r * Math.sin(f)) : sekil.moveTo(r * Math.cos(f), r * Math.sin(f)) }
  sekil.lineTo(0.19, 0.27); sekil.lineTo(0.111, 0.27); sekil.closePath()
  const salyangoz = new THREE.ExtrudeGeometry(sekil, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 4 }).rotateY(-Math.PI / 2)
  ekle('ana_pompa', mesh(salyangoz, M.kirmizi, [0.17, AY, 0]), xs(0.07, -0.05, 0.05, AY, 0, M.kirmizi), xs(0.1, 0.04, 0.056, AY, 0, M.kirmizi, 28), xs(0.15, 0.05, 0.062, AY, 0, M.kirmizi, 32),
    mesh(yb(0.1, 0.17, 0.22, 0.01), M.kirmizi, [-0.01, 0.265, 0]), mesh(yb(0.08, 0.09, 0.2, 0.01), M.kirmizi, [0.12, 0.225, 0]),
    xs(0.06, 0.18, 0.27, AY, 0, M.kirmizi), xs(0.1, 0.27, 0.29, AY, 0, M.kirmizi, 28), ys(0.08, 0.68, 0.7, 0.12, BZ, M.kirmizi, 28))

  // ---- Emme hattı: pompa emme ağzından vanaya, dirsekle zemine iner; jokey pompanın emişi buradan ayrılır ----
  ekle('emme_hatti', xs(0.1, 0.29, 0.31, AY, 0, M.boru, 28), xs(0.055, 0.31, 0.36, AY, 0, M.boru), xs(0.1, 0.355, 0.375, AY, 0, M.boru, 28),
    xs(0.1, 0.425, 0.445, AY, 0, M.boru, 28), xs(0.055, 0.445, 0.7, AY, 0, M.boru), dirsek([0.7, AY, 0]), ys(0.055, 0.02, AY, 0.7, 0, M.boru), ys(0.1, 0, 0.02, 0.7, 0, M.boru, 28),
    zs(0.022, JZ, 0, 0.7, 0.12, M.boru, 12), dirsek([0.7, 0.12, JZ], 0.026), xs(0.022, 0.7, 0.75, 0.12, JZ, M.boru, 12))

  // ---- Emme vanası: kelebek vana (gövde iki flanş arasında), boyun, kademeli segman, kol; segmana asma kilit ----
  ekle('vana', xs(0.088, 0.375, 0.425, AY, 0, M.sasi, 28), ys(0.018, AY + 0.085, AY + 0.15, 0.4, 0, M.sasi, 12),
    mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.008, 16, 1, false, 0, Math.PI), M.sasi, [0.4, AY + 0.15, 0]),
    mesh(yb(0.2, 0.016, 0.026, 0.006), M.aluminyum, [0.49, AY + 0.17, 0]), mesh(yb(0.05, 0.024, 0.034, 0.008), M.siyah, [0.57, AY + 0.17, 0]),
    mesh(new THREE.TorusGeometry(0.008, 0.002, 6, 12, Math.PI), M.krom, [0.462, AY + 0.145, 0]), mesh(yb(0.024, 0.026, 0.012, 0.004), M.pirinc, [0.462, AY + 0.132, 0]))

  // ---- Çek valf (basma ağzının üstünde, dikey): gövde, öne çıkan klape kapağı, kapak cıvataları ----
  const cek = [ys(0.07, 0.8, 0.96, 0.12, BZ, M.kirmizi, 24), zs(0.055, BZ, BZ + 0.1, 0.12, 0.88, M.kirmizi, 24), zs(0.065, BZ + 0.1, BZ + 0.115, 0.12, 0.88, M.kirmizi, 24)]
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; cek.push(zs(0.008, BZ + 0.115, BZ + 0.125, 0.12 + Math.cos(a) * 0.05, 0.88 + Math.sin(a) * 0.05, M.cinko, 6)) }
  ekle('cek_valf', ...cek)

  // ---- Basma hattı: genişletme konisi, dirsek, yatay kollektör, sisteme çıkış; jokey pompanın basma borusu ----
  ekle('basma_hatti', mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.08, 20), M.boru, [0.12, 0.74, BZ]), ys(0.1, 0.78, 0.8, 0.12, BZ, M.boru, 28), ys(0.1, 0.96, 0.98, 0.12, BZ, M.boru, 28),
    ys(0.055, 0.98, 1.15, 0.12, BZ, M.boru), dirsek([0.12, 1.15, BZ]), xs(0.055, 0.12, 0.92, 1.15, BZ, M.boru), dirsek([0.92, 1.15, BZ]),
    ys(0.055, 1.15, 1.42, 0.92, BZ, M.boru), ys(0.1, 1.42, 1.44, 0.92, BZ, M.boru, 28), ys(0.055, 1.44, 1.52, 0.92, BZ, M.boru),
    xs(0.02, 0.85, 0.92, 0.12, JZ, M.boru, 12), dirsek([0.92, 0.12, JZ], 0.025), ys(0.02, 0.12, 1.15, 0.92, JZ, M.boru, 12), dirsek([0.92, 1.15, JZ], 0.025), zs(0.02, JZ, BZ, 0.92, 1.15, M.boru, 12))
  ekle(null, ys(0.032, 0.5, 0.58, 0.92, JZ, M.pirinc, 16)) // jokey hattı çek valfi

  // ---- Basma vanası (OS&Y, yükselen milli): gövde, kapak, boyunduruk, mil, el çarkı ----
  const cark = [mesh(new THREE.TorusGeometry(0.075, 0.008, 6, 32).rotateX(Math.PI / 2), M.kirmizi, [0.47, 1.52, BZ])]
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; cark.push(cubuk([0.47, 1.52, BZ], [0.47 + Math.cos(a) * 0.075, 1.52, BZ + Math.sin(a) * 0.075], 0.006, M.kirmizi)) }
  ekle(null, xs(0.1, 0.4, 0.42, 1.15, BZ, M.boru, 28), xs(0.08, 0.42, 0.52, 1.15, BZ, M.kirmizi, 24), xs(0.1, 0.52, 0.54, 1.15, BZ, M.boru, 28),
    ys(0.05, 1.15, 1.31, 0.47, BZ, M.kirmizi, 20), ys(0.07, 1.3, 1.32, 0.47, BZ, M.kirmizi, 20),
    cubuk([0.43, 1.32, BZ], [0.455, 1.48, BZ], 0.008, M.kirmizi), cubuk([0.51, 1.32, BZ], [0.485, 1.48, BZ], 0.008, M.kirmizi),
    ys(0.022, 1.47, 1.5, 0.47, BZ, M.pirinc, 6), ys(0.008, 1.3, 1.62, 0.47, BZ, M.krom, 8), ...cark)

  // ---- Manometre: kollektör üstünde, ibre çalışma basıncında (8 bar; tuval kadran) ----
  const kadran = tuvalDoku(256, 256, (c, w) => {
    const m = w / 2, aci = v => rad(-135 + v / 16 * 270)
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m, m, 126, 0, Math.PI * 2); c.fill()
    c.strokeStyle = '#1f2328'; c.lineCap = 'round'
    for (let v = 0; v <= 16; v += 0.5) {
      const a = aci(v), b = v % 2 === 0 ? 92 : 102
      c.lineWidth = v % 2 === 0 ? 5 : 2.5; c.beginPath(); c.moveTo(m + Math.sin(a) * b, m - Math.cos(a) * b); c.lineTo(m + Math.sin(a) * 114, m - Math.cos(a) * 114); c.stroke()
    }
    c.fillStyle = '#1f2328'; c.font = '700 22px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'
    for (let v = 0; v <= 16; v += 4) { const a = aci(v); c.fillText(v, m + Math.sin(a) * 72, m - Math.cos(a) * 72) }
    c.font = '600 20px Segoe UI, Arial'; c.fillText('bar', m, m + 52)
    const k = aci(12); c.strokeStyle = '#d32f2f'; c.lineWidth = 9; c.beginPath(); c.moveTo(m + Math.sin(k) * 88, m - Math.cos(k) * 88); c.lineTo(m + Math.sin(k) * 122, m - Math.cos(k) * 122); c.stroke()
    const n = aci(8); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.beginPath(); c.moveTo(m - Math.sin(n) * 16, m + Math.cos(n) * 16); c.lineTo(m + Math.sin(n) * 98, m - Math.cos(n) * 98); c.stroke()
    c.beginPath(); c.arc(m, m, 11, 0, Math.PI * 2); c.fill()
  })
  const GX = 0.22, GY = 1.33, GZ = BZ + 0.0225 // kadran merkezi ve ön yüzü
  ekle(null, ys(0.012, 1.2, 1.25, GX, BZ, M.krom, 10))
  ekle('manometre', zs(0.07, BZ - 0.0225, BZ + 0.0225, GX, GY, M.siyah, 32), mesh(new THREE.TorusGeometry(0.068, 0.007, 8, 40), M.krom, [GX, GY, GZ + 0.001]),
    mesh(new THREE.CircleGeometry(0.064, 40), new THREE.MeshStandardMaterial({ map: kadran, roughness: 0.4 }), [GX, GY, GZ + 0.0005]), ys(0.015, 1.24, 1.265, GX, BZ, M.pirinc, 6))
  ekle(null, mesh(new THREE.CircleGeometry(0.064, 40), M.cam, [GX, GY, GZ + 0.003]))

  // ---- Basınç şalterleri: kollektörden arkaya uzanan ölçüm borusu üstünde iki adet ----
  ekle(null, zs(0.012, -0.12, BZ, 0.65, 1.15, M.krom, 10))
  const salter = []
  for (const z of [-0.02, -0.1]) salter.push(ys(0.01, 1.15, 1.19, 0.65, z, M.krom, 8), mesh(yb(0.07, 0.1, 0.06, 0.01), M.presostat, [0.65, 1.24, z]),
    mesh(yb(0.074, 0.025, 0.064, 0.008), M.siyah, [0.65, 1.3, z]), ys(0.008, 1.31, 1.33, 0.665, z, M.cinko, 6))
  ekle('basinc_salteri', ...salter)

  // ---- Membranlı tank: kollektörün altına asılı küçük tank ----
  const kubbe = (y, ters) => mesh(new THREE.SphereGeometry(0.1, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, ters ? -0.5 : 0.5, 1), M.tank, [0.76, y, BZ])
  ekle(null, ys(0.015, 0.95, 1.1, 0.76, BZ, M.krom, 10))
  ekle('membranli_tank', ys(0.025, 0.925, 0.955, 0.76, BZ, M.pirinc, 6), ys(0.1, 0.68, 0.88, 0.76, BZ, M.tank, 32), kubbe(0.88, false), kubbe(0.68, true),
    mesh(new THREE.TorusGeometry(0.101, 0.004, 6, 40).rotateX(Math.PI / 2), M.tank, [0.76, 0.78, BZ]))

  // ---- Jokey pompa: dikey çok kademeli; taban (emme / basma ağızları), paslanmaz gövde ve gergi çubukları, küçük motor ----
  const jokey = [mesh(yb(0.16, 0.03, 0.16, 0.006), M.sasi, [JX, 0.015, JZ]), ys(0.055, 0.03, 0.2, JX, JZ, M.kirmizi), xs(0.022, 0.75, 0.85, 0.12, JZ, M.kirmizi, 12),
    xs(0.035, 0.745, 0.76, 0.12, JZ, M.kirmizi, 16), xs(0.035, 0.84, 0.855, 0.12, JZ, M.kirmizi, 16), ys(0.048, 0.2, 0.5, JX, JZ, M.krom, 24),
    ys(0.062, 0.5, 0.54, JX, JZ, M.kirmizi, 24), ys(0.045, 0.54, 0.6, JX, JZ, M.kirmizi, 16), ys(0.068, 0.6, 0.82, JX, JZ, M.motor, 24), ys(0.064, 0.82, 0.86, JX, JZ, M.fan, 24),
    mesh(yb(0.06, 0.07, 0.05, 0.008), M.motor, [JX, 0.72, JZ + 0.085])]
  for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) jokey.push(ys(0.005, 0.2, 0.5, JX + dx * 0.043, JZ + dz * 0.043, M.krom, 6))
  ekle('jokey_pompa', ...jokey)

  // ---- Pompa kontrol panosu: ayaklı gri pano, kapakta yazılar (tuval), lambalar, OTOMATİK/MANUEL anahtarı (OTOMATİK'te) ----
  const kapakDoku = tuvalDoku(256, 384, (c, w, h) => {
    c.fillStyle = '#d5d9dd'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a5abb1'; c.lineWidth = 4; c.strokeRect(6, 6, w - 12, h - 12)
    c.fillStyle = '#b71c1c'; c.fillRect(18, 18, w - 36, 54)
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 17px Segoe UI, Arial'; c.fillText('YANGIN POMPASI', w / 2, 36); c.font = '700 15px Segoe UI, Arial'; c.fillText('KONTROL PANOSU', w / 2, 58)
    c.font = '700 12px Segoe UI, Arial'
    for (const [x, t] of [[64, 'ENERJİ'], [128, 'ÇALIŞIYOR'], [192, 'ARIZA']]) { c.fillStyle = '#3d4248'; c.beginPath(); c.arc(x, 100, 17, 0, Math.PI * 2); c.fill(); c.fillStyle = '#2b2f34'; c.fillText(t, x, 130) }
    c.font = '800 14px Segoe UI, Arial'; c.fillText('MANUEL', 62, 186); c.fillText('0', 128, 176); c.fillText('OTOMATİK', 192, 186)
    c.strokeStyle = '#2b2f34'; c.lineWidth = 3; c.beginPath(); c.arc(128, 215, 24, 0, Math.PI * 2); c.stroke()
    c.fillStyle = '#b71c1c'; c.font = '800 15px Segoe UI, Arial'; c.fillText('ACİL STOP', 128, 350)
  })
  const pano = [mesh(yb(0.45, 0.64, 0.2, 0.012), M.pano, [PX, PY, PZ]), mesh(yb(0.42, 0.62, 0.006, 0.003), M.pano, [PX, PY, PZ + 0.101]),
    mesh(new THREE.PlaneGeometry(0.4, 0.6), new THREE.MeshStandardMaterial({ map: kapakDoku, roughness: 0.5, metalness: 0.2 }), [PX, PY, PZ + 0.1045])]
  for (const [px, m] of [[64, M.lambaBeyaz], [128, M.lambaYesil], [192, M.lambaKirmizi]]) { const [x, y] = kp(px, 100); pano.push(zs(0.019, PZ + 0.104, PZ + 0.112, x, y, M.siyah, 18), zs(0.014, PZ + 0.112, PZ + 0.122, x, y, m, 18)) }
  {
    const [x, y] = kp(128, 215)
    pano.push(zs(0.026, PZ + 0.104, PZ + 0.11, x, y, M.siyah, 24), mesh(yb(0.05, 0.014, 0.02, 0.005), M.siyah, [x, y, PZ + 0.12], [0, 0, Math.PI / 4]),
      mesh(new THREE.SphereGeometry(0.004, 8, 6), M.lambaBeyaz, [x + 0.015, y + 0.015, PZ + 0.131])) // ok ucu OTOMATİK'i gösterir
  }
  pano.push(mesh(yb(0.012, 0.06, 0.02, 0.004), M.siyah, [PX + 0.19, PY, PZ + 0.11])) // kapak kolu
  ekle('kontrol_panosu', ...pano)
  for (const x of [PX - 0.18, PX + 0.18]) ekle(null, mesh(yb(0.04, 0.38, 0.04, 0.004), M.sasi, [x, 0.19, PZ]), mesh(yb(0.1, 0.01, 0.12, 0.003), M.sasi, [x, 0.005, PZ]))
  // Panodan motor klemens kutusuna kablo
  ekle(null, new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.52, 0.38, -0.45), V(-0.52, 0.3, -0.36), V(-0.52, 0.45, -0.18), V(-0.52, 0.59, -0.07)]), 20, 0.012, 8), M.siyah))

  // ---- Acil stop: kapakta sarı zemin üstünde kırmızı mantar buton ----
  {
    const [x, y] = kp(128, 300)
    ekle('acil_stop', zs(0.046, PZ + 0.104, PZ + 0.108, x, y, M.sari, 28), zs(0.02, PZ + 0.108, PZ + 0.125, x, y, M.dugme, 16),
      mesh(new THREE.SphereGeometry(0.032, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.6), M.dugme, [x, y, PZ + 0.125]))
  }

  // ---- Topraklama: şasi ucundaki pabuçtan sarı-yeşil iletken, zeminde bakır baraya cıvatayla bağlı ----
  const sy = tuvalDoku(64, 8, (c) => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#2e9d3a' : '#f2d000'; c.fillRect(i * 16, 0, 16, 8) } })
  sy.wrapS = THREE.RepeatWrapping; sy.repeat.set(10, 1)
  ekle('topraklama', xs(0.012, -0.895, -0.88, 0.11, 0.2, M.cinko, 6),
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.895, 0.11, 0.2), V(-0.94, 0.09, 0.24), V(-0.97, 0.04, 0.3), V(-0.98, 0.075, 0.37)]), 20, 0.007, 6), new THREE.MeshStandardMaterial({ map: sy, roughness: 0.5 })),
    mesh(yb(0.03, 0.02, 0.16, 0.004), M.bakir, [-0.98, 0.06, 0.4]), ys(0.01, 0, 0.05, -0.98, 0.34, M.siyah, 8), ys(0.01, 0, 0.05, -0.98, 0.46, M.siyah, 8),
    ys(0.009, 0.07, 0.082, -0.98, 0.37, M.cinko, 6))

  // ---- Periyodik kontrol etiketi: pano sağ yan yüzünde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.05, 28).rotateY(Math.PI / 2), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [PX + 0.227, 0.62, PZ]))
}

// Arka kuralı: yüzey yönüne göre (YON, yukarıda)
export default {
  ADLAR: MODEL_PARCALARI['yangin-pompasi'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.2, platform: { r: [1.3, 1.33], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
