// CNC dik işleme merkezi (3 eksen) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\cnc-bulgu-3b.html.
// Model: kabin x boyunca, +z ön (sürgülü kapılar; kumanda paneli sağ önde), talaş konveyörü ve pano arkada, y yukarı; ölçüler metre. Model taslaktaki gibi (kusursuz).
// Taslaktan farkı: işaret noktaları bütün parçalarda (ilk altısı taslaktan).
// Taslaktaki tür ayarları korunur: dikdörtgen beton zemin modelin altına ortalı ve kadraja dahil (taslaktaki gibi), ilk açı önden-sağdan 24°, arka kuralı noktanın yüzüne göre (varsayılan ön yüz), seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, tuvalDoku, yb, yonArkasi } from './yardimci'

const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde, kabin içindekiler camın arkasında). İlk altısı taslaktan.
const NOKTA = {
  kapi_kilidi: [0.005, 2.02, 0.747], acil_stop: [1.22, 1.22, 0.915], gozetleme_cami: [0.5, 1.5, 0.764], talas_konveyoru: [-0.238, 1.33, -1.55],
  elektrik_panosu: [0.86, 1.05, -1.22], hava_sartlandirici: [-1.13, 1.21, 0.35],
  kabin: [-0.1, 0.45, 0.7], ayak: [0.9, 0.013, 0.693], kapi: [-0.4, 0.92, 0.74], fener_mili: [0.17, 1.75, -0.08], tabla: [0.45, 0.97, -0.07],
  takim_magazini: [-1.211, 1.77, -0.3], cnc_paneli: [1.08, 1.64, 0.881], el_carki: [1.35, 1.395, 0.864], sogutma_tanki: [-0.86, 0.2, -1.286],
  buhar_emici: [-0.45, 2.69, -0.25], sinyal_kulesi: [0.85, 2.57, 0.5], uyari_levhasi: [-0.6, 0.6, 0.707], pk_etiketi: [0.6, 0.6, 0.702]
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada.
// Kabin içindekiler (fener mili, tabla) yalnız önden, camdan görünür; tavandaki buhar emici ve sinyal kulesi her yönden görünür (kamera hep üstlerinde).
const YON = {
  talas_konveyoru: [0.6, 0, -0.8], elektrik_panosu: [0, 0, -1], hava_sartlandirici: [-1, 0, 0], takim_magazini: [-1, 0, 0], sogutma_tanki: [0, 0, -1],
  buhar_emici: [0, 1, 0], sinyal_kulesi: [0, 1, 0]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan; dolgu / kalınlık style ile. ----
const CAM = 'style="fill:#e3f2f8"' // polikarbon cam dolgusu
const CIZIM = {
  kabin: `<rect class="cz dolu" x="8" y="14" width="84" height="76" rx="3"/><rect class="cz" x="22" y="28" width="56" height="34" ${CAM}/><rect x="8" y="19" width="84" height="5" style="fill:#1f5fa8"/>
    <path class="cz ince" d="M50 28V62"/><rect class="cz koyu" x="8" y="86" width="84" height="6"/><path class="kus" d="M80 66l4 5-3 4 5 6"/>`,
  ayak: `<rect class="cz dolu" x="12" y="12" width="76" height="18"/><path class="cz" d="M40 30V72" style="stroke-width:5"/><path class="cz koyu" d="M32 46h16l3 5-3 5H32l-3-5z"/>
    <rect class="cz koyu" x="22" y="72" width="36" height="8" rx="2"/><path class="cz ince" d="M4 82H96"/><rect class="cz koyu" x="64" y="74" width="26" height="6"/><path class="cz kesik" d="M77 80V94"/><rect class="kus" x="71" y="62" width="12" height="9" stroke-dasharray="2 2"/>`,
  kapi: `<path class="cz" d="M4 16H96M4 86H96" style="stroke-width:3"/><rect class="cz dolu" x="10" y="20" width="44" height="62"/><rect class="cz" x="17" y="28" width="26" height="46" ${CAM}/>
    <rect class="cz dolu" x="46" y="20" width="44" height="62"/><rect class="cz" x="57" y="28" width="26" height="46" ${CAM}/><path class="cz" d="M50 40V60M44 40V60" style="stroke-width:3"/>
    <circle class="kus" cx="80" cy="16" r="4"/><path class="kus" d="M72 8l16 16"/>`,
  kapi_kilidi: `<rect class="cz" x="24" y="24" width="44" height="28" rx="3" style="fill:#ffd23f"/><rect class="cz koyu" x="41" y="52" width="10" height="18"/><rect class="cz dolu" x="16" y="70" width="64" height="16"/>
    <path class="cz ince" d="M68 32H92"/><path class="kus" d="M30 24Q30 8 46 8Q62 8 62 24"/><circle class="kus dolu" cx="30" cy="24" r="2.5"/><circle class="kus dolu" cx="62" cy="24" r="2.5"/>`,
  gozetleme_cami: `<rect class="cz dolu" x="16" y="10" width="68" height="80" rx="2"/><rect class="cz" x="26" y="20" width="48" height="60" ${CAM}/>
    <path class="kus" d="M56 30l-7 12 8 6-10 13 4 9M49 42l-11-4M57 48l11 3"/>`,
  fener_mili: `<rect class="cz dolu" x="22" y="8" width="56" height="40" rx="3"/><path class="cz ince" d="M22 26H78"/><rect class="cz koyu" x="40" y="48" width="20" height="12"/>
    <path class="cz" d="M43 60L50 70L57 60" style="fill:#cfd3d8"/><path class="cz" d="M50 70V86" style="stroke-width:4"/><rect class="cz dolu" x="10" y="86" width="80" height="6"/>${damla(66, 60)}${damla(70, 72)}`,
  tabla: `<rect class="cz dolu" x="6" y="56" width="88" height="14" rx="2"/><path class="cz ince" d="M10 63H90"/><rect class="cz koyu" x="26" y="42" width="48" height="14"/>
    <rect class="cz dolu" x="28" y="28" width="10" height="14"/><rect class="cz dolu" x="62" y="28" width="10" height="14"/><rect class="cz" x="38" y="30" width="24" height="12" style="fill:#e3e6ea"/>
    <rect class="cz koyu" x="20" y="70" width="60" height="14"/><path class="kus" d="M64 46l4 4-3 3 4 5"/>`,
  takim_magazini: `<circle class="cz dolu" cx="50" cy="50" r="40"/><circle class="cz koyu" cx="50" cy="50" r="8"/>
    ${Array.from({ length: 12 }, (_, k) => { const a = k * Math.PI / 6, x = (50 + 28 * Math.cos(a)).toFixed(1), y = (50 + 28 * Math.sin(a)).toFixed(1); return k === 1 ? `<circle class="kus" cx="${x}" cy="${y}" r="5" stroke-dasharray="2 2"/>` : `<circle class="cz koyu" cx="${x}" cy="${y}" r="5"/>` }).join('')}`,
  cnc_paneli: `<rect class="cz dolu" x="16" y="8" width="68" height="84" rx="4"/><rect class="cz" x="24" y="16" width="52" height="34" style="fill:#1f3550"/>
    <path class="cz ince" d="M24 58H76M24 66H76M24 74H76M34 54V78M46 54V78M58 54V78"/><circle class="cz koyu" cx="30" cy="85" r="3"/><path class="kus" d="M58 20l-5 9 6 4-5 9"/>`,
  acil_stop: `<rect class="cz dolu" x="26" y="46" width="48" height="42" rx="5"/><rect class="cz koyu" x="40" y="36" width="20" height="10"/><path class="cz" d="M26 36Q26 16 50 16Q74 16 74 36Z" style="fill:#b71c1c"/>
    <path class="kus" d="M86 44V18M80 24l6-6 6 6"/><path class="kus" d="M8 30l4 4-3 3 4 4"/>`,
  el_carki: `<rect class="cz dolu" x="30" y="10" width="40" height="56" rx="6"/><circle class="cz" cx="50" cy="32" r="13" style="fill:#fff"/><circle class="cz koyu" cx="50" cy="32" r="3"/>
    <circle class="cz koyu" cx="42" cy="54" r="4"/><circle class="cz koyu" cx="58" cy="54" r="4"/><path class="cz" d="M50 66V74Q50 80 44 82"/><path class="kus" d="M38 84Q30 88 26 94"/><path class="kus" d="M38 78l8 8M46 78l-8 8"/>`,
  sogutma_tanki: `<rect class="cz" x="10" y="40" width="80" height="42" rx="3" style="fill:#c8d8e8"/><rect class="cz" x="18" y="48" width="6" height="26" style="fill:#e3f2f8"/>
    <rect class="cz koyu" x="62" y="22" width="14" height="18"/><path class="cz" d="M69 22V12H90" style="stroke-width:3"/><rect class="cz koyu" x="10" y="82" width="80" height="5"/>${damla(40, 92)}${damla(52, 94)}`,
  talas_konveyoru: `<path class="cz dolu" d="M6 70H38L70 28H84V40L46 82H6Z"/><path class="cz ince" d="M10 76H40L72 34"/><rect class="cz dolu" x="60" y="72" width="34" height="18"/>
    <circle class="cz koyu" cx="66" cy="92" r="3"/><circle class="cz koyu" cx="88" cy="92" r="3"/><path class="kus" d="M78 14l6 6-3 5 6 6M90 18l-8 4"/><circle class="kus" cx="80" cy="28" r="7" stroke-dasharray="3 2"/>`,
  buhar_emici: `<rect class="cz dolu" x="26" y="26" width="48" height="50" rx="5"/><rect class="cz" x="36" y="12" width="28" height="14" style="fill:#1f5fa8"/>
    <path class="cz" d="M74 60Q90 60 90 78V90" style="stroke-width:5;stroke:#9aa0a7"/><path class="cz ince" d="M32 40H68M32 48H68M32 56H68"/><path class="kus" d="M34 36l32 28M66 36L34 64"/>`,
  sinyal_kulesi: `<rect class="cz" x="38" y="12" width="24" height="18" style="fill:#e57373"/><rect class="cz" x="38" y="30" width="24" height="18" style="fill:#ffd54f"/>
    <rect class="cz" x="38" y="48" width="24" height="18" style="fill:#81c784"/><path class="cz" d="M50 66V82" style="stroke-width:4"/><rect class="cz koyu" x="34" y="82" width="32" height="6"/>
    <path class="kus" d="M66 32l10-4M66 40l12 0M66 46l10 4"/><path class="kus" d="M20 30l12 12M32 30L20 42"/>`,
  elektrik_panosu: `<rect class="cz dolu" x="18" y="10" width="64" height="80" rx="3"/><rect class="cz ince" x="30" y="66" width="22" height="16"/><path class="cz" d="M42 18l-8 14h10l-8 14" style="stroke:#f2b600;stroke-width:3"/>
    <rect class="cz koyu" x="70" y="40" width="5" height="16"/><path class="kus" d="M62 44h16v8M70 44v-5"/><path class="kus" d="M60 62l8 8M68 62l-8 8"/>`,
  hava_sartlandirici: `<rect class="cz koyu" x="34" y="34" width="32" height="22" rx="2"/><path class="cz" d="M38 56h24l-4 26H42Z" ${CAM}/><rect class="cz koyu" x="44" y="22" width="12" height="12"/>
    <path class="cz" d="M10 45H34M66 45H90" style="stroke-width:4"/><circle class="cz" cx="76" cy="22" r="12" style="fill:#fff"/><path class="kus" d="M76 22L68 28"/><path class="kus" d="M46 64l4 6-3 4 4 6"/>`,
  uyari_levhasi: `<rect class="cz" x="10" y="22" width="80" height="56" rx="3" style="fill:#fff"/><path class="cz" d="M28 30L42 54H14Z" style="fill:#eceef0"/><text class="olcu" x="28" y="51">!</text>
    <path class="cz ince" d="M50 36H82M50 45H82M18 62H82M24 70H76"/><path class="kus" d="M18 76L34 26M38 78L54 24M60 78L76 24" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: `<circle class="cz" cx="50" cy="50" r="34" style="fill:#fff"/><circle cx="50" cy="50" r="28" fill="none" stroke="#1e8e5a" stroke-width="5"/>
    <text x="50" y="49" text-anchor="middle" font-size="13" font-weight="800" fill="#1e8e5a" font-family="Segoe UI, Arial">P.K.</text><text x="50" y="63" text-anchor="middle" font-size="10" font-weight="700" fill="#1e8e5a" font-family="Segoe UI, Arial">2027</text>
    <path class="kus" d="M24 76 L76 24"/>`
}

// ---- Malzemeler (beyaz-gri kabin, mavi aksan, gri makine gövdesi, şeffaf polikarbon cam, beton zemin) ----
const malzemeler = mat => ({
  beyaz: mat('#e6e8ea', 0.15, 0.5), griA: mat('#c9cdd1', 0.2, 0.5), griK: mat('#8d949b', 0.35, 0.45), mavi: mat('#1f5fa8', 0.2, 0.45), tank: mat('#3f6d9e', 0.25, 0.5),
  celik: mat('#9aa1a8', 0.85, 0.3), parlak: mat('#c9ced3', 0.95, 0.18), koyu: mat('#3a3f44', 0.5, 0.45), siyah: mat('#1c1e21', 0.1, 0.6),
  sac: mat('#a9b0b6', 0.6, 0.45), cinko: mat('#bfc5cb', 0.9, 0.3), alu: mat('#d9dde1', 0.8, 0.3),
  seffaf: mat('#cfe8f2', 0, 0.08, { transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }),
  sari: mat('#f2b600', 0.1, 0.5), kirmizi: mat('#c62828', 0.1, 0.4), yesil: mat('#2e9d4f', 0.1, 0.4), hortum: mat('#2f6fb0', 0.1, 0.5),
  ampul: mat('#fff6d8', 0, 0.3), gosterge: mat('#8fc6e0', 0, 0.2), zemin: mat('#d6d4cd', 0, 0.95)
})

// ---- Model yardımcıları (taslaktan; ortak olanlar yardimci.js'te) ----
// Taslaktaki gibi köşe yarıçapı en ince kenarı aşmaz; köşe koordinatlarıyla yuvarlatılmış kutu
const ybs = (w, h, d, r = 0.02) => yb(w, h, d, Math.min(r, Math.min(w, h, d) / 2.2))
const kt = (x1, x2, y1, y2, z1, z2, m, r = 0.01) => mesh(ybs(x2 - x1, y2 - y1, z2 - z1, r), m, [(x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2])
// x / y / z ekseni boyunca silindir, noktalardan geçen boru, dokulu malzeme
const xsil = (r, uz, m, [x, y, z], seg = 20) => mesh(new THREE.CylinderGeometry(r, r, uz, seg).rotateZ(Math.PI / 2), m, [x, y, z])
const ysil = (r, uz, m, [x, y, z], seg = 20) => mesh(new THREE.CylinderGeometry(r, r, uz, seg), m, [x, y, z])
const zsil = (r, uz, m, [x, y, z], seg = 20) => mesh(new THREE.CylinderGeometry(r, r, uz, seg).rotateX(Math.PI / 2), m, [x, y, z])
const boru = (noktalar, r, m) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(noktalar.map(p => V(...p))), 32, r, 6), m)
const dokuMat = d => new THREE.MeshStandardMaterial({ map: d, roughness: 0.5 })

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; anahtarlı parçalara siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }

  // ---- Kabin: taban kaidesi, yan / arka / üst saclar, ön alt panel, kapı açıklığı (üst başlık + yan dikmeler), mavi şerit; iç gövde ve kolon ----
  ekle('kabin', kt(-1.0, 1.0, 0.1, 0.2, -0.8, 0.7, M.koyu, 0.01), kt(-1.0, 1.0, 0.2, 0.86, 0.66, 0.7, M.beyaz, 0.01),
    kt(-1.0, -0.96, 0.2, 2.2, -0.8, 0.7, M.beyaz, 0.01), kt(0.96, 1.0, 0.2, 2.2, -0.8, 0.7, M.beyaz, 0.01), kt(-1.0, 1.0, 0.2, 2.2, -0.8, -0.76, M.beyaz, 0.01),
    kt(-1.0, 1.0, 2.16, 2.22, -0.8, 0.7, M.beyaz, 0.01), kt(-1.0, 1.0, 1.94, 2.2, 0.66, 0.7, M.beyaz, 0.01),
    kt(-1.0, -0.8, 0.86, 1.94, 0.66, 0.7, M.beyaz, 0.01), kt(0.8, 1.0, 0.86, 1.94, 0.66, 0.7, M.beyaz, 0.01),
    kt(-1.0, 1.0, 2.07, 2.13, 0.7, 0.706, M.mavi, 0.002), kt(-1.006, -1.0, 2.07, 2.13, -0.8, 0.7, M.mavi, 0.002), kt(1.0, 1.006, 2.07, 2.13, -0.8, 0.7, M.mavi, 0.002),
    kt(-1.0, 1.0, 0.2, 0.26, 0.7, 0.706, M.mavi, 0.002))
  ekle(null, kt(-0.96, 0.96, 0.2, 0.84, -0.76, 0.66, M.griA, 0.01), kt(-0.95, 0.95, 0.84, 2.16, -0.76, -0.74, M.griA, 0.005), kt(-0.28, 0.28, 0.84, 2.1, -0.74, -0.5, M.griK, 0.02),
    kt(0.9, 0.94, 1.1, 1.8, 0.2, 0.3, M.ampul, 0.01)) // iç gövde, kolon, kabin aydınlatması

  // ---- Ayaklar: kaide altında ayarlı ayak (taban pabucu, dişli mil, kontra somun) + zemin ankraj cıvatası ----
  const ay = []
  for (const x of [-0.9, 0.9]) for (const z of [-0.7, -0.05, 0.6]) {
    ay.push(ysil(0.05, 0.025, M.koyu, [x, 0.0125, z], 16), ysil(0.012, 0.08, M.cinko, [x, 0.065, z], 10), mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.015, 6), M.cinko, [x, 0.06, z]),
      kt(x - 0.04, x + 0.04, 0, 0.008, z + 0.05, z + 0.11, M.koyu, 0.002), ysil(0.007, 0.03, M.cinko, [x, 0.02, z + 0.08], 8), mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.01, 6), M.cinko, [x, 0.013, z + 0.08]))
  }
  ekle('ayak', ...ay)

  // ---- Ön sürgülü kapılar: iki kanat (çerçeve + kulp), alt ve üst ray ----
  const kanat = (x1, x2, z1, z2, ic1, ic2) => [kt(x1, x2, 0.86, 0.98, z1, z2, M.beyaz, 0.008), kt(x1, x2, 1.84, 1.94, z1, z2, M.beyaz, 0.008),
    kt(x1, ic1, 0.98, 1.84, z1, z2, M.beyaz, 0.006), kt(ic2, x2, 0.98, 1.84, z1, z2, M.beyaz, 0.006)]
  ekle('kapi', ...kanat(-0.8, 0.02, 0.71, 0.74, -0.72, -0.14), ...kanat(-0.02, 0.8, 0.745, 0.775, 0.14, 0.72),
    kt(-0.12, -0.09, 1.2, 1.6, 0.74, 0.765, M.koyu, 0.006), kt(0.09, 0.12, 1.2, 1.6, 0.775, 0.8, M.koyu, 0.006),
    kt(-0.82, 0.82, 0.83, 0.86, 0.7, 0.785, M.koyu, 0.004), kt(-0.82, 0.82, 1.94, 1.975, 0.7, 0.79, M.koyu, 0.004))

  // ---- Gözetleme camları: iki kanadın büyük polikarbon camı ----
  ekle('gozetleme_cami', mesh(new THREE.BoxGeometry(0.58, 0.86, 0.006), M.seffaf, [-0.43, 1.41, 0.725]), mesh(new THREE.BoxGeometry(0.58, 0.86, 0.006), M.seffaf, [0.43, 1.41, 0.76]))

  // ---- Kapı kilidi / emniyet şalteri: üst başlıkta sarı şalter + sağ kanattan çıkan dil + kablo kanalı ----
  ekle('kapi_kilidi', kt(-0.05, 0.06, 1.98, 2.05, 0.7, 0.745, M.sari, 0.006), kt(0.005, 0.025, 1.975, 2.0, 0.745, 0.755, M.koyu, 0.002),
    kt(-0.03, 0.04, 2.025, 2.04, 0.744, 0.748, M.koyu, 0.002), kt(0.06, 0.4, 2.0, 2.03, 0.7, 0.72, M.koyu, 0.004))

  // ---- Fener mili: kafa, tahrik motoru, mil burnu, takım tutucu ve kesici takım ----
  ekle('fener_mili', kt(-0.2, 0.2, 1.42, 1.9, -0.6, -0.08, M.griA, 0.02), ysil(0.1, 0.22, M.koyu, [0, 2.0, -0.38], 20), kt(-0.21, 0.21, 1.6, 1.64, -0.081, -0.075, M.mavi, 0.002),
    ysil(0.06, 0.1, M.celik, [0, 1.37, -0.2], 24), mesh(new THREE.CylinderGeometry(0.035, 0.022, 0.05, 16), M.parlak, [0, 1.295, -0.2]), ysil(0.012, 0.11, M.parlak, [0, 1.215, -0.2], 12))

  // ---- Tabla: kızak (sele), T kanallı tabla, mengene ve bağlı iş parçası ----
  ekle('tabla', kt(-0.45, 0.45, 0.84, 0.9, -0.45, 0.2, M.griK, 0.01), kt(-0.62, 0.62, 0.9, 0.97, -0.38, 0.12, M.celik, 0.006),
    ...[-0.25, -0.13, -0.01].map(z => kt(-0.62, 0.62, 0.966, 0.972, z - 0.012, z + 0.012, M.siyah, 0.002)),
    kt(-0.16, 0.16, 0.97, 1.03, -0.32, 0.0, M.mavi, 0.006), kt(-0.12, 0.12, 1.03, 1.1, -0.32, -0.27, M.celik, 0.004), kt(-0.12, 0.12, 1.03, 1.1, -0.08, -0.03, M.celik, 0.004),
    kt(-0.09, 0.09, 1.03, 1.12, -0.27, -0.08, M.alu, 0.004), zsil(0.01, 0.1, M.parlak, [0, 1.0, 0.04], 10), cubuk([0, 1.0, 0.09], [0.07, 1.0, 0.09], 0.007, M.parlak))

  // ---- Takım magazini: sol yanda karusel tambur, mavi kapak, göbek, tahrik kutusu ----
  ekle('takim_magazini', xsil(0.36, 0.2, M.beyaz, [-1.1, 1.65, -0.3], 32), xsil(0.3, 0.012, M.mavi, [-1.205, 1.65, -0.3], 32), xsil(0.06, 0.03, M.koyu, [-1.215, 1.65, -0.3], 16),
    ...Array.from({ length: 12 }, (_, k) => xsil(0.022, 0.01, M.koyu, [-1.209, 1.65 + 0.24 * Math.sin(k * Math.PI / 6), -0.3 + 0.24 * Math.cos(k * Math.PI / 6)], 10)),
    kt(-1.16, -1.0, 2.0, 2.12, -0.4, -0.2, M.griA, 0.01))

  // ---- CNC kumanda paneli: sağ önde döner kola asılı panel, ekran ve tuş takımı (tuval dokusu), ayar düğmeleri ----
  const ekranDoku = tuvalDoku(340, 240, (c, w, h) => {
    c.fillStyle = '#0f2236'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f5fa8'; c.fillRect(0, 0, w, 30)
    c.fillStyle = '#ffffff'; c.font = '700 16px Segoe UI, Arial'; c.fillText('O1001  ·  OTOMATİK', 12, 21)
    c.font = '700 28px Consolas, monospace'; c.fillStyle = '#7fe0a0'; ['X   125.000', 'Y   -48.250', 'Z    12.500'].forEach((t, i) => c.fillText(t, 22, 76 + i * 42))
    c.fillStyle = '#9fb3c8'; c.font = '600 16px Segoe UI, Arial'; c.fillText('S 8000   F 1200   T05', 22, 216)
  })
  const tusDoku = tuvalDoku(300, 160, (c, w, h) => {
    c.fillStyle = '#bfc4c9'; c.fillRect(0, 0, w, h)
    for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) { c.fillStyle = k > 5 ? '#e9ecef' : '#4a4f55'; c.fillRect(10 + k * 36, 10 + r * 36, 30, 28) }
  })
  ekle('cnc_paneli', kt(0.92, 1.0, 1.9, 1.96, 0.7, 0.76, M.koyu, 0.006), cubuk([0.96, 1.93, 0.73], [1.08, 1.93, 0.83], 0.015, M.koyu), cubuk([1.08, 1.86, 0.83], [1.08, 1.94, 0.83], 0.02, M.koyu),
    kt(0.86, 1.3, 1.12, 1.86, 0.78, 0.88, M.griA, 0.02), kt(0.86, 1.3, 1.8, 1.86, 0.878, 0.882, M.mavi, 0.002),
    mesh(new THREE.PlaneGeometry(0.34, 0.24), dokuMat(ekranDoku), [1.08, 1.64, 0.881]), mesh(new THREE.PlaneGeometry(0.38, 0.2), dokuMat(tusDoku), [1.08, 1.39, 0.881]),
    zsil(0.025, 0.02, M.koyu, [0.94, 1.22, 0.89], 16), zsil(0.025, 0.02, M.koyu, [1.03, 1.22, 0.89], 16), zsil(0.014, 0.014, M.yesil, [1.11, 1.22, 0.887], 12))

  // ---- Acil stop: panelde sarı halka + kırmızı mantar buton ----
  ekle('acil_stop', zsil(0.04, 0.006, M.sari, [1.22, 1.22, 0.883], 20), zsil(0.016, 0.02, M.kirmizi, [1.22, 1.22, 0.893], 14),
    mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.016, 20).rotateX(Math.PI / 2), M.kirmizi, [1.22, 1.22, 0.908]))

  // ---- El çarkı (MPG): panelin sağında askıda el ünitesi, çark ve seçici düğme, spiral kablo ----
  ekle('el_carki', kt(1.3, 1.31, 1.42, 1.46, 0.8, 0.84, M.koyu, 0.002), kt(1.31, 1.39, 1.28, 1.46, 0.79, 0.85, M.koyu, 0.01),
    zsil(0.03, 0.014, M.parlak, [1.35, 1.395, 0.857], 20), zsil(0.006, 0.012, M.siyah, [1.37, 1.41, 0.869], 8), zsil(0.009, 0.01, M.kirmizi, [1.33, 1.31, 0.855], 10),
    boru([[1.35, 1.28, 0.82], [1.36, 1.14, 0.84], [1.3, 1.02, 0.86], [1.18, 1.0, 0.85], [1.1, 1.07, 0.83], [1.08, 1.12, 0.83]], 0.007, M.siyah))

  // ---- Soğutma sıvısı tankı: arka solda, seviye göstergesi, pompa ve boru ----
  ekle('sogutma_tanki', kt(-0.95, -0.05, 0.0, 0.42, -1.28, -0.8, M.tank, 0.012), kt(-0.95, -0.05, 0.42, 0.44, -1.28, -0.8, M.koyu, 0.004),
    kt(-0.88, -0.84, 0.08, 0.34, -1.286, -1.278, M.gosterge, 0.003), ysil(0.06, 0.18, M.koyu, [-0.15, 0.53, -1.05], 16), ysil(0.065, 0.03, M.griK, [-0.15, 0.635, -1.05], 16),
    cubuk([-0.15, 0.65, -1.05], [-0.15, 0.75, -1.05], 0.012, M.hortum), cubuk([-0.15, 0.75, -1.05], [-0.15, 0.75, -0.79], 0.012, M.hortum))

  // ---- Talaş konveyörü: tank üstünde yatay bölüm, eğik yükselen gövde, tahrik başı (sarı dişli koruyucu + motor), oluk, talaş arabası ----
  const egik = new THREE.Group(); egik.position.set(-0.5, 0.88, -1.225); egik.rotation.x = Math.atan2(0.74, 0.45)
  egik.add(mesh(ybs(0.44, 0.18, 0.87, 0.01), M.griK), mesh(new THREE.BoxGeometry(0.38, 0.01, 0.85), M.koyu, [0, 0.092, 0]))
  const araba = [kt(-0.76, -0.24, 0.1, 0.62, -1.98, -1.52, M.sac, 0.01), kt(-0.73, -0.27, 0.6, 0.625, -1.95, -1.55, M.koyu, 0.004),
    cubuk([-0.7, 0.6, -1.98], [-0.7, 0.78, -2.03], 0.01, M.koyu), cubuk([-0.3, 0.6, -1.98], [-0.3, 0.78, -2.03], 0.01, M.koyu), cubuk([-0.7, 0.78, -2.03], [-0.3, 0.78, -2.03], 0.012, M.koyu)]
  for (const x of [-0.72, -0.28]) for (const z of [-1.6, -1.9]) araba.push(xsil(0.05, 0.03, M.siyah, [x, 0.05, z], 14))
  ekle('talas_konveyoru', kt(-0.72, -0.28, 0.44, 0.6, -1.08, -0.78, M.griK, 0.01), egik, kt(-0.72, -0.28, 1.16, 1.34, -1.56, -1.38, M.griK, 0.012),
    kt(-0.28, -0.24, 1.14, 1.36, -1.58, -1.36, M.sari, 0.008), kt(-0.24, -0.18, 1.19, 1.31, -1.53, -1.41, M.mavi, 0.006), xsil(0.05, 0.12, M.koyu, [-0.12, 1.25, -1.47], 16),
    kt(-0.7, -0.3, 1.02, 1.18, -1.66, -1.5, M.griK, 0.008), ...araba)

  // ---- Yağ buharı emici: kabin üstünde silindir gövde, motor kapağı, esnek kanal ----
  ekle('buhar_emici', ysil(0.22, 0.03, M.koyu, [-0.45, 2.235, -0.25], 24), ysil(0.2, 0.34, M.beyaz, [-0.45, 2.42, -0.25], 24), ysil(0.205, 0.04, M.mavi, [-0.45, 2.5, -0.25], 24),
    mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.1, 20), M.mavi, [-0.45, 2.64, -0.25]), boru([[-0.25, 2.36, -0.25], [-0.12, 2.36, -0.25], [-0.05, 2.28, -0.25], [-0.05, 2.22, -0.25]], 0.04, M.griA))

  // ---- Sinyal kulesi: sağ ön köşede direk + yeşil / sarı / kırmızı ışık + kapak ----
  ekle('sinyal_kulesi', ysil(0.03, 0.02, M.koyu, [0.85, 2.23, 0.5], 14), ysil(0.012, 0.1, M.koyu, [0.85, 2.29, 0.5], 10),
    ysil(0.035, 0.07, M.yesil, [0.85, 2.375, 0.5], 18), ysil(0.035, 0.07, M.sari, [0.85, 2.445, 0.5], 18), ysil(0.035, 0.07, M.kirmizi, [0.85, 2.515, 0.5], 18), ysil(0.036, 0.02, M.koyu, [0.85, 2.56, 0.5], 18))

  // ---- Elektrik panosu: arka sağda ayaklı pano, kapak, kilitli kulp, uyarı etiketi, havalandırma, ana şalter (sağ yüz) ----
  const gerilimDoku = tuvalDoku(140, 120, (c, w, h) => {
    c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(70, 6); c.lineTo(134, 114); c.lineTo(6, 114); c.closePath(); c.fill(); c.strokeStyle = '#1f2328'; c.lineWidth = 8; c.stroke()
    c.fillStyle = '#1f2328'; c.beginPath(); c.moveTo(78, 34); c.lineTo(56, 74); c.lineTo(72, 74); c.lineTo(62, 104); c.lineTo(88, 62); c.lineTo(72, 62); c.closePath(); c.fill()
  })
  ekle('elektrik_panosu', kt(0.2, 0.95, 0.1, 2.0, -1.2, -0.8, M.beyaz, 0.01), kt(0.2, 0.95, 0.0, 0.1, -1.18, -0.82, M.koyu, 0.005), kt(0.24, 0.91, 0.15, 1.95, -1.207, -1.198, M.griA, 0.004),
    kt(0.84, 0.88, 0.95, 1.15, -1.218, -1.205, M.koyu, 0.004), zsil(0.008, 0.01, M.cinko, [0.86, 1.1, -1.222], 10), kt(0.4, 0.6, 0.3, 0.5, -1.212, -1.205, M.koyu, 0.003),
    mesh(new THREE.PlaneGeometry(0.14, 0.12).rotateY(Math.PI), dokuMat(gerilimDoku), [0.55, 1.7, -1.209]),
    xsil(0.035, 0.012, M.sari, [0.956, 1.45, -1.0], 18), kt(0.962, 0.972, 1.43, 1.47, -1.05, -0.95, M.kirmizi, 0.004))
  ekle(null, cubuk([0.58, 2.0, -1.0], [0.58, 2.1, -1.0], 0.02, M.siyah), cubuk([0.58, 2.1, -1.0], [0.58, 2.1, -0.79], 0.02, M.siyah)) // pano-kabin kablo borusu

  // ---- Hava hazırlama ünitesi: sol yanda bağlantı sacı, regülatör, filtre kabı, ayar topuzu, manometre (kadran dokusu), hortum ----
  const kadranDoku = tuvalDoku(160, 160, (c) => {
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(80, 80, 76, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#3a3f44'; c.lineWidth = 6; c.stroke()
    c.strokeStyle = '#2e9d4f'; c.lineWidth = 10; c.beginPath(); c.arc(80, 80, 56, Math.PI * 1.15, Math.PI * 1.6); c.stroke()
    c.strokeStyle = '#1f2328'; c.lineWidth = 3
    for (let k = 0; k <= 10; k++) { const a = Math.PI * (0.75 + k * 0.15); c.beginPath(); c.moveTo(80 + 62 * Math.cos(a), 80 + 62 * Math.sin(a)); c.lineTo(80 + 70 * Math.cos(a), 80 + 70 * Math.sin(a)); c.stroke() }
    c.fillStyle = '#1f2328'; c.font = '700 18px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('bar', 80, 122)
    c.strokeStyle = '#c62828'; c.lineWidth = 5; c.beginPath(); c.moveTo(80, 80); c.lineTo(80 + 54 * Math.cos(Math.PI * 1.65), 80 + 54 * Math.sin(Math.PI * 1.65)); c.stroke() // ~6 bar
    c.fillStyle = '#1f2328'; c.beginPath(); c.arc(80, 80, 7, 0, Math.PI * 2); c.fill()
  })
  ekle('hava_sartlandirici', kt(-1.012, -1.0, 0.95, 1.35, 0.2, 0.5, M.koyu, 0.003), kt(-1.1, -1.012, 1.13, 1.27, 0.3, 0.4, M.griK, 0.008),
    ysil(0.03, 0.15, M.seffaf, [-1.056, 1.055, 0.35], 16), ysil(0.034, 0.02, M.koyu, [-1.056, 1.12, 0.35], 16), ysil(0.018, 0.05, M.siyah, [-1.056, 1.295, 0.35], 12),
    xsil(0.035, 0.02, M.cinko, [-1.11, 1.21, 0.35], 20), mesh(new THREE.CircleGeometry(0.031, 24).rotateY(-Math.PI / 2), dokuMat(kadranDoku), [-1.1205, 1.21, 0.35]),
    boru([[-1.056, 1.2, 0.4], [-1.056, 1.2, 0.46], [-1.03, 1.1, 0.5], [-1.0, 1.0, 0.52]], 0.008, M.hortum))

  // ---- Uyarı levhası: ön alt panelde "KAPI AÇIKKEN ÇALIŞTIRMAYIN" ----
  const uyariDoku = tuvalDoku(300, 180, (c, w, h) => {
    c.fillStyle = '#ffd23f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    c.fillStyle = '#1f2328'; c.beginPath(); c.moveTo(56, 24); c.lineTo(100, 100); c.lineTo(12, 100); c.closePath(); c.fill()
    c.fillStyle = '#ffd23f'; c.font = '900 52px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('!', 56, 94)
    c.fillStyle = '#1f2328'; c.font = '900 40px Segoe UI, Arial'; c.fillText('DİKKAT', 200, 76)
    c.font = '800 24px Segoe UI, Arial'; c.fillText('KAPI AÇIKKEN', w / 2, 134); c.fillText('ÇALIŞTIRMAYIN', w / 2, 162)
  })
  ekle('uyari_levhasi', kt(-0.74, -0.46, 0.51, 0.69, 0.7, 0.706, M.cinko, 0.003), mesh(new THREE.PlaneGeometry(0.26, 0.16), dokuMat(uyariDoku), [-0.6, 0.6, 0.7065]))

  // ---- Periyodik kontrol etiketi: ön alt panelde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.05, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [0.6, 0.6, 0.7015]))

  // ---- Beton zemin (taslaktaki dikdörtgen platform, modelin altına ortalı) ----
  // Modelin parçası: sınır küresine, dolayısıyla dönüş merkezine ve kadraja girer (her açıda sığar). Yuvarlak platform kapalı (platform.olcek 0).
  const m = new THREE.Box3().setFromObject(model).getCenter(V())
  ekle(null, mesh(ybs(2.9, 0.05, 3.2, 0.02), M.zemin, [m.x, -0.025, m.z]))

  ilkAci(model, 24)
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
  ADLAR: MODEL_PARCALARI.cnc, NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 3.4, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
