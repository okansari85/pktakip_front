// Endüstriyel kapı (seksiyonel, motorlu) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\endustriyel-kapi-bulgu-3b.html.
// Model: kapı +z yönüne (bina içine) bakar; duvar z = 0 düzleminde, donanım iç yüzde; kapı yarı açık (alt kenar 1,2 m). Ölçüler metre.
// Taslaktan farkı: tek yanı işaretli parçalar (ray, makara, halat, panel) iki yan / bütün paneller; fren tertibatı ve menteşe ayrı parça.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, mesh, tuvalDoku, yb } from './yardimci'

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  fotosel: [1.4, 0.35, 0.25], emniyet_kenari: [0.5, 1.18, 0.085], acil_stop: [1.55, 1.47, 0.115], yay: [0.45, 3.02, 0.2], ray: [-1.272, 0.6, 0.11],
  uyari_etiketi: [-0.6, 1.5, 0.075], panel: [0.2, 1.5, 0.075], pencere: [0.48, 2.1, 0.083], mentese: [0.8, 1.8, 0.084], makara: [1.272, 1.2, 0.11],
  halat: [-1.235, 2.2, 0.075], fren: [-1.297, 3.02, 0.202], motor: [1.57, 2.72, 0.226], kumanda: [1.55, 1.3, 0.093], fitil: [-1.215, 0.25, 0.031]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Fotosel, emniyet kenarı, acil stop, yay, ray, etiket taslaktan. ----
const CIZIM = {
  fotosel: `<rect class="cz koyu" x="10" y="36" width="16" height="28" rx="3"/><rect class="cz koyu" x="74" y="36" width="16" height="28" rx="3"/>
    <circle class="cz" cx="26" cy="50" r="3.5" fill="#fff"/><circle class="cz" cx="74" cy="50" r="3.5" fill="#fff"/><path class="cz ince" d="M18 64v16M82 64v16M8 80h84"/>
    <path class="cz kesik" d="M30 50H70"/><path class="kus" d="M43 43 L57 57 M57 43 L43 57"/>`,
  emniyet_kenari: `<rect class="cz dolu" x="12" y="14" width="76" height="40" rx="2"/><path class="cz ince" d="M12 34h76"/><rect class="cz koyu" x="12" y="54" width="76" height="8" rx="4"/>
    <rect class="cz" x="56" y="62" width="22" height="22" fill="#fff"/><path class="cz ince" d="M8 84h84"/>
    <path class="kus" d="M52 60 L47 55 M82 60 L87 55"/><path class="kus" d="M30 64v12"/><path class="kus dolu" d="M30 83 L25.5 75 L34.5 75Z"/>`,
  acil_stop: `<circle class="cz" cx="50" cy="50" r="36" fill="#ffc107"/><circle class="cz koyu" cx="50" cy="50" r="22"/><circle class="cz ince" cx="50" cy="50" r="15"/><path class="kus" d="M22 22 L78 78"/>`,
  yay: `<rect class="cz dolu" x="6" y="46" width="88" height="8"/><path class="cz" d="M20 50 L24 32 L30 68 L36 32 L42 68 L48 32 L54 68 L60 32 L66 68 L72 32 L78 68 L80 50"/>
    <path class="kus" d="M30 22 Q50 10 70 22"/><path class="kus dolu" d="M75 24.6 L66 24.2 L70.6 16.6Z"/><text class="olcu k" x="50" y="86">ΔT</text>`,
  ray: `<path class="cz dolu" d="M38 8H62V92H38Z"/><path class="cz ince" d="M44 8V92M56 8V92"/><circle class="cz koyu" cx="50" cy="28" r="7"/>
    <path class="kus" d="M62 52 Q74 63 62 74"/><path class="kus" d="M56 52 Q66 63 56 74"/>`,
  uyari_etiketi: `<rect x="16" y="26" width="68" height="48" rx="3" fill="#ffc107" stroke="#2b2f34" stroke-width="2.2"/><rect x="19.5" y="29.5" width="61" height="41" fill="none" stroke="#22272b" stroke-width="5" stroke-dasharray="5 5"/>
    <rect x="24" y="34" width="52" height="32" fill="#fff" stroke="#2b2f34" stroke-width="1.3"/>
    <text x="50" y="49" text-anchor="middle" font-size="12" font-weight="800" fill="#22272b" font-family="Segoe UI, Arial">P.K.</text><text x="50" y="61" text-anchor="middle" font-size="9.5" font-weight="700" fill="#22272b" font-family="Segoe UI, Arial">2027</text>
    <path class="kus" d="M20 80 L80 20"/>`,
  // Taslakta çizimi olmayanlar (aynı üslupta)
  panel: `<rect class="cz dolu" x="14" y="20" width="72" height="28" rx="2"/><rect class="cz dolu" x="14" y="52" width="72" height="28" rx="2"/>
    <path class="cz ince" d="M14 30H86M14 39H86M14 62H86M14 71H86"/><path class="kus" d="M54 56 Q61 66 54 76"/><path class="kus" d="M61 54 Q71 66 61 78"/>`,
  pencere: `<rect class="cz dolu" x="12" y="28" width="76" height="44" rx="2"/><rect class="cz koyu" x="22" y="35" width="56" height="30" rx="4"/><rect class="cz" x="26" y="39" width="48" height="22" rx="2" fill="#e6f1f7"/>
    <path class="cz ince" d="M32 55L42 43M38 57L50 43"/><path class="kus" d="M58 50L63 44L61 40M58 50L66 53L70 57M58 50L55 57M58 50L51 47L46 50"/>`,
  mentese: `<rect class="cz dolu" x="12" y="28" width="34" height="44" rx="2"/><rect class="cz dolu" x="54" y="28" width="34" height="44" rx="2"/><rect class="cz koyu" x="44" y="24" width="12" height="52" rx="4"/>
    <circle class="cz" cx="22" cy="38" r="3.5" fill="#fff"/><circle class="cz" cx="22" cy="62" r="3.5" fill="#fff"/><circle class="cz" cx="78" cy="38" r="3.5" fill="#fff"/>
    <circle class="kus" cx="78" cy="62" r="5" stroke-dasharray="2.5 2"/><path class="cz ince" d="M8 50h4M88 50h4"/>`,
  makara: `<path class="cz dolu" d="M18 16H36V84H18Z"/><path class="cz ince" d="M24 16V84"/><circle class="cz koyu" cx="28" cy="50" r="16"/><circle class="cz dolu" cx="28" cy="50" r="6"/>
    <rect class="cz dolu" x="36" y="46" width="38" height="8"/><rect class="cz koyu" x="72" y="34" width="14" height="32" rx="2"/><path class="kus" d="M13.5 37.8 A19 19 0 0 0 13.5 62.2" stroke-dasharray="3 2.5"/><path class="kus" d="M44 34l6 6M50 34l-6 6"/>`,
  halat: `<circle class="cz koyu" cx="46" cy="24" r="15"/><circle class="cz dolu" cx="46" cy="24" r="5"/><path class="cz ince" d="M33 18h26M33 30h26"/>
    <path class="cz" d="M61 24V80"/><rect class="cz koyu" x="53" y="80" width="16" height="10" rx="2"/><path class="kus" d="M61 48L68 44M61 52L69 54M61 56L55 61M61 50L56 45"/>`,
  fren: `<rect class="cz dolu" x="6" y="45" width="88" height="10"/><rect class="cz koyu" x="34" y="20" width="32" height="60" rx="4"/><circle class="cz dolu" cx="50" cy="50" r="12"/><circle class="cz" cx="50" cy="50" r="4" fill="#fff"/>
    <path class="cz" d="M40 32 Q50 26 60 32" stroke-width="4"/><path class="kus" d="M50 14V27"/><path class="kus dolu" d="M45.5 21 L54.5 21 L50 28Z"/><path class="kus" d="M70 26l10 -8M72 34l12 -2" stroke-dasharray="3 2"/>`,
  motor: `<rect class="cz koyu" x="32" y="12" width="36" height="26" rx="3"/><rect class="cz dolu" x="37" y="38" width="26" height="42" rx="3"/><path class="cz ince" d="M37 48H63M37 56H63M37 64H63M37 72H63"/>
    <rect class="cz koyu" x="40" y="80" width="20" height="7" rx="2"/><path class="cz" d="M14 25H32"/><path class="kus" d="M72 44q5 5 0 10q-5 5 0 10"/><path class="kus" d="M81 44q5 5 0 10q-5 5 0 10"/>`,
  kumanda: `<rect class="cz dolu" x="30" y="10" width="40" height="80" rx="5"/><circle class="cz" cx="50" cy="30" r="7" fill="#fff"/><circle class="cz koyu" cx="50" cy="50" r="7"/><circle class="cz" cx="50" cy="70" r="7" fill="#fff"/>
    <path class="cz ince" d="M47 32L50 27L53 32M47 68L50 73L53 68"/><path class="kus" d="M74 44L86 56M86 44L74 56"/>`,
  fitil: `<rect class="cz koyu" x="18" y="16" width="14" height="68"/><rect class="cz" x="32" y="16" width="12" height="68" fill="#3a3d42"/><rect class="cz dolu" x="52" y="16" width="30" height="68" rx="2"/>
    <path class="cz ince" d="M58 30H82M58 70H82"/><path class="kus" d="M32 42L44 47L34 52L44 57"/><path class="kus" d="M46 40v24" stroke-dasharray="3 2.5"/>`
}

// ---- Malzemeler: gri-beyaz panel, galvaniz ray, siyah yay ve lastikler, açık beton duvar ----
const malzemeler = mat => ({
  duvar: mat('#e3e1db', 0, 0.92), panel: mat('#eceef0', 0.35, 0.42), oluk: mat('#c3c8ce', 0.3, 0.5), cam: mat('#4f6475', 0.3, 0.12), cerceve: mat('#3a3d42', 0.3, 0.5),
  celik: mat('#8a9097', 0.75, 0.35), koyu: mat('#2a2d31', 0.4, 0.5), yay: mat('#1f2226', 0.5, 0.45), lastik: mat('#18191b', 0, 0.85),
  kutu: mat('#d7dbe0', 0.2, 0.45), sari: mat('#f5b301', 0.15, 0.38), beyaz: mat('#f2f3f5', 0.1, 0.4), mantar: mat('#c62828', 0.1, 0.3),
  motor: mat('#3b4a5a', 0.4, 0.45), redukt: mat('#5f6b77', 0.5, 0.4), mercek: mat('#b71c1c', 0.1, 0.2, { emissive: '#7f0000', emissiveIntensity: 0.5 })
})

const MY = 3.02, MZ = 0.14 // yay mili yüksekliği ve duvardan uzaklığı
// Burulma yayı sarmalı (mil boyunca)
class Sarmal extends THREE.Curve {
  constructor(x0, x1, r, n) { super(); Object.assign(this, { x0, x1, r, n }) }
  getPoint(t, o = new THREE.Vector3()) { const a = t * this.n * Math.PI * 2; return o.set(this.x0 + (this.x1 - this.x0) * t, MY + Math.cos(a) * this.r, MZ + Math.sin(a) * this.r) }
}

function modelKur(model, ekle, M) {
  // Duvar: açıklık 2,4 × 2,5 m; sağ yanda motor ve kumanda için geniş duvar
  ekle(null, mesh(new THREE.BoxGeometry(0.4, 3.35, 0.25), M.duvar, [-1.4, 1.675, -0.125]), mesh(new THREE.BoxGeometry(0.65, 3.35, 0.25), M.duvar, [1.525, 1.675, -0.125]),
    mesh(new THREE.BoxGeometry(2.4, 0.85, 0.25), M.duvar, [0, 2.925, -0.125]))
  // Fitil: kasa çevresinde yan ve üst lastik contalar
  ekle('fitil', mesh(new THREE.BoxGeometry(0.03, 2.5, 0.03), M.lastik, [-1.215, 1.25, 0.015]), mesh(new THREE.BoxGeometry(0.03, 2.5, 0.03), M.lastik, [1.215, 1.25, 0.015]),
    mesh(new THREE.BoxGeometry(2.46, 0.03, 0.03), M.lastik, [0, 2.5, 0.015]))

  // Paneller: kapı yarı açık; alt kenar 1,2 m'de, iki panel dikey, biri ray kavsinde, biri yatay rayda
  const PZ = 0.05 // dikey panellerin merkez z'si
  function panel([y, z], aci = 0) {
    const g = new THREE.Group()
    g.add(mesh(yb(2.44, 0.594, 0.045, 0.012), M.panel))
    for (const dy of [-0.15, 0.15]) g.add(mesh(new THREE.BoxGeometry(2.4, 0.01, 0.006), M.oluk, [0, dy, 0.0235]))
    g.position.set(0, y, z); g.rotation.x = aci
    return g
  }
  const egik = Math.atan2(0.45, 0.4) // kavisteki panel: (2,4 ; 0,05) → (2,80 ; 0,50)
  ekle('panel', panel([1.5, PZ]), panel([2.1, PZ]), panel([2.6, 0.275], egik), panel([2.8, 0.8], Math.PI / 2))
  // Pencere sırası (alttan 2. panel)
  for (const x of [-0.96, -0.48, 0, 0.48, 0.96]) {
    ekle(null, mesh(yb(0.36, 0.2, 0.01, 0.004), M.cerceve, [x, 2.1, PZ + 0.024]))
    ekle('pencere', mesh(yb(0.32, 0.16, 0.012, 0.004), M.cam, [x, 2.1, PZ + 0.026]))
  }
  // Menteşeler (panel birleşimlerinde)
  for (const y of [1.8, 2.4]) for (const x of [-0.8, 0, 0.8]) ekle('mentese', mesh(new THREE.BoxGeometry(0.08, 0.06, 0.012), M.koyu, [x, y, PZ + 0.026]))
  // Alt emniyet kenarı (lastik profil, alt panelin altında)
  ekle('emniyet_kenari', mesh(yb(2.42, 0.045, 0.06, 0.015), M.lastik, [0, 1.18, PZ]))
  // Periyodik kontrol / uyarı etiketi (sarı-siyah, alt panelde)
  const etiketDoku = tuvalDoku(300, 200, (c, w, h) => {
    c.fillStyle = '#ffc107'; c.fillRect(0, 0, w, h)
    c.fillStyle = '#22272b'; for (let x = -h; x < w; x += 36) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 18, h); c.lineTo(x + 18 + h, 0); c.lineTo(x + h, 0); c.fill() }
    c.fillStyle = '#ffffff'; c.fillRect(24, 24, w - 48, h - 48)
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 54px Segoe UI, Arial'; c.fillText('P.K.', w / 2, 96); c.font = '700 40px Segoe UI, Arial'; c.fillText('2027', w / 2, 146)
  })
  ekle('uyari_etiketi', mesh(new THREE.PlaneGeometry(0.3, 0.2), new THREE.MeshStandardMaterial({ map: etiketDoku, roughness: 0.6 }), [-0.6, 1.5, PZ + 0.0235]))

  // Raylar: dikey → kavis → yatay, duvar bağlantı köşebentleri
  function ray(x) {
    const yol = new THREE.CurvePath()
    yol.add(new THREE.LineCurve3(V(x, 0.02, 0.08), V(x, 2.45, 0.08)))
    yol.add(new THREE.QuadraticBezierCurve3(V(x, 2.45, 0.08), V(x, 2.83, 0.08), V(x, 2.83, 0.46)))
    yol.add(new THREE.LineCurve3(V(x, 2.83, 0.46), V(x, 2.83, 1.5)))
    return new THREE.Mesh(new THREE.TubeGeometry(yol, 60, 0.028, 6), M.celik)
  }
  ekle('ray', ray(-1.272), ray(1.272))
  for (const s of [-1, 1]) for (const y of [0.5, 1.4, 2.2]) ekle(null, mesh(new THREE.BoxGeometry(0.06, 0.08, 0.1), M.celik, [s * 1.31, y, 0.05]))
  // Makaralar: her panel birleşiminde rayın içinde teker + panele bağlanan mil
  const MAKARA = [[1.2, 0.08, 1.2, PZ], [1.8, 0.08, 1.8, PZ], [2.4, 0.08, 2.4, PZ], [2.83, 0.5, 2.8, 0.5], [2.83, 1.1, 2.8, 1.1]] // [ray y, ray z, panel y, panel z]
  for (const s of [-1, 1]) for (const [ry, rz, py, pz] of MAKARA)
    ekle('makara', mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.02, 14), M.koyu, [s * 1.272, ry, rz], [0, 0, Math.PI / 2]), cubuk([s * 1.2, py, pz], [s * 1.272, ry, rz], 0.006, M.celik))

  // Yay mili: burulma yayları, orta yatak, uç yatakları, halat tamburları
  ekle(null, cubuk([-1.36, MY, MZ], [1.5, MY, MZ], 0.0127, M.celik))
  for (const x of [-1.33, 0, 1.33]) ekle(null, mesh(new THREE.BoxGeometry(x ? 0.012 : 0.1, 0.16, 0.2), M.celik, [x, MY, 0.1]))
  for (const [x0, x1] of [[0.07, 0.82], [-0.82, -0.07]])
    ekle('yay', new THREE.Mesh(new THREE.TubeGeometry(new Sarmal(x0, x1, 0.055, 34), 34 * 12, 0.011, 5), M.yay),
      mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.04, 16), M.koyu, [x0, MY, MZ], [0, 0, Math.PI / 2]), mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.04, 16), M.koyu, [x1, MY, MZ], [0, 0, Math.PI / 2]))
  // Fren (yay kırılma emniyeti / paraşüt) tertibatı: milin iki ucunda, tambur ile uç yatağı arasında kutu
  for (const s of [-1, 1]) ekle('fren', mesh(yb(0.05, 0.12, 0.12, 0.01), M.koyu, [s * 1.297, MY, MZ]), mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.056, 14), M.celik, [s * 1.297, MY, MZ], [0, 0, Math.PI / 2]))
  // Halat: tamburdan alt panelin köşe bağlantısına
  for (const s of [-1, 1]) ekle('halat', mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 18), M.celik, [s * 1.235, MY, MZ], [0, 0, Math.PI / 2]),
    cubuk([s * 1.235, MY, 0.07], [s * 1.235, 1.24, 0.07], 0.004, M.koyu), mesh(new THREE.BoxGeometry(0.05, 0.08, 0.03), M.celik, [s * 1.2, 1.26, 0.085]))

  // Motor (yan mil tahrikli): redüktör milin ucunda, motor gövdesi altta
  ekle(null, mesh(new THREE.BoxGeometry(0.2, 0.32, 0.01), M.celik, [1.57, 2.92, 0.005]))
  ekle('motor', mesh(yb(0.14, 0.22, 0.18, 0.02), M.redukt, [1.57, 3.0, MZ]), cubuk([1.57, 2.89, 0.16], [1.57, 2.56, 0.16], 0.065, M.motor),
    mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.03, 16), M.koyu, [1.57, 2.54, 0.16]))
  ekle(null, cubuk([1.68, 1.56, 0.02], [1.68, 2.9, 0.02], 0.01, M.oluk)) // kablo kanalı

  // Kumanda kutusu (aç / dur / kapa) + acil durdurma butonu
  ekle('kumanda', mesh(yb(0.18, 0.3, 0.08, 0.015), M.kutu, [1.55, 1.38, 0.04]),
    ...[[1.38, M.beyaz], [1.33, M.koyu], [1.28, M.beyaz]].map(([y, m]) => mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.015, 14), m, [1.55, y, 0.085], [Math.PI / 2, 0, 0])))
  ekle('acil_stop', mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.008, 20), M.sari, [1.55, 1.47, 0.084], [Math.PI / 2, 0, 0]),
    mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.028, 20), M.mantar, [1.55, 1.47, 0.1], [Math.PI / 2, 0, 0]))

  // Fotosel çifti: iki yanda alçakta, duvardan çıkan ayak üstünde, mercekler karşılıklı
  for (const s of [-1, 1]) ekle('fotosel', mesh(new THREE.BoxGeometry(0.03, 0.04, 0.2), M.celik, [s * 1.4, 0.35, 0.1]), mesh(yb(0.06, 0.11, 0.05, 0.01), M.koyu, [s * 1.4, 0.35, 0.22]),
    mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.01, 14), M.mercek, [s * 1.368, 0.37, 0.22], [0, 0, Math.PI / 2]))
}

export default {
  ADLAR: MODEL_PARCALARI['endustriyel-kapi'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 3.5, platform: { olcek: 0.95, z: true },
  // Bütün parçalar duvarın iç yüzünde: kamera duvarın dış yanına (z < 0) geçince hepsi arkada kalır
  arkada: (s, cam) => cam.position.z < -0.02
}
