// Manifoldlu tüp demeti (12 × 50 L azot tüpü çerçevede; duvardaki basınç düşürücü panele hortumla bağlı) 3B bulgu görünümü (sahne: sahne.js).
// Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\manifoldlu-tup-demeti-bulgu-3b.html.
// Model: çerçeve x ±FX, z ±FZ, üst kiriş FT; önü +z, y yukarı; arkada kısa duvar ve basınç düşürücü panel, solda ızgara çit, altta beton zemin; ölçüler metre.
// Taslaktan farkı: model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): ön üst kuşak da gergin ve dört cıvatası takılı,
// sol ön kaldırma halkası dik, çıkış manometresinin camı sağlam.
// Taslaktaki tür ayarları korunur: ilk açı önden-sağdan 32°, beton zemin kadraja dahil (modelin parçası: her açıda sığar), arka kuralı noktanın yüzüne göre, seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const FX = 0.54, FZ = 0.41, FT = 1.95, TB = 0.145, R = 0.115 // çerçeve yarı genişlik / derinlik, üst kiriş; tüp tabanı, tüp yarıçapı
const TXS = [-0.39, -0.13, 0.13, 0.39], TZS = [-0.26, 0, 0.26] // tüp sütunları (x) × sıraları (z)
const MY = 1.86, MZ = 0.07, MX = 0.47 // manifold yüksekliği, tüp eksenine göre öne kayıklık, toplayıcı boru x
const AX = 0.63 // ana çıkış vanası x
const DZ = -0.62 // arka duvarın ön yüzü
const PX = 1.0, PY = 1.3 // basınç düşürücü panel merkezi (duvarda)
const KX = TXS[3] + R + 0.012, KZ = TZS[2] + R + 0.012 // kuşak lamaları
const CX = -1.0 // ızgara çit
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). Taslaktakiler korunur; kuşak gergin, halka dik çizildiği için yeni yerinde.
const NOKTA = {
  hortum: [0.925, 1.2, 0.13], tup: [-0.13, 1.5, TZS[2] + R], manifold: [-0.13, MY, TZS[2] + MZ + 0.012], kusak: [0.3, 1.2, KZ + 0.003],
  manometre: [PX + 0.1, PY + 0.12, DZ + 0.066], kaldirma_halkasi: [-FX + 0.02, FT + 0.137, FZ - 0.02],
  cerceve: [-0.465, 0.06, FZ + 0.026], tup_vanasi: [TXS[2] + 0.016, 1.74, TZS[2] + 0.023], ana_vana: [AX + 0.02, MY, MZ + 0.027],
  emniyet_ventili: [MX, MY + 0.055, TZS[0] + MZ + 0.02], basinc_paneli: [PX + 0.035, PY - 0.07, DZ + 0.076], topraklama: [0.879, 0.1, 0.514],
  uyari_levhasi: [-0.7, 1.45, DZ + 0.012], isim_plakasi: [0.05, 0.06, FZ + 0.027], pk_etiketi: [0.465, 0.06, FZ + 0.028]
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada (arkadan bakınca duvar da örter)
const YON = { hortum: [0.5, 0, 1], manifold: [0, 0.6, 1], kaldirma_halkasi: [-0.4, 0.6, 1], ana_vana: [0.6, 0, 0.8], topraklama: [0.7, 0, 0.7] }

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const hortumCiz = d => `<path d="${d}" fill="none" stroke="#2b2f34" stroke-width="10" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#7b8189" stroke-width="5.4" stroke-linecap="round"/>`
const CIZIM = {
  cerceve: `<rect class="cz dolu" x="12" y="76" width="76" height="16"/><rect class="cz koyu" x="20" y="81" width="16" height="7"/><rect class="cz koyu" x="64" y="81" width="16" height="7"/>
    ${[25, 39, 53, 67].map(x => `<rect class="cz ince" x="${x}" y="20" width="10" height="56" rx="4" fill="#fff"/>`).join('')}
    <path class="cz" d="M15 76V10M85 76V10M12 10H88M15 46H85"/><circle class="kus dolu" cx="46" cy="86" r="2.3"/><circle class="kus dolu" cx="52" cy="83" r="1.7"/><circle class="kus dolu" cx="85" cy="70" r="2"/>`,
  tup: `<rect class="cz koyu" x="44" y="4" width="12" height="8" rx="1"/><path d="M36 30V24Q36 14 50 13Q64 14 64 24V30Z" fill="#2b2f34" stroke="#2b2f34" stroke-width="2.2" stroke-linejoin="round"/>
    <path class="cz koyu" d="M36 30H64V90Q64 94 60 94H40Q36 94 36 90Z"/><rect class="kus" x="38" y="16" width="24" height="10" rx="1.5" fill="#fff"/><text class="olcu k" x="50" y="24.2" style="font-size:8px">2015</text>`,
  tup_vanasi: `<rect class="cz dolu" x="10" y="84" width="80" height="10"/><rect class="cz koyu" x="40" y="68" width="20" height="16"/><rect class="cz dolu" x="34" y="48" width="32" height="20" rx="3"/>
    <rect class="cz dolu" x="66" y="52" width="18" height="10"/><path class="cz" d="M50 48V34"/><ellipse class="cz koyu" cx="50" cy="30" rx="20" ry="5"/>${damla(78, 72)}${damla(86, 80)}`,
  manifold: `<rect class="cz dolu" x="6" y="24" width="88" height="9"/><rect class="cz koyu" x="34" y="21" width="12" height="15" rx="2"/>
    ${[18, 40, 62, 84].map(x => `<path class="cz" d="M${x} 33Q${x - 7} 46 ${x} 58"/><rect class="cz koyu" x="${x - 6}" y="58" width="12" height="9"/><path class="cz dolu" d="M${x - 8} 96V76Q${x - 8} 68 ${x} 67Q${x + 8} 68 ${x + 8} 76V96"/>`).join('')}
    <circle class="kus" cx="37" cy="13" r="3.2"/><circle class="kus" cx="45" cy="9" r="2.3"/><circle class="kus" cx="42" cy="16" r="1.6"/>`,
  ana_vana: `<rect class="cz dolu" x="6" y="54" width="88" height="11"/><rect class="cz dolu" x="36" y="46" width="28" height="26" rx="4" fill="#e9d9a8"/><path class="cz" d="M50 46V38"/>
    <rect class="cz" x="46" y="30" width="44" height="8" rx="3" fill="#f6d65a"/>${damla(30, 78)}${damla(70, 80)}`,
  basinc_paneli: `<rect class="cz dolu" x="16" y="6" width="68" height="84" rx="2"/><circle class="cz" cx="34" cy="30" r="10" fill="#fff"/><circle class="cz" cx="66" cy="30" r="10" fill="#fff"/>
    <path class="cz ince" d="M34 30l-4 4M66 30l3 4"/><circle class="cz koyu" cx="50" cy="54" r="12"/><path class="cz" d="M50 66V96M62 54H74V8"/><path class="cz ince" d="M40 46L36 40M60 46L64 40"/>${damla(56, 82)}${damla(44, 88)}`,
  manometre: `<rect class="cz koyu" x="44" y="86" width="12" height="10"/><circle class="cz dolu" cx="50" cy="48" r="38"/><circle class="cz" cx="50" cy="48" r="31" fill="#fff"/>
    <path class="cz ince" d="M28 70L32 66M22 48H28M28 26L32 30M50 17V23M72 26L68 30M78 48H72M72 70L68 66"/><path class="cz" d="M50 48L36 60"/><circle class="cz koyu" cx="50" cy="48" r="3"/>
    <path class="kus" d="M58 18L54 36L66 44L60 72M54 36L38 30M66 44L80 50"/>`,
  hortum: `${hortumCiz('M22 88Q22 52 48 42Q76 32 78 10')}<rect class="cz koyu" x="15" y="86" width="14" height="9" rx="2"/><rect class="cz koyu" x="71" y="5" width="14" height="9" rx="2"/>
    <path class="kus" d="M30 52 L36 58 L31 62 L38 68"/><path class="kus" d="M58 34 L63 42 L59 45 L65 50"/>`,
  kaldirma_halkasi: `<rect class="cz koyu" x="38" y="66" width="24" height="30"/><rect class="cz dolu" x="26" y="60" width="48" height="7"/>
    <path class="cz dolu" d="M42 60V48Q42 42 50 42Q58 42 58 48V60Z"/><path class="cz" d="M44 44Q30 36 34 20Q40 8 54 10Q68 14 64 32Q62 40 56 44" stroke-width="4"/>
    <path class="kus" d="M41 61L45 55L42 51L46 46"/><path class="kus" d="M30 18Q28 10 36 6" stroke-dasharray="3 2.5"/>`,
  kusak: `${[14, 36, 58].map(x => `<rect class="cz dolu" x="${x}" y="8" width="20" height="86" rx="6"/>`).join('')}<rect class="cz koyu" x="82" y="8" width="8" height="86"/>
    <path class="cz koyu" d="M10 42L72 46V54L10 50Z"/><rect class="cz" x="76" y="42" width="6" height="12" fill="#cfd3d8"/>
    <circle class="kus" cx="79" cy="48" r="7" stroke-dasharray="3 2.5"/><path class="kus" d="M60 62L68 58M60 68L70 64"/>`,
  emniyet_ventili: `<rect class="cz dolu" x="6" y="78" width="88" height="10"/><rect class="cz dolu" x="40" y="40" width="20" height="38" rx="3" fill="#e9d9a8"/>
    <path class="cz koyu" d="M42 40L46 26H54L58 40Z"/><rect class="cz dolu" x="60" y="52" width="22" height="9" fill="#e9d9a8"/><path class="cz ince" d="M54 24Q64 18 70 26"/>
    <circle class="kus" cx="66" cy="24" r="7" stroke-dasharray="3 2.5"/>`,
  topraklama: `<path class="cz ince" d="M6 70H94"/><rect class="cz" x="62" y="40" width="8" height="50" fill="#d9a06b"/><rect class="cz koyu" x="58" y="46" width="16" height="9"/>
    <path d="M10 14Q14 50 34 60Q40 63 46 66" fill="none" stroke="#2e8b3a" stroke-width="4.5" stroke-linecap="round"/><path d="M10 14Q14 50 34 60Q40 63 46 66" fill="none" stroke="#f2c200" stroke-width="4.5" stroke-dasharray="5 5"/>
    <circle class="kus" cx="53" cy="58" r="10" stroke-dasharray="3 2.5"/>`,
  uyari_levhasi: `<rect class="cz" x="10" y="22" width="80" height="56" rx="3" fill="#fff"/><rect x="11" y="23" width="78" height="12" fill="#f6d65a"/><text class="olcu" x="58" y="56" style="font-size:13px">AZOT</text>
    <path d="M24 42L34 52L24 62L14 52Z" fill="#fff" stroke="#2b2f34" stroke-width="2"/><path class="cz ince" d="M44 66H74M48 72H70"/><path class="kus" d="M20 76 L36 40 M36 78 L54 38 M54 78 L72 38 M70 76 L82 50" stroke-dasharray="3 2.5"/>`,
  isim_plakasi: `<rect class="cz dolu" x="8" y="26" width="84" height="48" rx="3"/><circle class="cz ince" cx="14" cy="32" r="2"/><circle class="cz ince" cx="86" cy="32" r="2"/><circle class="cz ince" cx="14" cy="68" r="2"/><circle class="cz ince" cx="86" cy="68" r="2"/>
    <path class="cz" d="M20 38H64"/><path class="cz ince" d="M20 48H80M20 56H74M20 64H60"/><rect class="kus" x="44" y="44" width="40" height="24" rx="2" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// Tekrarlanan doku (şerit, ızgara, kablo)
const tekrar = (d, x, y) => { d.wrapS = d.wrapT = THREE.RepeatWrapping; d.repeat.set(x, y); d.needsUpdate = true; return d }

// ---- Malzemeler (galvaniz çerçeve, koyu gri tüp + siyah omuz (azot), pirinç vana, siyah hortum, beton zemin) ----
const malzemeler = mat => ({
  cerceve: mat('#a9b0b7', 0.7, 0.42), bosluk: mat('#25292d', 0, 0.9), tup: mat('#4c5258', 0.35, 0.45), omuz: mat('#1c1e21', 0.3, 0.5),
  pirinc: mat('#c99a35', 1, 0.28), siyah: mat('#1c1e21', 0.1, 0.6), kaucuk: mat('#26292d', 0, 0.85), boru: mat('#b7bdc3', 0.9, 0.3),
  sariKol: mat('#f5b800', 0.1, 0.5), kusak: mat('#6f767d', 0.6, 0.45), panel: mat('#d5d9dd', 0.4, 0.5), regulator: mat('#8a96a2', 0.5, 0.4),
  cinko: mat('#b9bfc6', 0.9, 0.3), bakir: mat('#c47a3e', 0.9, 0.3), duvar: mat('#e6e2da', 0, 0.92), zemin: mat('#d6d4cd', 0, 0.95),
  levhaArka: mat('#9aa0a7', 0.5, 0.5), krom: mat('#dfe3e8', 1, 0.15), cit: mat('#8f979e', 0.7, 0.4),
  kablo: mat('#ffffff', 0, 0.6, { map: tekrar(tuvalDoku(32, 4, c => { c.fillStyle = '#2e8b3a'; c.fillRect(0, 0, 16, 4); c.fillStyle = '#f2c200'; c.fillRect(16, 0, 16, 4) }), 30, 1) })
})
const dokuMat = (map, ek = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.5, ...ek })
const egri = (...p) => new THREE.CatmullRomCurve3(p.map(a => V(...a)))
const grup = ([x, y, z], don, ...nesneler) => { const g = new THREE.Group(); g.position.set(x, y, z); if (don) g.rotation.set(...don); g.add(...nesneler); return g }
// Köşeli hat: noktalar arası çubuk + köşelerde küre dirsek
function hat(noktalar, r, m) {
  const g = new THREE.Group()
  for (let k = 1; k < noktalar.length; k++) g.add(cubuk(noktalar[k - 1], noktalar[k], r, m))
  for (let k = 1; k < noktalar.length - 1; k++) g.add(mesh(new THREE.SphereGeometry(r * 1.25, 10, 8), m, noktalar[k]))
  return g
}

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; anahtarlı parçalara siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }

  // ---- Beton zemin (duvar dibinden demetin önüne) ve kısa arka duvar ----
  ekle(null, mesh(yb(2.6, 0.06, 1.6, 0.02), M.zemin, [0.15, -0.03, 0.17]), mesh(yb(2.6, 2.3, 0.15, 0.01), M.duvar, [0.15, 1.15, DZ - 0.075]))

  // ---- Alan çizgisi (sarı-siyah, demetin çevresinde zeminde) + sol yanda ızgara çit ----
  const seritDoku = tuvalDoku(64, 16, c => { c.fillStyle = '#f2c200'; c.fillRect(0, 0, 64, 16); c.fillStyle = '#1f2328'; for (let x = -16; x < 64; x += 16) { c.beginPath(); c.moveTo(x, 16); c.lineTo(x + 8, 16); c.lineTo(x + 16, 0); c.lineTo(x + 8, 0); c.fill() } })
  const serit = (w, uzun, x, z, dik) => mesh(new THREE.PlaneGeometry(uzun, w), dokuMat(tekrar(seritDoku.clone(), uzun / 0.24, 1), { roughness: 0.8 }), [x, 0.002, z], [-Math.PI / 2, 0, dik ? Math.PI / 2 : 0])
  ekle(null, serit(0.06, 1.62, 0, 0.68), ...[-1, 1].map(s => serit(0.06, 1.3, s * 0.78, 0.03, true)))
  const izgaraDoku = tekrar(tuvalDoku(64, 64, c => { c.strokeStyle = '#ffffff'; c.lineWidth = 6; c.strokeRect(0, 0, 64, 64) }), 8, 9)
  const citPanel = (z1, z2) => mesh(new THREE.PlaneGeometry(z2 - z1, 1.45), new THREE.MeshStandardMaterial({ color: '#8f979e', metalness: 0.6, roughness: 0.45, map: izgaraDoku, alphaTest: 0.5, side: THREE.DoubleSide }), [CX, 0.8, (z1 + z2) / 2], [0, Math.PI / 2, 0])
  const citler = [citPanel(-0.58, 0.1), citPanel(0.1, 0.8)]
  ekle(null, ...[-0.58, 0.1, 0.8].map(z => cubuk([CX, 0, z], [CX, 1.6, z], 0.022, M.cit)), cubuk([CX, 1.53, -0.58], [CX, 1.53, 0.8], 0.014, M.cit), cubuk([CX, 0.07, -0.58], [CX, 0.07, 0.8], 0.012, M.cit), ...citler)
  citler.forEach(p => { p.castShadow = false }) // tel ızgaranın gölgesi dolu düşmesin

  // ---- Çerçeve: forklift cepli alt kızak, taban sacı, köşe dikmeleri, üst kirişler, orta kuşak çubukları ----
  const cep = s => [mesh(yb(0.2, 0.085, 0.004, 0.002), M.bosluk, [s * 0.28, 0.06, FZ + 0.027]), mesh(yb(0.2, 0.085, 0.004, 0.002), M.bosluk, [s * 0.28, 0.06, -FZ - 0.027])]
  ekle('cerceve', mesh(yb(2 * FX + 0.05, 0.12, 2 * FZ + 0.05, 0.006), M.cerceve, [0, 0.06, 0]), ...cep(-1), ...cep(1),
    mesh(yb(2 * FX + 0.04, 0.025, 2 * FZ + 0.04, 0.004), M.cerceve, [0, 0.1325, 0]),
    ...[-1, 1].flatMap(sx => [-1, 1].map(sz => mesh(yb(0.05, FT - 0.1, 0.05, 0.004), M.cerceve, [sx * FX, (FT + 0.15) / 2, sz * FZ]))),
    ...[-1, 1].map(sz => mesh(yb(2 * FX + 0.05, 0.05, 0.05, 0.004), M.cerceve, [0, FT, sz * FZ])),
    ...[-1, 1].map(sx => mesh(yb(0.05, 0.05, 2 * FZ, 0.004), M.cerceve, [sx * FX, FT, 0])),
    ...[-1, 1].map(sx => mesh(yb(0.04, 0.04, 2 * FZ, 0.004), M.cerceve, [sx * FX, 0.9, 0])), mesh(yb(2 * FX, 0.04, 0.04, 0.004), M.cerceve, [0, 0.9, -FZ]))

  // ---- Tüpler (50 L): koyu gri gövde, siyah omuz (azot) ----
  const V2 = (x, y) => new THREE.Vector2(x, y)
  const YO = 1.45, YS = 1.56, YN = 1.68
  const govdeGeo = new THREE.LatheGeometry([V2(0, TB), V2(R - 0.02, TB), V2(R - 0.004, TB + 0.006), V2(R, TB + 0.025), V2(R, YO)], 24)
  const omuzP = [V2(R, YO), V2(R, YS)]
  for (let i = 1; i <= 8; i++) { const t = i / 8 * Math.PI / 2; omuzP.push(V2(0.032 + (R - 0.032) * Math.cos(t), YS + (YN - YS) * Math.sin(t))) }
  omuzP.push(V2(0, YN))
  const omuzGeo = new THREE.LatheGeometry(omuzP, 24)
  const tupler = TZS.flatMap(z => TXS.map(x => [x, z]))
  ekle('tup', ...tupler.flatMap(([x, z]) => [mesh(govdeGeo, M.tup, [x, 0, z]), mesh(omuzGeo, M.omuz, [x, 0, z])]))
  // Tüp vanası: boyun, pirinç gövde, öne bakan çıkış, siyah el çarkı
  const carkGeo = new THREE.TorusGeometry(0.025, 0.005, 6, 16).rotateX(Math.PI / 2)
  ekle('tup_vanasi', ...tupler.flatMap(([x, z]) => [mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.04, 10), M.pirinc, [x, YN + 0.015, z]),
    mesh(yb(0.045, 0.05, 0.045, 0.005), M.pirinc, [x, 1.74, z]), cubuk([x, 1.74, z + 0.02], [x, 1.74, z + 0.05], 0.009, M.pirinc),
    mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.04, 6), M.krom, [x, 1.78, z]), mesh(carkGeo, M.siyah, [x, 1.80, z]),
    mesh(yb(0.05, 0.007, 0.008, 0.002), M.siyah, [x, 1.80, z]), mesh(yb(0.008, 0.007, 0.05, 0.002), M.siyah, [x, 1.80, z])]))

  // ---- Manifold: her sırada x boyunca toplayıcı boru, sağda z boyunca bağlantı borusu; her tüpten kıvrık bağlantı borusu (pigtail) ----
  ekle('manifold', ...TZS.map(z => cubuk([TXS[0] - 0.04, MY, z + MZ], [MX, MY, z + MZ], 0.012, M.boru)),
    ...TZS.map(z => mesh(new THREE.SphereGeometry(0.015, 10, 8), M.boru, [MX, MY, z + MZ])),
    cubuk([MX, MY, TZS[0] + MZ], [MX, MY, TZS[2] + MZ], 0.013, M.boru),
    ...TZS.map(z => mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.03, 8).rotateZ(Math.PI / 2), M.pirinc, [-0.13, MY, z + MZ])), // rakorlar
    ...tupler.map(([x, z]) => new THREE.Mesh(new THREE.TubeGeometry(egri([x, 1.74, z + 0.05], [x, 1.765, z + 0.085], [x + 0.015, 1.825, z + 0.09], [x + 0.02, MY - 0.01, z + MZ]), 10, 0.0055, 6), M.boru)))

  // ---- Ana çıkış vanası (sağ yanda, çerçeve dışında): pirinç küresel vana, sarı kol ----
  ekle('ana_vana', cubuk([MX, MY, MZ], [AX + 0.06, MY, MZ], 0.013, M.boru), mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.08, 14).rotateZ(Math.PI / 2), M.pirinc, [AX, MY, MZ]),
    mesh(new THREE.SphereGeometry(0.034, 14, 10), M.pirinc, [AX, MY, MZ]), mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.045, 8), M.krom, [AX, MY + 0.05, MZ]),
    mesh(yb(0.024, 0.012, 0.13, 0.005), M.sariKol, [AX, MY + 0.075, MZ + 0.045]))

  // ---- Emniyet (aşırı basınç) ventili: bağlantı borusunun arka ucunda, yukarı bakan pirinç gövde + kapak ----
  ekle('emniyet_ventili', cubuk([MX, MY, TZS[0] + MZ], [MX, MY + 0.03, TZS[0] + MZ], 0.01, M.pirinc), mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 12), M.pirinc, [MX, MY + 0.055, TZS[0] + MZ]),
    mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.02, 12), M.krom, [MX, MY + 0.09, TZS[0] + MZ]), cubuk([MX, MY + 0.05, TZS[0] + MZ], [MX + 0.04, MY + 0.05, TZS[0] + MZ], 0.008, M.pirinc))

  // ---- Çerçeve kuşakları: iki seviyede tüpleri saran çelik lama; dört köşede dikmeye cıvatalı ----
  const kusakSeviye = y => [mesh(yb(2 * KX, 0.04, 0.006, 0.002), M.kusak, [0, y, KZ]), mesh(yb(2 * KX, 0.04, 0.006, 0.002), M.kusak, [0, y, -KZ]),
    ...[-1, 1].map(s => mesh(yb(0.006, 0.04, 2 * KZ, 0.002), M.kusak, [s * KX, y, 0])),
    ...[-1, 1].flatMap(sx => [-1, 1].map(sz => mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.02, 6).rotateX(Math.PI / 2), M.krom, [sx * (KX - 0.01), y, sz * (KZ + 0.008)])))]
  ekle('kusak', ...kusakSeviye(0.6), ...kusakSeviye(1.2))

  // ---- Kaldırma halkaları: dört üst köşede kulak + halka (köşegen yönünde) ----
  const halka = (sx, sz) => grup([sx * (FX - 0.02), FT + 0.025, sz * (FZ - 0.02)], [0, sx * sz > 0 ? rad(-45) : rad(45), 0],
    mesh(yb(0.05, 0.04, 0.014, 0.004), M.cerceve, [0, 0.02, 0]), mesh(new THREE.TorusGeometry(0.035, 0.008, 8, 18), M.cinko, [0, 0.07, 0]))
  ekle('kaldirma_halkasi', ...[-1, 1].flatMap(sx => [-1, 1].map(sz => halka(sx, sz))))

  // ---- Basınç düşürücü panel (duvarda): sac panel, regülatör, giriş / çıkış manometresi, çıkış borusu duvara ----
  const manoDoku = (maks, oran) => tuvalDoku(128, 128, c => {
    c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 63, 0, Math.PI * 2); c.fill()
    c.strokeStyle = '#1f2328'; c.lineWidth = 3
    for (let k = 0; k <= 10; k++) { const a = rad(135 + 27 * k); c.beginPath(); c.moveTo(64 + Math.cos(a) * 48, 64 + Math.sin(a) * 48); c.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); c.stroke() }
    c.fillStyle = '#1f2328'; c.font = '700 15px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('0', 34, 100); c.fillText(maks, 94, 100); c.font = '700 13px Segoe UI, Arial'; c.fillText('bar', 64, 104)
    const a = rad(135 + 270 * oran); c.lineWidth = 4; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); c.stroke()
    c.beginPath(); c.arc(64, 64, 6, 0, Math.PI * 2); c.fill()
  })
  const PZ = DZ + 0.008
  ekle('basinc_paneli', mesh(yb(0.42, 0.5, 0.016, 0.004), M.panel, [PX, PY, PZ]),
    ...[[-0.18, 0.22], [0.18, 0.22], [-0.18, -0.22], [0.18, -0.22]].map(([dx, dy]) => mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.01, 8).rotateX(Math.PI / 2), M.krom, [PX + dx, PY + dy, PZ + 0.01])),
    mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 20).rotateX(Math.PI / 2), M.regulator, [PX, PY - 0.05, DZ + 0.05]),
    mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.04, 12).rotateX(Math.PI / 2), M.siyah, [PX, PY - 0.05, DZ + 0.095]),
    cubuk([PX, PY - 0.24, DZ + 0.05], [PX, PY - 0.1, DZ + 0.05], 0.011, M.boru), mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 6), M.pirinc, [PX, PY - 0.245, DZ + 0.05]),
    ...[-1, 1].map(s => cubuk([PX + s * 0.04, PY - 0.03, DZ + 0.05], [PX + s * 0.1, PY + 0.08, DZ + 0.05], 0.007, M.boru)),
    hat([[PX + 0.05, PY - 0.05, DZ + 0.05], [PX + 0.17, PY - 0.05, DZ + 0.05], [PX + 0.17, PY + 0.45, DZ + 0.05], [PX + 0.17, PY + 0.45, DZ]], 0.011, M.boru))
  const mano = (s, doku) => [mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 22).rotateX(Math.PI / 2), M.krom, [PX + s * 0.1, PY + 0.12, DZ + 0.05]),
    mesh(new THREE.CircleGeometry(0.039, 22), dokuMat(doku, { roughness: 0.35 }), [PX + s * 0.1, PY + 0.12, DZ + 0.0655])]
  ekle('manometre', ...mano(-1, manoDoku('315', 0.55)), ...mano(1, manoDoku('16', 0.3)))

  // ---- Yüksek basınç bağlantı hortumu: ana vanadan aşağı sarkıp duvardaki panelin girişine ----
  const HE = egri([AX + 0.06, MY, MZ], [0.8, 1.72, 0.12], [0.92, 1.2, 0.12], [1.0, 0.86, -0.18], [PX, 0.92, DZ + 0.05 + 0.04], [PX, PY - 0.26, DZ + 0.05])
  ekle('hortum', new THREE.Mesh(new THREE.TubeGeometry(HE, 40, 0.011, 8), M.kaucuk),
    mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.035, 6).rotateZ(Math.PI / 2), M.pirinc, [AX + 0.07, MY, MZ]))

  // ---- Topraklama: kızak sağ yanında klemens, yeşil-sarı kablo, bakır kazık + kelepçe ----
  ekle('topraklama', mesh(yb(0.012, 0.05, 0.04, 0.003), M.cinko, [FX + 0.031, 0.06, 0.25]), mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.02, 6).rotateZ(Math.PI / 2), M.krom, [FX + 0.041, 0.06, 0.25]),
    new THREE.Mesh(new THREE.TubeGeometry(egri([FX + 0.045, 0.06, 0.25], [0.66, 0.02, 0.32], [0.76, 0.012, 0.42], [0.86, 0.09, 0.5]), 20, 0.008, 6), M.kablo),
    mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 10), M.bakir, [0.86, 0.07, 0.5]), mesh(yb(0.04, 0.03, 0.03, 0.005), M.cinko, [0.86, 0.1, 0.5]))

  // ---- Uyarı levhası (duvarda, demetin solunda): AZOT – BOĞUCU GAZ ----
  const levhaDoku = tuvalDoku(512, 340, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10)
    c.fillStyle = '#f2c200'; c.fillRect(10, 10, w - 20, 78); c.fillStyle = '#1f2328'; c.font = '800 58px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DİKKAT', w / 2, 50)
    c.save(); c.translate(105, 190); c.rotate(Math.PI / 4); c.fillStyle = '#fff'; c.fillRect(-58, -58, 116, 116); c.strokeStyle = '#d32f2f'; c.lineWidth = 11; c.strokeRect(-58, -58, 116, 116); c.restore()
    c.save(); c.translate(105, 190); c.rotate(-Math.PI / 6); c.fillStyle = '#1f2328'; c.fillRect(-42, -12, 76, 24); c.fillRect(34, -6, 12, 12); c.restore()
    c.fillStyle = '#1f2328'; c.font = '900 88px Segoe UI, Arial'; c.fillText('AZOT', 345, 160)
    c.font = '800 40px Segoe UI, Arial'; c.fillText('BOĞUCU GAZ', 345, 232); c.font = '600 22px Segoe UI, Arial'; c.fillText('Ortamdaki oksijeni azaltır', 345, 286)
  })
  ekle('uyari_levhasi', mesh(yb(0.42, 0.28, 0.01, 0.004), M.levhaArka, [-0.78, 1.5, DZ + 0.005]), mesh(new THREE.PlaneGeometry(0.4, 0.265), dokuMat(levhaDoku), [-0.78, 1.5, DZ + 0.011]))

  // ---- Çerçeve isim plakası (kızağın önünde, iki forklift cebinin arasında) ----
  const plakaDoku = tuvalDoku(384, 112, (c, w, h) => {
    c.fillStyle = '#d9dde1'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6b7280'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4)
    c.fillStyle = '#1f2328'; c.textAlign = 'left'; c.font = '800 22px Segoe UI, Arial'; c.fillText('TÜP DEMETİ  TD-1', 16, 28)
    c.font = '600 17px Segoe UI, Arial'; c.fillText('12 × 50 L  ·  AZOT (N₂)', 16, 52); c.fillText('Çalışma 200 bar  ·  Test 300 bar', 16, 75); c.fillText('İmal 2016  ·  Dara 1.050 kg', 16, 98)
  })
  ekle('isim_plakasi', mesh(new THREE.PlaneGeometry(0.3, 0.088), dokuMat(plakaDoku, { metalness: 0.4, roughness: 0.45 }), [0, 0.06, FZ + 0.026]))

  // ---- Periyodik kontrol etiketi (kızağın önünde, sağ köşede) ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.04, 28), dokuMat(pkDoku(), { roughness: 0.6 }), [0.465, 0.06, FZ + 0.027]))

  ilkAci(model, 32)
}

// ---- İlk açı (taslaktaki gibi önden-sağdan) ----
// shortcut: sahne.js'te ilk kamera açısı seçeneği yok; açı sahnenin ilk onBeforeRender'ında veriliyor (kartlar görünmeden yerine kayar). Seçenek eklenirse oraya taşınmalı.
function ilkAci(model, derece) {
  const sahne = model.parent // sahne.js modeli sahneye ekleyip modelKur'u çağırır; sahnesiz kurulumda açı verilmez
  if (!sahne) return
  const merkez = new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3()) // sahne.js'in dönüş merkezi (sınır küresinin merkezi)
  sahne.onBeforeRender = (_, __, cam) => {
    delete sahne.onBeforeRender // yalnız ilk çizimde
    const k = new THREE.Spherical().setFromVector3(cam.position.clone().sub(merkez))
    k.theta = rad(derece)
    cam.position.setFromSpherical(k).add(merkez)
    cam.lookAt(merkez)
    cam.updateMatrixWorld()
  }
}

export default {
  ADLAR: MODEL_PARCALARI['manifoldlu-tup-demeti'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.8, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
