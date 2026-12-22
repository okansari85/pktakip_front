// Kaldırma aksesuarları seti (askı standında zincir sapan, halat ve kuşak sapanlar, döner kanca; alt rafta kilit, mapa, levha kıskacı; zeminde travers) 3B bulgu görünümü (sahne: sahne.js).
// Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\kaldirma-aksesuari-bulgu-3b.html.
// Model: x stand boyunca, +z ön (aksesuarlar standın önünde asılı), y yukarı; ölçüler metre. Zemin taslakta da y = 0 (platform üstü); ölçüler taslaktaki gibi.
// Taslaktan farkı: işaret noktaları bütün parçalarda (ilk altısı taslaktan). Bir anahtar parçanın bütün örneklerini kapsar (dört kol / uç kancası / mandal, iki kuşak sapan, iki pres kovanı).
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): mandallar kapalı, kanca ağzı ve mapa düz, kuşakta kesik yok, plakalar okunur.
// Taslaktaki tür ayarları korunur: arka kuralı noktanın baktığı yüze göre (stand geniş; bütün noktalar ön yüzde, +z), seçilen parça hafif ışır (turuncu kanca, kırmızı kilit pimi fark edilsin).
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Stand ölçüleri (m): dikme x konumu, dikme / kiriş üstü y, askı pimi ekseni y, asılı aksesuarların z'si, alt raf üstü y
const DX = 0.6, UY = 1.2, PY = 1.165, PZ = 0.065, S = 0.316
// Zincir sapan: orta x, kol üst ucu y, kol alt ucu y, uç kancası çanak yarıçapı ve kalınlığı; kolların üst / alt (dx, dz) uçları
const ZX = -0.36, LT = 1.032, KB = 0.6, KR1 = 0.022, KT1 = 0.006
const KOL_UST = [[-0.02, -0.008], [-0.007, 0.008], [0.007, 0.008], [0.02, -0.008]], KOL_ALT = [[-0.1, -0.012], [-0.035, 0.012], [0.035, 0.012], [0.1, -0.012]]
const YB1 = KB - 0.004 - KR1 - KR1 * 1.2 // uç kancası çanak merkezi y
const AH = PY - 0.008 - 0.023 * 1.6 // ana halka merkezi y
// Halat sapan x; kuşak sapan askı çubuğu y, z; döner kanca x, çanak yarıçapı, kalınlığı, çanak merkezi y
const HX = -0.1, RY = 1.16, RZ = 0.075, KX = 0.4, KR2 = 0.04, KT2 = 0.012, YB2 = 0.99
// Alt raftakiler: omega kilit yayı merkezi, göz cıvatası (mapa), levha kıskacı; zemindeki kaldırma kirişi (travers)
const KLX = -0.36, KLZ = 0.05, KLY = S + 0.035 * 0.5 + 0.007, GX = -0.14, GZ = 0.05, LX = 0.16, LZ = 0.04, LY = S + 0.004, TZ = 0.33, TY = 0.08
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür ön yüzünde). İlk altısı taslaktan.
// Mandal sol ön uç kancasında, uç kancası sağ ön kancanın çanak dibinde, zincir sapan sol ön kısaltıcı kancada, ana halka sol yanında.
const NOKTA = {
  emniyet_mandali: [ZX + KOL_ALT[1][0] - 0.68 * KR1, YB1 + 1.23 * KR1, PZ + KOL_ALT[1][1] + 0.003], zincir_kolu: [ZX + 0.021, (LT + KB) / 2, PZ + 0.014],
  kaldirma_kancasi: [KX + KR2 * (1 + Math.cos(rad(70))), YB2 + KR2 * Math.sin(rad(70)), PZ + KT2], halat_sapan: [HX, 0.86, PZ + 0.0065],
  kusak_sapan: [0.09, 0.8, RZ + 0.0098], kimlik_plakasi: [ZX + 0.034, 1.067, PZ + 0.0215],
  stand: [DX, 0.55, 0.026], ana_halka: [ZX - 0.03, AH, PZ + 0.0069], zincir_sapan: [ZX - 0.023, LT - 0.022, PZ + 0.0135],
  uc_kancasi: [ZX + KOL_ALT[2][0] + KR1, YB1 - KR1, PZ + KOL_ALT[2][1] + KT1], pres_kovani: [HX, 1.07, PZ + 0.0123],
  kilit: [KLX + 0.0247, KLY + 0.0247, KLZ + 0.008], gozlu_civata: [GX + 0.022, S + 0.065, GZ + 0.0065], levha_kiskaci: [LX, LY + 0.085, LZ + 0.0221],
  traves: [0.018, TY + 0.055, TZ + 0.0062], kapasite_tablosu: [0.17, UY + 0.11, 0.0045], renk_kodu: [-DX, 0.8, 0.0295], pk_etiketi: [DX, 0.8, 0.0258]
}
// Arka kuralı (taslaktaki): kamera noktanın baktığı yüzün (hepsi ön yüz +z) gerisindeyse nokta arkada; stand geniş, eksene göre değil
const yuzArkasi = yonArkasi({})

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const kancaCiz = kus => `<circle class="cz dolu" cx="44" cy="12" r="8"/><circle class="cz" cx="44" cy="12" r="3.5" style="fill:#fffdf5"/><rect class="cz dolu" x="39" y="20" width="10" height="22"/>
    <path class="cz dolu" d="M39 42V60A20 20 0 0 0 79 60V50H69V60A10 10 0 0 1 49 60V42Z" style="fill:#ffd54f"/>${kus}`
const CIZIM = {
  stand: `<rect class="cz koyu" x="8" y="14" width="84" height="10" style="fill:#8fb0d0"/><rect class="cz dolu" x="12" y="24" width="9" height="62" style="fill:#b7cde2"/>
    <path class="cz kesik" d="M79 24V86M88 24V86"/><rect class="cz koyu" x="4" y="86" width="26" height="6"/><rect class="cz koyu" x="70" y="86" width="26" height="6"/>
    <rect class="cz dolu" x="21" y="64" width="58" height="5"/><path class="cz ince" d="M21 74L28 86"/><path class="kus" d="M79 24Q92 55 79 86M88 24Q101 55 88 86"/>`,
  zincir_sapan: `<ellipse class="cz dolu" cx="50" cy="20" rx="12" ry="16" style="fill:#ffd54f"/><ellipse class="cz" cx="50" cy="20" rx="6" ry="10" style="fill:#fffdf5"/>
    <ellipse class="cz koyu" cx="40" cy="44" rx="6" ry="10" style="fill:#ffd54f"/><ellipse class="cz koyu" cx="60" cy="44" rx="6" ry="10" style="fill:#ffd54f"/>
    <path class="cz ince" d="M36 56V96M44 56V96M56 56V96"/><rect class="cz dolu" x="68" y="54" width="8" height="14" style="fill:#ffd54f"/>
    <path class="cz" d="M66 70V80A6 6 0 0 0 78 80V70" style="stroke-width:5"/><path class="kus" d="M80 76l5 4l-4 3l5 4"/>`,
  ana_halka: `<ellipse class="cz dolu" cx="50" cy="50" rx="24" ry="38" style="fill:#ffd54f"/><ellipse class="cz" cx="50" cy="50" rx="14" ry="28" style="fill:#fffdf5"/>
    <path class="cz kesik" d="M86 12V88M82 12H90M82 88H90"/><path class="kus" d="M24 40l7 4l-6 4l7 4l-6 4"/><path class="kus" d="M68 22Q80 50 70 78" style="stroke-dasharray:3 2.5"/>`,
  zincir_kolu: `${[8, 30, 52, 74].map(y => `<rect class="cz dolu" x="43" y="${y}" width="14" height="18" rx="7"/>`).join('')}${[20, 64, 86].map(y => `<rect class="cz koyu" x="48" y="${y}" width="4" height="12" rx="2"/>`).join('')}
    <rect class="kus" x="45" y="38" width="10" height="26" rx="5" style="fill:#fff"/><path class="cz ince" d="M66 38V64M62 38H70M62 64H70"/><path class="kus" d="M30 44l6 2M30 56l6-2"/>`,
  uc_kancasi: kancaCiz(`<path class="kus" d="M55 68L60 74L56 78L61 83"/>`),
  emniyet_mandali: kancaCiz(`<path class="cz kesik" d="M49 46L72 49"/><path class="kus" d="M49 46Q60 42 64 28"/><circle class="cz dolu" cx="49" cy="46" r="3"/><path class="kus" d="M64 22l6 6M70 22l-6 6"/>`),
  kimlik_plakasi: `<circle class="cz" cx="50" cy="15" r="7"/><rect class="cz" x="24" y="22" width="52" height="66" rx="5" style="fill:#e3e6ea"/>
    <text class="olcu" x="50" y="40">G80</text><path class="cz ince" d="M32 52H68M32 62H68M32 72H68"/><path class="kus" d="M28 84L46 30M42 86L62 28M58 86L74 40" style="stroke-dasharray:3 2.5"/>`,
  halat_sapan: `<ellipse class="cz" cx="50" cy="18" rx="11" ry="14" style="stroke-width:5"/><rect class="cz koyu" x="43" y="30" width="14" height="14" rx="2"/>
    <path class="cz" d="M50 44V96" style="stroke-width:8"/><path class="cz ince" d="M47 50l6 5M47 60l6 5M47 80l6 5M47 90l6 5" style="stroke:#fff"/>
    <path class="kus" d="M54 66l13-6M54 70l15 1M46 68l-13-5M46 72l-14 3"/>`,
  pres_kovani: `<path class="cz" d="M40 6Q40 28 46 36M60 6Q60 28 54 36" style="stroke-width:5"/><rect class="cz dolu" x="36" y="34" width="28" height="38" rx="5" style="fill:#dfe3e8"/>
    <path class="cz" d="M50 72V96" style="stroke-width:8"/><path class="kus" d="M46 38L52 48L46 55L53 68"/>`,
  kusak_sapan: `<rect class="cz" x="34" y="6" width="32" height="88" rx="4" style="fill:#9a63c4"/><rect class="cz" x="40" y="58" width="20" height="20" style="fill:#4f7fd0"/>
    <path class="cz ince" d="M38 24H62M38 28H62" style="stroke:#e9dcf3"/><path class="kus" d="M34 36L47 41L35 46" style="stroke-width:3"/>`,
  kilit: `<path class="cz" d="M36 70C14 58 22 14 50 14C78 14 86 58 64 70" style="stroke-width:7"/><circle class="cz dolu" cx="36" cy="72" r="6"/><circle class="cz dolu" cx="64" cy="72" r="6"/>
    <rect class="cz" x="22" y="68" width="56" height="8" rx="3" style="fill:#e57373"/><rect class="cz koyu" x="16" y="65" width="7" height="14" rx="2"/><path class="kus" d="M70 26l6 4l-5 3l6 4"/>`,
  kaldirma_kancasi: `<circle class="cz" cx="46" cy="10" r="7" style="stroke-width:4"/><rect class="cz koyu" x="38" y="18" width="16" height="8" rx="2" style="fill:#ffb74d"/>
    <rect class="cz dolu" x="41" y="26" width="10" height="20" style="fill:#ffb74d"/><path class="cz dolu" d="M41 46V64A20 20 0 0 0 81 64V58H71V64A10 10 0 0 1 51 64V46Z" style="fill:#ffb74d"/>
    <path class="cz kesik" d="M76 58V40"/><path class="kus" d="M76 58L92 42" style="stroke-width:5"/><path class="cz ince" d="M51 50L74 52"/>`,
  traves: `<rect class="cz dolu" x="6" y="44" width="88" height="16" rx="2" style="fill:#ffd54f"/><path class="cz dolu" d="M42 44V30A8 8 0 0 1 58 30V44Z" style="fill:#ffd54f"/>
    <path class="cz dolu" d="M10 60V68A5 5 0 0 0 20 68V60ZM80 60V68A5 5 0 0 0 90 68V60Z" style="fill:#ffd54f"/><text class="olcu" x="50" y="56">ÇY 2 t</text>
    <ellipse class="kus" cx="50" cy="31" rx="3.5" ry="7" style="fill:#fff"/><path class="cz ince" d="M44 20H56"/>`,
  gozlu_civata: `<circle class="cz" cx="50" cy="24" r="14" style="stroke-width:6"/><rect class="cz koyu" x="38" y="40" width="24" height="6" rx="2"/>
    <rect class="cz dolu" x="45" y="46" width="10" height="34"/><path class="cz ince" d="M45 52l10 3M45 58l10 3M45 64l10 3M45 70l10 3"/><rect class="cz koyu" x="24" y="80" width="52" height="12"/>
    <path class="kus" d="M50 46Q64 62 58 80"/><path class="kus" d="M63 12l5-5"/>`,
  levha_kiskaci: `<path class="cz dolu" d="M24 30H76V84H62V60H38V84H24Z" style="fill:#ffd54f"/><circle class="cz" cx="50" cy="16" r="9" style="stroke-width:4"/>
    <circle class="cz koyu" cx="45" cy="50" r="6"/><path class="cz" d="M76 40L92 28" style="stroke-width:4"/><rect class="cz ince" x="44" y="58" width="4" height="36" style="fill:#e0e3e7"/>
    <path class="kus" d="M54 62l5 3l-5 3l5 3l-5 3l5 3"/>`,
  kapasite_tablosu: `<rect class="cz" x="10" y="20" width="80" height="60" rx="3" style="fill:#fff"/><rect class="cz koyu" x="10" y="20" width="80" height="12" style="fill:#2b2f34"/>
    <path class="cz ince" d="M16 42H84M16 52H84M16 62H84M16 72H84M62 32V78"/><path class="kus" d="M64 78L74 36M74 78L86 40" style="stroke-dasharray:3 2.5"/>`,
  renk_kodu: `<rect class="cz" x="22" y="10" width="56" height="80" rx="4" style="fill:#fff"/><rect x="30" y="22" width="16" height="12" style="fill:#2e9d5b"/>
    <rect x="30" y="38" width="16" height="12" style="fill:#f2c200"/><rect x="30" y="54" width="16" height="12" style="fill:#2f6fd0"/><rect x="30" y="70" width="16" height="12" style="fill:#e8770e"/>
    <path class="cz ince" d="M52 28H70M52 44H70M52 60H70M52 76H70"/><path class="kus" d="M26 86L74 14"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (mavi boyalı stand, sarı zincir donanımı, koyu zincir, galvaniz halat, mor / sarı kuşak, turuncu kanca, kırmızı kilit pimi) ----
function malzemeler(mat) {
  // Çelik tel halat: çapraz örgü çizgileri (tekrarlanan doku)
  const halatDoku = tuvalDoku(32, 64, (c, w, h) => {
    c.fillStyle = '#a9b0b7'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6f767d'; c.lineWidth = 5
    for (let y = -h; y < h * 2; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + 22); c.stroke() }
  })
  halatDoku.wrapS = halatDoku.wrapT = THREE.RepeatWrapping
  halatDoku.repeat.set(2, 30)
  return {
    stand: mat('#2f5d8a', 0.3, 0.5), standKoyu: mat('#26496b', 0.3, 0.55), sari: mat('#f2b200', 0.3, 0.42), zincir: mat('#3f454b', 0.8, 0.38),
    turuncu: mat('#e8770e', 0.25, 0.45), krom: mat('#dfe3e8', 1, 0.15), cinko: mat('#b9bfc6', 0.9, 0.3), kovan: mat('#c9ced3', 0.85, 0.3),
    halat: mat('#ffffff', 0.75, 0.4, { map: halatDoku }), mor: mat('#7b3fa6', 0, 0.8, { side: THREE.DoubleSide }), kusakSari: mat('#f2c200', 0, 0.8, { side: THREE.DoubleSide }),
    celik: mat('#5a6067', 0.7, 0.4), siyah: mat('#1c1e21', 0.1, 0.6), kirmiziPim: mat('#c62828', 0.2, 0.4), ahsap: mat('#c49a62', 0, 0.85), levha: mat('#e9ebee', 0.3, 0.5)
  }
}

const kt = (w, h, d) => new THREE.BoxGeometry(w, h, d)
// Ekseni x ya da z olan silindir
const silX = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateZ(Math.PI / 2)
const silZ = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateX(Math.PI / 2)
// Konumu / y dönüşü verilmiş grup (aynı yerdeki iki ayrı parça için: uç kancası ve mandalı)
function grup(x, y, z, ry, ...cocuk) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.add(...cocuk); return g }

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslak: turuncu kanca ve kırmızı kilit pimi zaten kırmızıya yakın, fark edilsin). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; hepsine siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }

  // Zincir kolu: A'dan B'ye dönüşümlü dik baklalar
  const baklaGeo = [0, 1].map(k => { const g = new THREE.TorusGeometry(0.0075, 0.0024, 5, 10).scale(1, 1.6, 1); if (k) g.rotateY(Math.PI / 2); return g })
  function zincirKol(a, b, adim = 0.017) {
    const A = V(...a), B = V(...b), L = A.distanceTo(B), d = B.clone().sub(A).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), out = []
    for (let k = 0; (k + 0.5) * adim < L; k++) { const n = new THREE.Mesh(baklaGeo[k % 2], M.zincir); n.position.copy(A).addScaledVector(d, (k + 0.5) * adim); n.quaternion.copy(q); out.push(n) }
    return out
  }
  // Kanca (yerel): göz tepesi 0'da, sap aşağı, çanak +x'e açık; mandal (kapalı, ucu kanca ucuna oturur) ayrı parça
  function kancaGovde(KR, t, m) {
    const re = KR * 0.5, yc = -2 * re - KR * 1.2
    return [mesh(new THREE.TorusGeometry(re, t * 0.8, 8, 18).rotateY(Math.PI / 2), m, [0, -re, 0]), cubuk([0, -2 * re + t, 0], [0, yc, 0], t * 1.1, m),
      mesh(new THREE.TorusGeometry(KR, t, 10, 24, rad(250)).rotateZ(Math.PI), m, [KR, yc, 0]), mesh(new THREE.SphereGeometry(t * 1.05, 12, 10), m, [KR * (1 + Math.cos(rad(70))), yc + KR * Math.sin(rad(70)), 0])]
  }
  const mandal = (KR, t, yc) => [cubuk([0.2 * KR, yc + 1.33 * KR, 0], [1.17 * KR, yc + 1.13 * KR, 0], t * 0.42, M.krom, true), mesh(silZ(t * 0.45, t * 0.45, t * 2.4, 10), M.krom, [0.2 * KR, yc + 1.33 * KR, 0])]

  // ---- Stand: iki kutu profil dikme, ayak kirişleri + çaprazlar, üst kiriş, alt raf, askı pimleri, kuşak askı çubuğu ----
  const st = []
  for (const sx of [-1, 1]) {
    const x = sx * DX
    st.push(mesh(yb(0.05, UY - 0.03, 0.05, 0.006), M.stand, [x, (UY - 0.03) / 2 + 0.03, 0]), mesh(yb(0.06, 0.03, 0.44, 0.006), M.standKoyu, [x, 0.015, 0]))
    for (const z of [-0.2, 0.2]) st.push(mesh(kt(0.08, 0.006, 0.05), M.celik, [x, 0.003, z]))
    for (const sz of [-1, 1]) st.push(cubuk([x, 0.03, sz * 0.17], [x, 0.26, sz * 0.026], 0.012, M.stand, true))
  }
  st.push(mesh(yb(2 * DX + 0.05, 0.06, 0.05, 0.006), M.stand, [0, UY - 0.03, 0]))
  for (const z of [-0.1, 0.1]) st.push(mesh(yb(2 * DX - 0.05, 0.03, 0.03, 0.004), M.standKoyu, [0, S - 0.027, z]))
  st.push(mesh(kt(2 * DX - 0.05, 0.012, 0.24), M.celik, [0, S - 0.006, 0]))
  for (const x of [ZX, HX, KX]) st.push(mesh(silZ(0.008, 0.008, 0.08, 14), M.krom, [x, PY, 0.065]), mesh(silZ(0.012, 0.012, 0.006, 16), M.krom, [x, PY, 0.105]))
  st.push(mesh(silX(0.006, 0.006, 0.2, 12), M.krom, [0.15, RY, RZ]))
  for (const x of [0.055, 0.245]) st.push(mesh(kt(0.01, 0.016, 0.054), M.celik, [x, RY, 0.05]))
  ekle('stand', ...st)

  // ---- 4 kollu zincir sapan: ana halka, iki ara halka, kısaltıcı kancalar, zincir kolları, uç kancaları + emniyet mandalları, kimlik plakası ----
  ekle('ana_halka', mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 28).scale(1, 1.6, 1), M.sari, [ZX, AH, PZ]))
  const zs = []
  for (const sx of [-1, 1]) zs.push(mesh(new THREE.TorusGeometry(0.016, 0.005, 8, 20).scale(1, 1.6, 1).rotateY(Math.PI / 2), M.sari, [ZX + sx * 0.012, AH - 0.023 * 1.6 - 0.011 * 1.6 + 0.004, PZ]))
  for (const [dx, dz] of KOL_UST) { // kısaltıcı kanca: kol başında dışa bakan gövde + yukarı açık U
    const x = ZX + dx + Math.sign(dx) * 0.016
    zs.push(mesh(yb(0.012, 0.03, 0.01, 0.003), M.sari, [x, LT - 0.022, PZ + dz]), mesh(new THREE.TorusGeometry(0.008, 0.0035, 6, 14, Math.PI).rotateZ(Math.PI), M.sari, [x, LT - 0.044, PZ + dz]))
  }
  ekle('zincir_sapan', ...zs)
  ekle('zincir_kolu', ...KOL_UST.flatMap(([dx, dz], k) => zincirKol([ZX + dx, LT, PZ + dz], [ZX + KOL_ALT[k][0], KB, PZ + KOL_ALT[k][1]])))
  const YC1 = YB1 - (KB - 0.004) // yerel çanak merkezi
  KOL_ALT.forEach(([dx, dz]) => {
    const ry = dx < 0 ? Math.PI : 0, p = [ZX + dx, KB - 0.004, PZ + dz]
    ekle('uc_kancasi', grup(...p, ry, ...kancaGovde(KR1, KT1, M.sari)))
    ekle('emniyet_mandali', grup(...p, ry, ...mandal(KR1, KT1, YC1)))
  })
  const etiketDoku = tuvalDoku(128, 168, (c, w, h) => {
    c.fillStyle = '#d5d9de'; c.fillRect(0, 0, w, h); c.strokeStyle = '#5a6067'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 30px Segoe UI, Arial'; c.fillText('G80', w / 2, 42)
    c.font = '700 22px Segoe UI, Arial'; c.fillText('4 KOL · 10', w / 2, 76); c.fillText('ÇY 2,1 t', w / 2, 108); c.fillText('0–45°', w / 2, 138)
  })
  ekle('kimlik_plakasi', mesh(new THREE.TorusGeometry(0.006, 0.0016, 6, 14).rotateY(Math.PI / 2), M.krom, [ZX + 0.034, 1.095, PZ + 0.012]),
    mesh(yb(0.032, 0.042, 0.002, 0.0008), M.cinko, [ZX + 0.034, 1.067, PZ + 0.02]), mesh(new THREE.PlaneGeometry(0.03, 0.04), new THREE.MeshStandardMaterial({ map: etiketDoku, roughness: 0.5, metalness: 0.3 }), [ZX + 0.034, 1.067, PZ + 0.0212]))

  // ---- Çelik tel halat sapan: üst ve alt göz, iki pres kovanı, halat ----
  const HG = PY - 0.008 - 0.0155 * 1.7 // üst göz merkezi
  const goz = y => mesh(new THREE.TorusGeometry(0.022, 0.0065, 8, 26).scale(1, 1.7, 1), M.halat, [HX, y, PZ])
  ekle('halat_sapan', goz(HG), cubuk([HX, 1.05, PZ], [HX, 0.66, PZ], 0.0065, M.halat), goz(0.585))
  ekle('pres_kovani', mesh(new THREE.CylinderGeometry(0.0115, 0.013, 0.045, 18), M.kovan, [HX, 1.07, PZ]), mesh(new THREE.CylinderGeometry(0.013, 0.0115, 0.045, 18), M.kovan, [HX, 0.638, PZ]))

  // ---- Polyester kuşak sapanlar (sonsuz, renk kodlu): mor 1 t önde, sarı 3 t yanında; askı çubuğuna sarılı, dikiş etiketli ----
  function kusak(x, gen, alt, m, yazi) {
    const rr = 0.0078, kal = 0.0035, ust = new THREE.CylinderGeometry(rr, rr, gen, 16, 1, true, 0, Math.PI).rotateZ(Math.PI / 2)
    const p = [mesh(ust, m, [x, RY, RZ]), mesh(ust.clone().rotateX(Math.PI), m, [x, alt, RZ])]
    for (const sz of [-1, 1]) p.push(mesh(kt(gen, RY - alt, kal), m, [x, (RY + alt) / 2, RZ + sz * rr]))
    const d = tuvalDoku(120, 160, (c, w, h) => {
      c.fillStyle = '#2f6fd0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffffff'; c.setLineDash([6, 5]); c.lineWidth = 3; c.strokeRect(6, 6, w - 12, h - 12)
      c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '700 18px Segoe UI, Arial'; c.fillText('POLYESTER', w / 2, 40); c.font = '800 26px Segoe UI, Arial'; c.fillText('ÇY', w / 2, 82); c.fillText(yazi, w / 2, 116)
    })
    p.push(mesh(new THREE.PlaneGeometry(gen * 0.72, 0.05), new THREE.MeshStandardMaterial({ map: d, roughness: 0.7 }), [x, alt + 0.11, RZ + rr + kal / 2 + 0.0005]))
    return p
  }
  ekle('kusak_sapan', ...kusak(0.11, 0.045, 0.58, M.mor, '1000 kg'), ...kusak(0.19, 0.05, 0.65, M.kusakSari, '3000 kg'))

  // ---- Döner kaldırma kancası: pime asılı göz, döner yuva, sap, çanak, uç, emniyet mandalı (turuncu kanca, krom mandal) ----
  ekle('kaldirma_kancasi', mesh(new THREE.TorusGeometry(0.022, 0.007, 10, 24), M.turuncu, [KX, PY - 0.023, PZ]), cubuk([KX, PY - 0.048, PZ], [KX, 1.085, PZ], 0.009, M.turuncu),
    mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.022, 20), M.turuncu, [KX, 1.08, PZ]), cubuk([KX, 1.069, PZ], [KX, YB2, PZ], KT2, M.turuncu),
    mesh(new THREE.TorusGeometry(KR2, KT2, 10, 26, rad(250)).rotateZ(Math.PI), M.turuncu, [KX + KR2, YB2, PZ]),
    mesh(new THREE.SphereGeometry(KT2 * 1.05, 12, 10), M.turuncu, [KX + KR2 * (1 + Math.cos(rad(70))), YB2 + KR2 * Math.sin(rad(70)), PZ]),
    grup(KX, 0, PZ, 0, ...mandal(KR2, KT2, YB2)))

  // ---- Alt rafta: omega kilit (kırmızı pimli), göz cıvatası (mapa, deneme takozunda), levha kıskacı ----
  ekle('kilit', mesh(new THREE.TorusGeometry(0.035, 0.008, 10, 30, rad(240)).rotateZ(rad(-30)), M.cinko, [KLX, KLY, KLZ]),
    ...[-1, 1].map(sx => mesh(new THREE.SphereGeometry(0.011, 12, 10), M.cinko, [KLX + sx * 0.0303, KLY - 0.0175, KLZ])),
    mesh(silX(0.007, 0.007, 0.085, 14), M.kirmiziPim, [KLX, KLY - 0.0175, KLZ]), mesh(silX(0.011, 0.011, 0.008, 16), M.kirmiziPim, [KLX - 0.046, KLY - 0.0175, KLZ]),
    mesh(new THREE.TorusGeometry(0.006, 0.002, 6, 12).rotateY(Math.PI / 2), M.kirmiziPim, [KLX - 0.053, KLY - 0.0175, KLZ]))
  ekle('gozlu_civata', mesh(yb(0.06, 0.03, 0.06, 0.004), M.celik, [GX, S + 0.015, GZ]), mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.006, 20), M.cinko, [GX, S + 0.033, GZ]),
    mesh(new THREE.CylinderGeometry(0.008, 0.009, 0.008, 12), M.cinko, [GX, S + 0.039, GZ]), mesh(new THREE.TorusGeometry(0.022, 0.0065, 10, 26), M.cinko, [GX, S + 0.043 + 0.022, GZ]))
  const lk = []
  for (const sz of [-1, 1]) {
    const z = LZ + sz * 0.018
    lk.push(mesh(yb(0.1, 0.07, 0.008, 0.003), M.sari, [LX, LY + 0.085, z]), mesh(yb(0.03, 0.06, 0.008, 0.003), M.sari, [LX - 0.035, LY + 0.03, z]), mesh(yb(0.03, 0.06, 0.008, 0.003), M.sari, [LX + 0.035, LY + 0.03, z]))
  }
  lk.push(mesh(silZ(0.012, 0.012, 0.03, 16), M.celik, [LX - 0.012, LY + 0.065, LZ]), mesh(kt(0.008, 0.045, 0.026), M.celik, [LX + 0.016, LY + 0.04, LZ]),
    mesh(yb(0.016, 0.024, 0.03, 0.004), M.sari, [LX, LY + 0.13, LZ]), mesh(new THREE.TorusGeometry(0.02, 0.006, 10, 24), M.sari, [LX, LY + 0.164, LZ]),
    cubuk([LX + 0.04, LY + 0.1, LZ + 0.024], [LX + 0.085, LY + 0.135, LZ + 0.024], 0.0045, M.celik), mesh(new THREE.SphereGeometry(0.009, 12, 10), M.siyah, [LX + 0.087, LY + 0.137, LZ + 0.024]))
  ekle('levha_kiskaci', ...lk)

  // ---- Kaldırma kirişi (travers) zeminde iki ahşap takoz üstünde: sarı kutu kiriş, orta kaldırma kulağı, uç kulakları, ÇY yazısı ----
  ekle(null, ...[-0.25, 0.25].map(x => mesh(kt(0.05, 0.05, 0.1), M.ahsap, [x, 0.025, TZ])))
  const trDoku = tuvalDoku(600, 90, (c, w, h) => {
    c.fillStyle = '#f2b200'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.textBaseline = 'middle'
    c.font = '800 56px Segoe UI, Arial'; c.fillText('ÇY 2 t · TR-2', w / 2, h / 2 + 3)
  })
  const trMat = new THREE.MeshStandardMaterial({ map: trDoku, roughness: 0.45 })
  ekle('traves', mesh(yb(0.72, 0.06, 0.04, 0.005), M.sari, [0, TY, TZ]), mesh(yb(0.05, 0.05, 0.012, 0.004), M.sari, [0, TY + 0.05, TZ]),
    mesh(new THREE.TorusGeometry(0.011, 0.0035, 8, 18), M.celik, [0, TY + 0.055, TZ + 0.0065]), mesh(new THREE.TorusGeometry(0.011, 0.0035, 8, 18), M.celik, [0, TY + 0.055, TZ - 0.0065]),
    ...[-0.33, 0.33].flatMap(x => [mesh(yb(0.04, 0.04, 0.012, 0.004), M.sari, [x, TY - 0.045, TZ]), mesh(new THREE.TorusGeometry(0.008, 0.003, 8, 16), M.celik, [x, TY - 0.05, TZ + 0.0065])]),
    mesh(new THREE.PlaneGeometry(0.3, 0.045), trMat, [0, TY, TZ + 0.0202]), mesh(new THREE.PlaneGeometry(0.3, 0.045), trMat, [0, TY, TZ - 0.0202], [0, Math.PI, 0]))

  // ---- Kapasite tablosu levhası: üst kiriş üstünde iki lama ayak, beyaz levha (tuval) ----
  const tabloDoku = tuvalDoku(900, 400, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10)
    c.fillStyle = '#1f2328'; c.fillRect(5, 5, w - 10, 62); c.fillStyle = '#ffc107'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 34px Segoe UI, Arial'
    c.fillText('ÇALIŞMA YÜKÜ (ÇY) TABLOSU', w / 2, 38)
    const satir = [['Zincir sapan 4 kol, 10 mm (0–45°)', '2,1 t'], ['Çelik tel halat sapan Ø12', '1,6 t'], ['Kuşak sapan mor / sarı', '1 t / 3 t'], ['Döner kaldırma kancası', '2 t'],
      ['Omega kilit 19 mm', '3,25 t'], ['Kaldırma kirişi TR-2', '2 t'], ['Göz cıvatası M20 (dik)', '1 t'], ['Levha kıskacı', '1 t']]
    c.textBaseline = 'middle'; c.font = '600 27px Segoe UI, Arial'
    satir.forEach(([a, b], i) => {
      const y = 96 + i * 38
      c.fillStyle = '#1f2328'; c.textAlign = 'left'; c.fillText(a, 34, y); c.textAlign = 'right'; c.font = '800 27px Segoe UI, Arial'; c.fillText(b, w - 34, y); c.font = '600 27px Segoe UI, Arial'
      c.fillStyle = '#c9ced3'; c.fillRect(30, y + 18, w - 60, 2)
    })
    c.fillStyle = '#c9ced3'; c.fillRect(w - 200, 72, 2, h - 82)
  })
  ekle('kapasite_tablosu', ...[-0.16, 0.16].map(x => mesh(kt(0.03, 0.04, 0.006), M.celik, [x, UY + 0.02, 0])), mesh(yb(0.45, 0.19, 0.008, 0.003), M.levha, [0, UY + 0.13, 0]),
    mesh(new THREE.PlaneGeometry(0.44, 0.18), new THREE.MeshStandardMaterial({ map: tabloDoku, roughness: 0.5 }), [0, UY + 0.13, 0.0042]))

  // ---- Muayene renk kodu levhası: sol dikmenin önünde; dönem renkleri, geçerli dönem çerçeveli ----
  const rkDoku = tuvalDoku(200, 280, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '800 22px Segoe UI, Arial'; c.fillText('MUAYENE', w / 2, 34); c.fillText('RENK KODU', w / 2, 60)
    ;[['#2e9d5b', 'Oca–Mar'], ['#f2c200', 'Nis–Haz'], ['#2f6fd0', 'Tem–Eyl'], ['#e8770e', 'Eki–Ara']].forEach(([r, a], i) => {
      const y = 80 + i * 46
      c.fillStyle = r; c.fillRect(22, y, 50, 36); c.fillStyle = '#1f2328'; c.textAlign = 'left'; c.font = '700 22px Segoe UI, Arial'; c.fillText(a, 84, y + 26)
      if (!i) { c.strokeStyle = '#1f2328'; c.lineWidth = 4; c.strokeRect(16, y - 5, w - 32, 46) }
    })
  })
  ekle('renk_kodu', mesh(yb(0.1, 0.14, 0.004, 0.002), M.levha, [-DX, 0.8, 0.027]), mesh(new THREE.PlaneGeometry(0.094, 0.132), new THREE.MeshStandardMaterial({ map: rkDoku, roughness: 0.5 }), [-DX, 0.8, 0.0292]))

  // ---- Periyodik kontrol etiketi: sağ dikmenin önünde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.035, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [DX, 0.8, 0.0255]))
}

export default {
  ADLAR: MODEL_PARCALARI['kaldirma-aksesuari'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2, platform: { r: [0.72, 0.74], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' },
  arkada: yuzArkasi
}
