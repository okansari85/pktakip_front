// İnsan taşımalı yük asansörü (makine daireli, halatlı, geniş kabin; kuyu kesit görünümü) 3B bulgu görünümü (sahne: sahne.js).
// Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\yuk-asansoru-insan-tasimali-bulgu-3b.html.
// Model: kuyu x [-1.23, 1.23], z [-1.18, 1.18] (önde kat kapısı ve kat döşemesi +z), kabin zemin katta, makine dairesi kuyunun üstünde; ölçüler metre, şematik.
// Parça anahtarları insan-asansoru.js ile aynı adlarda (regulator dahil); alarm butonu ayrı parça değil, taslaktaki gibi kabin içi kumanda panelinde.
// Taslaktan farkı: taslakta bulgusu olmayan on yedi parçanın işaret noktası yeni. Taslağın kadrajı (dönüş eksenini saran silindire göre) ve ışıkları sahne.js'te
// ortak olduğundan burada yok: kadraj sınır küresine göre (model ve platform her açıda sığar).
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): kabin üstü korkuluk tam, kuyu dibi stop butonu ve üç tampon yerinde, aşırı yük göstergesi sönük.
// Kapılar taslaktaki gibi yarı açık (kabin katta, kesitte içerisi görünsün).
// Taslaktaki tür ayarları korunur: ilk açı önden-soldan −55° (kesitte açık kabin içi görünsün), arka kuralı noktanın yüzüne göre, seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, tuvalDoku, yb, yonArkasi } from './yardimci'

// İnsan taşımalı yük asansörü ölçüleri (m, şematik): kuyu dibi zemini, zemin kat (kabin tabanı) seviyesi, kuyu tavanı (makine dairesi döşemesi)
const DIP = 0.03, KAT = 0.5, TAVAN = 3.6, MD = TAVAN + 0.08
// Geniş kabin: x [-0.9, 0.7], z [-0.85, 0.85]; kapı açıklığı x [-0.7, 0.5]
const KX = -0.1, KZ = 0, KG = 1.6, KD = 1.7, KY = 2.1
const KU = KAT + KY, KK = KU + 0.04, KK1 = KK + 0.7 // kabin tavanı; kabin üstü korkuluk alt / üst
const AX = 1.02, AZ = 0, AA = 2.4, AU = 3.3 // karşı ağırlık
const MX = 0.45, MY = MD + 0.42, KSR = 0.3 // tahrik kasnağı ekseni (z) ve yarıçapı
const RX = -0.95, RZ = -0.85, RY = MD + 0.2 // hız regülatörü
const XEKSEN = [0, 0, Math.PI / 2], ZEKSEN = [Math.PI / 2, 0, 0]
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
// Kuyu: sağ ön duvarın dış yüzü; ray: sol kabin rayının duvara bakan tabanı; kabin: arka duvarın iç yüzü; kabin kapısı: arka kanadın kabin içine bakan yüzü;
// kat kapısı: öndeki kanat; panel, acil aydınlatma: kabinin sağ iç duvarında; korkuluk: sol ön dikme; karşı ağırlık: ön çerçeve (rayın yanı);
// makine: tahrik kasnağının ön yüzü; halat: kasnaktan karşı ağırlığa inen halatlar (makine dairesinde); regülatör: sol yan sacı; tampon: sol kabin tamponunun yayı;
// kuyu dibi: stop butonu kutusunun önü; levha ve etiket: yüzleri.
const NOKTA = {
  fotosel: [0.51, 1.45, 0.885], asiri_yuk: [0.664, KAT + 1.33, -0.3], fren: [0.66, MD + 0.42, -0.5], parasut_fren: [-1.05, KAT - 0.22, 0],
  kapi_kilidi: [0.35, KAT + 2.06, 1.06], revizyon_kumandasi: [0.2, KAT + KY + 0.17, 0.55],
  kuyu: [0.9, 2.2, 1.18], ray: [-1.106, 1.5, 0.03], kabin: [-0.5, KAT + 1.6, -0.83], kabin_kapisi: [-0.45, KAT + 1.0, 0.87], kat_kapisi: [-0.55, KAT + 1.0, 1.1],
  kabin_paneli: [0.668, KAT + 0.98, -0.3], acil_aydinlatma: [0.653, KAT + 1.95, -0.65], kabin_ustu_korkuluk: [-0.85, KK + 0.46, 0.713],
  karsi_agirlik: [1.08, AA + 0.45, 0.38], makine: [MX + 0.15, MY, 0.1], halat: [0.819, 3.9, 0.081], kumanda_panosu: [-0.9, MD + 0.32, 0.96],
  regulator: [RX - 0.0525, MD + 0.14, RZ], tampon: [-0.612, DIP + 0.124, KZ], kuyu_dibi: [-1.145, 0.72, 0.31],
  kapasite_levhasi: [0.3, KAT + 1.55, -0.822], pk_etiketi: [-0.99, KAT + 1.2, 1.181]
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada. İlk dördü taslaktan.
// Kesit solda (kabinin sol duvarı yok, kuyu duvarları yarı saydam): kabin içindeki ve sol yandaki parçalar soldan görünür.
const YON = {
  asiri_yuk: [-1, 0, 0], fren: [1, 0, 0], parasut_fren: [-1, 0, 0], revizyon_kumandasi: [0, 1, 0],
  ray: [-1, 0, 1], kabin_kapisi: [-1, 0, 0], kabin_paneli: [-1, 0, 0], acil_aydinlatma: [-1, 0, 0], kabin_ustu_korkuluk: [-1, 0, 1],
  karsi_agirlik: [0.5, 0, 1], regulator: [-1, 0, -1], tampon: [-1, 0, 0], kuyu_dibi: [-1, 0, 1]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan (P.K. etiketi taslaktaki dikdörtgen etiket). ----
const tarama = x => Array.from({ length: 6 }, (_, i) => `<path class="cz ince" d="M${x} ${22 + i * 14}l12-10"/>`).join('')
const CIZIM = {
  kuyu: `<path class="cz" d="M4 94H96"/><rect class="cz koyu" x="8" y="6" width="12" height="88"/><rect class="cz koyu" x="80" y="6" width="12" height="88"/>${tarama(8)}${tarama(80)}
    <path class="cz kesik" d="M20 50H80"/><path class="kus" d="M84 20L88 32L82 42L89 54L84 64"/>${damla(30, 88)}`,
  kabin: `<path class="cz dolu" d="M14 22H62V90H14Z"/><path class="cz koyu" d="M62 22L86 10V78L62 90Z"/><path class="cz dolu" d="M14 22L38 10H86L62 22Z"/>
    <path class="cz" d="M14 74H62L86 62M14 54H62L86 42" stroke="#2b2d30" stroke-width="4"/><path class="cz ince" d="M24 28H52"/>
    <path class="kus" d="M26 50L34 58L40 50L48 58"/>`,
  kabin_kapisi: `<rect class="cz dolu" x="8" y="14" width="84" height="78"/><rect class="cz koyu" x="6" y="8" width="88" height="8"/>
    <rect class="cz dolu" x="12" y="18" width="30" height="72"/><rect class="cz dolu" x="26" y="18" width="30" height="72"/><rect class="cz koyu" x="8" y="90" width="84" height="5"/>
    <path class="kus" d="M56 22V86" stroke-dasharray="3 2"/><path class="kus" d="M62 54H86M80 48l6 6l-6 6"/>`,
  fotosel: `<rect class="cz dolu" x="16" y="8" width="14" height="86" rx="2"/><rect class="cz dolu" x="70" y="8" width="14" height="86" rx="2"/>
    ${[18, 30, 42, 54, 66, 78].map(y => `<circle class="cz" cx="23" cy="${y}" r="2" fill="#2b2f34"/><circle class="cz" cx="77" cy="${y}" r="2" fill="#2b2f34"/>`).join('')}
    <path class="kus" d="M30 18H70M30 30H70M30 42H70M30 54H70M30 66H70M30 78H70" stroke-dasharray="3 3"/><path class="kus" d="M40 36l20 24M60 36l-20 24"/>`,
  kat_kapisi: `<rect class="cz" x="6" y="8" width="88" height="88" fill="#ece8df"/><rect class="cz koyu" x="16" y="16" width="68" height="80"/>
    <rect class="cz dolu" x="18" y="20" width="26" height="76"/><rect class="cz dolu" x="32" y="20" width="26" height="76"/><rect class="cz dolu" x="88" y="46" width="4" height="12" rx="1"/>
    <path class="kus" d="M62 24V92" stroke-dasharray="3 2"/>`,
  kapi_kilidi: `<rect class="cz dolu" x="12" y="44" width="48" height="28" rx="3"/><circle class="cz koyu" cx="24" cy="58" r="4"/><circle class="cz koyu" cx="48" cy="58" r="4"/>
    <path class="cz" d="M60 52H78V40H86V64H78V58H60"/><path class="cz koyu" d="M68 72V86H84V78"/>
    <path class="kus" d="M66 74V90H82" stroke-dasharray="3 2"/><path class="kus" d="M74 28l6 8M80 28l-6 8"/>`,
  kabin_paneli: `<rect class="cz dolu" x="32" y="6" width="36" height="88" rx="3"/><rect class="cz" x="38" y="12" width="24" height="10" rx="1" fill="#2b2f34"/>
    ${[30, 42, 54, 66].flatMap(y => [44, 56].map(x => `<circle class="cz" cx="${x}" cy="${y}" r="4" fill="#fff"/>`)).join('')}<circle class="cz" cx="43" cy="82" r="5.5" fill="#ffc107"/>
    <rect class="cz" x="52" y="77" width="10" height="10" rx="1" fill="#2b2f34"/><circle class="kus" cx="57" cy="82" r="8" stroke-dasharray="3 2"/>`,
  asiri_yuk: `<rect class="cz" x="10" y="14" width="80" height="26" rx="3" fill="#2b2f34"/>
    <text x="50" y="31" text-anchor="middle" font-size="11" font-weight="800" fill="#6b2a2a" font-family="Segoe UI, Arial">AŞIRI YÜK</text>
    <path class="cz dolu" d="M36 88L40 58H60L64 88Z"/><circle class="cz" cx="50" cy="54" r="5"/><text x="50" y="80" text-anchor="middle" font-size="9" font-weight="800" fill="#2b2f34" font-family="Segoe UI, Arial">kg</text>
    <path class="kus" d="M14 44L86 10"/><path class="kus" d="M70 60l12 12M82 60l-12 12"/>`,
  kabin_ustu_korkuluk: `<path class="cz dolu" d="M8 70L56 84L92 66L44 54Z"/><path class="cz" d="M44 54V30M68 60V36M92 66V42M8 70V46M26 62V38"/>
    <path class="cz" d="M8 46L44 30L92 42M8 58L44 42L92 54"/><path class="kus" d="M68 36L80 39M68 48L80 51" stroke-dasharray="3 2"/><path class="kus" d="M74 30l8 8M82 30l-8 8"/>`,
  revizyon_kumandasi: `<rect class="cz" x="14" y="34" width="72" height="44" rx="5" fill="#ffc107"/><rect class="cz koyu" x="14" y="28" width="72" height="8"/>
    <path class="cz" d="M28 28V20Q28 14 36 14Q44 14 44 20V28" fill="#b71c1c"/><rect class="cz koyu" x="56" y="18" width="10" height="10"/><circle class="cz" cx="76" cy="22" r="4" fill="#2e9d5b"/>
    <circle class="kus" cx="36" cy="20" r="14" stroke-dasharray="3 2.5"/><path class="kus" d="M28 50l16 16M44 50l-16 16"/>`,
  makine: `<rect class="cz koyu" x="8" y="80" width="84" height="8"/><rect class="cz dolu" x="10" y="36" width="40" height="44" rx="5"/><path class="cz ince" d="M18 44V72M26 44V72M34 44V72M42 44V72"/>
    <rect class="cz koyu" x="24" y="28" width="12" height="8"/><path class="cz" d="M50 52H56"/><circle class="cz dolu" cx="72" cy="52" r="18"/><circle class="cz ince" cx="72" cy="52" r="13"/><circle class="cz koyu" cx="72" cy="52" r="5"/>
    <path class="kus" d="M14 76Q30 84 46 76" stroke-dasharray="3 2"/>${damla(26, 94)}${damla(36, 96)}`,
  fren: `<circle class="cz dolu" cx="50" cy="58" r="20"/><circle class="cz koyu" cx="50" cy="58" r="5"/>
    <rect class="cz koyu" x="16" y="30" width="8" height="58" rx="2"/><rect class="cz koyu" x="76" y="30" width="8" height="58" rx="2"/>
    <path class="cz dolu" d="M24 46Q29 58 24 70H28Q33 58 28 46Z"/><path class="cz dolu" d="M76 46Q71 58 76 70H72Q67 58 72 46Z"/>
    <path class="cz" d="M20 24H80"/><path class="cz ince" d="M58 18L61 30L64 18L67 30L70 18"/><rect class="cz koyu" x="38" y="12" width="14" height="14" rx="2"/>
    <path class="kus" d="M31 46Q36 58 31 70" stroke-dasharray="3 2"/><path class="kus" d="M69 46Q64 58 69 70" stroke-dasharray="3 2"/>`,
  kumanda_panosu: `<rect class="cz dolu" x="20" y="10" width="50" height="80" rx="3"/><path class="cz ince" d="M45 14V86"/>
    <rect class="cz koyu" x="38" y="44" width="4" height="12" rx="1"/><path class="cz ince" d="M26 20H38M26 24H38M26 28H38"/>
    <circle class="cz" cx="58" cy="20" r="3" fill="#2e9d5b"/><circle class="cz" cx="58" cy="30" r="3" fill="#f2b200"/>
    <path class="kus" d="M70 12L86 20V82L70 88" stroke-dasharray="3 2"/>`,
  regulator: `<path class="cz" d="M32 36V96M68 36V96"/><rect class="cz koyu" x="26" y="58" width="48" height="8"/>
    <circle class="cz dolu" cx="50" cy="36" r="18"/><circle class="cz koyu" cx="50" cy="36" r="5"/><path class="cz ince" d="M50 20V52M34 36H66"/>
    <circle class="kus" cx="80" cy="16" r="8" stroke-dasharray="3 2.5"/><path class="kus" d="M76 12l8 8M84 12l-8 8"/>`,
  halat: `<rect class="cz dolu" x="38" y="4" width="24" height="92" rx="4"/>${Array.from({ length: 11 }, (_, i) => `<path class="cz ince" d="M38 ${12 + i * 8}L62 ${4 + i * 8}"/>`).join('')}
    <path class="kus" d="M62 40l12-6M62 45l14 1M62 50l10 8M38 62l-12-5M38 67l-10 8"/><circle class="kus" cx="50" cy="54" r="22" stroke-dasharray="3 2.5"/>`,
  ray: `<path class="cz ince" d="M10 4V96"/><rect class="cz koyu" x="40" y="4" width="8" height="92"/><rect class="cz dolu" x="48" y="4" width="20" height="92"/>
    <rect class="cz dolu" x="12" y="24" width="28" height="8"/><rect class="cz koyu" x="34" y="20" width="10" height="16"/>
    <rect class="kus" x="12" y="66" width="28" height="8" stroke-dasharray="3 2"/><path class="kus" d="M20 52l8 8M28 52l-8 8"/>`,
  karsi_agirlik: `<path class="cz" d="M44 4V14M50 4V14M56 4V14"/><rect class="cz koyu" x="28" y="14" width="6" height="80"/><rect class="cz koyu" x="66" y="14" width="6" height="80"/>
    <rect class="cz koyu" x="28" y="14" width="44" height="8"/><rect class="cz koyu" x="28" y="86" width="44" height="8"/>
    ${[24, 34, 44, 54, 64, 74].map(y => `<rect class="cz dolu" x="35" y="${y}" width="30" height="9"/>`).join('')}<rect class="kus" x="42" y="44" width="30" height="9" stroke-dasharray="3 2"/>`,
  parasut_fren: `<rect class="cz dolu" x="45" y="4" width="10" height="92"/><rect class="cz" x="20" y="32" width="60" height="38" rx="3" fill="#ffc107"/>
    <path class="cz koyu" d="M34 36H44V66H38Z"/><path class="cz koyu" d="M66 36H56V66H62Z"/><path class="cz" d="M20 51H6M6 44V58"/>
    <path class="kus" d="M40 40L42 62M60 40L58 62" stroke-dasharray="3 2"/><path class="kus" d="M50 74V90M44 84l6 6l6-6"/>`,
  tampon: `<rect class="cz koyu" x="24" y="86" width="52" height="8"/><rect class="cz dolu" x="45" y="34" width="10" height="52"/>
    <path class="cz" d="M34 82L66 76L34 70L66 64L34 58L66 52L34 46L66 40L34 34"/><rect class="cz koyu" x="32" y="24" width="36" height="10" rx="3"/>
    <circle class="kus dolu" cx="40" cy="64" r="2.6"/><circle class="kus dolu" cx="60" cy="50" r="2.2"/><circle class="kus dolu" cx="56" cy="72" r="2"/><path class="kus" d="M28 44Q50 36 72 44V78Q50 86 28 78Z" stroke-dasharray="3 2.5"/>`,
  kuyu_dibi: `<path class="cz" d="M6 90H94"/><path class="cz" d="M20 26V90M38 26V90"/>${[38, 50, 62, 74].map(y => `<path class="cz" d="M20 ${y}H38"/>`).join('')}
    <rect class="cz" x="56" y="34" width="28" height="32" rx="3" fill="#ffc107"/><circle class="cz" cx="70" cy="50" r="7" fill="#b71c1c"/><circle class="kus" cx="70" cy="50" r="12" stroke-dasharray="3 2.5"/><path class="kus" d="M62 74l16 12M78 74l-16 12"/>`,
  kapasite_levhasi: `<rect class="cz" x="10" y="20" width="80" height="60" rx="3" fill="#f3f1ea"/>
    <text x="50" y="34" text-anchor="middle" font-size="8.5" font-weight="700" fill="#2b2f34" font-family="Segoe UI, Arial">KAPASİTE</text><text x="50" y="56" text-anchor="middle" font-size="17" font-weight="900" fill="#2b2f34" font-family="Segoe UI, Arial">2000 kg</text>
    <text x="50" y="72" text-anchor="middle" font-size="10" font-weight="800" fill="#2b2f34" font-family="Segoe UI, Arial">26 KİŞİ</text><path class="kus" d="M16 60Q32 50 48 62T86 56" stroke-dasharray="3 2"/>`,
  acil_aydinlatma: `<path class="cz" d="M8 22H92"/><path class="cz ince" d="M14 22l-6-8M30 22l-6-8M46 22l-6-8M62 22l-6-8M78 22l-6-8M94 22l-6-8"/>
    <rect class="kus" x="22" y="26" width="56" height="20" rx="4" stroke-dasharray="4 3"/><path class="cz kesik" d="M34 52L28 66M50 52V68M66 52L72 66"/>
    <path class="kus" d="M40 72l18 18M58 72l-18 18"/>`,
  pk_etiketi: `<rect class="cz" x="26" y="14" width="48" height="72" rx="3" fill="#fff"/><path d="M26 34V17Q26 14 29 14H71Q74 14 74 17V34Z" fill="#1e8e5a"/>
    <text x="50" y="28" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" font-family="Segoe UI, Arial">P.K.</text>
    <text x="50" y="56" text-anchor="middle" font-size="11" font-weight="800" fill="#1e8e5a" font-family="Segoe UI, Arial">YEŞİL</text><text x="50" y="74" text-anchor="middle" font-size="10" font-weight="700" fill="#1e8e5a" font-family="Segoe UI, Arial">2027</text>
    <path class="kus" d="M20 88L80 12"/>`
}

// ---- Malzemeler (yarı saydam beton kuyu, paslanmaz kabin ve kapılar, çelik ray ve halat, boyalı makine) ----
const malzemeler = mat => ({
  beton: mat('#c9c3b7', 0, 0.95, { transparent: true, opacity: 0.2, depthWrite: false }), zemin: mat('#dcd8ce', 0, 0.9), dosem: mat('#e9e5dc', 0, 0.85),
  inox: mat('#c4cad0', 0.85, 0.28), kapi: mat('#b3bac2', 0.85, 0.32), taban: mat('#4a4d52', 0.6, 0.5), celik: mat('#4a5058', 0.5, 0.5),
  ray: mat('#6b727a', 0.6, 0.4), halat: mat('#8d9298', 0.8, 0.4), motor: mat('#3e6a8a', 0.3, 0.45), kasnak: mat('#55595f', 0.7, 0.4),
  pano: mat('#bfc5cc', 0.2, 0.5), siyah: mat('#1c1e21', 0.1, 0.6), krom: mat('#dfe3e8', 1, 0.15), sari: mat('#f2b200', 0.1, 0.45),
  agirlik: mat('#5a5f66', 0.4, 0.6), cerceve: mat('#2f3338', 0.4, 0.5), yay: mat('#e0b000', 0.3, 0.45), panel: mat('#8f969d', 0.9, 0.25),
  isik: mat('#ffffff', 0, 0.3, { emissive: '#fff8e0', emissiveIntensity: 0.6 }), kirmiziDugme: mat('#b71c1c', 0.1, 0.4), bant: mat('#2b2d30', 0, 0.8), yesil: mat('#2e9d5b', 0.1, 0.4)
})

const kt = (w, h, d, p, m) => mesh(new THREE.BoxGeometry(w, h, d), m, p)
const levha = (w, h, doku, p, don) => mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.6 }), p, don)

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; anahtarlı parçalara siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }
  // Yarı saydam beton duvar (kesit görünüm): gölge düşürmez (saydam), kenarları ince çizgi
  const kenarMat = new THREE.LineBasicMaterial({ color: '#9b968b' })
  const duvar = (w, h, d, p) => {
    const g = new THREE.BoxGeometry(w, h, d), e = new THREE.LineSegments(new THREE.EdgesGeometry(g), kenarMat)
    e.position.set(...p); ekle('kuyu', mesh(g, M.beton, p)); ekle(null, e)
  }

  // ---- Kuyu (beton, kesit): kuyu dibi döşemesi, yan ve arka duvar, ön duvar kat kapısı çevresinde (üstü kesik), zemin kat döşemesi, makine dairesi döşemesi ----
  ekle('kuyu', kt(2.46, DIP, 2.36, [0, DIP / 2, 0], M.zemin))
  duvar(0.06, TAVAN, 2.36, [-1.2, TAVAN / 2, 0]); duvar(0.06, TAVAN, 2.36, [1.2, TAVAN / 2, 0]); duvar(2.46, TAVAN, 0.06, [0, TAVAN / 2, -1.15])
  duvar(0.48, 2.85, 0.06, [-0.99, 1.425, 1.15]); duvar(0.68, 2.85, 0.06, [0.89, 1.425, 1.15]); duvar(1.3, 0.25, 0.06, [-0.1, 2.725, 1.15]); duvar(1.3, KAT, 0.06, [-0.1, KAT / 2, 1.15])
  ekle(null, kt(2.46, KAT, 0.4, [0, KAT / 2, 1.38], M.dosem))
  const tavan = kt(2.46, 0.08, 2.36, [0, TAVAN + 0.04, 0], M.zemin)
  ekle(null, tavan); tavan.castShadow = false // kuyunun içini karartmasın

  // ---- Kılavuz raylar (T profil): kabin rayları iki yanda, karşı ağırlık rayları sağda ----
  const ray = (x, z, yon, eksen) => {
    const H = TAVAN - DIP, y = DIP + H / 2
    return eksen === 'x' ? [kt(0.012, H, 0.09, [x, y, z], M.ray), kt(0.06, H, 0.014, [x + yon * 0.036, y, z], M.ray)]
      : [kt(0.09, H, 0.012, [x, y, z], M.ray), kt(0.014, H, 0.06, [x, y, z + yon * 0.036], M.ray)]
  }
  ekle('ray', ...ray(-1.1, KZ, 1, 'x'), ...ray(0.8, KZ, -1, 'x'), ...ray(1.02, -0.42, 1, 'z'), ...ray(1.02, 0.42, -1, 'z'))

  // ---- Geniş kabin (paslanmaz): taban (baklava saç), arka ve sağ duvar, tavan, ön dönüş panelleri; sol duvar kesitte kaldırıldı ----
  // Duvarlarda darbe koruma bantları (kauçuk tamponlu), tavanda iki aydınlatma paneli
  const kabinTavan = kt(KG + 0.02, 0.04, KD + 0.02, [KX, KU + 0.02, KZ], M.inox)
  ekle('kabin', kt(KG, 0.06, KD, [KX, KAT - 0.03, KZ], M.taban), kt(KG, KY, 0.02, [KX, KAT + KY / 2, -0.84], M.inox),
    kt(0.02, KY, KD, [0.69, KAT + KY / 2, KZ], M.inox), kabinTavan,
    kt(0.2, KY, 0.02, [-0.8, KAT + KY / 2, 0.84], M.inox), kt(0.2, KY, 0.02, [0.6, KAT + KY / 2, 0.84], M.inox), kt(1.2, 0.1, 0.02, [-0.1, KAT + 2.05, 0.84], M.inox),
    ...[KAT + 0.35, KAT + 0.95].flatMap(y => [kt(1.5, 0.12, 0.035, [KX, y, -0.812], M.bant), kt(0.035, 0.12, 0.8, [0.662, y, 0.4], M.bant)]),
    kt(1.5, 0.15, 0.025, [KX, KAT + 0.075, -0.817], M.bant), kt(0.025, 0.15, 1.6, [0.667, KAT + 0.075, -0.02], M.bant),
    ...[-0.5, 0.3].map(x => kt(0.5, 0.012, 0.36, [x, KU - 0.006, -0.05], M.isik)))
  ekle(null, ...Array.from({ length: 6 }, (_, i) => kt(0.004, 0.003, KD - 0.1, [-0.82 + i * 0.28, KAT + 0.002, KZ], M.krom)))
  kabinTavan.castShadow = false // kabin içi aydınlık kalsın
  // Kabin askı çerçevesi (dikmeler, üst ve alt kiriş), kılavuz pabuçları, halat bağlantıları
  ekle(null, kt(0.04, 2.66, 0.12, [-0.93, 1.55, KZ], M.celik), kt(0.04, 2.66, 0.12, [0.73, 1.55, KZ], M.celik), kt(1.72, 0.08, 0.12, [KX, KU + 0.25, KZ], M.celik), kt(1.72, 0.07, 0.12, [KX, KAT - 0.1, KZ], M.celik),
    ...[[-1.01, KAT - 0.08], [-1.01, KU + 0.24], [0.77, KAT - 0.08], [0.77, KU + 0.24]].map(([x, y]) => kt(0.08, 0.08, 0.09, [x, y, KZ], M.siyah)),
    ...[-0.075, -0.045, -0.015, 0.015, 0.045, 0.075].map(o => cubuk([KX, KU + 0.29, KZ + o], [KX, KU + 0.4, KZ + o], 0.009, M.krom)))

  // ---- Kabin kapısı (teleskopik, iki kanat sola açılır, yarı açık) + kapı operatörü + eşik ----
  ekle('kabin_kapisi', kt(0.62, 2.0, 0.02, [-0.59, KAT + 1.0, 0.88], M.kapi), kt(0.62, 2.0, 0.02, [-0.21, KAT + 1.0, 0.9], M.kapi),
    kt(1.5, 0.1, 0.12, [-0.2, KAT + 2.16, 0.9], M.celik), kt(0.3, 0.12, 0.1, [-0.75, KAT + 2.16, 0.9], M.cerceve), kt(1.2, 0.012, 0.06, [-0.1, KAT + 0.006, 0.89], M.krom))
  // Fotosel perdesi: kapı kanadının ucunda ve karşı kasada dikey ışın çubukları
  ekle('fotosel', ...[[0.1, 0.915], [0.51, 0.865]].flatMap(([x, z]) => [kt(0.022, 1.85, 0.025, [x, KAT + 0.975, z], M.siyah),
    ...Array.from({ length: 12 }, (_, i) => kt(0.008, 0.012, 0.004, [x, KAT + 0.15 + i * 0.15, z + 0.013], M.krom))]))

  // ---- Kat kapısı (zemin kat, teleskopik, yarı açık) + kasa + eşik + kanat askı rayı ----
  ekle('kat_kapisi', kt(0.62, 2.0, 0.02, [-0.59, KAT + 1.0, 1.09], M.kapi), kt(0.62, 2.0, 0.02, [-0.21, KAT + 1.0, 1.065], M.kapi),
    kt(0.05, 2.1, 0.08, [-0.775, KAT + 1.05, 1.15], M.inox), kt(0.05, 2.1, 0.08, [0.575, KAT + 1.05, 1.15], M.inox), kt(1.4, 0.05, 0.08, [-0.1, KAT + 2.075, 1.15], M.inox),
    kt(1.2, 0.012, 0.1, [-0.1, KAT + 0.006, 1.1], M.krom), kt(1.9, 0.08, 0.04, [-0.4, KAT + 2.15, 1.075], M.celik))
  // Kapı kilidi: askı rayının altında kilit kutusu + kanca
  ekle('kapi_kilidi', mesh(yb(0.12, 0.08, 0.035, 0.006), M.siyah, [0.35, KAT + 2.06, 1.04]), kt(0.03, 0.05, 0.02, [0.27, KAT + 2.05, 1.035], M.sari))
  // Kat çağırma butonu (kapının sağında)
  ekle(null, mesh(yb(0.08, 0.16, 0.008, 0.003), M.inox, [0.72, KAT + 1.05, 1.184]), mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.01, 16), M.krom, [0.72, KAT + 1.08, 1.19], ZEKSEN),
    mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.01, 16), M.krom, [0.72, KAT + 1.02, 1.19], ZEKSEN))

  // ---- Kabin içi kumanda paneli (sağ iç duvarın ortasında; kesitten görünsün): kat göstergesi, 8 kat butonu, sarı alarm butonu, intercom ızgarası ----
  ekle('kabin_paneli', mesh(yb(0.012, 0.75, 0.22, 0.004), M.panel, [0.674, KAT + 0.9, -0.3]), kt(0.004, 0.06, 0.13, [0.666, KAT + 1.2, -0.3], M.siyah),
    ...[1.1, 1.02, 0.94, 0.86].flatMap(y => [-0.35, -0.25].map(z => mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.008, 14), M.krom, [0.666, KAT + y, z], XEKSEN))),
    mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.01, 18), M.sari, [0.665, KAT + 0.7, -0.35], XEKSEN),
    kt(0.004, 0.07, 0.07, [0.666, KAT + 0.7, -0.25], M.siyah), ...[-0.02, 0, 0.02].map(o => kt(0.003, 0.05, 0.006, [0.664, KAT + 0.7, -0.25 + o], M.krom)))
  // Aşırı yük göstergesi: panelin üstünde ışıklı gösterge (sönük yazı: yük sınırın altında)
  const asiriDoku = tuvalDoku(240, 80, (c, w, h) => {
    c.fillStyle = '#16181b'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.fillStyle = '#5c1d1d'; c.font = '800 34px Segoe UI, Arial'; c.fillText('AŞIRI YÜK', w / 2, 52)
  })
  ekle('asiri_yuk', mesh(yb(0.016, 0.09, 0.24, 0.005), M.siyah, [0.672, KAT + 1.33, -0.3]), mesh(new THREE.PlaneGeometry(0.21, 0.07), new THREE.MeshStandardMaterial({ map: asiriDoku, roughness: 0.4 }), [0.663, KAT + 1.33, -0.3], [0, -Math.PI / 2, 0]))
  // Acil aydınlatma: sağ iç duvarın üstünde lamba
  ekle('acil_aydinlatma', mesh(yb(0.03, 0.05, 0.18, 0.006), M.inox, [0.67, KAT + 1.95, -0.65]), kt(0.002, 0.03, 0.14, [0.654, KAT + 1.95, -0.65], M.isik))

  // ---- Kabin üstü korkuluk (arka, sağ ve sol kenar) + revizyon kumandası ----
  const KDIK = [[-0.85, -0.8], [-0.1, -0.8], [0.65, -0.8], [0.65, 0.25], [0.65, 0.7], [-0.85, 0.25], [-0.85, 0.7]]
  ekle('kabin_ustu_korkuluk', ...KDIK.map(([x, z]) => cubuk([x, KK, z], [x, KK1, z], 0.013, M.sari)),
    ...[KK1, KK + 0.35].flatMap(y => [cubuk([-0.85, y, -0.8], [0.65, y, -0.8], 0.011, M.sari), cubuk([0.65, y, -0.8], [0.65, y, 0.7], 0.011, M.sari), cubuk([-0.85, y, -0.8], [-0.85, y, 0.7], 0.011, M.sari)]))
  ekle('revizyon_kumandasi', mesh(yb(0.22, 0.12, 0.13, 0.012), M.sari, [0.2, KK + 0.06, 0.55]), kt(0.2, 0.012, 0.11, [0.2, KK + 0.125, 0.55], M.siyah),
    mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.025, 16), M.kirmiziDugme, [0.15, KK + 0.14, 0.55]), kt(0.025, 0.02, 0.04, [0.22, KK + 0.14, 0.55], M.siyah),
    mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 12), M.yesil, [0.26, KK + 0.137, 0.55]))

  // ---- Karşı ağırlık (sağda, kuyunun üst bölümünde): çerçeve + 7 ağırlık bloğu ----
  ekle('karsi_agirlik', kt(0.14, AU - AA, 0.04, [AX, (AA + AU) / 2, -0.36], M.cerceve), kt(0.14, AU - AA, 0.04, [AX, (AA + AU) / 2, 0.36], M.cerceve),
    kt(0.14, 0.06, 0.76, [AX, AU - 0.03, AZ], M.cerceve), kt(0.14, 0.06, 0.76, [AX, AA + 0.03, AZ], M.cerceve),
    ...Array.from({ length: 7 }, (_, i) => mesh(yb(0.13, 0.1, 0.66, 0.008), M.agirlik, [AX, AA + 0.11 + i * 0.111, AZ])))

  // ---- Makine dairesi: tahrik makinesi (motor + redüktör + tahrik kasnağı, 6 halat kanallı) ve fren ----
  const HO = [-0.075, -0.045, -0.015, 0.015, 0.045, 0.075] // halat aralıkları
  ekle('makine', kt(0.7, 0.08, 1.3, [MX, MD + 0.04, -0.35], M.cerceve), mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.4, 28), M.motor, [MX, MY - 0.05, -0.8], ZEKSEN),
    mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 28), M.motor, [MX, MY - 0.05, -1.02], ZEKSEN), kt(0.3, 0.18, 0.36, [MX, MD + 0.17, -0.8], M.motor), kt(0.12, 0.07, 0.12, [MX, MY + 0.18, -0.8], M.motor),
    mesh(yb(0.46, 0.46, 0.26, 0.02), M.motor, [MX, MD + 0.33, -0.25]), mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.75, 12), M.krom, [MX, MY, -0.3], ZEKSEN),
    mesh(new THREE.CylinderGeometry(KSR, KSR, 0.2, 40), M.kasnak, [MX, MY, KZ], ZEKSEN), ...HO.map(o => mesh(new THREE.TorusGeometry(KSR, 0.006, 6, 44), M.siyah, [MX, MY, KZ + o])),
    kt(0.14, 0.32, 0.06, [MX, MD + 0.24, 0.16], M.cerceve))
  ekle('fren', mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 28), M.krom, [MX, MY, -0.5], ZEKSEN),
    ...[-1, 1].flatMap(s => [kt(0.03, 0.38, 0.08, [MX + s * 0.205, MY, -0.5], M.sari), kt(0.025, 0.16, 0.08, [MX + s * 0.18, MY, -0.5], M.siyah)]),
    cubuk([MX - 0.22, MY + 0.21, -0.5], [MX + 0.22, MY + 0.21, -0.5], 0.008, M.krom), kt(0.13, 0.09, 0.1, [MX, MY + 0.23, -0.5], M.cerceve),
    ...[0.11, 0.13, 0.15, 0.17].map(x => mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 14), M.krom, [MX + x, MY + 0.21, -0.5], [0, Math.PI / 2, 0])))

  // ---- Taşıyıcı halatlar (6 adet): kabin üst kirişinden kasnağın sol yanına, kasnağın sağ yanından karşı ağırlığa ----
  ekle('halat', ...HO.flatMap(o => [cubuk([KX, KU + 0.4, KZ + o], [MX - KSR, MY, KZ + o], 0.006, M.halat), cubuk([MX + KSR, MY, KZ + o], [AX, AU + 0.02, AZ + o], 0.006, M.halat)]))

  // ---- Kumanda panosu (makine dairesi, ön sol) ----
  ekle('kumanda_panosu', mesh(yb(0.55, 0.7, 0.22, 0.012), M.pano, [-0.75, MD + 0.42, 0.85]), kt(0.004, 0.65, 0.004, [-0.75, MD + 0.42, 0.962], M.siyah),
    kt(0.02, 0.08, 0.02, [-0.72, MD + 0.42, 0.97], M.siyah), kt(0.57, 0.04, 0.24, [-0.75, MD + 0.02, 0.85], M.cerceve),
    mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.01, 12), M.yesil, [-0.92, MD + 0.66, 0.965], ZEKSEN),
    mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.01, 12), M.sari, [-0.88, MD + 0.66, 0.965], ZEKSEN))

  // ---- Hız regülatörü (makine dairesi, arka sol) + regülatör halatı + kuyu dibinde gergi kasnağı + paraşüt fren koluna bağlantı ----
  ekle('regulator', kt(0.14, 0.05, 0.26, [RX, MD + 0.025, RZ], M.cerceve), kt(0.015, 0.22, 0.22, [RX - 0.045, MD + 0.14, RZ], M.cerceve), kt(0.015, 0.22, 0.22, [RX + 0.045, MD + 0.14, RZ], M.cerceve),
    mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 28), M.sari, [RX, RY, RZ], XEKSEN), mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.11, 10), M.krom, [RX, RY, RZ], XEKSEN),
    cubuk([RX, RY, RZ + 0.09], [RX, 0.3, RZ + 0.09], 0.005, M.halat), cubuk([RX, RY, RZ - 0.09], [RX, 0.3, RZ - 0.09], 0.005, M.halat),
    mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 24), M.sari, [RX, 0.3, RZ], XEKSEN), kt(0.07, 0.11, 0.11, [RX, 0.15, RZ], M.cerceve),
    cubuk([RX, KAT - 0.15, RZ + 0.09], [-0.97, KAT - 0.2, -0.08], 0.008, M.celik))

  // ---- Paraşüt fren: dikmelerin altında rayı saran kama kutuları + senkron mili ----
  ekle('parasut_fren', ...[-1.01, 0.77].map(x => mesh(yb(0.09, 0.13, 0.13, 0.008), M.sari, [x, KAT - 0.22, KZ])),
    cubuk([-0.96, KAT - 0.22, 0.08], [0.72, KAT - 0.22, 0.08], 0.009, M.celik), cubuk([-0.97, KAT - 0.22, 0.08], [-0.97, KAT - 0.2, -0.08], 0.007, M.celik))

  // ---- Tamponlar (yaylı): kabin altında iki, karşı ağırlık altında bir (beton kaide üstünde) ----
  const tampon = (x, z, y0) => {
    const g = new THREE.Group()
    g.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 20), M.celik, [x, y0 + 0.01, z]), mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.2, 10), M.celik, [x, y0 + 0.12, z]),
      ...Array.from({ length: 7 }, (_, i) => mesh(new THREE.TorusGeometry(0.052, 0.01, 6, 18), M.yay, [x, y0 + 0.04 + i * 0.028, z], [Math.PI / 2, 0, 0])),
      mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.03, 18), M.siyah, [x, y0 + 0.24, z]))
    return g
  }
  ekle(null, kt(0.18, 0.3, 0.18, [AX, DIP + 0.15, AZ], M.zemin))
  ekle('tampon', tampon(-0.55, KZ, DIP), tampon(0.35, KZ, DIP), tampon(AX, AZ, DIP + 0.3))

  // ---- Kuyu dibi: sol duvarda merdiven + kuyu dibi stop butonu (kırmızı mantar buton) ----
  ekle('kuyu_dibi', cubuk([-1.13, DIP, 0.45], [-1.13, 1.0, 0.45], 0.012, M.sari), cubuk([-1.13, DIP, 0.72], [-1.13, 1.0, 0.72], 0.012, M.sari),
    ...[0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map(y => cubuk([-1.13, y, 0.45], [-1.13, y, 0.72], 0.009, M.sari)),
    mesh(yb(0.05, 0.18, 0.12, 0.006), M.sari, [-1.145, 0.78, 0.25]), mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.025, 16), M.kirmiziDugme, [-1.11, 0.8, 0.25], XEKSEN))

  // ---- Kapasite levhası (kabin arka duvarında): "2000 kg – 26 kişi" ----
  const kapasiteDoku = tuvalDoku(300, 180, (c, w, h) => {
    c.fillStyle = '#f3f1ea'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1c1e21'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    c.textAlign = 'center'; c.fillStyle = '#1c1e21'; c.font = '700 26px Segoe UI, Arial'; c.fillText('KAPASİTE', w / 2, 42)
    c.font = '900 58px Segoe UI, Arial'; c.fillText('2000 kg', w / 2, 106); c.font = '800 34px Segoe UI, Arial'; c.fillText('26 KİŞİ', w / 2, 154)
  })
  ekle('kapasite_levhasi', kt(0.28, 0.17, 0.006, [0.3, KAT + 1.55, -0.826], M.inox), levha(0.26, 0.156, kapasiteDoku, [0.3, KAT + 1.55, -0.822]))

  // ---- Periyodik kontrol etiketi (yeşil, taslaktaki dikdörtgen etiket): kat kapısının solunda duvarda ----
  const pkDoku = tuvalDoku(150, 200, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1e8e5a'; c.fillRect(0, 0, w, 56); c.strokeStyle = '#1e8e5a'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.font = '800 34px Segoe UI, Arial'; c.fillText('P.K.', w / 2, 41)
    c.fillStyle = '#1e8e5a'; c.font = '800 32px Segoe UI, Arial'; c.fillText('YEŞİL', w / 2, 112); c.font = '700 30px Segoe UI, Arial'; c.fillText('2027', w / 2, 162)
  })
  ekle('pk_etiketi', levha(0.1, 0.133, pkDoku, [-0.99, KAT + 1.2, 1.181]))

  ilkAci(model, -55)
}

// ---- İlk açı (taslaktaki gibi önden-soldan; kesitte açık kabin içi görünsün) ----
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
  ADLAR: MODEL_PARCALARI['yuk-asansoru-insan-tasimali'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 3.6, platform: { r: [1.97, 2.0], olcek: 0.96, z: true }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
