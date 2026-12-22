// İstif makinesi (yaya kumandalı, akülü) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\istif-makinesi-bulgu-3b.html.
// Model: +x çatal ucu (ön), −x kumanda kolu (kullanıcı), +z sağ yan, y yukarı; ölçüler metre.
// Taslaktaki tür ayarları korunur: kadraj dönüş eksenini saran silindire göre, ilk açı önden-sağdan 50°, seçilen parça hafif ışır (acil stop zaten kırmızı).
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, YUK_DIYAGRAMI, cubuk, mesh, pkDoku, pkEtiketi, profil, tuvalDoku, yb, yukDiyagramiDoku, yuvarlakKesit } from './yardimci'

const rad = THREE.MathUtils.degToRad
const DX = -0.115 // direğin x ekseni
const MR = 0.05, MY = 1.9, ZY = 0.72 // zincir makarası yarıçapı, mil yüksekliği, taşıyıcı bağlantısı
// Kumanda kolu kökten uca; başlık uçtan 5 cm ötede, kol doğrultusunda (yerel +x kol boyunca dışa)
const KOK = [-0.6, 1.14, 0], UC = [-1.06, 1.44, 0], ACI = Math.atan2(UC[1] - KOK[1], UC[0] - KOK[0])
const BAS = [UC[0] + Math.cos(ACI) * 0.05, UC[1] + Math.sin(ACI) * 0.05]

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  zincir: [DX + MR + 0.006, 1.3, 0.08], hidrolik: [-0.07, 1.1, 0], catal: [0.35, 0.306, 0.2], mast_koruma: [-0.2, 1.94, -0.3], acil_stop: [-0.6, 1.158, 0.25],
  yuk_diyagrami: [-0.42, 0.72, 0.382], pk_etiketi: [-0.64, 0.78, 0.382], govde: [-0.48, 0.7, -0.38], aku: [-0.5, 1.127, -0.05], direk: [DX, 1.55, 0.326],
  tahrik_tekeri: [-0.47, 0.05, 0.041], destek_kolu: [0.55, 0.16, 0.42], yuk_tekeri: [0.96, 0.015, 0.448],
  kumanda_kolu: [(KOK[0] + UC[0]) / 2 + Math.sin(ACI) * 0.024, (KOK[1] + UC[1]) / 2 - Math.cos(ACI) * 0.024, 0], // kolun üst yüzü
  karin_butonu: [BAS[0] + Math.cos(ACI) * 0.116, BAS[1] + Math.sin(ACI) * 0.116, 0] // butonun uç yüzü
}
// Kaput üstündekiler ve kumanda kolu (başlığındaki karın butonu dahil) tepeden her açıdan görünür: arkada sayılmaz (transpaletteki gibi)
const HER_ACIDAN = new Set(['aku', 'acil_stop', 'kumanda_kolu', 'karin_butonu'])

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const CIZIM = {
  govde: `<rect class="cz koyu" x="22" y="18" width="46" height="8" rx="2"/><path class="cz dolu" d="M18 32Q18 26 24 26H70L78 34V76H18Z"/><rect class="cz koyu" x="14" y="76" width="68" height="8" rx="2"/>
    <circle class="cz koyu" cx="38" cy="86" r="8"/><path class="kus" d="M50 42 L57 50 L52 54 L61 64"/>`,
  direk: `<rect class="cz dolu" x="24" y="10" width="12" height="82"/><rect class="cz dolu" x="64" y="10" width="12" height="82"/><rect class="cz koyu" x="38" y="6" width="7" height="86"/><rect class="cz koyu" x="55" y="6" width="7" height="86"/>
    <path class="cz" d="M38 8H62"/><path class="cz ince" d="M24 88H76"/><path class="kus" d="M80 36 Q90 50 80 64"/><path class="kus" d="M66 46 L72 52 L67 56"/>`,
  mast_koruma: `<rect class="cz" x="18" y="14" width="64" height="72" rx="3" fill="#eef4f8"/>${[31, 44, 57, 70].map(x => `<path class="cz ince" d="M${x} 14V86"/>`).join('')}<path class="cz ince" d="M18 38H82M18 62H82"/>
    <circle cx="76" cy="20" r="3" fill="#7b8189"/><circle cx="24" cy="80" r="3" fill="#7b8189"/><circle cx="76" cy="80" r="3" fill="#7b8189"/><circle class="kus" cx="24" cy="20" r="6" stroke-dasharray="2.5 2"/><path class="kus" d="M8 12 Q12 6 16 10"/>`,
  zincir: `<circle class="cz dolu" cx="50" cy="18" r="13"/><circle class="cz" cx="50" cy="18" r="3" fill="#fff"/>${Array.from({ length: 6 }, (_, i) => `<rect class="cz ${i % 2 ? 'koyu' : 'dolu'}" x="${i % 2 ? 34 : 35}" y="${30 + i * 10}" width="${i % 2 ? 8 : 6}" height="12" rx="3"/><rect class="cz ${i % 2 ? 'koyu' : 'dolu'}" x="${i % 2 ? 58 : 59}" y="${30 + i * 10}" width="${i % 2 ? 8 : 6}" height="12" rx="3"/>`).join('')}
    <rect class="kus" x="56" y="52" width="12" height="22" rx="4"/><circle class="kus dolu" cx="72" cy="46" r="2"/><circle class="kus dolu" cx="74" cy="80" r="2.4"/>`,
  hidrolik: `<rect class="cz kesik" x="28" y="30" width="36" height="8"/><rect class="cz koyu" x="28" y="10" width="36" height="8" rx="1"/><rect class="cz" x="42" y="18" width="8" height="24" fill="#fff"/>
    <rect class="cz dolu" x="35" y="42" width="22" height="44" rx="2"/><rect class="cz koyu" x="30" y="84" width="32" height="8" rx="1"/>
    <path class="kus" d="M76 18 V54"/><path class="kus dolu" d="M70 50 L82 50 L76 61Z"/><path class="kus dolu" d="M30 48 Q34 53 30 56 Q26 53 30 48Z"/>`,
  catal: `<path class="cz dolu" d="M14 10H26V72H82L90 76V80L82 84H14Z"/><rect class="cz koyu" x="10" y="10" width="20" height="6" rx="2"/>
    <path class="kus" d="M26 68 Q30 76 40 76" stroke-width="3.4"/><text class="olcu k" x="56" y="64">%10</text>`,
  destek_kolu: `<rect class="cz dolu" x="8" y="40" width="80" height="16" rx="2"/><path class="cz dolu" d="M88 40L94 48V56H88Z"/><circle class="cz koyu" cx="76" cy="62" r="10"/><circle class="cz" cx="76" cy="62" r="3" fill="#fff"/>
    <path class="cz ince" d="M6 72H96"/><path class="kus" d="M36 40 L40 48 L36 52 L42 56"/><path class="kus" d="M18 32 Q46 22 74 32" stroke-dasharray="3 2.5"/>`,
  yuk_tekeri: `<rect class="cz dolu" x="10" y="22" width="80" height="16" rx="2"/><circle class="cz koyu" cx="50" cy="58" r="22"/><circle class="cz" cx="50" cy="58" r="6" fill="#fff"/>
    <path class="cz ince" d="M8 81H92"/><path class="kus" d="M41 79 H59" stroke-width="3.4"/><path class="kus" d="M66 44 L72 50 L67 54 L73 60"/>`,
  tahrik_tekeri: `<circle class="cz koyu" cx="50" cy="50" r="36"/><circle class="cz dolu" cx="50" cy="50" r="18"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${50 + Math.sin(rad(a)) * 11}" cy="${50 - Math.cos(rad(a)) * 11}" r="2.2" fill="#2b2f34"/>`).join('')}
    <path class="kus" d="M20 70 A36 36 0 0 0 52 86" stroke-dasharray="3 2"/><path class="kus" d="M78 30 L84 38 L79 41"/>`,
  kumanda_kolu: `<path class="cz" d="M20 90 L58 40" stroke-width="8"/><rect class="cz koyu" x="12" y="84" width="20" height="10" rx="3"/><path class="cz" d="M54 42 Q50 16 72 12 Q92 12 90 32 Q86 48 66 46" stroke-width="5"/>
    <rect class="cz dolu" x="60" y="22" width="16" height="14" rx="3"/><path class="kus" d="M34 66 L42 70 L38 74 L46 78"/>`,
  karin_butonu: `<path class="cz" d="M22 84 V42 Q22 18 46 18 H54 Q78 18 78 42 V84" stroke-width="5"/><rect class="cz koyu" x="39" y="46" width="22" height="40" rx="4"/>
    <circle class="cz dolu" cx="50" cy="33" r="10"/><path class="kus" d="M43 26 L57 40 M57 26 L43 40"/>`,
  acil_stop: `<rect class="cz koyu" x="24" y="70" width="52" height="10" rx="2"/><rect class="cz dolu" x="42" y="58" width="16" height="12"/>
    <path class="cz koyu" d="M24 58 Q24 30 50 30 Q76 30 76 58 Z"/><path class="kus" d="M52 30 L46 39 L54 45 L47 53 L51 58"/>`,
  aku: `<rect class="cz koyu" x="14" y="30" width="72" height="42" rx="5"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${22 + i * 12}" y="40" width="8" height="22" fill="${i < 1 ? '#43c76a' : '#fff'}" stroke="#7b8189" stroke-width="1.2"/>`).join('')}
    <rect class="cz dolu" x="86" y="44" width="6" height="14"/><path class="kus" d="M34 42 L44 60 M44 42 L34 60" /><text class="olcu k" x="66" y="24">%15</text>`,
  yuk_diyagrami: YUK_DIYAGRAMI,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (sarı kaput + gri akü kapağı, koyu gri direk ve çatallar, krom piston, şeffaf mast koruması) ----
const malzemeler = mat => ({
  sari: mat('#f5b301', 0.15, 0.38), gri: mat('#3a3d42', 0.25, 0.5), griKapak: mat('#8d939a', 0.2, 0.5), koyu: mat('#2a2c30', 0.4, 0.5), celik: mat('#33363b', 0.6, 0.45),
  krom: mat('#dfe3e8', 1, 0.15), zincir: mat('#6a6e74', 0.85, 0.4), makara: mat('#4a4e54', 0.7, 0.4), lastik: mat('#18191b', 0, 0.88), poli: mat('#d9cba6', 0, 0.7),
  jant: mat('#2e3135', 0.5, 0.4), siyah: mat('#151618', 0.1, 0.65), turuncu: mat('#ff8f00', 0.1, 0.35), stop: mat('#c62828', 0.1, 0.3), halka: mat('#ffd54f', 0.1, 0.4),
  mavi: mat('#1e5fa8', 0.1, 0.4), panel: mat('#cfe3f0', 0, 0.08, { transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
})

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslak: acil stop zaten kırmızı, fark edilsin). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; hepsine siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }
  kameraKur(model)

  // C profil (direk kanalı): gövde (web) dış yanda (z), iki flanş içe (−s yönünde) bakar; x derinlik w, flanş boyu d
  function cProfil(x, z, y0, y1, w, d, m) {
    const s = Math.sign(z), L = y1 - y0, ym = (y0 + y1) / 2, g = new THREE.Group()
    g.add(mesh(yb(w, L, 0.012, 0.004), m, [x, ym, z]))
    for (const k of [-1, 1]) g.add(mesh(yb(0.012, L, d, 0.004), m, [x + k * (w / 2 - 0.006), ym, z - s * d / 2]))
    return g
  }
  function tekerlek(R, en, m, [x, y, z], gobek) {
    const g = new THREE.Group()
    g.add(mesh(new THREE.CylinderGeometry(R, R, en, 24), m), mesh(new THREE.CylinderGeometry(gobek, gobek, en * 1.06, 14), M.jant))
    g.rotation.x = Math.PI / 2; g.position.set(x, y, z)
    return g
  }

  // ---- Gövde: koyu şasi, sarı kaput (üstü 1,07 m); kaputun önü direğe bakar ----
  ekle(null, profil(yuvarlakKesit([[-0.78, 0.17], [-0.15, 0.17], [-0.15, 0.33], [-0.78, 0.33]], 0.03), 0.8, M.koyu, 0, 0.02))
  ekle('govde', profil(yuvarlakKesit([[-0.76, 0.32], [-0.2, 0.32], [-0.2, 1.0], [-0.27, 1.07], [-0.68, 1.07], [-0.76, 0.98]], 0.04), 0.76, M.sari, 0, 0.04),
    mesh(yb(0.12, 0.025, 0.7, 0.01), M.griKapak, [-0.66, 1.08, 0]))
  // Akü kapağı (gri) + akü göstergesi (kaput üstünde, kullanıcıya bakar)
  const gosterge = tuvalDoku(128, 64, (c, w, h) => {
    c.fillStyle = '#1d2023'; c.fillRect(0, 0, w, h)
    for (let i = 0; i < 5; i++) { c.fillStyle = i < 3 ? '#43c76a' : '#3a3f45'; c.fillRect(14 + i * 21, 16, 15, 32) }
  })
  ekle('aku', mesh(yb(0.3, 0.025, 0.68, 0.01), M.griKapak, [-0.43, 1.08, 0]), mesh(yb(0.07, 0.04, 0.13, 0.008), M.siyah, [-0.5, 1.105, -0.05]),
    mesh(new THREE.PlaneGeometry(0.1, 0.05).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ map: gosterge, toneMapped: false }), [-0.5, 1.1265, -0.05]))
  // Acil stop (sarı halka + kırmızı mantar), anahtarlı kontak
  ekle('acil_stop', mesh(new THREE.CylinderGeometry(0.042, 0.045, 0.016, 20), M.halka, [-0.6, 1.1, 0.25]), mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 10), M.siyah, [-0.6, 1.116, 0.25]),
    mesh(new THREE.SphereGeometry(0.036, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.stop, [-0.6, 1.124, 0.25]))
  ekle(null, mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.02, 16), M.siyah, [-0.6, 1.1, -0.25]), mesh(yb(0.006, 0.03, 0.02, 0.002), M.krom, [-0.6, 1.125, -0.25]), mesh(yb(0.008, 0.022, 0.03, 0.004), M.siyah, [-0.6, 1.15, -0.25]))
  // Yük diyagramı (kapasite etiketi) ve periyodik kontrol etiketi: kaputun sağ yanında
  ekle('yuk_diyagrami', mesh(new THREE.PlaneGeometry(0.22, 0.155), new THREE.MeshStandardMaterial({ map: yukDiyagramiDoku(), roughness: 0.5, metalness: 0.3 }), [-0.42, 0.72, 0.3815]))
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [-0.64, 0.78, 0.3815]))

  // ---- Tekerler: tahrik tekeri (gövde altı, ortada), iki denge tekeri ----
  ekle('tahrik_tekeri', tekerlek(0.13, 0.08, M.lastik, [-0.47, 0.13, 0], 0.065))
  for (const z of [0.29, -0.29]) ekle(null, mesh(yb(0.07, 0.06, 0.07, 0.012), M.celik, [-0.26, 0.13, z]), tekerlek(0.045, 0.04, M.poli, [-0.26, 0.045, z], 0.02))

  // ---- Ön destek kolları (straddle, paletin dışından geçer) + uçta yük tekerleri; arkada travers ----
  ekle(null, mesh(yb(0.16, 0.14, 0.96, 0.015), M.koyu, [-0.12, 0.1, 0]))
  for (const z of [-0.42, 0.42]) {
    ekle('destek_kolu', mesh(yb(1.2, 0.09, 0.08, 0.012), M.koyu, [0.43, 0.115, z]), mesh(yb(0.08, 0.05, 0.08, 0.012), M.koyu, [1.05, 0.105, z], [0, 0, -0.35]))
    ekle('yuk_tekeri', tekerlek(0.05, 0.055, M.poli, [0.96, 0.05, z], 0.02))
  }

  // ---- Direk: iki kademeli mast (dış ve iç C profiller), üst traversler ----
  for (const z of [-0.32, 0.32]) ekle('direk', cProfil(DX, z, 0.17, 1.98, 0.09, 0.055, M.gri))
  for (const z of [-0.3, 0.3]) ekle('direk', cProfil(DX, z, 0.22, 2.04, 0.064, 0.045, M.gri))
  ekle('direk', mesh(yb(0.07, 0.035, 0.6, 0.008), M.gri, [DX, 2.04, 0]), mesh(yb(0.025, 0.04, 0.62, 0.006), M.gri, [-0.165, 0.42, 0]))

  // ---- Hidrolik kaldırma silindiri: direk ortasında gövde + krom piston kolu ----
  ekle('hidrolik', cubuk([DX, 0.17, 0], [DX, 1.46, 0], 0.045, M.celik), cubuk([DX, 1.46, 0], [DX, 1.87, 0], 0.022, M.krom),
    mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.04, 18), M.celik, [DX, 1.46, 0]), mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.04, 18), M.celik, [DX, 0.19, 0]))
  ekle(null, mesh(yb(0.05, 0.05, 0.22, 0.01), M.koyu, [DX, 1.9, 0])) // piston başı (makara mili)

  // ---- Kaldırma zinciri ve makaraları: zincir taşıyıcıdan yukarı çıkar, makaradan döner, arkadaki traverse bağlanır ----
  const baklalar = []
  for (const z of [-0.08, 0.08]) {
    for (const [x, y0, y1] of [[DX + MR, ZY, MY], [DX - MR, 0.44, MY]]) for (let y = y0, k = 0; y < y1; y += 0.03, k++) baklalar.push([x, y + 0.015, z, k % 2])
  }
  const zincir = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.032, 0.026), M.zincir, baklalar.length)
  const mt = new THREE.Matrix4()
  baklalar.forEach(([x, y, z, tek], i) => zincir.setMatrixAt(i, mt.makeScale(tek ? 1.6 : 1, 1, tek ? 0.75 : 1).setPosition(x, y, z)))
  const zincirParca = [zincir]
  for (const z of [-0.08, 0.08]) zincirParca.push(mesh(new THREE.CylinderGeometry(MR - 0.006, MR - 0.006, 0.03, 24).rotateX(Math.PI / 2), M.makara, [DX, MY, z]),
    mesh(new THREE.TorusGeometry(MR, 0.007, 6, 16, Math.PI), M.zincir, [DX, MY, z]), mesh(yb(0.03, 0.04, 0.03, 0.006), M.koyu, [DX + MR, ZY - 0.01, z]))
  ekle('zincir', ...zincirParca)

  // ---- Çatal taşıyıcı (iki yatay kiriş + yük sırtlığı) ve iki çatal; çatallar yerden ~25 cm kalkık ----
  const catalParca = [mesh(yb(0.03, 0.09, 0.7, 0.008), M.koyu, [-0.045, 0.66, 0]), mesh(yb(0.03, 0.08, 0.7, 0.008), M.koyu, [-0.045, 0.32, 0])]
  for (const z of [-0.3, -0.1, 0.1, 0.3]) catalParca.push(cubuk([-0.045, 0.66, z], [-0.045, 0.98, z], 0.01, M.koyu, true))
  catalParca.push(mesh(yb(0.025, 0.025, 0.64, 0.006), M.koyu, [-0.045, 0.97, 0]))
  const catal = new THREE.Shape()
  catal.moveTo(-0.025, 0.25); catal.lineTo(1.04, 0.25); catal.lineTo(1.1, 0.268); catal.lineTo(1.1, 0.282); catal.lineTo(1.04, 0.3)
  catal.lineTo(0.015, 0.3); catal.lineTo(0.015, 0.72); catal.lineTo(-0.025, 0.72); catal.closePath()
  for (const z of [-0.2, 0.2]) catalParca.push(profil(catal, 0.1, M.celik, z, 0.006), mesh(yb(0.04, 0.03, 0.1, 0.006), M.celik, [-0.04, 0.705, z]))
  ekle('catal', ...catalParca)

  // ---- Mast koruma: direğin kullanıcı tarafında çerçeve + şeffaf panel + ızgara çubukları ----
  const KX = -0.2, KY0 = 1.12, KY1 = 1.94, KZ = 0.3
  const koruma = [cubuk([KX, KY0, -KZ], [KX, KY1, -KZ], 0.012, M.siyah), cubuk([KX, KY0, KZ], [KX, KY1, KZ], 0.012, M.siyah),
    cubuk([KX, KY0, -KZ], [KX, KY0, KZ], 0.012, M.siyah), cubuk([KX, KY1, -KZ], [KX, KY1, KZ], 0.012, M.siyah),
    mesh(new THREE.PlaneGeometry(2 * KZ, KY1 - KY0).rotateY(Math.PI / 2), M.panel, [KX, (KY0 + KY1) / 2, 0])]
  for (let z = -0.2; z < 0.21; z += 0.1) koruma.push(cubuk([KX - 0.004, KY0, z], [KX - 0.004, KY1, z], 0.004, M.siyah))
  for (const y of [KY0 + 0.27, KY0 + 0.55]) koruma.push(cubuk([KX - 0.004, y, -KZ], [KX - 0.004, y, KZ], 0.004, M.siyah))
  for (const y of [KY0 + 0.04, KY1 - 0.04]) for (const z of [-KZ, KZ]) koruma.push(mesh(yb(0.05, 0.03, 0.03, 0.006), M.siyah, [KX + 0.022, y, z]))
  ekle('mast_koruma', ...koruma)

  // ---- Kumanda kolu (tiller): kaput üstünden geriye uzanır; başlıkta tutamak halkası, kelebek hız kolu, korna, karın butonu ----
  ekle(null, mesh(yb(0.12, 0.08, 0.14, 0.02), M.koyu, [-0.6, 1.11, 0])) // mafsal yuvası
  ekle('kumanda_kolu', cubuk(KOK, UC, 0.024, M.siyah, true))
  const bas = new THREE.Group() // başlık: yerel +x kol doğrultusunda dışa, yerel −y yukarı
  bas.position.set(BAS[0], BAS[1], 0); bas.rotation.z = ACI
  model.add(bas)
  const basaEkle = (ad, ...n) => { ekle(ad, ...n); bas.add(...n) }
  const halka = new THREE.CatmullRomCurve3([[-0.02, 0, -0.06], [0.03, 0, -0.18], [0.12, 0, -0.19], [0.17, 0, -0.1], [0.18, 0, 0], [0.17, 0, 0.1], [0.12, 0, 0.19], [0.03, 0, 0.18], [-0.02, 0, 0.06]].map(p => V(...p)))
  basaEkle('kumanda_kolu', mesh(yb(0.16, 0.06, 0.12, 0.02), M.siyah), new THREE.Mesh(new THREE.TubeGeometry(halka, 48, 0.018, 8), M.siyah))
  for (const z of [-0.068, 0.068]) basaEkle('kumanda_kolu', mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.014, 18), M.gri, [0.03, -0.01, z], [Math.PI / 2, 0, 0])) // kelebek
  basaEkle(null, mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 14), M.mavi, [-0.03, -0.034, 0])) // korna
  basaEkle('karin_butonu', mesh(new THREE.CylinderGeometry(0.032, 0.03, 0.036, 18), M.turuncu, [0.098, 0, 0], [0, 0, Math.PI / 2]))
}

// ---- Kamera (taslaktaki gibi; sahne.js'te seçeneği yok) ----
// İlk çizimde açı önden-sağdan 50° (çatallar ve yük diyagramı görünsün). Her çizimde uzaklık dönüş eksenini saran silindire göre: uzun model kadrajı doldurur,
// her açıda sığar. Kartlar sahne.js'in küre uzaklığıyla dizilir; noktalar ve çizgiler bu kamerayla (fark birkaç piksel).
// shortcut: kameraya sahnenin onBeforeRender'ından ulaşılıyor (three bunu kamera matrisinden sonra, çizimden hemen önce çağırır); sahne.js'e kamera / kadraj seçeneği eklenirse oraya taşınmalı.
function kameraKur(model) {
  const sahne = model.parent // sahne.js modeli sahneye ekleyip modelKur'u çağırır; sahnesiz (testte) kamera ayarı yok
  if (!sahne) return
  const merkez = V(0, 0, 0), yon = V(0, 0, 0), sagY = V(0, 0, 0), yukari = V(0, 0, 0), Y = V(0, 1, 0), boyut = new THREE.Vector2()
  let ornek = null
  sahne.onBeforeRender = (renderer, _, cam) => {
    if (!ornek) {
      // Dönüş merkezi = modelin sınır kutusunun merkezi (sahne.js'in hedefi); örnek noktalar silindirin üst ve alt çemberinde
      const sinir = new THREE.Box3().setFromObject(model)
      sinir.getCenter(merkez)
      const RH = Math.hypot((sinir.max.x - sinir.min.x) / 2, (sinir.max.z - sinir.min.z) / 2)
      ornek = Array.from({ length: 48 }, (_, i) => { const a = (i >> 1) * Math.PI / 12; return V(Math.cos(a) * RH, (i % 2 ? sinir.max.y : sinir.min.y) - merkez.y, Math.sin(a) * RH) })
      const k = new THREE.Spherical().setFromVector3(cam.position.clone().sub(merkez))
      k.theta = rad(50)
      cam.position.setFromSpherical(k).add(merkez)
      cam.lookAt(merkez)
    }
    const W = renderer.getSize(boyut).x
    if (W < 2) return
    // Yatayda iki yandaki kartlara yer kalır (sahne.js'teki kart genişliği: dar sahnede 52, değilse 196 px), dikeyde %8 pay
    const KW = W < 640 ? 52 : 196, f = Math.max(0.3, (W - 2 * (KW + 16 + 24)) / W), tv = Math.tan(rad(cam.fov) / 2), th = tv * cam.aspect
    yon.copy(cam.position).sub(merkez).normalize(); sagY.crossVectors(Y, yon).normalize(); yukari.crossVectors(yon, sagY)
    let d = 0
    for (const p of ornek) { const z = p.dot(yon); d = Math.max(d, z + Math.abs(p.dot(sagY)) / (f * th), z + Math.abs(p.dot(yukari)) / (0.92 * tv)) }
    cam.position.copy(yon).multiplyScalar(d).add(merkez)
    cam.updateMatrixWorld()
  }
}

export default {
  ADLAR: MODEL_PARCALARI['istif-makinesi'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.6, platform: { r: [1.45, 1.48], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' }, herAcidan: HER_ACIDAN
}
