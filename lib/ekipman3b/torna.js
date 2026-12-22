// Üniversal torna tezgahı 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\torna-bulgu-3b.html.
// Model: kızak x boyunca (fener mili kutusu -x, punta +x), +z ön (operatör tarafı), y yukarı; ölçüler metre. Model taslaktaki gibi (kusursuz).
// Taslaktan farkı: işaret noktaları bütün parçalarda (ilk altısı taslaktan); kart çizimlerinde dolgu ve çizgi kalınlığı style ile
// (öznitelik olarak verilince .cz sınıfının CSS'i eziyor, dolgular görünmüyordu); beton zemin modelin parçası (kadraja girer, her açıda sığar).
// Taslaktaki tür ayarları korunur: dikdörtgen beton zemin, ilk açı önden-sağdan 24°, arka kuralı noktanın yüzüne göre (varsayılan ön yüz), seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, tuvalDoku, yb, yonArkasi } from './yardimci'

const Y = 1.36 // fener mili ekseni yüksekliği
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  ayna_koruyucu: [-0.735, 1.456, 0.14], acil_stop: [-0.9, 1.46, 0.31], kayis_koruyucu: [-1.425, 1.3, 0.12], ayak_freni: [0, 0.15, 0.38],
  mil_koruyucu: [0.7, 1.005, 0.252], elektrik_panosu: [-0.88, 0.7, -0.47],
  ayak: [-1.0, 0.36, 0.268], ankraj: [1.18, 0.02, 0.194], talas_tavasi: [0.55, 0.89, 0.38], kizak: [0.55, 1.125, 0.16], fener_mili_kutusu: [-1.13, 1.33, 0.225],
  ayna: [-0.7, Y, 0.09], araba: [0.3, 0.98, 0.29], kalemlik: [0.2, 1.3, 0.125], punta: [0.76, 1.32, 0.1], talas_siperi: [0.3, 1.47, 0.217],
  sogutma: [0.29, 1.528, -0.1], makine_lambasi: [-0.88, 1.84, -0.005], uyari_levhasi: [-0.45, 1.51, -0.2635], pk_etiketi: [0.86, 0.66, 0.27]
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada.
// Kızak: ön düz yolun üstü (arkadan sıçrama sacı örter); ayna: aynanın punta tarafındaki yüzü; lamba modelin en üstünde (kamera hep üstünde: hep görünür).
const YON = {
  ayna_koruyucu: [0, 0.56, 0.83], kayis_koruyucu: [-1, 0, 0], ayak_freni: [0, 0.6, 0.8], elektrik_panosu: [0, 0, -1],
  kizak: [0, 0.6, 0.8], ayna: [0.7, 0, 0.7], sogutma: [0, 0.5, 0.87], makine_lambasi: [0, 1, 0]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan; dolgu / kalınlık style ile. ----
const CIZIM = {
  kizak: `<rect class="cz dolu" x="6" y="40" width="88" height="24" rx="2"/><path class="cz koyu" d="M14 40l6-8 6 8M70 40l6-8 6 8"/><rect class="cz koyu" x="36" y="35" width="22" height="5"/>
    <path class="cz ince" d="M10 50H90M10 57H90"/><rect class="cz koyu" x="14" y="64" width="16" height="26"/><rect class="cz koyu" x="70" y="64" width="16" height="26"/><path class="kus" d="M38 28l4 4 4-4 4 4 4-4"/>`,
  ayak: `<rect class="cz dolu" x="22" y="12" width="56" height="76" rx="3"/><rect class="cz ince" x="28" y="20" width="44" height="58" rx="2"/><rect class="cz koyu" x="62" y="40" width="4" height="14"/>
    <rect class="cz koyu" x="18" y="88" width="64" height="5"/><path class="kus" d="M32 62Q40 54 48 62"/>`,
  ankraj: `<rect class="cz koyu" x="30" y="14" width="40" height="44"/><rect class="cz dolu" x="12" y="58" width="76" height="10" rx="2"/><path class="cz" d="M24 46V58M76 46V58"/>
    <rect class="cz koyu" x="19" y="40" width="10" height="6"/><rect class="kus" x="71" y="40" width="10" height="6" stroke-dasharray="2 2"/><path class="cz ince" d="M4 68H96"/><path class="cz kesik" d="M24 68V90M76 68V90"/>`,
  fener_mili_kutusu: `<rect class="cz dolu" x="8" y="18" width="62" height="58" rx="4"/><circle class="cz koyu" cx="80" cy="48" r="11"/><path class="cz" d="M70 48H94"/>
    <path class="cz" d="M24 34V24M40 34V24"/><circle class="cz koyu" cx="24" cy="22" r="4"/><circle class="cz koyu" cx="40" cy="22" r="4"/><rect class="cz ince" x="20" y="44" width="30" height="20"/>${damla(30, 84)}${damla(42, 92)}`,
  ayna: `<circle class="cz dolu" cx="50" cy="50" r="38"/><circle class="cz koyu" cx="50" cy="50" r="8"/>
    ${[0, 120, 240].map(a => `<rect class="cz koyu" x="45" y="16" width="10" height="22" transform="rotate(${a} 50 50)"/>`).join('')}
    ${[60, 180, 300].map(a => `<rect x="47" y="78" width="6" height="6" fill="#2b2f34" transform="rotate(${a} 50 50)"/>`).join('')}<path class="kus" d="M62 58l7 3-3 5 7 4"/>`,
  ayna_koruyucu: `<circle class="cz dolu" cx="44" cy="64" r="18"/><circle class="cz koyu" cx="44" cy="64" r="5"/><path class="cz" d="M16 70A28 28 0 0 1 70 56" style="stroke-width:3;stroke:#7fb3c8"/>
    <circle class="cz koyu" cx="70" cy="56" r="3"/><rect class="cz dolu" x="74" y="22" width="18" height="24" rx="2"/><path class="cz" d="M70 54L78 46"/><path class="kus" d="M74 52l16 16M90 52l-16 16"/>`,
  mil_koruyucu: `<path class="cz" d="M4 64H96"/><path class="cz ince" d="M10 58l4 12M20 58l4 12M30 58l4 12M40 58l4 12M50 58l4 12M60 58l4 12M70 58l4 12M80 58l4 12"/>
    <path class="cz" d="M4 46H48V54" style="fill:#eceef0"/><path class="kus" d="M54 46L92 34V42"/><path class="kus" d="M62 74H86" stroke-dasharray="3 2"/>`,
  araba: `<rect class="cz dolu" x="10" y="14" width="80" height="16" rx="2"/><rect class="cz dolu" x="26" y="30" width="60" height="58" rx="3"/><circle class="cz" cx="38" cy="62" r="20" style="fill:#fff"/>
    <circle class="cz koyu" cx="38" cy="62" r="5"/><path class="cz ince" d="M38 57V42M34 65L21 72M42 65L55 72"/><circle class="cz koyu" cx="74" cy="46" r="4"/><path class="kus" d="M16 48l5 4-3 4 5 4"/>`,
  kalemlik: `<rect class="cz koyu" x="34" y="28" width="34" height="46" rx="3"/><rect class="cz dolu" x="12" y="44" width="66" height="10"/><path class="cz" d="M12 44L4 49L12 54" style="fill:#cfd3d8"/>
    <rect class="cz dolu" x="38" y="18" width="8" height="10"/><rect class="kus" x="54" y="18" width="8" height="10" stroke-dasharray="2 2"/><path class="cz" d="M68 34L88 20"/><circle class="cz koyu" cx="90" cy="19" r="4"/>`,
  punta: `<rect class="cz dolu" x="34" y="24" width="44" height="50" rx="6"/><rect class="cz koyu" x="26" y="74" width="62" height="12"/><rect class="cz dolu" x="16" y="40" width="18" height="14"/>
    <path class="cz" d="M16 40L6 47L16 54" style="fill:#cfd3d8"/><path class="cz" d="M78 47H88"/><circle class="cz" cx="90" cy="47" r="6"/><path class="cz" d="M52 24L60 12"/><circle class="cz koyu" cx="61" cy="10" r="3"/>
    <path class="kus" d="M40 62Q48 54 56 64Q62 70 70 62"/>`,
  talas_siperi: `<rect class="cz koyu" x="10" y="12" width="44" height="70"/><rect class="cz" x="40" y="32" width="50" height="40" style="fill:#e3f2f8"/><path class="cz ince" d="M40 32V22M90 32V22M40 22H90"/>
    <path class="kus" d="M58 36L64 48L60 54L70 68"/>`,
  sogutma: `<path class="cz" d="M14 90V42Q14 18 40 18Q62 18 64 40" stroke-dasharray="3 1.5" style="stroke-width:5"/><path class="cz" d="M64 40L68 56" style="stroke-width:3"/>
    <rect class="cz dolu" x="56" y="66" width="34" height="14"/><rect class="cz koyu" x="8" y="86" width="14" height="8"/>${damla(30, 27)}${damla(36, 36)}`,
  talas_tavasi: `<path class="cz" d="M8 38V70H92V38" style="fill:#eceef0"/><path class="cz ince" d="M14 64l6-6 4 4 6-8 5 5 7-6 6 7 6-5 8 6 6-4 6 5"/><path class="kus" d="M60 70l4 7-5 5 4 7"/>${damla(50, 84)}`,
  kayis_koruyucu: `<rect class="cz dolu" x="22" y="10" width="56" height="80" rx="6"/><circle class="cz ince" cx="50" cy="28" r="12"/><circle class="cz ince" cx="50" cy="72" r="8"/>
    <path class="cz kesik" d="M38 28L42 72M62 28L58 72"/><circle class="cz koyu" cx="70" cy="50" r="5"/><path class="kus" d="M63 43l14 14M77 43l-14 14"/>`,
  elektrik_panosu: `<rect class="cz dolu" x="18" y="10" width="64" height="80" rx="3"/><rect class="cz" x="52" y="22" width="22" height="22" style="fill:#ffd23f"/><path d="M56 33H70" stroke="#b71c1c" stroke-width="5" stroke-linecap="round"/>
    <rect class="cz koyu" x="24" y="46" width="5" height="14"/><path class="kus" d="M54 52h16v8M62 52v-5"/><path class="kus" d="M54 66l8 8M62 66l-8 8"/>`,
  acil_stop: `<rect class="cz dolu" x="26" y="46" width="48" height="42" rx="5"/><rect class="cz koyu" x="40" y="36" width="20" height="10"/><path class="cz" d="M26 36Q26 16 50 16Q74 16 74 36Z" style="fill:#b71c1c"/>
    <path class="kus" d="M50 88V92M50 95V99"/><path class="kus" d="M80 60l10 10M90 60l-10 10"/>`,
  ayak_freni: `<rect class="cz koyu" x="6" y="14" width="18" height="60"/><rect class="cz koyu" x="76" y="14" width="18" height="60"/><path class="cz" d="M24 66H76" style="stroke-width:4"/>
    <rect class="cz dolu" x="36" y="62" width="28" height="8" rx="2"/><path class="kus" d="M50 36V54M45 49l5 6 5-6"/><path class="kus" d="M38 80H62M44 86H56" stroke-dasharray="3 2"/>`,
  makine_lambasi: `<rect class="cz koyu" x="10" y="80" width="22" height="8"/><path class="cz" d="M21 80L32 40L64 30" style="stroke-width:3"/><circle class="cz koyu" cx="32" cy="40" r="4"/>
    <path class="cz dolu" d="M62 26H80L88 46H54Z"/><path class="cz kesik" d="M71 50V62M62 50L56 60M80 50L86 60"/><path class="kus" d="M22 58l6 3-4 4 6 3"/>`,
  uyari_levhasi: `<rect class="cz" x="10" y="22" width="80" height="56" rx="3" style="fill:#fff"/><path class="cz" d="M28 30L42 54H14Z" style="fill:#eceef0"/><text class="olcu" x="28" y="51">!</text>
    <path class="cz ince" d="M50 36H82M50 45H82M18 62H82M24 70H76"/><path class="kus" d="M18 76L34 26M38 78L54 24M60 78L76 24" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: `<circle class="cz" cx="50" cy="50" r="34" style="fill:#fff"/><circle cx="50" cy="50" r="28" fill="none" stroke="#1e8e5a" stroke-width="5"/>
    <text x="50" y="49" text-anchor="middle" font-size="13" font-weight="800" fill="#1e8e5a" font-family="Segoe UI, Arial">P.K.</text><text x="50" y="63" text-anchor="middle" font-size="10" font-weight="700" fill="#1e8e5a" font-family="Segoe UI, Arial">2027</text>
    <path class="kus" d="M24 76 L76 24"/>`
}

// ---- Malzemeler (yeşil-gri döküm gövde, taşlanmış çelik kızak yolları, şeffaf polikarbon siperler, açık gri pano, beton zemin) ----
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
// x / z ekseni boyunca silindir, küre
const xsil = (r, uz, m, [x, y, z], seg = 20) => mesh(new THREE.CylinderGeometry(r, r, uz, seg).rotateZ(Math.PI / 2), m, [x, y, z])
const zsil = (r, uz, m, [x, y, z], seg = 20) => mesh(new THREE.CylinderGeometry(r, r, uz, seg).rotateX(Math.PI / 2), m, [x, y, z])
const top = (r, m, p) => mesh(new THREE.SphereGeometry(r, 12, 8), m, p)

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; anahtarlı parçalara siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }
  // El çarkı: çember + göbek + 3 kol + kol tutamağı; eksen 'x' veya 'z'
  function cark(R, [x, y, z], eksen) {
    const n = [], d = (a, r) => eksen === 'z' ? [x + r * Math.cos(a), y + r * Math.sin(a), z] : [x, y + r * Math.sin(a), z + r * Math.cos(a)]
    const t = new THREE.TorusGeometry(R, 0.0065, 8, 28); if (eksen === 'x') t.rotateY(Math.PI / 2)
    n.push(mesh(t, M.parlak, [x, y, z]), eksen === 'z' ? zsil(0.016, 0.03, M.parlak, [x, y, z]) : xsil(0.016, 0.03, M.parlak, [x, y, z]))
    for (const a of [0.5, 2.6, 4.7]) n.push(cubuk(d(a, 0.012), d(a, R), 0.005, M.parlak))
    const u = d(0.5, R), u2 = eksen === 'z' ? [u[0], u[1], u[2] + 0.035] : [u[0] + 0.035, u[1], u[2]]
    n.push(cubuk(u, u2, 0.005, M.parlak), top(0.011, M.siyah, u2))
    return n
  }
  // Kol: gövdeden çıkan çubuk + siyah topuz
  const kol = (a, b, r = 0.006, tr = 0.016) => [cubuk(a, b, r, M.parlak), top(tr, M.siyah, b)]

  // ---- Ayaklar: iki ayak dolabı (kapaklı) ----
  const dolap = (x1, x2) => [kt(x1, x2, 0.05, 0.855, -0.26, 0.26, M.yesil, 0.012), kt(x1 + 0.02, x2 - 0.02, 0, 0.06, -0.24, 0.24, M.yesilK, 0.005),
    kt(x1 + 0.04, x2 - 0.04, 0.12, 0.78, 0.258, 0.268, M.yesilA, 0.004), kt(x2 - 0.09, x2 - 0.07, 0.42, 0.56, 0.266, 0.284, M.koyu, 0.004)]
  ekle('ayak', ...dolap(-1.28, -0.74), ...dolap(0.72, 1.14))

  // ---- Zemin ankrajı: dolap tabanlarında kaynaklı ayak plakaları + ankraj cıvatası ve somunu ----
  const ank = []
  for (const [x1, x2] of [[-1.28, -0.74], [0.72, 1.14]]) for (const x of [x1 - 0.04, x2 + 0.04]) for (const z of [-0.18, 0.18]) {
    ank.push(kt(x - 0.05, x + 0.05, 0, 0.014, z - 0.04, z + 0.04, M.koyu, 0.003), mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.045, 8), M.cinko, [x, 0.03, z]),
      mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 6), M.cinko, [x, 0.02, z]))
  }
  ekle('ankraj', ...ank)

  // ---- Talaş tavası: dolapların üstünde, kızağın altında kenarlı sac tava ----
  ekle('talas_tavasi', kt(-1.3, 1.18, 0.84, 0.856, -0.34, 0.38, M.sac, 0.004), kt(-1.3, 1.18, 0.84, 0.935, 0.368, 0.38, M.sac, 0.003),
    kt(-1.3, 1.18, 0.84, 0.935, -0.34, -0.328, M.sac, 0.003), kt(-1.3, -1.288, 0.84, 0.935, -0.34, 0.38, M.sac, 0.003), kt(1.168, 1.18, 0.84, 0.935, -0.34, 0.38, M.sac, 0.003))

  // ---- Kızak (yatak): döküm gövde + taşlanmış düz ve V yollar ----
  const kz = [kt(-1.3, 1.18, 0.856, 1.105, -0.2, 0.2, M.yesil, 0.012)]
  for (const z of [-0.16, 0.16]) kz.push(kt(-0.82, 1.18, 1.1, 1.125, z - 0.025, z + 0.025, M.parlak, 0.004))
  for (const z of [-0.08, 0.08]) kz.push(mesh(new THREE.BoxGeometry(2.0, 0.028, 0.028), M.parlak, [0.18, 1.11, z], [Math.PI / 4, 0, 0]))
  ekle('kizak', ...kz)

  // ---- Yollar kutusu (fener mili kutusunun altında, önde) + kollar ----
  ekle(null, kt(-1.27, -0.84, 0.9, 1.1, 0.2, 0.27, M.yesil, 0.012), ...[-1.18, -1.06, -0.94].flatMap(x => kol([x, 1.02, 0.27], [x, 1.03, 0.31], 0.005, 0.012)))

  // ---- Fener mili kutusu: gövde, hız kolları, devir tablosu, mil burnu ----
  ekle('fener_mili_kutusu', kt(-1.3, -0.82, 1.105, 1.56, -0.24, 0.225, M.yesil, 0.03), kt(-1.06, -0.94, 1.2, 1.3, 0.224, 0.23, M.kutu, 0.003),
    ...kol([-1.2, 1.42, 0.225], [-1.2, 1.44, 0.3]), ...kol([-1.08, 1.42, 0.225], [-1.08, 1.44, 0.3]), ...kol([-1.2, 1.24, 0.225], [-1.2, 1.26, 0.29]),
    xsil(0.075, 0.03, M.celik, [-0.805, Y, 0], 24))

  // ---- Ayna: 3 ayaklı, ayna anahtarı yuvaları + bağlı iş parçası ----
  const ayna = [xsil(0.1, 0.02, M.koyu, [-0.78, Y, 0], 28), xsil(0.11, 0.07, M.celik, [-0.735, Y, 0], 28)]
  for (const [a, r, b, m] of [[0, 0.06, [0.025, 0.06, 0.028], M.parlak], [Math.PI / 3, 0.088, [0.006, 0.014, 0.014], M.siyah]])
    for (let k = 0; k < 3; k++) { const g = new THREE.Group(); g.position.set(0, Y, 0); g.rotation.x = a + k * 2 * Math.PI / 3; g.add(mesh(new THREE.BoxGeometry(...b), m, [-0.695 + b[0] / 2 - 0.004, r, 0])); ayna.push(g) }
  ekle('ayna', ...ayna)
  ekle(null, xsil(0.032, 1.19, M.parlak, [-0.105, Y, 0], 20))

  // ---- Ayna koruyucusu: aynanın üstünü saran menteşeli şeffaf kapak (çerçeveli) + menteşe + emniyet şalteri ----
  const AR = 0.17, AL = 0.2, AX = -0.735, T0 = -0.35, TB = 2.9 // yarıçap, boy, merkez x, kapak açısı (ön alttan arka üste)
  const cerceve = x => mesh(new THREE.TorusGeometry(AR, 0.006, 6, 24, TB).rotateZ(Math.PI - T0 - TB).rotateY(Math.PI / 2), M.koyu, [x, Y, 0])
  ekle('ayna_koruyucu', mesh(new THREE.CylinderGeometry(AR, AR, AL, 24, 1, true, T0, TB).rotateZ(Math.PI / 2), M.seffaf, [AX, Y, 0]),
    cerceve(AX - AL / 2), cerceve(AX + AL / 2), xsil(0.008, 0.22, M.celik, [AX, Y + AR * Math.sin(T0 + TB), AR * Math.cos(T0 + TB)], 10),
    xsil(0.006, 0.12, M.koyu, [AX, Y + AR * Math.sin(0.3) + 0.012, AR * Math.cos(0.3) + 0.004], 8),
    kt(-0.82, -0.79, 1.47, 1.53, -0.205, -0.15, M.sari, 0.004), kt(-0.795, -0.785, 1.49, 1.51, -0.16, -0.13, M.koyu, 0.002))

  // ---- Acil stop: fener mili kutusu önünde sarı kutu + kırmızı mantar buton ----
  ekle('acil_stop', kt(-0.94, -0.86, 1.42, 1.5, 0.225, 0.275, M.sari, 0.008), zsil(0.016, 0.02, M.kirmizi, [-0.9, 1.46, 0.285], 14),
    mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.016, 20).rotateX(Math.PI / 2), M.kirmizi, [-0.9, 1.46, 0.302]))

  // ---- Şiş mili ve kılavuz mili (kızak önünde) + sağ uç yatağı ----
  ekle(null, xsil(0.012, 2.0, M.parlak, [0.155, 1.0, 0.225], 12), xsil(0.009, 2.0, M.celik, [0.155, 0.955, 0.225], 12), kt(1.14, 1.18, 0.93, 1.03, 0.19, 0.255, M.yesil, 0.006))
  // ---- Mil koruyucu: kılavuz milinin üstünü ve önünü kapatan sac (arabanın iki yanında) ----
  ekle('mil_koruyucu', ...[[-0.84, -0.01], [0.37, 1.14]].flatMap(([x1, x2]) => [kt(x1, x2, 1.022, 1.028, 0.205, 0.252, M.sac, 0.002), kt(x1, x2, 0.985, 1.028, 0.247, 0.253, M.sac, 0.002)]))

  // ---- Araba: kızak üstü sele, önlük (apron) + el çarkı ve kollar, suport (enine + üst suport) ----
  ekle('araba', kt(0, 0.36, 1.125, 1.18, -0.24, 0.26, M.yesil, 0.008), kt(0, 0.36, 0.86, 1.125, 0.2, 0.29, M.yesil, 0.012), ...cark(0.065, [0.09, 0.99, 0.31], 'z'),
    ...kol([0.27, 1.06, 0.29], [0.3, 1.09, 0.33]), ...kol([0.2, 0.93, 0.29], [0.22, 0.91, 0.33], 0.005, 0.012),
    kt(0.09, 0.27, 1.18, 1.22, -0.14, 0.25, M.yesilK, 0.006), zsil(0.01, 0.06, M.parlak, [0.18, 1.2, 0.27], 10), ...cark(0.045, [0.18, 1.2, 0.305], 'z'),
    kt(0.12, 0.24, 1.22, 1.27, 0.02, 0.18, M.yesilK, 0.006))

  // ---- Kalemlik: kare takım tutucu, sıkma cıvataları, kalem, kol ----
  ekle('kalemlik', kt(0.14, 0.22, 1.27, 1.395, 0.045, 0.125, M.koyu, 0.006), kt(0.168, 0.192, 1.345, 1.367, 0.044, 0.13, M.parlak, 0.003), kt(0.17, 0.19, 1.347, 1.365, 0.034, 0.046, M.siyah, 0.002),
    ...[0.165, 0.195].map(x => mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.016, 6), M.parlak, [x, 1.402, 0.07])), ...kol([0.18, 1.395, 0.1], [0.27, 1.42, 0.16], 0.006, 0.014))

  // ---- Punta: taban, gövde, kovan, döner punta ucu, el çarkı, sıkma kolları ----
  ekle('punta', kt(0.62, 0.92, 1.125, 1.2, -0.18, 0.18, M.yesil, 0.01), kt(0.64, 0.9, 1.2, 1.41, -0.1, 0.1, M.yesil, 0.03), xsil(0.05, 0.04, M.yesil, [0.62, Y, 0], 20),
    xsil(0.03, 0.08, M.parlak, [0.56, Y, 0], 18), mesh(new THREE.ConeGeometry(0.022, 0.03, 16).rotateZ(Math.PI / 2), M.parlak, [0.505, Y, 0]),
    xsil(0.012, 0.06, M.parlak, [0.93, Y, 0], 10), ...cark(0.06, [0.96, Y, 0], 'x'), ...kol([0.68, 1.41, 0], [0.64, 1.46, 0.06]), ...kol([0.88, 1.2, 0.1], [0.9, 1.23, 0.2]))

  // ---- Talaş koruyucu: arkada sıçrama sacı + arabada kayar şeffaf ön talaş siperi ----
  ekle('talas_siperi', kt(-0.82, 1.18, 1.105, 1.66, -0.282, -0.27, M.yesilA, 0.004), kt(-0.82, 1.18, 1.648, 1.66, -0.282, -0.235, M.yesilA, 0.004),
    mesh(new THREE.BoxGeometry(0.36, 0.24, 0.004), M.seffaf, [0.18, 1.43, 0.215]), kt(0, 0.36, 1.545, 1.56, 0.208, 0.222, M.koyu, 0.003),
    cubuk([0.005, 1.18, 0.215], [0.005, 1.56, 0.215], 0.006, M.koyu), cubuk([0.355, 1.18, 0.215], [0.355, 1.56, 0.215], 0.006, M.koyu))

  // ---- Soğutma sıvısı: araba arkasından gelen boğumlu hortum + nozul + vana ----
  const hEgri = new THREE.CatmullRomCurve3([[0.32, 1.2, -0.2], [0.32, 1.4, -0.2], [0.29, 1.52, -0.1], [0.22, 1.5, -0.01], [0.19, 1.44, 0.025]].map(p => V(...p)))
  const sog = [mesh(new THREE.TubeGeometry(hEgri, 40, 0.008, 6), M.hortum), kt(0.29, 0.35, 1.18, 1.22, -0.23, -0.17, M.koyu, 0.004), kol([0.32, 1.22, -0.2], [0.34, 1.25, -0.2], 0.004, 0.01)[0], top(0.01, M.kirmizi, [0.34, 1.25, -0.2]),
    cubuk([0.19, 1.44, 0.025], [0.186, 1.405, 0.03], 0.006, M.turuncu)]
  for (let t = 0; t <= 1; t += 1 / 18) sog.push(top(0.0105, M.hortum, hEgri.getPoint(t).toArray()))
  ekle('sogutma', ...sog)

  // ---- Kayış koruyucu kapağı: fener mili kutusu solunda kilitli sac kapak (kilit sol yüzde) ----
  ekle('kayis_koruyucu', kt(-1.41, -1.3, 0.5, 1.56, -0.22, 0.2, M.yesil, 0.025), xsil(0.015, 0.014, M.parlak, [-1.415, 1.3, 0.12], 16), kt(-1.424, -1.42, 1.293, 1.307, 0.117, 0.123, M.siyah, 0.001),
    ...[0.7, 1.35].map(y => mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.06, 10), M.koyu, [-1.412, y, -0.205])))

  // ---- Elektrik panosu (ayak dolabının arkasında, kapak arkaya bakar) + ana şalter + kablo borusu ----
  ekle('elektrik_panosu', kt(-1.2, -0.8, 0.3, 0.82, -0.44, -0.26, M.kutu, 0.01), kt(-1.18, -0.82, 0.32, 0.8, -0.445, -0.438, M.kutuK, 0.004),
    kt(-0.92, -0.84, 0.66, 0.74, -0.452, -0.444, M.sari, 0.003), zsil(0.014, 0.012, M.koyu, [-0.88, 0.7, -0.456], 14), mesh(ybs(0.07, 0.018, 0.014, 0.004), M.kirmizi, [-0.88, 0.7, -0.463]),
    zsil(0.01, 0.01, M.koyu, [-1.15, 0.56, -0.449], 12))
  ekle(null, cubuk([-1.1, 0.82, -0.37], [-1.1, 1.25, -0.37], 0.012, M.siyah), cubuk([-1.1, 1.25, -0.37], [-1.1, 1.25, -0.235], 0.012, M.siyah))

  // ---- Ayak freni: iki dolap arasında kızak boyunca pedal çubuğu + basma pabucu ----
  ekle('ayak_freni', kt(-0.78, -0.74, 0.1, 0.18, 0.26, 0.34, M.koyu, 0.004), kt(0.72, 0.76, 0.1, 0.18, 0.26, 0.34, M.koyu, 0.004),
    cubuk([-0.78, 0.14, 0.32], [0.76, 0.14, 0.32], 0.014, M.yesilK, true), kt(-0.12, 0.12, 0.12, 0.15, 0.3, 0.4, M.siyah, 0.006),
    ...[-0.08, -0.04, 0, 0.04, 0.08].map(x => kt(x - 0.008, x + 0.008, 0.15, 0.156, 0.31, 0.39, M.koyu, 0.002)))

  // ---- Makine lambası: fener mili kutusu üstünde eklemli kol + çan şapka ----
  ekle('makine_lambasi', mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.02, 16), M.koyu, [-1.2, 1.57, -0.17]), cubuk([-1.2, 1.57, -0.17], [-1.14, 1.84, -0.14], 0.009, M.koyu),
    top(0.016, M.koyu, [-1.14, 1.84, -0.14]), cubuk([-1.14, 1.84, -0.14], [-0.9, 1.88, -0.04], 0.008, M.koyu),
    mesh(new THREE.ConeGeometry(0.05, 0.09, 16, 1, true), M.lamba, [-0.88, 1.84, -0.03]), top(0.024, M.ampul, [-0.88, 1.81, -0.03]))

  // ---- Uyarı levhası: "DÖNEN PARÇA" (arka sıçrama sacının önünde) ----
  const uyariDoku = tuvalDoku(300, 180, (c, w, h) => {
    c.fillStyle = '#ffd23f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    c.fillStyle = '#1f2328'; c.beginPath(); c.moveTo(56, 24); c.lineTo(100, 100); c.lineTo(12, 100); c.closePath(); c.fill()
    c.fillStyle = '#ffd23f'; c.font = '900 52px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('!', 56, 94)
    c.fillStyle = '#1f2328'; c.font = '900 40px Segoe UI, Arial'; c.fillText('DİKKAT', 200, 76)
    c.font = '800 26px Segoe UI, Arial'; c.fillText('DÖNEN PARÇA', w / 2, 134); c.fillText('ELLE DOKUNMAYIN', w / 2, 162)
  })
  ekle('uyari_levhasi', kt(-0.58, -0.32, 1.43, 1.59, -0.27, -0.264, M.cinko, 0.003),
    mesh(new THREE.PlaneGeometry(0.25, 0.15), new THREE.MeshStandardMaterial({ map: uyariDoku, roughness: 0.5 }), [-0.45, 1.51, -0.2635]))

  // ---- Periyodik kontrol etiketi: sağ ayak dolabı kapağında yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.05, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [0.86, 0.66, 0.2695]))

  // ---- Beton zemin (taslaktaki dikdörtgen platform, modelin altına ortalı) ----
  // Modelin parçası: sınır küresine, dolayısıyla dönüş merkezine ve kadraja girer (her açıda sığar). Yuvarlak platform kapalı (platform.olcek 0).
  const m = new THREE.Box3().setFromObject(model).getCenter(V())
  ekle(null, mesh(ybs(3.3, 0.05, 1.45, 0.02), M.zemin, [m.x, -0.025, m.z]))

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
  ADLAR: MODEL_PARCALARI.torna, NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.9, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
