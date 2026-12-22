// Taşlama tezgahı (çift taşlı, sütunlu) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\taslama-bulgu-3b.html.
// Model: mil x boyunca (kaba taş -x, ince taş +x), +z ön (operatör tarafı), y yukarı; ölçüler metre. Model taslaktaki gibi (kusursuz: dil açıklığı ≤6 mm, dayama açıklığı ≤3 mm, koruyucu cıvataları tam).
// Taslaktan farkı: işaret noktaları bütün parçalarda (ilk altısı taslaktan); kart çizimlerinde çizgi kalınlıkları da style ile (öznitelik olarak .cz / .kus CSS'i eziyordu);
// beton zemin modelin parçası (kadraja girer, her açıda sığar). Kamera uzaklığı sahne.js'in sınır küresine göre (taslağın dar model hesabıyla hemen hemen aynı).
// Taslaktaki tür ayarları korunur: dikdörtgen beton zemin, ilk açı önden-sağdan 36° (sahne.js'in varsayılanı), arka kuralı noktanın yüzüne göre, seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, tuvalDoku as ortakDoku, yb, yonArkasi } from './yardimci'

const Y = 1.0 // mil ekseni yüksekliği
const XT = 0.25, TR = 0.1, KYR = 0.118, KG = 0.025 // taş merkezi x, taş yarıçapı, koruyucu yarıçapı, koruyucu yarı genişliği
const rad = THREE.MathUtils.degToRad
const PA = rad(65), PB = rad(340) // koruyucu açıklığı: önde 340°..65° arası açık (açı önden yukarı doğru)

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  goz_siperi: [0.25, 1.125, 0.155], alet_dayama: [-0.25, 0.994, 0.14], kivilcim_dili: [-0.25, 1.095, 0.076], tas_koruyucu: [-0.276, 1.06, -0.04],
  acil_stop: [0, 0.675, 0.13], topraklama: [0.035, 0.032, -0.155],
  sutun: [0, 0.19, 0.065], ankraj: [0.16, 0.035, 0.173], motor: [0, Y, 0.092], tas: [0.25, 1.0342, 0.094], salter: [0, 0.818, 0.12],
  sogutma_kabi: [0.15, 0.66, 0.0625], toz_emis: [0.1367, 0.7521, -0.1188], makine_lambasi: [-0.15, 1.3, 0.0805], devir_etiketi: [0.277, 1.05, -0.045],
  uyari_levhasi: [0, 0.51, 0.069], pk_etiketi: [0, 0.3, 0.066]
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada. Taş: açıklıktaki çevre yüzü (önden 20° yukarı).
const YON = {
  goz_siperi: [0, 0.56, 0.83], alet_dayama: [0, 0.6, 0.8], kivilcim_dili: [0, 0.85, 0.53], tas_koruyucu: [-1, 0, 0], topraklama: [0, 0.6, -0.8],
  tas: [0, 0.34, 0.94], devir_etiketi: [1, 0, 0]
}
// Lamba modelin tepesinde (alçak açıda kamera altına iner), toz emiş hortumları iki yandan arkaya dolanır: her açıdan görünür
const HER_ACIDAN = new Set(['makine_lambasi', 'toz_emis'])
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan; dolgu / kalınlık style ile. ----
const CIZIM = {
  sutun: `<rect class="cz dolu" x="28" y="8" width="44" height="7" rx="1"/><rect class="cz dolu" x="40" y="15" width="20" height="57" rx="2"/><path class="cz koyu" d="M40 72H60L72 86H28Z"/>
    <rect class="cz koyu" x="14" y="86" width="72" height="6"/><path class="kus" d="M46 30l5 6-3 5 5 7"/>`,
  ankraj: `<rect class="cz koyu" x="30" y="14" width="40" height="44"/><rect class="cz dolu" x="12" y="58" width="76" height="10" rx="2"/><path class="cz" d="M24 46V58M76 46V58"/>
    <rect class="cz koyu" x="19" y="40" width="10" height="6"/><rect class="kus" x="71" y="40" width="10" height="6" stroke-dasharray="2 2"/><path class="cz ince" d="M4 68H96"/><path class="cz kesik" d="M24 68V90M76 68V90"/>`,
  motor: `<rect class="cz dolu" x="22" y="28" width="56" height="40" rx="6"/><path class="cz ince" d="M30 32V64M38 32V64M46 32V64M54 32V64M62 32V64M70 32V64"/>
    <rect class="cz koyu" x="14" y="38" width="8" height="20"/><rect class="cz koyu" x="78" y="38" width="8" height="20"/><path class="cz" d="M4 48H14M86 48H96"/><rect class="cz koyu" x="34" y="68" width="32" height="10"/>
    <path class="kus" d="M38 22l4-6 4 6 4-6 4 6 4-6"/>`,
  tas: `<circle class="cz" cx="50" cy="50" r="36" style="fill:#d9d7d0"/><circle class="cz ince" cx="50" cy="50" r="30"/><circle class="cz koyu" cx="50" cy="50" r="11"/><circle cx="50" cy="50" r="4" fill="#2b2f34"/>
    <path class="kus" d="M60 18l-4 10 5 4-4 10"/>`,
  tas_koruyucu: `<circle class="cz" cx="46" cy="52" r="25" style="fill:#d9d7d0"/><circle class="cz koyu" cx="46" cy="52" r="6"/><path class="cz" d="M63 22.6A34 34 0 1 0 78.8 60.8" style="stroke-width:5"/>
    <path class="kus" d="M8 38l7 4-4 5 7 5"/><circle class="kus" cx="30" cy="25" r="4" stroke-dasharray="2 2"/>`,
  alet_dayama: `<circle class="cz" cx="32" cy="46" r="30" style="fill:#d9d7d0"/><circle class="cz koyu" cx="32" cy="46" r="6"/><rect class="cz koyu" x="74" y="44" width="22" height="7"/><path class="cz" d="M84 51V84H60"/>
    <path class="kus" d="M62 34V58M74 34V58"/><path class="kus" d="M62 40H74"/><text class="olcu k" x="70" y="28">8 mm</text>`,
  goz_siperi: `<path class="cz ince" d="M50 6V20"/><circle class="cz koyu" cx="50" cy="22" r="4"/><rect class="cz" x="18" y="28" width="64" height="48" rx="3" style="fill:#e3f2f8"/>
    <path class="kus" d="M26 40l16 8M30 62l22-12M56 68l18-16M60 36l12 6" style="stroke-width:2"/>`,
  kivilcim_dili: `<circle class="cz" cx="38" cy="62" r="26" style="fill:#d9d7d0"/><path class="cz" d="M2 62A36 36 0 0 1 56 31" style="stroke-width:4"/><path class="cz koyu" d="M54 26L72 35L68 41L51 32Z"/>
    <path class="kus" d="M68 43L58 50"/><text class="olcu k" x="80" y="60">9 mm</text>`,
  salter: `<rect class="cz dolu" x="24" y="18" width="52" height="64" rx="5"/><circle cx="50" cy="36" r="10" fill="#2e9d4f" stroke="#2b2f34" stroke-width="2"/><circle cx="50" cy="64" r="10" fill="#b71c1c" stroke="#2b2f34" stroke-width="2"/>
    <text x="50" y="40" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" font-family="Segoe UI, Arial">I</text><text x="50" y="68" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" font-family="Segoe UI, Arial">0</text>
    <path class="kus" d="M80 30l10 10M90 30l-10 10"/>`,
  acil_stop: `<rect class="cz dolu" x="26" y="46" width="48" height="42" rx="5"/><rect class="cz koyu" x="40" y="36" width="20" height="10"/><path class="cz" d="M26 36Q26 16 50 16Q74 16 74 36Z" style="fill:#b71c1c"/>
    <path class="kus" d="M84 40V22M78 28l6-6 6 6"/><path class="kus" d="M84 50V68M78 62l6 6 6-6"/>`,
  sogutma_kabi: `<path class="cz" d="M28 28V80Q28 86 34 86H66Q72 86 72 80V28" style="fill:#eceef0"/><path d="M31 44H69V80Q69 83 66 83H34Q31 83 31 80Z" fill="#9cc9e6"/><path class="cz" d="M72 40H92V54"/>
    <path class="kus" d="M58 60l4 6-3 4 4 6"/>${damla(62, 94)}`,
  toz_emis: `<path class="cz" d="M18 44A26 26 0 0 1 70 44" style="stroke-width:4"/><circle class="cz" cx="44" cy="44" r="18" style="fill:#d9d7d0"/><rect class="cz koyu" x="36" y="62" width="16" height="10"/>
    <path class="cz" d="M44 72V78Q44 86 54 86H94" stroke-dasharray="3 1.5" style="stroke-width:7"/><path class="kus" d="M66 78l4 6-4 4 4 6"/>`,
  makine_lambasi: `<rect class="cz koyu" x="10" y="80" width="22" height="8"/><path class="cz" d="M21 80L32 40L64 30" style="stroke-width:3"/><circle class="cz koyu" cx="32" cy="40" r="4"/>
    <path class="cz dolu" d="M62 26H80L88 46H54Z"/><path class="cz kesik" d="M71 50V62M62 50L56 60M80 50L86 60"/><path class="kus" d="M22 58l6 3-4 4 6 3"/>`,
  devir_etiketi: `<rect class="cz" x="10" y="26" width="80" height="50" rx="4" style="fill:#fff"/><rect x="11" y="27" width="78" height="12" fill="#ffd23f"/><text class="olcu" x="50" y="36">TAŞ DEVRİ</text>
    <text class="olcu" x="50" y="54">MAX 2850 d/dk</text><path class="cz ince" d="M22 64H78"/><path class="kus" d="M16 72L34 44M40 74L58 42M64 74L82 44" stroke-dasharray="3 2.5"/>`,
  uyari_levhasi: `<rect class="cz" x="22" y="8" width="56" height="84" rx="3" style="fill:#fff"/><circle cx="50" cy="36" r="20" fill="#1565c0"/><rect x="34" y="31" width="13" height="10" rx="4" fill="#fff"/><rect x="53" y="31" width="13" height="10" rx="4" fill="#fff"/>
    <path class="cz ince" d="M30 66H70M32 76H68"/><path class="kus" d="M26 88L42 58M44 90L62 56M62 90L74 68" stroke-dasharray="3 2.5"/>`,
  topraklama: `<path d="M50 6V54" stroke="#2e9d4f" stroke-width="5"/><path d="M50 10V18M50 26V34M50 42V50" stroke="#f2c200" stroke-width="5"/><path class="cz" d="M30 74H70M37 82H63M44 90H56"/>
    <circle class="kus" cx="50" cy="62" r="7"/><path class="kus" d="M60 54l8-6M62 64l9 1"/><circle class="kus dolu" cx="40" cy="58" r="1.8"/><circle class="kus dolu" cx="58" cy="70" r="1.8"/>`,
  pk_etiketi: `<circle class="cz" cx="50" cy="50" r="34" style="fill:#fff"/><circle cx="50" cy="50" r="28" fill="none" stroke="#1e8e5a" stroke-width="5"/>
    <text x="50" y="49" text-anchor="middle" font-size="13" font-weight="800" fill="#1e8e5a" font-family="Segoe UI, Arial">P.K.</text><text x="50" y="63" text-anchor="middle" font-size="10" font-weight="700" fill="#1e8e5a" font-family="Segoe UI, Arial">2027</text>
    <path class="kus" d="M24 76 L76 24"/>`
}

// ---- Malzemeler (gri-yeşil döküm gövde, kaba gri ve ince beyaz taş, şeffaf polikarbon siper, beton zemin) ----
const malzemeler = mat => ({
  yesil: mat('#7e9686', 0.25, 0.5), yesilK: mat('#5e7366', 0.3, 0.5), yesilC: mat('#7e9686', 0.25, 0.5, { side: THREE.DoubleSide }),
  celik: mat('#9aa1a8', 0.85, 0.3), parlak: mat('#c9ced3', 0.95, 0.18), koyu: mat('#3a3f44', 0.5, 0.45), siyah: mat('#1c1e21', 0.1, 0.6),
  cinko: mat('#bfc5cb', 0.9, 0.3), kutu: mat('#d4d7d9', 0.2, 0.5),
  tasKaba: mat('#7b7a75', 0, 1), tasInce: mat('#ebe8de', 0, 0.95),
  seffaf: mat('#cfe8f2', 0, 0.08, { transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }),
  sari: mat('#f2b600', 0.1, 0.5), kirmizi: mat('#c62828', 0.1, 0.4), yesilBtn: mat('#2e9d4f', 0.1, 0.4),
  hortum: mat('#4a4f55', 0.1, 0.7), su: mat('#8cc3e3', 0, 0.1, { transparent: true, opacity: 0.8 }), kap: mat('#b8bec4', 0.6, 0.35, { side: THREE.DoubleSide }),
  tYesil: mat('#2e9d4f', 0.1, 0.5), tSari: mat('#f2c200', 0.1, 0.5),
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
// Taş ekseni çevresinde açıya göre yerleşim: grubun yerel +y'si a açısına (önden yukarı doğru) bakar, yerel +z açının küçüldüğü yöne
function radyal(x, a, ...cocuk) { const g = new THREE.Group(); g.position.set(x, Y, 0); g.rotation.x = Math.PI / 2 - a; g.add(...cocuk); return g }
// Taslaktaki gibi: koruyucu yanındaki küçük etiket yazıları eğik bakışta bulanmasın
const tuvalDoku = (w, h, ciz) => Object.assign(ortakDoku(w, h, ciz), { anisotropy: 4 })

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; anahtarlı parçalara siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }

  // ---- Döküm sütun ayak: taban plakası, kesik piramit ayak, kare sütun, motor oturma plakası ----
  ekle('sutun', kt(-0.2, 0.2, 0, 0.025, -0.2, 0.2, M.yesilK, 0.006),
    mesh(new THREE.CylinderGeometry(0.11, 0.17, 0.1, 4).rotateY(Math.PI / 4), M.yesil, [0, 0.075, 0]),
    kt(-0.065, 0.065, 0.12, 0.84, -0.065, 0.065, M.yesil, 0.014), kt(-0.1, 0.1, 0.84, 0.865, -0.09, 0.09, M.yesil, 0.008))

  // ---- Zemin ankrajı: taban köşelerinde pul + somun + cıvata ucu ----
  const ank = []
  for (const x of [-0.16, 0.16]) for (const z of [-0.16, 0.16])
    ank.push(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.004, 16), M.cinko, [x, 0.027, z]), mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.012, 6), M.cinko, [x, 0.035, z]),
      mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.03, 8), M.cinko, [x, 0.045, z]))
  ekle('ankraj', ...ank)

  // ---- Motor: oturma ayağı, kanatlı gövde, uç kapakları, koruyucuya bağlanan göbekler, klemens kutusu ----
  const motor = [kt(-0.1, 0.1, 0.865, 0.92, -0.07, 0.07, M.yesil, 0.008), xsil(0.092, 0.28, M.yesil, [0, Y, 0], 28),
    kt(-0.04, 0.04, Y - 0.03, Y + 0.04, -0.12, -0.08, M.yesilK, 0.006)]
  for (let k = 0; k < 14; k++) { const g = new THREE.Group(); g.position.set(0, Y, 0); g.rotation.x = k * 2 * Math.PI / 14; g.add(mesh(new THREE.BoxGeometry(0.24, 0.012, 0.006), M.yesil, [0, 0.097, 0])); motor.push(g) }
  for (const s of [-1, 1]) motor.push(xsil(0.08, 0.04, M.yesilK, [s * 0.16, Y, 0], 24), xsil(0.042, 0.045, M.yesil, [s * 0.2025, Y, 0], 20))
  ekle('motor', ...motor)
  ekle(null, xsil(0.012, 0.6, M.parlak, [0, Y, 0], 12)) // mil

  // ---- Taşlar: solda kaba gri, sağda ince beyaz; iki yanda flanş + somun ----
  const tas = []
  for (const [s, m] of [[-1, M.tasKaba], [1, M.tasInce]]) {
    tas.push(xsil(TR, 0.025, m, [s * XT, Y, 0], 36))
    for (const d of [-0.016, 0.016]) tas.push(xsil(0.036, 0.007, M.celik, [s * XT + d, Y, 0], 20))
    tas.push(mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 6).rotateZ(Math.PI / 2), M.parlak, [s * (XT + 0.025), Y, 0]))
  }
  ekle('tas', ...tas)

  // ---- Taş koruyucuları: kapalı döküm muhafaza (çevre bandı + iki yan kapak), önde çalışma açıklığı; yan kapak cıvataları ----
  const kor = []
  const yanKapak = x => mesh(new THREE.CircleGeometry(KYR, 28, PA, PB - PA).rotateY(-Math.PI / 2), M.yesilC, [x, Y, 0])
  for (const s of [-1, 1]) {
    kor.push(mesh(new THREE.CylinderGeometry(KYR, KYR, KG * 2, 28, 1, true, PA, PB - PA).rotateZ(Math.PI / 2), M.yesilC, [s * XT, Y, 0]), yanKapak(s * XT - KG), yanKapak(s * XT + KG))
    for (const a of [100, 190, 280]) kor.push(radyal(s * (XT + KG + 0.003), rad(a), mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.006, 6).rotateZ(Math.PI / 2), M.parlak, [0, 0.1, 0])))
  }
  ekle('tas_koruyucu', ...kor)

  // ---- Kıvılcım siperi / ayarlı üst dil: açıklığın üst kenarında cıvatalı sac dil, ucu taşa doğru kıvrık (≤6 mm) ----
  const dil = []
  for (const s of [-1, 1]) dil.push(radyal(s * XT, rad(58), mesh(new THREE.BoxGeometry(0.052, 0.004, 0.036), M.celik, [0, 0.121, 0.012]),
    mesh(new THREE.BoxGeometry(0.052, 0.016, 0.004), M.celik, [0, 0.113, 0.029]),
    ...[-0.014, 0.014].map(x => mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.006, 6), M.koyu, [x, 0.125, 0.004]))))
  ekle('kivilcim_dili', ...dil)

  // ---- Alet dayama tablaları: taşın önünde (açıklık ≤3 mm), dış yanda köşeli kol + sıkma topuzu ----
  const day = []
  for (const s of [-1, 1]) {
    const x = s * XT, xd = x + s * 0.031
    day.push(kt(x - 0.035, x + 0.035, Y - 0.016, Y - 0.006, TR + 0.003, 0.165, M.koyu, 0.003),
      cubuk([xd, Y - 0.016, 0.14], [xd, Y - 0.07, 0.12], 0.005, M.koyu, true), cubuk([xd, Y - 0.07, 0.12], [xd, Y - 0.07, 0.03], 0.005, M.koyu, true),
      xsil(0.006, 0.02, M.parlak, [xd + s * 0.01, Y - 0.07, 0.05], 10), top(0.011, M.siyah, [xd + s * 0.022, Y - 0.07, 0.05]))
  }
  ekle('alet_dayama', ...day)

  // ---- Göz koruma siperleri: her taşın önünde çerçeveli şeffaf siper, koruyucu üstünden ayarlı kol + topuz ----
  const sip = []
  for (const s of [-1, 1]) {
    const x = s * XT, g = new THREE.Group()
    g.position.set(x, Y + 0.125, 0.155); g.rotation.x = -0.6
    g.add(mesh(new THREE.PlaneGeometry(0.12, 0.1), M.seffaf), mesh(new THREE.BoxGeometry(0.126, 0.006, 0.006), M.koyu, [0, 0.05, 0]), mesh(new THREE.BoxGeometry(0.126, 0.004, 0.004), M.koyu, [0, -0.05, 0]),
      ...[-0.062, 0.062].map(px => mesh(new THREE.BoxGeometry(0.004, 0.1, 0.004), M.koyu, [px, 0, 0])))
    sip.push(g, cubuk([x, Y + KYR, 0.01], [x, Y + 0.17, 0.1], 0.006, M.koyu), xsil(0.005, 0.13, M.parlak, [x, Y + 0.168, 0.124], 10), top(0.012, M.siyah, [x + s * 0.07, Y + 0.168, 0.124]))
  }
  ekle('goz_siperi', ...sip)

  // ---- Açma-kapama şalteri: sütun başında önde, yeşil (I) ve kırmızı (0) buton ----
  ekle('salter', kt(-0.045, 0.045, 0.76, 0.84, 0.065, 0.11, M.kutu, 0.008), zsil(0.013, 0.012, M.yesilBtn, [0, 0.818, 0.114], 16), zsil(0.013, 0.012, M.kirmizi, [0, 0.782, 0.114], 16))

  // ---- Acil stop: şalterden ayrı, sütun önünde sarı kutu + kırmızı mantar buton ----
  ekle('acil_stop', kt(-0.035, 0.035, 0.64, 0.71, 0.065, 0.11, M.sari, 0.008), zsil(0.014, 0.02, M.kirmizi, [0, 0.675, 0.12], 14),
    mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.016, 20).rotateX(Math.PI / 2), M.kirmizi, [0, 0.675, 0.136]))

  // ---- Soğutma suyu kabı: sütunun sağ yanında kollu, üstü açık kap + su ----
  ekle('sogutma_kabi', kt(0.065, 0.11, 0.66, 0.672, -0.012, 0.012, M.koyu, 0.003), mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.08, 20, 1, true), M.kap, [0.15, 0.66, 0.02]),
    mesh(new THREE.CircleGeometry(0.04, 20).rotateX(-Math.PI / 2), M.kap, [0.15, 0.621, 0.02]), mesh(new THREE.CircleGeometry(0.043, 20).rotateX(-Math.PI / 2), M.su, [0.15, 0.685, 0.02]),
    mesh(new THREE.TorusGeometry(0.045, 0.003, 6, 20).rotateX(Math.PI / 2), M.kap, [0.15, 0.7, 0.02]))

  // ---- Toz emiş: koruyucuların alt arkasından ağızlık + hortum, sütun arkasında toplama kutusu ----
  const toz = [kt(-0.06, 0.06, 0.48, 0.6, -0.13, -0.065, M.yesilK, 0.008), zsil(0.025, 0.05, M.yesilK, [0, 0.53, -0.15], 16)]
  for (const s of [-1, 1]) {
    const a = rad(235), u = [s * XT, Y + 0.16 * Math.sin(a), 0.16 * Math.cos(a)]
    toz.push(radyal(s * XT, a, mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.045, 14), M.yesilK, [0, 0.138, 0])))
    const yol = new THREE.CatmullRomCurve3([u, [s * XT, Y - 0.18, -0.118], [s * 0.15, 0.74, -0.12], [s * 0.05, 0.6, -0.1], [s * 0.03, 0.57, -0.098]].map(p => V(...p)))
    toz.push(mesh(new THREE.TubeGeometry(yol, 30, 0.018, 8), M.hortum))
    for (let t = 1 / 12; t < 1; t += 1 / 12) { const h = mesh(new THREE.TorusGeometry(0.019, 0.003, 5, 12), M.hortum, yol.getPoint(t).toArray()); h.lookAt(h.position.clone().add(yol.getTangent(t))); toz.push(h) } // boğum halkaları
  }
  ekle('toz_emis', ...toz)

  // ---- Makine lambası: motor üstünde eklemli kol + çan şapka (kaba taşa bakar) ----
  ekle('makine_lambasi', mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.016, 16), M.koyu, [0, Y + 0.098, -0.03]), cubuk([0, Y + 0.1, -0.03], [0.02, Y + 0.3, -0.08], 0.008, M.koyu),
    top(0.014, M.koyu, [0.02, Y + 0.3, -0.08]), cubuk([0.02, Y + 0.3, -0.08], [-0.13, Y + 0.33, 0.03], 0.007, M.koyu),
    mesh(new THREE.CylinderGeometry(0.016, 0.045, 0.07, 16, 1, true), M.lamba, [-0.15, Y + 0.3, 0.05]), top(0.02, M.ampul, [-0.15, Y + 0.27, 0.05]))

  // ---- Taş devir etiketi: ince taş koruyucusunun dış yan kapağında ----
  const devirDoku = tuvalDoku(240, 160, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd23f'; c.fillRect(0, 0, w, 40)
    c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '800 24px Segoe UI, Arial'; c.fillText('TAŞ DEVRİ', w / 2, 30)
    c.font = '800 32px Segoe UI, Arial'; c.fillText('MAX 2850 d/dk', w / 2, 84); c.font = '700 22px Segoe UI, Arial'; c.fillText('35 m/s · Ø200x25x32', w / 2, 124)
  })
  ekle('devir_etiketi', mesh(new THREE.PlaneGeometry(0.066, 0.044).rotateY(Math.PI / 2), new THREE.MeshStandardMaterial({ map: devirDoku, roughness: 0.5 }), [XT + KG + 0.0015, Y + 0.05, -0.045]))

  // ---- Uyarı levhası: "GÖZLÜK TAKINIZ" (sütun önünde, mavi zorunluluk işareti) ----
  const uyariDoku = tuvalDoku(200, 280, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#1565c0'; c.beginPath(); c.arc(100, 96, 74, 0, Math.PI * 2); c.fill()
    c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(38, 78, 56, 40, 14); c.roundRect(106, 78, 56, 40, 14); c.fill(); c.fillRect(90, 88, 20, 10)
    c.fillStyle = '#1565c0'; c.beginPath(); c.roundRect(46, 86, 40, 24, 8); c.roundRect(114, 86, 40, 24, 8); c.fill()
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '900 34px Segoe UI, Arial'; c.fillText('GÖZLÜK', w / 2, 214); c.fillText('TAKINIZ', w / 2, 254)
  })
  ekle('uyari_levhasi', kt(-0.058, 0.058, 0.42, 0.6, 0.065, 0.068, M.cinko, 0.003),
    mesh(new THREE.PlaneGeometry(0.11, 0.154), new THREE.MeshStandardMaterial({ map: uyariDoku, roughness: 0.5 }), [0, 0.51, 0.0685]))

  // ---- Topraklama: sütun arkasından inen sarı-yeşil iletken, tabanda halka pabuç + cıvata ----
  const tYol = new THREE.CatmullRomCurve3([[0.035, 0.83, -0.07], [0.035, 0.14, -0.07], [0.035, 0.12, -0.084], [0.035, 0.035, -0.124], [0.035, 0.03, -0.15]].map(p => V(...p)), false, 'catmullrom', 0.2)
  const tp = tYol.getSpacedPoints(24), tor = []
  for (let k = 0; k < tp.length - 1; k++) tor.push(cubuk(tp[k].toArray(), tp[k + 1].toArray(), 0.004, k % 2 ? M.tSari : M.tYesil), top(0.004, k % 2 ? M.tSari : M.tYesil, tp[k + 1].toArray()))
  tor.push(mesh(new THREE.TorusGeometry(0.01, 0.003, 6, 16).rotateX(Math.PI / 2), M.cinko, [0.035, 0.03, -0.155]), mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.008, 6), M.cinko, [0.035, 0.034, -0.155]))
  ekle('topraklama', ...tor)

  // ---- Periyodik kontrol etiketi: sütun önünde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.038, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [0, 0.3, 0.0655]))

  // ---- Beton zemin (taslaktaki dikdörtgen platform, modelin altına ortalı) ----
  // Modelin parçası: sınır küresine, dolayısıyla dönüş merkezine ve kadraja girer (her açıda sığar). Yuvarlak platform kapalı (platform.olcek 0).
  const m = new THREE.Box3().setFromObject(model).getCenter(V())
  ekle(null, mesh(ybs(0.7, 0.05, 0.6, 0.02), M.zemin, [m.x, -0.025, m.z]))
}

export default {
  ADLAR: MODEL_PARCALARI.taslama, NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 1.6, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' }, arkada: (s, cam) => !HER_ACIDAN.has(s.anahtar) && yuzArkasi(s, cam)
}
