// Yürüyen merdiven 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\yuruyen-merdiven-bulgu-3b.html.
// Model: yürüme yönü +x (alt baş −x, üst baş +x); z = 0 basamak ortası, +z ön (yarı saydam kaplama tarafı); y yukarı, alt kat döşemesi y = 0; ölçüler metre (gerçek ölçü).
// Taslaktan farkı: işaret noktaları bütün parçalarda (ilk altısı taslaktan); beton döşeme modelin izdüşümünden 20 cm taşar (taslakta 14,2 × 3,8 m);
// kamera uzaklığı sınır küresi yerine modelin ve döşemenin köşelerinden, dönüş merkezi 1,7 m'de (uzun model kadraja sığarak olabildiğince büyük görünür).
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde).
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Alt kat döşemesi y = 0, üst kat döşemesi üst yüzü y = H
const rad = THREE.MathUtils.degToRad
const H = 4.5, T = Math.tan(rad(30)), P0 = 0.02 // kat yüksekliği, eğim, iniş plakası kalınlığı
const X1 = -H / T / 2, X2 = H / T / 2, XA = X1 - 0.8, XB = X2 + 0.8, XE = XB + 1.25 // eğim başı / sonu, alt / üst tarak, kafes üst ucu
const D = 1.05, MB = H + P0 - 1.27 // kafes derinliği, üst makine bölümünün tabanı
const p = x => P0 + THREE.MathUtils.clamp((x - X1) * T, 0, H) // basamak yüzü yüksekliği
const alt = x => Math.max(0, Math.min(p(x) - D, MB)) // kafes alt başlığı (alt baş zemin altında kalır)
const KIR = [X1, X2, X1 + (D - P0) / T, X1 + (MB + D - P0) / T] // kırılma noktaları
const MX = XB + 0.85, MY = MB + 0.3 // tahrik motoru ekseni
const KY = H - 0.35 // üst kat döşemesi alt yüzü
// Kafa koruyucu üçgeni: el bandı üstü + 3 cm çizgisi döşeme altına değdiği yerden 85 cm geriye
const KX1 = X1 + (KY - 1.0 - P0) / T, KX0 = KX1 - 0.85, KZ = -0.865
// Kafes dikmeleri ve basamak aralığı (işaret noktaları da kullanır)
const ZK = 0.66, ku = x => p(x) - 0.2, ka = x => alt(x) + 0.03
const kx0 = KIR[2] + 0.05, kx1 = XE - 0.03, kn = Math.round((kx1 - kx0) / 1.1), kx = Array.from({ length: kn + 1 }, (_, i) => kx0 + i * (kx1 - kx0) / kn)
const NB = 24, dB = (XB - XA) / NB

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  el_bandi_girisi: [XA - 0.37, P0 + 0.2, 0.65], tarak_plakasi: [XB - 0.02, p(XB) + 0.008, 0.12], etek_fircasi: [0.3, p(0.3) + 0.09, -0.46],
  acil_stop: [XA - 0.3, P0 + 0.235, -0.54], fren: [MX, MY, 0.46], kafa_koruyucu: [(2 * KX0 + KX1) / 3, KY - 0.16, KZ + 0.006],
  kafes: [kx[2], (ka(kx[2]) + ku(kx[2])) / 2, ZK + 0.024], basamak: [XA + 12.5 * dB, p(XA + 13 * dB) + 0.002, 0.2],
  basamak_zinciri: [XA + 15.5 * dB, p(XA + 15.5 * dB) - 0.095, 0.467], motor: [MX - 0.09, MY + 0.09, 0.352], balustrad: [-1, p(-1) + 0.5, 0.588],
  el_bandi: [-1, p(-1) + 0.97, 0.58], inis_plakasi: [XB + 0.6, H + P0 + 0.002, 0.2], anahtar_salter: [XA - 0.42, P0 + 0.09, -0.491],
  uyari_levhasi: [XA - 1.006, 1.35, 0.986], pk_etiketi: [XA + 0.5, P0 + 0.55, 0.588]
}
// Noktanın baktığı yön (yüzey; verilmeyen +z, ön): kamera bu yüzün gerisine geçince nokta arkada (taslaktaki kural). Üstten görünenler her açıdan görünür.
const YON = {
  el_bandi_girisi: [-0.6, -0.2, 0.75], tarak_plakasi: [0, 1, 0], acil_stop: [0, 0.7, 0.7],
  basamak: [0, 1, 0], el_bandi: [0, 1, 0], inis_plakasi: [0, 1, 0], uyari_levhasi: [-1, 0, 1]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const SARI = 'fill="#ffc107" stroke="#2b2f34" stroke-width="1.4"'
const CIZIM = {
  kafes: `<path class="cz" d="M8 62L62 24H94M18 88L66 54H94"/><path class="cz ince" d="M22 52L30 80L40 39L48 67L58 27L66 54L78 24V54M94 24V54"/>
    <path class="kus" d="M36 46l5 5-3 3 6 6"/><circle class="kus" cx="78" cy="40" r="8" stroke-dasharray="3 2"/>`,
  basamak: `<path class="cz dolu" d="M14 26H86L80 66H20Z"/><path d="M14 26H86L85 33H15Z" ${SARI}/><path d="M15 33L21 66H27L21 33Z" ${SARI}/><path d="M85 33L79 66H73L79 33Z" ${SARI}/>
    <path class="cz ince" d="M34 34L36 64M44 34L45 64M54 34V64M64 34L63 64"/><rect class="cz koyu" x="20" y="66" width="60" height="16"/>
    <path class="kus" d="M40 40L46 47L41 51L49 60"/><path class="kus" d="M54 82V90M60 82l4 7"/>`,
  tarak_plakasi: `<rect class="cz dolu" x="10" y="16" width="80" height="36" rx="2"/><circle class="cz ince" cx="18" cy="24" r="2.5"/><circle class="cz ince" cx="82" cy="24" r="2.5"/>
    <rect x="10" y="52" width="80" height="9" ${SARI}/><path d="M15 61V80M21 61V80M27 61V80M33 61V80M39 61V80M57 61V80M63 61V80M69 61V80M75 61V80M81 61V80M87 61V80" stroke="#c99a00" stroke-width="3.2" stroke-linecap="round"/>
    <path class="kus" d="M45 61V67M51 61V65"/><path class="kus" d="M42 84l12 10M54 84l-12 10"/>`,
  el_bandi: `<path class="cz koyu" d="M14 58Q14 30 50 30Q86 30 86 58V66H74V60Q74 42 50 42Q26 42 26 60V66H14Z"/><rect class="cz koyu" x="8" y="74" width="84" height="12" rx="6"/>
    <path class="kus" d="M38 74L42 81L46 76L50 84L54 76L58 81"/><path class="kus" d="M44 30l3 6 4-5 3 6"/>`,
  el_bandi_girisi: `<path d="M94 16H58A30 30 0 0 0 34 64" fill="none" stroke="#2b2f34" stroke-width="8" stroke-linecap="round"/>
    <g transform="rotate(-40 40 72)"><rect class="cz dolu" x="34" y="62" width="30" height="20" rx="4"/><rect class="cz koyu" x="29" y="60" width="7" height="24" rx="2"/></g>
    <path class="kus" d="M14 58l5 4-4 4 5 4-4 4 5 4"/><path class="kus" d="M70 84l10 10M80 84l-10 10"/>`,
  balustrad: `<rect class="cz koyu" x="8" y="12" width="84" height="9" rx="4.5"/><rect x="12" y="21" width="76" height="54" fill="#dff0f3" stroke="#2b2f34" stroke-width="2"/>
    <path class="cz ince" d="M22 30L34 25M24 38L42 30"/><rect class="cz dolu" x="8" y="75" width="84" height="9"/><path class="kus" d="M62 28L56 42L66 48L58 66M56 42L46 46M66 48L76 54"/>`,
  etek_fircasi: `<rect class="cz dolu" x="6" y="22" width="88" height="26"/><rect class="cz koyu" x="6" y="44" width="88" height="5"/>
    <path class="cz ince" d="${Array.from({ length: 9 }, (_, i) => `M${9 + i * 4} 49v9`).join('')}${Array.from({ length: 3 }, (_, i) => `M${84 + i * 4} 49v9`).join('')}"/>
    <path class="cz koyu" d="M6 64H34V72H62V80H94V90H6Z"/><path class="kus" d="M46 53H80" stroke-dasharray="3 2"/><path class="kus" d="M52 58V64M48 60l4 4 4-4"/><text class="olcu k" x="66" y="16">6 mm</text>`,
  inis_plakasi: `<rect class="cz dolu" x="10" y="24" width="80" height="54" rx="3"/><path class="cz ince" d="M22 36l8 6M42 36l8 6M62 36l8 6M22 56l8 6M42 56l8 6M62 56l8 6"/>
    <circle class="cz koyu" cx="18" cy="31" r="3"/><circle class="cz koyu" cx="18" cy="71" r="3"/><circle class="cz koyu" cx="82" cy="71" r="3"/><circle class="kus" cx="82" cy="31" r="4" stroke-dasharray="2 2"/>
    <path class="kus" d="M66 24L90 12V30"/>`,
  motor: `<rect class="cz koyu" x="58" y="28" width="32" height="42" rx="3"/><rect class="cz dolu" x="16" y="34" width="42" height="30" rx="4"/><path class="cz ince" d="M24 34v30M32 34v30M40 34v30M48 34v30"/>
    <rect class="cz koyu" x="8" y="38" width="8" height="22" rx="2"/><rect class="cz koyu" x="30" y="24" width="16" height="10"/><circle class="cz" cx="74" cy="49" r="6"/>${damla(68, 80)}${damla(78, 88)}`,
  basamak_zinciri: `<circle class="cz dolu" cx="72" cy="50" r="20"/><circle class="cz koyu" cx="72" cy="50" r="5"/>
    <path d="M6 30H72M6 70H72" fill="none" stroke="#2b2f34" stroke-width="6" stroke-dasharray="8 3"/><rect class="kus" x="22" y="63" width="24" height="14" rx="7"/>
    <path class="kus" d="M18 88H50M23 84l-5 4 5 4M45 84l5 4-5 4"/>`,
  fren: `<circle class="cz dolu" cx="42" cy="56" r="30"/><circle class="cz koyu" cx="42" cy="56" r="8"/><rect x="58" y="16" width="28" height="30" rx="4" fill="#f2b600" stroke="#2b2f34" stroke-width="2"/>
    <rect class="cz koyu" x="61" y="46" width="22" height="5"/><path class="kus" d="M61 55H83" stroke-dasharray="2 2"/><text class="olcu k" x="72" y="68">1,3 m</text>`,
  acil_stop: `<rect class="cz dolu" x="26" y="46" width="48" height="42" rx="5"/><rect class="cz koyu" x="40" y="36" width="20" height="10"/><path class="cz" d="M26 36Q26 16 50 16Q74 16 74 36Z" fill="#b71c1c"/>
    <path class="kus" d="M50 88V92M50 95V99"/><path class="kus" d="M80 60l10 10M90 60l-10 10"/>`,
  anahtar_salter: `<rect class="cz dolu" x="24" y="14" width="52" height="72" rx="6"/><circle class="cz koyu" cx="50" cy="50" r="16"/><rect x="47.5" y="40" width="5" height="20" rx="2" fill="#2b2f34"/>
    <text class="olcu" x="34" y="28">0</text><text class="olcu" x="66" y="28">I</text><path class="kus" d="M36 40l8 8-4 4 10 10"/>`,
  kafa_koruyucu: `<rect class="cz koyu" x="4" y="10" width="92" height="14"/><path class="cz" d="M30 24H76L30 52Z" fill="#ffd23f"/><path class="cz ince" d="M42 24L30 32M56 24L30 40M70 24L36 45"/>
    <path d="M18 74L94 28" stroke="#2b2f34" stroke-width="7" stroke-linecap="round"/><path class="kus" d="M54 26L48 33L54 37L46 44"/><path class="kus" d="M30 52L37 44L30 40" stroke-dasharray="3 2"/>`,
  uyari_levhasi: `<rect class="cz" x="24" y="8" width="52" height="76" rx="3" fill="#fff"/><rect x="24" y="8" width="52" height="11" fill="#1f5fa8" stroke="#2b2f34" stroke-width="2"/>
    <circle cx="38" cy="34" r="8" fill="#1f5fa8"/><circle cx="38" cy="54" r="8" fill="none" stroke="#2b2f34" stroke-width="2.6"/><path d="M33 49L43 59" stroke="#2b2f34" stroke-width="2.6"/><circle cx="38" cy="72" r="7" fill="#1f5fa8"/>
    <path class="cz ince" d="M50 32H70M50 37H66M50 52H70M50 57H66M50 70H70"/><rect class="cz koyu" x="47" y="84" width="6" height="10"/>
    <path class="kus" d="M28 80L46 30M44 82L64 26M60 82L74 46" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// Tekrarlı tuval dokusu (basamak oluğu, iniş plakası deseni, kafa koruyucu şeridi)
const tekrarli = (d, x, y) => { d.wrapS = d.wrapT = THREE.RepeatWrapping; d.repeat.set(x, y); return d }

// ---- Malzemeler (paslanmaz kaplama, alüminyum basamak, siyah el bandı, cam balüstrad, yarı saydam kesit yüzeyleri) ----
const malzemeler = mat => {
  const olukDoku = tekrarli(tuvalDoku(16, 16, (c, w, h) => { c.fillStyle = '#d3d7db'; c.fillRect(0, 0, w, h); c.fillStyle = '#8e959c'; c.fillRect(0, 10, w, 5) }), 1, 34)
  const desenDoku = tekrarli(tuvalDoku(64, 64, (c, w, h) => {
    c.fillStyle = '#b4b9bf'; c.fillRect(0, 0, w, h); c.fillStyle = '#d7dbdf'
    for (const [x, y, a] of [[16, 16, 0.6], [48, 48, 0.6], [48, 16, -0.6], [16, 48, -0.6]]) { c.save(); c.translate(x, y); c.rotate(a); c.fillRect(-11, -3, 22, 6); c.restore() }
  }), 8, 8)
  return {
    pas: mat('#c2c7cc', 0.8, 0.3), alu: mat('#c3c8cd', 0.75, 0.32), basamak: mat('#ffffff', 0.6, 0.38, { map: olukDoku }), basamakAlt: mat('#8f969d', 0.6, 0.45),
    sari: mat('#f2b600', 0.1, 0.5), tarak: mat('#f2b600', 0.1, 0.55), bant: mat('#17191c', 0.05, 0.55), siyah: mat('#1c1e21', 0.1, 0.6), firca: mat('#2a2c30', 0, 1),
    celik: mat('#7d848b', 0.8, 0.35), zincir: mat('#4a5056', 0.7, 0.45), kafes: mat('#6f777f', 0.5, 0.5), motor: mat('#3d5f80', 0.35, 0.45), redukt: mat('#56606a', 0.4, 0.5),
    kirmizi: mat('#c62828', 0.1, 0.4), plaka: mat('#ffffff', 0.7, 0.4, { map: desenDoku }), altin: mat('#c9a54a', 0.8, 0.3),
    cam: mat('#cfe7ec', 0, 0.05, { transparent: true, opacity: 0.28, depthWrite: false }),
    kaplamaSaydam: mat('#b8c4cc', 0.2, 0.4, { transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide }),
    beton: mat('#c9c3b7', 0, 0.95, { transparent: true, opacity: 0.3, depthWrite: false }),
    isikYesil: mat('#6dff9a', 0, 0.5, { emissive: '#3bd46a', emissiveIntensity: 1.2 }), isikBeyaz: mat('#ffffff', 0, 0.5, { emissive: '#dff4ff', emissiveIntensity: 1 })
  }
}

// Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (vurgu.isik). sahne.js yalnız ışığı (emissive) olan malzemeyi ışıttığı için
// anahtarlı parçaların ışıksız malzemelerine gözle görülmeyen bir ışık (#000001) verilir.
const isikli = ekle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && m.material.emissive && !m.material.emissive.getHex()) m.material.emissive.setHex(1) })
  ekle(ad, ...nesneler)
}

function modelKur(model, ekleAsil, M) {
  const ekle = isikli(ekleAsil)
  const kenarMat = new THREE.LineBasicMaterial({ color: '#9b968b' })
  // z ekseni boyunca silindir (mil, dişli, buton)
  const zsil = (r, uz, m, [x, y, z], seg = 20) => mesh(new THREE.CylinderGeometry(r, r, uz, seg).rotateX(Math.PI / 2), m, [x, y, z])
  // Merdiven boyunca şerit: x0..x1 arasında üst ve alt kenar fonksiyonu (y), kırılma noktalarından geçer; z0..z1 kalınlığında
  function serit(x0, x1, ust, al) {
    const xs = [x0, ...KIR.filter(x => x > x0 && x < x1).sort((a, b) => a - b), x1], s = new THREE.Shape()
    xs.forEach((x, i) => s[i ? 'lineTo' : 'moveTo'](x, ust(x)))
    for (const x of [...xs].reverse()) s.lineTo(x, al(x))
    return s
  }
  const zSerit = (sekil, z0, z1, m) => mesh(new THREE.ExtrudeGeometry(sekil, { depth: z1 - z0, bevelEnabled: false, curveSegments: 16 }), m, [0, 0, z0])
  // Yarı saydam kesit yüzeyi: ince kenar çizgisiyle
  function saydam(n) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(n.geometry, 20), kenarMat); e.position.copy(n.position); e.rotation.copy(n.rotation); ekle(null, n, e) }
  const birlestir = (geos, m) => new THREE.Mesh(mergeGeometries(geos), m)
  const her2 = f => [-1, 1].map(f) // iki yan (s = -1 arka / sağ, s = 1 ön / sol)

  // ---- Üst kat döşemesi (yarı saydam kesit): üst iniş bölümü + merdiven yanında kenar şeridi (kafa koruyucunun asıldığı kenar) ----
  saydam(mesh(new THREE.BoxGeometry(XB + 1.5 - (X2 - 0.6), 0.35, 2.85), M.beton, [(XB + 1.5 + X2 - 0.6) / 2, H - 0.175, -0.225]))
  saydam(mesh(new THREE.BoxGeometry(X2 - 0.6 - (KX0 - 1.0), 0.35, 0.79), M.beton, [(X2 - 0.6 + KX0 - 1.0) / 2, H - 0.175, -1.255]))

  // ---- Kafes (truss): iki yanda üst ve alt başlık, dikmeler, çaprazlar, alt traversler (alt baş zemin altında) ----
  const kafes = []
  for (const z of [-ZK, ZK]) {
    const xu = [X1 + (0.23 - P0) / T, X2, kx1], xa = [KIR[2], KIR[3], kx1]
    for (let i = 1; i < 3; i++) kafes.push(cubuk([xu[i - 1], ku(xu[i - 1]), z], [xu[i], ku(xu[i]), z], 0.03, M.kafes, true), cubuk([xa[i - 1], ka(xa[i - 1]), z], [xa[i], ka(xa[i]), z], 0.03, M.kafes, true))
    kx.forEach((x, i) => {
      kafes.push(cubuk([x, ka(x), z], [x, ku(x), z], 0.022, M.kafes, true))
      if (i) kafes.push(cubuk([kx[i - 1], ku(kx[i - 1]), z], [x, ka(x), z], 0.018, M.kafes, true))
    })
  }
  for (const x of kx) kafes.push(cubuk([x, ka(x), -ZK], [x, ka(x), ZK], 0.02, M.kafes, true))
  ekle('kafes', ...kafes)

  // ---- Yan kaplama: ön yan yarı saydam (kesit, iç mekanizma görünür), arka yan paslanmaz; üst uçta kapak ----
  const kapUst = x => p(x) + 0.13
  her2(s => {
    const m = s > 0 ? M.kaplamaSaydam : M.pas, z0 = s > 0 ? 0.735 : -0.745
    for (const [a, b, u] of [[XA - 0.6, XB + 0.6, kapUst], [XB + 0.6, XE, () => KY - 0.01]]) {
      const n = zSerit(serit(a, b, u, alt), z0, z0 + 0.01, m)
      s > 0 ? saydam(n) : ekle(null, n)
    }
  })
  saydam(mesh(new THREE.BoxGeometry(0.01, KY - 0.01 - MB, 1.48), M.kaplamaSaydam, [XE, (KY - 0.01 + MB) / 2, 0]))

  // ---- Basamaklar: alüminyum oluklu basamak yüzü + rıht, sarı kenar çizgileri (iki yan + ön kenar); dönüş kolu altta ----
  const BG = 0.99, yuz = [], riht = [], sari = []
  let onceki = null
  for (let k = 0; k < NB; k++) {
    const x0 = XA + k * dB, y = p(x0 + dB)
    yuz.push(new THREE.BoxGeometry(dB - 0.012, 0.03, BG).translate(x0 + dB / 2, y - 0.015, 0))
    if (onceki !== null && y - onceki > 0.005) riht.push(new THREE.BoxGeometry(0.012, y - onceki, BG).translate(x0 + 0.006, (y + onceki) / 2 - 0.015, 0))
    for (const z of [-0.47, 0.47]) sari.push(new THREE.BoxGeometry(dB - 0.012, 0.003, 0.035).translate(x0 + dB / 2, y + 0.0015, z))
    sari.push(new THREE.BoxGeometry(0.035, 0.003, BG).translate(x0 + 0.0235, y + 0.0015, 0))
    onceki = y
  }
  ekle('basamak', birlestir(yuz, M.basamak), birlestir(riht, M.basamak), birlestir(sari, M.sari))
  const xr0 = X1 + (0.6 - P0) / T // dönüş kolu: zemin üstünde kalan kısım
  ekle(null, zSerit(serit(xr0, XB - 0.05, x => p(x) - 0.42, x => p(x) - 0.58), -0.495, 0.495, M.basamakAlt))

  // ---- Basamak aydınlatması: tarak önünde yeşil ışık, etek üstünde beyaz şerit ışık ----
  ekle(null, ...[XA + dB, XB - dB].map(x => mesh(new THREE.BoxGeometry(0.025, 0.004, 0.96), M.isikYesil, [x, p(x) + 0.002, 0])),
    ...her2(s => zSerit(serit(XA - 0.25, XB + 0.25, x => p(x) + 0.128, x => p(x) + 0.116), s * 0.5 - (s > 0 ? 0.01 : 0), s * 0.5 + (s > 0 ? 0 : 0.01), M.isikBeyaz)))

  // ---- Basamak zinciri: iki yanda gidiş ve dönüş kolu, makaralar, üst baş zincir dişlileri + ana mil ----
  const xf0 = X1 + (0.13 - P0) / T, SY = p(XB) - 0.335, SX = XB - 0.05
  const makara = []
  for (let k = 0; k < NB; k++) {
    const x = XA + k * dB
    for (const z of [-0.45, 0.45]) {
      if (x > xf0) makara.push(new THREE.CylinderGeometry(0.032, 0.032, 0.045, 12).rotateX(Math.PI / 2).translate(x, p(x) - 0.095, z))
      if (x > xr0 && x < SX) makara.push(new THREE.CylinderGeometry(0.032, 0.032, 0.045, 12).rotateX(Math.PI / 2).translate(x, p(x) - 0.575, z))
    }
  }
  ekle('basamak_zinciri', ...her2(s => zSerit(serit(xf0, SX, x => p(x) - 0.07, x => p(x) - 0.12), s * 0.45 - 0.015, s * 0.45 + 0.015, M.zincir)),
    ...her2(s => zSerit(serit(xr0, SX, x => p(x) - 0.55, x => p(x) - 0.6), s * 0.45 - 0.015, s * 0.45 + 0.015, M.zincir)),
    ...her2(s => zsil(0.245, 0.035, M.zincir, [SX, SY, s * 0.45], 24)), ...her2(s => zsil(0.08, 0.05, M.celik, [SX, SY, s * 0.45], 16)),
    zsil(0.04, 1.06, M.celik, [SX, SY, 0], 12), birlestir(makara, M.siyah))

  // ---- Tahrik: motor (soğutma kanatlı) + redüktör (makine bölümünde, üst iniş plakası altında) + tahrik zinciri ----
  const tahrikHalka = new THREE.Shape(), fi = Math.atan2(MY - SY, MX - SX), HR = 0.13
  tahrikHalka.absarc(SX, SY, HR, fi + Math.PI / 2, fi + Math.PI * 1.5, false)
  tahrikHalka.absarc(MX, MY, HR, fi - Math.PI / 2, fi + Math.PI / 2, false)
  const tahrikYolu = new THREE.CatmullRomCurve3(tahrikHalka.getPoints(16).map(q => V(q.x, q.y, -0.36)), true)
  ekle(null, mesh(yb(0.56, 0.06, 0.7, 0.01), M.kafes, [MX, MB + 0.06, 0]), ...[-0.25, 0.25].map(z => mesh(new THREE.BoxGeometry(0.08, 0.14, 0.08), M.kafes, [MX, MB + 0.16, z])))
  ekle('motor', zsil(0.14, 0.4, M.motor, [MX, MY, 0.15], 24), ...[0.02, 0.1, 0.18, 0.26].map(z => mesh(new THREE.TorusGeometry(0.142, 0.006, 6, 24), M.motor, [MX, MY, z])),
    mesh(yb(0.1, 0.07, 0.11, 0.01), M.motor, [MX, MY + 0.17, 0.2]), mesh(yb(0.34, 0.36, 0.3, 0.03), M.redukt, [MX, MY + 0.02, -0.15]),
    zsil(0.03, 0.12, M.celik, [MX, MY, -0.33], 10), zsil(0.09, 0.02, M.siyah, [MX, MY, -0.36], 20), zsil(0.15, 0.02, M.siyah, [SX, SY, -0.36], 24),
    mesh(new THREE.TubeGeometry(tahrikYolu, 80, 0.012, 5, true), M.zincir))

  // ---- Ana fren: motor milinin ön ucunda fren diski + elektromanyetik fren gövdesi + kaliper ----
  ekle('fren', zsil(0.11, 0.018, M.celik, [MX, MY, 0.37], 28), zsil(0.085, 0.07, M.sari, [MX, MY, 0.42], 24), mesh(yb(0.07, 0.06, 0.06, 0.008), M.sari, [MX, MY + 0.1, 0.37]),
    mesh(new THREE.BoxGeometry(0.02, 0.1, 0.015), M.siyah, [MX + 0.07, MY + 0.07, 0.46]))

  // ---- Etek panelleri (paslanmaz) + iç ve dış kapak (deck) ----
  ekle(null, ...her2(s => zSerit(serit(XA - 0.6, XB + 0.6, x => p(x) + 0.13, x => p(x) - 0.03), s > 0 ? 0.5 : -0.51, s > 0 ? 0.51 : -0.5, M.pas)),
    ...her2(s => zSerit(serit(XA - 0.6, XB + 0.6, x => p(x) + 0.165, x => p(x) + 0.13), s > 0 ? 0.505 : -0.745, s > 0 ? 0.745 : -0.505, M.pas)))

  // ---- Etek fırçaları (deflektör): alüminyum tutucu profil + siyah fırça ----
  ekle('etek_fircasi', ...her2(s => zSerit(serit(XA + 0.05, XB - 0.05, x => p(x) + 0.105, x => p(x) + 0.08), s > 0 ? 0.455 : -0.5, s > 0 ? 0.5 : -0.455, M.firca)),
    ...her2(s => zSerit(serit(XA + 0.05, XB - 0.05, x => p(x) + 0.112, x => p(x) + 0.074), s > 0 ? 0.49 : -0.5, s > 0 ? 0.5 : -0.49, M.alu)))

  // ---- Cam balüstrad: iki yanda temperli cam, uçlarda yarım daire (newel) ----
  function camSekli() {
    const s = new THREE.Shape(), xs = [XA - 0.15, X1, X2, XB + 0.15]
    s.moveTo(xs[0], p(xs[0]) + 0.16)
    for (const x of xs.slice(1)) s.lineTo(x, p(x) + 0.16)
    s.absarc(XB + 0.15, p(XB) + 0.53, 0.37, -Math.PI / 2, Math.PI / 2, false)
    for (const x of xs.slice(0, 3).reverse()) s.lineTo(x, p(x) + 0.9)
    s.absarc(XA - 0.15, p(XA) + 0.53, 0.37, Math.PI / 2, Math.PI * 1.5, false)
    return s
  }
  ekle('balustrad', ...her2(s => zSerit(camSekli(), s * 0.58 - 0.006, s * 0.58 + 0.006, M.cam)))

  // ---- El bandı (siyah): cam üstünde, uçlarda newel çevresinden giriş ağzına iner ----
  const BR = 0.405
  const yay = (cx, cy, a, z) => V(cx + BR * Math.cos(rad(a)), cy + BR * Math.sin(rad(a)), z)
  function bantYolu(z) {
    const n = []
    for (let a = 230; a >= 90; a -= 10) n.push(yay(XA - 0.15, p(XA) + 0.53, a, z))
    for (const x of [X1, X2]) n.push(V(x, p(x) + 0.935, z))
    for (let a = 90; a >= -50; a -= 10) n.push(yay(XB + 0.15, p(XB) + 0.53, a, z))
    const yol = new THREE.CurvePath()
    for (let i = 1; i < n.length; i++) yol.add(new THREE.LineCurve3(n[i - 1], n[i]))
    return yol
  }
  ekle('el_bandi', ...her2(s => mesh(new THREE.TubeGeometry(bantYolu(s * 0.58), 220, 0.035, 8), M.bant)))

  // ---- El bandı giriş ağzı koruyucusu: newel altında paslanmaz gövde + siyah fırçalı ağız (4 adet) ----
  function girisAgzi(cx, cy, a, yon, z) {
    const t = V(-Math.sin(rad(a)) * yon, Math.cos(rad(a)) * yon, 0), q = yay(cx, cy, a, z).addScaledVector(t, 0.05)
    const g = new THREE.Group(); g.position.copy(q); g.rotation.z = Math.atan2(t.y, t.x)
    g.add(mesh(yb(0.15, 0.1, 0.13, 0.02), M.pas), mesh(yb(0.03, 0.12, 0.145, 0.008), M.siyah, [-0.075, 0, 0]))
    return g
  }
  ekle('el_bandi_girisi', ...her2(s => girisAgzi(XA - 0.15, p(XA) + 0.53, 230, 1, s * 0.58)), ...her2(s => girisAgzi(XB + 0.15, p(XB) + 0.53, -50, -1, s * 0.58)))

  // ---- Tarak plakaları: alüminyum plaka + sarı tarak segmenti ve dişleri (alt ve üst baş) ----
  const tarak = [], tarakPlaka = []
  for (const [x, y, yn] of [[XA, P0, 1], [XB, p(XB), -1]]) {
    tarakPlaka.push(new THREE.BoxGeometry(0.25, 0.02, 1.0).translate(x - yn * 0.125, y - 0.01, 0))
    tarak.push(new THREE.BoxGeometry(0.06, 0.016, 0.98).translate(x - yn * 0.03, y + 0.002, 0))
    for (let z = -0.46; z <= 0.461; z += 0.04) tarak.push(new THREE.BoxGeometry(0.08, 0.008, 0.016).translate(x + yn * 0.03, y + 0.004, z))
  }
  ekle('tarak_plakasi', birlestir(tarakPlaka, M.alu), birlestir(tarak, M.tarak))

  // ---- İniş plakaları (makine bölümü kapakları): desenli alüminyum (alt ve üst baş) ----
  ekle('inis_plakasi', mesh(new THREE.BoxGeometry(0.95, P0, 1.0), M.plaka, [XA - 0.725, P0 / 2, 0]), mesh(new THREE.BoxGeometry(0.95, P0, 1.0), M.plaka, [XB + 0.725, H + P0 / 2, 0]))

  // ---- Acil stop butonu: newel dibinde iç kapak üstünde sarı kutu + kırmızı mantar buton (alt baş sağ, üst baş sol) ----
  const acil = (x, y, z) => [mesh(yb(0.1, 0.05, 0.06, 0.01), M.sari, [x, y + 0.19, z]), mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.02, 18), M.kirmizi, [x, y + 0.225, z])]
  ekle('acil_stop', ...acil(XA - 0.3, P0, -0.54), ...acil(XB + 0.3, p(XB), 0.54))

  // ---- Anahtarlı çalıştırma şalteri: alt baş sağ etek panelinin iç yüzünde paslanmaz plaka + anahtar silindiri ----
  ekle('anahtar_salter', mesh(yb(0.09, 0.09, 0.008, 0.004), M.pas, [XA - 0.45, P0 + 0.06, -0.496]), zsil(0.017, 0.014, M.altin, [XA - 0.45, P0 + 0.06, -0.487], 16),
    mesh(new THREE.BoxGeometry(0.004, 0.018, 0.004), M.siyah, [XA - 0.45, P0 + 0.06, -0.479]))

  // ---- Kafa koruyucu (sıkışma levhası): üst kat döşeme kenarından sarkan sarı-siyah çizgili üçgen ----
  const seritDoku = tekrarli(tuvalDoku(64, 64, (c, w, h) => {
    c.fillStyle = '#ffc928'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f2328'
    for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(i * 32, h); c.lineTo(i * 32 + 16, h); c.lineTo(i * 32 + 16 + h, 0); c.lineTo(i * 32 + h, 0); c.fill() }
  }), 5, 5)
  const ucgen = new THREE.Shape([new THREE.Vector2(KX0, KY), new THREE.Vector2(KX1, KY), new THREE.Vector2(KX0, p(KX0) + 1.0)])
  const ucgenMat = new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 0, roughness: 0.5, map: seritDoku, side: THREE.DoubleSide })
  ekle('kafa_koruyucu', mesh(new THREE.ShapeGeometry(ucgen), ucgenMat, [0, 0, KZ]), mesh(new THREE.BoxGeometry(KX1 - KX0 + 0.04, 0.03, 0.03), M.pas, [(KX0 + KX1) / 2, KY - 0.012, KZ]))

  // ---- Uyarı levhası: alt başta ayaklı piktogram levhası (çocukları elinizden tutun / el arabası yasak / el bandını tutun) ----
  const levhaDoku = tuvalDoku(300, 420, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#1f5fa8'; c.fillRect(6, 6, w - 12, 56); c.fillStyle = '#fff'; c.font = '800 24px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('YÜRÜYEN MERDİVEN', w / 2, 42)
    const insan = (x, y, s) => { c.beginPath(); c.arc(x, y - 22 * s, 7 * s, 0, Math.PI * 2); c.fill(); c.fillRect(x - 5 * s, y - 13 * s, 10 * s, 24 * s); c.fillRect(x - 5 * s, y + 11 * s, 4 * s, 16 * s); c.fillRect(x + 1 * s, y + 11 * s, 4 * s, 16 * s) }
    const satir = (y, yazi1, yazi2) => { c.fillStyle = '#1f2328'; c.font = '700 19px Segoe UI, Arial'; c.textAlign = 'left'; c.fillText(yazi1, 128, y - 6); c.fillText(yazi2, 128, y + 20) }
    // 1) mavi zorunluluk: yetişkin çocuğun elinden tutuyor
    c.fillStyle = '#1f5fa8'; c.beginPath(); c.arc(66, 128, 46, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; insan(52, 126, 1.25); insan(82, 138, 0.8); c.fillRect(56, 128, 24, 4)
    satir(128, 'ÇOCUKLARI', 'ELİNİZDEN TUTUN')
    // 2) yasak: el arabası (çapraz çizgili halka)
    c.fillStyle = '#1f2328'; c.fillRect(40, 228, 48, 26); c.fillRect(84, 214, 5, 20); c.beginPath(); c.arc(50, 262, 6, 0, Math.PI * 2); c.arc(80, 262, 6, 0, Math.PI * 2); c.fill()
    c.strokeStyle = '#c62828'; c.lineWidth = 9; c.beginPath(); c.arc(66, 242, 44, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(35, 211); c.lineTo(97, 273); c.stroke()
    satir(242, 'EL ARABASI', 'YASAKTIR')
    // 3) mavi zorunluluk: el bandını tutun
    c.fillStyle = '#1f5fa8'; c.beginPath(); c.arc(66, 352, 46, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.fillRect(30, 352, 72, 8); c.beginPath(); c.ellipse(66, 344, 16, 11, 0, 0, Math.PI * 2); c.fill()
    satir(352, 'EL BANDINI', 'TUTUN')
  })
  const levha = new THREE.Group()
  levha.position.set(XA - 1.0, 0, 0.98); levha.rotation.y = -Math.PI / 4 // gelen yolcuya ve öne dönük
  levha.add(mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.03, 24), M.siyah, [0, 0.015, 0]), mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.02, 12), M.pas, [0, 0.52, -0.02]))
  ekle(null, levha)
  const levhaYuz = new THREE.Group(); levhaYuz.position.copy(levha.position); levhaYuz.rotation.copy(levha.rotation)
  levhaYuz.add(mesh(yb(0.42, 0.58, 0.012, 0.004), M.pas, [0, 1.3, 0]), mesh(new THREE.PlaneGeometry(0.4, 0.56), new THREE.MeshStandardMaterial({ map: levhaDoku, roughness: 0.5 }), [0, 1.3, 0.0065]))
  ekle('uyari_levhasi', levhaYuz)

  // ---- Periyodik kontrol etiketi: alt baş sol camda yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.06, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [XA + 0.5, P0 + 0.55, 0.587]))

  zeminVeKadraj(model)
}

// ---- Beton döşeme (taslaktaki dikdörtgen zemin), ilk açı (taslaktaki gibi önden-alttan, yarı saydam kaplamadan iç mekanizma görünsün) ve kadraj ----
// sahne.js'in yuvarlak platformu kapalı (platform.olcek 0); döşeme sahneye eklenir, sınır küresine girmez, yokEt sahneyle birlikte siler.
// Kamera uzaklığı: o anki eğim açısında her dönüş açısı için gereken uzaklığın en büyüğü; model ve döşeme köşeleri yatayda kartlardan kalan
// genişliğe, dikeyde sahne.js'teki gibi %15 payla sığar. Uzaklık dönerken sabit kalır, hiçbir açıda kadrajdan taşmaz.
// Dönüş merkezi 1,7 m'ye alçaltılır (sahne.js merkezi sınır kutusunun ortasına koyar; altına görünmez bir nokta eklenir): uzun ve alçak model
// boyuna bakılınca yakın ucu kadrajın altına değiyor, üstü boş kalıyordu; dikeyde ortalanınca kamera yaklaşır (55-82° eğimde en kısa uzaklık ~1,7 m'de).
// shortcut: f, sahne.js'in kart payı formülünün kopyası (kart 196 px, dar sahnede 52; kenar 16 + 24); ilk açı ve uzak düzlem ilk onBeforeRender'da.
// sahne.js'e kadraj / kamera seçeneği gelirse oraya taşınmalı.
function zeminVeKadraj(model) {
  const sahne = model.parent // sahne.js modeli sahneye ekleyip modelKur'u çağırır; sahnesiz (testte) yalnız model kurulur
  if (!sahne) return
  const kutu = new THREE.Box3().setFromObject(model)
  const denge = mesh(new THREE.BoxGeometry(0.001, 0.001, 0.001), new THREE.MeshBasicMaterial(), [(kutu.min.x + kutu.max.x) / 2, 2 * 1.7 - kutu.max.y, (kutu.min.z + kutu.max.z) / 2])
  denge.visible = false
  model.add(denge)
  const kure = new THREE.Box3().setFromObject(model).getBoundingSphere(new THREE.Sphere()), c = kure.center // sahne.js'in dönüş merkezi (y = 1,7)
  const zemin = kutu.clone().expandByVector(V(0.2, 0, 0.2)); zemin.min.y = -0.05; zemin.max.y = 0
  const w = zemin.max.x - zemin.min.x, d = zemin.max.z - zemin.min.z, zx = (zemin.min.x + zemin.max.x) / 2, zz = (zemin.min.z + zemin.max.z) / 2
  const doseme = mesh(yb(w, 0.05, d, 0.02), new THREE.MeshStandardMaterial({ color: '#d6d4cd', roughness: 0.95 }), [zx, -0.025, zz])
  const golge = mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.22 }), [zx, 0.002, zz])
  doseme.receiveShadow = golge.receiveShadow = true
  sahne.add(doseme, golge)
  sahne.children.find(n => n.isDirectionalLight)?.shadow.mapSize.set(2048, 2048) // taslaktaki gibi: uzun modelde gölge keskin kalsın
  // Köşeler dönüş merkezine göre: model kutusu + döşeme (model kutuya yakın dolu; kutu köşesi ancak %1-2 fazla uzaklık verir)
  const KOSE = [kutu, zemin].flatMap(b => [0, 1, 2, 3, 4, 5, 6, 7].map(i => V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).sub(c)))
  const yon = V(0, 0, 0), sag = V(0, 0, 0), yuk = V(0, 0, 0), boyut = new THREE.Vector2()
  const uzaklik = (fi, F, tv) => {
    let en = 0
    for (let a = 0; a < 180; a++) { // 2° aralıkla tam tur
      const th = a * Math.PI / 90
      yon.setFromSphericalCoords(1, fi, th); sag.set(Math.cos(th), 0, -Math.sin(th)); yuk.crossVectors(yon, sag)
      for (const q of KOSE) { const z = q.dot(yon); en = Math.max(en, z + Math.abs(q.dot(sag)) / F, z + Math.abs(q.dot(yuk)) * 1.15 / tv) }
    }
    return en
  }
  const onceki = sahne.onBeforeRender
  sahne.onBeforeRender = function (renderer, s, cam, ...a) {
    sahne.onBeforeRender = onceki // yalnız ilk çizimde
    const uzat = cam.position.setLength
    cam.position.setLength = function (L) {
      const tv = Math.tan(rad(cam.fov) / 2), W = renderer.getSize?.(boyut).x
      // Kartlardan kalan yatay pay; kutu boyu okunamazsa sahne.js'in küre uzaklığından (L) geri bulunur
      const F = W ? Math.max(0.3, (W - 2 * ((W < 640 ? 52 : 196) + 40)) / W) * tv * cam.aspect : kure.radius / L
      const U = uzaklik(Math.acos(THREE.MathUtils.clamp(this.y / this.length(), -1, 1)), F, tv)
      if (U + 2 * kure.radius > cam.far) { cam.far = U + 2 * kure.radius; cam.updateProjectionMatrix() } // dar ve uzun sahnede model kırpılmasın
      return uzat.call(this, U)
    }
    cam.position.setFromSpherical(new THREE.Spherical(1, rad(68), rad(-32))).setLength(1).add(c)
    cam.lookAt(c); cam.updateMatrixWorld()
    onceki.call(this, renderer, s, cam, ...a)
  }
}

export default {
  ADLAR: MODEL_PARCALARI['yuruyen-merdiven'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 6.5, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' },
  arkada: yonArkasi(YON)
}
