// Hidrolik pres HP-1, 200 t, dört kolonlu 3B bulgu görünümü (sahne: sahne.js).
// Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\hidrolik-pres-bulgu-3b.html.
// Model: ön yüz +z (operatör tarafı), y yukarı; ölçüler metre. Hidrolik ünite ve silindir üst kafanın üstünde, kumanda panosu solda.
// Taslaktan farkı: model taslakta da kusursuzdu (manometre camı sağlam, pres dururken ibre sıfırda; yan kapı kapalı ve şaltere oturmuş; valf mühürlü).
// Kumanda panosu ekranı ışıklı (kendinden ışıyan) standart malzeme (vurguda kırmızı olur).
// Bir anahtar parçanın bütün örneklerini kapsar (dört kolon, dört ankraj ayağı, üç hortum, bütün koruyucu panelleri, iki ışık perdesi sütunu).
// Kart çizimlerinde dolgular satır içi style ile (kart CSS'i .cz dolgusunu siler). İki el, hortum, kapı şalteri ve manometre noktaları gövdenin içindeydi, yüzeye alındı.
// Taslaktaki tür ayarları korunur: ilk açı sahne.js'inki (36°), yuvarlak platform ölçeksiz, arka kuralı noktanın yüzüne göre, seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Pres ölçüleri (m): alt tabla üstü, koç altı / üstü, üst kafa altı / üstü; kolonlar ±KX, ±KZ; üst kafa ön yüzü
const TU = 0.77, KY0 = 1.6, KY1 = 1.84, UY0 = 2.2, UY1 = 2.65, KX = 0.55, KZ = 0.32, ON = 0.475
const DX = -0.38 // koç düşme emniyeti
const TX = -0.52, TZ = 0.01 // yağ tankı
const EV = [0.22, UY1, 0.34] // emniyet valfi
const MX = 0.45, MY = 2.42 // manometre
const XK = 0.775 // yan koruyucuların x'i
const GY0 = TU + 0.03, GY1 = UY0 - 0.02, GH = GY1 - GY0, GY = (GY0 + GY1) / 2 // koruyucu panellerin alt / üst kenarı
const IZ = 1.0 // iki el kumanda ünitesi
const PX = -1.08, PZ = 0.05 // kumanda panosu

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan (iki el, hortum, kapı şalteri ve manometre noktası yüzeye alındı).
const NOKTA = {
  isik_perdesi: [0.7, 1.45, 0.475], iki_el_kumanda: [0.2, 1.126, IZ], hortum: [0.2, 3.098, 0.18], dusme_emniyeti: [DX, 2.03, 0.455], kapi_salteri: [XK + 0.051, 1.5, 0.41],
  manometre: [MX, MY - 0.02, ON + 0.041], govde: [0.15, 0.42, 0.501], ankraj: [0.908, 0.0885, 0.43], kolon: [KX, 2.0, KZ + 0.056], ust_kafa: [0.24, 2.33, ON + 0.001],
  silindir: [-0.1, UY1 + 0.2, 0.219], koc: [0.2, 1.74, 0.401], kalip: [0.15, TU + 0.11, 0.311], hidrolik_unite: [TX - 0.1, UY1 + 0.13, TZ + 0.211],
  yag_seviyesi: [TX, UY1 + 0.15, TZ + 0.226], emniyet_valfi: [EV[0], EV[1] + 0.05, EV[2] + 0.066], koruyucu: [XK + 0.013, GY, -0.2], acil_stop: [-0.45, 0.55, 0.623],
  kumanda_panosu: [PX - 0.07, 0.65, PZ + 0.161], uyari_levhasi: [0.02, 2.4, ON + 0.003], kapasite_plakasi: [-0.42, 2.42, ON + 0.003], pk_etiketi: [0.45, 0.55, 0.502]
}
// Arka kuralı: kamera noktanın baktığı yüzün (YON; yoksa ön yüz +z) gerisindeyse nokta arkada.
const YON = { iki_el_kumanda: [0, 1, 0], hortum: [0, 1, 0], kapi_salteri: [1, 0, 0], ankraj: [1, 0, 1], koruyucu: [1, 0, 0] }

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const yay = (cx, cy, a, r1, r2) => { const r = a * Math.PI / 180, s = Math.sin(r), c = Math.cos(r); return `M${cx + s * r1} ${cy - c * r1}L${cx + s * r2} ${cy - c * r2}` }
const altigen = (cx, cy, w, h) => `<path class="cz koyu" d="M${cx - w / 2} ${cy}l${w * 0.2} ${-h / 2}h${w * 0.6}l${w * 0.2} ${h / 2}l${-w * 0.2} ${h / 2}h${-w * 0.6}Z"/>`
const CIZIM = {
  govde: `<rect class="cz dolu" x="12" y="40" width="76" height="44" rx="2"/><rect class="cz koyu" x="18" y="32" width="64" height="8"/><path class="cz ince" d="M20 66H80"/><path class="cz" d="M6 90H94"/>
    <path class="kus" d="M42 44 L48 54 L43 62 L51 74 L48 82"/>`,
  ankraj: `<rect class="cz dolu" x="12" y="18" width="30" height="58"/><rect class="cz koyu" x="8" y="76" width="80" height="8"/><path class="cz" d="M4 88H96"/>
    <rect class="cz" x="64" y="52" width="6" height="24" style="fill:#cfd3d8"/>${altigen(67, 56, 18, 8)}<path class="kus" d="M60 66V74M74 66V74"/><path class="kus" d="M67 44V30M61 36L67 30L73 36"/>`,
  kolon: `<rect class="cz dolu" x="42" y="16" width="16" height="68" style="fill:#f4f6f8"/>${altigen(50, 14, 32, 10)}${altigen(50, 86, 32, 10)}<path class="cz ince" d="M47 20V80"/>
    <path class="kus" d="M43 38 L57 44 M43 50 L57 56 M43 62 L57 68"/>`,
  ust_kafa: `<rect class="cz dolu" x="34" y="10" width="32" height="20" rx="2"/><rect class="cz dolu" x="8" y="30" width="84" height="32" rx="2"/>
    <rect class="cz" x="16" y="62" width="8" height="28" style="fill:#f4f6f8"/><rect class="cz" x="76" y="62" width="8" height="28" style="fill:#f4f6f8"/><rect class="cz" x="43" y="62" width="14" height="22" style="fill:#f4f6f8"/>
    <path class="kus" d="M80 30 L74 40 L80 47 L73 56"/>`,
  silindir: `<rect class="cz dolu" x="26" y="10" width="48" height="40" rx="3"/><rect class="cz koyu" x="22" y="50" width="56" height="8"/><rect class="cz" x="41" y="58" width="18" height="30" style="fill:#f4f6f8"/>
    <path class="cz ince" d="M46 62V86"/><path class="kus" d="M38 58 Q40 66 37 70"/>${damla(37, 78)}${damla(36, 90)}`,
  koc: `<path class="cz" d="M20 8V92M80 8V92"/><rect class="cz dolu" x="10" y="36" width="80" height="26" rx="2"/><rect class="cz koyu" x="13" y="32" width="14" height="34" rx="2"/><rect class="cz koyu" x="73" y="32" width="14" height="34" rx="2"/>
    <rect class="cz" x="42" y="12" width="16" height="24" style="fill:#f4f6f8"/><path class="kus" d="M88 30 Q94 49 88 68"/><path class="kus" d="M12 30 Q6 49 12 68"/>`,
  kalip: `<rect class="cz koyu" x="10" y="14" width="80" height="12"/><rect class="cz dolu" x="32" y="26" width="36" height="14"/><rect class="cz koyu" x="10" y="74" width="80" height="12"/>
    <rect class="cz dolu" x="28" y="62" width="44" height="12"/><path class="cz" d="M18 26V74M82 26V74"/><path class="kus" d="M44 62 L48 68 L45 74"/><path class="kus" d="M60 40 L56 34"/>`,
  hidrolik_unite: `<rect class="cz dolu" x="8" y="30" width="40" height="44" rx="2"/><rect class="cz" x="16" y="22" width="8" height="8" style="fill:#16171a"/><rect class="cz koyu" x="54" y="44" width="30" height="26" rx="4"/>
    <rect class="cz dolu" x="84" y="50" width="10" height="14"/><rect class="cz koyu" x="62" y="36" width="12" height="8"/><path class="cz" d="M4 74H96"/><path class="cz ince" d="M60 44V70M66 44V70M72 44V70"/>
    ${damla(22, 82)}${damla(32, 90)}<path class="kus" d="M14 74H44"/>`,
  yag_seviyesi: `<rect class="cz koyu" x="36" y="8" width="28" height="84" rx="4"/><rect x="42" y="16" width="16" height="68" fill="#e8f0f4" stroke="#2b2f34" stroke-width="1.6"/>
    <rect x="43" y="74" width="14" height="9" fill="#d32f2f"/><path class="cz" d="M42 24H58M42 76H58"/><text class="olcu" x="76" y="27">MAX</text><text class="olcu k" x="76" y="79">MİN</text>
    <path class="kus" d="M28 70V84M23 79L28 84L33 79"/>`,
  hortum: `<path d="M10 80 Q30 10 90 30" fill="none" stroke="#1b1c1f" stroke-width="11" stroke-linecap="round"/><rect class="cz" x="4" y="76" width="12" height="14" style="fill:#dfe3e8"/><rect class="cz" x="84" y="24" width="12" height="14" style="fill:#dfe3e8"/>
    <path d="M14 84 Q34 14 94 34" fill="none" stroke="#9aa0a7" stroke-width="1.6"/><path class="kus" d="M36 34 L44 26 M40 38 L48 30 M44 42 L52 34 M33 30 L41 22"/>`,
  manometre: `<circle class="cz" cx="50" cy="50" r="38" style="fill:#fff"/>${[-135, -90, -45, 0, 45, 90, 135].map(a => `<path class="cz ince" d="${yay(50, 50, a, 28, 34)}"/>`).join('')}
    <path d="${yay(50, 50, 75, 0, 26)}" stroke="#2b2f34" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="50" r="3.4" fill="#2b2f34"/><text class="olcu" x="50" y="74">bar</text>
    <path class="kus" d="M30 22 L46 44 L38 58 M46 44 L66 34 M46 44 L58 70"/>`,
  emniyet_valfi: `<rect class="cz dolu" x="22" y="56" width="56" height="30" rx="3"/><rect class="cz" x="42" y="30" width="16" height="26" style="fill:#f4f6f8"/>${altigen(50, 50, 26, 8)}
    <rect class="cz" x="40" y="14" width="20" height="16" rx="3" style="fill:#c62828"/><path class="cz" d="M8 70H22M78 70H92"/><path class="kus" d="M36 10 L64 34"/><circle class="kus dolu" cx="66" cy="22" r="3"/>`,
  isik_perdesi: `<rect class="cz" x="10" y="10" width="12" height="80" rx="2" style="fill:#ffc107"/><rect class="cz" x="78" y="10" width="12" height="80" rx="2" style="fill:#ffc107"/>
    ${[20, 32, 44, 56].map(y => `<path class="cz kesik" d="M22 ${y}H78"/>`).join('')}<path class="kus" d="M22 70H44 M56 70H78"/><path class="kus" d="M44 64L56 76M56 64L44 76"/><path class="kus" d="M22 82H78" stroke-dasharray="3 3"/>`,
  koruyucu: `<rect class="cz" x="12" y="12" width="76" height="76" style="fill:#fff;stroke:#e0a800;stroke-width:4"/>${[24, 36, 48, 60, 72].map(v => `<path class="cz ince" d="M${v} 14V86M14 ${v}H86"/>`).join('')}
    <path class="kus" d="M52 34 L66 40 L70 56 L58 66 L46 58 L44 44Z" style="fill:#fff"/>`,
  kapi_salteri: `<rect class="cz" x="44" y="22" width="26" height="46" rx="3" style="fill:#ffc107"/><rect class="cz koyu" x="50" y="68" width="14" height="10"/><rect class="cz dolu" x="18" y="34" width="26" height="12"/>
    <path class="cz" d="M10 14V90"/><path class="kus" d="M57 78 Q57 92 76 90 Q92 88 86 60 Q82 40 70 40"/><circle class="kus dolu" cx="70" cy="40" r="3"/><circle class="kus dolu" cx="57" cy="78" r="3"/>`,
  iki_el_kumanda: `<rect class="cz" x="10" y="38" width="80" height="22" rx="4" style="fill:#ffc107"/><path class="cz" d="M50 60V88M36 88H64"/>
    ${[28, 72].map(x => `<rect class="cz koyu" x="${x - 10}" y="28" width="20" height="10" rx="2"/><path class="cz" d="M${x - 7} 28 Q${x} 18 ${x + 7} 28Z" style="fill:#2e9d48"/>`).join('')}
    <circle class="kus" cx="50" cy="20" r="9"/><path class="kus" d="M50 14V20L54 23"/>`,
  acil_stop: `<rect class="cz" x="26" y="58" width="48" height="30" rx="3" style="fill:#ffc107"/><rect class="cz" x="44" y="44" width="12" height="14" style="fill:#cfd3d8"/><path class="cz koyu" d="M24 44 Q50 20 76 44Z"/>
    <path class="kus" d="M50 4V14"/><path class="kus dolu" d="M44 13 L56 13 L50 21Z"/><path class="kus" d="M80 60 L90 70 M90 60 L80 70"/>`,
  kumanda_panosu: `<rect class="cz dolu" x="22" y="8" width="56" height="84" rx="3"/><rect class="cz" x="30" y="18" width="40" height="28" rx="2" style="fill:#0f2233"/>
    ${[36, 50, 64].map(x => `<circle class="cz" cx="${x}" cy="60" r="4" style="fill:#cfd3d8"/>`).join('')}<path class="cz ince" d="M30 76H70"/><path class="kus" d="M36 20 L50 32 L44 44 M50 32 L66 26"/>`,
  dusme_emniyeti: `<rect class="cz koyu" x="20" y="8" width="60" height="10"/><rect class="cz" x="44" y="18" width="12" height="60" style="fill:#ffc107"/>
    ${[26, 36, 46, 56, 66].map(y => `<path class="cz" d="M56 ${y}l6 4l-6 4"/>`).join('')}<rect class="cz" x="30" y="70" width="40" height="18" rx="3" style="fill:#ffc107"/>
    <path class="kus" d="M56 46 l6 4 l-6 4 M56 56 l5 3 l-5 3"/><path class="kus" d="M70 40 Q82 50 70 62"/>`,
  uyari_levhasi: `<rect class="cz" x="22" y="10" width="56" height="80" rx="2" style="fill:#fff"/><path d="M50 18 L72 58 L28 58Z" fill="#ffc107" stroke="#2b2f34" stroke-width="2.4" stroke-linejoin="round"/>
    <path class="cz ince" d="M30 70H70M34 78H66"/><path class="kus" d="M24 30 L44 22 M56 80 L76 70"/><path class="kus" d="M60 34 L70 50" stroke-dasharray="2 3"/>`,
  kapasite_plakasi: `<rect class="cz dolu" x="10" y="22" width="80" height="56" rx="3"/>${[[16, 28], [84, 28], [16, 72], [84, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#2b2f34"/>`).join('')}
    <text class="olcu" x="50" y="38" style="font-size:9px">200 t</text><path class="cz ince" d="M22 50H78M22 60H70"/><path class="kus" d="M20 46 Q35 54 50 46 T80 52 M22 64 Q40 70 58 62"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler: mavi-gri gövde, krom kolon, koyu kalıp, sarı emniyet donanımı ----
function malzemeler(mat) {
  return {
    mavi: mat('#4f6c86', 0.3, 0.48), maviKoyu: mat('#3d566c', 0.35, 0.5), celik: mat('#3a3e44', 0.6, 0.45), krom: mat('#e2e6ea', 1, 0.14), kalip: mat('#6f757c', 0.7, 0.38),
    motor: mat('#5a6773', 0.4, 0.45), siyah: mat('#16171a', 0.1, 0.7), lastik: mat('#1b1c1f', 0, 0.85), sari: mat('#ffc107', 0.15, 0.4), pano: mat('#c9ccd0', 0.25, 0.5),
    koyu: mat('#2a2c30', 0.3, 0.6), pirinc: mat('#c9a23d', 1, 0.3), stop: mat('#c62828', 0.1, 0.3, { emissive: '#7f0000', emissiveIntensity: 0.3 }),
    yesil: mat('#2e9d48', 0.1, 0.35, { emissive: '#1b5e20', emissiveIntensity: 0.4 }), led: mat('#4cd964', 0, 0.3, { emissive: '#2e7d32', emissiveIntensity: 0.8 })
  }
}

const sil = (r, h, s = 16, r2 = r) => new THREE.CylinderGeometry(r, r2, h, s)
const somun = (r, h) => new THREE.CylinderGeometry(r, r, h, 6)
const boru = (noktalar, r, m, parca = 40) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(noktalar.map(p => V(...p))), parca, r, 8), m)
const ZEKSEN = [Math.PI / 2, 0, 0], YAN = [0, Math.PI / 2, 0]
const dokuluMat = (map, ek = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.5, ...ek })

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; ışıksızlara siyah ışık verilir.
  // Tel dokulu koruyucu düz gölge vermez (taslaktaki gibi; sahne.js yalnız saydam malzemenin gölgesini kapatır).
  const ekle = (ad, ...n) => {
    ekleSahne(ad, ...n)
    for (const x of n) x.traverse(m => {
      if (!m.isMesh) return
      if (m.material.alphaMap) m.castShadow = false
      if (ad && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0)
    })
  }

  // ---- Alt tabla gövdesi (zemine ankrajlı) + çalışma tablası (T kanallı) ----
  ekle('govde', mesh(yb(1.5, TU - 0.05, 1.0, 0.03), M.mavi, [0, (TU + 0.05) / 2, 0]),
    mesh(yb(1.52, 0.05, 1.02, 0.01), M.maviKoyu, [0, TU - 0.03, 0]), mesh(yb(1.3, 0.06, 0.9, 0.01), M.celik, [0, TU + 0.03, 0]),
    ...[-0.24, 0, 0.24].map(z => mesh(new THREE.BoxGeometry(1.26, 0.004, 0.035), M.siyah, [0, TU + 0.061, z])),
    mesh(yb(1.2, 0.02, 0.012, 0.004), M.maviKoyu, [0, 0.22, 0.5]))
  // ---- Ankraj: dört köşede ayak plakası, ankraj cıvatası, rondela ve somun ----
  const ayak = (x, z) => {
    const g = new THREE.Group(), s = Math.sign(x)
    g.add(mesh(yb(0.26, 0.05, 0.24, 0.008), M.maviKoyu, [0, 0.025, 0]), mesh(yb(0.03, 0.16, 0.2, 0.004), M.maviKoyu, [s * -0.06, 0.12, 0]))
    for (const dz of [-0.07, 0.07]) g.add(mesh(sil(0.032, 0.008, 16), M.krom, [s * 0.06, 0.054, dz]), mesh(somun(0.026, 0.03), M.celik, [s * 0.06, 0.073, dz]), mesh(sil(0.012, 0.03, 8), M.krom, [s * 0.06, 0.098, dz]))
    g.position.set(x, 0, z); return g
  }
  ekle('ankraj', ...[[-0.83, -0.36], [-0.83, 0.36], [0.83, -0.36], [0.83, 0.36]].map(([x, z]) => ayak(x, z)))

  // ---- Dört krom kolon + alt ve üst somunlar ----
  ekle('kolon', ...[-KX, KX].flatMap(x => [-KZ, KZ].flatMap(z => [
    mesh(sil(0.055, UY1 + 0.08 - TU, 20), M.krom, [x, (TU + UY1 + 0.08) / 2, z]),
    mesh(somun(0.1, 0.07), M.celik, [x, TU + 0.095, z]), mesh(somun(0.1, 0.08), M.celik, [x, UY1 + 0.04, z]), mesh(sil(0.06, 0.02, 16), M.krom, [x, UY1 + 0.09, z])])))

  // ---- Üst kafa (crown) ----
  ekle('ust_kafa', mesh(yb(1.5, UY1 - UY0, 0.95, 0.03), M.mavi, [0, (UY0 + UY1) / 2, 0]), mesh(yb(1.52, 0.04, 0.97, 0.01), M.maviKoyu, [0, UY0 + 0.02, 0]),
    mesh(yb(1.52, 0.04, 0.97, 0.01), M.maviKoyu, [0, UY1 - 0.02, 0]))
  // ---- Ana hidrolik silindir: üst kafa üstünde gövde + flanş, altta krom piston kolu ----
  ekle('silindir', mesh(sil(0.24, 0.32, 28), M.maviKoyu, [0, UY1 + 0.16, 0]), mesh(sil(0.27, 0.04, 28), M.celik, [0, UY1 + 0.34, 0]), mesh(sil(0.27, 0.04, 28), M.celik, [0, UY1 + 0.02, 0]),
    ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return mesh(somun(0.018, 0.03), M.krom, [Math.cos(a) * 0.245, UY1 + 0.37, Math.sin(a) * 0.245]) }),
    mesh(sil(0.03, 0.04, 12), M.celik, [0.08, UY1 + 0.38, 0.06]),
    mesh(sil(0.12, UY0 - KY1, 24), M.krom, [0, (UY0 + KY1) / 2, 0]), mesh(sil(0.2, 0.05, 24), M.celik, [0, UY0 - 0.025, 0]), mesh(sil(0.18, 0.04, 24), M.celik, [0, KY1 + 0.02, 0]))

  // ---- Hareketli tabla (koç) + kolon kılavuz burçları ----
  ekle('koc', mesh(yb(1.25, KY1 - KY0, 0.8, 0.02), M.mavi, [0, (KY0 + KY1) / 2, 0]), mesh(yb(1.27, 0.03, 0.82, 0.006), M.maviKoyu, [0, KY0 + 0.015, 0]),
    ...[-KX, KX].flatMap(x => [-KZ, KZ].map(z => mesh(sil(0.09, 0.3, 20), M.maviKoyu, [x, (KY0 + KY1) / 2, z]))))

  // ---- Kalıp seti: alt ve üst kalıp tablası, zımba / matris, kılavuz kolonları ve burçlar, bağlama pabuçları ----
  ekle('kalip', mesh(yb(0.9, 0.1, 0.62, 0.01), M.kalip, [0, TU + 0.11, 0]), mesh(yb(0.54, 0.08, 0.36, 0.01), M.celik, [0, TU + 0.2, 0]),
    mesh(yb(0.9, 0.1, 0.62, 0.01), M.kalip, [0, KY0 - 0.05, 0]), mesh(yb(0.46, 0.1, 0.3, 0.01), M.celik, [0, KY0 - 0.15, 0]),
    ...[-0.38, 0.38].flatMap(x => [-0.24, 0.24].flatMap(z => [mesh(sil(0.022, 0.4, 12), M.krom, [x, TU + 0.36, z]), mesh(sil(0.04, 0.12, 14), M.kalip, [x, KY0 - 0.16, z])])),
    ...[-0.52, 0.52].map(x => mesh(yb(0.1, 0.05, 0.14, 0.008), M.celik, [x, TU + 0.085, 0])))

  // ---- Koç düşme emniyeti: üst kafaya bağlı dişli kilit çubuğu (sarı-siyah) + koç üstünde mandal kutusu ----
  const serit = tuvalDoku(32, 128, (c) => { c.fillStyle = '#ffc107'; c.fillRect(0, 0, 32, 128); c.fillStyle = '#151618'; for (let y = -32; y < 160; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(32, y - 16); c.lineTo(32, y); c.lineTo(0, y + 16); c.fill() } })
  ekle('dusme_emniyeti', mesh(yb(0.05, UY0 - KY1 - 0.04, 0.035, 0.004), dokuluMat(serit), [DX, (UY0 + KY1) / 2 + 0.02, 0.44]),
    mesh(yb(0.12, 0.03, 0.08, 0.006), M.celik, [DX, UY0 - 0.015, 0.44]),
    ...Array.from({ length: 6 }, (_, i) => mesh(new THREE.BoxGeometry(0.012, 0.012, 0.02), M.koyu, [DX + 0.031, KY1 + 0.12 + i * 0.04, 0.44], [0, 0, Math.PI / 4])),
    mesh(yb(0.14, 0.09, 0.09, 0.012), M.sari, [DX, KY1 + 0.045, 0.43]), mesh(sil(0.016, 0.04, 12), M.stop, [DX + 0.08, KY1 + 0.05, 0.43], [0, 0, Math.PI / 2]))

  // ---- Hidrolik ünite (üst kafa üstünde): yağ tankı (dolum kapağı, havalandırma, dönüş filtresi) + elektrik motoru ve pompa ----
  ekle('hidrolik_unite', mesh(yb(0.42, 0.34, 0.42, 0.015), M.maviKoyu, [TX, UY1 + 0.17, TZ]), mesh(yb(0.44, 0.02, 0.44, 0.006), M.celik, [TX, UY1 + 0.35, TZ]),
    mesh(sil(0.035, 0.05, 16), M.siyah, [TX - 0.1, UY1 + 0.385, TZ - 0.08]), mesh(sil(0.045, 0.12, 16), M.celik, [TX + 0.08, UY1 + 0.42, TZ + 0.06]), mesh(sil(0.05, 0.02, 16), M.siyah, [TX + 0.08, UY1 + 0.49, TZ + 0.06]),
    mesh(yb(0.3, 0.03, 0.44, 0.006), M.celik, [0.5, UY1 + 0.015, 0.01]),
    mesh(sil(0.12, 0.26, 24), M.motor, [0.5, UY1 + 0.16, -0.05], ZEKSEN), ...[-0.14, -0.1, -0.06, -0.02, 0.02, 0.06].map(z => mesh(sil(0.128, 0.012, 24), M.motor, [0.5, UY1 + 0.16, z], ZEKSEN)),
    mesh(sil(0.11, 0.05, 24), M.koyu, [0.5, UY1 + 0.16, -0.205], ZEKSEN), mesh(yb(0.1, 0.07, 0.11, 0.01), M.motor, [0.5, UY1 + 0.31, -0.06]),
    mesh(sil(0.09, 0.07, 20, 0.07), M.celik, [0.5, UY1 + 0.16, 0.115], [-Math.PI / 2, 0, 0]), mesh(yb(0.13, 0.12, 0.1, 0.01), M.celik, [0.5, UY1 + 0.16, 0.2]),
    mesh(sil(0.022, 0.04, 12), M.krom, [0.5, UY1 + 0.24, 0.2]))
  // ---- Yağ seviye göstergesi: tank ön yüzünde camlı seviye camı ----
  const seviye = tuvalDoku(32, 128, (c) => {
    c.fillStyle = '#dfe9ee'; c.fillRect(0, 0, 32, 128); c.fillStyle = '#d99a1e'; c.fillRect(0, 44, 32, 84)
    c.strokeStyle = '#1b1c1f'; c.lineWidth = 4; for (const y of [20, 108]) { c.beginPath(); c.moveTo(0, y); c.lineTo(32, y); c.stroke() }
    c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(4, 0, 5, 128)
  })
  ekle('yag_seviyesi', mesh(yb(0.06, 0.22, 0.02, 0.006), M.celik, [TX, UY1 + 0.17, TZ + 0.215]), mesh(new THREE.PlaneGeometry(0.034, 0.18), dokuluMat(seviye, { roughness: 0.15 }), [TX, UY1 + 0.17, TZ + 0.2255]),
    ...[0.1, -0.1].map(dy => mesh(somun(0.012, 0.012), M.krom, [TX, UY1 + 0.17 + dy, TZ + 0.23], ZEKSEN)))

  // ---- Emniyet (basınç tahliye) valfi: üst kafa üstünde valf bloğu + ayar kartuşu, kontra somun, mühürlü ayar başlığı ----
  ekle('emniyet_valfi', mesh(yb(0.15, 0.1, 0.13, 0.01), M.celik, [EV[0], EV[1] + 0.05, EV[2]]), mesh(sil(0.03, 0.08, 14), M.krom, [EV[0], EV[1] + 0.14, EV[2]]),
    mesh(somun(0.038, 0.025), M.celik, [EV[0], EV[1] + 0.115, EV[2]]), mesh(sil(0.034, 0.04, 14), M.stop, [EV[0], EV[1] + 0.2, EV[2]]))

  // ---- Yüksek basınç hortumları (örgülü) + rakorlar + hortum emniyet halatları ----
  const HORTUMLAR = [
    [[0.5, UY1 + 0.26, 0.2], [0.46, UY1 + 0.3, 0.3], [0.36, UY1 + 0.1, 0.36], [0.3, UY1 + 0.06, 0.34]],
    [[0.22, UY1 + 0.13, 0.28], [0.22, UY1 + 0.34, 0.24], [0.2, 3.08, 0.18], [0.12, UY1 + 0.42, 0.08], [0.08, UY1 + 0.4, 0.06]],
    [[0.15, UY1 + 0.05, 0.34], [0.0, UY1 + 0.07, 0.38], [-0.2, UY1 + 0.1, 0.3], [-0.31, UY1 + 0.15, TZ + 0.12]]
  ]
  ekle('hortum', ...HORTUMLAR.flatMap(h => [boru(h, 0.018, M.lastik, 36),
    ...[h[0], h[h.length - 1]].map(p => mesh(sil(0.026, 0.04, 6), M.krom, p)),
    boru(h.map(([x, y, z]) => [x + 0.028, y + 0.012, z]), 0.004, M.krom, 36),
    ...[1, h.length - 2].map(k => mesh(new THREE.TorusGeometry(0.024, 0.006, 6, 14), M.krom, h[k], [Math.PI / 2, 0, 0]))]))

  // ---- Basınç manometresi (üst kafa ön yüzünde, 0-400 bar; pres dururken ibre sıfırda) ----
  const kadran = tuvalDoku(160, 160, (c) => {
    const m = 80, rad = THREE.MathUtils.degToRad, aci = v => rad(-135 + v / 400 * 270)
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m, m, 78, 0, Math.PI * 2); c.fill()
    c.lineWidth = 10; c.strokeStyle = '#d32f2f'; c.beginPath(); c.arc(m, m, 60, aci(250) - Math.PI / 2, aci(400) - Math.PI / 2); c.stroke()
    c.strokeStyle = '#2b2f34'; c.lineWidth = 3
    for (let v = 0; v <= 400; v += 25) { const a = aci(v), r1 = v % 100 ? 62 : 54; c.beginPath(); c.moveTo(m + Math.sin(a) * r1, m - Math.cos(a) * r1); c.lineTo(m + Math.sin(a) * 68, m - Math.cos(a) * 68); c.stroke() }
    c.fillStyle = '#2b2f34'; c.font = '700 15px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'
    for (let v = 0; v <= 400; v += 100) c.fillText(v, m + Math.sin(aci(v)) * 40, m - Math.cos(aci(v)) * 40)
    c.font = '600 14px Segoe UI, Arial'; c.fillText('bar', m, m + 34)
    c.lineWidth = 5; c.beginPath(); c.moveTo(m, m); c.lineTo(m + Math.sin(aci(0)) * 56, m - Math.cos(aci(0)) * 56); c.stroke()
    c.beginPath(); c.arc(m, m, 7, 0, Math.PI * 2); c.fill()
  })
  ekle('manometre', mesh(sil(0.08, 0.04, 24), M.celik, [MX, MY, ON + 0.02], ZEKSEN), mesh(new THREE.CircleGeometry(0.072, 32), dokuluMat(kadran, { roughness: 0.2 }), [MX, MY, ON + 0.0405]),
    mesh(new THREE.TorusGeometry(0.076, 0.008, 8, 32), M.krom, [MX, MY, ON + 0.041]))

  // ---- Ön çalışma bölgesinde ışık perdesi: iki sarı sütun (iç yüzde mercek şeridi, üstte durum ışığı) ----
  ekle('isik_perdesi', ...[-0.7, 0.7].flatMap(x => [mesh(yb(0.05, 1.0, 0.06, 0.008), M.sari, [x, TU + 0.53, 0.44]),
    mesh(new THREE.BoxGeometry(0.006, 0.9, 0.034), M.siyah, [x - Math.sign(x) * 0.026, TU + 0.53, 0.44]), mesh(yb(0.09, 0.02, 0.1, 0.004), M.celik, [x, TU + 0.01, 0.44]),
    mesh(yb(0.055, 0.04, 0.065, 0.008), M.koyu, [x, TU + 1.05, 0.44]), mesh(sil(0.008, 0.008, 10), M.led, [x, TU + 1.05, 0.474], ZEKSEN)]))

  // ---- Arka ve yan sabit koruyucular (tel ızgara, sarı çerçeve); sağ yanda kilitli kapak ----
  const telDoku = tuvalDoku(64, 64, (c) => { c.strokeStyle = '#ffffff'; c.lineWidth = 10; c.strokeRect(5, 5, 54, 54) })
  telDoku.wrapS = telDoku.wrapT = THREE.RepeatWrapping
  const telMat = (w, h) => { const d = telDoku.clone(); d.repeat.set(w / 0.07, h / 0.07); return new THREE.MeshStandardMaterial({ color: '#7d858c', map: d, alphaMap: d, alphaTest: 0.4, side: THREE.DoubleSide, metalness: 0.6, roughness: 0.4 }) }
  function panel(x, z, w, yan) {
    const g = new THREE.Group()
    g.add(mesh(new THREE.PlaneGeometry(w - 0.03, GH - 0.03), telMat(w, GH)), ...[-1, 1].map(s => mesh(yb(0.03, GH, 0.03, 0.005), M.sari, [s * w / 2, 0, 0])),
      ...[-1, 1].map(s => mesh(yb(w, 0.03, 0.03, 0.005), M.sari, [0, s * GH / 2, 0])), mesh(yb(w, 0.025, 0.025, 0.005), M.sari, [0, 0, 0]))
    g.position.set(x, GY, z); if (yan) g.rotation.y = Math.PI / 2; return g
  }
  const kapak = panel(XK + 0.008, 0.17, 0.42, true) // kapalı, kilitli kapak (kapı emniyet şalterine oturmuş)
  kapak.add(mesh(yb(0.03, 0.16, 0.04, 0.008), M.siyah, [-0.16, 0.0, 0.03]), mesh(yb(0.05, 0.03, 0.02, 0.004), M.celik, [-0.19, 0.12, 0.02]))
  ekle('koruyucu', panel(0, -0.52, 1.55, false), panel(-XK, -0.07, 0.9, true), panel(XK, -0.29, 0.46, true), kapak,
    mesh(yb(0.03, GH, 0.03, 0.005), M.sari, [XK, GY, 0.41]),
    ...[GY0 + 0.25, GY1 - 0.25].map(y => mesh(sil(0.012, 0.07, 10), M.krom, [XK + 0.02, y, -0.045])),
    mesh(new THREE.TorusGeometry(0.016, 0.005, 6, 14, Math.PI), M.krom, [XK + 0.04, GY + 0.12 + 0.012, 0.37], YAN), mesh(yb(0.03, 0.035, 0.014, 0.005), M.pirinc, [XK + 0.04, GY + 0.12, 0.37], YAN))

  // ---- Kapı emniyet şalteri: ön dikmede sarı şalter gövdesi, kapakta dil (anahtar) ----
  ekle('kapi_salteri', mesh(yb(0.035, 0.12, 0.05, 0.006), M.sari, [XK + 0.033, 1.5, 0.41]), mesh(yb(0.02, 0.03, 0.03, 0.004), M.koyu, [XK + 0.033, 1.43, 0.41]),
    mesh(yb(0.016, 0.06, 0.04, 0.004), M.krom, [XK + 0.03, 1.5, 0.365]))

  // ---- İki el kumanda ünitesi: ayaklı konsol, iki yeşil buton (sarı koruma halkalı) ----
  ekle('iki_el_kumanda', mesh(yb(0.42, 0.03, 0.34, 0.008), M.koyu, [0, 0.015, IZ]), mesh(yb(0.07, 0.9, 0.07, 0.01), M.celik, [0, 0.48, IZ]),
    mesh(yb(0.64, 0.14, 0.24, 0.02), M.sari, [0, 1.0, IZ]), mesh(yb(0.6, 0.01, 0.2, 0.004), M.koyu, [0, 1.072, IZ]),
    ...[-0.2, 0.2].flatMap(x => [mesh(sil(0.055, 0.045, 20), M.koyu, [x, 1.09, IZ]), mesh(new THREE.SphereGeometry(0.035, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.yesil, [x, 1.09, IZ])]),
    mesh(sil(0.012, 0.012, 10), M.led, [0, 1.08, IZ - 0.04]))

  // ---- Acil stop: gövde ön yüzünde sarı kutu + kırmızı mantar buton ----
  ekle('acil_stop', mesh(yb(0.13, 0.13, 0.06, 0.012), M.sari, [-0.45, 0.55, 0.53]), mesh(sil(0.018, 0.03, 12), M.koyu, [-0.45, 0.55, 0.57], ZEKSEN),
    mesh(new THREE.SphereGeometry(0.042, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.stop, [-0.45, 0.55, 0.58], ZEKSEN))

  // ---- Kumanda panosu (sol yanda ayaklı dolap): dokunmatik ekran (kendinden ışıyan doku), butonlar, ana şalter, kablo kanalı üst kafaya ----
  const ekran = tuvalDoku(240, 160, (c, w, h) => {
    c.fillStyle = '#0f2233'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f4a6e'; c.fillRect(0, 0, w, 30)
    c.fillStyle = '#ffffff'; c.font = '700 18px Segoe UI, Arial'; c.fillText('HP-1  OTOMATİK', 10, 21)
    c.fillStyle = '#7fd4ff'; c.font = '700 26px Consolas, monospace'; c.fillText('0 bar', 12, 70); c.fillText('0 mm', 12, 108)
    c.fillStyle = '#5be08a'; c.fillRect(150, 120, 80, 30); c.fillStyle = '#0f2233'; c.font = '700 16px Segoe UI, Arial'; c.fillText('HAZIR', 165, 141)
  })
  ekle('kumanda_panosu', mesh(yb(0.5, 1.5, 0.32, 0.02), M.pano, [PX, 0.83, PZ]), mesh(yb(0.48, 0.08, 0.3, 0.01), M.siyah, [PX, 0.04, PZ]),
    mesh(yb(0.34, 0.24, 0.02, 0.01), M.koyu, [PX, 1.28, PZ + 0.165]),
    mesh(new THREE.PlaneGeometry(0.3, 0.2), new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#ffffff', emissiveMap: ekran, roughness: 0.35, toneMapped: false }), [PX, 1.28, PZ + 0.1765]),
    ...[[-0.12, M.yesil], [-0.04, M.koyu], [0.04, M.koyu]].map(([dx, m]) => mesh(sil(0.02, 0.02, 14), m, [PX + dx, 1.04, PZ + 0.17], ZEKSEN)),
    mesh(sil(0.04, 0.02, 18), M.sari, [PX + 0.12, 1.04, PZ + 0.165], ZEKSEN), mesh(yb(0.07, 0.016, 0.03, 0.004), M.stop, [PX + 0.12, 1.04, PZ + 0.185]),
    mesh(yb(0.02, 0.12, 0.03, 0.006), M.siyah, [PX + 0.21, 0.8, PZ + 0.17]))
  ekle(null, boru([[PX + 0.08, 1.58, PZ - 0.05], [PX + 0.1, 1.95, PZ - 0.05], [-0.85, 2.36, -0.05], [-0.75, 2.4, -0.05]], 0.025, M.siyah, 24))

  // ---- Uyarı levhası (üst kafa ön yüzü): "EL EZİLME TEHLİKESİ" ----
  const uyari = tuvalDoku(128, 160, (c) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, 128, 160); c.strokeStyle = '#111'; c.lineWidth = 3; c.strokeRect(2, 2, 124, 156)
    c.fillStyle = '#ffc107'; c.lineWidth = 7; c.lineJoin = 'round'; c.beginPath(); c.moveTo(64, 10); c.lineTo(118, 102); c.lineTo(10, 102); c.closePath(); c.fill(); c.stroke()
    c.fillStyle = '#111'; c.fillRect(42, 40, 44, 12); c.beginPath(); c.moveTo(56, 54); c.lineTo(72, 54); c.lineTo(64, 64); c.fill()
    c.beginPath(); c.roundRect(40, 70, 48, 16, 7); c.fill(); for (let i = 0; i < 3; i++) c.fillRect(46 + i * 13, 64, 8, 10)
    c.font = '800 15px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('EL EZİLME', 64, 126); c.fillText('TEHLİKESİ', 64, 146)
  })
  ekle('uyari_levhasi', mesh(new THREE.PlaneGeometry(0.18, 0.225), dokuluMat(uyari), [0.02, 2.425, ON + 0.002]))
  // ---- Kapasite plakası (üst kafa ön yüzü) ----
  const plaka = tuvalDoku(256, 170, (c, w, h) => {
    c.fillStyle = '#d9dde1'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a3e44'; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8)
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '800 24px Segoe UI, Arial'; c.fillText('HİDROLİK PRES', w / 2, 36)
    c.textAlign = 'left'; c.font = '600 17px Segoe UI, Arial'
    ;['Tip: HP-1 · 4 kolonlu', 'Kapasite: 200 t', 'Maks. basınç: 250 bar', 'Seri no: 2019-0457 · Yıl: 2019'].forEach((s, i) => c.fillText(s, 18, 66 + i * 26))
    c.fillStyle = '#3a3e44'; for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2); c.fill() }
  })
  ekle('kapasite_plakasi', mesh(new THREE.PlaneGeometry(0.3, 0.2), dokuluMat(plaka, { metalness: 0.5, roughness: 0.35 }), [-0.42, 2.425, ON + 0.002]))
  // ---- Periyodik kontrol etiketi (alt tabla ön yüzü) ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.06, 24), dokuluMat(pkDoku(), { roughness: 0.6 }), [0.45, 0.55, 0.5015]))
}

export default {
  ADLAR: MODEL_PARCALARI['hidrolik-pres'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 3.5, platform: { r: [1.55, 1.58], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
