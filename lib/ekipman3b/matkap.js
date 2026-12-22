// Sütunlu matkap tezgahı 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\matkap-bulgu-3b.html.
// Model: sütun arkada (z -0.2), tabla ve mandren önde, +z ön (operatör tarafı), y yukarı; ölçüler metre. Model taslaktaki gibi (kusursuz).
// Taslaktan farkı: işaret noktaları bütün parçalarda (ilk altısı taslaktan); kart çizimlerinde çizgi kalınlıkları da style ile (öznitelik olarak .cz CSS'i eziyordu);
// beton zemin modelin parçası (kadraja girer, her açıda sığar). Kamera uzaklığı sahne.js'in sınır küresine göre (taslağın dar model hesabıyla hemen hemen aynı).
// Taslaktaki tür ayarları korunur: dikdörtgen beton zemin, ilk açı önden-sağdan 34°, arka kuralı noktanın yüzüne göre (varsayılan ön yüz), seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, tuvalDoku, yb, yonArkasi } from './yardimci'

const SZ = 0.04 // fener mili ekseninin z'si
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  mandren_koruyucu: [0, 0.98, 0.126], acil_stop: [-0.095, 1.465, 0.206], kayis_koruyucu: [0.172, 1.66, -0.02], mengene: [0.13, 0.78, 0.04],
  tabla: [-0.14, 0.68, -0.14], topraklama: [0.19, 0.09, -0.32],
  taban: [0.1, 0.035, 0.24], ankraj: [0.215, 0.081, 0.216], sutun: [0.0318, 1.18, -0.168], kafa: [0, 1.38, 0.13], mandren: [0, 1.07, 0.0758],
  ilerleme_kolu: [0.21, 1.289, 0.185], sogutma: [-0.198, 1.15, 0.08], salter: [0.095, 1.5, 0.172], makine_lambasi: [-0.23, 1.57, 0.1325],
  uyari_levhasi: [0, 0.455, -0.135], pk_etiketi: [0, 1.47, 0.131]
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada.
// Sütun: kremayerin sağında önden 45°; hortum ve lamba kafanın solunda (önden ve soldan görünür, sağdan kafa örter).
const YON = {
  kayis_koruyucu: [1, 0, 0], mengene: [0.3, 0.9, 0.3], tabla: [-0.7, 0, 0.7], topraklama: [0.4, 0.8, -0.4],
  sutun: [0.7, 0, 0.7], sogutma: [-0.7, 0, 0.7], makine_lambasi: [-0.6, 0, 0.8]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan; dolgu / kalınlık style ile. ----
const CIZIM = {
  taban: `<rect class="cz dolu" x="44" y="10" width="12" height="40"/><rect class="cz koyu" x="36" y="50" width="28" height="10"/><rect class="cz dolu" x="8" y="60" width="84" height="18" rx="3"/>
    <path class="cz ince" d="M24 60V78M76 60V78"/><path class="kus" d="M60 64l4 4-3 3 4 5"/>`,
  ankraj: `<rect class="cz koyu" x="30" y="14" width="40" height="44"/><rect class="cz dolu" x="12" y="58" width="76" height="10" rx="2"/><path class="cz" d="M24 46V58M76 46V58"/>
    <rect class="cz koyu" x="19" y="40" width="10" height="6"/><rect class="kus" x="71" y="40" width="10" height="6" stroke-dasharray="2 2"/><path class="cz ince" d="M4 68H96"/><path class="cz kesik" d="M24 68V90M76 68V90"/>`,
  sutun: `<rect class="cz dolu" x="38" y="6" width="22" height="88" rx="3"/><path class="cz ince" d="M60 12V88"/>
    <path class="cz ince" d="M60 18h5M60 26h5M60 34h5M60 42h5M60 50h5M60 58h5M60 66h5M60 74h5M60 82h5"/><path class="kus" d="M32 38Q26 50 32 62"/>`,
  kafa: `<rect class="cz dolu" x="10" y="18" width="80" height="12" rx="4"/><rect class="cz dolu" x="14" y="30" width="58" height="38" rx="5"/><rect class="cz koyu" x="72" y="30" width="18" height="34" rx="4"/>
    <rect class="cz koyu" x="36" y="68" width="14" height="12"/><rect class="cz ince" x="22" y="40" width="20" height="16"/>${damla(30, 82)}${damla(22, 92)}`,
  kayis_koruyucu: `<rect class="cz dolu" x="8" y="22" width="84" height="40" rx="10"/><circle class="cz ince" cx="28" cy="42" r="12"/><circle class="cz ince" cx="72" cy="42" r="8"/>
    <path class="cz kesik" d="M28 30L72 34M28 54L72 50"/><circle class="cz koyu" cx="50" cy="70" r="5"/><path class="kus" d="M42 62l16 16M58 62l-16 16"/>`,
  mandren: `<rect class="cz dolu" x="42" y="6" width="16" height="18"/><path class="cz koyu" d="M34 24H66L62 52H38Z"/><rect class="cz koyu" x="44" y="52" width="12" height="6"/>
    <path class="cz" d="M50 58V84" style="stroke-width:4"/><circle class="cz ince" cx="44" cy="38" r="2"/><path class="kus" d="M45 86l5 7 5-7"/><path class="kus" d="M58 30l4 6-3 3 4 6"/>`,
  mandren_koruyucu: `<path class="cz" d="M50 6V26" style="stroke-width:5"/><path class="cz koyu" d="M38 26H62L58 46H42Z"/><path class="cz" d="M50 46V70" style="stroke-width:3"/>
    <rect class="cz" x="20" y="34" width="60" height="38" rx="4" style="fill:#e3f2f8;fill-opacity:.75"/><rect class="cz" x="68" y="8" width="22" height="14" rx="2" style="fill:#ffd23f"/><path class="cz" d="M76 22V34"/>
    <path class="kus" d="M70 26l18 18M88 26l-18 18"/>`,
  ilerleme_kolu: `<circle class="cz koyu" cx="50" cy="50" r="10"/><path class="cz" d="M50 40V14M41 55L19 68" style="stroke-width:3"/><circle class="cz koyu" cx="50" cy="11" r="6"/><circle class="cz koyu" cx="16" cy="70" r="6"/>
    <path class="kus" d="M59 55L72 64L80 78"/><circle class="kus dolu" cx="81" cy="81" r="6"/>`,
  tabla: `<rect class="cz dolu" x="6" y="34" width="60" height="10" rx="2"/><rect class="cz dolu" x="58" y="34" width="18" height="28"/><rect class="cz dolu" x="76" y="6" width="12" height="88"/>
    <path class="cz ince" d="M88 14h4M88 22h4M88 30h4M88 38h4M88 46h4M88 54h4M88 62h4M88 70h4"/><path class="cz" d="M58 56L44 70"/><circle class="cz koyu" cx="42" cy="72" r="5"/>
    <path class="kus" d="M26 52V80M20 74l6 7 6-7"/>`,
  mengene: `<rect class="cz dolu" x="10" y="62" width="76" height="12"/><rect class="cz dolu" x="14" y="34" width="16" height="28"/><rect class="cz dolu" x="56" y="40" width="16" height="22"/>
    <rect class="cz koyu" x="30" y="42" width="26" height="20"/><path class="cz" d="M72 50H92M92 42V58"/><rect class="cz koyu" x="4" y="74" width="92" height="6"/>
    <path class="cz" d="M18 58V88"/><path class="kus" d="M80 58V88" stroke-dasharray="3 2"/><path class="kus" d="M74 62h12"/>`,
  sogutma: `<rect class="cz koyu" x="6" y="6" width="18" height="10"/><path class="cz" d="M15 16V40Q15 66 40 70L70 74" stroke-dasharray="3 1.5" style="stroke-width:5"/>
    <path class="cz" d="M70 74L86 76" style="stroke:#e07b1f;stroke-width:3"/><path class="kus" d="M20 46l8 4"/>${damla(28, 60)}${damla(22, 72)}`,
  salter: `<rect class="cz dolu" x="28" y="12" width="44" height="76" rx="5"/><circle cx="50" cy="34" r="10" style="fill:#2e9e4f;stroke:#2b2f34;stroke-width:2.2"/>
    <circle cx="50" cy="66" r="10" style="fill:#1c1e21;stroke:#2b2f34;stroke-width:2.2"/><path class="kus" d="M78 28l12 12M90 28l-12 12"/>`,
  acil_stop: `<rect class="cz dolu" x="26" y="46" width="48" height="42" rx="5"/><rect class="cz koyu" x="40" y="36" width="20" height="10"/><path class="cz" d="M26 36Q26 16 50 16Q74 16 74 36Z" style="fill:#b71c1c"/>
    <path class="kus" d="M50 88V92M50 95V99"/><path class="kus" d="M80 60l10 10M90 60l-10 10"/>`,
  makine_lambasi: `<rect class="cz koyu" x="10" y="80" width="22" height="8"/><path class="cz" d="M21 80L32 40L64 30" style="stroke-width:3"/><circle class="cz koyu" cx="32" cy="40" r="4"/>
    <path class="cz dolu" d="M62 26H80L88 46H54Z"/><path class="cz kesik" d="M71 50V62M62 50L56 60M80 50L86 60"/><path class="kus" d="M22 58l6 3-4 4 6 3"/>`,
  uyari_levhasi: `<rect class="cz" x="10" y="20" width="80" height="60" rx="3" style="fill:#fff"/><path class="cz" d="M28 28L42 52H14Z" style="fill:#eceef0"/><text class="olcu" x="28" y="49">!</text>
    <path class="cz ince" d="M50 34H82M50 43H82M18 62H82M24 70H76"/><path class="kus" d="M18 78L34 22M38 80L54 22M60 80L76 22" stroke-dasharray="3 2.5"/>`,
  topraklama: `<rect class="cz dolu" x="10" y="64" width="80" height="16" rx="2"/><path class="cz" d="M30 64V54" style="stroke-width:3"/><rect class="cz koyu" x="22" y="48" width="16" height="6"/>
    <path class="cz" d="M34 50Q56 46 60 26" style="stroke:#2e8b3e;stroke-width:4"/><path class="cz" d="M54 26H66M56 20H64M58 14H62"/><path class="kus" d="M18 44l3-5 3 5M38 44l3-5 3 5"/>
    <circle class="kus dolu" cx="26" cy="58" r="2"/><circle class="kus dolu" cx="35" cy="60" r="2"/>`,
  pk_etiketi: `<circle class="cz" cx="50" cy="50" r="34" style="fill:#fff"/><circle cx="50" cy="50" r="28" fill="none" stroke="#1e8e5a" stroke-width="5"/>
    <text x="50" y="49" text-anchor="middle" font-size="13" font-weight="800" fill="#1e8e5a" font-family="Segoe UI, Arial">P.K.</text><text x="50" y="63" text-anchor="middle" font-size="10" font-weight="700" fill="#1e8e5a" font-family="Segoe UI, Arial">2027</text>
    <path class="kus" d="M24 76 L76 24"/>`
}

// ---- Malzemeler (gri-yeşil döküm gövde, taşlanmış çelik sütun, şeffaf polikarbon koruyucu, açık gri kutular, beton zemin) ----
const malzemeler = mat => ({
  yesil: mat('#7e9686', 0.25, 0.5), yesilK: mat('#5e7366', 0.3, 0.5), yesilA: mat('#93a99a', 0.2, 0.55),
  celik: mat('#9aa1a8', 0.85, 0.3), parlak: mat('#c9ced3', 0.95, 0.18), koyu: mat('#3a3f44', 0.5, 0.45), siyah: mat('#1c1e21', 0.1, 0.6),
  cinko: mat('#bfc5cb', 0.9, 0.3), kutu: mat('#d4d7d9', 0.2, 0.5), bakir: mat('#c07a3e', 0.9, 0.35),
  seffaf: mat('#cfe8f2', 0, 0.08, { transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }),
  sari: mat('#f2b600', 0.1, 0.5), kirmizi: mat('#c62828', 0.1, 0.4), yesilB: mat('#2e9e4f', 0.1, 0.4), turuncu: mat('#e07b1f', 0.1, 0.5),
  hortum: mat('#2f6fb0', 0.1, 0.5), ahsap: mat('#b98a55', 0, 0.7), kil: mat('#e8dcc0', 0, 0.9),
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
  // Kol: gövdeden çıkan çubuk + siyah topuz
  const kol = (a, b, r = 0.006, tr = 0.016) => [cubuk(a, b, r, M.parlak), top(tr, M.siyah, b)]
  // Somun + pul (y yukarı)
  const somun = (x, y, z, r = 0.016) => [ysil(r * 1.35, 0.004, M.cinko, [x, y + 0.002, z], 16), ysil(r, 0.014, M.cinko, [x, y + 0.011, z], 6)]

  // ---- Taban plakası: döküm taban, üstte T kanallı iş yüzeyi, sütun flanşı ve cıvataları ----
  ekle('taban', kt(-0.25, 0.25, 0, 0.07, -0.38, 0.24, M.yesil, 0.015), kt(-0.19, 0.19, 0.07, 0.082, -0.1, 0.2, M.yesilA, 0.004),
    ...[-0.07, 0.07].map(x => kt(x - 0.012, x + 0.012, 0.081, 0.084, -0.09, 0.19, M.koyu, 0.002)),
    ysil(0.088, 0.04, M.yesil, [0, 0.09, -0.2], 28), ...[0.8, 2.4, 3.9, 5.5].map(a => ysil(0.009, 0.012, M.koyu, [0.07 * Math.cos(a), 0.114, -0.2 + 0.07 * Math.sin(a)], 6)))

  // ---- Zemin ankrajı: taban köşelerinde ankraj cıvatası + somun + pul ----
  ekle('ankraj', ...[-0.215, 0.215].flatMap(x => [-0.34, 0.2].flatMap(z => [ysil(0.008, 0.05, M.cinko, [x, 0.085, z], 8), ...somun(x, 0.07, z)])))

  // ---- Sütun: taşlanmış çelik sütun + üst dayama bileziği ----
  ekle('sutun', ysil(0.045, 1.4, M.parlak, [0, 0.8, -0.2], 24), ysil(0.054, 0.025, M.yesilK, [0, 1.265, -0.2], 24))

  // ---- Tabla: kremayerli sütun bileziği, kol, T kanallı tabla, yükseklik ayar krankı, sıkma kolu ----
  ekle('tabla', kt(-0.012, 0.012, 0.22, 1.25, -0.158, -0.146, M.koyu, 0.002), ysil(0.068, 0.15, M.yesil, [0, 0.655, -0.2], 24),
    kt(-0.06, 0.06, 0.63, 0.71, -0.2, -0.12, M.yesil, 0.01), kt(-0.2, 0.2, 0.7, 0.74, -0.13, 0.21, M.yesil, 0.01),
    ...[-0.08, 0.08].map(x => kt(x - 0.012, x + 0.012, 0.739, 0.742, -0.12, 0.2, M.koyu, 0.002)),
    xsil(0.01, 0.05, M.parlak, [0.09, 0.63, -0.2], 10), cubuk([0.115, 0.63, -0.2], [0.115, 0.55, -0.16], 0.008, M.parlak), xsil(0.012, 0.05, M.siyah, [0.14, 0.55, -0.16], 10),
    ...kol([-0.065, 0.68, -0.2], [-0.14, 0.68, -0.14]))

  // ---- Makine mengenesi: taban, sabit ve hareketli çene, mil + kol, tablaya cıvatalı kulaklar + bağlı iş parçası ----
  ekle('mengene', kt(-0.09, 0.09, 0.74, 0.77, -0.07, 0.17, M.yesilK, 0.006), kt(-0.15, 0.15, 0.74, 0.755, 0.0, 0.08, M.yesilK, 0.004),
    ...[-0.13, 0.13].flatMap(x => [ysil(0.006, 0.03, M.cinko, [x, 0.765, 0.04], 8), ...somun(x, 0.755, 0.04, 0.012)]),
    kt(-0.09, 0.09, 0.77, 0.84, -0.07, -0.035, M.yesilK, 0.006), kt(-0.08, 0.08, 0.78, 0.835, -0.035, -0.03, M.parlak, 0.002),
    kt(-0.09, 0.09, 0.77, 0.83, 0.075, 0.11, M.yesilK, 0.006), kt(-0.08, 0.08, 0.78, 0.825, 0.07, 0.075, M.parlak, 0.002),
    zsil(0.008, 0.1, M.parlak, [0, 0.8, 0.16], 10), xsil(0.006, 0.15, M.parlak, [0, 0.8, 0.21], 10), xsil(0.012, 0.025, M.siyah, [-0.085, 0.8, 0.21], 10), xsil(0.012, 0.025, M.siyah, [0.085, 0.8, 0.21], 10))
  ekle(null, kt(-0.065, 0.065, 0.77, 0.85, -0.03, 0.07, M.celik, 0.003)) // iş parçası

  // ---- Kafa: dişli/kayış gövdesi, fener mili yuvası, motor (arkada) + klemens kutusu, sütun sıkma cıvataları, devir kolu ----
  ekle('kafa', kt(-0.16, 0.16, 1.28, 1.6, -0.3, 0.13, M.yesil, 0.04), ysil(0.055, 0.06, M.yesil, [0, 1.25, SZ], 24),
    kt(-0.07, 0.07, 1.5, 1.6, -0.34, -0.29, M.yesil, 0.01), ysil(0.085, 0.24, M.yesilA, [0, 1.47, -0.4], 24), ysil(0.072, 0.03, M.koyu, [0, 1.335, -0.4], 20),
    kt(0.07, 0.12, 1.42, 1.52, -0.44, -0.36, M.yesilK, 0.008), ...[1.34, 1.46].map(y => zsil(0.009, 0.03, M.koyu, [0.05, y, -0.31], 6)),
    ...kol([-0.16, 1.4, -0.18], [-0.2, 1.43, -0.18], 0.006, 0.014))

  // ---- Kayış koruyucu kapağı: kafa üstünde menteşeli kilitli kapak (kilit sağ yüzde) + kapak şalteri ----
  ekle('kayis_koruyucu', kt(-0.17, 0.17, 1.6, 1.72, -0.5, 0.14, M.yesil, 0.04), xsil(0.014, 0.012, M.parlak, [0.172, 1.66, -0.02], 16), kt(0.177, 0.179, 1.653, 1.667, -0.023, -0.017, M.siyah, 0.001),
    ...[-0.1, 0.1].map(x => xsil(0.009, 0.06, M.koyu, [x, 1.61, -0.505], 10)), kt(0.16, 0.19, 1.56, 1.6, -0.12, -0.06, M.sari, 0.004), kt(0.175, 0.185, 1.6, 1.61, -0.1, -0.08, M.koyu, 0.002))

  // ---- Fener mili + mandren + matkap ucu ----
  ekle('mandren', ysil(0.028, 0.12, M.parlak, [0, 1.18, SZ], 20), mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.08, 20), M.celik, [0, 1.08, SZ]),
    ysil(0.02, 0.02, M.celik, [0, 1.03, SZ], 16), ysil(0.0055, 0.115, M.koyu, [0, 0.9625, SZ], 8), mesh(new THREE.ConeGeometry(0.0055, 0.012, 8).rotateX(Math.PI), M.koyu, [0, 0.899, SZ]),
    ...[0, 2.1, 4.2].map(a => zsil(0.004, 0.006, M.siyah, [0.035 * Math.sin(a), 1.09, SZ + 0.035 * Math.cos(a)], 6)))

  // ---- Mandren koruyucusu: mandreni önden saran şeffaf ayarlı siper + çerçeve + taşıyıcı çubuk + emniyet şalteri ----
  const KR0 = 0.085, KT = 3.8 // yarıçap, siper açısı (önden)
  const halka = y => mesh(new THREE.TorusGeometry(KR0, 0.005, 6, 24, KT).rotateZ(Math.PI / 2 - KT / 2).rotateX(Math.PI / 2), M.koyu, [0, y, SZ])
  ekle('mandren_koruyucu', mesh(new THREE.CylinderGeometry(KR0, KR0, 0.17, 24, 1, true, -KT / 2, KT), M.seffaf, [0, 1.0, SZ]), halka(0.915), halka(1.085),
    cubuk([0.075, 1.085, 0.08], [0.075, 1.25, 0.08], 0.006, M.parlak), mesh(new THREE.TorusGeometry(0.06, 0.006, 6, 20).rotateX(Math.PI / 2), M.koyu, [0, 1.235, SZ]),
    kt(0.055, 0.115, 1.25, 1.28, 0.04, 0.1, M.sari, 0.004), ysil(0.006, 0.01, M.koyu, [0.085, 1.245, 0.07], 8))

  // ---- İlerleme kolları: kafanın sağında göbek + 3 kol ----
  const IL = [0.21, 1.38, -0.0]
  ekle('ilerleme_kolu', xsil(0.012, 0.05, M.parlak, [0.185, IL[1], IL[2]], 10), xsil(0.035, 0.045, M.parlak, IL, 20),
    ...[-0.5, 1.6, 3.7].flatMap(a => kol([0.21, IL[1] + 0.03 * Math.sin(a), IL[2] + 0.03 * Math.cos(a)], [0.21, IL[1] + 0.19 * Math.sin(a), IL[2] + 0.19 * Math.cos(a)], 0.007, 0.018)))

  // ---- Derinlik ayar mastarı: fener mili bileziğinden çıkan dişli çubuk + iki somun + ölçek plakası ----
  ekle(null, cubuk([0, 1.16, SZ], [-0.11, 1.16, 0.095], 0.006, M.parlak), cubuk([-0.11, 1.14, 0.095], [-0.11, 1.28, 0.095], 0.005, M.parlak),
    ...[1.19, 1.205].map(y => ysil(0.011, 0.01, M.cinko, [-0.11, y, 0.095], 6)), kt(-0.15, -0.07, 1.295, 1.36, 0.13, 0.134, M.kutu, 0.002),
    ...[0, 1, 2, 3, 4, 5, 6].map(k => kt(-0.145 + k * 0.011, -0.144 + k * 0.011, 1.3, k % 2 ? 1.315 : 1.325, 0.134, 0.136, M.siyah, 0.0004)))

  // ---- Soğutma: kafa solunda vana bloğu + boğumlu hortum + nozul (ucu matkap ucuna bakar) ----
  const hEgri = new THREE.CatmullRomCurve3([[-0.15, 1.3, 0.06], [-0.19, 1.15, 0.08], [-0.17, 0.98, 0.1], [-0.12, 0.9, 0.08], [-0.055, 0.888, 0.055]].map(p => V(...p)))
  const sog = [mesh(new THREE.TubeGeometry(hEgri, 40, 0.008, 6), M.hortum), kt(-0.18, -0.15, 1.29, 1.34, 0.02, 0.08, M.koyu, 0.004), top(0.01, M.kirmizi, [-0.185, 1.33, 0.05]),
    cubuk([-0.055, 0.888, 0.055], [-0.025, 0.89, 0.045], 0.005, M.turuncu)]
  for (let t = 0; t <= 1; t += 1 / 16) sog.push(top(0.0105, M.hortum, hEgri.getPoint(t).toArray()))
  ekle('sogutma', ...sog)

  // ---- Açma-kapama şalteri: kafa önünde kutu + yeşil (aç) ve siyah (kapa) buton ----
  ekle('salter', kt(0.05, 0.14, 1.41, 1.53, 0.13, 0.16, M.kutu, 0.006), zsil(0.015, 0.012, M.yesilB, [0.095, 1.5, 0.166], 16), zsil(0.015, 0.012, M.siyah, [0.095, 1.44, 0.166], 16))

  // ---- Acil stop: kafa önünde sarı kutu + kırmızı mantar buton ----
  ekle('acil_stop', kt(-0.14, -0.05, 1.42, 1.51, 0.13, 0.175, M.sari, 0.008), zsil(0.014, 0.02, M.kirmizi, [-0.095, 1.465, 0.185], 14),
    mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.016, 20).rotateX(Math.PI / 2), M.kirmizi, [-0.095, 1.465, 0.198]))

  // ---- Makine lambası: kafanın solunda eklemli kol + çan şapka (tablaya bakar) ----
  ekle('makine_lambasi', kt(-0.18, -0.16, 1.5, 1.58, -0.17, -0.11, M.koyu, 0.004), cubuk([-0.18, 1.55, -0.14], [-0.27, 1.68, -0.06], 0.008, M.koyu),
    top(0.014, M.koyu, [-0.27, 1.68, -0.06]), cubuk([-0.27, 1.68, -0.06], [-0.23, 1.6, 0.1], 0.007, M.koyu),
    mesh(new THREE.ConeGeometry(0.045, 0.08, 16, 1, true), M.lamba, [-0.23, 1.57, 0.11]), top(0.022, M.ampul, [-0.23, 1.54, 0.11]))

  // ---- Talaş fırçası: tabla solunda kancada asılı ----
  ekle(null, cubuk([-0.2, 0.72, 0.12], [-0.225, 0.72, 0.12], 0.004, M.koyu), cubuk([-0.225, 0.72, 0.12], [-0.225, 0.705, 0.12], 0.004, M.koyu),
    ysil(0.007, 0.13, M.ahsap, [-0.225, 0.64, 0.12], 8), kt(-0.24, -0.21, 0.52, 0.575, 0.105, 0.135, M.kil, 0.006))

  // ---- Uyarı levhası: "ELDİVENLE ÇALIŞMAYINIZ" (sütun önünde, kremayerin önüne taşan kelepçeli plaka) ----
  const uyariDoku = tuvalDoku(300, 210, (c, w, h) => {
    c.fillStyle = '#ffd23f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    c.fillStyle = '#1f2328'; c.beginPath(); c.moveTo(56, 22); c.lineTo(100, 100); c.lineTo(12, 100); c.closePath(); c.fill()
    c.fillStyle = '#ffd23f'; c.font = '900 52px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('!', 56, 94)
    c.fillStyle = '#1f2328'; c.font = '900 40px Segoe UI, Arial'; c.fillText('DİKKAT', 200, 76)
    c.font = '800 28px Segoe UI, Arial'; c.fillText('ELDİVENLE', w / 2, 148); c.fillText('ÇALIŞMAYINIZ', w / 2, 182)
  })
  ekle('uyari_levhasi', kt(-0.1, 0.1, 0.38, 0.53, -0.142, -0.136, M.cinko, 0.003), ...[0.4, 0.51].map(y => kt(-0.02, 0.02, y - 0.008, y + 0.008, -0.16, -0.14, M.cinko, 0.002)), ...[0.4, 0.51].map(y => mesh(new THREE.TorusGeometry(0.047, 0.004, 6, 24).rotateX(Math.PI / 2), M.cinko, [0, y, -0.2])),
    mesh(new THREE.PlaneGeometry(0.19, 0.133), new THREE.MeshStandardMaterial({ map: uyariDoku, roughness: 0.5 }), [0, 0.455, -0.1355]))

  // ---- Topraklama: taban arkasında topraklama cıvatası + pabuç + sarı-yeşil iletken + zemindeki bakır bara + sembol ----
  const syDoku = tuvalDoku(64, 16, (c, w, h) => { c.fillStyle = '#2e8b3e'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2c200'; for (let x = -16; x < w; x += 16) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 8, 0); c.lineTo(x + 14, 0); c.lineTo(x + 6, h); c.fill() } })
  syDoku.wrapS = syDoku.wrapT = THREE.RepeatWrapping; syDoku.repeat.set(10, 1)
  const tEgri = new THREE.CatmullRomCurve3([[0.19, 0.078, -0.32], [0.2, 0.09, -0.37], [0.2, 0.06, -0.41], [0.19, 0.015, -0.445]].map(p => V(...p)))
  const sembol = tuvalDoku(64, 64, (c, w) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); c.strokeStyle = '#1f2328'; c.lineWidth = 5; c.beginPath(); c.moveTo(32, 8); c.lineTo(32, 32); c.moveTo(12, 32); c.lineTo(52, 32); c.moveTo(19, 42); c.lineTo(45, 42); c.moveTo(26, 52); c.lineTo(38, 52); c.stroke() })
  ekle('topraklama', ...somun(0.19, 0.07, -0.32, 0.012), kt(0.18, 0.2, 0.073, 0.077, -0.345, -0.31, M.bakir, 0.001),
    mesh(new THREE.TubeGeometry(tEgri, 20, 0.005, 8), new THREE.MeshStandardMaterial({ map: syDoku, roughness: 0.5 })), kt(0.12, 0.27, 0, 0.018, -0.46, -0.43, M.bakir, 0.003),
    mesh(new THREE.PlaneGeometry(0.045, 0.045).rotateY(Math.PI), new THREE.MeshStandardMaterial({ map: sembol, roughness: 0.6 }), [0.19, 0.035, -0.3815]))

  // ---- Besleme kablosu: motor klemens kutusundan zemine ----
  ekle(null, mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.12, 1.45, -0.42], [0.16, 1.3, -0.45], [0.13, 0.6, -0.44], [0.1, 0.1, -0.44], [0.0, 0.012, -0.47]].map(p => V(...p))), 30, 0.008, 6), M.siyah))

  // ---- Periyodik kontrol etiketi: kafa önünde, iki kutunun arasında yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.034, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [0, 1.47, 0.1305]))

  // ---- Beton zemin (taslaktaki dikdörtgen platform, modelin altına ortalı) ----
  // Modelin parçası: sınır küresine, dolayısıyla dönüş merkezine ve kadraja girer (her açıda sığar). Yuvarlak platform kapalı (platform.olcek 0).
  const m = new THREE.Box3().setFromObject(model).getCenter(V())
  ekle(null, mesh(ybs(0.95, 0.05, 0.95, 0.02), M.zemin, [m.x, -0.025, m.z]))

  ilkAci(model, 34)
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
  ADLAR: MODEL_PARCALARI.matkap, NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 1.6, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
