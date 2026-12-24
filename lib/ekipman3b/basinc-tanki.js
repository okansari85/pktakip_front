// Yangın tesisatı basınç (hidrofor) tankı (TS EN 12845) 3B bulgu görünümü (sahne: sahne.js).
// Model: etekli, dikey kırmızı tank; üçte ikisi su, üstü basınçlı hava (seviye camında görünür), yanında hava kompresörü. Tank ekseni y (x = z = 0), önü +z; ölçüler metre.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb } from './yardimci'

const R = 0.5, K = 0.1, YA = 0.6, YU = 2.05 // gövde yarıçapı, beton kaide üstü, silindirik gövdenin alt / üst dikişi
const TEPE = YU + 0.025 + R / 2, DIP = YA - 0.025 - R / 2 // kapak tepe ve dip noktaları
const rad = THREE.MathUtils.degToRad
// Tank çevresinde bir nokta: aci = önden (+z) sağa (+x) derece, r = eksenden uzaklık
const C = (aci, y, r) => [r * Math.sin(rad(aci)), y, r * Math.cos(rad(aci))]
const SG = 52, SA = 0.85, SU = 1.85, SR = R + 0.13, SS = 1.52 // seviye göstergesi: açı, alt / üst kot, eksen uzaklığı, su seviyesi
const MA = 20, MY = 1.86 // manometre açısı, bağlantı kotu
const KX = -0.98, KZ = -0.3 // kompresör merkezi
const HX = -0.72, HZ = -0.24 // hava hattının dikey borusu

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  govde: C(70, 1.25, R), etek: C(12, 0.3, R - 0.012), ankraj: C(30, K + 0.04, R + 0.055), emniyet_ventili: [0, TEPE + 0.2, 0.04], manometre: C(MA, MY + 0.13, R + 0.14),
  basinc_salteri: C(-14, 1.93, R + 0.15), seviye_gostergesi: C(SG, 1.4, SR + 0.02), hava_besleme: [HX, 1.35, HZ + 0.02], kompresor: [KX, 0.5, KZ + 0.105], su_besleme: C(-75, 0.74, R + 0.22),
  cikis_vanasi: C(100, 0.95, R + 0.3), bosaltma_vanasi: C(0, 0.22, R + 0.13), menhol: C(-42, 1.05, R + 0.14), isim_plakasi: C(4, 0.95, R + 0.025), levha: C(2, 1.5, R + 0.004),
  topraklama: C(62, 0.08, R + 0.29), pk_etiketi: C(24, 1.12, R + 0.01)
}
const HER_ACIDAN = new Set(['emniyet_ventili']) // tank tepesinde: her açıdan görünür

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı) ----
const vanaCiz = kus => `<rect class="cz dolu" x="8" y="54" width="84" height="14"/><rect class="cz koyu" x="26" y="46" width="6" height="30"/><rect class="cz koyu" x="68" y="46" width="6" height="30"/><path class="cz koyu" d="M32 50L50 61L32 72ZM68 50L50 61L68 72Z"/>
    <path class="cz" d="M50 61V28"/><rect class="cz dolu" x="28" y="20" width="44" height="8" rx="4"/>${kus}`
const CIZIM = {
  govde: `<path class="cz dolu" d="M30 24Q30 8 50 8Q70 8 70 24V76Q70 90 50 90Q30 90 30 76Z"/><path class="cz kesik" d="M30 24H70M30 76H70"/><path class="kus dolu" d="M38 60q4-3 7 0q3 4-1 6q-5 1-6-6Z"/><path class="kus dolu" d="M54 66q3-2 5 1q1 3-2 4q-4 0-3-5Z"/><path class="kus" d="M34 54Q50 48 66 56V73H34Z" stroke-dasharray="3 2.5"/>`,
  etek: `<path class="cz dolu" d="M20 8V34Q20 44 26 46V84H74V46Q80 44 80 34V8Z"/><path class="cz kesik" d="M26 46H74"/><rect class="cz koyu" x="16" y="84" width="68" height="7"/><path class="cz ak" d="M42 84V68Q42 60 50 60Q58 60 58 68V84Z"/><path class="kus" d="M30 48L36 55L32 60L39 68L35 76"/><circle class="kus dolu" cx="67" cy="77" r="3"/>`,
  ankraj: `<path class="cz ince" d="M8 80H92"/><rect class="cz koyu" x="14" y="70" width="72" height="10"/><path class="cz dolu" d="M42 70V16H58V70Z"/><rect class="cz ak" x="25" y="56" width="6" height="14"/><rect class="cz dolu" x="20" y="62" width="16" height="8"/><rect class="kus" x="66" y="62" width="16" height="8" stroke-dasharray="3 2"/><path class="kus" d="M69 46l10 10M79 46l-10 10"/>`,
  emniyet_ventili: `<rect class="cz koyu" x="38" y="82" width="24" height="9"/><rect class="cz dolu" x="35" y="56" width="30" height="26" rx="3"/><rect class="cz dolu" x="65" y="62" width="20" height="12"/><path class="cz dolu" d="M39 56L43 28H57L61 56Z"/><rect class="cz koyu" x="43" y="18" width="14" height="10"/><path class="cz" d="M50 18V10H74"/><path class="kus" d="M24 34a12 12 0 1 0 6-14"/><path class="kus" d="M14 20l10 10M24 20l-10 10"/>`,
  manometre: `<circle class="cz ak" cx="50" cy="46" r="34"/>${Array.from({ length: 9 }, (_, i) => { const a = rad(-135 + i * 33.75), s = Math.sin(a), c = Math.cos(a); return `<path class="cz ince" d="M${50 + s * 26} ${46 - c * 26}L${50 + s * 31} ${46 - c * 31}"/>` }).join('')}
    <rect class="cz koyu" x="45" y="80" width="10" height="12"/><path class="kus" d="M50 46L33 63" stroke-width="3"/><circle cx="50" cy="46" r="3.5" fill="#2b2f34"/><text class="olcu k" x="30" y="76">0</text>`,
  basinc_salteri: `<rect class="cz koyu" x="46" y="78" width="8" height="14"/><rect class="cz dolu" x="26" y="30" width="48" height="48" rx="6"/><rect class="cz koyu" x="24" y="20" width="52" height="12" rx="4"/><rect class="cz ak" x="36" y="42" width="10" height="26"/><path class="cz" d="M34 52H48"/><rect class="cz koyu" x="74" y="48" width="12" height="8"/><path class="kus" d="M56 38L64 48L59 53L68 66"/>`,
  seviye_gostergesi: `<path class="cz dolu" d="M8 6H30V94H8Z"/><rect class="cz koyu" x="30" y="16" width="26" height="8"/><rect class="cz koyu" x="30" y="76" width="26" height="8"/><rect class="cz ak" x="54" y="14" width="14" height="72" rx="3"/><rect x="56" y="62" width="10" height="20" fill="#6fb4e0"/><path class="cz ince" d="M72 26h8M72 38h8M72 50h8M72 62h8M72 74h8"/><path class="kus" d="M50 38H90" stroke-dasharray="4 3"/><path class="kus" d="M61 42V56M57 52l4 5 4-5"/>`,
  hava_besleme: `<path class="cz dolu" d="M10 80V28Q10 14 24 14H92V26H26Q22 26 22 30V80Z"/><rect class="cz koyu" x="50" y="8" width="22" height="24" rx="2"/><path class="cz ince" d="M54 20h12M62 15l5 5-5 5"/><rect class="cz koyu" x="6" y="56" width="20" height="8"/><path class="kus" d="M32 50q8-4 14 0M32 60q9 0 16 4M32 70q8 4 12 10"/>`,
  kompresor: `<rect class="cz dolu" x="10" y="52" width="80" height="28" rx="14"/><path class="cz koyu" d="M20 80h10v10H20ZM70 80h10v10H70Z"/><rect class="cz koyu" x="18" y="26" width="28" height="26" rx="3"/><circle class="cz dolu" cx="68" cy="38" r="14"/><path class="cz ince" d="M24 32H40M24 38H40M24 44H40"/><path class="kus" d="M32 18Q50 8 68 18" stroke-dasharray="4 3"/><path class="kus" d="M62 32l12 12M74 32l-12 12"/>`,
  su_besleme: `<rect class="cz dolu" x="4" y="44" width="92" height="14"/><rect class="cz koyu" x="16" y="38" width="28" height="26" rx="3"/><path class="cz ince" d="M22 51h16M32 45l6 6-6 6"/><circle class="cz koyu" cx="68" cy="51" r="12"/><path class="cz" d="M68 39V28H86"/>${damla(24, 76)}${damla(34, 82)}<path class="kus" d="M44 24H18M24 18l-7 6 7 6"/>`,
  cikis_vanasi: vanaCiz('<path class="kus" d="M34 90H66M60 84l7 6-7 6"/><path class="kus" d="M72 8l12 12M84 8l-12 12"/>'),
  bosaltma_vanasi: `<path class="cz dolu" d="M10 8H22V44H46V56H10Z"/><rect class="cz koyu" x="46" y="38" width="24" height="24" rx="2"/><path class="cz" d="M58 38V28"/><rect class="cz koyu" x="54" y="22" width="32" height="7" rx="3"/><path class="cz dolu" d="M70 44H82Q88 44 88 52V62H77V56H70Z"/>${damla(82, 74)}${damla(82, 88)}`,
  menhol: `<circle class="cz koyu" cx="50" cy="50" r="38"/><circle class="cz dolu" cx="50" cy="50" r="27"/>${Array.from({ length: 10 }, (_, i) => `<circle class="${i === 3 ? 'kus' : 'cz ak'}" cx="${50 + 32.5 * Math.sin(i * Math.PI / 5)}" cy="${50 - 32.5 * Math.cos(i * Math.PI / 5)}" r="3.4"/>`).join('')}<path class="cz" d="M38 50H62"/>${damla(74, 82)}${damla(82, 88)}<path class="kus" d="M62 74Q74 70 77 58"/>`,
  isim_plakasi: `<rect class="cz" x="14" y="24" width="72" height="52" rx="3" style="fill:#dfe3e7"/>${[[20, 30], [80, 30], [20, 70], [80, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#7b8189"/>`).join('')}<path class="cz ince" d="M26 36H74M26 60H74M30 67H70"/><text class="olcu" x="50" y="52">PS · V</text><path class="kus" d="M24 72L40 30M38 74L56 28M54 74L72 28M70 72L78 52" stroke-dasharray="3 2.5"/>`,
  levha: `<path class="cz dolu" d="M14 14Q50 24 86 14V86Q50 96 14 86Z"/><path class="cz ince" d="M26 38Q50 44 74 38M24 52Q50 58 76 52M30 66Q50 71 70 66" stroke-width="4"/><path class="kus" d="M22 74L40 32M42 78L60 34M62 76L78 36" stroke-dasharray="3 2.5"/>`,
  topraklama: `<rect class="cz koyu" x="40" y="8" width="20" height="8"/><path class="cz" d="M50 16V52M30 52H70M36 62H64M43 72H57"/><path class="kus" d="M14 24Q28 44 44 36" stroke-dasharray="4 3"/><path class="kus" d="M68 78l12 12M80 78l-12 12"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (kırmızı boyalı tank, beton kaide, galvaniz hava borusu, mavi kompresör) ----
const malzemeler = mat => ({
  boya: mat('#b3211e', 0.25, 0.42), dikis: mat('#981a18', 0.3, 0.5), boru: mat('#b3231f', 0.3, 0.4), dokum: mat('#8e1b19', 0.3, 0.5), galvaniz: mat('#a7aeb5', 0.85, 0.35),
  cinko: mat('#b9bfc6', 0.9, 0.3), pirinc: mat('#c99a35', 1, 0.28), siyah: mat('#1c1e21', 0.1, 0.6), krom: mat('#dfe3e8', 1, 0.15), koyu: mat('#3d4248', 0.4, 0.5),
  gri: mat('#8a9097', 0.3, 0.5), mavi: mat('#2563a8', 0.25, 0.42), sari: mat('#f2b200', 0.1, 0.45), bakir: mat('#c27a3a', 1, 0.3), beton: mat('#c2beb5', 0, 0.95), delik: mat('#2a1210', 0, 0.9),
  su: mat('#4aa3dc', 0, 0.2), cam: mat('#dff1fa', 0, 0.05, { transparent: true, opacity: 0.35 })
})

const ys = (r, y0, y1, x, z, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, y1 - y0, n), m, [x, (y0 + y1) / 2, z])
const zs = (r, z0, z1, x, y, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, z1 - z0, n).rotateX(Math.PI / 2), m, [x, y, (z0 + z1) / 2])
const kure = (r, x, y, z, m) => mesh(new THREE.SphereGeometry(r, 16, 12), m, [x, y, z])
const kutu = (w, h, d, x, y, z, m, r = 0.004) => mesh(yb(w, h, d, r), m, [x, y, z])

function modelKur(model, sahneEkle, M) {
  // Tank zaten kırmızı: seçilince hafif ışıma da verilsin (hidrant.js / yangin-pompasi.js ile aynı yol)
  const ekle = (ad, ...nesneler) => {
    if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && !m.material.emissive.getHex()) m.material.emissive.set('#010000') })
    sahneEkle(ad, ...nesneler)
  }
  // Tank çevresine takılan parça: yerel z = eksenden dışarı, grup aci kadar döndürülür
  const cevre = (aci, ...nesneler) => { const g = new THREE.Group(); g.rotation.y = rad(aci); g.add(...nesneler); return g }
  // Gövdeye sarılı yazı / etiket (silindir parçası): genişlik ve yükseklik metre
  const sarili = (w, h, y, doku, r = R + 0.003) => mesh(new THREE.CylinderGeometry(r, r, h, 24, 1, true, -w / r / 2, w / r), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.5, transparent: true, alphaTest: 0.1 }), [0, y, 0])
  const cark = (x, y, z, r, m) => { const g = [mesh(new THREE.TorusGeometry(r, 0.008, 6, 32).rotateX(Math.PI / 2), m, [x, y, z])]; for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; g.push(cubuk([x, y, z], [x + Math.cos(a) * r, y, z + Math.sin(a) * r], 0.006, m)) } return g }
  const kuresel = (y, z, r = 0.03) => [kure(r, 0, y, z, M.pirinc), ...[-1, 1].map(i => zs(r * 0.85, z + i * r * 1.1 - 0.011, z + i * r * 1.1 + 0.011, 0, y, M.pirinc, 6)), ys(0.007, y + r * 0.8, y + r + 0.022, 0, z, M.krom, 8), kutu(0.018, 0.01, 0.12, 0, y + r + 0.024, z + 0.04, M.sari)]

  // ---- Beton kaide ----
  ekle(null, mesh(new THREE.CylinderGeometry(0.7, 0.72, K, 64), M.beton, [0, K / 2, 0]))

  // ---- Gövde: silindir + eliptik kapaklar, kaynak dikişleri ----
  const prof = [new THREE.Vector2(0, DIP)]
  for (let i = 1; i <= 16; i++) { const t = i / 16 * Math.PI / 2; prof.push(new THREE.Vector2(R * Math.sin(t), YA - 0.025 - R / 2 * Math.cos(t))) }
  for (let i = 0; i <= 16; i++) { const t = i / 16 * Math.PI / 2; prof.push(new THREE.Vector2(R * Math.cos(t), YU + 0.025 + R / 2 * Math.sin(t))) }
  ekle('govde', new THREE.Mesh(new THREE.LatheGeometry(prof, 72), M.boya), ...[YA, 1.32, YU].map(y => mesh(new THREE.TorusGeometry(R + 0.001, 0.005, 6, 80).rotateX(Math.PI / 2), M.dikis, [0, y, 0])))
  for (const a of [130, -130]) ekle('govde', cevre(a, mesh(new THREE.TorusGeometry(0.035, 0.009, 8, 20).rotateY(Math.PI / 2), M.dokum, [0, YU + 0.2, R * 0.78]))) // kaldırma mapaları

  // ---- Etek (taşıyıcı silindir), taban halkası, geçiş delikleri; ankraj cıvataları ----
  ekle('etek', mesh(new THREE.CylinderGeometry(R - 0.012, R - 0.012, YA - K - 0.03, 64, 1, true), M.dokum, [0, (YA + K - 0.03) / 2, 0]), mesh(new THREE.CylinderGeometry(R + 0.09, R + 0.09, 0.02, 64), M.dokum, [0, K + 0.01, 0]))
  for (const a of [0, 180]) ekle(null, cevre(a, zs(0.075, R - 0.05, R - 0.008, 0, 0.26, M.delik, 28), mesh(new THREE.TorusGeometry(0.077, 0.008, 6, 32), M.dokum, [0, 0.26, R - 0.008])))
  for (let i = 0; i < 8; i++) ekle('ankraj', cevre(30 + i * 45, ys(0.024, K + 0.02, K + 0.025, 0, R + 0.05, M.cinko), ys(0.018, K + 0.025, K + 0.042, 0, R + 0.05, M.cinko, 6), ys(0.01, K + 0.02, K + 0.07, 0, R + 0.05, M.cinko, 10)))
  for (let i = 0; i < 8; i++) ekle('etek', cevre(52.5 + i * 45, kutu(0.012, 0.14, 0.085, 0, K + 0.09, R + 0.028, M.dokum)))

  // ---- Emniyet ventili (tepede, açık kollu): bağlantı, gövde, yay kapağı, kaldırma kolu, tahliye borusu ----
  ekle(null, ys(0.036, TEPE - 0.02, TEPE + 0.03, 0, 0, M.dokum), ys(0.06, TEPE + 0.03, TEPE + 0.045, 0, 0, M.cinko, 28))
  ekle('emniyet_ventili', ys(0.06, TEPE + 0.045, TEPE + 0.06, 0, 0, M.pirinc, 28), ys(0.044, TEPE + 0.06, TEPE + 0.15, 0, 0, M.pirinc), mesh(new THREE.CylinderGeometry(0.024, 0.04, 0.11, 20), M.pirinc, [0, TEPE + 0.205, 0]),
    ys(0.022, TEPE + 0.26, TEPE + 0.295, 0, 0, M.pirinc, 6), cubuk([0, TEPE + 0.3, 0], [-0.1, TEPE + 0.27, 0], 0.006, M.krom), mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.06, 16).rotateZ(Math.PI / 2), M.pirinc, [0.06, TEPE + 0.105, 0]))
  ekle(null, mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.08, 14).rotateZ(Math.PI / 2), M.galvaniz, [0.125, TEPE + 0.105, 0]), kure(0.023, 0.165, TEPE + 0.105, 0, M.galvaniz), ys(0.02, TEPE + 0.03, TEPE + 0.105, 0.165, 0, M.galvaniz, 14))

  // ---- Manometre (sifonsuz, musluklu) ve iki basınç şalteri ----
  const kadran = tuvalDoku(256, 256, (c, w) => {
    const m = w / 2, aci = v => rad(-135 + v / 16 * 270), cizgi = (v, a, b, kal, renk) => { const t = aci(v); c.strokeStyle = renk; c.lineWidth = kal; c.beginPath(); c.moveTo(m + Math.sin(t) * a, m - Math.cos(t) * a); c.lineTo(m + Math.sin(t) * b, m - Math.cos(t) * b); c.stroke() }
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m, m, 126, 0, Math.PI * 2); c.fill(); c.lineCap = 'round'
    for (let v = 0; v <= 16; v++) cizgi(v, v % 2 ? 102 : 92, 114, v % 2 ? 3 : 5, '#1f2328')
    c.fillStyle = '#1f2328'; c.font = '700 22px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'
    for (let v = 0; v <= 16; v += 4) c.fillText(v, m + Math.sin(aci(v)) * 72, m - Math.cos(aci(v)) * 72)
    c.font = '600 20px Segoe UI, Arial'; c.fillText('bar', m, m + 52)
    cizgi(12, 88, 122, 9, '#d32f2f'); cizgi(8, -16, 98, 6, '#1f2328'); c.beginPath(); c.arc(m, m, 11, 0, Math.PI * 2); c.fill()
  })
  const MZ = R + 0.11, MO = MY + 0.13
  ekle(null, cevre(MA, zs(0.012, R - 0.01, MZ, 0, MY, M.galvaniz), kure(0.017, 0, MY, MZ, M.pirinc), ys(0.011, MY, MY + 0.05, 0, MZ, M.pirinc)))
  ekle('manometre', cevre(MA, zs(0.085, MZ - 0.022, MZ + 0.022, 0, MO, M.siyah, 36), mesh(new THREE.TorusGeometry(0.083, 0.007, 8, 44), M.krom, [0, MO, MZ + 0.023]),
    mesh(new THREE.CircleGeometry(0.078, 40), new THREE.MeshStandardMaterial({ map: kadran, roughness: 0.4 }), [0, MO, MZ + 0.0235])))
  for (const a of [-7, -21]) {
    ekle(null, cevre(a, zs(0.01, R - 0.01, R + 0.09, 0, MY, M.galvaniz, 12), kure(0.014, 0, MY, R + 0.09, M.galvaniz)))
    ekle('basinc_salteri', cevre(a, ys(0.013, MY, MY + 0.03, 0, R + 0.09, M.pirinc, 6), kutu(0.09, 0.1, 0.07, 0, MY + 0.075, R + 0.1, M.gri, 0.01), kutu(0.094, 0.026, 0.074, 0, MY + 0.137, R + 0.1, M.siyah, 0.008), kutu(0.03, 0.05, 0.003, 0, MY + 0.075, R + 0.136, M.krom, 0.001)))
  }

  // ---- Su seviye göstergesi: alt / üst musluk, cam boru, su, koruma çubukları, ölçek ----
  const olcek = tuvalDoku(60, 700, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f2328'
    for (let i = 0; i <= 20; i++) c.fillRect(0, 10 + i * 34, i % 5 ? 18 : 34, 5)
    c.fillStyle = '#1e8e5a'; c.fillRect(40, h * 0.27, 20, h * 0.14)
  })
  const sg = [zs(0.014, R - 0.01, SR, 0, SA, M.pirinc), zs(0.014, R - 0.01, SR, 0, SU, M.pirinc), ...[SA, SU].flatMap(y => [ys(0.022, y - 0.025, y + 0.025, 0, SR, M.pirinc, 6), kutu(0.05, 0.01, 0.014, 0.04, y, SR - 0.05, M.sari), ys(0.009, y - 0.045, y + 0.045, 0, SR, M.pirinc)]),
    ys(0.01, SA + 0.025, SS, 0, SR, M.su, 14), ...[-0.024, 0.024].map(x => ys(0.004, SA, SU, x, SR, M.krom, 8)), kutu(0.052, SU - SA - 0.12, 0.004, -0.058, (SA + SU) / 2, SR - 0.01, M.krom, 0.001),
    mesh(new THREE.PlaneGeometry(0.05, SU - SA - 0.125), new THREE.MeshStandardMaterial({ map: olcek, roughness: 0.5 }), [-0.058, (SA + SU) / 2, SR - 0.0075])]
  for (const y of [SA + 0.1, SU - 0.1]) sg.push(kutu(0.085, 0.012, 0.006, -0.03, y, SR - 0.014, M.krom, 0.001), kutu(0.012, 0.012, 0.12, -0.058, y, SR - 0.07, M.krom, 0.002))
  ekle('seviye_gostergesi', cevre(SG, ...sg))
  ekle(null, cevre(SG, ys(0.014, SA + 0.025, SU - 0.025, 0, SR, M.cam, 16)))

  // ---- Hava kompresörü (yatay depolu) ve hava besleme hattı (çek valf + vana ile tank üstüne) ----
  const kx = (r, x0, x1, y, z, m, n = 24) => mesh(new THREE.CylinderGeometry(r, r, x1 - x0, n).rotateZ(Math.PI / 2), m, [(x0 + x1) / 2, y, z])
  const ucu = x => mesh(new THREE.SphereGeometry(0.13, 24, 12).scale(0.4, 1, 1), M.mavi, [x, 0.27, KZ])
  const komp = [kx(0.13, KX - 0.2, KX + 0.2, 0.27, KZ, M.mavi, 32), ucu(KX - 0.2), ucu(KX + 0.2), kutu(0.42, 0.012, 0.18, KX, 0.408, KZ, M.koyu),
    kx(0.065, KX - 0.19, KX - 0.02, 0.48, KZ, M.gri), kx(0.06, KX - 0.21, KX - 0.19, 0.48, KZ, M.siyah), kutu(0.1, 0.1, 0.11, KX + 0.1, 0.464, KZ, M.koyu, 0.01), ys(0.045, 0.51, 0.6, KX + 0.1, KZ, M.gri, 20), ys(0.05, 0.6, 0.62, KX + 0.1, KZ, M.siyah, 20)]
  for (let i = 0; i < 4; i++) komp.push(ys(0.055, 0.525 + i * 0.018, 0.532 + i * 0.018, KX + 0.1, KZ, M.gri, 20)) // soğutma kanatları
  for (const x of [-0.14, 0.14]) for (const z of [-0.09, 0.09]) komp.push(kutu(0.035, 0.18, 0.02, KX + x, 0.09, KZ + z, M.koyu))
  komp.push(kutu(0.22, 0.14, 0.012, KX + 0.02, 0.5, KZ + 0.095, M.sari, 0.02)) // kayış muhafazası
  ekle('kompresor', ...komp)
  const HU = 1.86, hA = Math.atan2(HX, HZ), hR = Math.hypot(HX, HZ), hy = r => [Math.sin(hA) * r, HU, Math.cos(hA) * r]
  const hs = [cubuk([KX + 0.19, 0.38, KZ], [KX + 0.19, 0.42, KZ], 0.014, M.galvaniz), kure(0.017, KX + 0.19, 0.42, KZ, M.galvaniz), cubuk([KX + 0.19, 0.42, KZ], [HX, 0.42, HZ], 0.014, M.galvaniz), kure(0.017, HX, 0.42, HZ, M.galvaniz),
    ys(0.014, 0.42, HU, HX, HZ, M.galvaniz, 14), kure(0.018, HX, HU, HZ, M.galvaniz), cubuk([HX, HU, HZ], hy(R - 0.02), 0.014, M.galvaniz), ys(0.026, 1.02, 1.1, HX, HZ, M.pirinc, 6), kure(0.028, HX, 0.82, HZ, M.pirinc), ys(0.024, 0.78, 0.8, HX, HZ, M.pirinc, 6), ys(0.024, 0.84, 0.86, HX, HZ, M.pirinc, 6), kutu(0.012, 0.11, 0.016, HX, 0.85, HZ + 0.045, M.sari), zs(0.006, HZ + 0.02, HZ + 0.045, HX, 0.82, M.krom, 8)]
  const kel = r => { const [x, , z] = hy(r); return [x, 1.45, z] }
  hs.push(cubuk(kel(R - 0.01), kel(hR), 0.008, M.cinko), ys(0.02, 1.44, 1.46, HX, HZ, M.cinko)) // kelepçe
  ekle('hava_besleme', ...hs)

  // ---- Su besleme hattı (sol ön): tank ağzı, çek valf, küresel vana, zemine inen boru ----
  const BY = 0.74, FL = (r, z, y = BY, m = M.boru) => zs(r, z - 0.009, z + 0.009, 0, y, m, 28)
  ekle('su_besleme', cevre(-75, zs(0.034, R - 0.02, R + 0.1, 0, BY, M.boru), zs(0.045, R + 0.09, R + 0.17, 0, BY, M.pirinc, 6), ys(0.02, BY + 0.03, BY + 0.06, 0, R + 0.13, M.pirinc, 6), zs(0.028, R + 0.17, R + 0.2, 0, BY, M.boru), ...kuresel(BY, R + 0.24, 0.036),
    zs(0.028, R + 0.28, R + 0.36, 0, BY, M.boru), kure(0.034, 0, BY, R + 0.36, M.boru), ys(0.028, 0.012, BY, 0, R + 0.36, M.boru), ys(0.055, 0, 0.012, 0, R + 0.36, M.boru, 24)))

  // ---- Tesisat çıkışı (sağ): flanşlı büyük boru, yükselen milli sürgülü vana, sisteme inen boru ----
  const CZ = R + 0.3
  ekle(null, cevre(100, zs(0.055, R - 0.03, CZ - 0.09, 0, BY, M.boru), FL(0.095, CZ - 0.1), FL(0.095, CZ + 0.1), zs(0.055, CZ + 0.1, CZ + 0.2, 0, BY, M.boru), kure(0.057, 0, BY, CZ + 0.2, M.boru), ys(0.055, 0.02, BY, 0, CZ + 0.2, M.boru), ys(0.095, 0, 0.02, 0, CZ + 0.2, M.boru, 28)))
  ekle('cikis_vanasi', cevre(100, FL(0.095, CZ - 0.08, BY, M.dokum), FL(0.095, CZ + 0.08, BY, M.dokum), zs(0.066, CZ - 0.08, CZ + 0.08, 0, BY, M.dokum, 24), ys(0.05, BY, BY + 0.15, 0, CZ, M.dokum), ys(0.068, BY + 0.14, BY + 0.165, 0, CZ, M.dokum),
    ...[-1, 1].map(i => cubuk([0, BY + 0.16, CZ + i * 0.045], [0, BY + 0.31, CZ + i * 0.02], 0.009, M.dokum)), ys(0.024, BY + 0.3, BY + 0.33, 0, CZ, M.pirinc, 6), ys(0.009, BY + 0.16, BY + 0.47, 0, CZ, M.krom, 10), ...cark(0, BY + 0.345, CZ, 0.085, M.siyah)))

  // ---- Boşaltma: alt kapak dibinden eteğin öndeki deliğinden çıkan boru + vana ----
  const DY = 0.26
  ekle(null, ys(0.02, DY, DIP + 0.02, 0, 0, M.galvaniz, 14), kure(0.024, 0, DY, 0, M.galvaniz), zs(0.02, 0, R + 0.08, 0, DY, M.galvaniz, 14), zs(0.018, R + 0.16, R + 0.2, 0, DY, M.galvaniz, 14), kure(0.021, 0, DY, R + 0.2, M.galvaniz), ys(0.018, DY - 0.07, DY, 0, R + 0.2, M.galvaniz, 14))
  ekle('bosaltma_vanasi', ...kuresel(DY, R + 0.12, 0.032))

  // ---- Muayene (adam) deliği: boğaz, flanş, kör kapak, cıvatalar, tutamak, menteşe kolu ----
  const NY = 1.05, mh = [zs(0.17, R - 0.06, R + 0.07, 0, NY, M.boya, 40), zs(0.215, R + 0.07, R + 0.09, 0, NY, M.dokum, 44), zs(0.215, R + 0.095, R + 0.117, 0, NY, M.dokum, 44)]
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; mh.push(zs(0.013, R + 0.117, R + 0.131, Math.sin(a) * 0.19, NY + Math.cos(a) * 0.19, M.cinko, 6)) }
  mh.push(kutu(0.13, 0.016, 0.016, 0, NY, R + 0.15, M.siyah), ...[-0.055, 0.055].map(x => zs(0.007, R + 0.117, R + 0.15, x, NY, M.siyah, 8)), ys(0.012, NY - 0.1, NY + 0.1, -0.23, R + 0.1, M.koyu, 12), ...[-0.07, 0.07].map(y => kutu(0.06, 0.018, 0.018, -0.21, NY + y, R + 0.1, M.koyu)))
  ekle('menhol', cevre(-42, ...mh))

  // ---- Gövde yazısı, isim plakası, periyodik kontrol etiketi ----
  const yazi = tuvalDoku(620, 260, (c, w) => {
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 66px Segoe UI, Arial'; c.fillText('YANGIN TESİSATI', w / 2, 60); c.fillText('BASINÇ TANKI', w / 2, 142)
    c.font = '700 40px Segoe UI, Arial'; c.fillText('2/3 SU · 1/3 HAVA', w / 2, 220)
  })
  ekle('levha', cevre(2, sarili(0.62, 0.26, 1.5, yazi)))
  const plaka = tuvalDoku(320, 200, (c, w, h) => {
    c.fillStyle = '#cdd2d7'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a4f55'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { c.fillStyle = '#7b8189'; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill() }
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 24px Segoe UI, Arial'; c.fillText('BASINÇLI KAP', w / 2, 44); c.fillRect(30, 56, w - 60, 2)
    c.font = '800 32px Segoe UI, Arial'; c.fillText('PS 12 bar / V 1500 L', w / 2, 102); c.font = '600 19px Segoe UI, Arial'; c.fillText('PT 18 bar · TS 0 / +50 °C', w / 2, 138); c.fillText('Seri no BT-2021-0136 · 2021', w / 2, 168)
  })
  ekle(null, cevre(4, ...[-0.045, 0.045].map(y => kutu(0.16, 0.012, 0.02, 0, 0.95 + y, R + 0.004, M.dokum))))
  ekle('isim_plakasi', cevre(4, kutu(0.22, 0.138, 0.006, 0, 0.95, R + 0.017, M.cinko, 0.002), mesh(new THREE.PlaneGeometry(0.211, 0.132), new THREE.MeshStandardMaterial({ map: plaka, roughness: 0.45, metalness: 0.4 }), [0, 0.95, R + 0.0205])))
  ekle('pk_etiketi', cevre(24, sarili(0.13, 0.13, 1.12, pkDoku(), R + 0.004)))

  // ---- Topraklama: taban halkasından zemindeki baraya sarı-yeşil iletken ----
  const sy = tuvalDoku(64, 8, c => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#2e9d3a' : '#f2d000'; c.fillRect(i * 16, 0, 16, 8) } })
  sy.wrapS = THREE.RepeatWrapping; sy.repeat.set(10, 1)
  ekle('topraklama', cevre(62, new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0.3, R - 0.01), V(0, 0.28, R + 0.08), V(0, 0.16, R + 0.16), V(0, 0.09, R + 0.23), V(0, 0.07, R + 0.29)]), 24, 0.008, 6), new THREE.MeshStandardMaterial({ map: sy, roughness: 0.5 })),
    zs(0.016, R - 0.014, R + 0.006, 0, 0.3, M.cinko, 6), kutu(0.18, 0.02, 0.035, 0, 0.055, R + 0.29, M.bakir), ...[-0.07, 0.07].map(x => ys(0.011, 0, 0.046, x, R + 0.29, M.siyah, 10)), ys(0.01, 0.065, 0.08, 0, R + 0.29, M.cinko, 6)))
}

export default {
  ADLAR: MODEL_PARCALARI['basinc-tanki'], NOKTA, CIZIM, malzemeler, modelKur, herAcidan: HER_ACIDAN,
  golgeKutusu: 2.2, platform: { r: [1.4, 1.43], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' }
}
