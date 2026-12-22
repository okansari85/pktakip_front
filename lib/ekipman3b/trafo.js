// Dağıtım transformatörü (yağlı, 1000 kVA; trafo hücresinde, oda kesiti) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\trafo-bulgu-3b.html.
// Model: tank x boyunca (radyatörler ±x yanlarda), ön yüz +z; solda ve arkada oda duvarı (kesit), sağda koruma tel kafesi; y yukarı, ölçüler metre.
// Taslaktan farkı: taslakta bulgusu olmayan on iki parçanın işaret noktası yeni; topraklama ve boşaltma vanası noktaları görünür yüze alındı (cıvata başı, vananın ön somunu;
// taslakta cıvatanın ve vana gövdesinin içindeydi).
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): boşaltma vanası kapalı (taslakta kolu boruya paralel, yani açıktı), kafes kapısı kapalı ve kilitli,
// göstergeler normalde, nefeslik kristalleri kuru (turuncu), sızıntı yok.
// Taslaktaki tür ayarları korunur: ilk açı sahnenin varsayılanı (önden-sağdan 36°), kamera bir duvarın arkasına geçince o duvar gizlenir (trafo örtülmez),
// arka kuralı noktanın yüzüne göre (yönü verilmeyen üst noktalar her açıdan görünür, taslaktaki gibi), seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Trafo ölçüleri (m): tank yarı genişliği (x), yarı derinliği (z), alt / üst
const TX = 0.5, TZ = 0.36, TY0 = 0.34, TY1 = 1.32, TYC = (TY0 + TY1) / 2
// Oda kesiti: sol duvar yüzü (x), arka duvar yüzü (z); sağda tel kafes (x)
const DX = -1.15, DZ = -0.95, KX = 1.1
const KY = 1.72, KZ = -0.2, KRY = 0.13 // konservatör ekseni (y, z) ve yarıçapı
const BX = 0.15, BY = 1.47 // Buchholz rölesi
const NX = -0.38, NZ = 0.43 // silikajel nefeslik
const TMX = 0.16, TMY = 1.12 // yağ sıcaklık termometresi
const KDX = 0.4, KDY = 1.12 // kademe değiştirici
const KH = 1.85, PY = KH / 2 // tel kafes yüksekliği
const CK = { x: 0.98, z: 0.5 } // yağ toplama çukuru (yarı ölçüler)
const rad = THREE.MathUtils.degToRad
const XE = [0, 0, Math.PI / 2], ZE = [Math.PI / 2, 0, 0] // y eksenli silindiri x / z eksenine çevirir

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan (topraklama: pabuç cıvatasının başı; boşaltma vanası: ön somun, tapanın üstü).
// Yağ çukuru: önde sağda ızgara; tank: ön yüzün boş yeri; radyatör: sağ radyatörün ön dilimi; konservatör: silindirin tepesi; yağ seviyesi: kadran;
// YG buşingi: ortadaki buşingin uç kapağı; AG buşingi: bakır bayrak; termometre ve kademe değiştirici: kadran ve kol; uyarı levhası, isim plakası, P.K. etiketi: yüzleri.
const NOKTA = {
  topraklama: [-0.44, 0.39, TZ + 0.026], buchholz: [0.15, 1.47, -0.14], nefeslik: [-0.38, 1.06, 0.475], bosaltma_vanasi: [-0.2, 0.445, 0.512],
  yalitkan_paspas: [0.3, 0.015, 0.76], koruma_kapisi: [KX + 0.035, 1.0, 0.64],
  yag_cukuru: [0.7, 0.005, 0.42], tank: [-0.3, 0.62, TZ], radyator: [0.71, 0.85, 0.261], konservator: [-0.25, KY + KRY, KZ], yag_seviyesi: [0.4905, KY, KZ],
  yg_busingi: [-0.04, 1.69, 0.075], ag_busingi: [0.08, 1.575, 0.244], termometre: [TMX, TMY - 0.02, TZ + 0.0405], kademe_degistirici: [KDX, KDY + 0.03, TZ + 0.067],
  uyari_levhasi: [KX + 0.027, 1.42, 0.33], isim_plakasi: [-0.06, 0.8, TZ + 0.0065], pk_etiketi: [0.3, 0.8, TZ + 0.002]
}
// Noktanın baktığı yön (yüzey normali): kamera bu yüzün gerisine geçince nokta arkada. İlk beşi taslaktan.
// Yönü verilmeyenler (konservatörün tepesi, YG buşingi ucu, yalıtkan paspas) taslaktaki gibi hiç arkada sayılmaz.
// Yağ çukuru: önde, yanlardan da görünür (arkadan kaide örter); radyatör: sağ radyatör önden ve sağdan görünür.
const YON = {
  topraklama: [0, 0, 1], buchholz: [0, 0, 1], nefeslik: [0, 0, 1], bosaltma_vanasi: [0, 0, 1], koruma_kapisi: [1, 0, 0],
  yag_cukuru: [0, 0.3, 1], tank: [0, 0, 1], radyator: [1, 0, 1], yag_seviyesi: [1, 0, 0], ag_busingi: [0, 0, 1], termometre: [0, 0, 1],
  kademe_degistirici: [0, 0, 1], uyari_levhasi: [1, 0, 0], isim_plakasi: [0, 0, 1], pk_etiketi: [0, 0, 1]
}
const yonaGore = yonArkasi(YON)
const arkada = (s, cam) => s.anahtar in YON && yonaGore(s, cam)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const yay = (cx, cy, a, r1, r2) => { const s = Math.sin(rad(a)), c = Math.cos(rad(a)); return `M${cx + s * r1} ${cy - c * r1}L${cx + s * r2} ${cy - c * r2}` }
const etek = (ys, rx, dolgu = '#b9714a') => ys.map(y => `<ellipse class="cz" cx="50" cy="${y}" rx="${rx}" ry="4" fill="${dolgu}"/>`).join('')
const CIZIM = {
  tank: `<rect class="cz koyu" x="14" y="14" width="72" height="7" rx="1"/><rect class="cz dolu" x="18" y="21" width="64" height="53" rx="2"/><rect class="cz koyu" x="16" y="74" width="68" height="5"/>
    <circle class="cz koyu" cx="30" cy="85" r="5"/><circle class="cz koyu" cx="70" cy="85" r="5"/><path class="cz" d="M6 91H94"/><path class="kus" d="M22 71H78"/>${damla(50, 84)}${damla(50, 95)}`,
  radyator: `${[18, 30, 42, 54, 66, 78].map(x => `<rect class="cz dolu" x="${x}" y="19" width="8" height="62" rx="2"/>`).join('')}
    <rect class="cz koyu" x="12" y="12" width="78" height="7" rx="3"/><rect class="cz koyu" x="12" y="81" width="78" height="7" rx="3"/><path class="kus" d="M54 32 Q64 46 54 60"/>${damla(62, 95)}`,
  konservator: `<rect class="cz dolu" x="10" y="26" width="80" height="34" rx="17"/><path class="cz ince" d="M22 28V58M78 28V58"/><rect class="cz koyu" x="44" y="18" width="10" height="8"/>
    <path class="cz" d="M28 60V86M72 60V86"/><rect class="cz koyu" x="6" y="86" width="88" height="6"/>
    <circle class="kus dolu" cx="38" cy="40" r="3"/><circle class="kus dolu" cx="45" cy="48" r="2"/><circle class="kus dolu" cx="60" cy="38" r="2.4"/><circle class="kus dolu" cx="64" cy="47" r="1.8"/>`,
  yag_seviyesi: `<circle class="cz" cx="50" cy="48" r="38" fill="#fff"/>${[-110, -82, -55, -27, 0, 27, 55, 82, 110].map(a => `<path class="cz ince" d="${yay(50, 48, a, 26, 33)}"/>`).join('')}
    <text class="olcu" x="28" y="76">MİN</text><text class="olcu" x="72" y="76">MAX</text><path class="kus" d="${yay(50, 48, -140, -4, 28)}" stroke-width="3"/><circle cx="50" cy="48" r="3.4" fill="#2b2f34"/>`,
  buchholz: `<rect class="cz dolu" x="4" y="52" width="92" height="12"/><rect class="cz koyu" x="24" y="42" width="6" height="32"/><rect class="cz koyu" x="70" y="42" width="6" height="32"/>
    <rect class="cz dolu" x="30" y="38" width="40" height="38" rx="3"/><circle class="cz" cx="42" cy="57" r="6" fill="#fff"/><circle class="cz" cx="58" cy="57" r="6" fill="#fff"/>
    <rect class="cz koyu" x="38" y="24" width="24" height="14" rx="2"/><circle class="cz" cx="50" cy="18" r="4" style="fill:#f2b200"/>
    <path class="kus" d="M62 30H74" stroke-dasharray="3 2"/><path class="kus" d="M76 22l12 12M88 22l-12 12"/>`,
  nefeslik: `<path class="cz" d="M50 4V10"/><rect class="cz koyu" x="35" y="10" width="30" height="8" rx="2"/><rect class="cz" x="38" y="18" width="24" height="54" rx="3" fill="#fff"/>
    <rect class="kus dolu" x="40.5" y="20" width="19" height="38" rx="2" opacity=".85"/><rect x="40.5" y="58" width="19" height="12" rx="2" fill="#f08a24"/>
    <rect class="cz koyu" x="35" y="72" width="30" height="6"/><path class="cz dolu" d="M40 78H60V87Q50 94 40 87Z"/>`,
  yg_busingi: `<rect class="cz koyu" x="30" y="84" width="40" height="8"/><rect class="cz" x="44" y="20" width="12" height="64" fill="#c9875e"/>${etek([30, 42, 54, 66, 78], 18)}
    <rect class="cz koyu" x="44" y="11" width="12" height="9"/><path class="cz" d="M50 11V4"/><path class="kus" d="M56 34 L47 44 L55 52 L47 63"/>`,
  ag_busingi: `<rect class="cz koyu" x="26" y="84" width="48" height="8"/><rect class="cz" x="42" y="48" width="16" height="36" fill="#c9875e"/>${etek([58, 72], 15)}
    <rect class="cz koyu" x="44" y="38" width="12" height="10"/><rect class="cz" x="34" y="14" width="32" height="24" rx="2" fill="#e3a46a"/>
    <circle class="cz" cx="43" cy="26" r="3" fill="#fff"/><circle class="cz" cx="57" cy="26" r="3" fill="#fff"/><path class="kus" d="M26 30q-5-6 0-12q5-6 0-12M74 30q5-6 0-12q-5-6 0-12"/>`,
  termometre: `<circle class="cz" cx="50" cy="46" r="36" fill="#fff"/>${[-135, -90, -45, 0, 45, 90, 135].map(a => `<path class="cz ince" d="${yay(50, 46, a, 26, 32)}"/>`).join('')}
    <text class="olcu" x="30" y="72">0</text><text class="olcu" x="70" y="72">120</text><path class="kus" d="${yay(50, 46, -135, -4, 24)}"/><circle cx="50" cy="46" r="3" fill="#2b2f34"/>
    <path class="kus" d="M30 22 L44 36 L38 44 L54 62" stroke-width="2"/><rect class="cz koyu" x="45" y="82" width="10" height="12"/>`,
  kademe_degistirici: `<circle class="cz dolu" cx="50" cy="52" r="34"/>${[1, 2, 3, 4, 5].map((n, i) => { const a = rad(-60 + i * 30); return `<text class="olcu" x="${50 + Math.sin(a) * 25}" y="${55 - Math.cos(a) * 25}">${n}</text>` }).join('')}
    <path class="cz" d="M50 52V34" stroke-width="5"/><circle class="cz koyu" cx="50" cy="52" r="7"/><circle class="kus" cx="72" cy="74" r="4"/><path class="kus" d="M80 80l10 10M90 80l-10 10"/>`,
  bosaltma_vanasi: `<rect class="cz koyu" x="4" y="38" width="8" height="40"/><rect class="cz dolu" x="12" y="52" width="80" height="12"/><path class="cz koyu" d="M38 46h24v24H38Z"/>
    <circle class="cz dolu" cx="50" cy="58" r="9"/><path class="cz" d="M50 46V36"/><rect class="cz koyu" x="46" y="31" width="40" height="7" rx="3"/><rect class="cz koyu" x="88" y="50" width="8" height="16"/>
    ${damla(44, 80)}${damla(54, 87)}${damla(47, 95)}<path class="kus" d="M36 73 Q50 79 64 73" stroke-dasharray="3 2"/>`,
  topraklama: `<rect class="cz" x="22" y="14" width="56" height="12" rx="2" fill="#e3a46a"/>${[34, 50, 66].map(x => `<circle class="cz" cx="${x}" cy="20" r="2.8" fill="#fff"/>`).join('')}
    ${[[26, 40], [62, 70]].map(([a, b]) => `<path d="M50 ${a}V${b}" stroke="#2e9d48" stroke-width="6"/><path d="M50 ${a}V${b}" stroke="#f2c200" stroke-width="6" stroke-dasharray="4 4"/>`).join('')}
    <path class="cz" d="M30 72H70M37 79H63M44 86H56"/><path class="kus" d="M42 45L58 57M58 45L42 57"/>`,
  yag_cukuru: `<rect class="cz koyu" x="6" y="28" width="88" height="48"/>${[16, 26, 36, 46, 56, 66, 76, 86].map(x => `<path class="cz" d="M${x} 28V76"/>`).join('')}
    <path class="cz ince" d="M6 44H94M6 60H94"/><path class="kus dolu" d="M14 84 Q34 78 52 84 Q70 90 86 84 Q78 96 50 95 Q22 94 14 84Z" opacity=".85"/>`,
  koruma_kapisi: `<rect class="cz" x="14" y="10" width="62" height="82" fill="#f4f5f6"/>${[24, 34, 44, 54, 64].map(x => `<path class="cz ince" d="M${x} 12V90"/>`).join('')}
    ${[22, 34, 46, 58, 70, 82].map(y => `<path class="cz ince" d="M16 ${y}H74"/>`).join('')}<rect class="cz koyu" x="9" y="20" width="6" height="9"/><rect class="cz koyu" x="9" y="72" width="6" height="9"/>
    <rect class="cz koyu" x="74" y="52" width="16" height="13" rx="2"/><path class="kus" d="M77 52V45Q77 38 83 38"/><path class="kus" d="M87 42V48"/>`,
  uyari_levhasi: `<rect class="cz" x="14" y="12" width="72" height="76" rx="3" fill="#fff"/><path d="M50 18 L70 50 H30Z" fill="#ffc107" stroke="#2b2f34" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M52 26 L44 40 H50 L46 48 L56 36 H50 L54 26Z" fill="#2b2f34"/><path class="cz ince" d="M24 62H76M28 74H72"/>
    <path class="kus" d="M22 82 L34 56 M36 84 L48 56 M50 84 L62 56 M64 84 L76 56" stroke-dasharray="3 2.5"/>`,
  yalitkan_paspas: `<path class="cz koyu" d="M8 62 L30 34 H92 L70 62Z"/>${[0.2, 0.4, 0.6, 0.8].map(t => `<path class="cz ince" d="M${8 + 22 * t} ${62 - 28 * t}H${70 + 22 * t}"/>`).join('')}
    <path class="cz" d="M8 62V68H70V62M70 68L92 40V34"/><path class="kus" d="M36 56 L42 48 L47 53 L53 42 L58 47 L63 38"/>`,
  isim_plakasi: `<rect class="cz" x="14" y="24" width="72" height="52" rx="3" fill="#dfe3e7"/>${[[20, 30], [80, 30], [20, 70], [80, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#7b8189"/>`).join('')}
    <path class="cz ince" d="M26 36H74"/><text class="olcu" x="50" y="52">1000 kVA</text><path class="cz ince" d="M26 60H74M30 67H70"/><path class="kus" d="M24 72 L40 30 M38 74 L56 28 M54 74 L72 28 M70 72 L78 52" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (gri boyalı tank ve radyatör, kahverengi porselen buşing, beton kaide, galvaniz tel kafes) ----
const malzemeler = mat => ({
  tank: mat('#8f969a', 0.35, 0.45), koyu: mat('#4a5056', 0.35, 0.5), celik: mat('#6f767c', 0.7, 0.4), ray: mat('#565c62', 0.75, 0.35),
  beton: mat('#bdbab2', 0, 0.95), duvar: mat('#e2dfd8', 0, 0.95), porselen: mat('#7a4024', 0.05, 0.22), bakir: mat('#c97a3d', 1, 0.3),
  siyah: mat('#1c1e21', 0.1, 0.6), krom: mat('#dfe3e8', 1, 0.15), nikel: mat('#d5d9de', 1, 0.2), kol: mat('#f2b200', 0.1, 0.45),
  cam: mat('#ffffff', 0, 0.05, { transparent: true, opacity: 0.22 }), kristal: mat('#f08a24', 0, 0.75), kasa: mat('#2f3439', 0.3, 0.45),
  direk: mat('#7a8288', 0.6, 0.4), pirinc: mat('#c99a35', 1, 0.28), izolator: mat('#d9d4c8', 0.05, 0.3), yag: mat('#c9a64a', 0, 0.3, { transparent: true, opacity: 0.7 })
})

const sil = (r, h, s = 16, r2 = r) => new THREE.CylinderGeometry(r, r2, h, s)
const boru = (noktalar, r, m, parca = 40) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(noktalar.map(p => V(...p))), parca, r, 8), m)
const dokuluMat = (map, ek = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.5, ...ek })
const tekrarli = (d, x, y) => { d.wrapS = d.wrapT = THREE.RepeatWrapping; d.repeat.set(x, y); return d }
// Kadran çizgisi / ibresi: a = tepeden saat yönünde açı
const cizgi = (c, m, a, r1, r2) => { c.beginPath(); c.moveTo(m + Math.sin(a) * r1, m - Math.cos(a) * r1); c.lineTo(m + Math.sin(a) * r2, m - Math.cos(a) * r2); c.stroke() }

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; anahtarlı parçalara siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }
  const dirsek = (p, r = 0.021) => mesh(new THREE.SphereGeometry(r, 12, 10), M.celik, p)
  // Küresel vana: gövde orijinde, akış ekseni z; kol üstte, boruya dik (kapalı)
  const vana = (x, y, z, olcek) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(olcek)
    g.add(mesh(new THREE.SphereGeometry(0.032, 16, 12), M.nikel))
    for (const k of [-0.036, 0.036]) g.add(mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.024, 6).rotateX(Math.PI / 2), M.nikel, [0, 0, k]))
    g.add(mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.03, 8), M.krom, [0, 0.04, 0]), mesh(yb(0.12, 0.01, 0.018, 0.004), M.kol, [0.045, 0.056, 0]))
    return g
  }

  // ---- Oda kesiti: sol ve arka duvar parçası. Kamera bir duvarın arkasına geçince o duvar gizlenir: trafo örtülmez ----
  const solDuvar = mesh(yb(0.12, 1.9, 1.2, 0.01), M.duvar, [DX - 0.06, 0.95, -0.45]), arkaDuvar = mesh(yb(1.62, 1.9, 0.12, 0.01), M.duvar, [-0.46, 0.95, DZ - 0.06])
  ekle(null, solDuvar, arkaDuvar)
  solDuvar.castShadow = arkaDuvar.castShadow = false // gölge bir kez hesaplanır (sahne.js): gizlenen duvarın gölgesi yerde kalmasın
  duvarGizle(model, solDuvar, arkaDuvar)

  // ---- Yağ toplama çukuru: koyu çukur üstünde taşıyıcı ızgara + köşebent çerçeve ----
  const izgaraDoku = tekrarli(tuvalDoku(256, 128, (c, w, h) => {
    c.fillStyle = '#2a2d31'; c.fillRect(0, 0, w, h)
    c.fillStyle = '#9aa1a8'; for (let x = 0; x < w; x += 16) c.fillRect(x, 0, 5, h)
    c.fillStyle = '#868d94'; for (let y = 0; y < h; y += 42) c.fillRect(0, y, w, 4)
  }), 4, 2)
  ekle('yag_cukuru', mesh(new THREE.PlaneGeometry(CK.x * 2, CK.z * 2).rotateX(-Math.PI / 2), dokuluMat(izgaraDoku, { metalness: 0.5 }), [0, 0.005, 0]),
    ...[-1, 1].map(k => mesh(yb(CK.x * 2 + 0.06, 0.012, 0.03, 0.003), M.celik, [0, 0.006, k * (CK.z + 0.015)])),
    ...[-1, 1].map(k => mesh(yb(0.03, 0.012, CK.z * 2, 0.003), M.celik, [k * (CK.x + 0.015), 0.006, 0])))

  // ---- Beton kaide + raylar (x boyunca), tekerlekler (flanşlı), tank altı U profil şasi ----
  for (const z of [-0.25, 0.25]) ekle(null, mesh(yb(1.96, 0.105, 0.16, 0.01), M.beton, [0, 0.0525, z]), mesh(yb(1.96, 0.035, 0.05, 0.005), M.ray, [0, 0.1225, z]),
    mesh(yb(1.1, 0.06, 0.08, 0.008), M.koyu, [0, 0.31, z]))
  for (const x of [-0.38, 0.38]) for (const z of [-0.25, 0.25]) ekle(null, mesh(sil(0.065, 0.045, 24), M.siyah, [x, 0.205, z], ZE), mesh(sil(0.075, 0.01, 24), M.celik, [x, 0.205, z - 0.027], ZE),
    mesh(sil(0.02, 0.06, 12), M.krom, [x, 0.205, z], ZE), ...[-1, 1].map(k => mesh(yb(0.1, 0.09, 0.012, 0.003), M.koyu, [x, 0.245, z + k * 0.04])))

  // ---- Tank: gövde, alt bant, kapak (kapak cıvataları), dört köşede kaldırma kulağı ----
  ekle('tank', mesh(yb(TX * 2, TY1 - TY0, TZ * 2, 0.02), M.tank, [0, TYC, 0]), mesh(yb(TX * 2 + 0.02, 0.04, TZ * 2 + 0.02, 0.008), M.tank, [0, TY0 + 0.03, 0]),
    mesh(yb(TX * 2 + 0.06, 0.04, TZ * 2 + 0.06, 0.01), M.tank, [0, TY1 + 0.02, 0]),
    ...[-0.4, -0.2, 0, 0.2, 0.4].flatMap(x => [-1, 1].map(k => mesh(sil(0.009, 0.014, 6), M.krom, [x, TY1 + 0.047, k * (TZ + 0.015)]))),
    ...[-1, 1].flatMap(kx => [-1, 1].map(kz => mesh(new THREE.TorusGeometry(0.03, 0.01, 6, 14), M.tank, [kx * 0.44, TY1 + 0.08, kz * 0.3], [0, Math.PI / 2, 0]))))

  // ---- Soğutma radyatörleri: iki yanda 6'şar dilim, üst / alt toplayıcı, tanka flanşlı bağlantı ----
  const radyator = k => [
    ...[-0.25, -0.15, -0.05, 0.05, 0.15, 0.25].map(z => mesh(yb(0.3, 0.76, 0.022, 0.008), M.tank, [k * 0.71, 0.825, z])),
    ...[1.225, 0.425].flatMap(y => [mesh(sil(0.028, 0.58, 14), M.tank, [k * 0.6, y, 0], ZE), cubuk([k * TX, y, 0], [k * 0.6, y, 0], 0.035, M.tank),
      mesh(sil(0.05, 0.016, 18), M.koyu, [k * (TX + 0.03), y, 0], XE)])
  ]
  ekle('radyator', ...radyator(1), ...radyator(-1))

  // ---- Genleşme deposu (konservatör): yatay silindir, uç flanşları, dolum tapası, iki taşıyıcı ayak ----
  ekle('konservator', mesh(sil(KRY, 0.9, 32), M.tank, [0, KY, KZ], XE), ...[-1, 1].map(k => mesh(sil(KRY + 0.012, 0.02, 32), M.koyu, [k * 0.45, KY, KZ], XE)),
    mesh(sil(0.025, 0.04, 12), M.koyu, [-0.15, KY + KRY + 0.01, KZ]),
    ...[-0.4, 0.4].flatMap(x => [mesh(yb(0.05, KY - KRY - TY1 - 0.04, 0.05, 0.006), M.koyu, [x, (TY1 + 0.04 + KY - KRY) / 2, KZ]), mesh(yb(0.08, 0.02, 0.2, 0.005), M.koyu, [x, KY - KRY + 0.005, KZ])]))

  // ---- Yağ seviye göstergesi: konservatörün +x ucunda kadranlı gösterge (MİN / MAX; ibre normal seviyede) ----
  const ysDoku = tuvalDoku(192, 192, (c, w) => {
    const m = w / 2, aci = v => rad(-110 + v * 220)
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m, m, 94, 0, Math.PI * 2); c.fill()
    c.strokeStyle = '#1f2328'; c.lineCap = 'round'; c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.textBaseline = 'middle'
    for (let v = 0; v <= 1.001; v += 0.125) { c.lineWidth = v % 0.5 ? 2.5 : 5; cizgi(c, m, aci(v), v % 0.5 ? 72 : 62, 84) }
    c.font = '700 18px Segoe UI, Arial'; c.fillText('MİN', m - 46, m + 52); c.fillText('MAX', m + 46, m + 52); c.fillText('YAĞ', m, m + 44)
    c.lineWidth = 6; cizgi(c, m, aci(0.55), -10, 70); c.beginPath(); c.arc(m, m, 9, 0, Math.PI * 2); c.fill()
  })
  ekle('yag_seviyesi', mesh(sil(0.062, 0.03, 28), M.kasa, [0.475, KY, KZ], XE), mesh(new THREE.TorusGeometry(0.058, 0.006, 8, 32), M.krom, [0.491, KY, KZ], [0, Math.PI / 2, 0]),
    mesh(new THREE.CircleGeometry(0.054, 32), dokuluMat(ysDoku, { roughness: 0.4 }), [0.4905, KY, KZ], [0, Math.PI / 2, 0]))

  // ---- Buchholz rölesi: kapaktan yükselen boru, yatay bölümde röle gövdesi (iki gözetleme camı), üstte klemens kutusu + test butonu ----
  ekle(null, cubuk([0.3, TY1 + 0.04, KZ], [0.3, BY, KZ], 0.022, M.celik), dirsek([0.3, BY, KZ], 0.024), cubuk([0.3, BY, KZ], [0, BY, KZ], 0.022, M.celik),
    dirsek([0, BY, KZ], 0.024), cubuk([0, BY, KZ], [0, KY - KRY + 0.02, KZ], 0.022, M.celik))
  ekle('buchholz', mesh(yb(0.12, 0.1, 0.1, 0.012), M.kasa, [BX, BY, KZ]), ...[-1, 1].map(k => mesh(sil(0.045, 0.014, 18), M.kasa, [BX + k * 0.067, BY, KZ], XE)),
    ...[-0.028, 0.028].map(dx => mesh(new THREE.CircleGeometry(0.016, 18), M.siyah, [BX + dx, BY, KZ + 0.0505])),
    ...[-0.028, 0.028].map(dx => mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 18), M.krom, [BX + dx, BY, KZ + 0.051])),
    mesh(yb(0.08, 0.05, 0.07, 0.008), M.koyu, [BX, BY + 0.075, KZ]), mesh(sil(0.012, 0.02, 12), M.kol, [BX + 0.02, BY + 0.108, KZ]),
    mesh(sil(0.01, 0.03, 6), M.siyah, [BX - 0.055, BY + 0.075, KZ], XE))

  // ---- YG buşingleri (3, uzun porselen, etekli) ve AG buşingleri (4, kısa; bakır bayrak uçlu) ----
  const busing = (x, z, h, r, etekSay, er, bayrak) => {
    const g = new THREE.Group(), y0 = TY1 + 0.04
    g.add(mesh(sil(r * 2, 0.02, 20), M.koyu, [x, y0 + 0.01, z]), mesh(sil(r, h, 16), M.porselen, [x, y0 + 0.02 + h / 2, z]))
    for (let i = 0; i < etekSay; i++) g.add(mesh(sil(er, 0.012, 20, er * 0.85), M.porselen, [x, y0 + 0.05 + i * (h - 0.06) / Math.max(1, etekSay - 1), z]))
    g.add(mesh(sil(r * 0.9, 0.03, 14), M.krom, [x, y0 + 0.035 + h, z]), mesh(sil(r * 0.35, 0.05, 8), M.bakir, [x, y0 + 0.07 + h, z]))
    if (bayrak) g.add(mesh(yb(0.05, 0.06, 0.008, 0.003), M.bakir, [x, y0 + 0.115 + h, z]))
    return g
  }
  ekle('yg_busingi', ...[-0.28, -0.04, 0.2].map(x => busing(x, 0.06, 0.28, 0.026, 6, 0.052)))
  ekle('ag_busingi', ...[-0.24, -0.08, 0.08, 0.24].map(x => busing(x, 0.24, 0.1, 0.024, 2, 0.04, true)))

  // ---- Silikajel nefeslik: konservatörden inen boru, ön yüzde cam hazne (turuncu kristal: kuru), üst kapak, alt yağ kabı ----
  ekle(null, boru([[NX, KY - 0.06, KZ + 0.06], [NX, KY - 0.11, 0.05], [NX, 1.58, 0.3], [NX, 1.46, NZ], [NX, 1.18, NZ]], 0.012, M.celik, 30),
    mesh(yb(0.05, 0.03, NZ - TZ, 0.005), M.koyu, [NX, 1.16, (TZ + NZ) / 2]))
  ekle('nefeslik', mesh(sil(0.046, 0.03, 20), M.koyu, [NX, 1.15, NZ]), mesh(sil(0.036, 0.16, 20), M.kristal, [NX, 1.055, NZ]),
    mesh(sil(0.042, 0.18, 20), M.cam, [NX, 1.05, NZ]), mesh(sil(0.046, 0.02, 20), M.koyu, [NX, 0.955, NZ]),
    mesh(sil(0.036, 0.05, 18, 0.03), M.cam, [NX, 0.92, NZ]), mesh(sil(0.03, 0.025, 18, 0.026), M.yag, [NX, 0.91, NZ]))

  // ---- Yağ sıcaklık termometresi: ön yüzde kadran (0-120 °C, siyah ibre + kırmızı maksimum ibresi, ikisi de normalde), kapaktaki cebe kılcal boru ----
  const tDoku = tuvalDoku(192, 192, (c, w) => {
    const m = w / 2, aci = v => rad(-135 + v / 120 * 270)
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m, m, 94, 0, Math.PI * 2); c.fill()
    c.strokeStyle = '#1f2328'; c.lineCap = 'round'; c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.textBaseline = 'middle'
    for (let v = 0; v <= 120; v += 10) { c.lineWidth = v % 40 ? 2 : 4; cizgi(c, m, aci(v), v % 40 ? 76 : 68, 86) }
    c.font = '700 17px Segoe UI, Arial'
    for (let v = 0; v <= 120; v += 40) c.fillText(v, m + Math.sin(aci(v)) * 52, m - Math.cos(aci(v)) * 52)
    c.font = '600 16px Segoe UI, Arial'; c.fillText('°C', m, m + 40)
    c.strokeStyle = '#c62828'; c.lineWidth = 3; cizgi(c, m, aci(68), -6, 80)
    c.strokeStyle = '#1f2328'; c.lineWidth = 5; cizgi(c, m, aci(55), -10, 72); c.beginPath(); c.arc(m, m, 8, 0, Math.PI * 2); c.fill()
  })
  ekle('termometre', mesh(sil(0.065, 0.04, 28), M.kasa, [TMX, TMY, TZ + 0.02], ZE), mesh(new THREE.TorusGeometry(0.06, 0.006, 8, 32), M.krom, [TMX, TMY, TZ + 0.04]),
    mesh(new THREE.CircleGeometry(0.056, 32), dokuluMat(tDoku, { roughness: 0.4 }), [TMX, TMY, TZ + 0.0405]),
    boru([[TMX, TMY + 0.06, TZ + 0.02], [TMX + 0.04, TMY + 0.16, TZ + 0.03], [TMX + 0.05, TY1 + 0.03, TZ + 0.035], [TMX + 0.05, TY1 + 0.06, TZ - 0.04]], 0.0035, M.krom, 20),
    mesh(sil(0.016, 0.03, 10), M.pirinc, [TMX + 0.05, TY1 + 0.055, TZ - 0.05]))
  ekle(null, mesh(new THREE.CircleGeometry(0.056, 32), M.cam, [TMX, TMY, TZ + 0.043]))

  // ---- Kademe değiştirici (yüksüz): ön yüzde gövde, 1-5 kademe plakası, kol ve kilit pimi ----
  const kdDoku = tuvalDoku(128, 128, (c, w) => {
    const m = w / 2
    c.fillStyle = '#d5d9de'; c.beginPath(); c.arc(m, m, 62, 0, Math.PI * 2); c.fill()
    c.fillStyle = '#1f2328'; c.font = '800 18px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'
    for (let i = 0; i < 5; i++) { const a = rad(-60 + i * 30); c.fillText(i + 1, m + Math.sin(a) * 46, m - Math.cos(a) * 46) }
  })
  ekle('kademe_degistirici', mesh(sil(0.062, 0.03, 24), M.koyu, [KDX, KDY, TZ + 0.015], ZE), mesh(new THREE.CircleGeometry(0.058, 28), dokuluMat(kdDoku, { metalness: 0.4 }), [KDX, KDY, TZ + 0.0305]),
    mesh(sil(0.018, 0.03, 14), M.siyah, [KDX, KDY, TZ + 0.045], ZE), mesh(yb(0.018, 0.075, 0.014, 0.005), M.siyah, [KDX, KDY + 0.03, TZ + 0.06]),
    mesh(sil(0.012, 0.03, 12), M.siyah, [KDX, KDY + 0.065, TZ + 0.075], ZE), mesh(sil(0.005, 0.04, 8), M.kol, [KDX + 0.045, KDY - 0.04, TZ + 0.04], ZE))

  // ---- Yağ boşaltma vanası (ön alt): flanş, kısa boru, küresel vana (kapalı), tapa ----
  ekle(null, mesh(sil(0.045, 0.014, 18), M.koyu, [-0.2, 0.42, TZ + 0.007], ZE), cubuk([-0.2, 0.42, TZ], [-0.2, 0.42, 0.42], 0.018, M.celik))
  ekle('bosaltma_vanasi', vana(-0.2, 0.42, 0.45, 1.3), mesh(sil(0.016, 0.04, 12), M.pirinc, [-0.2, 0.42, 0.51], ZE), mesh(sil(0.022, 0.016, 6), M.pirinc, [-0.2, 0.42, 0.535], ZE))

  // ---- Topraklama: tank ön sol altında bağlantı pabucu, yeşil-sarı iletken zeminde sol duvara, duvarda izolatörlü bakır topraklama barası ----
  const yesilSari = tuvalDoku(64, 8, c => { c.fillStyle = '#2e9d48'; c.fillRect(0, 0, 64, 8); c.fillStyle = '#f2c200'; c.fillRect(32, 0, 32, 8) })
  yesilSari.wrapS = THREE.RepeatWrapping; yesilSari.repeat.set(40, 1)
  const toprakIsareti = tuvalDoku(64, 64, c => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#1e8e5a'; c.lineWidth = 6
    c.beginPath(); c.moveTo(32, 8); c.lineTo(32, 30); c.moveTo(12, 30); c.lineTo(52, 30); c.moveTo(19, 41); c.lineTo(45, 41); c.moveTo(26, 52); c.lineTo(38, 52); c.stroke()
  })
  ekle('topraklama', mesh(yb(0.06, 0.04, 0.012, 0.003), M.bakir, [-0.44, 0.39, TZ + 0.006]), mesh(sil(0.008, 0.02, 8), M.krom, [-0.44, 0.39, TZ + 0.016], ZE),
    mesh(new THREE.PlaneGeometry(0.05, 0.05), dokuluMat(toprakIsareti), [-0.44, 0.47, TZ + 0.002]),
    boru([[-0.44, 0.38, TZ + 0.02], [-0.5, 0.2, 0.44], [-0.62, 0.025, 0.5], [-0.95, 0.025, 0.32], [DX + 0.03, 0.03, 0.02], [DX + 0.025, 0.22, -0.12], [DX + 0.025, 0.3, -0.15]], 0.011, dokuluMat(yesilSari), 60),
    ...[-0.28, -0.02].map(z => mesh(sil(0.016, 0.04, 10), M.izolator, [DX + 0.02, 0.36, z], XE)),
    mesh(yb(0.012, 0.04, 0.34, 0.004), M.bakir, [DX + 0.045, 0.36, -0.15]),
    ...[-0.24, -0.15, -0.06].map(z => mesh(sil(0.007, 0.02, 8), M.krom, [DX + 0.055, 0.36, z], XE)),
    mesh(new THREE.PlaneGeometry(0.07, 0.07), dokuluMat(toprakIsareti), [DX + 0.001, 0.5, -0.15], [0, Math.PI / 2, 0]))

  // ---- Koruma tel kafesi (sağ yan): sabit panel + kapı (kapalı; menteşe, mandal, kilitli asma kilit) ----
  const telDoku = tekrarli(tuvalDoku(64, 64, c => {
    c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(64, 64); c.moveTo(64, 0); c.lineTo(0, 64); c.stroke()
  }), 9, 20)
  const telMat = new THREE.MeshStandardMaterial({ color: '#8d949a', map: telDoku, alphaMap: telDoku, alphaTest: 0.4, transparent: false, side: THREE.DoubleSide, metalness: 0.6, roughness: 0.4 })
  const kafes = [
    ...[-0.9, -0.08, 0.74].map(z => mesh(yb(0.04, KH, 0.04, 0.006), M.direk, [KX, PY, z])),
    ...[0.06, KH - 0.04].map(y => mesh(yb(0.03, 0.03, 0.8, 0.005), M.direk, [KX, y, -0.49])), mesh(new THREE.PlaneGeometry(0.78, KH - 0.1).rotateY(Math.PI / 2), telMat, [KX, PY, -0.49]),
    ...[0.08, KH - 0.06].map(y => mesh(yb(0.03, 0.03, 0.74, 0.005), M.direk, [KX, y, 0.33])), ...[-0.04, 0.7].map(z => mesh(yb(0.03, KH - 0.12, 0.03, 0.005), M.direk, [KX, PY + 0.01, z])),
    mesh(new THREE.PlaneGeometry(0.72, KH - 0.16).rotateY(Math.PI / 2), telMat, [KX, PY + 0.01, 0.33]),
    ...[0.3, 1.5].map(y => mesh(sil(0.012, 0.08, 10), M.krom, [KX, y, -0.06])),
    mesh(yb(0.02, 0.03, 0.09, 0.004), M.krom, [KX + 0.02, 1.0, 0.72]), mesh(yb(0.016, 0.05, 0.04, 0.006), M.pirinc, [KX + 0.035, 0.975, 0.64]),
    mesh(new THREE.TorusGeometry(0.013, 0.004, 6, 14, Math.PI), M.krom, [KX + 0.035, 1.0, 0.64], [0, Math.PI / 2, 0])
  ]
  ekle('koruma_kapisi', ...kafes)
  for (const n of kafes) if (n.material.alphaMap) n.castShadow = false // tel dokusu düz gölge vermesin

  // ---- Uyarı levhası (kapıda): "YÜKSEK GERİLİM – ÖLÜM TEHLİKESİ" ----
  const levhaDoku = tuvalDoku(300, 220, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    c.fillStyle = '#ffc107'; c.strokeStyle = '#111'; c.lineWidth = 7; c.lineJoin = 'round'
    c.beginPath(); c.moveTo(w / 2, 18); c.lineTo(w / 2 + 56, 112); c.lineTo(w / 2 - 56, 112); c.closePath(); c.fill(); c.stroke()
    c.fillStyle = '#111'; c.beginPath(); c.moveTo(w / 2 + 6, 42); c.lineTo(w / 2 - 12, 78); c.lineTo(w / 2, 78); c.lineTo(w / 2 - 8, 104); c.lineTo(w / 2 + 14, 68); c.lineTo(w / 2 + 2, 68); c.lineTo(w / 2 + 10, 42); c.closePath(); c.fill()
    c.textAlign = 'center'; c.fillStyle = '#c62828'; c.font = '800 30px Segoe UI, Arial'; c.fillText('YÜKSEK GERİLİM', w / 2, 152)
    c.fillStyle = '#111'; c.font = '800 28px Segoe UI, Arial'; c.fillText('ÖLÜM TEHLİKESİ', w / 2, 192)
  })
  ekle('uyari_levhasi', mesh(yb(0.008, 0.23, 0.31, 0.003), M.direk, [KX + 0.022, 1.42, 0.33]),
    mesh(new THREE.PlaneGeometry(0.3, 0.22).rotateY(Math.PI / 2), dokuluMat(levhaDoku), [KX + 0.027, 1.42, 0.33]))

  // ---- Yalıtkan paspas (trafo önünde, nervürlü kauçuk) ----
  const paspasDoku = tekrarli(tuvalDoku(64, 64, c => { c.fillStyle = '#2a2c2f'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#3d4044'; for (let y = 2; y < 64; y += 8) c.fillRect(0, y, 64, 3) }), 1, 5)
  ekle('yalitkan_paspas', mesh(yb(0.9, 0.014, 0.3, 0.004), dokuluMat(paspasDoku, { roughness: 0.9 }), [0.05, 0.007, 0.73]))

  // ---- İsim plakası (ön yüzde metal plaka) ----
  const plakaDoku = tuvalDoku(320, 200, (c, w, h) => {
    c.fillStyle = '#cdd2d7'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a4f55'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { c.fillStyle = '#7b8189'; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill() }
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 21px Segoe UI, Arial'; c.fillText('DAĞITIM TRANSFORMATÖRÜ', w / 2, 42)
    c.fillRect(30, 54, w - 60, 2)
    c.font = '800 30px Segoe UI, Arial'; c.fillText('1000 kVA · 34,5/0,4 kV', w / 2, 96)
    c.font = '600 19px Segoe UI, Arial'; c.fillText('Dyn11 · uk %6 · ONAN · yağ 640 kg', w / 2, 132); c.fillText('Seri no TR-2018-0612 · 2018', w / 2, 164)
  })
  ekle('isim_plakasi', mesh(yb(0.26, 0.16, 0.006, 0.003), M.krom, [-0.06, 0.8, TZ + 0.003]),
    mesh(new THREE.PlaneGeometry(0.25, 0.152), dokuluMat(plakaDoku, { roughness: 0.45, metalness: 0.4 }), [-0.06, 0.8, TZ + 0.0065]))

  // ---- Periyodik kontrol etiketi: ön yüzde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.055, 28), dokuluMat(pkDoku(), { roughness: 0.6 }), [0.3, 0.8, TZ + 0.002]))
}

// ---- Duvar gizleme (taslaktaki gibi): kamera sol duvarın soluna ya da arka duvarın arkasına geçince o duvar görünmez ----
// shortcut: sahne.js'te çizim öncesi seçeneği yok; duvarlar her çizimde sahnenin onBeforeRender'ında (three bunu kamera matrisinden sonra, çizimden hemen önce çağırır)
// açılıp kapanıyor. Seçenek eklenirse oraya taşınmalı.
function duvarGizle(model, sol, arka) {
  const sahne = model.parent // sahne.js modeli sahneye ekleyip modelKur'u çağırır; sahnesiz kurulumda duvarlar hep görünür
  if (!sahne) return
  sahne.onBeforeRender = (_, __, cam) => { sol.visible = cam.position.x > DX; arka.visible = cam.position.z > DZ }
}

export default {
  ADLAR: MODEL_PARCALARI.trafo, NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.6, platform: { r: [1.72, 1.75], olcek: 0.92, z: true }, vurgu: { isik: '#6a0f0f' }, arkada
}
