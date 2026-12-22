// Basınçlı hava tankı (dikey, 500 L) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\basincli-hava-tanki-bulgu-3b.html.
// Model: tank ekseni y (x = z = 0), önü +z; ölçüler metre. Taslaktan farkı: üç ayak ve üç ankraj takımı da işaretli parça.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb } from './yardimci'

// Tank ölçüleri (m): gövde yarıçapı, silindirik gövdenin alt / üst kaynak dikişi
const R = 0.32, YA = 0.45, YU = 1.6
const rad = THREE.MathUtils.degToRad
// Gövde çevresinde bir nokta: aci = önden (+z) sağa (+x) derece, r = eksenden uzaklık
const C = (aci, y, r) => [r * Math.sin(rad(aci)), y, r * Math.cos(rad(aci))]

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  emniyet_valfi: [0, 1.93, 0.033], manometre: C(25, 1.62, R + 0.13), govde: C(8, 0.6, R), tahliye_vanasi: [0, 0.15, 0.165], isim_plakasi: C(0, 1.12, R + 0.03),
  ankraj: [0.37, 0.023, 0.271], ayak: C(300, 0.32, 0.375), ust_kapak: C(-20, 1.748, 0.21), alt_kapak: C(-20, 0.345, 0.28), muayene_kapagi: C(-40, 0.83, 0.36),
  presostat: C(-60, 1.49, 0.47), giris_vanasi: C(-95, 0.655, R + 0.12), cikis_vanasi: C(95, 1.485, R + 0.12), pk_etiketi: C(40, 1.3, R + 0.01)
}
// Ankraj: sağ ön ayağın (60°) öndeki cıvatasının somunu. Emniyet valfi tank tepesinde, eksen üstünde: kamera hep tepeden yukarıda, her açıdan görünür (arkada sayılmaz)
const HER_ACIDAN = new Set(['emniyet_valfi'])

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const vanaCiz = kus => `<rect class="cz dolu" x="10" y="54" width="80" height="12"/><path class="cz koyu" d="M34 50h32v20H34Z"/><circle class="cz dolu" cx="50" cy="60" r="11"/>
    <path class="cz" d="M50 49V40"/><rect class="cz koyu" x="46" y="34" width="38" height="7" rx="3"/>${kus}`
const CIZIM = {
  govde: `<path class="cz dolu" d="M32 24Q32 10 50 10Q68 10 68 24V76Q68 90 50 90Q32 90 32 76Z"/><path class="cz kesik" d="M32 24H68M32 76H68"/>
    <path class="kus dolu" d="M40 60q4-3 7 0q3 4-1 6q-5 1-6-6Z"/><path class="kus dolu" d="M54 66q3-2 5 1q1 3-2 4q-4 0-3-5Z"/><circle class="kus dolu" cx="49" cy="72" r="2.2"/><path class="kus" d="M36 56Q50 50 64 58V74H36Z" stroke-dasharray="3 2.5"/>`,
  ust_kapak: `<path class="cz dolu" d="M14 72V62Q14 28 50 28Q86 28 86 62V72Z"/><path class="cz kesik" d="M14 72v14M86 72v14"/><rect class="cz koyu" x="44" y="18" width="12" height="10"/>
    <path class="kus" d="M34 42 L40 48 L37 52 L44 58 L41 62"/>`,
  alt_kapak: `<path class="cz dolu" d="M14 28V38Q14 72 50 72Q86 72 86 38V28Z"/><path class="cz kesik" d="M14 28v-14M86 28v-14"/><rect class="cz koyu" x="45" y="72" width="10" height="12"/>
    <circle class="kus dolu" cx="40" cy="60" r="2.6"/><circle class="kus dolu" cx="52" cy="64" r="2"/><circle class="kus dolu" cx="61" cy="58" r="2.4"/><path class="kus" d="M30 52Q50 70 70 52" stroke-dasharray="3 2.5"/>`,
  ayak: `<path class="cz dolu" d="M20 8V60Q20 70 30 72"/><rect class="cz koyu" x="26" y="40" width="10" height="22"/><path class="cz dolu" d="M30 50L44 50L62 86L52 86Z"/>
    <rect class="cz koyu" x="40" y="86" width="40" height="6"/><path class="kus" d="M38 54 L44 58 L40 61 L47 65"/>`,
  ankraj: `<path class="cz ince" d="M8 80H92"/><rect class="cz koyu" x="16" y="70" width="68" height="10"/><path class="cz dolu" d="M38 70L46 22H56L60 70Z"/>
    <rect class="cz" x="24" y="56" width="6" height="14" fill="#cfd3d8"/><rect class="cz dolu" x="19" y="62" width="16" height="8"/>
    <rect class="kus" x="65" y="62" width="16" height="8" stroke-dasharray="3 2"/><path class="kus" d="M70 52l6 6M76 52l-6 6"/>`,
  emniyet_valfi: `<rect class="cz koyu" x="40" y="80" width="20" height="10"/><rect class="cz dolu" x="36" y="56" width="28" height="24" rx="3"/><rect class="cz dolu" x="64" y="62" width="16" height="10"/>
    <path class="cz dolu" d="M40 56L44 30H56L60 56Z"/><rect class="cz koyu" x="44" y="22" width="12" height="8"/><circle class="cz" cx="50" cy="15" r="6"/>
    <circle class="kus" cx="30" cy="26" r="9" stroke-dasharray="3 2.5"/><path class="kus" d="M26 22l8 8M34 22l-8 8"/><path class="cz ince" d="M39 26H44"/>`,
  manometre: `<circle class="cz" cx="50" cy="46" r="34" fill="#fff"/>${Array.from({ length: 9 }, (_, i) => { const a = rad(-135 + i * 33.75), s = Math.sin(a), c = Math.cos(a); return `<path class="cz ince" d="M${50 + s * 26} ${46 - c * 26}L${50 + s * 31} ${46 - c * 31}"/>` }).join('')}
    <path class="cz" d="M50 46L36 32" stroke-width="2.6"/><circle cx="50" cy="46" r="3" fill="#2b2f34"/><rect class="cz koyu" x="45" y="80" width="10" height="12"/>
    <path class="kus" d="M${50 + Math.sin(rad(51.6)) * 24} ${46 - Math.cos(rad(51.6)) * 24}L${50 + Math.sin(rad(51.6)) * 34} ${46 - Math.cos(rad(51.6)) * 34}" stroke-dasharray="2.5 2"/><text class="olcu k" x="82" y="24">11</text>`,
  giris_vanasi: vanaCiz(`${damla(30, 76)}${damla(70, 80)}${damla(36, 90)}`),
  cikis_vanasi: vanaCiz(`<path class="kus" d="M78 82 L86 74 M86 82 L78 74"/>${damla(66, 78)}`),
  tahliye_vanasi: `<rect class="cz dolu" x="22" y="6" width="12" height="40"/><path class="cz dolu" d="M22 46Q22 60 36 60H44V48H36Q34 48 34 46Z"/><path class="cz koyu" d="M44 50h22v20H44Z"/>
    <circle class="cz dolu" cx="55" cy="60" r="9"/><path class="cz" d="M55 51V44"/><rect class="cz koyu" x="52" y="38" width="30" height="7" rx="3"/><rect class="cz dolu" x="66" y="55" width="16" height="10"/>
    <path class="kus" d="M42 86 A16 16 0 0 1 72 86"/><path class="kus" d="M50 76l10 10M60 76l-10 10"/>`,
  presostat: `<rect class="cz koyu" x="46" y="78" width="8" height="14"/><rect class="cz dolu" x="26" y="30" width="48" height="48" rx="6"/><rect class="cz koyu" x="24" y="20" width="52" height="12" rx="4"/>
    <circle class="cz" cx="60" cy="14" r="5" fill="#b71c1c"/><rect class="cz koyu" x="74" y="48" width="12" height="8"/><path class="kus" d="M34 40 L42 50 L37 54 L46 66"/>`,
  muayene_kapagi: `<ellipse class="cz koyu" cx="50" cy="50" rx="38" ry="28"/><ellipse class="cz dolu" cx="50" cy="50" rx="31" ry="22"/><rect class="cz koyu" x="14" y="45" width="72" height="10" rx="3"/>
    <path class="cz" d="M44 44h12v12H44Z" fill="#fff"/>${damla(40, 82)}${damla(52, 88)}<path class="kus" d="M26 66Q38 76 54 76" stroke-dasharray="3 2"/>`,
  isim_plakasi: `<rect class="cz" x="14" y="24" width="72" height="52" rx="3" fill="#dfe3e7"/>${[[20, 30], [80, 30], [20, 70], [80, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#7b8189"/>`).join('')}
    <path class="cz ince" d="M26 36H74"/><text class="olcu" x="50" y="52">PS · V</text><path class="cz ince" d="M26 60H74M30 67H70"/><path class="kus" d="M24 72 L40 30 M38 74 L56 28 M54 74 L72 28 M70 72 L78 52" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (gri-mavi boyalı tank, galvaniz boru, pirinç emniyet valfi, nikel kaplı vanalar) ----
const malzemeler = mat => ({
  boya: mat('#5f7f9c', 0.35, 0.42), ayak: mat('#4b5157', 0.4, 0.5), plaka: mat('#3d4248', 0.5, 0.55), cinko: mat('#b9bfc6', 0.9, 0.3),
  boru: mat('#a7aeb5', 0.85, 0.35), nikel: mat('#d5d9de', 1, 0.2), pirinc: mat('#c99a35', 1, 0.28), kol: mat('#f2b200', 0.1, 0.45),
  siyah: mat('#1c1e21', 0.1, 0.6), krom: mat('#dfe3e8', 1, 0.15), cam: mat('#ffffff', 0, 0.05, { transparent: true, opacity: 0.18 }),
  presostat: mat('#8a9097', 0.2, 0.5), kirmiziDugme: mat('#b71c1c', 0.1, 0.4), dikis: mat('#536f88', 0.5, 0.5)
})

function modelKur(model, ekle, M) {
  // Gövde çevresine takılan parça: içindekiler yerel düzlemde çizilir (z = eksenden dışarı), grup aci kadar döndürülür
  const cevre = (aci, ...nesneler) => { const g = new THREE.Group(); g.rotation.y = rad(aci); g.add(...nesneler); return g }
  // Yerel z ekseni boyunca boru (dışarı doğru)
  const boru = (z0, z1, y, r = 0.017, m = M.boru) => mesh(new THREE.CylinderGeometry(r, r, z1 - z0, 14).rotateX(Math.PI / 2), m, [0, y, (z0 + z1) / 2])
  const dirsek = (y, z, r = 0.021) => mesh(new THREE.SphereGeometry(r, 12, 10), M.boru, [0, y, z])
  // Küresel vana: gövde orijinde, akış ekseni z; kol üstte, boruya paralel (açık)
  function vana(x = 0, y = 0, z = 0) {
    const g = new THREE.Group(); g.position.set(x, y, z)
    g.add(mesh(new THREE.SphereGeometry(0.032, 16, 12), M.nikel))
    for (const z of [-0.036, 0.036]) g.add(mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.024, 6).rotateX(Math.PI / 2), M.nikel, [0, 0, z]))
    g.add(mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.03, 8), M.krom, [0, 0.04, 0]))
    g.add(mesh(yb(0.018, 0.01, 0.12, 0.004), M.kol, [0, 0.056, 0.045]))
    return g
  }

  // Tank: silindirik gövde + bombeli (2:1 eliptik) üst ve alt kapak, kaynak dikişleri
  ekle('govde', mesh(new THREE.CylinderGeometry(R, R, YU - YA, 64, 1, true), M.boya, [0, (YA + YU) / 2, 0]))
  const FL = 0.025, KH = R / 2 // kapağın düz boğazı ve bombe yüksekliği
  const ust = [new THREE.Vector2(R, YU), new THREE.Vector2(R, YU + FL)], alt = []
  for (let i = 0; i <= 16; i++) { const t = i / 16 * Math.PI / 2; ust.push(new THREE.Vector2(R * Math.cos(t), YU + FL + KH * Math.sin(t))) }
  for (let i = 0; i <= 16; i++) { const t = i / 16 * Math.PI / 2; alt.push(new THREE.Vector2(R * Math.sin(t), YA - FL - KH * Math.cos(t))) }
  alt.push(new THREE.Vector2(R, YA))
  ekle('ust_kapak', new THREE.Mesh(new THREE.LatheGeometry(ust, 64), M.boya))
  ekle('alt_kapak', new THREE.Mesh(new THREE.LatheGeometry(alt, 64), M.boya))
  const UST_UC = YU + FL + KH, ALT_UC = YA - FL - KH // kapak tepe ve dip noktaları
  for (const y of [YA, YU]) ekle(null, mesh(new THREE.TorusGeometry(R + 0.002, 0.006, 6, 72).rotateX(Math.PI / 2), M.dikis, [0, y, 0]))
  ekle(null, cevre(180, mesh(yb(0.014, YU - YA, 0.008, 0.003), M.dikis, [0, (YA + YU) / 2, R + 0.002]))) // boyuna dikiş (arkada)

  // Ayaklar (3 adet, kutu profil) + kaynak takviye plakası + taban plakası + ankraj cıvataları
  for (const aci of [60, 180, 300]) {
    ekle('ayak', cevre(aci, cubuk([0, 0.62, R - 0.004], [0, 0.014, R + 0.07], 0.024, M.ayak, true), mesh(yb(0.1, 0.2, 0.012, 0.004), M.ayak, [0, 0.56, R + 0.004]),
      mesh(yb(0.16, 0.012, 0.16, 0.003), M.plaka, [0, 0.006, R + 0.08])))
    const civata = []
    for (const x of [-0.05, 0.05]) civata.push(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 8), M.cinko, [x, 0.03, R + 0.12]),
      mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.004, 14), M.cinko, [x, 0.014, R + 0.12]), mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 6), M.cinko, [x, 0.023, R + 0.12]))
    ekle('ankraj', cevre(aci, ...civata))
  }

  // Emniyet valfi (üst kapak tepesinde, pirinç): manşon, altıgen bağlantı, gövde, yan tahliye ağzı, bonnet, kapak, kaldırma halkası
  ekle(null, mesh(new THREE.CylinderGeometry(0.03, 0.032, 0.04, 16), M.boru, [0, UST_UC + 0.01, 0]))
  ekle('emniyet_valfi', mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.03, 6), M.pirinc, [0, UST_UC + 0.045, 0]),
    mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.07, 18), M.pirinc, [0, UST_UC + 0.095, 0]),
    mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.06, 12), M.pirinc, [0.05, UST_UC + 0.095, 0], [0, 0, Math.PI / 2]),
    mesh(new THREE.CylinderGeometry(0.022, 0.034, 0.08, 18), M.pirinc, [0, UST_UC + 0.17, 0]),
    mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.03, 6), M.pirinc, [0, UST_UC + 0.225, 0]),
    mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 18), M.pirinc, [0, UST_UC + 0.255, 0]))

  // Manometre: gövde ağzından çıkan boru + dirsek, kırmızı çizgili kadran (tuval)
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
    const k = aci(11); c.strokeStyle = '#d32f2f'; c.lineWidth = 9; c.beginPath(); c.moveTo(m + Math.sin(k) * 88, m - Math.cos(k) * 88); c.lineTo(m + Math.sin(k) * 122, m - Math.cos(k) * 122); c.stroke()
    const n = aci(8); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.beginPath(); c.moveTo(m - Math.sin(n) * 16, m + Math.cos(n) * 16); c.lineTo(m + Math.sin(n) * 98, m - Math.cos(n) * 98); c.stroke()
    c.beginPath(); c.arc(m, m, 11, 0, Math.PI * 2); c.fill()
  })
  const MY = 1.5, MZ = R + 0.1 // manometre bağlantısı yüksekliği, dirsek uzaklığı
  ekle(null, cevre(25, boru(R - 0.01, MZ, MY, 0.012), dirsek(MY, MZ, 0.016), mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 12), M.boru, [0, MY + 0.025, MZ])))
  ekle('manometre', cevre(25, mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.045, 32).rotateX(Math.PI / 2), M.siyah, [0, MY + 0.125, MZ]),
    mesh(new THREE.TorusGeometry(0.078, 0.007, 8, 40), M.krom, [0, MY + 0.125, MZ + 0.024]),
    mesh(new THREE.CircleGeometry(0.073, 40), new THREE.MeshStandardMaterial({ map: kadran, roughness: 0.4 }), [0, MY + 0.125, MZ + 0.0235]),
    mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.02, 6), M.pirinc, [0, MY + 0.05, MZ])))
  ekle(null, cevre(25, mesh(new THREE.CircleGeometry(0.073, 40), M.cam, [0, MY + 0.125, MZ + 0.026])))

  // Presostat (basınç şalteri): bağlantı borusu, gri gövde, siyah kapak, kırmızı düğme, kablo rakoru
  ekle(null, cevre(-60, boru(R - 0.01, R + 0.07, 1.46, 0.012)))
  ekle('presostat', cevre(-60, mesh(yb(0.1, 0.12, 0.075, 0.012), M.presostat, [0, 1.48, R + 0.11]), mesh(yb(0.104, 0.03, 0.079, 0.01), M.siyah, [0, 1.555, R + 0.11]),
    mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 14), M.kirmiziDugme, [0.022, 1.575, R + 0.11]), mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.025, 6), M.siyah, [0.055, 1.46, R + 0.11], [0, 0, Math.PI / 2])))

  // Hava girişi (alt, sol) ve çıkışı (üst, sağ): ağız + küresel vana + boru
  const GY = 0.62, CY = 1.45
  ekle(null, cevre(-95, boru(R - 0.01, R + 0.08, GY), boru(R + 0.16, R + 0.32, GY), dirsek(GY, R + 0.32), cubuk([0, GY, R + 0.32], [0, 0.03, R + 0.32], 0.017, M.boru),
    mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.012, 16), M.boru, [0, 0.006, R + 0.32])))
  ekle('giris_vanasi', cevre(-95, vana(0, GY, R + 0.12)))
  ekle(null, cevre(95, boru(R - 0.01, R + 0.08, CY), boru(R + 0.16, R + 0.28, CY), dirsek(CY, R + 0.28), cubuk([0, CY, R + 0.28], [0, CY + 0.24, R + 0.28], 0.017, M.boru),
    mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.03, 6), M.nikel, [0, CY + 0.25, R + 0.28])))
  ekle('cikis_vanasi', cevre(95, vana(0, CY, R + 0.12)))

  // Tahliye (drenaj) vanası: alt kapak dibinden inen boru, dirsek, öne bakan küresel vana
  const TY = 0.15
  ekle(null, cubuk([0, ALT_UC + 0.01, 0], [0, TY, 0], 0.017, M.boru), dirsek(TY, 0), boru(0, 0.08, TY), boru(0.18, 0.23, TY, 0.014))
  ekle('tahliye_vanasi', vana(0, TY, 0.13))

  // Muayene (el deliği) kapağı: eliptik boğaz, kapak, köprü ve orta cıvata
  const el = (r, h) => new THREE.CylinderGeometry(r, r, h, 32).rotateX(Math.PI / 2).scale(1.3, 1, 1)
  ekle('muayene_kapagi', cevre(-40, mesh(el(0.075, 0.04), M.boya, [0, 0.8, R + 0.005]), mesh(el(0.068, 0.012), M.ayak, [0, 0.8, R + 0.031]),
    mesh(yb(0.16, 0.024, 0.016, 0.005), M.ayak, [0, 0.8, R + 0.045]), mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.022, 6).rotateX(Math.PI / 2), M.cinko, [0, 0.8, R + 0.062])))

  // İsim plakası (ayaklı braket üstünde metal plaka, tuval)
  const plakaDoku = tuvalDoku(320, 200, (c, w, h) => {
    c.fillStyle = '#cdd2d7'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a4f55'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { c.fillStyle = '#7b8189'; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill() }
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 24px Segoe UI, Arial'; c.fillText('BASINÇLI KAP', w / 2, 44)
    c.fillRect(30, 56, w - 60, 2)
    c.font = '800 34px Segoe UI, Arial'; c.fillText('PS 11 bar / V 500 L', w / 2, 102)
    c.font = '600 19px Segoe UI, Arial'; c.fillText('PT 16,5 bar · TS -10 / +50 °C', w / 2, 138); c.fillText('Seri no BK-2019-0457 · 2019', w / 2, 168)
  })
  ekle(null, mesh(yb(0.16, 0.012, 0.02, 0.004), M.boya, [0, 1.08, R + 0.008]), mesh(yb(0.16, 0.012, 0.02, 0.004), M.boya, [0, 1.16, R + 0.008]))
  ekle('isim_plakasi', mesh(yb(0.2, 0.125, 0.006, 0.003), M.cinko, [0, 1.12, R + 0.021]),
    mesh(new THREE.PlaneGeometry(0.192, 0.12), new THREE.MeshStandardMaterial({ map: plakaDoku, roughness: 0.45, metalness: 0.4 }), [0, 1.12, R + 0.0245]))

  // Periyodik kontrol etiketi: gövde önünde yuvarlak yeşil etiket
  ekle('pk_etiketi', cevre(40, mesh(new THREE.CircleGeometry(0.06, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [0, 1.3, R + 0.006])))
}

export default {
  ADLAR: MODEL_PARCALARI['basincli-hava-tanki'], NOKTA, CIZIM, malzemeler, modelKur, herAcidan: HER_ACIDAN,
  golgeKutusu: 2, platform: { r: [1.15, 1.18], olcek: 0.85, z: true } // olcek 1 bazı kutu boyutlarında platform kenarını taşırıyordu
}
