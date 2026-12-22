// Forklift 3B bulgu görünümü. Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\forklift-bulgu-3b.html (#gomulu).
//   kur(kutu, { bulgular, onSec }) → { vurgula(i), guncelle(bulgular), yokEt() }
//   bulgular: [{ no, parts }] — parts: parcalar.ts anahtarları; dizideki sıra (i) sayfadaki bulgu sırasıdır.
//   vurgula(i): i. bulgunun parçaları kırmızı (null: hiçbiri). onSec(i): 3B'de karta tıklanınca (seçili karta yeniden tıklanınca null).
// Parça başına bir kart: bir bulgu birden çok parçadaysa her parçada aynı numarayla işaret; aynı parçadaki bulgular tek kartta "N bulgu".
// Model: +x ön (çatallar), +z sağ taraf, y yukarı; ölçüler metre.
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { MODEL_PARCALARI } from './parcalar'
import { enAzYukseklik, yanlaraDiz } from './yerlesim'

const ADLAR = MODEL_PARCALARI.forklift
const NS = 'http://www.w3.org/2000/svg'
const KIRMIZI = new THREE.Color('#d32f2f')
const KIRMIZI_ISIK = new THREE.Color('#7f0000')
const V = (x, y, z) => new THREE.Vector3(x, y, z)
const s1 = n => +n.toFixed(1)

// Bulgunun modeldeki işaret noktası (parça başına)
const NOKTA = {
  zincir: [1.075, 1.85, 0.17], hidrolik: [0.83, 1.75, 0], direk_rulman: [0.92, 2.4, 0.43], arka_teker: [-0.78, 0.27, 0.67],
  on_sol_teker: [0.55, 0.32, -0.74], on_sag_teker: [0.55, 0.32, 0.74], on_far_sol: [0.625, 2.02, -0.44], on_far_sag: [0.625, 2.02, 0.44],
  on_sinyal_sol: [0.62, 1.925, -0.44], arka_sinyal_sol: [-1.28, 0.865, -0.36], arka_sinyal_sag: [-1.28, 0.865, 0.36], geri_vites: [-1.28, 0.785, 0.36],
  mavi_lamba: [0.47, 2.235, 0], tavan_cami: [-0.1, 2.222, 0.25], on_cam: [0.59, 1.45, -0.25], koltuk: [-0.3, 1.115, 0.2],
  direksiyon: [0.335, 1.455, -0.16], ayna: [0.616, 1.88, 0.64], yuk_diyagrami: [0.5, 0.98, 0.41], pk_etiketi: [-0.62, 0.78, 0.53]
}
// Tavanın üstündekiler: kamera hep tavandan yukarıda, her açıdan görünür (arkada sayılmaz)
const TAVAN_USTU = new Set(['tavan_cami', 'mavi_lamba'])

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Zincir, silindir, teker taslaktan. ----
const ZINCIR = `<rect class="cz koyu" x="38" y="11" width="24" height="34" rx="10"/><rect class="cz dolu" x="38" y="31" width="24" height="34" rx="10"/><rect class="cz koyu" x="38" y="51" width="24" height="34" rx="10"/>
  ${[18, 38, 58, 78].map(y => `<circle class="cz" cx="50" cy="${y}" r="4.5" fill="#fff"/>`).join('')}
  <path class="cz ince" d="M24 18h10M24 78h10M29 18v60"/><text class="olcu" x="21" y="51">L</text>
  <path class="kus" d="M58 78h10M58 87h10M63 78v9"/><text class="olcu k" x="69" y="85" style="text-anchor:start">ΔL</text>`
const SILINDIR = `<rect class="cz dolu" x="45" y="6" width="10" height="29"/><rect class="cz koyu" x="35" y="34" width="30" height="7" rx="1"/><rect class="cz dolu" x="38" y="41" width="24" height="50"/>
  <path class="kus" d="M62 41 Q64 48 62 54 Q60 60 62 66"/>${[[68, 48], [70, 61], [66, 74]].map(([x, y]) => `<path class="kus dolu" d="M${x} ${y - 5} Q${x + 3.6} ${y} ${x} ${y + 2.4} Q${x - 3.6} ${y} ${x} ${y - 5}Z"/>`).join('')}`
const TEKER = `<circle class="cz koyu" cx="50" cy="50" r="40"/>${Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return `<path class="cz ince" d="M${s1(50 + c * 36)} ${s1(50 + s * 36)}L${s1(50 + c * 40)} ${s1(50 + s * 40)}"/>` }).join('')}
  <circle class="cz dolu" cx="50" cy="50" r="24"/><circle class="cz" cx="50" cy="50" r="9" fill="#fff"/><path class="kus" d="M69 25 L73.5 30 L69.5 33 L75 38 L71.5 41.5"/>`
const RULMAN = `<circle class="cz koyu" cx="50" cy="50" r="36"/><circle class="cz dolu" cx="50" cy="50" r="28"/>
  ${Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return `<circle class="cz ak" cx="${s1(50 + Math.cos(a) * 22)}" cy="${s1(50 + Math.sin(a) * 22)}" r="5.2"/>` }).join('')}
  <circle class="cz koyu" cx="50" cy="50" r="15"/><circle class="cz ak" cx="50" cy="50" r="7"/><path class="kus" d="M65.5 27.9L69.5 25.6L66.9 23.1L71.2 19.7"/>`
const FAR = `<rect class="cz koyu" x="14" y="30" width="48" height="40" rx="9"/><circle class="cz dolu" cx="38" cy="50" r="13"/><circle class="cz ak" cx="38" cy="50" r="4.5"/>
  <path class="cz ince" d="M68 38L84 31M70 50H87M68 62L84 69"/><path class="kus" d="M29 40L37 47.5L32.5 51L42 60"/>`
const SINYAL = `<rect class="cz koyu" x="14" y="30" width="44" height="40" rx="8"/><rect class="cz dolu" x="20" y="36" width="32" height="28" rx="4"/><path class="cz ince" d="M25 43H47M25 50H47M25 57H47"/>
  <path class="cz" d="M64 40L73 50L64 60M74 40L83 50L74 60"/><path class="kus" d="M28 37L36 46L31.5 50L41 62"/>`
const GERI = `<rect class="cz koyu" x="14" y="30" width="44" height="40" rx="8"/><rect class="cz ak" x="20" y="36" width="32" height="28" rx="4"/><text class="olcu" x="36" y="56.5" style="font-size:17px">R</text>
  <path class="cz ince" d="M64 38L80 32M66 50H83M64 62L80 68"/><path class="kus" d="M25 38L33 46L28.5 50L38 62"/>`
const MAVI = `<path class="cz ince" d="M20 80H80"/><path class="cz kesik" d="M38 37L68 76M26 37L42 77"/><ellipse class="cz dolu" cx="55" cy="77" rx="16" ry="5"/>
  <rect class="cz koyu" x="20" y="20" width="26" height="17" rx="4"/><path class="kus" d="M49 71L61 83M61 71L49 83"/>`
const TAVAN = `<rect class="cz koyu" x="17" y="24" width="66" height="52" rx="6"/><rect class="cz dolu" x="24" y="31" width="52" height="38" rx="2"/>
  <path class="cz ince" d="M30 62L44 38M38 62L52 38"/><path class="kus" d="M62 33L57 43L64 48L58 57L62 66"/>`
const ONCAM = `<path class="cz dolu" d="M25 22H75L82 76H18Z"/><path class="cz kesik" d="M22 64A30 30 0 0 1 78 64"/>
  <path class="cz" d="M50 73L31 47" style="stroke-width:3.6"/><circle class="cz koyu" cx="50" cy="73" r="4"/><path class="kus" d="M63 27L58.5 37L65 41.5L59.5 51"/>`
const KOLTUK = `<path class="cz dolu" d="M24 20Q24 14 30 14H34Q39 14 39.5 19L43 48H73Q79 48 79 54V57Q79 63 73 63H35Q30 63 29.5 58Z"/>
  <path class="cz koyu" d="M34 63V73H74V63Z"/><path class="cz ince" d="M24 80H80"/><path class="kus" d="M33 24L59 54"/><circle class="kus dolu" cx="61" cy="56" r="4"/>`
const DIREKSIYON = `<circle class="cz" cx="50" cy="54" r="27" style="stroke-width:6"/><path class="cz" d="M50 54L25 63M50 54L75 63M50 54V81" style="stroke-width:4"/>
  <circle class="cz koyu" cx="50" cy="54" r="8"/><circle class="cz koyu" cx="69" cy="35" r="4.5"/>
  <path class="kus" d="M20 34A36 36 0 0 1 40 19"/><path class="kus dolu" d="M44.3 17.8L39 15.6L41 22.4Z"/><path class="kus dolu" d="M17.5 37.7L17.1 32.1L22.9 35.9Z"/>`
const AYNA = `<path class="cz" d="M30 77L43 60" style="stroke-width:4"/><rect class="cz koyu" x="22" y="74" width="14" height="7" rx="2"/>
  <rect class="cz koyu" x="34" y="18" width="46" height="42" rx="12"/><rect class="cz dolu" x="39.5" y="23.5" width="35" height="31" rx="8"/><path class="kus" d="M50 28L56 37L51 41L60 51"/>`
// Yük diyagramı ve periyodik kontrol etiketi: taslaktan aynen
const YUK_DIYAGRAMI = `<rect class="cz" x="16" y="22" width="68" height="56" rx="4" fill="#e9ecef"/><path class="cz ince" d="M22 34h30"/>${[44, 52, 60, 68].map(y => `<path class="cz ince" d="M22 ${y}H78"/>`).join('')}
  <path class="cz" d="M24 44 Q48 46 76 72"/><path class="kus" d="M30 40 L44 74 M46 38 L60 74 M62 38 L74 64" stroke-dasharray="3 2.5"/>`
const PK_ETIKETI = `<circle class="cz" cx="50" cy="50" r="34" fill="#fff"/><circle cx="50" cy="50" r="28" fill="none" stroke="#1e8e5a" stroke-width="5"/>
  <text x="50" y="49" text-anchor="middle" font-size="13" font-weight="800" fill="#1e8e5a" font-family="Segoe UI, Arial">P.K.</text><text x="50" y="63" text-anchor="middle" font-size="10" font-weight="700" fill="#1e8e5a" font-family="Segoe UI, Arial">2027</text>
  <path class="kus" d="M24 76 L76 24"/>`
const CIZIM = {
  zincir: ZINCIR, hidrolik: SILINDIR, direk_rulman: RULMAN, arka_teker: TEKER, on_sol_teker: TEKER, on_sag_teker: TEKER,
  on_far_sol: FAR, on_far_sag: FAR, on_sinyal_sol: SINYAL, arka_sinyal_sol: SINYAL, arka_sinyal_sag: SINYAL, geri_vites: GERI,
  mavi_lamba: MAVI, tavan_cami: TAVAN, on_cam: ONCAM, koltuk: KOLTUK, direksiyon: DIREKSIYON, ayna: AYNA,
  yuk_diyagrami: YUK_DIYAGRAMI, pk_etiketi: PK_ETIKETI
}

// ---- Model yardımcıları (taslaktan) ----
function mesh(geo, m, [x, y, z] = [0, 0, 0], don) { const n = new THREE.Mesh(geo, m); n.position.set(x, y, z); if (don) n.rotation.set(...don); return n }
const yb = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, r)
function cubuk(a, b, r, m, koseli = false) {
  const A = V(...a), B = V(...b), L = A.distanceTo(B)
  const n = new THREE.Mesh(koseli ? yb(r * 2, L, r * 2, r * 0.35) : new THREE.CylinderGeometry(r, r, L, 10), m)
  n.position.copy(A).add(B).multiplyScalar(0.5)
  n.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())
  return n
}
// Yandan profil (x-y) çizip enine (z) kalınlaştırma; kenarlar yuvarlatılır
function profil(sekil, genislik, m, z = 0, pah = 0.025) {
  const d = genislik - 2 * pah
  return new THREE.Mesh(new THREE.ExtrudeGeometry(sekil, { depth: d, bevelEnabled: true, bevelThickness: pah, bevelSize: pah, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, z - d / 2), m)
}
const KEMER = [[0.55, 0.32, 0.42], [-0.78, 0.27, 0.37]] // çamurluk oyukları (pah payı dahil)
function kesit(x0, x1, ust) {
  const alt = x => KEMER.reduce((y, [cx, cy, r]) => Math.abs(x - cx) < r ? Math.max(y, cy + Math.sqrt(r * r - (x - cx) ** 2)) : y, 0.14)
  const s = new THREE.Shape()
  s.moveTo(x0, alt(x0))
  for (let x = x0; x <= x1 + 1e-9; x += 0.03) s.lineTo(x, alt(x))
  for (const [x, y] of ust) s.lineTo(x, y)
  s.closePath()
  return s
}
// Yuvarlatılmış köşeli düz kesit (köşe yarıçapı r)
function yuvarlakKesit(nok, r) {
  const s = new THREE.Shape(), n = nok.length
  nok.forEach((p, i) => {
    const a = V(...nok[(i + n - 1) % n], 0), b = V(...p, 0), c = V(...nok[(i + 1) % n], 0)
    const g = b.clone().add(a.clone().sub(b).setLength(r)), c2 = b.clone().add(c.clone().sub(b).setLength(r))
    i ? s.lineTo(g.x, g.y) : s.moveTo(g.x, g.y)
    s.quadraticCurveTo(b.x, b.y, c2.x, c2.y)
  })
  s.closePath()
  return s
}
// Direk C profili
function kanal(x, z, y0, y1, gen, der, et, m) {
  const s = Math.sign(z), k = [[0, 0], [gen, 0], [gen, der], [gen - et, der], [gen - et, et], [et, et], [et, der], [0, der]]
  const geo = new THREE.ExtrudeGeometry(new THREE.Shape(k.map(([a, b]) => new THREE.Vector2(a, b * s))), { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2)
  return mesh(geo, m, [x, y0, z])
}

// ---- Forklift modeli: ekle(parça anahtarı | null, ...nesneler). Anahtarlı parçalar vurgulanır. ----
function modelKur(model, ekle, M) {
  // Gövde: sarı alt gövde (arkada karşı ağırlığı sarar), koyu gri üst gövde, gösterge paneli
  ekle(null, profil(kesit(-1.2, 0.72, [[0.72, 0.76], [0.66, 0.8], [0.36, 0.8], [0.24, 0.62], [-0.2, 0.62], [-0.5, 0.8], [-0.8, 1.02], [-0.95, 1.12], [-1.08, 1.14], [-1.17, 1.08], [-1.2, 0.95]]), 1.04, M.sari, 0, 0.06))
  ekle(null, profil(yuvarlakKesit([[-0.86, 0.6], [0.2, 0.6], [0.2, 1.0], [-0.86, 1.0]], 0.07), 0.92, M.gri, 0, 0.03))
  ekle(null, mesh(yb(0.22, 0.44, 0.8, 0.05), M.gri, [0.5, 0.96, 0]))
  ekle(null, mesh(yb(0.14, 0.012, 0.8, 0.004), M.siyah, [0.3, 0.625, 0])) // basamak kaydırmaz plaka
  // Yan etiket "25" (kapasite)
  const tuval = Object.assign(document.createElement('canvas'), { width: 256, height: 128 })
  const cx2 = tuval.getContext('2d')
  cx2.fillStyle = '#ffffff'; cx2.font = '700 96px Segoe UI, Arial'; cx2.textAlign = 'center'; cx2.textBaseline = 'middle'; cx2.fillText('25', 128, 68)
  const etiket = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(tuval), transparent: true, toneMapped: false }))
  etiket.position.set(-0.3, 0.8, 0.462)
  model.add(etiket)
  // Yük (kapasite) diyagramı: gösterge kulesinin sağ yüzünde metal plaka; periyodik kontrol etiketi: sağ yanda, "25"in arkasında yuvarlak etiket
  const tuvalDoku = (w, h, ciz) => { const t = Object.assign(document.createElement('canvas'), { width: w, height: h }); ciz(t.getContext('2d'), w, h); const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.SRGBColorSpace; return d }
  const diyagram = tuvalDoku(256, 180, (c, w, h) => {
    c.fillStyle = '#e9ecef'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3d4248'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#3d4248'; c.font = '700 24px Segoe UI, Arial'; c.fillText('YÜK DİYAGRAMI', 22, 36)
    c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(30, 60 + i * 22); c.lineTo(226, 60 + i * 22); c.stroke() }
    c.lineWidth = 5; c.beginPath(); c.moveTo(34, 64); c.quadraticCurveTo(110, 70, 222, 150); c.stroke()
  })
  ekle('yuk_diyagrami', mesh(new THREE.PlaneGeometry(0.2, 0.14), new THREE.MeshStandardMaterial({ map: diyagram, roughness: 0.5, metalness: 0.3 }), [0.5, 0.98, 0.4015]))
  const pkDoku = tuvalDoku(160, 160, c => {
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(80, 80, 78, 0, Math.PI * 2); c.fill()
    c.strokeStyle = '#1e8e5a'; c.lineWidth = 14; c.beginPath(); c.arc(80, 80, 68, 0, Math.PI * 2); c.stroke()
    c.fillStyle = '#1e8e5a'; c.font = '800 34px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('P.K.', 80, 76); c.font = '700 26px Segoe UI, Arial'; c.fillText('2027', 80, 108)
  })
  // Taslaktaki yer (-0.62, 0.86, 0.4625) sarı gövdenin içinde kalıyor (görünmüyordu); aynı x'te sarı gövdenin yan yüzüne alındı
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.07, 24), new THREE.MeshStandardMaterial({ map: pkDoku, roughness: 0.6 }), [-0.62, 0.78, 0.5225]))
  // Arka lambalar (iki yanda): üstte stop, ortada sinyal, altta geri vites; çeki pimi
  for (const z of [-0.36, 0.36]) {
    ekle(null, mesh(yb(0.03, 0.07, 0.13, 0.01), M.stop, [-1.265, 0.95, z]))
    ekle(z < 0 ? 'arka_sinyal_sol' : 'arka_sinyal_sag', mesh(yb(0.03, 0.06, 0.13, 0.01), M.turuncu, [-1.265, 0.865, z]))
    ekle('geri_vites', mesh(yb(0.03, 0.06, 0.13, 0.01), M.beyaz, [-1.265, 0.785, z]))
  }
  ekle(null, mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 14), M.krom, [-1.29, 0.5, 0], [0, 0, Math.PI / 2]))

  // Tekerlekler: dönen profil lastik + iki sıra kalın diş + koyu jant, göbek, bijonlar
  function teker(ad, [x, y, z], R, ic, en) {
    const p = [[ic, -en / 2], [R - 0.05, -en / 2], [R - 0.025, -en / 2 + 0.015], [R - 0.018, -en / 2 + 0.05], [R - 0.018, en / 2 - 0.05], [R - 0.025, en / 2 - 0.015], [R - 0.05, en / 2], [ic, en / 2]].map(([a, b]) => new THREE.Vector2(a, b))
    const g = new THREE.Group()
    g.add(mesh(new THREE.LatheGeometry(p, 24), M.lastik))
    const N = 16, dis = new THREE.InstancedMesh(yb(0.075, en * 0.44, 0.03, 0.008), M.lastik, N * 2)
    const o = new THREE.Object3D()
    for (let i = 0; i < N * 2; i++) {
      const sira = i % 2, a = (Math.floor(i / 2) + sira * 0.5) / N * Math.PI * 2
      o.position.set(Math.cos(a) * (R - 0.015), (sira ? 1 : -1) * en * 0.24, Math.sin(a) * (R - 0.015))
      o.rotation.set(0, Math.PI / 2 - a, 0); o.updateMatrix(); dis.setMatrixAt(i, o.matrix)
    }
    g.add(dis)
    g.add(mesh(new THREE.CylinderGeometry(ic + 0.004, ic + 0.004, en * 0.84, 14), M.jant))
    g.add(mesh(new THREE.CylinderGeometry(ic * 0.5, ic * 0.55, en * 0.92, 14), M.jant))
    g.add(mesh(new THREE.CylinderGeometry(0.045, 0.05, en * 0.98, 14), M.celik))
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; g.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, en * 0.95, 6), M.krom, [Math.cos(a) * ic * 0.38, 0, Math.sin(a) * ic * 0.38])) }
    g.rotation.x = Math.sign(z) * Math.PI / 2
    g.position.set(x, y, z)
    ekle(ad, g)
  }
  teker('on_sag_teker', [0.55, 0.32, 0.6], 0.32, 0.2, 0.26); teker('on_sol_teker', [0.55, 0.32, -0.6], 0.32, 0.2, 0.26)
  teker('arka_teker', [-0.78, 0.27, -0.55], 0.27, 0.16, 0.22); teker('arka_teker', [-0.78, 0.27, 0.55], 0.27, 0.16, 0.22)

  // Sürücü yeri: koltuk (kolçak, kemer tokası), direksiyon ve kumanda kolları, park freni
  ekle('koltuk', mesh(yb(0.46, 0.1, 0.48, 0.04), M.siyah, [-0.3, 1.06, 0]), mesh(yb(0.1, 0.52, 0.48, 0.045), M.siyah, [-0.54, 1.34, 0], [0, 0, 0.14]),
    mesh(yb(0.26, 0.05, 0.07, 0.02), M.siyah, [-0.33, 1.22, 0.27]), mesh(yb(0.05, 0.03, 0.03, 0.006), M.stop, [-0.2, 1.11, 0.25]))
  const kolon = [[0.46, 1.16, 0], [0.34, 1.44, 0]]
  const simit = mesh(new THREE.TorusGeometry(0.16, 0.02, 6, 28), M.siyah, [0.335, 1.455, 0])
  simit.quaternion.setFromUnitVectors(V(0, 0, 1), V(...kolon[1]).sub(V(...kolon[0])).normalize())
  ekle('direksiyon', cubuk(...kolon, 0.03, M.siyah), simit, mesh(new THREE.SphereGeometry(0.022, 10, 8), M.siyah, [0.3, 1.5, 0.13]))
  for (const z of [0.16, 0.23, 0.3]) ekle('direksiyon', cubuk([0.56, 1.15, z], [0.5, 1.4, z], 0.009, M.siyah), mesh(new THREE.SphereGeometry(0.024, 10, 8), M.siyah, [0.5, 1.41, z]))
  ekle(null, cubuk([0.12, 1.0, 0.36], [0.2, 1.24, 0.36], 0.014, M.celik), mesh(new THREE.SphereGeometry(0.028, 10, 8), M.siyah, [0.2, 1.25, 0.36]))

  // Üst koruyucu: kavisli tek parça çerçeve (arka dikme + çatı rayı), ayrı ön dikmeler, boyuna çıtalar
  function koruyucuYan(z) {
    const yol = new THREE.CurvePath()
    yol.add(new THREE.LineCurve3(V(-0.74, 0.9, z), V(-0.74, 2.03, z)))
    yol.add(new THREE.QuadraticBezierCurve3(V(-0.74, 2.03, z), V(-0.74, 2.17, z), V(-0.6, 2.17, z)))
    yol.add(new THREE.LineCurve3(V(-0.6, 2.17, z), V(0.4, 2.17, z)))
    yol.add(new THREE.QuadraticBezierCurve3(V(0.4, 2.17, z), V(0.5, 2.17, z), V(0.53, 2.06, z)))
    return new THREE.Mesh(new THREE.TubeGeometry(yol, 40, 0.04, 8), M.gri)
  }
  for (const z of [-0.44, 0.44]) ekle(null, koruyucuYan(z), cubuk([0.53, 2.06, z], [0.64, 0.74, z], 0.04, M.gri))
  for (const x of [-0.62, 0.42]) ekle(null, cubuk([x, 2.17, -0.46], [x, 2.17, 0.46], 0.032, M.gri))
  for (let z = -0.3; z <= 0.31; z += 0.15) ekle(null, mesh(yb(1.02, 0.025, 0.05, 0.01), M.gri, [-0.1, 2.18, z]))
  ekle(null, cubuk([-0.7, 1.2, 0.5], [-0.7, 1.68, 0.5], 0.014, M.siyah)) // tutamak
  // Tavan camı (çatı raylarının üstünde); ön cam ön dikmeler arasında, dikme eğimiyle; silecek camın önünde
  ekle('tavan_cami', mesh(new THREE.BoxGeometry(1.0, 0.012, 0.86), M.cam, [-0.1, 2.215, 0]))
  ekle('on_cam', mesh(new THREE.BoxGeometry(0.01, 0.84, 0.84), M.cam, [0.567, 1.62, 0], [0, 0, 0.083]),
    cubuk([0.609, 1.27, 0.14], [0.575, 1.68, -0.1], 0.008, M.siyah), mesh(new THREE.SphereGeometry(0.014, 10, 8), M.siyah, [0.611, 1.255, 0.14]))
  // Ön farlar, ön sinyaller, aynalar (iki yanda); tepe lambası; ön mavi lamba (ön traversin üstünde, ileri bakar)
  for (const z of [-0.44, 0.44]) {
    const sol = z < 0, yan = Math.sign(z)
    ekle(sol ? 'on_far_sol' : 'on_far_sag', mesh(yb(0.08, 0.08, 0.1, 0.015), M.siyah, [0.58, 2.02, z]), mesh(yb(0.004, 0.06, 0.08, 0.002), M.far, [0.622, 2.02, z]))
    ekle(sol ? 'on_sinyal_sol' : null, mesh(yb(0.03, 0.04, 0.07, 0.008), M.turuncu, [0.6, 1.925, z]))
    ekle('ayna', cubuk([0.56, 1.82, z], [0.6, 1.86, z + yan * 0.16], 0.008, M.siyah), mesh(yb(0.025, 0.17, 0.12, 0.012), M.siyah, [0.6, 1.88, z + yan * 0.2]), mesh(new THREE.BoxGeometry(0.004, 0.15, 0.1), M.ayna, [0.614, 1.88, z + yan * 0.2]))
  }
  ekle(null, mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.1, 14), M.turuncu, [-0.55, 2.25, 0.34]))
  ekle('mavi_lamba', mesh(yb(0.07, 0.06, 0.09, 0.012), M.siyah, [0.43, 2.235, 0]), mesh(yb(0.004, 0.045, 0.07, 0.002), M.mavi, [0.467, 2.235, 0]))

  // Direk (mast): C profil kanallar, traversler; kanalların yanında rulman (makara) başları
  for (const z of [-0.4, 0.4]) ekle(null, kanal(0.87, z, 0.1, 2.55, 0.1, 0.08, 0.014, M.direk), kanal(0.9, z * 0.78, 0.18, 2.45, 0.09, 0.07, 0.012, M.direk))
  ekle(null, mesh(yb(0.1, 0.07, 0.8, 0.01), M.direk, [0.92, 2.52, 0]), mesh(yb(0.1, 0.06, 0.8, 0.01), M.direk, [0.92, 1.35, 0]), mesh(yb(0.1, 0.07, 0.62, 0.01), M.direk, [0.95, 2.42, 0]))
  for (const z of [-0.415, 0.415]) for (const y of [2.4, 1.75]) {
    ekle('direk_rulman', mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 16), M.celik, [0.92, y, z], [Math.PI / 2, 0, 0]), mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.036, 10), M.krom, [0.92, y, z], [Math.PI / 2, 0, 0]))
  }
  // Hidrolik: eğim silindirleri, kaldırma silindiri, hortumlar
  for (const z of [-0.34, 0.34]) ekle('hidrolik', cubuk([0.66, 0.6, z], [0.8, 0.84, z], 0.036, M.celik), cubuk([0.8, 0.84, z], [0.88, 0.96, z], 0.018, M.krom))
  ekle('hidrolik', cubuk([0.83, 0.15, 0], [0.83, 2.02, 0], 0.055, M.celik), cubuk([0.83, 2.02, 0], [0.83, 2.4, 0], 0.028, M.krom))
  const hortum = z => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.68, 0.72, z), V(0.84, 0.98, z), V(0.97, 1.4, z), V(0.99, 2.3, z), V(1.03, 2.47, z), V(1.07, 2.3, z), V(1.09, 1.2, z), V(1.08, 0.66, z)]), 50, 0.012, 5), M.siyah)
  ekle('hidrolik', hortum(-0.07), hortum(0.07))

  // Kaldırma zincirleri (iki yanda): makara + bakla plakaları + pimler
  const ADIM = 0.05, Y0 = 0.62, Y1 = 2.42
  function zincir(ad, z) {
    const n = Math.floor((Y1 - Y0) / ADIM)
    const plaka = new THREE.InstancedMesh(new RoundedBoxGeometry(0.046, 0.066, 0.008, 1, 0.004), M.plaka, n * 4)
    const pim = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.008, 0.008, 0.056, 10).rotateX(Math.PI / 2), M.pim, n + 1)
    const o = new THREE.Object3D()
    let i = 0
    for (let k = 0; k < n; k++) for (const [dz, ofs] of [[-0.022, 0], [0.022, 0], [-0.008, ADIM / 2], [0.008, ADIM / 2]]) {
      o.position.set(1.075, Y0 + k * ADIM + ADIM / 2 + ofs, z + dz); o.updateMatrix(); plaka.setMatrixAt(i++, o.matrix)
    }
    for (let k = 0; k <= n; k++) { o.position.set(1.075, Y0 + k * ADIM, z); o.updateMatrix(); pim.setMatrixAt(k, o.matrix) }
    ekle(ad, plaka, pim, mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 14), M.celik, [1.0, Y1 + 0.02, z], [Math.PI / 2, 0, 0]))
  }
  zincir('zincir', -0.17); zincir('zincir', 0.17)

  // Taşıyıcı, yüksek yük sırtlığı, çatallar
  ekle(null, mesh(yb(0.05, 0.42, 0.98, 0.01), M.direk, [1.08, 0.43, 0]))
  for (const y of [0.25, 0.6]) ekle(null, mesh(yb(0.05, 0.07, 1.02, 0.01), M.direk, [1.12, y, 0]))
  for (let z = -0.49; z <= 0.5; z += 0.14) ekle(null, cubuk([1.12, 0.63, z], [1.12, 1.52, z], 0.017, M.direk, true))
  for (const y of [1.08, 1.53]) ekle(null, cubuk([1.12, y, -0.51], [1.12, y, 0.51], 0.022, M.direk, true))
  const catal = new THREE.Shape()
  catal.moveTo(1.12, 0.66); catal.lineTo(1.17, 0.66); catal.lineTo(1.17, 0.2); catal.quadraticCurveTo(1.17, 0.145, 1.23, 0.145)
  catal.lineTo(2.25, 0.133); catal.lineTo(2.32, 0.112); catal.lineTo(2.32, 0.1); catal.lineTo(1.17, 0.1); catal.quadraticCurveTo(1.12, 0.1, 1.12, 0.15); catal.closePath()
  for (const z of [-0.28, 0.28]) ekle(null, profil(catal, 0.11, M.direk, z, 0.006))
}

export function kur(kutu, { bulgular = [], onSec } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  renderer.toneMapping = THREE.NeutralToneMapping // sarı solmasın
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false // model kıpırdamıyor: gölge bir kez hesaplanır
  renderer.shadowMap.type = THREE.PCFShadowMap
  const cizgiler = document.createElementNS(NS, 'svg')
  cizgiler.setAttribute('class', 'cizgiler')
  kutu.append(renderer.domElement, cizgiler)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer), oda = new RoomEnvironment()
  const ortam = pmrem.fromScene(oda, 0.04)
  scene.environment = ortam.texture
  scene.environmentIntensity = 0.9
  oda.dispose(); pmrem.dispose()
  const gunes = new THREE.DirectionalLight('#ffffff', 2.0)
  gunes.position.set(2.5, 6, 3.5)
  gunes.castShadow = true
  gunes.shadow.mapSize.set(1024, 1024)
  Object.assign(gunes.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 15 })
  gunes.shadow.radius = 5
  scene.add(gunes)
  // Yuvarlak platform + gölge
  const platform = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.3, 0.04, 72), new THREE.MeshStandardMaterial({ color: '#f4f3ee', roughness: 0.9 }))
  platform.position.set(0.5, -0.02, 0)
  platform.receiveShadow = true
  const golge = new THREE.Mesh(new THREE.CircleGeometry(2.25, 72).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.22 }))
  golge.position.set(0.5, 0.002, 0)
  golge.receiveShadow = true
  scene.add(platform, golge)

  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60)
  const controls = new OrbitControls(cam, renderer.domElement)
  Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: true,
    minPolarAngle: THREE.MathUtils.degToRad(55), maxPolarAngle: THREE.MathUtils.degToRad(82), autoRotate: true, autoRotateSpeed: 1 }) // 360° tam tur (~60 sn)
  renderer.domElement.style.touchAction = 'pan-y' // telefonda sayfa yine dikey kayar; yatay sürükleme modeli çevirir

  // ---- Malzemeler: sarı alt gövde, koyu gri üst gövde ve direk, siyah lastik; lambalar hafif ışıklı, camlar yarı saydam ----
  const mat = (renk, metal = 0.1, puruz = 0.6, ek = {}) => new THREE.MeshStandardMaterial({ color: renk, metalness: metal, roughness: puruz, ...ek })
  const M = {
    sari: mat('#f5b301', 0.15, 0.38), gri: mat('#3a3d42', 0.25, 0.5), direk: mat('#2a2c30', 0.5, 0.48), celik: mat('#33363b', 0.6, 0.45), krom: mat('#dfe3e8', 1, 0.15),
    lastik: mat('#18191b', 0, 0.88), jant: mat('#2e3135', 0.5, 0.4), siyah: mat('#151618', 0.1, 0.65), plaka: mat('#55595f', 0.8, 0.35), pim: mat('#1f2226', 0.6, 0.4),
    turuncu: mat('#ff8f00', 0.1, 0.3, { emissive: '#ff6d00', emissiveIntensity: 0.4 }), far: mat('#fffbe6', 0, 0.08, { emissive: '#fff3c4', emissiveIntensity: 0.6 }),
    stop: mat('#b71c1c', 0.1, 0.3, { emissive: '#7f0000', emissiveIntensity: 0.4 }), ayna: mat('#cfd8e3', 1, 0.05),
    beyaz: mat('#f4f6f8', 0, 0.1, { emissive: '#ffffff', emissiveIntensity: 0.25 }), mavi: mat('#2f7bff', 0.1, 0.25, { emissive: '#1f5fff', emissiveIntensity: 0.6 }),
    cam: mat('#a9c9dc', 0, 0.08, { transparent: true, opacity: 0.38 })
  }

  // ---- Model: anahtarlı parçaların malzemesi kendine ait (vurgu yalnız o parçayı boyar) ----
  const model = new THREE.Group()
  scene.add(model)
  const parcalar = {} // anahtar → nesneler
  function ekle(ad, ...nesneler) {
    for (const n of nesneler) {
      n.traverse(m => {
        if (!m.isMesh) return
        m.castShadow = !m.material.transparent // cam gölge düşürmez
        m.receiveShadow = true
        if (!ad) return
        m.material = m.material.clone()
        const u = m.material.userData
        u.renk = m.material.color.clone()
        if (m.material.emissive?.getHex()) u.isik = m.material.emissive.clone()
        if (m.material.transparent) u.saydam = m.material.opacity
      })
      model.add(n)
      if (ad) (parcalar[ad] ||= []).push(n)
    }
  }
  modelKur(model, ekle, M)

  // Dönüş merkezi = modelin sınır küresinin merkezi; kamera uzaklığı küreye göre: her açıda kadraja sığar
  const kure = new THREE.Box3().setFromObject(model).getBoundingSphere(new THREE.Sphere())
  controls.target.copy(kure.center)
  platform.position.x = golge.position.x = kure.center.x
  platform.scale.setScalar(0.8); golge.scale.setScalar(0.8)
  cam.position.setFromSphericalCoords(8, THREE.MathUtils.degToRad(70), THREE.MathUtils.degToRad(36)).add(controls.target)
  controls.update()
  renderer.shadowMap.needsUpdate = true

  // ---- İşaret kartları: parça başına bir kart; vurgu ----
  const UST = 14, ALT = 34, KENAR = 16 // kartların sahne kenarlarına payı (px)
  let W = 1, H = 1, KW = 196, KH = 70, ARA = 18 // dar sahnede (telefon) kart yalnız yuvarlak çizim: 52 px
  let liste = [], kartlar = [], disVurgu = null, ustteKart = null, bitti = false
  const zamanlayicilar = []

  function kartlariKur(yeni) {
    liste = yeni || []
    zamanlayicilar.splice(0).forEach(clearTimeout)
    for (const s of kartlar) { s.el.remove(); s.bag.remove(); s.nokta.remove() }
    const gruplar = new Map() // parça → bu parçadaki bulguların sırası
    liste.forEach((b, i) => { for (const p of new Set(b.parts || [])) if (NOKTA[p]) (gruplar.get(p) || gruplar.set(p, []).get(p)).push(i) })
    kartlar = [...gruplar].map(([anahtar, sira], k) => {
      const el = document.createElement('div')
      el.className = 'cagri'
      el.innerHTML = `<div class="yuva"><svg viewBox="0 0 100 100" aria-hidden="true">${CIZIM[anahtar]}</svg><span class="no">${liste[sira[0]].no}</span></div>`
        + `<div class="yazi">${ADLAR[anahtar]}${sira.length > 1 ? `<small>${sira.length} bulgu</small>` : ''}</div>`
      kutu.append(el)
      const bag = document.createElementNS(NS, 'line'), nokta = document.createElementNS(NS, 'circle')
      bag.setAttribute('class', 'bag gizli'); nokta.setAttribute('class', 'nokta gizli'); nokta.setAttribute('r', 5)
      cizgiler.append(bag, nokta)
      const kart = { anahtar, sira, el, bag, nokta, p: V(...NOKTA[anahtar]), x: 0, y: 0, px: 0, py: 0, gx: null, gy: null, sag: false, h: 0 }
      el.addEventListener('mouseenter', () => { ustteKart = kart; boya() })
      el.addEventListener('mouseleave', () => { ustteKart = null; boya() })
      el.addEventListener('click', () => onSec?.(sira.includes(disVurgu) ? null : sira[0]))
      zamanlayicilar.push(setTimeout(() => { el.classList.add('on'); bag.classList.remove('gizli'); nokta.classList.remove('gizli') }, 700 + k * 250))
      return kart
    })
    ustteKart = null
    boya()
  }

  // Parçalar normalde kendi renginde; vurgulanan bulgunun (ya da üzerine gelinen kartın) parçası kırmızı, öteki kartlar soluk
  function boya() {
    const etkin = new Set(ustteKart ? [ustteKart.anahtar] : disVurgu != null ? liste[disVurgu]?.parts || [] : [])
    for (const [ad, nesneler] of Object.entries(parcalar)) {
      const kirmizi = etkin.has(ad)
      for (const n of nesneler) n.traverse(m => {
        const u = m.material?.userData
        if (!u?.renk) return
        m.material.color.copy(kirmizi ? KIRMIZI : u.renk)
        if (u.isik) m.material.emissive.copy(kirmizi ? KIRMIZI_ISIK : u.isik)
        if (u.saydam != null) m.material.opacity = kirmizi ? 0.6 : u.saydam
      })
    }
    for (const s of kartlar) {
      const sec = etkin.has(s.anahtar), sonuk = etkin.size > 0 && !sec
      for (const e of [s.el, s.bag, s.nokta]) { e.classList.toggle('sec', sec); e.classList.toggle('sonuk', sonuk) }
    }
  }

  // Kart çoksa sahne uzar: bir yana düşen kartlar (yarısı) alt alta sığar, üst üste binmez
  function yukseklikAyarla() {
    if (bitti) return
    for (const s of kartlar) s.h = s.el.offsetHeight
    const enAz = enAzYukseklik(kartlar, { KH, ARA, UST, ALT })
    kutu.style.minHeight = enAz ? `${enAz}px` : ''
  }

  // ---- Yerleşim: model ortada; kartlar iki yanda sabit (noktası soldakiler sola, sağdakiler sağa) ----
  const pv = new THREE.Vector3()
  const ekrana = v => { pv.copy(v).project(cam); return [(pv.x + 1) / 2 * W, (1 - pv.y) / 2 * H] }
  const boy = s => s.h || KH
  function yerlestir() {
    if (W < 2) return // kutu ölçülmeden yerleştirme yok
    const f = Math.max(0.3, (W - 2 * (KW + KENAR + 24)) / W), v = THREE.MathUtils.degToRad(cam.fov) / 2, h = Math.atan(Math.tan(v) * cam.aspect)
    cam.position.sub(controls.target).setLength(Math.max(kure.radius / (f * Math.tan(h)), kure.radius / Math.tan(v))).add(controls.target)
    cam.updateMatrixWorld()
    for (const s of kartlar) [s.px, s.py] = ekrana(s.p)
    yanlaraDiz(kartlar, { W, H, mx: ekrana(controls.target)[0], KW, KH, ARA, UST, ALT, KENAR })
    for (const s of kartlar) if (s.gx == null) { s.gx = s.x; s.gy = s.y }
  }

  const boyut = new ResizeObserver(() => {
    W = kutu.clientWidth; H = kutu.clientHeight
    if (W < 2 || H < 2) return
    const dar = W < 640
    if (dar !== kutu.classList.contains('dar')) {
      kutu.classList.toggle('dar', dar)
      ;[KW, KH, ARA] = dar ? [52, 52, 12] : [196, 70, 18]
      requestAnimationFrame(yukseklikAyarla) // kart boyu değişti: yeniden ölçülür
    }
    renderer.setSize(W, H)
    cam.aspect = W / H
    cam.updateProjectionMatrix()
    yerlestir()
  })
  boyut.observe(kutu)

  // Çizgi: kartın modele bakan kenarından bulgunun noktasına; nokta model döndükçe parçayı izler. Arkada kalan nokta soluk ve kesikli.
  const saat = new THREE.Clock()
  const EKSEN = kure.center
  function dongu() {
    controls.update(Math.min(saat.getDelta(), 0.1))
    yerlestir() // model döndükçe kartlar noktalarının olduğu yana kayar
    renderer.render(scene, cam)
    for (const s of kartlar) {
      if (s.gx == null) continue
      s.gx += (s.x - s.gx) * 0.045; s.gy += (s.y - s.gy) * 0.06 // yumuşak kayma
      s.el.style.transform = `translate(${s.gx}px, ${s.gy - boy(s) / 2}px)`
      const arkada = !TAVAN_USTU.has(s.anahtar) && (s.p.x - EKSEN.x) * (cam.position.x - EKSEN.x) + (s.p.z - EKSEN.z) * (cam.position.z - EKSEN.z) < -0.02
      s.bag.classList.toggle('arka', arkada); s.nokta.classList.toggle('arka', arkada)
      const [x, y] = ekrana(s.p), bx = s.sag ? s.gx + 4 : s.gx + KW - 4
      s.bag.setAttribute('x1', bx); s.bag.setAttribute('y1', s.gy); s.bag.setAttribute('x2', x); s.bag.setAttribute('y2', y)
      s.nokta.setAttribute('cx', x); s.nokta.setAttribute('cy', y)
    }
  }
  // Sahne ekranda değilken (sayfa aşağı kaydırılınca) çizim durur
  const gorunum = new IntersectionObserver(g => renderer.setAnimationLoop(g[g.length - 1].isIntersecting ? dongu : null))
  gorunum.observe(kutu)

  kartlariKur(bulgular)
  yukseklikAyarla()

  function yokEt() {
    bitti = true
    renderer.setAnimationLoop(null)
    boyut.disconnect(); gorunum.disconnect()
    zamanlayicilar.forEach(clearTimeout)
    controls.dispose()
    scene.traverse(n => {
      if (!n.isMesh) return
      n.geometry.dispose()
      if (n.isInstancedMesh) n.dispose()
      for (const m of [].concat(n.material)) { m.map?.dispose(); m.dispose() }
    })
    gunes.shadow.dispose()
    ortam.dispose()
    renderer.dispose()
    renderer.forceContextLoss() // WebGL bağlamı hemen bırakılır (ekipmanlar arasında gezinince birikmesin)
    renderer.domElement.remove(); cizgiler.remove()
    for (const s of kartlar) s.el.remove()
  }

  return {
    vurgula(i) { disVurgu = i ?? null; boya() },
    guncelle(yeni) { kartlariKur(yeni); yukseklikAyarla() },
    yokEt
  }
}
