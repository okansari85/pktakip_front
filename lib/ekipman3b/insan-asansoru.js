// İnsan asansörü (makine daireli, halatlı; kuyu kesit görünümü) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\insan-asansoru-bulgu-3b.html.
// Model: kuyu x [-0.91, 0.91], z [-0.86, 0.86] (önde kat kapısı +z), kabin zemin katta; ölçüler metre, şematik. Taslaktaki kadraj (dönüş eksenini saran silindir)
// ve ilk bakış açısı (önden-soldan) korunur (aşağıda). Taslaktan farkı: ışık ortak sahnenin; model kusursuz (kabin üstü korkuluk tam, kuyu dibi stop butonu var).
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mat, mesh, tuvalDoku, yb, yonArkasi } from './yardimci'

// Asansör ölçüleri (m, şematik): kuyu dibi zemini, zemin kat (kabin tabanı) seviyesi, kuyu tavanı (makine dairesi döşemesi)
const DIP = 0.03, KAT = 0.5, TAVAN = 3.5, MD = TAVAN + 0.08
// Kabin: x [-0.65, 0.45], z [-0.5, 0.6]; kapı açıklığı x [-0.5, 0.3]
const KX = -0.1, KZ = 0.05, KG = 1.1, KD = 1.1, KY = 1.75
const KU = KAT + KY // kabin tavanı
const KK = KU + 0.04, KK1 = KK + 0.42 // kabin üstü korkuluk alt / üst
const AX = 0.66, AZ = -0.1, AA = 2.35, AU = 3.2 // karşı ağırlık
const MX = 0.25, MY = MD + 0.26, KSR = 0.2 // kasnak ekseni ve yarıçapı (ekseni z)
const RX = -0.66, RZ = -0.63, RY = MD + 0.18 // hız regülatörü
const rad = THREE.MathUtils.degToRad
const XEKSEN = [0, 0, Math.PI / 2], ZEKSEN = [Math.PI / 2, 0, 0]

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  kapi_kilidi: [0.17, 2.18, 0.74], alarm: [0.415, 1.02, -0.1], acil_aydinlatma: [0.414, 2.15, -0.32], halat: [-0.025, 3.2, 0.05], kuyu_dibi: [-0.79, 0.64, 0.3],
  kabin_ustu_korkuluk: [-0.62, 2.6, -0.47], ray: [-0.76, 1.2, 0.056], kabin: [-0.1, 1.5, -0.48], kabin_kapisi: [-0.35, 2.36, 0.6], kat_kapisi: [-0.4, 1.3, 0.795],
  kabin_paneli: [0.419, 1.24, -0.1], karsi_agirlik: [0.715, 2.83, -0.1], makine: [0.35, 3.92, 0.11], fren: [0.435, 3.98, -0.15], kumanda_panosu: [-0.72, 3.8, 0.7],
  regulator: [RX, RY + 0.085, RZ], tampon: [-0.38, 0.154, KZ + 0.054], pk_etiketi: [-0.7, 1.52, 0.862]
}

// Noktanın baktığı yön (yüzey normali): kamera bu yüzün gerisindeyse nokta arkada (soluk). Kabin içi panel / alarm / lamba sağ iç duvarda, kabine (-x) bakar.
// Listede olmayanlar her açıdan görünür (kuyu duvarları yarı saydam): raylar, kabin, korkuluk, karşı ağırlık, makine dairesi, tamponlar, kuyu dibi.
const YON = {
  kabin_kapisi: [0, 0, 1], kat_kapisi: [0, 0, 1], kapi_kilidi: [0, 0, 1], kumanda_panosu: [0, 0, 1], pk_etiketi: [0, 0, 1],
  kabin_paneli: [-1, 0, 0], alarm: [-1, 0, 0], acil_aydinlatma: [-1, 0, 0]
}
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const CIZIM = {
  makine: `<rect class="cz koyu" x="8" y="80" width="84" height="8"/><rect class="cz dolu" x="10" y="36" width="40" height="44" rx="5"/><path class="cz ince" d="M18 44V72M26 44V72M34 44V72M42 44V72"/>
    <rect class="cz koyu" x="24" y="28" width="12" height="8"/><path class="cz" d="M50 52H56"/><circle class="cz dolu" cx="72" cy="52" r="18"/><circle class="cz ince" cx="72" cy="52" r="13"/><circle class="cz koyu" cx="72" cy="52" r="5"/>
    <path class="kus" d="M14 76Q30 84 46 76" stroke-dasharray="3 2"/>${damla(26, 94)}${damla(36, 96)}`,
  fren: `<circle class="cz dolu" cx="50" cy="58" r="20"/><circle class="cz koyu" cx="50" cy="58" r="5"/>
    <rect class="cz koyu" x="16" y="30" width="8" height="58" rx="2"/><rect class="cz koyu" x="76" y="30" width="8" height="58" rx="2"/>
    <path class="cz dolu" d="M24 46Q29 58 24 70H28Q33 58 28 46Z"/><path class="cz dolu" d="M76 46Q71 58 76 70H72Q67 58 72 46Z"/>
    <path class="cz" d="M20 24H80"/><path class="cz ince" d="M58 18L61 30L64 18L67 30L70 18"/><rect class="cz koyu" x="38" y="12" width="14" height="14" rx="2"/>
    <path class="kus" d="M31 46Q36 58 31 70" stroke-dasharray="3 2"/><path class="kus" d="M69 46Q64 58 69 70" stroke-dasharray="3 2"/>`,
  kumanda_panosu: `<rect class="cz dolu" x="20" y="10" width="50" height="80" rx="3"/><path class="cz ince" d="M45 14V86"/>
    <rect class="cz koyu" x="38" y="44" width="4" height="12" rx="1"/><path class="cz ince" d="M26 20H38M26 24H38M26 28H38"/>
    <circle class="cz" cx="58" cy="20" r="3" fill="#2e9d5b"/><circle class="cz" cx="58" cy="30" r="3" fill="#f2b200"/>
    <path class="kus" d="M70 12L86 20V82L70 88" stroke-dasharray="3 2"/>`,
  regulator: `<path class="cz" d="M32 36V96M68 36V96"/><rect class="cz koyu" x="26" y="58" width="48" height="8"/>
    <circle class="cz dolu" cx="50" cy="36" r="18"/><circle class="cz koyu" cx="50" cy="36" r="5"/><path class="cz ince" d="M50 20V52M34 36H66"/>
    <circle class="kus" cx="80" cy="16" r="8" stroke-dasharray="3 2.5"/><path class="kus" d="M76 12l8 8M84 12l-8 8"/>`,
  halat: `<rect class="cz dolu" x="38" y="4" width="24" height="92" rx="4"/>${Array.from({ length: 11 }, (_, i) => `<path class="cz ince" d="M38 ${12 + i * 8}L62 ${4 + i * 8}"/>`).join('')}
    <path class="kus" d="M62 40l12-6M62 45l14 1M62 50l10 8M38 62l-12-5M38 67l-10 8"/><circle class="kus" cx="50" cy="54" r="22" stroke-dasharray="3 2.5"/>`,
  kabin: `<path class="cz dolu" d="M18 20H64V90H18Z"/><path class="cz koyu" d="M64 20L82 10V80L64 90Z"/><path class="cz dolu" d="M18 20L36 10H82L64 20Z"/>
    <path class="cz ince" d="M28 28H54V90M28 28V90M41 28V90"/><path class="kus" d="M22 76L30 70L34 76L42 68"/>`,
  kabin_kapisi: `<rect class="cz dolu" x="12" y="14" width="76" height="76"/><rect class="cz koyu" x="10" y="8" width="80" height="8"/>
    <rect class="cz dolu" x="16" y="18" width="28" height="70"/><rect class="cz dolu" x="56" y="18" width="28" height="70"/><rect class="cz koyu" x="12" y="88" width="76" height="5"/>
    <path class="kus" d="M44 22V84M56 22V84" stroke-dasharray="3 2"/>`,
  kat_kapisi: `<rect class="cz" x="6" y="8" width="88" height="88" fill="#ece8df"/><rect class="cz koyu" x="22" y="16" width="56" height="80"/>
    <rect class="cz dolu" x="26" y="20" width="22" height="76"/><rect class="cz dolu" x="52" y="20" width="22" height="76"/><rect class="cz dolu" x="82" y="46" width="6" height="12" rx="1"/>
    <path class="kus" d="M30 60q6-4 10 2q-4 6-10-2Z"/><path class="kus" d="M28 72L44 52"/>`,
  kapi_kilidi: `<rect class="cz dolu" x="12" y="44" width="48" height="28" rx="3"/><circle class="cz koyu" cx="24" cy="58" r="4"/><circle class="cz koyu" cx="48" cy="58" r="4"/>
    <path class="cz" d="M60 52H78V40H86V64H78V58H60"/><path class="cz koyu" d="M68 72V86H84V78"/>
    <path class="kus" d="M24 54Q36 24 48 54"/><circle class="kus dolu" cx="24" cy="54" r="2.6"/><circle class="kus dolu" cx="48" cy="54" r="2.6"/>`,
  kabin_paneli: `<rect class="cz dolu" x="32" y="6" width="36" height="88" rx="3"/><rect class="cz" x="38" y="12" width="24" height="10" rx="1" fill="#2b2f34"/>
    ${[30, 42, 54, 66].flatMap(y => [44, 56].map(x => `<circle class="cz" cx="${x}" cy="${y}" r="4" fill="#fff"/>`)).join('')}<circle class="cz" cx="50" cy="82" r="5.5" fill="#ffc107"/>
    <circle class="kus" cx="56" cy="54" r="7.5" stroke-dasharray="3 2"/>`,
  alarm: `<circle class="cz" cx="48" cy="50" r="30" fill="#ffc107"/><circle class="cz ince" cx="48" cy="50" r="24"/>
    <path class="cz" d="M38 58V46Q38 36 48 36Q58 36 58 46V58Z" fill="#fff"/><path class="cz" d="M35 58H61M45 62Q48 66 51 62"/>
    <path class="kus" d="M18 80L78 20"/><path class="kus" d="M84 40Q90 50 84 60M90 34Q98 50 90 66" stroke-dasharray="3 2.5"/>`,
  acil_aydinlatma: `<path class="cz" d="M8 22H92"/><path class="cz ince" d="M14 22l-6-8M30 22l-6-8M46 22l-6-8M62 22l-6-8M78 22l-6-8M94 22l-6-8"/>
    <rect class="kus" x="22" y="26" width="56" height="20" rx="4" stroke-dasharray="4 3"/><path class="cz kesik" d="M34 52L28 66M50 52V68M66 52L72 66"/>
    <path class="kus" d="M40 72l18 18M58 72l-18 18"/>`,
  kabin_ustu_korkuluk: `<path class="cz dolu" d="M8 70L56 84L92 66L44 54Z"/><path class="cz" d="M44 54V30M68 60V36M92 66V42M74 75V51M56 84V60"/>
    <path class="cz" d="M44 30L92 42L56 60M44 42L92 54L56 72"/><path class="kus" d="M8 46L44 30M8 58L44 42M8 70V46" stroke-dasharray="3 2.5"/>`,
  ray: `<path class="cz ince" d="M10 4V96"/><rect class="cz koyu" x="40" y="4" width="8" height="92"/><rect class="cz dolu" x="48" y="4" width="20" height="92"/>
    <rect class="cz dolu" x="12" y="24" width="28" height="8"/><rect class="cz koyu" x="34" y="20" width="10" height="16"/>
    <rect class="kus" x="12" y="66" width="28" height="8" stroke-dasharray="3 2"/><path class="kus" d="M20 52l8 8M28 52l-8 8"/>`,
  karsi_agirlik: `<path class="cz" d="M44 4V14M50 4V14M56 4V14"/><rect class="cz koyu" x="28" y="14" width="6" height="80"/><rect class="cz koyu" x="66" y="14" width="6" height="80"/>
    <rect class="cz koyu" x="28" y="14" width="44" height="8"/><rect class="cz koyu" x="28" y="86" width="44" height="8"/>
    ${[24, 34, 44, 54, 64, 74].map(y => `<rect class="cz dolu" x="35" y="${y}" width="30" height="9"/>`).join('')}<rect class="kus" x="42" y="44" width="30" height="9" stroke-dasharray="3 2"/>`,
  tampon: `<rect class="cz koyu" x="24" y="86" width="52" height="8"/><rect class="cz dolu" x="45" y="34" width="10" height="52"/>
    <path class="cz" d="M34 82L66 76L34 70L66 64L34 58L66 52L34 46L66 40L34 34"/><rect class="cz koyu" x="32" y="24" width="36" height="10" rx="3"/>
    <circle class="kus dolu" cx="40" cy="64" r="2.6"/><circle class="kus dolu" cx="60" cy="50" r="2.2"/><circle class="kus dolu" cx="56" cy="72" r="2"/><path class="kus" d="M28 44Q50 36 72 44V78Q50 86 28 78Z" stroke-dasharray="3 2.5"/>`,
  kuyu_dibi: `<path class="cz" d="M6 90H94"/><path class="cz" d="M20 26V90M38 26V90"/>${[38, 50, 62, 74].map(y => `<path class="cz" d="M20 ${y}H38"/>`).join('')}
    <rect class="cz" x="56" y="34" width="28" height="32" rx="3" fill="#ffc107"/><circle class="kus" cx="70" cy="50" r="8" stroke-dasharray="3 2.5"/><path class="kus" d="M66 46l8 8M74 46l-8 8"/>`,
  pk_etiketi: `<rect class="cz" x="26" y="14" width="48" height="72" rx="3" fill="#fff"/><path d="M26 34V17Q26 14 29 14H71Q74 14 74 17V34Z" fill="#1e8e5a"/>
    <text x="50" y="28" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" font-family="Segoe UI, Arial">P.K.</text>
    <text x="50" y="56" text-anchor="middle" font-size="11" font-weight="800" fill="#1e8e5a" font-family="Segoe UI, Arial">YEŞİL</text><text x="50" y="74" text-anchor="middle" font-size="10" font-weight="700" fill="#1e8e5a" font-family="Segoe UI, Arial">2027</text>
    <path class="kus" d="M20 88L80 12"/>`
}

// ---- Malzemeler (yarı saydam beton kuyu, paslanmaz kabin ve kapılar, çelik ray ve halat, boyalı makine) ----
const malzemeler = mat => ({
  beton: mat('#c9c3b7', 0, 0.95, { transparent: true, opacity: 0.2, depthWrite: false }), zemin: mat('#dcd8ce', 0, 0.9), dosem: mat('#e9e5dc', 0, 0.85),
  inox: mat('#c4cad0', 0.85, 0.28), kapi: mat('#b3bac2', 0.85, 0.32), taban: mat('#3a3d42', 0.1, 0.7), celik: mat('#4a5058', 0.5, 0.5),
  ray: mat('#6b727a', 0.6, 0.4), halat: mat('#8d9298', 0.8, 0.4), motor: mat('#3e6a8a', 0.3, 0.45), kasnak: mat('#55595f', 0.7, 0.4),
  pano: mat('#bfc5cc', 0.2, 0.5), siyah: mat('#1c1e21', 0.1, 0.6), krom: mat('#dfe3e8', 1, 0.15), sari: mat('#f2b200', 0.1, 0.45),
  agirlik: mat('#5a5f66', 0.4, 0.6), cerceve: mat('#2f3338', 0.4, 0.5), yay: mat('#e0b000', 0.3, 0.45), panel: mat('#8f969d', 0.9, 0.25),
  isik: mat('#ffffff', 0, 0.3, { emissive: '#fff8e0', emissiveIntensity: 0.6 }), kirmiziDugme: mat('#b71c1c', 0.1, 0.4)
})

const kt = (w, h, d, p, m) => mesh(new THREE.BoxGeometry(w, h, d), m, p)

function modelKur(model, ekle, M) {
  // Yarı saydam duvar (kesit görünüm): gölge düşürmez (saydam), kenarları ince çizgi
  const kenarMat = new THREE.LineBasicMaterial({ color: '#9b968b' })
  const duvar = (w, h, d, p) => {
    const g = new THREE.BoxGeometry(w, h, d), e = new THREE.LineSegments(new THREE.EdgesGeometry(g), kenarMat)
    e.position.set(...p); ekle(null, mesh(g, M.beton, p), e)
  }

  // ---- Kuyu: kuyu dibi döşemesi, yan ve arka duvar, ön duvar yalnız kat kapısı çevresinde (kesik), zemin kat döşemesi, makine dairesi döşemesi ----
  ekle(null, kt(1.82, DIP, 1.72, [0, DIP / 2, 0], M.zemin))
  duvar(0.06, TAVAN, 1.72, [-0.88, TAVAN / 2, 0]); duvar(0.06, TAVAN, 1.72, [0.88, TAVAN / 2, 0]); duvar(1.82, TAVAN, 0.06, [0, TAVAN / 2, -0.83])
  duvar(0.36, 2.75, 0.06, [-0.73, 1.375, 0.83]); duvar(0.56, 2.75, 0.06, [0.63, 1.375, 0.83]); duvar(0.9, 0.5, 0.06, [-0.1, 2.5, 0.83]); duvar(0.9, KAT, 0.06, [-0.1, KAT / 2, 0.83])
  ekle(null, kt(1.82, KAT, 0.34, [0, KAT / 2, 1.03], M.dosem))
  const tavan = kt(1.82, 0.08, 1.72, [0, TAVAN + 0.04, 0], M.zemin)
  ekle(null, tavan); tavan.castShadow = false // kuyunun içini karartmasın

  // ---- Kılavuz raylar (T profil): kabin rayları iki yanda, karşı ağırlık rayları sağda ----
  const ray = (x, z, yon, eksen) => {
    const H = TAVAN - DIP, y = DIP + H / 2
    return eksen === 'x' ? [kt(0.012, H, 0.08, [x, y, z], M.ray), kt(0.05, H, 0.012, [x + yon * 0.031, y, z], M.ray)]
      : [kt(0.08, H, 0.012, [x, y, z], M.ray), kt(0.012, H, 0.05, [x, y, z + yon * 0.031], M.ray)]
  }
  ekle('ray', ...ray(-0.79, KZ, 1, 'x'), ...ray(0.555, KZ, -1, 'x'), ...ray(0.66, -0.44, 1, 'z'), ...ray(0.66, 0.24, -1, 'z'))

  // ---- Kabin (paslanmaz): taban, arka ve sağ duvar, tavan, ön dönüş panelleri; sol duvar kesitte kaldırıldı ----
  ekle('kabin', kt(KG, 0.06, KD, [KX, KAT - 0.03, KZ], M.taban), kt(KG, KY, 0.02, [KX, KAT + KY / 2, KZ - KD / 2 + 0.01], M.inox),
    kt(0.02, KY, KD, [KX + KG / 2 - 0.01, KAT + KY / 2, KZ], M.inox), kt(KG + 0.02, 0.04, KD + 0.02, [KX, KU + 0.02, KZ], M.inox),
    kt(0.15, KY, 0.02, [-0.575, KAT + KY / 2, 0.59], M.inox), kt(0.15, KY, 0.02, [0.375, KAT + KY / 2, 0.59], M.inox), kt(0.8, 0.05, 0.02, [KX, 2.225, 0.59], M.inox))
  ekle(null, cubuk([-0.5, 1.4, -0.43], [0.3, 1.4, -0.43], 0.012, M.krom), cubuk([-0.45, 1.4, -0.43], [-0.45, 1.4, -0.48], 0.008, M.krom), cubuk([0.25, 1.4, -0.43], [0.25, 1.4, -0.48], 0.008, M.krom))
  // Kabin askı çerçevesi (dikmeler, üst ve alt kiriş), kılavuz pabuçları, halat bağlantıları
  ekle(null, kt(0.04, 2.1, 0.1, [-0.69, 1.43, KZ], M.celik), kt(0.04, 2.1, 0.1, [0.47, 1.43, KZ], M.celik), kt(1.22, 0.07, 0.1, [KX, 2.46, KZ], M.celik), kt(1.22, 0.06, 0.1, [KX, 0.41, KZ], M.celik),
    ...[[-0.72, 0.45], [-0.72, 2.42], [0.5, 0.45], [0.5, 2.42]].map(([x, y]) => kt(0.05, 0.07, 0.08, [x, y, KZ], M.siyah)),
    ...[-0.045, -0.015, 0.015, 0.045].map(o => cubuk([KX, 2.49, KZ + o], [KX, 2.58, KZ + o], 0.009, M.krom)))

  // ---- Kabin kapısı (otomatik, iki kanat ortadan açılır, yarı açık) + kapı operatörü + eşik ----
  ekle('kabin_kapisi', kt(0.4, 1.7, 0.02, [-0.47, KAT + 0.85, 0.57], M.kapi), kt(0.4, 1.7, 0.02, [0.27, KAT + 0.85, 0.57], M.kapi),
    kt(1.0, 0.08, 0.1, [KX, 2.34, 0.55], M.celik), kt(0.8, 0.012, 0.06, [KX, KAT + 0.006, 0.62], M.krom))

  // ---- Kat kapısı (zemin kat, iki kanat yarı açık) + kasa + eşik + kanat askı rayı ----
  ekle('kat_kapisi', kt(0.4, 1.7, 0.02, [-0.47, KAT + 0.85, 0.785], M.kapi), kt(0.4, 1.7, 0.02, [0.27, KAT + 0.85, 0.785], M.kapi),
    kt(0.05, 1.75, 0.07, [-0.525, KAT + 0.875, 0.83], M.inox), kt(0.05, 1.75, 0.07, [0.325, KAT + 0.875, 0.83], M.inox), kt(0.9, 0.05, 0.07, [KX, 2.225, 0.83], M.inox),
    kt(0.8, 0.012, 0.1, [KX, KAT + 0.006, 0.84], M.krom), kt(1.3, 0.07, 0.04, [KX, 2.29, 0.775], M.celik))
  // Kapı kilidi: askı rayının altında kilit kutusu + kanca
  ekle('kapi_kilidi', mesh(yb(0.1, 0.07, 0.03, 0.006), M.siyah, [0.17, 2.18, 0.755]), kt(0.03, 0.05, 0.02, [0.1, 2.17, 0.752], M.sari))
  // Kat butonu (kapının sağında)
  ekle(null, mesh(yb(0.07, 0.14, 0.008, 0.003), M.inox, [0.5, 1.35, 0.864]), mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.01, 16), M.krom, [0.5, 1.35, 0.87], ZEKSEN))

  // ---- Kabin içi kumanda paneli (sağ iç duvarın ortası; kesitten görünsün): kat göstergesi, 8 kat düğmesi; altta sarı alarm butonu ----
  ekle('kabin_paneli', mesh(yb(0.012, 0.6, 0.2, 0.004), M.panel, [0.425, 1.25, -0.1]), kt(0.004, 0.06, 0.12, [0.418, 1.48, -0.1], M.siyah),
    ...[1.36, 1.28, 1.2, 1.12].flatMap(y => [-0.15, -0.05].map(z => mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.008, 14), M.krom, [0.417, y, z], XEKSEN))))
  ekle('alarm', mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.01, 18), M.sari, [0.416, 1.02, -0.1], XEKSEN))
  // Acil aydınlatma: sağ iç duvarın üstünde lamba
  ekle('acil_aydinlatma', mesh(yb(0.03, 0.05, 0.16, 0.006), M.inox, [0.43, 2.15, -0.32]), kt(0.002, 0.03, 0.12, [0.414, 2.15, -0.32], M.isik))

  // ---- Kabin üstü korkuluk (arka, sağ ve sol kenar; ön, kapı tarafı açık) + revizyon kutusu ----
  ekle('kabin_ustu_korkuluk', ...[[-0.62, -0.47], [-0.1, -0.47], [0.42, -0.47], [0.42, 0.12], [0.42, 0.56], [-0.62, 0.12], [-0.62, 0.56]].map(([x, z]) => cubuk([x, KK, z], [x, KK1, z], 0.012, M.sari)),
    ...[KK1, KK + 0.21].flatMap(y => [cubuk([-0.62, y, -0.47], [0.42, y, -0.47], 0.01, M.sari), cubuk([0.42, y, -0.47], [0.42, y, 0.56], 0.01, M.sari),
      cubuk([-0.62, y, -0.47], [-0.62, y, 0.56], 0.01, M.sari)]))
  ekle(null, mesh(yb(0.16, 0.1, 0.1, 0.01), M.sari, [0.15, KK + 0.05, 0.36]), kt(0.17, 0.02, 0.11, [0.15, KK + 0.11, 0.36], M.siyah),
    mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 14), M.kirmiziDugme, [0.18, KK + 0.13, 0.36]))

  // ---- Karşı ağırlık (sağda, kuyunun üst bölümünde): çerçeve + 6 ağırlık bloğu ----
  ekle('karsi_agirlik', kt(0.12, AU - AA, 0.04, [AX, (AA + AU) / 2, -0.36], M.cerceve), kt(0.12, AU - AA, 0.04, [AX, (AA + AU) / 2, 0.16], M.cerceve),
    kt(0.12, 0.06, 0.56, [AX, AU - 0.03, AZ], M.cerceve), kt(0.12, 0.06, 0.56, [AX, AA + 0.03, AZ], M.cerceve),
    ...Array.from({ length: 6 }, (_, i) => mesh(yb(0.11, 0.1, 0.48, 0.008), M.agirlik, [AX, AA + 0.12 + i * 0.12, AZ])))

  // ---- Makine dairesi: tahrik makinesi (motor + mil + tahrik kasnağı, halat kanallı) ve fren ----
  ekle('makine', kt(0.5, 0.07, 0.8, [MX, MD + 0.035, -0.2], M.cerceve), mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.3, 28), M.motor, [MX, MY, -0.4], ZEKSEN),
    mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 28), M.motor, [MX, MY, -0.57], ZEKSEN), kt(0.1, 0.06, 0.1, [MX, MY + 0.2, -0.4], M.motor),
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.38, 12), M.krom, [MX, MY, -0.06], ZEKSEN), mesh(new THREE.CylinderGeometry(KSR, KSR, 0.12, 36), M.kasnak, [MX, MY, KZ], ZEKSEN),
    ...[-0.045, -0.015, 0.015, 0.045].map(o => mesh(new THREE.TorusGeometry(KSR, 0.006, 6, 40), M.siyah, [MX, MY, KZ + o])), kt(0.12, 0.2, 0.04, [MX, MD + 0.16, 0.15], M.cerceve))
  ekle('fren', mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 28), M.krom, [MX, MY, -0.18], ZEKSEN),
    ...[-1, 1].flatMap(s => [kt(0.03, 0.32, 0.06, [MX + s * 0.185, MY, -0.18], M.sari), kt(0.025, 0.14, 0.06, [MX + s * 0.16, MY, -0.18], M.siyah)]),
    cubuk([MX - 0.2, MY + 0.18, -0.18], [MX + 0.2, MY + 0.18, -0.18], 0.008, M.krom), kt(0.12, 0.08, 0.09, [MX, MY + 0.2, -0.18], M.cerceve),
    ...[0.1, 0.12, 0.14, 0.16].map(x => mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 14), M.krom, [MX + x, MY + 0.18, -0.18], [0, Math.PI / 2, 0])))

  // ---- Taşıyıcı halatlar (4 adet): kabin üst kirişinden kasnağın sol yanına, kasnağın sağ yanından karşı ağırlığa ----
  ekle('halat', ...[-0.045, -0.015, 0.015, 0.045].flatMap(o => [cubuk([KX, 2.58, KZ + o], [MX - KSR, MY, KZ + o], 0.006, M.halat),
    cubuk([MX + KSR, MY, KZ + o], [AX, AU + 0.02, AZ + o], 0.006, M.halat)]))

  // ---- Kumanda panosu (makine dairesi, ön sol) ----
  ekle('kumanda_panosu', mesh(yb(0.45, 0.55, 0.2, 0.012), M.pano, [-0.6, MD + 0.3, 0.6]), kt(0.004, 0.5, 0.004, [-0.6, MD + 0.3, 0.702], M.siyah),
    kt(0.02, 0.07, 0.02, [-0.57, MD + 0.3, 0.71], M.siyah), kt(0.47, 0.03, 0.22, [-0.6, MD + 0.015, 0.6], M.cerceve),
    mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 12), mat('#2e9d5b', 0.1, 0.4), [-0.73, MD + 0.48, 0.705], ZEKSEN),
    mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 12), M.sari, [-0.69, MD + 0.48, 0.705], ZEKSEN))

  // ---- Hız regülatörü (makine dairesi, arka sol) + regülatör halatı + kuyu dibinde gergi kasnağı + kabine bağlantı ----
  ekle('regulator', kt(0.12, 0.05, 0.24, [RX, MD + 0.025, RZ], M.cerceve), kt(0.015, 0.2, 0.2, [RX - 0.04, MD + 0.13, RZ], M.cerceve), kt(0.015, 0.2, 0.2, [RX + 0.04, MD + 0.13, RZ], M.cerceve),
    mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 28), M.sari, [RX, RY, RZ], XEKSEN), mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 10), M.krom, [RX, RY, RZ], XEKSEN),
    cubuk([RX, RY, RZ + 0.085], [RX, 0.3, RZ + 0.085], 0.005, M.halat), cubuk([RX, RY, RZ - 0.085], [RX, 0.3, RZ - 0.085], 0.005, M.halat),
    mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 24), M.sari, [RX, 0.3, RZ], XEKSEN), kt(0.06, 0.1, 0.1, [RX, 0.16, RZ], M.cerceve),
    cubuk([RX, 0.6, RZ + 0.085], [-0.6, 0.6, -0.49], 0.008, M.celik))

  // ---- Tamponlar (yaylı): kabin altında iki, karşı ağırlık altında bir (beton kaide üstünde) ----
  const tampon = (x, z, y0) => {
    const g = new THREE.Group()
    g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 20), M.celik, [x, y0 + 0.01, z]), mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 10), M.celik, [x, y0 + 0.12, z]),
      ...Array.from({ length: 7 }, (_, i) => mesh(new THREE.TorusGeometry(0.045, 0.009, 6, 18), M.yay, [x, y0 + 0.04 + i * 0.028, z], [Math.PI / 2, 0, 0])),
      mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 18), M.siyah, [x, y0 + 0.24, z]))
    return g
  }
  ekle(null, kt(0.16, 0.25, 0.16, [AX, DIP + 0.125, AZ], M.zemin))
  ekle('tampon', tampon(-0.38, KZ, DIP), tampon(0.18, KZ, DIP), tampon(AX, AZ, DIP + 0.25))

  // ---- Kuyu dibi: sol duvarda merdiven + stop butonu (sarı kutu, kırmızı buton) ----
  ekle('kuyu_dibi', cubuk([-0.81, DIP, 0.46], [-0.81, 0.9, 0.46], 0.012, M.sari), cubuk([-0.81, DIP, 0.68], [-0.81, 0.9, 0.68], 0.012, M.sari),
    ...[0.15, 0.3, 0.45, 0.6, 0.75].map(y => cubuk([-0.81, y, 0.46], [-0.81, y, 0.68], 0.009, M.sari)),
    mesh(yb(0.04, 0.16, 0.1, 0.006), M.sari, [-0.83, 0.62, 0.3]), mesh(new THREE.TorusGeometry(0.02, 0.004, 6, 16), M.siyah, [-0.808, 0.64, 0.3], [0, Math.PI / 2, 0]),
    mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 16), M.kirmiziDugme, [-0.8, 0.64, 0.3], XEKSEN))

  // ---- Periyodik kontrol etiketi (yeşil): kat kapısının solunda duvarda ----
  const pkDoku = tuvalDoku(150, 200, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1e8e5a'; c.fillRect(0, 0, w, 56); c.strokeStyle = '#1e8e5a'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.font = '800 34px Segoe UI, Arial'; c.fillText('P.K.', w / 2, 41)
    c.fillStyle = '#1e8e5a'; c.font = '800 32px Segoe UI, Arial'; c.fillText('YEŞİL', w / 2, 112); c.font = '700 30px Segoe UI, Arial'; c.fillText('2027', w / 2, 162)
  })
  ekle('pk_etiketi', mesh(new THREE.PlaneGeometry(0.1, 0.133), new THREE.MeshStandardMaterial({ map: pkDoku, roughness: 0.6 }), [-0.7, 1.5, 0.861]))

  kadrajaBagla(model)
}

// ---- Kadraj (taslaktan): uzun dikey model; kamera uzaklığı dönüş eksenini saran silindire göre (sınır küresine göre değil: kadrajı doldurur, her açıda sığar).
// İlk bakış önden-soldan (-55°): kesitte açık kabin içi görünsün. sahne.js uzaklığı küreden verir: L = max(r / F, 1,15 r / tan v), F = f · tan h.
// Kamera ilk çizimde ele geçer (scene.onBeforeRender), ilk açı verilir ve uzaklık ataması (position.setLength) taslaktaki hesaba bağlanır. F, L'den geri bulunur
// (dikeyde sınırlıyken küçük çıkar; o zaman taslakta da dikey terim büyüktür). shortcut: sahne.js'in uzaklık formülüne dayanır; sahne.js'e kadraj seçeneği gelirse oraya taşınmalı.
function kadrajaBagla(model) {
  const sahne = model.parent
  if (!sahne) return
  const sinir = new THREE.Box3().setFromObject(model), kure = sinir.getBoundingSphere(new THREE.Sphere()), c = kure.center
  const RH = Math.hypot((sinir.max.x - sinir.min.x) / 2, (sinir.max.z - sinir.min.z) / 2)
  const ORNEK = Array.from({ length: 48 }, (_, i) => { const a = (i >> 1) * Math.PI / 12; return V(Math.cos(a) * RH, (i % 2 ? sinir.max.y : sinir.min.y) - c.y, Math.sin(a) * RH) })
  const yon = new THREE.Vector3(), sagY = new THREE.Vector3(), yukari = new THREE.Vector3()
  const onceki = sahne.onBeforeRender
  sahne.onBeforeRender = function (renderer, s, cam, ...a) {
    sahne.onBeforeRender = onceki
    const tv = Math.tan(rad(cam.fov) / 2), uzat = cam.position.setLength
    // this = kamera - hedef (sahne.js yerlestir); her örnek nokta için derinlik + yana / yukarı sapma ÷ görüş açısı (dikeyde %8 pay)
    cam.position.setLength = function (L) {
      const F = kure.radius / L
      yon.copy(this).normalize(); sagY.set(0, 1, 0).cross(yon).normalize(); yukari.copy(yon).cross(sagY)
      let d = 0
      for (const p of ORNEK) { const z = p.dot(yon); d = Math.max(d, z + Math.abs(p.dot(sagY)) / F, z + Math.abs(p.dot(yukari)) / (0.92 * tv)) }
      return uzat.call(this, d)
    }
    const L = cam.position.distanceTo(c), k = new THREE.Spherical().setFromVector3(cam.position.clone().sub(c))
    k.theta = rad(-55)
    cam.position.setFromSpherical(k).setLength(L).add(c) // ilk kare de bu açı ve kadrajla
    cam.lookAt(c)
    cam.updateMatrixWorld()
    onceki.call(this, renderer, s, cam, ...a)
  }
}

// Arka kuralı: yüzey yönüne göre (YON, yukarıda)
export default {
  ADLAR: MODEL_PARCALARI['insan-asansoru'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 3.2, platform: { r: [1.5, 1.53], olcek: 1, z: true },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
