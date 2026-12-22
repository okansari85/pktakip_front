// Kapalı genleşme tankı (dikey, 300 L) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\genlesme-tanki-bulgu-3b.html.
// Model: tank ekseni y (x = z = 0), önü +z, duvar arkada (z < 0); y yukarı; ölçüler metre.
// Taslaktan farkı: duvar parçası ekipmanın kapladığı alana daraltıldı (taslakta modelden geniş ve yüksekti; sınır küresini büyütüp modeli küçültüyordu);
// üç ayak ve üç ankraj takımı da işaretli parça. Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): bütün ankraj cıvataları yerinde,
// servis vanasının mühür teli sağlam, manometre kadranında 6 bar kırmızı çizgisi var.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const R = 0.3 // tank yarıçapı (300 L)
const KB = 0.15, YA = 0.42, YU = 1.05 // bombe yüksekliği, silindirik gövdenin alt / üst dikişi
const TANK_UST = YU + KB, TANK_DIP = YA - KB
const BY = 0.16 // alt bağlantı borusunun yatay kolunun yüksekliği
const DX = 0.62 // tesisata çıkan dikey borunun x'i
const DUVAR_Z = -0.45 // duvarın ön yüzü
const MY = 0.86, MZ = 0.075 // manometre: kadran merkezi yüksekliği, gövdenin arka yüzü
const KY = 0.96 // duvar kelepçesi yüksekliği
const rad = THREE.MathUtils.degToRad
// Tank çevresinde nokta: a = önden (+z) sağa (+x) derece, r = eksenden uzaklık
const ayakUc = (a, r, y) => [r * Math.sin(rad(a)), y, r * Math.cos(rad(a))]
const radyal = a => [Math.sin(rad(a)), 0, Math.cos(rad(a))]
// a açısındaki ayağın taban plakasında, plaka boyunca k kadar yandaki ankraj cıvatası
const civataUc = (a, k, y) => { const [x, , z] = ayakUc(a, R + 0.06, 0); return [x + k * Math.cos(rad(a)), y, z - k * Math.sin(rad(a))] }

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). Gövde taslaktan; diğerleri taslaktaki yerin yüzeyine alındı.
// Ankraj: sol ön ayağın (300°) taslakta eksik olan cıvatasının ucu; ayak: sağ ön ayağın (60°) borusu; kelepçe: gövdeyi saran bandın sağ önü.
const NOKTA = {
  govde: [0.06, 0.36, 0.27], membran_valfi: [0, TANK_UST + 0.09, 0], servis_vanasi: [0.19, BY + 0.074, 0.022], emniyet_ventili: [0.7, 0.58, 0.028],
  manometre: [DX + 0.02, MY + 0.02, MZ + 0.031], ankraj: civataUc(300, 0.035, 0.036), ayak: ayakUc(60, 0.34, 0.24), baglanti_borusu: [DX, 1.05, 0.024],
  duvar_kelepcesi: ayakUc(30, R + 0.016, KY), isim_plakasi: [0.05, 0.8, 0.301], pk_etiketi: ayakUc(-38, R + 0.003, 0.645)
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada. Arkadan duvar örter.
// Ön basınç valfi tank tepesinde: kamera hep tepeden yukarıda, duvarın üstünden de görünür (hiç arkada sayılmaz).
const YON = {
  govde: [0.2, 0, 1], membran_valfi: [0, 1, 0], ankraj: radyal(300), ayak: radyal(60), baglanti_borusu: [1, 0, 1], emniyet_ventili: [1, 0, 1],
  duvar_kelepcesi: radyal(30), pk_etiketi: radyal(-38)
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const TANKRENK = '#f1c9c4'
const CIZIM = {
  govde: `<path class="cz" d="M30 28Q30 12 50 12Q70 12 70 28V68Q70 82 50 82Q30 82 30 68Z" fill="${TANKRENK}"/><path class="cz ince" d="M30 30H70M30 66H70"/><path class="cz" d="M36 78L30 92M64 78L70 92M50 82V90"/>
    <circle class="kus dolu" cx="41" cy="73" r="2.6"/><circle class="kus dolu" cx="50" cy="77" r="2"/><circle class="kus dolu" cx="59" cy="72" r="2.4"/><circle class="kus dolu" cx="35" cy="80" r="1.8"/><path class="kus" d="M26 62Q50 96 74 62" stroke-dasharray="3 2"/>`,
  membran_valfi: `<path class="cz" d="M6 94Q50 58 94 94" fill="${TANKRENK}"/><rect class="cz dolu" x="38" y="68" width="24" height="6"/><path class="cz koyu" d="M43 68V52h14v16Z"/>
    <rect class="cz dolu" x="47" y="42" width="6" height="10"/><rect class="cz" x="42" y="28" width="16" height="14" rx="2" fill="#3a3d42"/>
    <text class="olcu k" x="78" y="30">0,4</text><path class="kus" d="M78 36V50M73 45l5 5 5-5"/>`,
  baglanti_borusu: `<path class="cz dolu" d="M8 62H72V12H84V74H8Z"/><circle class="cz dolu" cx="36" cy="68" r="10"/><path class="cz" d="M36 58V50"/><rect class="cz" x="32" y="44" width="30" height="6" rx="3" fill="#c62828"/>
    <path class="cz koyu" d="M66 6h24v6H66Z"/>${damla(80, 86)}<path class="kus" d="M70 78q10 0 10 4" stroke-dasharray="3 2"/>`,
  servis_vanasi: `<rect class="cz dolu" x="6" y="62" width="88" height="12"/><path class="cz koyu" d="M30 56h40v24H30Z"/><rect class="cz dolu" x="44" y="40" width="12" height="16"/>
    <rect class="cz" x="38" y="24" width="24" height="16" rx="3" fill="#c62828"/><path class="kus" d="M62 30q12 2 12 14"/><path class="kus" d="M78 52q4 8 0 16"/><circle class="kus" cx="78" cy="74" r="4"/>
    <path class="kus" d="M70 46l10 4"/>`,
  emniyet_ventili: `<rect class="cz koyu" x="44" y="80" width="12" height="12"/><rect class="cz dolu" x="38" y="56" width="24" height="24" rx="3"/><rect class="cz dolu" x="62" y="62" width="22" height="10"/>
    <path class="cz dolu" d="M42 56L46 34H54L58 56Z"/><rect class="cz" x="43" y="24" width="14" height="10" fill="#c62828"/>
    <text class="olcu k" x="22" y="48">8 bar</text><path class="kus" d="M10 52H34"/>`,
  manometre: `<circle class="cz" cx="50" cy="44" r="32" fill="#fff"/>${Array.from({ length: 6 }, (_, i) => { const a = rad(-135 + i * 54), s = Math.sin(a), c = Math.cos(a); return `<path class="cz ince" d="M${50 + s * 24} ${44 - c * 24}L${50 + s * 29} ${44 - c * 29}"/>` }).join('')}
    <path class="cz" d="M50 44L${(50 + Math.sin(rad(-67.5)) * 22).toFixed(1)} ${(44 - Math.cos(rad(-67.5)) * 22).toFixed(1)}" stroke-width="2.6"/><circle cx="50" cy="44" r="3" fill="#2b2f34"/><rect class="cz koyu" x="45" y="76" width="10" height="14"/>
    <path class="kus" d="M${(50 + Math.sin(rad(18)) * 27).toFixed(1)} ${(44 - Math.cos(rad(18)) * 27).toFixed(1)}A27 27 0 0 1 ${(50 + Math.sin(rad(60)) * 27).toFixed(1)} ${(44 - Math.cos(rad(60)) * 27).toFixed(1)}" stroke-dasharray="3 2.5"/><text class="olcu k" x="86" y="16">6?</text>`,
  ayak: `<path class="cz" d="M6 30Q50 4 94 30" fill="${TANKRENK}"/><path class="cz koyu" d="M40 24h10L38 82H28Z"/><rect class="cz koyu" x="16" y="82" width="34" height="6"/><path class="cz ince" d="M6 88H94"/>
    <path class="kus" d="M58 30L66 82" stroke-dasharray="3 2.5"/><path class="kus" d="M70 52q8 4 4 14"/>`,
  ankraj: `<path class="cz ince" d="M4 76H96"/><rect class="cz dolu" x="14" y="66" width="72" height="10"/><path class="cz koyu" d="M42 66h16V24H42Z"/>
    <rect class="cz koyu" x="22" y="56" width="12" height="10"/><path class="cz" d="M28 56V46"/>
    <rect class="kus" x="66" y="56" width="12" height="10" stroke-dasharray="3 2"/><path class="kus" d="M64 36l16 12M80 36l-16 12"/>`,
  duvar_kelepcesi: `<rect class="cz koyu" x="82" y="6" width="12" height="88"/><path class="cz" d="M6 6H36V94H6" fill="${TANKRENK}"/><rect class="cz dolu" x="4" y="42" width="36" height="12"/>
    <rect class="cz dolu" x="40" y="45" width="36" height="6"/><rect class="cz dolu" x="76" y="36" width="6" height="24"/>
    <path class="kus" d="M70 36l-4 8 4 6-4 8"/>`,
  isim_plakasi: `<rect class="cz dolu" x="12" y="24" width="76" height="52" rx="3"/>${[[18, 30], [82, 30], [18, 70], [82, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#7b8189"/>`).join('')}
    <path class="cz" d="M26 36H74"/><path class="cz" d="M24 50H76" stroke-width="3.4"/><path class="cz ince" d="M28 62H72"/><path class="kus" d="M30 30L70 70M70 30L30 70"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (kırmızı gövde, koyu kırmızı dikiş, beton duvar, galvaniz boru, pirinç armatür) ----
const malzemeler = mat => ({
  tank: mat('#b3261e', 0.3, 0.42), dikis: mat('#8e1d17', 0.35, 0.45), duvar: mat('#d9d5cc', 0, 0.95), siva: mat('#cfcac0', 0, 0.95),
  cinko: mat('#b9bfc6', 0.9, 0.3), krom: mat('#dfe3e8', 1, 0.15), pirinc: mat('#c99a35', 1, 0.28), nikel: mat('#d5d9de', 1, 0.2),
  kol: mat('#c62828', 0.1, 0.45), siyah: mat('#1c1e21', 0.1, 0.6), sasi: mat('#3d4248', 0.45, 0.5), cam: mat('#ffffff', 0, 0.05, { transparent: true, opacity: 0.18 })
})

function modelKur(model, ekleSahne, M) {
  // Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (tank zaten kırmızı, fark edilsin). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; hepsine siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }
  // Eksen boyunca silindir (boru, flanş, gövde): xs = x yönünde, ys = dikey, zs = öne doğru
  const xs = (r, x0, x1, y, z, m, n = 18) => mesh(new THREE.CylinderGeometry(r, r, x1 - x0, n).rotateZ(Math.PI / 2), m, [(x0 + x1) / 2, y, z])
  const ys = (r, y0, y1, x, z, m, n = 18) => mesh(new THREE.CylinderGeometry(r, r, y1 - y0, n), m, [x, (y0 + y1) / 2, z])
  const zs = (r, z0, z1, x, y, m, n = 18) => mesh(new THREE.CylinderGeometry(r, r, z1 - z0, n).rotateX(Math.PI / 2), m, [x, y, (z0 + z1) / 2])
  const dirsek = (p, r, m) => mesh(new THREE.SphereGeometry(r, 14, 10), m, p)
  const kablo = (noktalar, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(noktalar.map(p => new THREE.Vector3(...p))), 24, r, 6), m)
  // Küresel vana: gövde (x,y,z)'de, akış ekseni z; kol üstte, boruya paralel (açık)
  function vana(x, y, z) {
    const g = new THREE.Group(); g.position.set(x, y, z)
    g.add(mesh(new THREE.SphereGeometry(0.03, 14, 10), M.nikel))
    for (const k of [-0.034, 0.034]) g.add(zs(0.025, k - 0.012, k + 0.012, 0, 0, M.nikel, 6))
    g.add(ys(0.007, 0.025, 0.05, 0, 0, M.krom, 8))
    g.add(mesh(yb(0.018, 0.01, 0.11, 0.004), M.kol, [0, 0.054, 0.04]))
    return g
  }

  // ---- Duvar parçası (arkada): boru buradan tesisata gider, tank kelepçeyle buraya bağlı. Ekipmanın genişliğinde (x -0,37..0,85), tank tepesi yüksekliğinde ----
  const DSOL = -0.37, DSAG = 0.85, DH = TANK_UST + 0.09
  ekle(null, mesh(yb(DSAG - DSOL, DH, 0.1, 0.01), M.duvar, [(DSOL + DSAG) / 2, DH / 2, DUVAR_Z - 0.05]),
    mesh(yb(DSAG - DSOL, 0.06, 0.012, 0.004), M.siva, [(DSOL + DSAG) / 2, 0.03, DUVAR_Z + 0.006]))

  // ---- Tank gövdesi (kırmızı, dikey, 300 L): tek parça döner gövde (bombeli alt ve üst), çevre dikişleri, alt bağlantı ağzı ----
  const prof = []
  for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI / 2; prof.push(new THREE.Vector2(R * Math.sin(t), YA - KB * Math.cos(t))) }
  for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI / 2; prof.push(new THREE.Vector2(R * Math.cos(t), YU + KB * Math.sin(t))) }
  ekle('govde', mesh(new THREE.LatheGeometry(prof, 48), M.tank),
    ...[YA, YU].map(y => mesh(new THREE.TorusGeometry(R + 0.002, 0.005, 6, 48).rotateX(Math.PI / 2), M.dikis, [0, y, 0])),
    ys(0.034, TANK_DIP - 0.04, TANK_DIP + 0.01, 0, 0, M.tank, 16), ys(0.05, TANK_DIP - 0.05, TANK_DIP - 0.035, 0, 0, M.tank, 16)) // alt ağız + flanş

  // ---- Ön basınç (azot) dolum valfi (üstte): taban flanşı, altıgen gövde, sibop, siyah koruma kapağı ----
  ekle('membran_valfi', ys(0.035, TANK_UST - 0.012, TANK_UST + 0.008, 0, 0, M.cinko, 20), ys(0.02, TANK_UST + 0.008, TANK_UST + 0.03, 0, 0, M.cinko, 12),
    ys(0.016, TANK_UST + 0.03, TANK_UST + 0.055, 0, 0, M.pirinc, 6), ys(0.007, TANK_UST + 0.055, TANK_UST + 0.07, 0, 0, M.pirinc, 8),
    ys(0.012, TANK_UST + 0.062, TANK_UST + 0.09, 0, 0, M.siyah, 12))

  // ---- Ayaklar (3 adet, alt bombeye kaynaklı) + taban plakaları + ankraj cıvataları (her ayakta iki cıvata, hepsi yerinde) ----
  for (const a of [60, 180, 300]) {
    const tepe = ayakUc(a, R - 0.012, YA + 0.04), uc = ayakUc(a, R + 0.06, 0.012)
    const g = new THREE.Group(); g.position.set(...ayakUc(a, R + 0.06, 0)); g.rotation.y = rad(a)
    g.add(mesh(yb(0.1, 0.012, 0.07, 0.003), M.sasi, [0, 0.006, 0]))
    ekle('ayak', cubuk(tepe, uc, 0.016, M.sasi), mesh(yb(0.05, 0.05, 0.012, 0.004), M.sasi, ayakUc(a, R - 0.004, YA + 0.02), [0, rad(a), 0]), g)
    const civata = new THREE.Group(); civata.position.copy(g.position); civata.rotation.y = rad(a)
    for (const k of [-0.035, 0.035]) civata.add(ys(0.011, 0.012, 0.022, k, 0, M.cinko, 6), ys(0.006, 0.022, 0.036, k, 0, M.krom, 8))
    ekle('ankraj', civata)
  }

  // ---- Bağlantı borusu: alt ağızdan aşağı, sağa yatay kol, dikey yükselip duvara girer; yatay kolda küresel vana ----
  ekle('baglanti_borusu', ys(0.024, BY, TANK_DIP - 0.05, 0, 0, M.cinko), dirsek([0, BY, 0], 0.03, M.cinko),
    xs(0.024, 0, 0.155, BY, 0, M.cinko), xs(0.024, 0.225, DX, BY, 0, M.cinko), dirsek([DX, BY, 0], 0.03, M.cinko),
    ys(0.024, BY, 1.2, DX, 0, M.cinko), dirsek([DX, 1.2, 0], 0.03, M.cinko), zs(0.024, DUVAR_Z, 0, DX, 1.2, M.cinko),
    zs(0.05, DUVAR_Z, DUVAR_Z + 0.008, DX, 1.2, M.krom, 20)) // duvar rozeti
  const kuresel = vana(0.44, BY, 0); kuresel.rotation.y = Math.PI / 2
  ekle(null, kuresel)

  // ---- Kilitli (mühürlü) servis vanası (tanka yakın, yatay kolda): pirinç gövde, kapak, kırmızı kilit başlığı; mühür teli kilit başlığından flanşa bağlı, kurşunu telde ----
  ekle('servis_vanasi', xs(0.03, 0.155, 0.225, BY, 0, M.pirinc, 16), ...[0.15, 0.23].map(x => xs(0.03, x - 0.008, x + 0.008, BY, 0, M.pirinc, 6)),
    ys(0.016, BY + 0.02, BY + 0.06, 0.19, 0, M.pirinc, 6), ys(0.022, BY + 0.06, BY + 0.088, 0.19, 0, M.kol, 16),
    kablo([[0.205, BY + 0.075, 0.016], [0.222, BY + 0.055, 0.032], [0.232, BY + 0.03, 0.034], [0.234, BY + 0.012, 0.028]], 0.0018, M.krom),
    mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.004, 12).rotateX(Math.PI / 2), M.cinko, [0.227, BY + 0.044, 0.035])) // mühür kurşunu

  // ---- Emniyet ventili (dikey boruda, T + dirsek): pirinç gövde, yan çıkış, kapak, kırmızı kol; tahliye borusu aşağıda zemin hunisine iner ----
  ekle(null, xs(0.016, DX, 0.7, 0.5, 0, M.cinko, 12), dirsek([0.7, 0.5, 0], 0.02, M.cinko), ys(0.016, 0.5, 0.53, 0.7, 0, M.cinko, 12))
  ekle('emniyet_ventili', ys(0.022, 0.53, 0.545, 0.7, 0, M.pirinc, 6), ys(0.028, 0.545, 0.605, 0.7, 0, M.pirinc, 16),
    xs(0.018, 0.7, 0.75, 0.575, 0, M.pirinc, 12), xs(0.021, 0.75, 0.765, 0.575, 0, M.pirinc, 6),
    mesh(new THREE.CylinderGeometry(0.014, 0.024, 0.05, 16), M.pirinc, [0.7, 0.63, 0]), ys(0.017, 0.655, 0.675, 0.7, 0, M.kol, 16),
    mesh(yb(0.012, 0.008, 0.05, 0.003), M.kol, [0.7, 0.68, 0.02]))
  ekle(null, xs(0.018, 0.765, 0.8, 0.575, 0, M.cinko, 12), dirsek([0.8, 0.575, 0], 0.022, M.cinko), ys(0.018, 0.12, 0.575, 0.8, 0, M.cinko, 12),
    mesh(new THREE.CylinderGeometry(0.05, 0.025, 0.06, 18, 1, true), M.cinko, [0.8, 0.07, 0]), ys(0.025, 0, 0.04, 0.8, 0, M.cinko, 12)) // tahliye borusu + zemin hunisi

  // ---- Basınç ölçme nipeli (dikey boruda, öne): pirinç nipel, altıgen, siyah kapak ----
  ekle(null, zs(0.007, 0.02, 0.05, DX, 0.7, M.pirinc, 8), zs(0.012, 0.05, 0.062, DX, 0.7, M.pirinc, 6), zs(0.011, 0.062, 0.078, DX, 0.7, M.siyah, 10))

  // ---- Manometre (dikey boruda, öne): musluk, kadran (tuval, 0-10 bar, ibre 2,5 bar, 6 bar'da kırmızı sınır çizgisi) ----
  const kadran = tuvalDoku(256, 256, (c, w) => {
    const m = w / 2, aci = v => rad(-135 + v / 10 * 270)
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m, m, 126, 0, Math.PI * 2); c.fill()
    c.strokeStyle = '#1f2328'; c.lineCap = 'round'
    for (let v = 0; v <= 10; v += 0.5) {
      const a = aci(v), b = v % 1 === 0 ? 92 : 102
      c.lineWidth = v % 1 === 0 ? 5 : 2.5; c.beginPath(); c.moveTo(m + Math.sin(a) * b, m - Math.cos(a) * b); c.lineTo(m + Math.sin(a) * 114, m - Math.cos(a) * 114); c.stroke()
    }
    c.fillStyle = '#1f2328'; c.font = '700 22px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'
    for (let v = 0; v <= 10; v += 2) { const a = aci(v); c.fillText(v, m + Math.sin(a) * 72, m - Math.cos(a) * 72) }
    c.font = '600 20px Segoe UI, Arial'; c.fillText('bar', m, m + 52)
    const k = aci(6); c.strokeStyle = '#d32f2f'; c.lineWidth = 9; c.beginPath(); c.moveTo(m + Math.sin(k) * 88, m - Math.cos(k) * 88); c.lineTo(m + Math.sin(k) * 122, m - Math.cos(k) * 122); c.stroke()
    const n = aci(2.5); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.beginPath(); c.moveTo(m - Math.sin(n) * 16, m + Math.cos(n) * 16); c.lineTo(m + Math.sin(n) * 98, m - Math.cos(n) * 98); c.stroke()
    c.beginPath(); c.arc(m, m, 11, 0, Math.PI * 2); c.fill()
  })
  ekle(null, zs(0.008, 0.02, MZ, DX, MY, M.pirinc, 8), mesh(new THREE.SphereGeometry(0.014, 10, 8), M.nikel, [DX, MY, 0.045]))
  ekle('manometre', zs(0.05, MZ, MZ + 0.03, DX, MY, M.siyah, 28), mesh(new THREE.TorusGeometry(0.049, 0.005, 6, 32), M.krom, [DX, MY, MZ + 0.031]),
    mesh(new THREE.CircleGeometry(0.046, 32), new THREE.MeshStandardMaterial({ map: kadran, roughness: 0.4 }), [DX, MY, MZ + 0.0305]))
  ekle(null, mesh(new THREE.CircleGeometry(0.046, 32), M.cam, [DX, MY, MZ + 0.033]))

  // ---- Duvar kelepçesi: gövdeyi saran bant, arkada bağlantı kulakları, duvara giden kol, dübelli duvar plakası ----
  ekle('duvar_kelepcesi', mesh(new THREE.TorusGeometry(R + 0.008, 0.008, 6, 48).rotateX(Math.PI / 2), M.cinko, [0, KY, 0]),
    mesh(yb(0.05, 0.04, 0.03, 0.004), M.cinko, [0, KY, -R - 0.02]), mesh(yb(0.03, 0.03, DUVAR_Z * -1 - R - 0.03, 0.004), M.cinko, [0, KY, (DUVAR_Z - R - 0.03) / 2]),
    mesh(yb(0.14, 0.1, 0.012, 0.004), M.cinko, [0, KY, DUVAR_Z + 0.006]), ...[-0.05, 0.05].map(x => zs(0.009, DUVAR_Z + 0.012, DUVAR_Z + 0.022, x, KY, M.krom, 6)))

  // ---- İsim plakası (gövdenin önünde, gövdeye oturan eğri levha; tuval) ----
  const plakaDoku = tuvalDoku(360, 220, (c, w, h) => {
    c.fillStyle = '#cdd2d7'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a4f55'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { c.fillStyle = '#7b8189'; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill() }
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 24px Segoe UI, Arial'; c.fillText('KAPALI GENLEŞME TANKI', w / 2, 46)
    c.fillRect(30, 60, w - 60, 2)
    c.font = '800 36px Segoe UI, Arial'; c.fillText('V 300 L / PS 6 bar', w / 2, 108)
    c.font = '600 20px Segoe UI, Arial'; c.fillText('Ön basınç 1,5 bar · TS -10 / +100 °C', w / 2, 148); c.fillText('Seri no GT-2019-0412 · 2019', w / 2, 182)
  })
  const egri = (r, yuk, gen) => new THREE.CylinderGeometry(r, r, yuk, 16, 1, true, -gen / 2 / r, gen / r) // gövdeye oturan eğri levha (genişlik m)
  ekle('isim_plakasi', mesh(egri(R + 0.003, 0.115, 0.19), M.cinko, [0, 0.78, 0]),
    mesh(egri(R + 0.005, 0.105, 0.18), new THREE.MeshStandardMaterial({ map: plakaDoku, roughness: 0.45, metalness: 0.4 }), [0, 0.78, 0]))

  // ---- Periyodik kontrol etiketi: gövdede, sol önde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.045, 24), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), ayakUc(-38, R + 0.003, 0.62), [0, rad(-38), 0]))
}

export default {
  ADLAR: MODEL_PARCALARI['genlesme-tanki'], NOKTA, CIZIM, malzemeler, modelKur,
  // Platform sınır küresinin zemin kesitine sığar (taslaktaki gibi): her açıda kadrajda
  golgeKutusu: 2, platform: { r: [0.92, 0.95], olcek: k => Math.sqrt(k.radius ** 2 - k.center.y ** 2) / 0.95, z: true }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
