// Gazlı söndürme tüp grubu (duvara kelepçeli üç tüp, manifold, nozul; TS EN 15004) 3B bulgu görünümü (sahne: sahne.js).
// Model: duvar yüzü z = 0, önü +z; soldaki tüp kumanda (pilot) tüpü; ölçüler metre.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const R = 0.13, TZ = 0.2, TX = [-0.62, -0.25, 0.12] // tüp yarıçapı, eksen z'si, tüplerin x'i
const BY = 1.32 // tüpün silindirik gövdesinin üstü (omuz başlangıcı)
const VY = 1.53 // tüp vanasının ekseni
const MY = 2.02, MZ = 0.12 // manifold ekseni
const PX = 0.88, NZ = 0.5 // dağıtım borusunun öne döndüğü x, nozulun z'si
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  tup: [TX[2], 0.62, TZ + R], tup_vanasi: [TX[2], VY - 0.06, TZ + 0.04], kelepce: [TX[1], 0.36, TZ + R + 0.02], manometre: [TX[1], VY + 0.01, TZ + 0.085], solenoid: [TX[0], VY + 0.16, TZ + 0.045],
  elle_bosaltma: [TX[0], VY + 0.26, TZ + 0.05], pilot_hortum: [(TX[0] + TX[1]) / 2, VY + 0.17, TZ + 0.06], esnek_hortum: [TX[2] + 0.17, VY + 0.12, TZ], cek_valf: [TX[1] + 0.12, 1.92, MZ + 0.03], manifold: [-0.42, MY, MZ + 0.035],
  basinc_salteri: [0.36, MY + 0.12, MZ + 0.03], boru_hatti: [0.7, MY, MZ + 0.03], nozul: [PX, 1.88, NZ + 0.045], dolum_etiketi: [TX[1], 0.86, TZ + R + 0.003], test_damgasi: [TX[0], 1.23, TZ + R + 0.003],
  uyari_levhasi: [0.72, 1.3, 0.012], pk_etiketi: [TX[0], 0.72, TZ + R + 0.006]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı) ----
const TUP = '<path class="cz dolu" d="M34 38Q34 26 45 24V18H55V24Q66 26 66 38V88H34Z"/><rect class="cz koyu" x="42" y="8" width="16" height="10" rx="2"/>'
const CIZIM = {
  tup: `${TUP}<path class="kus dolu" d="M42 58q4-3 7 0q3 4-1 6q-5 1-6-6Z"/><circle class="kus dolu" cx="57" cy="70" r="2.8"/><circle class="kus dolu" cx="48" cy="76" r="2"/><path class="kus" d="M38 50H62V82H38Z" stroke-dasharray="3 2.5"/>`,
  tup_vanasi: `<path class="cz dolu" d="M22 92Q24 70 42 66H58Q76 70 78 92Z"/><rect class="cz koyu" x="38" y="22" width="24" height="44" rx="3"/><rect class="cz dolu" x="62" y="38" width="20" height="13"/><rect class="cz dolu" x="42" y="10" width="16" height="12"/>
    <path class="kus" d="M34 70q-7-3-4-9t-3-10M66 70q7-3 4-9t3-10"/>`,
  kelepce: `<path class="cz ince" d="M8 14V86"/><rect class="cz koyu" x="8" y="42" width="12" height="16"/><circle class="cz dolu" cx="52" cy="50" r="27"/><path class="cz" d="M20 36H34A31 31 0 0 1 83 46M20 64H34A31 31 0 0 0 60 80"/><path class="kus" d="M83 54A31 31 0 0 1 68 77" stroke-dasharray="4 3"/><path class="kus" d="M80 72l11 11M91 72l-11 11"/>`,
  manometre: `<circle class="cz ak" cx="50" cy="48" r="36"/><path d="M26 40A25 25 0 0 1 74 40" fill="none" stroke="#1e8e5a" stroke-width="8"/><path d="M26 40A25 25 0 0 0 28 60" fill="none" stroke="#d32f2f" stroke-width="8"/><circle cx="50" cy="48" r="3.5" fill="#2b2f34"/><rect class="cz koyu" x="45" y="84" width="10" height="9"/>
    <path class="kus" d="M50 48L30 60M31 53L29 61L37 62"/>`,
  solenoid: `<rect class="cz koyu" x="36" y="74" width="28" height="16"/><rect class="cz dolu" x="28" y="26" width="44" height="48" rx="4"/><path class="cz ince" d="M34 36H66M34 44H66M34 52H66M34 60H66"/><rect class="cz koyu" x="72" y="40" width="10" height="16"/><path class="cz" d="M82 48H88"/>
    <path class="kus" d="M54 8L44 22H54L46 36"/><path class="kus" d="M88 38l8 8M96 38l-8 8"/>`,
  elle_bosaltma: `<rect class="cz dolu" x="32" y="52" width="32" height="36" rx="3"/><path class="cz koyu" d="M40 52V38H56V52Z"/><path class="cz koyu" d="M40 38L84 20L87 28L56 42Z"/><path class="cz" d="M26 46H70"/><circle class="cz" cx="19" cy="46" r="7"/><path class="kus" d="M70 40V62M62 51H78" /><circle class="kus" cx="70" cy="51" r="13" stroke-dasharray="3 2.5"/>`,
  pilot_hortum: `<rect class="cz koyu" x="10" y="54" width="18" height="34" rx="2"/><rect class="cz koyu" x="72" y="54" width="18" height="34" rx="2"/><path class="cz" d="M19 54V40Q19 22 40 22M60 22Q81 22 81 40V54" stroke-width="4"/><path class="kus" d="M42 16l4 6-4 6M58 16l-4 6 4 6M50 8V12M50 32v4"/>`,
  esnek_hortum: `<rect class="cz koyu" x="12" y="74" width="16" height="14"/><rect class="cz koyu" x="66" y="8" width="18" height="12"/><path d="M28 81Q58 84 58 56Q58 30 75 20" fill="none" stroke="#2b2f34" stroke-width="13"/><path d="M28 81Q58 84 58 56Q58 30 75 20" fill="none" stroke="#cfd3d8" stroke-width="8.5"/><path class="kus" d="M50 62L58 56L52 52L64 46"/><path class="kus" d="M72 52h7M71 60l6 4M70 44l7-4"/>`,
  cek_valf: `<rect class="cz dolu" x="38" y="4" width="24" height="16"/><rect class="cz dolu" x="38" y="80" width="24" height="16"/><path class="cz koyu" d="M28 20H72V80H28Z"/><path class="cz ak" d="M38 30H62V70H38Z"/><path class="cz" d="M40 42L60 54"/><path class="kus" d="M50 34V66M43 59L50 67L57 59"/>`,
  manifold: `<rect class="cz dolu" x="6" y="26" width="88" height="18" rx="3"/>${[22, 50, 78].map(x => `<rect class="cz koyu" x="${x - 6}" y="44" width="12" height="14"/><path class="cz" d="M${x} 58V84"/>`).join('')}<path class="kus" d="M32 26L36 33L31 37L36 44"/><path class="kus" d="M34 20V12M26 21l-5-6M42 21l5-6"/>`,
  basinc_salteri: `<rect class="cz dolu" x="8" y="78" width="84" height="10"/><rect class="cz koyu" x="45" y="66" width="10" height="12"/><rect class="cz dolu" x="28" y="26" width="44" height="40" rx="5"/><rect class="cz koyu" x="26" y="16" width="48" height="11" rx="3"/><path class="cz" d="M72 46H90"/><path class="kus" d="M36 34L46 45L41 49L52 60"/><path class="kus" d="M80 38l9 16M89 38l-9 16"/>`,
  boru_hatti: `<path class="cz" d="M8 12H92"/><rect class="cz dolu" x="6" y="48" width="88" height="14"/><path class="cz" d="M28 12V46"/><circle class="cz" cx="28" cy="55" r="11"/><path class="kus" d="M72 12V24M72 34V44" stroke-dasharray="4 3"/><path class="kus" d="M61 55A11 11 0 0 1 83 55" stroke-dasharray="3 2"/><path class="kus" d="M66 72l12 12M78 72l-12 12"/>`,
  nozul: `<rect class="cz dolu" x="42" y="6" width="16" height="28"/><path class="cz koyu" d="M34 34H66V44H34Z"/><path class="cz dolu" d="M30 44H70V72H30Z"/>${[38, 50, 62].map(x => `<circle class="${x === 50 ? 'cz' : 'kus dolu'}" cx="${x}" cy="58" r="4"/>`).join('')}<path class="cz ince" d="M50 78V92"/><path class="kus" d="M28 78l-10 10M72 78l10 10" stroke-dasharray="3 2.5"/>`,
  dolum_etiketi: `<path class="cz ak" d="M24 26L50 8L76 26V90H24Z"/><circle class="cz" cx="50" cy="22" r="4"/><text class="olcu" x="50" y="44">DOLUM</text><path class="cz ince" d="M32 52H68M32 60H60"/><rect class="kus" x="31" y="67" width="38" height="14" stroke-dasharray="3 2"/><text class="olcu k" x="50" y="78">KG ?</text>`,
  test_damgasi: `<path class="cz dolu" d="M14 92V52Q14 28 40 22V10H60V22Q86 28 86 52V92Z"/><rect class="cz ak" x="26" y="48" width="48" height="26" rx="2"/><text class="olcu" x="50" y="59">TEST</text><text class="olcu k" x="50" y="70">GEÇMİŞ</text><path class="kus" d="M22 44H78V78H22Z" stroke-dasharray="3 2.5"/>`,
  uyari_levhasi: `<rect class="cz ak" x="18" y="10" width="64" height="80" rx="3"/><path d="M50 18L70 50H30Z" fill="#f2b200" stroke="#2b2f34" stroke-width="2.2" stroke-linejoin="round"/><path class="cz" d="M50 29V39M50 44V45"/><path class="cz ince" d="M28 60H72M28 68H72M28 76H60"/><path class="kus" d="M24 84L76 16" stroke-dasharray="4 3"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (kırmızı tüpler, pirinç vanalar, çelik manifold) ----
const malzemeler = mat => ({
  duvar: mat('#e9e6df', 0, 0.95), tup: mat('#b3231f', 0.3, 0.38), pirinc: mat('#c99a35', 1, 0.28), celik: mat('#b9bfc6', 0.85, 0.32), kelepce: mat('#8f979f', 0.8, 0.35), ray: mat('#4a5158', 0.5, 0.5),
  hortum: mat('#26292d', 0.1, 0.65), pilot: mat('#5a6570', 0.6, 0.4), siyah: mat('#1c1e21', 0.1, 0.6), bobin: mat('#2f5f8f', 0.2, 0.45), kol: mat('#c62828', 0.1, 0.4), krom: mat('#dfe3e8', 1, 0.15),
  salter: mat('#8a9097', 0.2, 0.5), taban: mat('#3d4248', 0.45, 0.5), sari: mat('#f2b200', 0.1, 0.45)
})

// Eksen boyunca silindir: xs = x yönünde, ys = dikey, zs = öne doğru
const xs = (r, x0, x1, y, z, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, x1 - x0, n).rotateZ(Math.PI / 2), m, [(x0 + x1) / 2, y, z])
const ys = (r, y0, y1, x, z, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, y1 - y0, n), m, [x, (y0 + y1) / 2, z])
const zs = (r, z0, z1, x, y, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, z1 - z0, n).rotateX(Math.PI / 2), m, [x, y, (z0 + z1) / 2])
const dokulu = (map, ek = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.5, ...ek })
const egri = (nok, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nok.map(p => V(...p))), 32, r, 10), m)

function modelKur(model, sahneEkle, M) {
  // sahne.js ışımayı yalnız ışığı olan malzemede değiştirir: kırmızı tüpler seçilince de fark edilsin diye görünmeyecek kadar küçük ışık
  const ekle = (ad, ...nesneler) => {
    if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && !m.material.emissive.getHex()) m.material.emissive.set('#010000') })
    sahneEkle(ad, ...nesneler)
  }
  const dirsek = (x, y, z, r) => mesh(new THREE.SphereGeometry(r, 16, 12), M.celik, [x, y, z])
  // Tüpün önüne sarılan etiket (genişlik yay boyu)
  const sargi = (x, y, w, h, map) => mesh(new THREE.CylinderGeometry(R + 0.002, R + 0.002, h, 16, 1, true, -w / 2 / R, w / R), dokulu(map), [x, y, TZ])

  // ---- Duvar ve tüplerin bastığı taban profili ----
  ekle(null, mesh(yb(2.2, 2.35, 0.08, 0.008), M.duvar, [0.06, 1.175, -0.04]), mesh(yb(1.1, 0.03, 0.3, 0.006), M.taban, [TX[1], 0.015, TZ]))

  // ---- Tüpler: silindirik gövde, yuvarlak dip ve omuz ----
  const kesit = [[0.001, 0.03], [0.1, 0.03], [0.122, 0.045], [R, 0.08], [R, BY], [0.124, BY + 0.045], [0.1, BY + 0.09], [0.062, BY + 0.12], [0.036, BY + 0.13], [0.036, BY + 0.15], [0.001, BY + 0.15]].map(k => new THREE.Vector2(...k))
  for (const x of TX) ekle('tup', mesh(new THREE.LatheGeometry(kesit, 48), M.tup, [x, 0, TZ]))

  // ---- Kelepçeler: duvara cıvatalı iki ray, her tüpte çelik kuşak ve öndeki sıkma cıvatası ----
  for (const y of [0.36, 1.08]) {
    ekle('kelepce', mesh(yb(1.12, 0.05, 0.05, 0.005), M.ray, [TX[1], y, 0.025]))
    for (const x of TX) ekle('kelepce', mesh(new THREE.CylinderGeometry(R + 0.004, R + 0.004, 0.036, 40, 1, true), M.kelepce, [x, y, TZ]), mesh(yb(0.05, 0.036, 0.022, 0.004), M.kelepce, [x, y, TZ + R + 0.01]), xs(0.007, x - 0.04, x + 0.04, y, TZ + R + 0.012, M.krom, 6),
      ...[-1, 1].map(s => mesh(yb(0.008, 0.036, 0.15, 0.002), M.kelepce, [x + s * (R + 0.002), y, 0.125])))
  }

  // ---- Tüp vanaları (pirinç, yandan çıkışlı) ve manometreler ----
  const kadran = tuvalDoku(256, 256, (c, w) => {
    const m = w / 2, yay = (a, b, renk) => { c.strokeStyle = renk; c.lineWidth = 30; c.beginPath(); c.arc(m, m, 92, rad(a - 90), rad(b - 90)); c.stroke() }
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, w); yay(-120, -35, '#d32f2f'); yay(-35, 45, '#1e8e5a'); yay(45, 120, '#d32f2f')
    c.fillStyle = '#1f2328'; c.font = '700 32px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('bar', m, 200)
    c.strokeStyle = '#1f2328'; c.lineWidth = 9; c.beginPath(); c.moveTo(m, m); c.lineTo(m + Math.sin(rad(8)) * 88, m - Math.cos(rad(8)) * 88); c.stroke(); c.beginPath(); c.arc(m, m, 14, 0, Math.PI * 2); c.fill()
  })
  for (const x of TX) {
    ekle('tup_vanasi', ys(0.042, BY + 0.145, BY + 0.17, x, TZ, M.pirinc, 6), ys(0.034, BY + 0.17, VY + 0.07, x, TZ, M.pirinc), xs(0.022, x, x + 0.065, VY, TZ, M.pirinc, 16), xs(0.027, x + 0.06, x + 0.08, VY, TZ, M.pirinc, 6), xs(0.012, x - 0.055, x, VY + 0.02, TZ, M.pirinc, 8))
    ekle('manometre', zs(0.009, TZ + 0.02, TZ + 0.06, x, VY + 0.01, M.pirinc, 8), zs(0.036, TZ + 0.055, TZ + 0.08, x, VY + 0.01, M.siyah, 28), mesh(new THREE.TorusGeometry(0.035, 0.004, 8, 32), M.krom, [x, VY + 0.01, TZ + 0.081]), mesh(new THREE.CircleGeometry(0.033, 32), dokulu(kadran), [x, VY + 0.01, TZ + 0.0815]))
  }

  // ---- Kumanda tüpü: solenoid (bobin + kablo) ve üstünde pimli elle boşaltma kolu ----
  const X0 = TX[0], SY = VY + 0.07
  ekle(null, ys(0.026, SY, SY + 0.03, X0, TZ, M.pirinc, 6))
  ekle('solenoid', ys(0.042, SY + 0.03, SY + 0.13, X0, TZ, M.bobin, 28), ys(0.045, SY + 0.03, SY + 0.04, X0, TZ, M.siyah, 28), ys(0.045, SY + 0.12, SY + 0.13, X0, TZ, M.siyah, 28), mesh(yb(0.035, 0.04, 0.035, 0.005), M.siyah, [X0 - 0.055, SY + 0.08, TZ]),
    egri([[X0 - 0.07, SY + 0.08, TZ], [X0 - 0.13, SY + 0.06, TZ - 0.02], [X0 - 0.2, SY + 0.1, 0.1], [X0 - 0.24, SY + 0.2, 0.035]], 0.007, M.siyah))
  ekle(null, mesh(yb(0.11, 0.11, 0.05, 0.008), M.salter, [X0 - 0.24, SY + 0.25, 0.025])) // kablo bağlantı kutusu
  ekle('elle_bosaltma', ys(0.022, SY + 0.13, SY + 0.17, X0, TZ, M.pirinc), ys(0.028, SY + 0.17, SY + 0.19, X0, TZ, M.kol), cubuk([X0, SY + 0.185, TZ], [X0 + 0.03, SY + 0.2, TZ + 0.12], 0.009, M.kol, true), mesh(new THREE.SphereGeometry(0.015, 14, 10), M.kol, [X0 + 0.031, SY + 0.201, TZ + 0.125]),
    xs(0.004, X0 - 0.04, X0 + 0.04, SY + 0.15, TZ, M.krom, 8), mesh(new THREE.TorusGeometry(0.017, 0.003, 8, 24), M.krom, [X0 + 0.056, SY + 0.15, TZ]))

  // ---- Diğer tüplerin basınçlı tetik başlıkları ve pilot hortumları ----
  for (const x of TX.slice(1)) ekle(null, ys(0.026, SY, SY + 0.04, x, TZ, M.pirinc, 6), ys(0.018, SY + 0.04, SY + 0.07, x, TZ, M.celik, 16))
  ekle('pilot_hortum', egri([[X0 + 0.02, SY - 0.015, TZ + 0.02], [X0 + 0.07, SY + 0.0, TZ + 0.05], [(X0 + TX[1]) / 2, SY + 0.1, TZ + 0.06], [TX[1] - 0.05, SY + 0.11, TZ + 0.02], [TX[1], SY + 0.07, TZ]], 0.007, M.pilot),
    egri([[TX[1] + 0.012, SY + 0.055, TZ], [TX[1] + 0.07, SY + 0.09, TZ + 0.04], [(TX[1] + TX[2]) / 2, SY + 0.11, TZ + 0.06], [TX[2] - 0.05, SY + 0.11, TZ + 0.02], [TX[2], SY + 0.07, TZ]], 0.007, M.pilot))

  // ---- Esnek boşaltma hortumları → çek valfler → manifold ----
  for (const x of TX) {
    const cx = x + 0.12
    ekle('esnek_hortum', egri([[x + 0.075, VY, TZ], [x + 0.13, VY + 0.005, TZ], [x + 0.172, VY + 0.08, TZ - 0.005], [x + 0.155, VY + 0.2, TZ - 0.04], [cx, VY + 0.29, MZ + 0.005], [cx, VY + 0.33, MZ]], 0.017, M.hortum), ys(0.022, VY + 0.31, VY + 0.345, cx, MZ, M.celik, 6))
    ekle('cek_valf', ys(0.026, 1.875, 1.9, cx, MZ, M.pirinc, 6), ys(0.031, 1.9, 1.955, cx, MZ, M.pirinc), ys(0.026, 1.955, 1.975, cx, MZ, M.pirinc, 6))
    ekle(null, ys(0.02, 1.97, MY - 0.02, cx, MZ, M.celik, 14))
  }
  const aski = x => [zs(0.008, 0.005, MZ - 0.02, x, MY, M.krom, 8), mesh(yb(0.05, 0.09, 0.008, 0.002), M.ray, [x, MY, 0.005]), xs(0.037, x - 0.012, x + 0.012, MY, MZ, M.ray, 24)]
  ekle('manifold', xs(0.032, -0.72, 0.44, MY, MZ, M.celik, 24), xs(0.038, -0.745, -0.715, MY, MZ, M.celik, 24), xs(0.055, 0.44, 0.455, MY, MZ, M.celik, 28))
  ekle(null, ...aski(-0.66), ...aski(-0.05))

  // ---- Boşaltma basınç şalteri: manifold üstünde (panele "gaz boşaldı" bilgisi verir) ----
  ekle('basinc_salteri', ys(0.01, MY + 0.025, MY + 0.07, 0.36, MZ, M.pirinc, 10), mesh(yb(0.08, 0.09, 0.06, 0.008), M.salter, [0.36, MY + 0.115, MZ]), mesh(yb(0.084, 0.022, 0.064, 0.006), M.siyah, [0.36, MY + 0.168, MZ]), egri([[0.4, MY + 0.11, MZ], [0.46, MY + 0.11, 0.09], [0.48, MY + 0.15, 0.03], [0.48, MY + 0.2, 0.025]], 0.006, M.siyah))

  ekle(null, mesh(yb(0.09, 0.09, 0.05, 0.008), M.salter, [0.48, MY + 0.235, 0.025])) // şalter kablosunun bağlantı kutusu

  // ---- Dağıtım borusu: flanştan sağa, öne dönüp nozula iner; duvar askısı ----
  ekle('boru_hatti', xs(0.055, 0.459, 0.474, MY, MZ, M.celik, 28), xs(0.028, 0.474, PX, MY, MZ, M.celik), dirsek(PX, MY, MZ, 0.034), zs(0.028, MZ, NZ, PX, MY, M.celik), dirsek(PX, MY, NZ, 0.034), ys(0.028, 1.93, MY, PX, NZ, M.celik), ...aski(0.62), ...aski(0.8))
  const nozul = [ys(0.036, 1.91, 1.935, PX, NZ, M.pirinc, 6), ys(0.044, 1.845, 1.91, PX, NZ, M.pirinc, 28), ys(0.036, 1.835, 1.845, PX, NZ, M.pirinc, 28)]
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; nozul.push(mesh(new THREE.SphereGeometry(0.008, 10, 8), M.siyah, [PX + Math.sin(a) * 0.042, 1.878, NZ + Math.cos(a) * 0.042])) }
  ekle('nozul', ...nozul)

  // ---- Etiketler: tartım / dolum (her tüpte), hidrostatik test tarihi, periyodik kontrol; duvarda uyarı levhası ----
  const dolum = tuvalDoku(300, 340, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1e8e5a'; c.fillRect(0, 0, w, 58); c.strokeStyle = '#2b2f34'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.font = '800 29px Segoe UI, Arial'; c.fillText('TARTIM / DOLUM', w / 2, 41, w - 24)
    c.fillStyle = '#1f2328'; c.font = '700 27px Segoe UI, Arial'; ['Boş: 78 kg', 'Gaz: 62 kg', 'Dolu: 140 kg', '42 bar / 20 °C', 'Tarih: 03.2026'].forEach((t, i) => c.fillText(t, w / 2, 104 + i * 50, w - 30))
  })
  const test = tuvalDoku(300, 130, (c, w, h) => {
    c.fillStyle = '#f2b200'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '800 28px Segoe UI, Arial'; c.fillText('HİDROSTATİK TEST', w / 2, 50, w - 30); c.font = '700 32px Segoe UI, Arial'; c.fillText('05.2021', w / 2, 98)
  })
  for (const x of TX) ekle('dolum_etiketi', sargi(x, 0.88, 0.15, 0.17, dolum))
  for (const x of TX) ekle('test_damgasi', sargi(x, 1.23, 0.15, 0.065, test))
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.042, 28), dokulu(pkDoku()), [X0, 0.7, TZ + R + 0.006]))
  const levha = tuvalDoku(420, 560, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2b200'; c.fillRect(0, 0, w, 250); c.strokeStyle = '#1f2328'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    c.lineJoin = 'round'; c.lineWidth = 14; c.beginPath(); c.moveTo(w / 2, 40); c.lineTo(w / 2 + 105, 220); c.lineTo(w / 2 - 105, 220); c.closePath(); c.stroke()
    c.fillStyle = '#1f2328'; c.fillRect(w / 2 - 9, 100, 18, 66); c.beginPath(); c.arc(w / 2, 190, 11, 0, Math.PI * 2); c.fill()
    c.textAlign = 'center'; c.font = '800 44px Segoe UI, Arial'; c.fillText('GAZLI SÖNDÜRME', w / 2, 312, w - 50); c.fillText('SİSTEMİ', w / 2, 362)
    c.font = '600 29px Segoe UI, Arial';['Alarm çalınca', 'mahalli hemen boşaltın.', 'Kapıyı kapalı tutun.'].forEach((t, i) => c.fillText(t, w / 2, 422 + i * 44, w - 50))
  })
  ekle('uyari_levhasi', mesh(yb(0.36, 0.48, 0.008, 0.003), M.ray, [0.72, 1.3, 0.005]), mesh(new THREE.PlaneGeometry(0.354, 0.472), dokulu(levha), [0.72, 1.3, 0.0098]))
}

export default {
  ADLAR: MODEL_PARCALARI['gazli-sondurme-tupu'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.2, platform: { r: [1.3, 1.34], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' },
  arkada: yonArkasi({}) // duvara asılı: arkadan bakınca hepsi arkada
}
