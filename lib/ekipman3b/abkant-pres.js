// Abkant pres AP-3, 135 t, CNC kumandalı 3B bulgu görünümü (sahne: sahne.js).
// Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\abkant-pres-bulgu-3b.html.
// Model: büküm boyu x boyunca (sol -x, sağ +x), y yukarı, +z ön (operatör tarafı); ölçüler metre. Arkada tel çit, iki yanda tel kapı, sağda kollu CNC paneli.
// Taslaktan farkı: model taslakta da kusursuzdu (bıçak ve kalıp sağlam, bütün ankraj somunları yerinde, kapılar kapalı ve şaltere oturmuş, seviye camı dolu).
// Bir anahtar parçanın bütün örneklerini kapsar (iki silindir, iki yan kapı, iki lazer başlığı, iki kapı şalteri, iki destek kolu, bütün ankrajlar).
// Kart çizimlerinde dolgular satır içi style ile (kart CSS'i .cz dolgusunu siler). Silindir noktası alt kapağın içindeydi, kapağın ön yüzüne alındı.
// Taslaktaki tür ayarları korunur: dikdörtgen beton zemin, ilk açı önden-sağdan 24°, arka kuralı noktanın yüzüne göre (varsayılan ön yüz), seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Abkant pres ölçüleri (m): yan gövde plakası ekseni x, plaka kalınlığı, büküm hattı z
const FX = 1.75, FT = 0.08, ZT = 0.25
const PX = 0.15, PZ = 1.27 // ayak pedalı yeri
const ZA = -1.42 // arka koruyucu çit z
const PANO_P = [2.1, 1.65, 0.76], PANO_DON = -0.45 // CNC paneli yeri ve dönüşü (operatöre bakar)

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan (silindir noktası kapağın ön yüzüne alındı).
const NOKTA = {
  lazer_emniyet: [1.62, 1.09, 0.34], ayak_pedali: [PX, 0.18, PZ + 0.13], kapi_salteri: [-1.985, 1.1, -1.4], acil_stop: [-FX, 0.75, 0.615],
  silindir: [1.5, 2.17, ZT + 0.126], arka_koruyucu: [0.37, 1.0, ZA - 0.06],
  govde: [-FX - FT / 2 - 0.001, 1.36, 0.1], ankraj: [FX + 0.1, 0.0905, 0.46], ust_kiris: [0, 1.9, ZT + 0.061], ust_bicak: [0.4, 1.13, ZT + 0.013],
  alt_kalip: [-0.4, 1.0, ZT + 0.041], hidrolik_unite: [0.45, 2.811, -0.32], arka_dayama: [0.3, 1.1, -0.251], on_destek: [0.95, 1.04, 1.016],
  yan_koruyucu: [1.937, 1.2, -0.645], cnc_paneli: V(-0.05, 0.05, 0.047).applyAxisAngle(V(0, 1, 0), PANO_DON).add(V(...PANO_P)).toArray(),
  uyari_levhasi: [1.05, 1.68, ZT + 0.067], kapasite_plakasi: [-1.05, 1.68, ZT + 0.067], pk_etiketi: [-1.2, 0.6, ZT + 0.0625]
}
// Arka kuralı: kamera noktanın baktığı yüzün (YON; yoksa ön yüz +z) gerisindeyse nokta arkada.
const YON = {
  govde: [-1, 0, 0], ankraj: [1, 0, 1], hidrolik_unite: [0, 1, 0], arka_dayama: [0, 0, -1], yan_koruyucu: [1, 0, 0], arka_koruyucu: [0, 0, -1],
  kapi_salteri: [-1, 0, 0], cnc_paneli: [Math.sin(PANO_DON), 0, Math.cos(PANO_DON)]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const CIZIM = {
  govde: `<path class="cz dolu" d="M16 92V10H70L82 22V40H46A10 10 0 0 0 46 60H82V92Z"/><path class="cz ince" d="M22 84H76"/><path class="kus" d="M38 44L30 38L34 32L27 26"/>`,
  ankraj: `<rect class="cz koyu" x="40" y="8" width="20" height="52"/><rect class="cz dolu" x="10" y="60" width="80" height="10" rx="2"/><path class="cz ince" d="M4 82H96"/>
    <rect class="cz koyu" x="22" y="52" width="8" height="8"/><path class="cz" d="M26 70V80"/><rect class="kus" x="70" y="52" width="8" height="8" stroke-dasharray="2 2"/><path class="kus" d="M74 70V80" stroke-dasharray="2 2"/><path class="kus" d="M66 30l14 14M80 30l-14 14"/>`,
  ust_kiris: `<rect class="cz dolu" x="8" y="18" width="84" height="38" rx="3"/><path class="cz" d="M20 6V18M80 6V18"/><rect class="cz koyu" x="12" y="56" width="76" height="8"/>
    <path class="cz" d="M30 64h40l-8 14h-24z" style="fill:#cfd3d8"/><path class="kus" d="M10 30Q50 46 90 30"/><text class="olcu k" x="50" y="92">sehim</text>`,
  ust_bicak: `<path class="cz dolu" d="M30 10H70V40L54 82L50 86L46 82L30 40Z"/><path class="cz ince" d="M30 22H70"/><path class="kus" d="M42 74L46 80L50 72L54 80L58 74"/>`,
  alt_kalip: `<path class="cz dolu" d="M18 90V40L24 34H38L50 58L62 34H76L82 40V90Z"/><path class="cz ince" d="M18 72H82"/><path class="kus" d="M38 34Q44 50 50 62Q56 50 62 34"/><path class="kus" d="M40 20l4 8M50 16v10M60 20l-4 8"/>`,
  silindir: `<rect class="cz dolu" x="32" y="8" width="36" height="52" rx="4"/><rect class="cz koyu" x="26" y="20" width="48" height="8"/><rect class="cz koyu" x="36" y="60" width="28" height="6"/>
    <rect class="cz" x="44" y="66" width="12" height="20" style="fill:#eceef0"/><rect class="cz koyu" x="20" y="86" width="60" height="6"/><path class="kus" d="M38 63H62"/>${damla(38, 76)}${damla(62, 80)}`,
  arka_dayama: `<path class="cz dolu" d="M64 92V58L70 52H78L82 58V92Z"/><rect class="cz dolu" x="6" y="22" width="30" height="20" rx="2"/><rect class="cz koyu" x="36" y="26" width="12" height="16"/>
    <path class="cz kesik" d="M48 36H66"/><path class="kus" d="M48 40L64 50" style="stroke-width:4"/><path class="kus" d="M12 62H38M32 57l6 5-6 5"/>`,
  on_destek: `<rect class="cz koyu" x="6" y="28" width="14" height="64"/><path class="cz kesik" d="M20 34H92"/><path class="cz" d="M24 70L60 36"/>
    <path class="kus" d="M20 34L90 48" style="stroke-width:4"/><path class="kus" d="M54 26l10 10M64 26l-10 10"/>`,
  yan_koruyucu: `<rect class="cz" x="24" y="10" width="62" height="80" style="fill:#fff"/><path class="cz ince" d="M24 26H86M24 42H86M24 58H86M24 74H86M40 10V90M56 10V90M72 10V90"/>
    <rect class="cz koyu" x="12" y="6" width="8" height="88"/><rect class="cz koyu" x="18" y="70" width="8" height="10"/><rect class="kus" x="21" y="14" width="8" height="10" transform="rotate(25 25 19)"/><path class="kus" d="M90 34l6 6M90 46l6-6"/>`,
  arka_koruyucu: `<path class="cz" d="M8 12V90M36 12V90M64 12V90M92 12V90" style="stroke-width:3"/><path class="cz ince" d="M8 30H36M8 50H36M8 70H36M64 30H92M64 50H92M64 70H92"/>
    <rect class="cz" x="38" y="16" width="24" height="72" style="fill:#fff"/><path class="cz ince" d="M38 34H62M38 52H62M38 70H62"/><rect class="kus" x="54" y="46" width="8" height="12"/><path class="kus" d="M66 42l8 8M74 42l-8 8"/>`,
  kapi_salteri: `<rect class="cz dolu" x="14" y="24" width="34" height="52" rx="4"/><rect class="cz koyu" x="48" y="40" width="18" height="20"/><rect class="cz" x="68" y="44" width="22" height="12" style="fill:#cfd3d8"/>
    <path class="cz ince" d="M22 34H40M22 42H36"/><path class="kus" d="M24 76Q28 94 42 92Q56 90 58 60"/><circle class="kus dolu" cx="24" cy="76" r="2.5"/><circle class="kus dolu" cx="58" cy="60" r="2.5"/>`,
  lazer_emniyet: `<rect class="cz dolu" x="6" y="40" width="16" height="22" rx="2"/><rect class="cz dolu" x="78" y="40" width="16" height="22" rx="2"/><path class="cz koyu" d="M36 12H64V30L50 46Z"/>
    <path class="cz kesik" d="M22 52H78"/><path class="kus" d="M22 52L78 60" stroke-dasharray="4 3"/><path class="kus" d="M80 72l10 10M90 72l-10 10"/>`,
  ayak_pedali: `<rect class="cz koyu" x="14" y="82" width="72" height="8" rx="2"/><path class="cz dolu" d="M22 82V58Q22 34 50 34Q78 34 78 58"/><rect class="cz koyu" x="32" y="68" width="38" height="7" transform="rotate(-8 50 72)"/>
    <path class="cz" d="M26 34V14"/><rect class="cz" x="16" y="6" width="20" height="9" style="fill:#b71c1c"/><path class="kus" d="M62 35L57 45L65 51L59 60"/><path class="kus" d="M70 40L84 56" stroke-dasharray="3 2"/>`,
  cnc_paneli: `<rect class="cz dolu" x="12" y="18" width="76" height="60" rx="4"/><rect class="cz koyu" x="18" y="24" width="46" height="34"/><circle class="cz" cx="76" cy="32" r="4" style="fill:#2e9e5b"/><circle class="cz" cx="76" cy="46" r="4" style="fill:#b71c1c"/>
    <path class="cz ince" d="M20 66h40M20 72h40"/><path class="cz" d="M50 18V8H72"/><path class="kus" d="M24 28L34 40L28 46L42 56"/>`,
  acil_stop: `<rect class="cz dolu" x="26" y="46" width="48" height="42" rx="5"/><rect class="cz koyu" x="40" y="36" width="20" height="10"/><path class="cz" d="M26 36Q26 16 50 16Q74 16 74 36Z" style="fill:#b71c1c"/>
    <path class="kus" d="M50 88V92M50 95V99"/><path class="kus" d="M80 60l10 10M90 60l-10 10"/>`,
  hidrolik_unite: `<rect class="cz dolu" x="10" y="44" width="80" height="42" rx="3"/><rect class="cz koyu" x="30" y="24" width="34" height="20" rx="4"/><path class="cz ince" d="M38 24v20M46 24v20M54 24v20"/>
    <rect class="cz" x="72" y="52" width="8" height="26" style="fill:#fff"/><path class="kus" d="M72 74H80"/><path class="kus" d="M84 64H96M88 60l-4 4 4 4"/>${damla(26, 93)}`,
  uyari_levhasi: `<path class="cz" d="M50 10L90 82H10Z" style="fill:#fff"/><rect class="cz koyu" x="38" y="38" width="24" height="9"/><path class="cz ince" d="M50 47V55M46 51l4 4 4-4"/><rect class="cz" x="38" y="60" width="22" height="7" style="fill:#eceef0"/>
    <path class="kus" d="M20 80L46 22M44 84L70 26" stroke-dasharray="3 2.5"/>`,
  kapasite_plakasi: `<rect class="cz dolu" x="10" y="24" width="80" height="52" rx="3"/><circle class="cz" cx="16" cy="30" r="1.5"/><circle class="cz" cx="84" cy="30" r="1.5"/><circle class="cz" cx="16" cy="70" r="1.5"/><circle class="cz" cx="84" cy="70" r="1.5"/>
    <path class="cz ince" d="M22 38H78M22 48H70M22 57H76M22 66H60"/><path class="kus" d="M24 72L46 30M48 74L72 30" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler: gri boyalı gövde, sarı koç ve koruyucular, takım çeliği kalıplar, krom rot ----
function malzemeler(mat) {
  return {
    govde: mat('#8f979f', 0.35, 0.5), tank: mat('#7d858d', 0.35, 0.5), koyu: mat('#4a5057', 0.5, 0.45), takim: mat('#5c636a', 0.85, 0.28),
    krom: mat('#dfe3e7', 0.95, 0.12), celik: mat('#8d949b', 0.8, 0.35), cinko: mat('#bfc5cb', 0.9, 0.3), alu: mat('#c3c8cd', 0.75, 0.32),
    sari: mat('#f2b600', 0.1, 0.5, { side: THREE.DoubleSide }), siyah: mat('#1c1e21', 0.1, 0.6), siyahBoya: mat('#2a2d31', 0.35, 0.4),
    kirmizi: mat('#c62828', 0.1, 0.4), yesil: mat('#2e9e5b', 0.1, 0.4), motor: mat('#3d5f80', 0.35, 0.45), panel: mat('#d9dcdf', 0.2, 0.5),
    cam: mat('#3a0d0d', 0.2, 0.1), yag: mat('#d9a92e', 0.1, 0.15)
  }
}

// z ekseni boyunca silindir (servo motor, buton)
const zsil = (r, uz, m, [x, y, z], seg = 20) => mesh(new THREE.CylinderGeometry(r, r, uz, seg).rotateX(Math.PI / 2), m, [x, y, z])
// (z, y) profilini x boyunca uzatır (yan gövde plakası, bıçak, V kalıp); boy ortası x = 0
const sekil = noktalar => new THREE.Shape(noktalar.map(([z, y]) => new THREE.Vector2(z, y)))
const xUzat = (s, boy) => new THREE.ExtrudeGeometry(s, { depth: boy, bevelEnabled: false, curveSegments: 10 }).rotateY(-Math.PI / 2).translate(boy / 2, 0, 0)

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; ışıksızlara siyah ışık verilir.
  // Tel ızgara düz gölge vermez (taslaktaki gibi; sahne.js yalnız saydam malzemenin gölgesini kapatır).
  const ekle = (ad, ...n) => {
    ekleSahne(ad, ...n)
    for (const x of n) x.traverse(m => {
      if (!m.isMesh) return
      if (m.material.alphaTest) m.castShadow = false
      if (ad && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0)
    })
  }

  // ---- Gövde: iki yan C plakası (önden açık boğazlı) + alt tabla + arka alt traverse + üst ön kiriş ----
  const cs = new THREE.Shape()
  cs.moveTo(-0.55, 0.04); cs.lineTo(0.5, 0.04); cs.lineTo(0.5, 0.95); cs.lineTo(0, 0.95)
  cs.absarc(0, 1.11, 0.16, -Math.PI / 2, Math.PI / 2, true)
  cs.lineTo(0.5, 1.27); cs.lineTo(0.5, 2.45); cs.lineTo(0.36, 2.6); cs.lineTo(-0.55, 2.6); cs.closePath()
  const cGeo = xUzat(cs, FT)
  ekle('govde', ...[-1, 1].map(s => mesh(cGeo, M.govde, [s * FX, 0, 0])),
    mesh(yb(2 * FX - FT, 0.84, 0.12, 0.01), M.govde, [0, 0.48, ZT]),
    mesh(yb(2 * FX - FT, 0.22, 0.16, 0.01), M.govde, [0, 0.5, -0.42]),
    mesh(yb(2 * FX + FT, 0.1, 0.32, 0.01), M.govde, [0, 2.55, 0.24]))

  // ---- Zemin ankrajı: yan gövde altında taban plakası + ankraj cıvataları (pul, somun) ----
  const ank = []
  for (const s of [-1, 1]) {
    ank.push(mesh(yb(0.3, 0.04, 1.17, 0.006), M.koyu, [s * FX, 0.02, -0.025]))
    for (const z of [-0.5, -0.15, 0.2, 0.46]) for (const dx of [-0.1, 0.1]) ank.push(
      mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.07, 8), M.cinko, [s * FX + dx, 0.055, z]),
      mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.018, 6), M.cinko, [s * FX + dx, 0.05, z]),
      mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.004, 14), M.cinko, [s * FX + dx, 0.042, z]))
  }
  ekle('ankraj', ...ank)

  // ---- Üst kiriş (koç): sarı plaka + ara bağlama pabuçları + yan kızaklar ----
  ekle('ust_kiris', mesh(yb(3.36, 0.78, 0.12, 0.012), M.sari, [0, 1.69, ZT]),
    ...Array.from({ length: 10 }, (_, i) => mesh(yb(0.27, 0.08, 0.1, 0.008), M.koyu, [-1.395 + i * 0.31, 1.26, ZT])),
    ...[-1, 1].map(s => mesh(yb(0.1, 0.7, 0.03, 0.006), M.takim, [s * 1.6, 1.7, ZT - 0.075])))

  // ---- Üst bıçak (zımba) ve alt kalıp (V kalıp + kalıp tutucu) ----
  ekle('ust_bicak', mesh(xUzat(sekil([[-0.025, 1.22], [0.025, 1.22], [0.025, 1.17], [0.006, 1.108], [0, 1.1], [-0.006, 1.108], [-0.025, 1.17]]), 3.0), M.takim, [0, 0, ZT]))
  ekle('alt_kalip', mesh(yb(3.2, 0.06, 0.12, 0.006), M.koyu, [0, 0.93, ZT]),
    mesh(xUzat(sekil([[-0.04, 0.96], [0.04, 0.96], [0.04, 1.05], [0.03, 1.06], [0.02, 1.06], [0, 1.036], [-0.02, 1.06], [-0.03, 1.06], [-0.04, 1.05]]), 3.1), M.takim, [0, 0, ZT]))

  // ---- Hidrolik silindirler (iki yanda, senkron): gövde, kapaklar, krom rot, servo valf bloğu ----
  for (const s of [-1, 1]) {
    const x = s * 1.5
    ekle('silindir', mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.7, 24), M.siyahBoya, [x, 2.5, ZT]),
      mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.05, 24), M.koyu, [x, 2.87, ZT]),
      mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.04, 24), M.koyu, [x, 2.17, ZT]),
      mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.1, 16), M.krom, [x, 2.11, ZT]),
      mesh(yb(0.14, 0.14, 0.11, 0.01), M.celik, [x, 2.73, ZT - 0.165]))
  }

  // ---- Hidrolik ünite: üst arkada tank + elektrik motoru-pompa + valf bloğu + dolum kapağı + seviye camı ----
  ekle('hidrolik_unite', mesh(yb(2 * FX - FT, 0.4, 0.4, 0.012), M.tank, [0, 2.35, -0.32]),
    mesh(new THREE.BoxGeometry(0.3, 0.05, 0.22), M.koyu, [0.45, 2.575, -0.32]),
    mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.42, 24).rotateZ(Math.PI / 2), M.motor, [0.45, 2.69, -0.32]),
    ...[0.32, 0.42, 0.52, 0.62].map(x => mesh(new THREE.TorusGeometry(0.121, 0.005, 6, 24).rotateY(Math.PI / 2), M.motor, [x, 2.69, -0.32])),
    mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.04, 24).rotateZ(Math.PI / 2), M.siyah, [0.68, 2.69, -0.32]),
    mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.12, 20).rotateZ(Math.PI / 2), M.motor, [0.18, 2.69, -0.32]),
    mesh(yb(0.32, 0.12, 0.2, 0.01), M.celik, [-0.45, 2.61, -0.3]),
    ...[-0.55, -0.45, -0.35].map(x => zsil(0.022, 0.06, M.siyah, [x, 2.62, -0.17], 12)),
    mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 16), M.siyah, [-1.0, 2.575, -0.22]),
    mesh(new THREE.BoxGeometry(0.05, 0.16, 0.012), M.yag, [1.0, 2.33, -0.523]))
  // Hortumlar: valf bloğundan silindir valflerine
  for (const s of [-1, 1]) ekle(null, mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(s * 1.5, 2.72, 0.02), V(s * 1.2, 2.8, -0.08), V(s * 0.6, 2.72, -0.24), V(-0.45 + s * 0.12, 2.68, -0.3)]), 30, 0.016, 8), M.siyah))

  // ---- Arka dayama (backgauge): iki Z kızağı + servo motorlar + X kirişi + iki dayama parmağı ----
  const dayama = []
  for (const s of [-1, 1]) {
    const x = s * 1.2
    dayama.push(mesh(yb(0.1, 0.08, 0.95, 0.008), M.koyu, [x, 0.95, -0.28]), mesh(new THREE.BoxGeometry(0.03, 0.012, 0.9), M.krom, [x, 0.996, -0.28]),
      zsil(0.045, 0.16, M.siyah, [x, 0.95, -0.835]), mesh(yb(0.15, 0.06, 0.15, 0.008), M.celik, [x, 1.02, -0.2]))
  }
  dayama.push(mesh(yb(2.7, 0.1, 0.1, 0.01), M.celik, [0, 1.1, -0.2]), mesh(new THREE.BoxGeometry(2.6, 0.012, 0.03), M.krom, [0, 1.156, -0.2]))
  for (const x of [-0.55, 0.55]) dayama.push(mesh(yb(0.07, 0.1, 0.07, 0.006), M.sari, [x, 1.12, -0.12]), mesh(yb(0.04, 0.035, 0.24, 0.004), M.takim, [x, 1.105, 0.03]))
  ekle('arka_dayama', ...dayama)

  // ---- Ön destek kolları: tabla önünde ray + iki kayar sac destek kolu (fırçalı üst yüz, eğik dikme) ----
  const od = [mesh(new THREE.BoxGeometry(3.2, 0.05, 0.04), M.celik, [0, 0.85, 0.33])]
  for (const x of [-0.85, 0.85]) od.push(mesh(yb(0.14, 0.12, 0.06, 0.008), M.koyu, [x, 0.9, 0.38]), mesh(yb(0.06, 0.05, 0.64, 0.006), M.alu, [x, 1.035, 0.7]),
    mesh(yb(0.42, 0.04, 0.05, 0.006), M.alu, [x, 1.04, 0.99]), mesh(yb(0.3, 0.03, 0.04, 0.005), M.alu, [x, 1.045, 0.68]),
    mesh(new THREE.BoxGeometry(0.05, 0.008, 0.6), M.siyah, [x, 1.062, 0.7]), cubuk([x, 0.86, 0.4], [x, 1.01, 0.8], 0.014, M.alu))
  ekle('on_destek', ...od)

  // ---- Tel ızgara koruyucular: sarı kutu profil çerçeve + ızgara (yan kapılar x sabit, arka çit z sabit) ----
  const izgDoku = tuvalDoku(32, 32, (c, w, h) => { c.strokeStyle = '#d3d7db'; c.lineWidth = 6; c.strokeRect(0, 0, w, h) })
  function izgara(w, h) {
    const d = izgDoku.clone(); d.wrapS = d.wrapT = THREE.RepeatWrapping; d.repeat.set(w / 0.08, h / 0.08)
    d.generateMipmaps = false; d.minFilter = THREE.LinearFilter; d.needsUpdate = true // uzakta tel kaybolmasın
    return new THREE.MeshStandardMaterial({ map: d, alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.45 })
  }
  function panel(a0, a1, y0, y1, sabit, xyDuz) {
    const P = (a, y) => xyDuz ? [a, y, sabit] : [sabit, y, a], w = Math.abs(a1 - a0), h = y1 - y0
    const g = new THREE.PlaneGeometry(w, h); if (!xyDuz) g.rotateY(Math.PI / 2)
    const n = [mesh(g, izgara(w, h), P((a0 + a1) / 2, (y0 + y1) / 2))]
    for (const [p, q] of [[P(a0, y0), P(a1, y0)], [P(a0, y1), P(a1, y1)], [P(a0, y0), P(a0, y1)], [P(a1, y0), P(a1, y1)]]) n.push(cubuk(p, q, 0.016, M.sari, true))
    return n
  }
  // Yan sabit koruyucular: iki uçta menteşeli tel ızgara kapı (gövdeye braketli dikme)
  for (const s of [-1, 1]) {
    const x = s * 1.92
    ekle('yan_koruyucu', cubuk([x, 0, -0.6], [x, 1.92, -0.6], 0.025, M.sari, true),
      ...[0.4, 1.5].map(y => mesh(new THREE.BoxGeometry(0.13, 0.05, 0.07), M.sari, [s * 1.855, y, -0.565])),
      ...panel(-0.64, -1.36, 0.12, 1.85, x, false),
      ...[0.35, 1.6].map(y => mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 10), M.krom, [x, y, -0.625])),
      cubuk([x + s * 0.03, 1.0, -1.28], [x + s * 0.03, 1.2, -1.28], 0.01, M.siyah))
  }
  // Arka koruyucu: dikmeli tel çit + ortada kilitli kapı (menteşe, tutamak, kilit)
  const ak = []
  for (const x of [-1.92, -0.48, 0.48, 1.92]) ak.push(cubuk([x, 0, ZA], [x, 1.92, ZA], 0.025, M.sari, true), mesh(yb(0.12, 0.012, 0.12, 0.003), M.sari, [x, 0.006, ZA]))
  ak.push(...panel(-1.89, -0.51, 0.12, 1.85, ZA, true), ...panel(0.51, 1.89, 0.12, 1.85, ZA, true), ...panel(-0.44, 0.44, 0.1, 1.85, ZA, true),
    ...[0.35, 1.6].map(y => mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 10), M.krom, [-0.46, y, ZA])),
    cubuk([0.37, 1.14, ZA - 0.035], [0.37, 1.32, ZA - 0.035], 0.011, M.siyah), mesh(yb(0.08, 0.12, 0.04, 0.008), M.koyu, [0.37, 1.0, ZA - 0.035]),
    mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 12).rotateX(Math.PI / 2), M.krom, [0.37, 1.0, ZA - 0.058]))
  ekle('arka_koruyucu', ...ak)

  // ---- Kapı şalterleri: sol yan kapıda ve arka kapıda emniyet şalteri + kapı üzerindeki dil ----
  ekle('kapi_salteri', mesh(yb(0.04, 0.11, 0.06, 0.006), M.sari, [-1.965, 1.1, -1.4]), mesh(new THREE.BoxGeometry(0.042, 0.03, 0.062), M.kirmizi, [-1.965, 1.17, -1.4]),
    mesh(new THREE.BoxGeometry(0.02, 0.03, 0.06), M.krom, [-1.95, 1.1, -1.345]),
    mesh(yb(0.06, 0.11, 0.04, 0.006), M.sari, [0.53, 1.1, ZA - 0.045]), mesh(new THREE.BoxGeometry(0.062, 0.03, 0.042), M.kirmizi, [0.53, 1.17, ZA - 0.045]),
    mesh(new THREE.BoxGeometry(0.06, 0.03, 0.02), M.krom, [0.455, 1.1, ZA - 0.04]))

  // ---- Lazer emniyet sistemi: koçun iki ucunda braketli verici / alıcı (bıçak ucunun hemen altında) ----
  const lz = []
  for (const s of [-1, 1]) {
    const x = s * 1.62
    lz.push(mesh(new THREE.BoxGeometry(0.05, 0.25, 0.012), M.koyu, [x, 1.25, ZT + 0.066]), mesh(yb(0.08, 0.09, 0.1, 0.01), M.siyahBoya, [x, 1.09, ZT + 0.04]),
      mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.01, 14).rotateZ(Math.PI / 2), M.cam, [x - s * 0.042, 1.09, ZT + 0.04]),
      mesh(new THREE.BoxGeometry(0.06, 0.02, 0.003), M.sari, [x, 1.115, ZT + 0.091]))
  }
  ekle('lazer_emniyet', ...lz)

  // ---- Ayak pedalı: seyyar, kapaklı pedal kutusu + dikmede acil stoplu kutu + kablo ----
  ekle('ayak_pedali', mesh(yb(0.3, 0.02, 0.38, 0.005), M.koyu, [PX, 0.01, PZ]), mesh(yb(0.27, 0.05, 0.34, 0.01), M.sari, [PX, 0.045, PZ]),
    mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.27, 20, 1, false, 0.55, Math.PI - 0.3).rotateZ(Math.PI / 2), M.sari, [PX, 0.1, PZ]),
    mesh(yb(0.19, 0.022, 0.15, 0.005), M.siyah, [PX, 0.1, PZ + 0.03], [0.15, 0, 0]),
    cubuk([PX, 0.07, PZ - 0.17], [PX, 0.86, PZ - 0.17], 0.017, M.koyu), mesh(yb(0.14, 0.1, 0.11, 0.01), M.sari, [PX, 0.9, PZ - 0.17]),
    mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 12), M.kirmizi, [PX, 0.955, PZ - 0.17]), mesh(new THREE.CylinderGeometry(0.036, 0.04, 0.025, 20), M.kirmizi, [PX, 0.975, PZ - 0.17]))
  ekle(null, mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(PX, 0.03, PZ - 0.19), V(PX, 0.014, 0.95), V(0.05, 0.014, 0.6), V(0, 0.02, 0.4), V(0, 0.1, 0.322)]), 40, 0.012, 8), M.siyah))

  // ---- CNC kumanda paneli: sağ gövdeden kollu askı + döner panel (ekran, tuş takımı, start / stop) ----
  const ekranDoku = tuvalDoku(340, 230, (c, w, h) => {
    c.fillStyle = '#0f2a44'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d4e7a'; c.fillRect(0, 0, w, 34)
    c.fillStyle = '#ffffff'; c.font = '700 18px Segoe UI, Arial'; c.fillText('PROGRAM 0142 · ADIM 3/5', 10, 23)
    c.font = '700 22px Consolas, monospace'
    for (const [i, [a, b]] of [['Y1', '120.00'], ['Y2', '120.02'], ['X', '250.00'], ['R', '85.0']].entries()) { c.fillStyle = '#9fd3ff'; c.fillText(a, 12, 72 + i * 38); c.fillStyle = '#ffffff'; c.fillText(b, 54, 72 + i * 38) }
    c.strokeStyle = '#ffc107'; c.lineWidth = 5; c.beginPath(); c.moveTo(196, 190); c.lineTo(236, 100); c.lineTo(296, 100); c.lineTo(326, 160); c.stroke()
  })
  const pano = new THREE.Group()
  pano.position.set(...PANO_P); pano.rotation.y = PANO_DON
  pano.add(mesh(yb(0.5, 0.4, 0.09, 0.015), M.panel), mesh(new THREE.PlaneGeometry(0.34, 0.23), new THREE.MeshStandardMaterial({ map: ekranDoku, roughness: 0.25 }), [-0.05, 0.05, 0.046]),
    zsil(0.022, 0.02, M.yesil, [0.18, 0.1, 0.05], 16), zsil(0.022, 0.02, M.kirmizi, [0.18, 0.02, 0.05], 16),
    ...Array.from({ length: 12 }, (_, i) => mesh(new THREE.BoxGeometry(0.035, 0.025, 0.01), M.koyu, [-0.19 + (i % 6) * 0.045, -0.115 - Math.floor(i / 6) * 0.04, 0.047])))
  ekle('cnc_paneli', cubuk([1.79, 2.2, 0.36], [2.14, 2.2, 0.36], 0.03, M.koyu), cubuk([2.14, 2.2, 0.36], [2.14, 2.2, 0.74], 0.03, M.koyu), cubuk([2.14, 2.2, 0.74], [2.14, 1.85, 0.74], 0.03, M.koyu),
    ...[[2.14, 2.2, 0.36], [2.14, 2.2, 0.74]].map(p => mesh(new THREE.SphereGeometry(0.042, 12, 8), M.koyu, p)), mesh(yb(0.06, 0.12, 0.1, 0.008), M.koyu, [1.82, 2.2, 0.36]), pano)

  // ---- Gövdede acil stop: sol yan gövdenin ön kenarında sarı kutu + kırmızı mantar buton ----
  ekle('acil_stop', mesh(yb(0.1, 0.1, 0.08, 0.01), M.sari, [-FX, 0.75, 0.54]), zsil(0.018, 0.02, M.kirmizi, [-FX, 0.75, 0.59], 14),
    mesh(new THREE.CylinderGeometry(0.033, 0.036, 0.02, 20).rotateX(Math.PI / 2), M.kirmizi, [-FX, 0.75, 0.605]))

  // ---- Uyarı levhası (el sıkışma piktogramı) ve kapasite plakası: koçun ön yüzünde ----
  const uyariDoku = tuvalDoku(310, 230, (c, w, h) => {
    c.fillStyle = '#ffd23f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    c.fillStyle = '#1f2328'; c.beginPath(); c.moveTo(80, 16); c.lineTo(150, 138); c.lineTo(10, 138); c.closePath(); c.fill()
    c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(80, 38); c.lineTo(132, 128); c.lineTo(28, 128); c.closePath(); c.fill()
    c.fillStyle = '#1f2328'; c.fillRect(62, 62, 36, 12); c.beginPath(); c.moveTo(72, 74); c.lineTo(88, 74); c.lineTo(80, 86); c.closePath(); c.fill()
    c.fillRect(46, 98, 40, 12); c.fillRect(86, 100, 16, 4); c.fillRect(86, 106, 14, 4); c.fillRect(56, 114, 48, 8)
    c.textAlign = 'center'; c.font = '900 36px Segoe UI, Arial'; c.fillText('DİKKAT', 228, 88)
    c.font = '800 20px Segoe UI, Arial'; c.fillText('ELİNİZİ KALIP ARASINA', w / 2, 176); c.fillText('SOKMAYIN', w / 2, 204)
  })
  const kapasiteDoku = tuvalDoku(320, 200, (c, w, h) => {
    c.fillStyle = '#d9dde1'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3d4248'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#7b8189'; for (const [x, y] of [[16, 16], [w - 16, 16], [16, h - 16], [w - 16, h - 16]]) { c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.fill() }
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '900 26px Segoe UI, Arial'; c.fillText('ABKANT PRES AP-3', w / 2, 46)
    c.textAlign = 'left'; c.font = '700 19px Segoe UI, Arial'
    for (const [i, t] of ['Kapasite: 135 t', 'Büküm boyu: 3100 mm', 'Strok: 200 mm', 'İmal yılı: 2019'].entries()) c.fillText(t, 34, 84 + i * 28)
  })
  const levha = (doku, x, w, h) => [mesh(yb(w + 0.01, h + 0.01, 0.006, 0.003), M.cinko, [x, 1.72, ZT + 0.063]), mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.5 }), [x, 1.72, ZT + 0.0665])]
  ekle('uyari_levhasi', ...levha(uyariDoku, 1.05, 0.31, 0.23))
  ekle('kapasite_plakasi', ...levha(kapasiteDoku, -1.05, 0.32, 0.2))

  // ---- Periyodik kontrol etiketi: alt tablanın ön yüzünde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.05, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [-1.2, 0.6, ZT + 0.062]))

  zeminVeKamera(model)
}

// ---- Beton zemin (taslaktaki dikdörtgen platform) ve ilk açı (önden-sağdan 24°) ----
// sahne.js'in yuvarlak platformu kapalı (platform.olcek 0); döşeme sahneye eklenir, modelin sınır kutusuna girmez, yokEt sahneyle birlikte siler.
// shortcut: sahne.js'te dikdörtgen platform ve ilk kamera açısı seçeneği yok; açı sahnenin ilk onBeforeRender'ında veriliyor (kartlar görünmeden yerine kayar). Seçenek eklenirse oraya taşınmalı.
function zeminVeKamera(model) {
  const sahne = model.parent // sahne.js modeli sahneye ekleyip modelKur'u çağırır; sahnesiz (testte) yalnız model kurulur
  if (!sahne) return
  const merkez = new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3())
  const zemin = mesh(yb(4.45, 0.05, 3.05, 0.02), new THREE.MeshStandardMaterial({ color: '#d6d4cd', roughness: 0.95 }), [merkez.x, -0.025, merkez.z])
  const golge = mesh(new THREE.PlaneGeometry(4.45, 3.05).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.22 }), [merkez.x, 0.002, merkez.z])
  zemin.receiveShadow = golge.receiveShadow = true
  sahne.add(zemin, golge)
  sahne.onBeforeRender = (_, __, cam) => {
    delete sahne.onBeforeRender // yalnız ilk çizimde
    const k = new THREE.Spherical().setFromVector3(cam.position.clone().sub(merkez))
    k.theta = THREE.MathUtils.degToRad(24)
    cam.position.setFromSpherical(k).add(merkez)
    cam.lookAt(merkez)
    cam.updateMatrixWorld()
  }
}

export default {
  ADLAR: MODEL_PARCALARI['abkant-pres'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 3.4, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
