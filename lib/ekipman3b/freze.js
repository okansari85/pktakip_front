// Üniversal freze tezgahı (konsollu) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\freze-bulgu-3b.html.
// Model: kolon arkada (-z), tabla x boyunca, +z ön (operatör tarafı), y yukarı; ölçüler metre. Model taslaktaki gibi (kusursuz).
// Taslaktan farkı: işaret noktaları bütün parçalarda (ilk altısı taslaktan); beton zemin modelin parçası (kadraja girer, her açıda sığar).
// Taslaktaki tür ayarları korunur: dikdörtgen beton zemin, ilk açı önden-sağdan 24°, arka kuralı noktanın yüzüne göre (varsayılan ön yüz), seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, tuvalDoku, yb, yonArkasi } from './yardimci'

const FZ = -0.03 // fener mili ekseninin z'si
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  caki_koruyucu: [0, 1.3, 0.09], acil_stop: [0.08, 1.8, 0.2], kayis_koruyucu: [0.08, 2.02, 0.13], volan: [0.81, 1.03, FZ],
  elektrik_panosu: [-0.456, 1.2, -0.57], talas_siperi: [0.15, 1.2, 0.117],
  govde: [0.24, 1.62, -0.34], ankraj: [0.48, 0.057, 0.456], talas_tavasi: [0.2, 0.18, 0.5], konsol: [-0.2, 0.84, 0.16], tabla: [0.55, 1.04, 0.1],
  mengene: [-0.135, 1.17, 0.05], kafa: [-0.05, 1.6, 0.12], ilerleme_kolu: [0.235, 0.85, 0.276], sogutma: [0.3, 1.528, -0.26],
  makine_lambasi: [0.35, 1.695, 0.02], uyari_levhasi: [0.306, 1.2, -0.66], pk_etiketi: [0.302, 0.92, -0.62]
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada.
// Hortum kafanın sağında (soldan ve arkadan kolon / kafa örter); lamba şapkasının tepesi (soldan kafa örter, öteki yönlerden görünür).
const YON = {
  volan: [1, 0, 0], elektrik_panosu: [-1, 0, 0], sogutma: [0.9, 0.3, 0.3], makine_lambasi: [0.3, 0.95, 0], uyari_levhasi: [1, 0, 0], pk_etiketi: [1, 0, 0]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan; dolgu / kalınlık style ile. ----
const CIZIM = {
  govde: `<rect class="cz dolu" x="34" y="14" width="32" height="70" rx="3"/><rect class="cz koyu" x="26" y="8" width="56" height="10" rx="3"/><rect class="cz dolu" x="16" y="84" width="68" height="8" rx="2"/>
    <path class="cz ince" d="M40 30H60M40 38H60"/><path class="kus" d="M48 52l5 5-4 4 6 6-4 4"/>`,
  ankraj: `<rect class="cz koyu" x="30" y="14" width="40" height="44"/><rect class="cz dolu" x="12" y="58" width="76" height="10" rx="2"/><path class="cz" d="M24 46V58M76 46V58"/>
    <rect class="cz koyu" x="19" y="40" width="10" height="6"/><rect class="kus" x="71" y="40" width="10" height="6" stroke-dasharray="2 2"/><path class="cz ince" d="M4 68H96"/><path class="cz kesik" d="M24 68V90M76 68V90"/>`,
  kafa: `<rect class="cz dolu" x="10" y="12" width="80" height="16" rx="3"/><rect class="cz dolu" x="32" y="28" width="40" height="40" rx="4"/><rect class="cz koyu" x="46" y="68" width="12" height="10"/>
    <rect class="cz koyu" x="38" y="78" width="28" height="8" rx="1"/><path class="cz ince" d="M40 86v4M48 86v4M56 86v4M64 86v4"/>${damla(30, 76)}${damla(24, 88)}`,
  caki_koruyucu: `<rect class="cz koyu" x="44" y="14" width="12" height="30"/><rect class="cz koyu" x="34" y="44" width="32" height="10" rx="1"/>
    <path class="cz" d="M22 30V62Q22 72 50 72Q78 72 78 62V30" style="stroke:#7fb3c8;stroke-width:3"/><rect class="cz" x="72" y="12" width="16" height="14" rx="2" style="fill:#ffd23f"/><path class="kus" d="M70 34l18 18M88 34l-18 18"/>`,
  tabla: `<rect class="cz dolu" x="4" y="38" width="92" height="20" rx="2"/><path class="cz koyu" d="M18 38v6h6v-6M46 38v6h6v-6M74 38v6h6v-6"/><rect class="cz koyu" x="30" y="58" width="40" height="14"/>
    <path class="kus" d="M30 36l4 4 4-4 4 4M58 36l4 4 4-4"/>`,
  mengene: `<rect class="cz koyu" x="10" y="60" width="80" height="16" rx="2"/><rect class="cz koyu" x="14" y="34" width="16" height="26"/><rect class="cz koyu" x="58" y="38" width="14" height="22"/>
    <rect class="cz dolu" x="30" y="40" width="28" height="20"/><path class="cz" d="M72 50H88M88 40V60" style="stroke-width:3"/><path class="kus" d="M20 34l4 8-4 6 4 8"/>`,
  konsol: `<rect class="cz dolu" x="8" y="8" width="20" height="84"/><path class="cz ince" d="M28 14V88"/><rect class="cz dolu" x="28" y="40" width="60" height="32" rx="3"/>
    <rect class="cz koyu" x="34" y="30" width="50" height="10"/><rect class="cz koyu" x="50" y="72" width="10" height="20"/><path class="kus" d="M62 50l6 4-4 4 6 4"/>`,
  volan: `<circle class="cz" cx="50" cy="50" r="32" style="stroke-width:3"/><circle class="cz koyu" cx="50" cy="50" r="7"/><path class="cz" d="M50 43V18M44 54L22 66M56 54L78 66"/>
    <path class="kus" d="M78 30l12-8"/><circle class="kus" cx="92" cy="20" r="4" stroke-dasharray="2 2"/><path class="kus" d="M74 22l6 4M70 30l6 2"/>`,
  ilerleme_kolu: `<rect class="cz dolu" x="16" y="36" width="56" height="52" rx="4"/><circle class="cz koyu" cx="36" cy="66" r="10"/><path class="cz" d="M56 48L80 18" style="stroke-width:3"/>
    <circle class="cz koyu" cx="82" cy="15" r="6"/><path class="kus" d="M70 40l6 6M76 40l-6 6"/><path class="kus" d="M62 28A28 28 0 0 1 90 34" stroke-dasharray="3 2"/>`,
  kayis_koruyucu: `<rect class="cz dolu" x="10" y="26" width="80" height="44" rx="10"/><circle class="cz ince" cx="28" cy="48" r="11"/><circle class="cz ince" cx="72" cy="48" r="8"/>
    <path class="cz kesik" d="M28 37L72 40M28 59L72 56"/><circle class="cz koyu" cx="50" cy="66" r="4"/><path class="kus" d="M43 59l14 14M57 59l-14 14"/>`,
  talas_siperi: `<rect class="cz" x="12" y="24" width="76" height="46" style="fill:#e3f2f8"/><path class="cz koyu" d="M12 24V80M88 24V80"/><rect class="cz koyu" x="6" y="76" width="12" height="8"/>
    <circle class="kus" cx="88" cy="80" r="5" stroke-dasharray="2 2"/><path class="kus" d="M40 30L48 42L44 50L56 64"/>`,
  sogutma: `<path class="cz" d="M14 90V42Q14 18 40 18Q62 18 64 40" style="stroke-width:5;stroke-dasharray:3 1.5"/><path class="cz" d="M64 40L68 56" style="stroke-width:3"/>
    <rect class="cz dolu" x="56" y="66" width="34" height="14"/><rect class="cz koyu" x="8" y="86" width="14" height="8"/>${damla(30, 27)}${damla(36, 36)}`,
  talas_tavasi: `<path class="cz" d="M8 38V70H92V38" style="fill:#eceef0"/><path class="cz ince" d="M14 64l6-6 4 4 6-8 5 5 7-6 6 7 6-5 8 6 6-4 6 5"/><path class="kus" d="M60 70l4 7-5 5 4 7"/>${damla(50, 84)}`,
  elektrik_panosu: `<rect class="cz dolu" x="18" y="10" width="64" height="80" rx="3"/><rect class="cz" x="52" y="22" width="22" height="22" style="fill:#ffd23f"/><path d="M56 33H70" stroke="#b71c1c" stroke-width="5" stroke-linecap="round"/>
    <rect class="cz koyu" x="24" y="46" width="5" height="14"/><path class="kus" d="M54 52h16v8M62 52v-5"/><path class="kus" d="M54 66l8 8M62 66l-8 8"/>`,
  acil_stop: `<rect class="cz dolu" x="26" y="46" width="48" height="42" rx="5"/><rect class="cz koyu" x="40" y="36" width="20" height="10"/><path class="cz" d="M26 36Q26 16 50 16Q74 16 74 36Z" style="fill:#b71c1c"/>
    <path class="kus" d="M50 88V92M50 95V99"/><path class="kus" d="M80 60l10 10M90 60l-10 10"/>`,
  makine_lambasi: `<rect class="cz koyu" x="10" y="80" width="22" height="8"/><path class="cz" d="M21 80L32 40L64 30" style="stroke-width:3"/><circle class="cz koyu" cx="32" cy="40" r="4"/>
    <path class="cz dolu" d="M62 26H80L88 46H54Z"/><path class="cz kesik" d="M71 50V62M62 50L56 60M80 50L86 60"/><path class="kus" d="M22 58l6 3-4 4 6 3"/>`,
  uyari_levhasi: `<rect class="cz" x="10" y="22" width="80" height="56" rx="3" style="fill:#fff"/><path class="cz" d="M28 30L42 54H14Z" style="fill:#eceef0"/><text class="olcu" x="28" y="51">!</text>
    <path class="cz ince" d="M50 36H82M50 45H82M18 62H82M24 70H76"/><path class="kus" d="M18 76L34 26M38 78L54 24M60 78L76 24" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: `<circle class="cz" cx="50" cy="50" r="34" style="fill:#fff"/><circle cx="50" cy="50" r="28" fill="none" stroke="#1e8e5a" stroke-width="5"/>
    <text x="50" y="49" text-anchor="middle" font-size="13" font-weight="800" fill="#1e8e5a" font-family="Segoe UI, Arial">P.K.</text><text x="50" y="63" text-anchor="middle" font-size="10" font-weight="700" fill="#1e8e5a" font-family="Segoe UI, Arial">2027</text>
    <path class="kus" d="M24 76 L76 24"/>`
}

// ---- Malzemeler (yeşil-gri döküm gövde, taşlanmış çelik tabla, şeffaf polikarbon siperler, açık gri pano, beton zemin) ----
const malzemeler = mat => ({
  yesil: mat('#7e9686', 0.25, 0.5), yesilK: mat('#5e7366', 0.3, 0.5), yesilA: mat('#93a99a', 0.2, 0.55),
  celik: mat('#9aa1a8', 0.85, 0.3), parlak: mat('#c9ced3', 0.95, 0.18), koyu: mat('#3a3f44', 0.5, 0.45), siyah: mat('#1c1e21', 0.1, 0.6),
  sac: mat('#a9b0b6', 0.6, 0.45), cinko: mat('#bfc5cb', 0.9, 0.3), kutu: mat('#d4d7d9', 0.2, 0.5), kutuK: mat('#c3c7ca', 0.2, 0.5),
  seffaf: mat('#cfe8f2', 0, 0.08, { transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }),
  sari: mat('#f2b600', 0.1, 0.5), kirmizi: mat('#c62828', 0.1, 0.4), hortum: mat('#2f6fb0', 0.1, 0.5), turuncu: mat('#e07b1f', 0.1, 0.5),
  lamba: mat('#3d4248', 0.4, 0.45, { side: THREE.DoubleSide }), ampul: mat('#fff6d8', 0, 0.3), zemin: mat('#d6d4cd', 0, 0.95)
})

// ---- Model yardımcıları (taslaktan; ortak olanlar yardimci.js'te) ----
// Taslaktaki gibi köşe yarıçapı en ince kenarı aşmaz; köşe koordinatlarıyla yuvarlatılmış kutu
const ybs = (w, h, d, r = 0.02) => yb(w, h, d, Math.min(r, Math.min(w, h, d) / 2.2))
const kt = (x1, x2, y1, y2, z1, z2, m, r = 0.01) => mesh(ybs(x2 - x1, y2 - y1, z2 - z1, r), m, [(x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2])
// x / y / z ekseni boyunca silindir, küre
const xsil = (r, uz, m, [x, y, z], seg = 20) => mesh(new THREE.CylinderGeometry(r, r, uz, seg).rotateZ(Math.PI / 2), m, [x, y, z])
const ysil = (r, uz, m, [x, y, z], seg = 20) => mesh(new THREE.CylinderGeometry(r, r, uz, seg), m, [x, y, z])
const zsil = (r, uz, m, [x, y, z], seg = 20) => mesh(new THREE.CylinderGeometry(r, r, uz, seg).rotateX(Math.PI / 2), m, [x, y, z])
const top = (r, m, p) => mesh(new THREE.SphereGeometry(r, 12, 8), m, p)

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; anahtarlı parçalara siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }
  // El çarkı: çember + göbek + 3 kol + kol tutamağı; eksen 'x' veya 'z'; yon: tutamağın çıktığı yön (+1 / -1)
  function cark(R, [x, y, z], eksen, yon = 1) {
    const n = [], d = (a, r) => eksen === 'z' ? [x + r * Math.cos(a), y + r * Math.sin(a), z] : [x, y + r * Math.sin(a), z + r * Math.cos(a)]
    const t = new THREE.TorusGeometry(R, 0.0065, 8, 28); if (eksen === 'x') t.rotateY(Math.PI / 2)
    n.push(mesh(t, M.parlak, [x, y, z]), eksen === 'z' ? zsil(0.016, 0.03, M.parlak, [x, y, z]) : xsil(0.016, 0.03, M.parlak, [x, y, z]))
    for (const a of [0.5, 2.6, 4.7]) n.push(cubuk(d(a, 0.012), d(a, R), 0.005, M.parlak))
    const u = d(0.5, R), u2 = eksen === 'z' ? [u[0], u[1], u[2] + 0.035 * yon] : [u[0] + 0.035 * yon, u[1], u[2]]
    n.push(cubuk(u, u2, 0.005, M.parlak), top(0.011, M.siyah, u2))
    return n
  }
  // Kol: gövdeden çıkan çubuk + siyah topuz
  const kol = (a, b, r = 0.006, tr = 0.016) => [cubuk(a, b, r, M.parlak), top(tr, M.siyah, b)]

  // ---- Gövde: taban (kaide) + kolon + kolon yan kapağı ----
  ekle('govde', kt(-0.43, 0.43, 0, 0.04, -0.82, 0.54, M.yesilK, 0.008), kt(-0.41, 0.41, 0.04, 0.14, -0.8, 0.52, M.yesil, 0.015),
    kt(-0.3, 0.3, 0.14, 1.8, -0.78, -0.34, M.yesil, 0.03), kt(0.3, 0.306, 0.26, 0.62, -0.7, -0.44, M.yesilA, 0.004),
    ...[[0.3, 0.29], [0.3, 0.59]].map(([x, y]) => kt(x + 0.004, x + 0.012, y - 0.015, y + 0.015, -0.47, -0.45, M.koyu, 0.003)))

  // ---- Zemin ankrajı: kaide köşelerinde kulaklar + ankraj cıvatası ve somunu ----
  const ank = []
  for (const x of [-0.48, 0.48]) for (const z of [-0.72, 0.44]) {
    ank.push(kt(x - 0.06, x + 0.06, 0, 0.05, z - 0.05, z + 0.05, M.yesilK, 0.006), ysil(0.008, 0.06, M.cinko, [x, 0.07, z], 8),
      mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 6), M.cinko, [x, 0.057, z]))
  }
  ekle('ankraj', ...ank)

  // ---- Talaş tavası: kaidenin önünde kenarlı sac tava ----
  ekle('talas_tavasi', kt(-0.39, 0.39, 0.14, 0.152, 0.18, 0.5, M.sac, 0.004), kt(-0.39, 0.39, 0.14, 0.22, 0.488, 0.5, M.sac, 0.003),
    kt(-0.39, 0.39, 0.14, 0.22, 0.18, 0.192, M.sac, 0.003), kt(-0.39, -0.378, 0.14, 0.22, 0.18, 0.5, M.sac, 0.003), kt(0.378, 0.39, 0.14, 0.22, 0.18, 0.5, M.sac, 0.003))

  // ---- Konsol + kızaklar: kolon önündeki dikey kırlangıç kızaklar, konsol, kaldırma vidası, sele (enine kızak) ----
  ekle('konsol', ...[-0.2, 0.2].map(x => kt(x - 0.04, x + 0.04, 0.2, 1.44, -0.35, -0.32, M.parlak, 0.004)),
    kt(-0.3, 0.3, 0.52, 0.9, -0.32, 0.16, M.yesil, 0.02), kt(-0.2, 0.2, 0.42, 0.53, -0.32, 0.05, M.yesil, 0.015),
    ysil(0.05, 0.12, M.yesilK, [0, 0.2, -0.05], 18), ysil(0.032, 0.18, M.parlak, [0, 0.34, -0.05], 16),
    ...[-0.22, 0.22].map(x => kt(x - 0.03, x + 0.03, 0.9, 0.915, -0.32, 0.16, M.parlak, 0.003)),
    kt(-0.26, 0.26, 0.905, 1.0, -0.3, 0.14, M.yesilK, 0.012), kt(-0.3, -0.26, 0.62, 0.7, -0.1, -0.02, M.koyu, 0.004))

  // ---- Tabla: T kanallı tabla, taşlanmış üst yüz, mil uçları, ilerleme mesnetleri ----
  ekle('tabla', kt(-0.7, 0.7, 1.0, 1.08, -0.16, 0.1, M.yesil, 0.01), kt(-0.68, 0.68, 1.077, 1.083, -0.15, 0.09, M.celik, 0.002),
    ...[-0.1, -0.03, 0.04].map(z => kt(-0.68, 0.68, 1.08, 1.085, z - 0.009, z + 0.009, M.siyah, 0.002)),
    ...[-0.725, 0.725].map(x => kt(x - 0.025, x + 0.025, 1.0, 1.065, FZ - 0.045, FZ + 0.045, M.yesilK, 0.006)),
    ...[-0.45, 0.45].map(x => kt(x - 0.02, x + 0.02, 1.01, 1.06, 0.1, 0.12, M.koyu, 0.004)))

  // ---- Mengene: gövde, sabit + hareketli çene, vida ve kolu; çeneler arasında bağlı iş parçası ----
  ekle('mengene', kt(-0.17, 0.15, 1.083, 1.13, -0.11, 0.05, M.koyu, 0.008), kt(-0.17, -0.1, 1.13, 1.215, -0.11, 0.05, M.koyu, 0.006),
    kt(-0.1, -0.094, 1.135, 1.205, -0.1, 0.04, M.parlak, 0.002), kt(0.06, 0.12, 1.13, 1.205, -0.1, 0.04, M.koyu, 0.006), kt(0.054, 0.06, 1.135, 1.2, -0.1, 0.04, M.parlak, 0.002),
    xsil(0.012, 0.13, M.parlak, [0.18, 1.155, FZ], 12), xsil(0.018, 0.02, M.parlak, [0.245, 1.155, FZ], 14),
    cubuk([0.245, 1.1, FZ], [0.245, 1.21, FZ], 0.006, M.parlak), top(0.011, M.siyah, [0.245, 1.1, FZ]), top(0.011, M.siyah, [0.245, 1.21, FZ]),
    ...[-0.14, 0.12].flatMap(x => [-0.13, 0.07].map(z => mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.02, 6), M.parlak, [x, 1.095, z]))))
  ekle(null, kt(-0.094, 0.054, 1.13, 1.2, -0.08, 0.02, M.celik, 0.003))

  // ---- Kafa: üst kol (ram), dikey kafa gövdesi, fener mili kovanı, mil burnu, freze çakısı, kovan kolu, hız kolu ----
  const kafa = [kt(-0.2, 0.2, 1.8, 1.96, -0.78, -0.05, M.yesil, 0.03), kt(-0.15, 0.15, 1.46, 1.96, -0.22, 0.12, M.yesil, 0.03),
    mesh(new THREE.CylinderGeometry(0.07, 0.085, 0.06, 24), M.yesilK, [0, 1.43, FZ]), ysil(0.042, 0.1, M.parlak, [0, 1.38, FZ], 20),
    ysil(0.034, 0.03, M.celik, [0, 1.325, FZ], 18), ysil(0.065, 0.04, M.koyu, [0, 1.29, FZ], 24),
    kt(-0.05, 0.05, 1.86, 1.92, 0.118, 0.124, M.kutu, 0.003), ...kol([-0.09, 1.72, 0.12], [-0.09, 1.74, 0.18])]
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; kafa.push(mesh(new THREE.BoxGeometry(0.014, 0.042, 0.012), M.parlak, [0.066 * Math.sin(a), 1.29, FZ + 0.066 * Math.cos(a)], [0, a, 0])) }
  kafa.push(xsil(0.022, 0.03, M.parlak, [0.165, 1.62, -0.05], 14))
  for (const a of [0.4, 2.5, 4.6]) { const u = [0.178, 1.62 + 0.1 * Math.sin(a), -0.05 + 0.1 * Math.cos(a)]; kafa.push(cubuk([0.17, 1.62, -0.05], u, 0.006, M.parlak), top(0.014, M.siyah, u)) }
  ekle('kafa', ...kafa)

  // ---- Çakı koruyucusu: çakıyı önden saran şeffaf ayarlı kapak (üst halka + alt kenar), ayar çubuğu ve kelebek somun, emniyet şalteri ----
  const CR = 0.12, CA = 3.8 // yarıçap, ön yay açısı
  ekle('caki_koruyucu', mesh(new THREE.CylinderGeometry(CR, CR, 0.17, 28, 1, true, -CA / 2, CA), M.seffaf, [0, 1.335, FZ]),
    mesh(new THREE.TorusGeometry(CR, 0.006, 6, 32).rotateX(Math.PI / 2), M.koyu, [0, 1.42, FZ]),
    mesh(new THREE.TorusGeometry(CR, 0.005, 6, 28, CA).rotateX(Math.PI / 2).rotateY((CA - Math.PI) / 2), M.koyu, [0, 1.25, FZ]),
    ...[-1, 1].map(s => cubuk([s * CR * Math.sin(CA / 2), 1.25, FZ + CR * Math.cos(CA / 2)], [s * CR * Math.sin(CA / 2), 1.42, FZ + CR * Math.cos(CA / 2)], 0.004, M.koyu)),
    cubuk([0.085, 1.42, -0.115], [0.085, 1.5, -0.115], 0.007, M.parlak), top(0.012, M.siyah, [0.105, 1.47, -0.115]),
    kt(0.15, 0.185, 1.47, 1.545, 0.02, 0.09, M.sari, 0.005), kt(0.16, 0.172, 1.43, 1.47, 0.05, 0.062, M.koyu, 0.002))

  // ---- Volanlar: tabla iki ucunda boyuna volan, konsol önünde enine volan, konsol kaldırma krankı ----
  ekle('volan', xsil(0.012, 0.05, M.parlak, [0.77, 1.03, FZ], 10), ...cark(0.075, [0.8, 1.03, FZ], 'x', 1),
    xsil(0.012, 0.05, M.parlak, [-0.77, 1.03, FZ], 10), ...cark(0.075, [-0.8, 1.03, FZ], 'x', -1),
    zsil(0.012, 0.04, M.parlak, [0, 0.78, 0.18], 10), ...cark(0.07, [0, 0.78, 0.205], 'z'),
    zsil(0.018, 0.04, M.parlak, [-0.2, 0.7, 0.18], 12), cubuk([-0.2, 0.7, 0.2], [-0.12, 0.64, 0.2], 0.007, M.parlak),
    cubuk([-0.12, 0.64, 0.2], [-0.12, 0.64, 0.25], 0.006, M.parlak), ysil(0.012, 0.03, M.siyah, [-0.12, 0.64, 0.255], 10).rotateX(Math.PI / 2))

  // ---- Otomatik ilerleme: konsol önünde ilerleme kutusu, hız seçme kadranı, ilerleme kolu; sele önünde tabla ilerleme kolu ----
  const kadranDoku = tuvalDoku(128, 128, (c) => {
    c.fillStyle = '#2b2f34'; c.beginPath(); c.arc(64, 64, 62, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#e8eaec'; c.lineWidth = 4
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; c.beginPath(); c.moveTo(64 + 44 * Math.cos(a), 64 + 44 * Math.sin(a)); c.lineTo(64 + 56 * Math.cos(a), 64 + 56 * Math.sin(a)); c.stroke() }
    c.fillStyle = '#ffc107'; c.fillRect(60, 14, 8, 40)
  })
  ekle('ilerleme_kolu', kt(0.12, 0.28, 0.56, 0.86, 0.16, 0.19, M.yesilA, 0.008), zsil(0.036, 0.012, M.koyu, [0.2, 0.65, 0.196], 20),
    mesh(new THREE.CircleGeometry(0.034, 24), new THREE.MeshStandardMaterial({ map: kadranDoku, roughness: 0.5 }), [0.2, 0.65, 0.2025]),
    ...kol([0.2, 0.79, 0.19], [0.235, 0.85, 0.26]), ...kol([0.16, 0.95, 0.14], [0.18, 0.975, 0.2], 0.005, 0.012))

  // ---- Kayış koruyucu kapağı: kafa üstünde kilitli sac kapak (motor kasnağından fener mili kasnağına) + üstünde motor ----
  ekle('kayis_koruyucu', kt(-0.15, 0.15, 1.96, 2.08, -0.56, 0.12, M.yesilA, 0.04), zsil(0.016, 0.014, M.parlak, [0.08, 2.02, 0.125], 16),
    kt(0.077, 0.083, 2.013, 2.027, 0.13, 0.134, M.siyah, 0.001), ...[-0.4, -0.05].map(z => xsil(0.009, 0.06, M.koyu, [-0.12, 2.085, z], 10)))
  ekle(null, ysil(0.09, 0.2, M.yesilK, [0, 2.18, -0.4], 24), ysil(0.07, 0.03, M.yesil, [0, 2.295, -0.4], 20), kt(0.08, 0.13, 2.12, 2.2, -0.43, -0.37, M.koyu, 0.006))

  // ---- Talaş siperi: tabla önünde kelepçeli şeffaf siper (çerçeveli) ----
  ekle('talas_siperi', mesh(new THREE.BoxGeometry(0.7, 0.2, 0.004), M.seffaf, [0, 1.18, 0.117]), kt(-0.35, 0.35, 1.275, 1.285, 0.11, 0.124, M.koyu, 0.003),
    ...[-0.35, 0.35].flatMap(x => [cubuk([x, 1.07, 0.117], [x, 1.285, 0.117], 0.006, M.koyu), kt(x - 0.022, x + 0.022, 1.02, 1.08, 0.1, 0.132, M.koyu, 0.004)]))

  // ---- Soğutma sıvısı: kaidede pompa, kolon yanından çıkan boru, vana bloğu, boğumlu hortum + nozul ----
  const hEgri = new THREE.CatmullRomCurve3([[0.27, 1.42, -0.32], [0.3, 1.52, -0.26], [0.2, 1.47, -0.17], [0.09, 1.37, -0.12], [0.05, 1.32, -0.1]].map(p => V(...p)))
  const sog = [kt(0.31, 0.41, 0.14, 0.26, -0.48, -0.36, M.koyu, 0.01), ysil(0.035, 0.08, M.yesilK, [0.36, 0.3, -0.42], 16),
    cubuk([0.33, 0.3, -0.4], [0.33, 1.41, -0.4], 0.009, M.koyu), cubuk([0.33, 1.41, -0.4], [0.3, 1.41, -0.33], 0.009, M.koyu),
    kt(0.24, 0.31, 1.38, 1.45, -0.345, -0.305, M.koyu, 0.004), top(0.012, M.kirmizi, [0.31, 1.47, -0.32]), mesh(new THREE.TubeGeometry(hEgri, 40, 0.008, 6), M.hortum),
    cubuk([0.05, 1.32, -0.1], [0.035, 1.285, -0.085], 0.006, M.turuncu)]
  for (let t = 0; t <= 1; t += 1 / 18) sog.push(top(0.0105, M.hortum, hEgri.getPoint(t).toArray()))
  ekle('sogutma', ...sog)

  // ---- Elektrik panosu (kolonun sol yanında, kapak sola bakar) + ana şalter + kablo borusu ----
  ekle('elektrik_panosu', kt(-0.44, -0.3, 0.75, 1.35, -0.72, -0.42, M.kutu, 0.01), kt(-0.446, -0.438, 0.77, 1.33, -0.7, -0.44, M.kutuK, 0.004),
    kt(-0.452, -0.444, 1.16, 1.24, -0.61, -0.53, M.sari, 0.003), xsil(0.016, 0.012, M.koyu, [-0.456, 1.2, -0.57], 14), mesh(ybs(0.014, 0.018, 0.075, 0.004), M.kirmizi, [-0.463, 1.2, -0.57]),
    xsil(0.01, 0.01, M.koyu, [-0.449, 0.95, -0.47], 12))
  ekle(null, cubuk([-0.37, 1.35, -0.57], [-0.37, 1.7, -0.57], 0.012, M.siyah), cubuk([-0.37, 1.7, -0.57], [-0.3, 1.7, -0.57], 0.012, M.siyah))

  // ---- Acil stop: kafa önünde sarı kutu + kırmızı mantar buton ----
  ekle('acil_stop', kt(0.04, 0.12, 1.76, 1.84, 0.12, 0.17, M.sari, 0.008), zsil(0.016, 0.02, M.kirmizi, [0.08, 1.8, 0.18], 14),
    mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.016, 20).rotateX(Math.PI / 2), M.kirmizi, [0.08, 1.8, 0.197]))

  // ---- Makine lambası: kolonun sağ yanında eklemli kol + çan şapka (tablanın üstüne bakar) ----
  ekle('makine_lambasi', xsil(0.035, 0.02, M.koyu, [0.31, 1.62, -0.55], 16), cubuk([0.31, 1.62, -0.55], [0.42, 1.8, -0.42], 0.009, M.koyu),
    top(0.016, M.koyu, [0.42, 1.8, -0.42]), cubuk([0.42, 1.8, -0.42], [0.35, 1.69, 0.0], 0.008, M.koyu),
    mesh(new THREE.ConeGeometry(0.05, 0.09, 16, 1, true), M.lamba, [0.35, 1.65, 0.02]), top(0.024, M.ampul, [0.35, 1.62, 0.02]))

  // ---- Uyarı levhası: "DÖNEN ÇAKI" (kolonun sağ yanında) ----
  const uyariDoku = tuvalDoku(300, 180, (c, w, h) => {
    c.fillStyle = '#ffd23f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    c.fillStyle = '#1f2328'; c.beginPath(); c.moveTo(56, 24); c.lineTo(100, 100); c.lineTo(12, 100); c.closePath(); c.fill()
    c.fillStyle = '#ffd23f'; c.font = '900 52px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('!', 56, 94)
    c.fillStyle = '#1f2328'; c.font = '900 40px Segoe UI, Arial'; c.fillText('DİKKAT', 200, 76)
    c.font = '800 26px Segoe UI, Arial'; c.fillText('DÖNEN ÇAKI', w / 2, 134); c.fillText('ELLE DOKUNMAYIN', w / 2, 162)
  })
  ekle('uyari_levhasi', kt(0.3, 0.305, 1.12, 1.28, -0.79, -0.53, M.cinko, 0.003),
    mesh(new THREE.PlaneGeometry(0.25, 0.15).rotateY(Math.PI / 2), new THREE.MeshStandardMaterial({ map: uyariDoku, roughness: 0.5 }), [0.3055, 1.2, -0.66]))

  // ---- Periyodik kontrol etiketi: kolonun sağ yanında yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.05, 28).rotateY(Math.PI / 2), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [0.3015, 0.92, -0.62]))

  // ---- Beton zemin (taslaktaki dikdörtgen platform, modelin altına ortalı) ----
  // Modelin parçası: sınır küresine, dolayısıyla dönüş merkezine ve kadraja girer (her açıda sığar). Yuvarlak platform kapalı (platform.olcek 0).
  const m = new THREE.Box3().setFromObject(model).getCenter(V())
  ekle(null, mesh(ybs(2.1, 0.05, 1.75, 0.02), M.zemin, [m.x, -0.025, m.z]))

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
  ADLAR: MODEL_PARCALARI.freze, NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.9, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
