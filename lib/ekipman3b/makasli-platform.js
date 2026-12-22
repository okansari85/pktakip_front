// Makaslı platform (akülü, 3 kademe makas) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\makasli-platform-bulgu-3b.html.
// Model: x = makine boyu (+x giriş kapısı ucu), z = genişlik (+z kumanda / akü yanı), sepet tabanı 1,5 m; ölçüler metre.
// Taslaktan farkı: dört teker, iki çukur koruma plakası ve bütün makas pimleri anahtarlı (anahtar tüm örnekleri kapsar); giriş kapısının noktası mandalda (taslakta boşlukta).
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb } from './yardimci'

// Makas: alt pim yüksekliği, kademe sayısı ve yüksekliği, kol ucu x'i, iç / dış kol z'si; sepet tabanı PY, üst korkuluk PU
const SY = 0.40, KAD = 3, KH0 = 0.34, KX = 0.7, ZI = 0.265, ZD = 0.325, PY = 1.5, PU = PY + 1.1
const TY = PY + 0.075 // topuk levhası orta yüksekliği
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  giris_kapisi: [0.835, 2.3, 0.235], acil_stop: [0.52, 2.63, 0.29], pim: [0, SY + 1.5 * KH0, ZD + 0.05], hidrolik: [-0.12, 0.69, 0.05], korkuluk: [-0.4, PU, 0.37],
  yuk_diyagrami: [-0.35, 1.587, 0.405], sasi: [0, 0.37, 0.4], teker: [0.75, 0.2, 0.385], aku: [-0.04, 0.235, 0.397], alt_kumanda: [0.21, 0.2, 0.413],
  cukur_koruma: [0.2, 0.087, 0.406], egim_sensoru: [-0.84, 0.44, 0.1], makas: [0.35, 0.825, 0.341], platform: [0, 1.46, 0.4], ust_kumanda: [0.45, 2.5, 0.35],
  ankraj: [0.66, 1.552, 0.3], pk_etiketi: [0.2, 1.59, 0.405]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
// cb: kenarlı kalın çubuk (kol, boru, dikme)
const cb = (x1, y1, x2, y2, k = 8) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#2b2f34" stroke-width="${k}" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#eceef0" stroke-width="${k - 4.4}" stroke-linecap="round"/>`
const mantar = (x, y, r) => `<circle class="cz" cx="${x}" cy="${y}" r="${r}" style="fill:#f5c400"/><circle class="cz" cx="${x}" cy="${y}" r="${r * 0.6}" style="fill:#b71c1c"/>`
const CIZIM = {
  sasi: `<rect class="cz dolu" x="8" y="40" width="84" height="26" rx="3"/><rect class="cz koyu" x="5" y="34" width="90" height="7" rx="2"/>
    <circle class="cz" cx="25" cy="70" r="12" style="fill:#4a4e54"/><circle class="cz" cx="75" cy="70" r="12" style="fill:#4a4e54"/><circle class="cz dolu" cx="25" cy="70" r="5"/><circle class="cz dolu" cx="75" cy="70" r="5"/>
    <path class="kus" d="M46 42 L51 50 L47 54 L53 63"/>`,
  teker: `<circle class="cz" cx="50" cy="50" r="38" style="fill:#4a4e54"/><circle class="cz dolu" cx="50" cy="50" r="20"/><circle class="cz koyu" cx="50" cy="50" r="7"/>
    ${[0, 72, 144, 216, 288].map(a => `<circle cx="${50 + Math.sin(rad(a)) * 13}" cy="${50 - Math.cos(rad(a)) * 13}" r="2" fill="#2b2f34"/>`).join('')}
    <path class="kus" d="M70 18 L76 28 L68 30 L74 40" stroke-width="3"/>`,
  makas: `${cb(14, 86, 86, 58)}${cb(86, 86, 14, 58)}${cb(14, 58, 86, 30)}${cb(86, 58, 14, 30)}
    ${[[50, 72], [50, 44], [14, 86], [86, 86], [14, 58], [86, 58], [14, 30], [86, 30]].map(([x, y]) => `<circle class="cz koyu" cx="${x}" cy="${y}" r="3.6"/>`).join('')}
    <path class="kus" d="M62 30 l4 6 -3 2 4 7"/>`,
  pim: `<rect class="cz dolu" x="22" y="28" width="20" height="44" rx="3"/><rect class="cz koyu" x="42" y="28" width="20" height="44" rx="3"/>
    <rect class="cz dolu" x="10" y="44" width="70" height="12" rx="4"/><path class="cz ince" d="M72 44v12"/>
    <ellipse class="kus" cx="74" cy="50" rx="4" ry="11" stroke-dasharray="3 2"/><path class="kus" d="M82 20l8 8M90 20l-8 8"/>`,
  hidrolik: `<rect class="cz koyu" x="12" y="36" width="50" height="22" rx="4"/><rect class="cz dolu" x="62" y="42" width="24" height="10"/><rect class="cz koyu" x="58" y="38" width="6" height="18"/>
    <circle class="cz dolu" cx="10" cy="47" r="6"/><circle class="cz dolu" cx="90" cy="47" r="6"/>${damla(60, 66)}${damla(55, 78)}<ellipse class="kus dolu" cx="56" cy="90" rx="14" ry="3"/>`,
  platform: `<path class="cz" d="M10 56 L30 40 H90 L70 56Z" style="fill:#d6d9dd"/><path class="cz" d="M10 56H70V66H10Z" style="fill:#f2b200"/><path class="cz" d="M70 56 L90 40 V50 L70 66Z" style="fill:#f2b200"/>
    <path class="cz ince" d="M24 52 L40 44 M38 52 L54 44 M52 52 L68 44"/><path class="kus" d="M32 72 L40 80 L36 84 L44 92"/>`,
  korkuluk: `${cb(16, 24, 16, 80, 6)}${cb(50, 36, 50, 80, 6)}${cb(84, 24, 84, 80, 6)}${cb(16, 54, 84, 54, 6)}${cb(16, 24, 36, 24, 6)}${cb(64, 24, 84, 24, 6)}
    <rect class="cz" x="12" y="76" width="76" height="10" style="fill:#f2b200"/><path class="cz kesik" d="M36 24H64"/><path class="kus" d="M36 24 Q50 42 64 24" stroke-width="4"/>`,
  giris_kapisi: `${cb(14, 10, 14, 90, 6)}${cb(86, 10, 86, 90, 6)}<rect class="cz" x="20" y="20" width="50" height="62" rx="2"/><path class="cz" d="M20 50H70"/>
    <rect class="cz koyu" x="11" y="26" width="10" height="6"/><rect class="cz koyu" x="11" y="70" width="10" height="6"/><rect class="cz koyu" x="80" y="46" width="8" height="8"/>
    <path class="kus" d="M24 34 l6 3 -6 3 6 3 M24 54 l6 3 -6 3"/><path class="kus" d="M72 50 H79" stroke-dasharray="2 2"/>`,
  ust_kumanda: `<rect class="cz koyu" x="12" y="50" width="76" height="34" rx="5"/>${cb(34, 48, 34, 26, 5)}<circle class="cz" cx="34" cy="22" r="7" style="fill:#2b2f34"/>
    <rect class="cz dolu" x="26" y="46" width="16" height="6" rx="2"/><rect class="cz" x="54" y="44" width="24" height="7" rx="2" style="fill:#f5c400"/><path class="cz" d="M57 44 Q66 30 75 44Z" style="fill:#b71c1c"/>
    <path class="kus" d="M50 58 L55 66 L51 69 L57 78"/>`,
  acil_stop: `<rect class="cz koyu" x="18" y="66" width="64" height="20" rx="4"/><rect class="cz" x="26" y="58" width="48" height="9" rx="2" style="fill:#f5c400"/><path class="cz" d="M28 58 Q50 26 72 58Z" style="fill:#b71c1c"/>
    <path class="kus" d="M50 8 V20 M44 15 L50 21 L56 15"/><path class="kus" d="M78 14l10 10M88 14l-10 10"/>`,
  alt_kumanda: `<rect class="cz dolu" x="14" y="16" width="72" height="68" rx="5"/><circle class="cz koyu" cx="32" cy="36" r="7"/><path class="cz" d="M32 32v8"/>
    <rect class="cz koyu" x="47" y="30" width="10" height="14" rx="2"/><path class="cz" d="M52 30 V22"/>${mantar(66, 62, 12)}
    <rect class="kus" x="20" y="56" width="28" height="14" stroke-dasharray="3 2"/>`,
  cukur_koruma: `<rect class="cz dolu" x="8" y="16" width="84" height="28" rx="3"/><path class="cz koyu" d="M14 44 H86 L90 66 H18Z"/><path class="cz ince" d="M4 86H30 Q50 98 70 86H96"/>
    <path class="kus" d="M14 44 L6 30 M86 44 L94 30" stroke-dasharray="3 2"/><path class="kus" d="M44 72l12 12M56 72l-12 12"/>`,
  egim_sensoru: `<rect class="cz koyu" x="26" y="44" width="48" height="30" rx="4"/><path class="cz" d="M40 44 V36 Q50 22 60 36 V44Z" style="fill:#f59f00"/>
    <path class="cz kesik" d="M6 88H94"/><path class="kus" d="M6 88 L94 76"/><text class="olcu k" x="84" y="70">5°</text>`,
  aku: `<rect class="cz dolu" x="14" y="30" width="72" height="52" rx="4"/><rect class="cz koyu" x="24" y="22" width="12" height="8"/><rect class="cz koyu" x="64" y="22" width="12" height="8"/>
    <text class="olcu" x="30" y="48">+</text><text class="olcu" x="70" y="48">−</text><path class="cz ince" d="M24 62H76M24 70H76"/>
    <circle class="kus dolu" cx="24" cy="19" r="2.6"/><circle class="kus dolu" cx="31" cy="15" r="2.2"/><circle class="kus dolu" cx="36" cy="20" r="2"/>`,
  yuk_diyagrami: `<rect class="cz" x="12" y="20" width="76" height="60" rx="3" style="fill:#fff"/><rect x="13" y="21" width="74" height="12" fill="#f2b200"/>
    ${[26, 40].map(x => `<circle cx="${x}" cy="44" r="4" fill="#2b2f34"/><rect x="${x - 4.5}" y="49" width="9" height="16" rx="2" fill="#2b2f34"/>`).join('')}<text class="olcu" x="66" y="56">kg</text>
    <path class="kus" d="M18 76 L34 36 M32 78 L50 34 M48 78 L66 34 M64 78 L80 40" stroke-dasharray="3 2.5"/>`,
  ankraj: `<rect class="cz koyu" x="22" y="72" width="56" height="10" rx="2"/><path d="M34 72 V48 Q50 20 66 48 V72" fill="none" stroke="#2b2f34" stroke-width="8"/><path d="M34 72 V48 Q50 20 66 48 V72" fill="none" stroke="#eceef0" stroke-width="3.6"/>
    <path class="kus" d="M58 30 L64 38 L60 41 L67 48"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (sarı şasi / makas / sepet, koyu gri alt şasi, gri yan bölmeler, dolgu lastik, çelik pimler) ----
const malzemeler = mat => ({
  sari: mat('#f2b200', 0.15, 0.45), koyu: mat('#3d4248', 0.3, 0.55), gri: mat('#62686f', 0.25, 0.55), kapak: mat('#8a9097', 0.3, 0.5),
  taban: mat('#7d838a', 0.6, 0.45), lastik: mat('#2a2c2f', 0, 0.85), jant: mat('#c9ced4', 0.6, 0.35), celik: mat('#b9bfc6', 0.85, 0.3),
  krom: mat('#dfe3e8', 1, 0.15), siyah: mat('#1c1e21', 0.1, 0.6), hidrolik: mat('#2f3338', 0.4, 0.4), kirmiziDugme: mat('#b71c1c', 0.1, 0.4),
  sariDugme: mat('#f5c400', 0.1, 0.45), ikaz: mat('#f59f00', 0, 0.3, { emissive: '#f08c00', emissiveIntensity: 0.35, transparent: true, opacity: 0.9 })
})

// İki nokta arası çubuk (yuvarlak boru, 12 dilim) ya da yassı kol (yassi verilirse: genişlik x, kalınlık z, uç payı)
function cubuk(a, b, r, m, yassi) {
  const A = V(...a), B = V(...b), L = A.distanceTo(B)
  const n = new THREE.Mesh(yassi ? yb(yassi[0], L + yassi[2], yassi[1], 0.01) : new THREE.CylinderGeometry(r, r, L, 12), m)
  n.position.copy(A).add(B).multiplyScalar(0.5)
  n.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())
  return n
}
const zEks = (r, h, seg = 14) => new THREE.CylinderGeometry(r, r, h, seg).rotateX(Math.PI / 2) // ekseni z boyunca silindir

function modelKur(model, ekle, M) {
  // ---- Şasi: koyu gri alt gövde + sarı üst tabla (tekerlerin üstünü örter) ----
  ekle('sasi', mesh(yb(1.8, 0.25, 0.54, 0.03), M.koyu, [0, 0.245, 0]), mesh(yb(1.84, 0.045, 0.8, 0.015), M.sari, [0, 0.37, 0]),
    mesh(yb(0.06, 0.2, 0.7, 0.02), M.sari, [0.9, 0.26, 0]), mesh(yb(0.06, 0.2, 0.7, 0.02), M.sari, [-0.9, 0.26, 0]))

  // ---- Tekerler (4 adet dolgu lastik + jant + göbek) ----
  for (const x of [-0.66, 0.66]) for (const s of [-1, 1]) {
    ekle('teker', mesh(zEks(0.14, 0.1, 28), M.lastik, [x, 0.14, s * 0.335]), mesh(zEks(0.085, 0.104, 20), M.jant, [x, 0.14, s * 0.335]),
      mesh(zEks(0.03, 0.11, 10), M.koyu, [x, 0.14, s * 0.335]))
  }

  // ---- Yan bölmeler (tekerler arası), akü bölmesi kapağı, alt kumanda paneli ----
  for (const s of [-1, 1]) ekle(null, mesh(yb(1.0, 0.21, 0.11, 0.015), M.gri, [0, 0.235, s * 0.33]))
  const panjur = [0, 1, 2, 3].map(i => mesh(yb(0.34, 0.008, 0.006, 0.002), M.koyu, [-0.26, 0.2 + i * 0.025, 0.398]))
  ekle('aku', mesh(yb(0.48, 0.17, 0.014, 0.008), M.kapak, [-0.24, 0.235, 0.39]), ...panjur, mesh(yb(0.12, 0.018, 0.02, 0.006), M.siyah, [-0.24, 0.3, 0.4]))
  ekle('alt_kumanda', mesh(yb(0.22, 0.16, 0.03, 0.008), M.koyu, [0.27, 0.235, 0.398]),
    mesh(zEks(0.013, 0.02, 12), M.krom, [0.2, 0.27, 0.418]), mesh(yb(0.02, 0.04, 0.016, 0.005), M.siyah, [0.25, 0.27, 0.418]),
    mesh(zEks(0.028, 0.008, 18), M.sariDugme, [0.33, 0.215, 0.416]), mesh(zEks(0.019, 0.024, 16), M.kirmiziDugme, [0.33, 0.215, 0.428]))

  // ---- Çukur koruma (pothole) plakaları: platform kalkınca yan bölmelerin altından açılır ----
  for (const s of [-1, 1]) ekle('cukur_koruma', mesh(yb(0.96, 0.1, 0.012, 0.004), M.celik, [0, 0.085, s * 0.4], [-s * 0.3, 0, 0]))

  // ---- Eğim sensörü (kutu) + ikaz lambası (şasi tablasında, arka uçta) ----
  ekle('egim_sensoru', mesh(yb(0.08, 0.05, 0.07, 0.01), M.koyu, [-0.84, 0.415, 0.1]), mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.03, 14), M.siyah, [-0.84, 0.405, 0.24]),
    mesh(new THREE.SphereGeometry(0.026, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.ikaz, [-0.84, 0.42, 0.24]))

  // ---- Makas: 3 kademe, iki yanda iç ve dış kollar; kademe uçlarında ve ortada pimler (segmanlı) ----
  const KOL = [0.08, 0.032, 0.07] // yassı kol: yükseklik, kalınlık, uç payı
  const kollar = []
  for (let k = 0; k < KAD; k++) {
    const y0 = SY + k * KH0, y1 = y0 + KH0
    for (const s of [-1, 1]) kollar.push(cubuk([-KX, y0, s * ZI], [KX, y1, s * ZI], 0, M.sari, KOL), cubuk([KX, y0, s * ZD], [-KX, y1, s * ZD], 0, M.sari, KOL))
  }
  // Ara borular: alt sabit pim, üst uç ve silindir bağlantıları (iç kollar arası)
  const HA = [-0.5, SY + KH0 * 0.2 / 1.4, 0], HC = [0.3, SY + KH0 + KH0 * 1.0 / 1.4, 0] // silindir alt ve üst bağlantı noktası (iç kollar üstünde)
  for (const [x, y] of [[-KX, SY], [KX, SY + KAD * KH0], [HA[0], HA[1]], [HC[0], HC[1]]]) kollar.push(cubuk([x, y, -ZI], [x, y, ZI], 0.02, M.sari))
  // Alt bağlantı kulakları (şasi) ve üst bağlantı kulakları (sepet altı)
  for (const x of [-KX, KX]) for (const s of [-1, 1]) kollar.push(mesh(yb(0.1, 0.05, 0.1, 0.01), M.koyu, [x, SY - 0.01, s * 0.295]), mesh(yb(0.1, 0.05, 0.1, 0.01), M.koyu, [x, SY + KAD * KH0 + 0.01, s * 0.295]))
  ekle('makas', ...kollar)
  const pimYap = (x, y, s) => { const g = new THREE.Group(); g.add(mesh(zEks(0.022, 0.13, 10), M.celik, [x, y, s * (ZI + ZD) / 2]), mesh(new THREE.TorusGeometry(0.02, 0.004, 6, 14), M.koyu, [x, y, s * (ZD + 0.04)])); return g }
  const pimler = []
  for (const s of [-1, 1]) {
    for (let k = 0; k <= KAD; k++) for (const x of [-KX, KX]) pimler.push(pimYap(x, SY + k * KH0, s))
    for (let k = 0; k < KAD; k++) pimler.push(pimYap(0, SY + (k + 0.5) * KH0, s))
  }
  ekle('pim', ...pimler)

  // ---- Kaldırma hidrolik silindiri (makasın içinde): gövde + krom rot + mafsal gözleri ----
  const HB = HA.map((v, i) => v + (HC[i] - v) * 0.6)
  ekle('hidrolik', cubuk(HA, HB, 0.05, M.hidrolik), cubuk(HB, HC, 0.022, M.krom), mesh(zEks(0.032, 0.09, 14), M.hidrolik, HA), mesh(zEks(0.028, 0.08, 14), M.hidrolik, HC),
    cubuk(HB.map((v, i) => v - (HC[i] - HA[i]) * 0.05), HB, 0.056, M.hidrolik)) // rot keçesi başlığı

  // ---- Çalışma platformu (sepet): sarı çerçeve, gri saç taban, topuk levhası (etek) ----
  ekle('platform', mesh(yb(1.72, 0.08, 0.8, 0.015), M.sari, [0, PY - 0.04, 0]), mesh(yb(1.68, 0.012, 0.76, 0.004), M.taban, [0, PY + 0.006, 0]),
    mesh(yb(1.72, 0.15, 0.012, 0.004), M.sari, [0, TY, 0.394]), mesh(yb(1.72, 0.15, 0.012, 0.004), M.sari, [0, TY, -0.394]),
    mesh(yb(0.012, 0.15, 0.8, 0.004), M.sari, [-0.854, TY, 0]), mesh(yb(0.012, 0.15, 0.14, 0.004), M.sari, [0.854, TY, 0.32]), mesh(yb(0.012, 0.15, 0.14, 0.004), M.sari, [0.854, TY, -0.32]))

  // ---- Korkuluklar: dikmeler, üst korkuluk (1,1 m) ve orta ara korkuluk ----
  const DK = [[-0.83, -0.37], [-0.83, 0.37], [0, -0.37], [0, 0.37], [0.83, -0.37], [0.83, 0.37], [0.83, -0.25], [0.83, 0.25]]
  const ray = []
  for (const [x, z] of DK) ray.push(cubuk([x, PY, z], [x, PU, z], 0.02, M.sari))
  for (const y of [PU, PY + 0.55]) {
    for (const z of [-0.37, 0.37]) ray.push(cubuk([-0.83, y, z], [0.83, y, z], 0.021, M.sari))
    ray.push(cubuk([-0.83, y, -0.37], [-0.83, y, 0.37], 0.021, M.sari), cubuk([0.83, y, 0.25], [0.83, y, 0.37], 0.021, M.sari), cubuk([0.83, y, -0.37], [0.83, y, -0.25], 0.021, M.sari))
  }
  ekle('korkuluk', ...ray)

  // ---- Giriş kapısı (+x ucu, yaylı kendinden kapanan): çerçeve, menteşe + yay, mandal ----
  const GX = 0.79
  ekle('giris_kapisi', cubuk([GX, PY + 0.06, -0.22], [GX, PU - 0.02, -0.22], 0.016, M.sari), cubuk([GX, PY + 0.06, 0.22], [GX, PU - 0.02, 0.22], 0.016, M.sari),
    ...[PY + 0.06, PY + 0.55, PU - 0.02].map(y => cubuk([GX, y, -0.22], [GX, y, 0.22], 0.016, M.sari)),
    ...[PY + 0.25, PU - 0.15].map(y => mesh(yb(0.06, 0.04, 0.04, 0.008), M.koyu, [0.81, y, -0.235])),
    mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.1, 12), M.siyah, [0.83, PY + 0.8, -0.25]), mesh(yb(0.05, 0.05, 0.04, 0.008), M.koyu, [0.81, PY + 0.8, 0.235]))

  // ---- Platform üstü kumanda kutusu (üst korkuluğa asılı): joystick + acil stop ----
  ekle('ust_kumanda', mesh(yb(0.24, 0.14, 0.12, 0.015), M.siyah, [0.45, PU - 0.08, 0.29]),
    ...[0.36, 0.54].map(x => mesh(yb(0.03, 0.05, 0.08, 0.006), M.koyu, [x, PU, 0.33])),
    mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.02, 14), M.koyu, [0.39, PU, 0.29]), mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.08, 8), M.krom, [0.39, PU + 0.045, 0.29]),
    mesh(new THREE.SphereGeometry(0.018, 12, 10), M.siyah, [0.39, PU + 0.09, 0.29]))
  ekle('acil_stop', mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.006, 20), M.sariDugme, [0.51, PU - 0.007, 0.29]),
    mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.02, 12), M.kirmiziDugme, [0.51, PU + 0.005, 0.29]),
    mesh(new THREE.SphereGeometry(0.024, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1), M.kirmiziDugme, [0.51, PU + 0.014, 0.29]))

  // ---- Emniyet kemeri bağlantı noktaları (ankraj halkaları): sepet tabanında, kapı tarafında ----
  const halkalar = []
  for (const s of [-1, 1]) halkalar.push(mesh(yb(0.07, 0.012, 0.04, 0.004), M.celik, [0.66, PY + 0.012, s * 0.3]), mesh(new THREE.TorusGeometry(0.03, 0.006, 8, 20, Math.PI), M.celik, [0.66, PY + 0.016, s * 0.3]))
  ekle('ankraj', ...halkalar)

  // ---- Yük diyagramı (kapasite etiketi) ve periyodik kontrol etiketi: ön topuk levhasının dışında ----
  const yukDoku = tuvalDoku(300, 180, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2b200'; c.fillRect(0, 0, w, 40)
    c.strokeStyle = '#22272b'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 24px Segoe UI, Arial'; c.fillText('YÜK DİYAGRAMI', w / 2, 30)
    for (const x of [40, 82]) { c.beginPath(); c.arc(x, 72, 11, 0, Math.PI * 2); c.fill(); c.fillRect(x - 12, 86, 24, 36); c.fillRect(x - 10, 122, 8, 22); c.fillRect(x + 2, 122, 8, 22) }
    c.font = '800 44px Segoe UI, Arial'; c.fillText('230 kg', 200, 100); c.font = '700 22px Segoe UI, Arial'; c.fillText('en çok 2 kişi', 200, 132)
    c.font = '600 17px Segoe UI, Arial'; c.fillText('Rüzgâr ≤ 12,5 m/s · Yalnız düz zemin', w / 2, 166)
  })
  ekle('yuk_diyagrami', mesh(new THREE.PlaneGeometry(0.22, 0.132), new THREE.MeshStandardMaterial({ map: yukDoku, roughness: 0.6 }), [-0.35, TY, 0.4005]))
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.055, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [0.2, TY, 0.4005]))
}

// Arka kuralı: varsayılan (taslaktaki gibi, eksen = sınır küresinin merkezi)
export default {
  ADLAR: MODEL_PARCALARI['makasli-platform'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.6, platform: { r: [1.2, 1.23], olcek: 1, z: true }
}
