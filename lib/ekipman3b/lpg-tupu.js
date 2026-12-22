// LPG tüp dolabı (iki adet 45 kg tüp, kollektörlü) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\lpg-tupu-bulgu-3b.html.
// Model: dolap ön yüzü +z, arkada bina duvarı (z < DZ); x sağa, y yukarı; ölçüler metre. Dolap kapakları taslaktaki gibi açık (içindeki parçalar ancak böyle görünür).
// Taslaktaki dikdörtgen beton zemin ve ilk açı (önden-soldan -28°) depolama rafındaki yöntemle korunur (aşağıda zeminVeKamera).
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): iki tüp de zincirle sarılı, topraklama kablosunun pabucu klemense bağlı,
// gaz kaçak dedektörü taban seviyesinde (yerden ~30 cm), menfez hem üst hem alt seviyede, söndürücü etiketi 2027.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Ölçüler (m). Dolap: x ±DX, arka DA, ön DO, üst DU; ön yüz +z. Tüpler: merkez x ±TX, z TZ; gövde yarıçapı R
const DX = 0.66, DA = -0.42, DO = 0.18, DU = 1.72
const TX = 0.3, TZ = -0.12, R = 0.185
const DZ = -0.45 // bina duvarının ön yüzü
const KY = 1.5, RY = 1.575, KZ = -0.33 // kollektör ve regülatör yüksekliği, arka duvara uzaklık
const ZY = 0.92, ZR = R + 0.012 // zincir yüksekliği, tüpü saran zincirin yarıçapı
const KDY = 0.3, KZ2 = DA + 0.035 // gaz kaçak dedektörü: yükseklik (taban seviyesi), arka panelden uzaklık
const GX = 0.95, GY2 = 1.95 // gaz hattının dolap dışındaki dikey kolu
const SX = -0.9, SZ = DZ + 0.1 // yangın söndürme cihazı
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). Menfez, hortum, söndürücü taslaktan;
// zincir sağ tüpün (taslakta sarkan) zincirinde, dedektör ve topraklama kusursuz modeldeki yerlerinde (dedektör aşağıda, pabuç klemenste).
const NOKTA = {
  zincir: [TX, ZY, TZ + ZR], hortum: [0.335, 1.388, -0.292], kacak_dedektoru: [0.025, KDY, KZ2 + 0.015], menfez: [-DX - 0.01, 1.4, TZ], topraklama: [DX + 0.018, 0.205, 0.05],
  sondurucu: [SX, 0.7, -0.268], dolap: [-0.35, DU - 0.06, DO], tup: [-TX, 0.7, TZ + R], tup_vanasi: [TX, 1.356, TZ + 0.032], kollektor: [0.03, KY - 0.02, KZ + 0.0275],
  regulator: [0.025, RY + 0.02, KZ + 0.0575], gaz_hatti: [GX, 1.7, KZ + 0.014], kesme_vanasi: [0.81, RY, KZ + 0.03], uyari_levhasi: [-0.84, 1.53, DZ + 0.011],
  pk_etiketi: [0.45, DU - 0.04, DO + 0.002]
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada. Taslaktaki gibi.
// Tüp vanası koruma halkasının içinde: üstten ve önden görünür. Gaz hattı ve kesme vanası dolabın sağında, dışarıda: önden ve sağdan görünür.
const YON = { hortum: [0, 0.4, 1], menfez: [-1, 0, 0], topraklama: [1, 0, 0.3], tup_vanasi: [0, 0.6, 1], gaz_hatti: [1, 0, 1], kesme_vanasi: [1, 0, 1] }

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const capraz = (x, y, s = 8) => `<path class="kus" d="M${x - s / 2} ${y - s / 2}l${s} ${s}M${x + s / 2} ${y - s / 2}l${-s} ${s}"/>`
const hortumCiz = d => `<path d="${d}" fill="none" stroke="#2b2f34" stroke-width="10" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#7b8189" stroke-width="5.4" stroke-linecap="round"/>`
const CIZIM = {
  dolap: `<path class="cz koyu" d="M24 12H76V17H24Z"/><rect class="cz dolu" x="28" y="17" width="44" height="71"/><path class="cz ince" d="M28 27H72"/>
    <rect class="cz" x="33" y="38" width="15" height="48" rx="5" fill="#fff"/><rect class="cz" x="52" y="38" width="15" height="48" rx="5" fill="#fff"/>
    <path class="cz dolu" d="M28 20L12 26V82L28 88Z"/><path class="cz dolu" d="M72 20L88 26V82L72 88Z"/><path class="cz ince" d="M15 31L25 28M15 35L25 32M75 28L85 31M75 32L85 35"/>
    <circle class="kus dolu" cx="17" cy="74" r="2.2"/><circle class="kus dolu" cx="22" cy="79" r="1.7"/><circle class="kus dolu" cx="82" cy="76" r="2"/>`,
  menfez: `<rect class="cz dolu" x="24" y="8" width="52" height="84"/><rect class="cz koyu" x="30" y="14" width="40" height="24"/><path class="cz" d="M30 18H70M30 24H70M30 30H70M30 36H70"/>
    <rect class="kus" x="30" y="70" width="40" height="16" rx="2" stroke-dasharray="3 2.5"/>${capraz(50, 78)}<path class="kus" d="M88 46V80M83 74L88 81L93 74"/>`,
  tup: `<rect class="cz koyu" x="40" y="8" width="20" height="13" rx="2"/><path class="cz dolu" d="M30 32Q30 22 42 21H58Q70 22 70 32V82Q70 86 66 86H34Q30 86 30 82Z"/><path class="cz" d="M33 86V93H67V86"/>
    <path class="kus" d="M34 70Q44 64 52 72" stroke-dasharray="3 2.5"/><circle class="kus dolu" cx="40" cy="76" r="2.3"/><circle class="kus dolu" cx="50" cy="79" r="1.8"/><circle class="kus dolu" cx="58" cy="75" r="2"/>`,
  tup_vanasi: `<rect class="cz dolu" x="10" y="84" width="80" height="10"/><rect class="cz koyu" x="40" y="68" width="20" height="16"/><rect class="cz dolu" x="34" y="48" width="32" height="20" rx="3"/>
    <rect class="cz dolu" x="66" y="52" width="18" height="10"/><path class="cz" d="M50 48V34"/><ellipse class="cz koyu" cx="50" cy="30" rx="20" ry="5"/>${damla(78, 72)}${damla(86, 80)}`,
  zincir: `<path class="cz koyu" d="M6 4H12V96H6Z"/><rect class="cz dolu" x="44" y="12" width="38" height="80" rx="10"/><circle class="cz" cx="20" cy="30" r="4.5" fill="#fff"/>
    <path class="cz kesik" d="M24 30Q60 42 82 34"/>${[0, 1, 2, 3, 4, 5].map(k => `<ellipse class="kus" cx="20" cy="${40 + k * 8}" rx="${k % 2 ? 1.4 : 2.8}" ry="4.2"/>`).join('')}<path class="kus" d="M20 86Q14 92 20 94"/>`,
  hortum: `${hortumCiz('M22 88Q22 52 48 42Q76 32 78 10')}<rect class="cz koyu" x="15" y="86" width="14" height="9" rx="2"/><rect class="cz koyu" x="71" y="5" width="14" height="9" rx="2"/>
    <path class="kus" d="M30 52 L36 58 L31 62 L38 68"/><path class="kus" d="M58 34 L63 42 L59 45 L65 50"/>`,
  kollektor: `<rect class="cz dolu" x="6" y="40" width="88" height="10"/><rect class="cz koyu" x="8" y="50" width="10" height="16"/><rect class="cz koyu" x="82" y="50" width="10" height="16"/>
    <rect class="cz dolu" x="34" y="30" width="32" height="30" rx="3" fill="#e9d9a8"/><circle class="cz" cx="50" cy="45" r="9" fill="#fff"/><path d="M41 45A9 9 0 0 1 59 45Z" fill="#1e8e5a"/>
    <path class="cz" d="M50 30V16"/>${damla(13, 76)}${damla(87, 78)}`,
  regulator: `<rect class="cz dolu" x="6" y="62" width="28" height="10"/><rect class="cz" x="66" y="62" width="28" height="10" fill="#f6d65a"/><rect class="cz koyu" x="34" y="56" width="32" height="22" rx="3"/>
    <ellipse class="cz dolu" cx="50" cy="44" rx="30" ry="10"/><rect class="cz koyu" x="46" y="24" width="8" height="10"/>${capraz(28, 86)}${damla(70, 88)}`,
  gaz_hatti: `<path d="M10 24H68Q80 24 80 36V92" fill="none" stroke="#2b2f34" stroke-width="12" stroke-linejoin="round"/><path d="M10 24H68Q80 24 80 36V92" fill="none" stroke="#f6d65a" stroke-width="7.5" stroke-linejoin="round"/>
    <circle class="kus dolu" cx="80" cy="58" r="2.4"/><circle class="kus dolu" cx="78" cy="68" r="1.8"/><circle class="kus dolu" cx="36" cy="24" r="2"/><path class="kus" d="M58 46H70M58 46V60H70" stroke-dasharray="3 2.5"/>`,
  kesme_vanasi: `<rect class="cz" x="6" y="54" width="88" height="11" fill="#f6d65a"/><rect class="cz dolu" x="36" y="46" width="28" height="26" rx="4" fill="#e9d9a8"/><path class="cz" d="M50 46V38"/>
    <rect class="cz" x="46" y="30" width="44" height="8" rx="3" fill="#f6d65a"/><rect class="kus" x="30" y="78" width="40" height="13" rx="2" stroke-dasharray="3 2.5"/>${capraz(50, 84.5, 7)}`,
  kacak_dedektoru: `<path class="cz koyu" d="M8 4H14V96H8Z"/><path class="cz ince" d="M14 92H94"/><rect class="cz dolu" x="14" y="12" width="28" height="34" rx="3" fill="#f7f7f5"/>
    <circle cx="28" cy="20" r="3" fill="#1e8e5a"/><path class="cz ince" d="M20 30H36M20 35H36M20 40H36"/>
    <rect class="kus" x="16" y="68" width="26" height="20" rx="3" stroke-dasharray="3 2.5"/><path class="kus" d="M62 20V80M56 74L62 81L68 74"/>`,
  topraklama: `<path class="cz ince" d="M6 70H94"/><rect class="cz" x="62" y="40" width="8" height="50" fill="#d9a06b"/><rect class="cz koyu" x="58" y="46" width="16" height="9"/>
    <path d="M10 14Q14 50 34 60Q40 63 46 66" fill="none" stroke="#2e8b3a" stroke-width="4.5" stroke-linecap="round"/><path d="M10 14Q14 50 34 60Q40 63 46 66" fill="none" stroke="#f2c200" stroke-width="4.5" stroke-dasharray="5 5"/>
    <circle class="kus" cx="53" cy="58" r="10" stroke-dasharray="3 2.5"/>`,
  uyari_levhasi: `<rect class="cz" x="12" y="22" width="76" height="56" rx="3" fill="#fff"/><rect class="cz koyu" x="12" y="22" width="76" height="14" rx="3"/><text class="olcu" x="50" y="55" style="font-size:15px">LPG</text>
    <path class="cz ince" d="M24 66H76M30 72H70"/><path class="kus" d="M20 76 L36 40 M36 78 L54 38 M54 78 L72 38 M70 76 L80 54" stroke-dasharray="3 2.5"/>`,
  sondurucu: `<rect class="cz dolu" x="36" y="30" width="28" height="60" rx="10"/><path class="cz koyu" d="M42 30V20H58V30Z"/><path class="cz" d="M58 18H76M50 20V12H72"/><path class="cz" d="M42 24Q22 32 28 74"/>
    <rect class="kus" x="40" y="50" width="20" height="18" rx="2"/><path class="kus" d="M44 56h12M44 62h8"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (galvaniz dolap, gri-mavi boyalı tüp, pirinç vana, siyah hortum, sarı gaz borusu) ----
const malzemeler = mat => ({
  dolap: mat('#cfd4d9', 0.55, 0.45), dolapIc: mat('#c3c8ce', 0.5, 0.5, { side: THREE.DoubleSide }), panjur: mat('#bfc5cb', 0.6, 0.4), bosluk: mat('#30353a', 0, 0.9),
  kaide: mat('#3a3f45', 0.3, 0.7), tup: mat('#8a9bab', 0.35, 0.4), tupIc: mat('#8a9bab', 0.35, 0.45, { side: THREE.DoubleSide }),
  pirinc: mat('#c99a35', 1, 0.28), siyah: mat('#1c1e21', 0.1, 0.6), kaucuk: mat('#26292d', 0, 0.85), boru: mat('#a7aeb5', 0.85, 0.35),
  sariBoru: mat('#f2c200', 0.2, 0.45), sariKol: mat('#f5b800', 0.1, 0.5), regulator: mat('#7a8a99', 0.4, 0.45), cinko: mat('#b9bfc6', 0.9, 0.3),
  bakir: mat('#c47a3e', 0.9, 0.3), duvar: mat('#e6e2da', 0, 0.92), beyaz: mat('#f4f4f2', 0, 0.5),
  levhaArka: mat('#9aa0a7', 0.5, 0.5), sondurucu: mat('#c62828', 0.3, 0.35), kilit: mat('#c9a13a', 0.9, 0.3), krom: mat('#dfe3e8', 1, 0.15), yesil: mat('#2ecc71', 0, 0.3, { emissive: '#1e8e5a' })
})

function modelKur(model, ekleSahne, M) {
  // Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (dolap içindeki küçük parçalar fark edilsin). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; hepsine siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }
  // Köşeli hat: noktalar arası çubuk + köşelerde küre dirsek
  function hat(noktalar, r, m) {
    const g = new THREE.Group()
    for (let k = 1; k < noktalar.length; k++) g.add(cubuk(noktalar[k - 1], noktalar[k], r, m))
    for (let k = 1; k < noktalar.length - 1; k++) g.add(mesh(new THREE.SphereGeometry(r * 1.25, 10, 8), m, noktalar[k]))
    return g
  }
  const grup = ([x, y, z], don, ...nesneler) => { const g = new THREE.Group(); g.position.set(x, y, z); if (don) g.rotation.set(...don); g.add(...nesneler); return g }
  const egri = (...p) => new THREE.CatmullRomCurve3(p.map(a => new THREE.Vector3(...a)))
  // Zincir: eğri boyunca birbirine dik dönen baklalar
  const bakla = new THREE.TorusGeometry(0.011, 0.0032, 4, 8).scale(1.5, 1, 1)
  const zincirHat = (e, n) => Array.from({ length: n }, (_, k) => {
    const t = k / (n - 1), m = new THREE.Mesh(bakla, M.cinko)
    m.position.copy(e.getPointAt(t)); m.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), e.getTangentAt(t)); if (k % 2) m.rotateX(Math.PI / 2)
    return m
  })

  zeminVeKamera(model)

  // ---- Bina duvarı (dolabın arkasında; gaz hattı buraya girer) ----
  ekle(null, mesh(yb(2.2, 2.05, 0.15, 0.01), M.duvar, [0, 1.025, DZ - 0.075]))

  // ---- Tüp dolabı: alt kaide, taban, yan / arka paneller, çatı, ön üst kuşak; iki kapak dışa açık; sağ kapakta kilit dili + asma kilit (açık, askıda) ----
  const DD = DO - DA, DM = (DO + DA) / 2
  const kapakta = (s, ...n) => grup([s * DX, 0.87, DO], [0, s < 0 ? rad(-100) : rad(100), 0], ...n) // s = -1 sol, +1 sağ; menteşe ön köşede, kanat ~100° dışa açık
  ekle('dolap', mesh(yb(1.24, 0.08, DD - 0.04, 0.01), M.kaide, [0, 0.04, DM]), mesh(yb(2 * DX, 0.02, DD, 0.005), M.dolap, [0, 0.09, DM]),
    ...[-1, 1].map(s => mesh(yb(0.02, DU - 0.08, DD, 0.005), M.dolap, [s * (DX - 0.01), (DU + 0.08) / 2, DM])),
    mesh(yb(2 * DX, DU - 0.08, 0.02, 0.005), M.dolapIc, [0, (DU + 0.08) / 2, DA + 0.01]),
    mesh(yb(2 * DX + 0.08, 0.03, DD + 0.08, 0.008), M.dolap, [0, DU + 0.015, DM + 0.02]),
    mesh(yb(2 * DX, 0.12, 0.02, 0.005), M.dolap, [0, DU - 0.06, DO - 0.01]),
    ...[-1, 1].map(s => kapakta(s, mesh(yb(0.64, 1.5, 0.022, 0.006), M.dolap, [-s * 0.32, 0, 0]))),
    kapakta(1, mesh(yb(0.03, 0.06, 0.012, 0.004), M.krom, [-0.62, 0, 0.018]),
      mesh(yb(0.045, 0.05, 0.02, 0.006), M.kilit, [-0.62, -0.07, 0.03]), mesh(new THREE.TorusGeometry(0.015, 0.004, 6, 14, Math.PI), M.krom, [-0.62, -0.045, 0.03])))
  // Menfez (panjur): koyu açıklık + eğik lameller. Üst ve alt seviyede: iki yan panelde ve iki kapakta (LPG havadan ağır, alttan da havalanır)
  const panjur = (n, w) => [mesh(new THREE.PlaneGeometry(w, n * 0.04), M.bosluk, [0, -(n - 1) * 0.02, 0.001]),
    ...Array.from({ length: n }, (_, k) => mesh(yb(w, 0.036, 0.006, 0.002), M.panjur, [0, -k * 0.04, 0.008], [rad(-35), 0, 0]))]
  ekle('menfez', ...[[1.48, 5, 0.56], [0.42, 4, -0.48]].flatMap(([y, n, ky]) => [-1, 1].flatMap(s => [
    grup([s * (DX + 0.001), y, TZ], [0, s * Math.PI / 2, 0], ...panjur(n, 0.36)),
    kapakta(s, grup([-s * 0.32, ky, 0.012], null, ...panjur(4, 0.44)))])))

  // ---- Tüpler (45 kg): taban halkası, gövde (bombeli alt / üst), koruma halkası (yaka; arkası açık) ----
  const YA = 0.16, KB = 0.06, YS = 1.1, YN = 1.22
  const prof = []
  for (let i = 0; i <= 10; i++) { const t = i / 10 * Math.PI / 2; prof.push(new THREE.Vector2(R * Math.sin(t), YA + KB - KB * Math.cos(t))) }
  for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI / 2; prof.push(new THREE.Vector2(0.04 + (R - 0.04) * Math.cos(t), YS + (YN - YS) * Math.sin(t))) }
  prof.push(new THREE.Vector2(0, YN))
  const govdeGeo = new THREE.LatheGeometry(prof, 40)
  for (const s of [-1, 1]) {
    ekle('tup', mesh(govdeGeo, M.tup, [s * TX, 0, TZ]),
      mesh(new THREE.CylinderGeometry(0.168, 0.168, 0.12, 36, 1, true), M.tupIc, [s * TX, 0.16, TZ]),
      mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.16, 32, 1, true, Math.PI + 0.55, 2 * Math.PI - 1.1), M.tupIc, [s * TX, 1.28, TZ]))
    // Tüp vanası: boyun, pirinç gövde, arkaya bakan çıkış, siyah el çarkı
    ekle('tup_vanasi', mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.05, 14), M.pirinc, [s * TX, 1.245, TZ]),
      mesh(yb(0.055, 0.05, 0.05, 0.006), M.pirinc, [s * TX, 1.29, TZ]),
      cubuk([s * TX, 1.29, TZ - 0.02], [s * TX, 1.29, TZ - 0.065], 0.011, M.pirinc),
      mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.04, 8), M.krom, [s * TX, 1.33, TZ]),
      mesh(new THREE.TorusGeometry(0.032, 0.006, 6, 20).rotateX(Math.PI / 2), M.siyah, [s * TX, 1.35, TZ]),
      mesh(yb(0.064, 0.008, 0.01, 0.002), M.siyah, [s * TX, 1.35, TZ]), mesh(yb(0.01, 0.008, 0.064, 0.002), M.siyah, [s * TX, 1.35, TZ]))
  }

  // ---- Sabitleme zinciri: arka paneldeki mapalar; iki tüp de önden sarılı, zincir uçları mapalara takılı ----
  const ZA = DA + 0.05
  const mapa = x => [cubuk([x, ZY, DA + 0.02], [x, ZY, ZA - 0.008], 0.005, M.cinko), mesh(new THREE.TorusGeometry(0.012, 0.0035, 6, 12).rotateY(Math.PI / 2), M.cinko, [x, ZY, ZA])]
  ekle('zincir', ...[-1, 1].flatMap(s => [...mapa(s * TX - 0.215), ...mapa(s * TX + 0.215),
    ...zincirHat(egri([s * TX - 0.215, ZY, ZA], [s * TX - ZR, ZY, TZ - 0.1], [s * TX - ZR, ZY, TZ], [s * TX - ZR * 0.7, ZY, TZ + ZR * 0.7], [s * TX, ZY, TZ + ZR],
      [s * TX + ZR * 0.7, ZY, TZ + ZR * 0.7], [s * TX + ZR, ZY, TZ], [s * TX + ZR, ZY, TZ - 0.1], [s * TX + 0.215, ZY, ZA]), 38)]))

  // ---- Yüksek basınç hortumları: tüp vanasından arkadaki kollektör girişine ----
  ekle('hortum', ...[-1, 1].map(s => new THREE.Mesh(new THREE.TubeGeometry(egri([s * TX, 1.29, TZ - 0.065], [s * TX, 1.31, TZ - 0.14], [s * (TX + 0.035), 1.385, KZ + 0.03], [s * 0.38, KY - 0.055, KZ]), 24, 0.009, 8), M.kaucuk)),
    ...[-1, 1].flatMap(s => [s * TX, s * 0.38].map((x, k) => mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.018, 6), M.pirinc, k ? [x, KY - 0.055, KZ] : [x, 1.29, TZ - 0.07], k ? null : [Math.PI / 2, 0, 0]))))

  // ---- Kollektör + otomatik değiştirici (ortada, kırmızı / yeşil gösterge camı) ----
  const gostergeDoku = tuvalDoku(64, 64, c => {
    c.fillStyle = '#fff'; c.beginPath(); c.arc(32, 32, 31, 0, Math.PI * 2); c.fill()
    c.fillStyle = '#1e8e5a'; c.beginPath(); c.arc(32, 32, 24, Math.PI, 0); c.fill(); c.fillStyle = '#9aa0a7'; c.beginPath(); c.arc(32, 32, 24, 0, Math.PI); c.fill()
  })
  ekle('kollektor', cubuk([-0.38, KY, KZ], [0.38, KY, KZ], 0.012, M.boru),
    ...[-1, 1].map(s => cubuk([s * 0.38, KY, KZ], [s * 0.38, KY - 0.045, KZ], 0.011, M.boru)),
    ...[-0.22, 0.22].map(x => mesh(yb(0.03, 0.03, Math.abs(KZ - DA) - 0.02, 0.004), M.cinko, [x, KY, (KZ + DA) / 2])),
    mesh(yb(0.085, 0.065, 0.055, 0.008), M.pirinc, [0, KY, KZ]),
    mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 20).rotateX(Math.PI / 2), M.siyah, [0, KY, KZ + 0.035]),
    mesh(new THREE.CircleGeometry(0.024, 20), new THREE.MeshStandardMaterial({ map: gostergeDoku, roughness: 0.4 }), [0, KY, KZ + 0.0455]),
    cubuk([0, KY + 0.03, KZ], [0, RY - 0.03, KZ], 0.01, M.boru))

  // ---- Regülatör: değiştiricinin üstünde, önü dönük diyafram ----
  ekle('regulator', mesh(yb(0.07, 0.05, 0.05, 0.008), M.regulator, [0, RY, KZ]), mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.035, 26).rotateX(Math.PI / 2), M.regulator, [0, RY, KZ + 0.04]),
    mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.02, 10).rotateX(Math.PI / 2), M.siyah, [0, RY, KZ + 0.067]))

  // ---- Gaz hattı: regülatörden sağa, dolap yanından dışarı, yukarı ve duvara; duvar geçiş flanşı, kelepçe ----
  ekle('gaz_hatti', hat([[0.035, RY, KZ], [GX, RY, KZ], [GX, GY2, KZ], [GX, GY2, DZ]], 0.014, M.sariBoru),
    mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 16).rotateY(Math.PI / 2), M.kaucuk, [DX, RY, KZ]),
    mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 16).rotateX(Math.PI / 2), M.sariBoru, [GX, GY2, DZ + 0.006]),
    mesh(yb(0.035, 0.025, Math.abs(KZ - DZ), 0.004), M.cinko, [GX, 1.78, (KZ + DZ) / 2]))
  // ---- Ana kesme vanası (dolap dışında, yatay hatta): pirinç gövde, sarı kol (hatta paralel = açık) ----
  ekle('kesme_vanasi', mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.07, 14).rotateZ(Math.PI / 2), M.pirinc, [0.81, RY, KZ]),
    mesh(new THREE.SphereGeometry(0.03, 14, 10), M.pirinc, [0.81, RY, KZ]),
    mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.04, 8), M.krom, [0.81, RY + 0.045, KZ]),
    mesh(yb(0.13, 0.012, 0.024, 0.005), M.sariKol, [0.855, RY + 0.068, KZ]))

  // ---- Gaz kaçak dedektörü: arka panelde, iki tüpün arasında taban seviyesinde; yeşil ışık, kablo kanalı sola ve tavana ----
  ekle('kacak_dedektoru', mesh(yb(0.085, 0.12, 0.03, 0.006), M.beyaz, [0, KDY, KZ2]),
    mesh(new THREE.SphereGeometry(0.006, 8, 6), M.yesil, [0, KDY + 0.035, KZ2 + 0.016]),
    ...[-0.02, -0.035, -0.05].map(y => mesh(yb(0.05, 0.005, 0.002, 0.001), M.siyah, [0, KDY + y, KZ2 + 0.016])),
    hat([[-0.04, KDY + 0.04, KZ2 - 0.005], [-0.6, KDY + 0.04, KZ2 - 0.005], [-0.6, DU - 0.01, KZ2 - 0.005]], 0.007, M.beyaz))

  // ---- Topraklama: dolap sağ yanında klemens, yeşil-sarı kablonun pabucu klemense cıvatalı; kablo bakır kazığa kelepçeli ----
  const kabloDoku = tuvalDoku(32, 4, c => { c.fillStyle = '#2e8b3a'; c.fillRect(0, 0, 16, 4); c.fillStyle = '#f2c200'; c.fillRect(16, 0, 16, 4) })
  kabloDoku.wrapS = kabloDoku.wrapT = THREE.RepeatWrapping; kabloDoku.repeat.set(30, 1)
  ekle('topraklama', mesh(yb(0.012, 0.05, 0.04, 0.003), M.cinko, [DX + 0.006, 0.22, 0.05]), mesh(yb(0.006, 0.035, 0.024, 0.003), M.cinko, [DX + 0.015, 0.215, 0.05]),
    mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.02, 6).rotateZ(Math.PI / 2), M.krom, [DX + 0.016, 0.22, 0.05]),
    new THREE.Mesh(new THREE.TubeGeometry(egri([1.02, 0.09, 0.24], [0.98, 0.04, 0.22], [0.88, 0.03, 0.16], [0.76, 0.08, 0.09], [0.69, 0.17, 0.055], [DX + 0.016, 0.198, 0.05]), 32, 0.008, 6),
      new THREE.MeshStandardMaterial({ map: kabloDoku, roughness: 0.6 })),
    mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 10), M.bakir, [1.02, 0.07, 0.24]), mesh(yb(0.04, 0.03, 0.03, 0.005), M.cinko, [1.02, 0.1, 0.24]))

  // ---- Uyarı levhası (duvarda, dolabın solunda) ----
  const levhaDoku = tuvalDoku(512, 340, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d32f2f'; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12)
    c.fillStyle = '#d32f2f'; c.fillRect(6, 6, w - 12, 86); c.fillStyle = '#fff'; c.font = '800 64px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TEHLİKE', w / 2, 52)
    c.fillStyle = '#1f2328'; c.font = '900 92px Segoe UI, Arial'; c.fillText('LPG', w / 2 + 60, 152)
    c.fillStyle = '#1f2328'; c.fillRect(86, 146, 60, 14); c.fillStyle = '#bdbdbd'; c.fillRect(136, 146, 10, 14)
    c.strokeStyle = '#d32f2f'; c.lineWidth = 12; c.beginPath(); c.arc(116, 153, 50, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(81, 118); c.lineTo(151, 188); c.stroke()
    c.fillStyle = '#1f2328'; c.font = '800 40px Segoe UI, Arial'; c.fillText('SİGARA İÇMEK', w / 2, 250); c.fillText('YASAKTIR', w / 2, 298)
  })
  ekle('uyari_levhasi', mesh(yb(0.42, 0.28, 0.01, 0.004), M.levhaArka, [-0.88, 1.5, DZ + 0.005]),
    mesh(new THREE.PlaneGeometry(0.4, 0.265), new THREE.MeshStandardMaterial({ map: levhaDoku, roughness: 0.5 }), [-0.88, 1.5, DZ + 0.011]))

  // ---- Yangın söndürme cihazı (KKT, duvarda askıda): askı, gövde, başlık, tetik, hortum, etiket (bakım 2027) ----
  const etiketDoku = tuvalDoku(128, 160, (c, w) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, 160); c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '800 26px Segoe UI, Arial'; c.fillText('KKT', w / 2, 38); c.fillText('6 kg', w / 2, 72)
    c.fillStyle = '#d32f2f'; c.fillRect(10, 96, w - 20, 50); c.fillStyle = '#fff'; c.font = '700 22px Segoe UI, Arial'; c.fillText('2027', w / 2, 130)
  })
  ekle('sondurucu', mesh(yb(0.08, 0.14, 0.012, 0.003), M.cinko, [SX, 0.92, DZ + 0.006]),
    mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.4, 24), M.sondurucu, [SX, 0.66, SZ]), mesh(new THREE.SphereGeometry(0.08, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.sondurucu, [SX, 0.86, SZ]),
    mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.06, 12), M.siyah, [SX, 0.95, SZ]), mesh(yb(0.1, 0.012, 0.022, 0.004), M.krom, [SX + 0.04, 0.985, SZ]),
    new THREE.Mesh(new THREE.TubeGeometry(egri([SX - 0.03, 0.93, SZ], [SX - 0.12, 0.85, SZ + 0.02], [SX - 0.11, 0.6, SZ + 0.03], [SX - 0.09, 0.5, SZ + 0.05]), 16, 0.009, 6), M.siyah),
    mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.06, 10), M.siyah, [SX - 0.09, 0.47, SZ + 0.05]),
    mesh(new THREE.PlaneGeometry(0.08, 0.1), new THREE.MeshStandardMaterial({ map: etiketDoku, roughness: 0.5 }), [SX, 0.66, SZ + 0.081]))

  // ---- Periyodik kontrol etiketi (dolabın ön üst kuşağında) ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.045, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [0.45, DU - 0.06, DO + 0.002]))
}

// ---- Beton zemin (taslaktaki dikdörtgen platform) ve ilk açı (önden-soldan -28°) ----
// sahne.js'in yuvarlak platformu kapalı (platform.olcek 0); döşeme sahneye eklenir, modelin sınır kutusuna girmez, yokEt sahneyle birlikte siler.
// shortcut: sahne.js'te dikdörtgen platform ve ilk kamera açısı seçeneği yok; açı sahnenin ilk onBeforeRender'ında veriliyor (kartlar görünmeden yerine kayar). Seçenek eklenirse oraya taşınmalı.
function zeminVeKamera(model) {
  const sahne = model.parent // sahne.js modeli sahneye ekleyip modelKur'u çağırır; sahnesiz yalnız model kurulur
  if (!sahne) return
  const zemin = mesh(yb(2.4, 0.06, 1.5, 0.02), new THREE.MeshStandardMaterial({ color: '#d6d4cd', roughness: 0.95 }), [0, -0.03, 0.15])
  zemin.receiveShadow = true
  sahne.add(zemin)
  sahne.onBeforeRender = (_, __, cam) => {
    delete sahne.onBeforeRender // yalnız ilk çizimde
    const merkez = new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3())
    const k = new THREE.Spherical().setFromVector3(cam.position.clone().sub(merkez))
    k.theta = rad(-28)
    cam.position.setFromSpherical(k).add(merkez)
    cam.lookAt(merkez)
    cam.updateMatrixWorld()
  }
}

export default {
  ADLAR: MODEL_PARCALARI['lpg-tupu'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.4, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
