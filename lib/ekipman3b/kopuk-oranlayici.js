// Köpük oranlayıcı (venturi gövdeli, hat üstü, TS EN 13565-1) 3B bulgu görünümü (sahne: sahne.js).
// Model: su hattı x ekseninde (su soldan girer, köpük çözeltisi sağdan çıkar), konsantre üstten boğaza iner; önü +z; ölçüler metre.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const AY = 0.85, BR = 0.075 // su hattı eksen yüksekliği ve boru yarıçapı
const GB = 0.34 // oranlayıcı gövdesinin yarı boyu
const VX = 0.98 // giriş / çıkış vanalarının eksenden uzaklığı
const MX = 0.6 // manometrelerin eksenden uzaklığı
const DX = 0.78 // boru desteklerinin eksenden uzaklığı
const OY = 1.09, CY = 1.2, KY = 1.41, TY = 1.62 // ölçü orifisi, çek valf, konsantre vanası, konsantre yatay hattı kotları
const KZ = -0.6 // konsantre hattının zeminden çıktığı z
const NX = 0.6 // numune alma vanası x
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  govde: [0.16, AY + 0.07, 0.03], olcu_orifisi: [0.09, OY + 0.012, 0.05], konsantre_cek_valfi: [0, CY + 0.05, 0.05], konsantre_vanasi: [0, KY + 0.06, 0.075], konsantre_hatti: [0, 0.9, KZ + 0.03],
  yikama_baglantisi: [0.12, TY, -0.32], giris_vanasi: [-VX, AY + 0.17, 0.02], cikis_vanasi: [VX, AY + 0.17, 0.02], giris_manometresi: [-MX, AY + 0.27, 0.03], cikis_manometresi: [MX, AY + 0.27, 0.03],
  akis_oku: [-0.04, AY, 0.145], numune_vanasi: [NX, AY - 0.03, 0.2], flans_baglantisi: [GB + 0.02, AY + 0.09, 0.09], boru_destegi: [-DX, 0.4, 0.03], isim_plakasi: [-0.56, AY, BR + 0.035], pk_etiketi: [0.44, AY, BR + 0.03]
}
// Yalnız öne bakan parçalar: kamera arkadaysa nokta soluk
const on = [0, 0, 1]
const YON = { giris_manometresi: on, cikis_manometresi: on, akis_oku: on, numune_vanasi: on, isim_plakasi: on, pk_etiketi: on }
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı) ----
const VENTURI = '<path class="cz dolu" d="M10 34H26L44 43H56L74 34H90V66H74L56 57H44L26 66H10Z"/><rect class="cz koyu" x="8" y="28" width="6" height="44"/><rect class="cz koyu" x="86" y="28" width="6" height="44"/>'
const manometreCiz = kus => `<circle class="cz ak" cx="50" cy="46" r="34"/>${Array.from({ length: 9 }, (_, i) => { const a = rad(-135 + i * 33.75), s = Math.sin(a), c = Math.cos(a); return `<path class="cz ince" d="M${(50 + s * 26).toFixed(1)} ${(46 - c * 26).toFixed(1)}L${(50 + s * 31).toFixed(1)} ${(46 - c * 31).toFixed(1)}"/>` }).join('')}
    <circle cx="50" cy="46" r="3" fill="#2b2f34"/><rect class="cz koyu" x="45" y="80" width="10" height="12"/>${kus}`
const kelebekCiz = kus => `<rect class="cz dolu" x="6" y="58" width="24" height="18"/><rect class="cz dolu" x="70" y="58" width="24" height="18"/><rect class="cz koyu" x="30" y="50" width="7" height="34"/><rect class="cz koyu" x="63" y="50" width="7" height="34"/>
    <rect class="cz dolu" x="37" y="52" width="26" height="30" rx="2"/><rect class="cz koyu" x="46" y="36" width="8" height="16"/>${kus}`
const CIZIM = {
  govde: `${VENTURI}<rect class="cz koyu" x="46" y="24" width="8" height="19"/><path class="kus" d="M58 46L64 51L59 54L68 60"/>${damla(60, 76)}${damla(68, 86)}`,
  olcu_orifisi: `<rect class="cz dolu" x="36" y="6" width="28" height="34"/><rect class="cz dolu" x="36" y="60" width="28" height="34"/><rect class="cz koyu" x="24" y="36" width="52" height="9"/><rect class="cz koyu" x="24" y="55" width="52" height="9"/>
    <path class="cz ak" d="M24 46H44V54H24ZM56 46H92V54H56Z"/><path class="kus dolu" d="M44 45q5 1 6 5q-1 4-6 5Z"/><path class="kus" d="M44 28L50 36L56 28" /><text class="olcu k" x="82" y="70">Ø ?</text>`,
  konsantre_cek_valfi: `<rect class="cz dolu" x="38" y="6" width="24" height="16"/><rect class="cz dolu" x="38" y="78" width="24" height="16"/><path class="cz koyu" d="M30 22H70V78H30Z"/><path class="cz ak" d="M38 30H62V70H38Z"/><path class="cz" d="M40 40L60 52"/><path class="cz ince" d="M50 32V40"/>
    <path class="kus" d="M50 68V48M43 55L50 47L57 55"/>`,
  konsantre_vanasi: `<rect class="cz dolu" x="44" y="6" width="12" height="88"/><path class="cz koyu" d="M34 36H66V66H34Z"/><circle class="cz dolu" cx="50" cy="51" r="11"/><rect class="cz koyu" x="46" y="47" width="40" height="8" rx="3"/><path class="kus" d="M74 40V18M67 25L74 17L81 25"/><text class="olcu k" x="76" y="74">KAPALI</text>`,
  konsantre_hatti: `<path class="cz dolu" d="M14 90V30Q14 14 30 14H90V28H34Q28 28 28 34V90Z"/><rect class="cz koyu" x="10" y="58" width="22" height="7"/><rect class="cz koyu" x="60" y="10" width="7" height="22"/>${damla(64, 44)}${damla(70, 56)}<path class="kus" d="M54 36Q62 41 74 36"/>`,
  yikama_baglantisi: `<rect class="cz dolu" x="6" y="62" width="88" height="14"/><rect class="cz dolu" x="44" y="46" width="12" height="16"/><circle class="cz koyu" cx="50" cy="40" r="10"/><rect class="cz koyu" x="46" y="36" width="32" height="7" rx="3"/><rect class="cz dolu" x="44" y="20" width="12" height="11"/>
    <rect class="kus" x="38" y="8" width="24" height="11" rx="2" stroke-dasharray="3 2"/><circle class="kus dolu" cx="26" cy="70" r="2.6"/><circle class="kus dolu" cx="34" cy="68" r="2"/><circle class="kus dolu" cx="70" cy="70" r="2.4"/>`,
  giris_vanasi: kelebekCiz(`<rect class="cz koyu" x="46" y="28" width="44" height="7" rx="3"/><path class="kus" d="M34 22A20 20 0 0 1 58 14M52 8L59 14L53 20"/>`),
  cikis_vanasi: kelebekCiz(`<rect class="cz koyu" x="46" y="28" width="44" height="7" rx="3"/>${damla(34, 90)}${damla(66, 92)}<rect class="kus" x="16" y="18" width="16" height="13" rx="2" stroke-dasharray="3 2"/><path class="kus" d="M19 18v-4a5 5 0 0 1 10 0v4" stroke-dasharray="3 2"/>`),
  giris_manometresi: manometreCiz('<path class="cz" d="M50 46L33 63"/><path class="kus" d="M62 16L57 30L65 38L59 52M57 30L46 27"/>'),
  cikis_manometresi: manometreCiz('<path class="kus" d="M50 46L30 38M34 33L29 38L34 43"/><text class="olcu k" x="50" y="70">DÜŞÜK</text>'),
  akis_oku: `<rect class="cz dolu" x="6" y="34" width="88" height="32"/><path class="kus" d="M20 45H60V38L80 50L60 62V55H20Z" stroke-dasharray="4 3"/><text class="olcu k" x="50" y="84">OK YOK</text>`,
  numune_vanasi: `<rect class="cz dolu" x="6" y="18" width="30" height="14"/><circle class="cz koyu" cx="46" cy="25" r="11"/><path class="cz" d="M46 14V8M34 8H58"/><path class="cz dolu" d="M57 20H68Q76 20 76 28V44H66V32Q66 30 64 30H57Z"/><path class="cz ak" d="M58 60H84L80 92H62Z"/>${damla(71, 54)}<path class="kus" d="M61 78H81" stroke-dasharray="3 2"/>`,
  flans_baglantisi: `<rect class="cz dolu" x="4" y="32" width="38" height="36"/><rect class="cz dolu" x="58" y="32" width="38" height="36"/><rect class="cz koyu" x="38" y="16" width="10" height="68"/><rect class="cz koyu" x="52" y="16" width="10" height="68"/><rect class="cz ak" x="30" y="22" width="40" height="8"/>
    <path class="kus" d="M50 16V84"/><rect class="kus" x="30" y="70" width="40" height="8" stroke-dasharray="3 2"/>${damla(50, 94)}`,
  boru_destegi: `<circle class="cz dolu" cx="50" cy="28" r="17"/><path class="cz" d="M29 28A21 21 0 0 1 71 28V42"/><path class="cz koyu" d="M26 42H74V50H26Z"/><rect class="cz koyu" x="44" y="50" width="12" height="34"/><rect class="cz koyu" x="28" y="84" width="44" height="7"/><path class="kus" d="M29 28V48" stroke-dasharray="3 2"/><path class="kus" d="M12 44l9 9M21 44l-9 9"/>`,
  isim_plakasi: `<rect class="cz dolu" x="14" y="24" width="72" height="52" rx="3"/><path class="cz ince" d="M26 36H74M26 60H74M30 67H70"/><text class="olcu" x="50" y="52">%3 · DN</text><path class="kus" d="M24 72L40 30M38 74L56 28M54 74L72 28M70 72L78 52" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (kırmızı su hattı, bronz oranlayıcı, paslanmaz konsantre hattı) ----
const malzemeler = mat => ({
  boru: mat('#b3231f', 0.3, 0.4), bronz: mat('#b9803a', 0.75, 0.36), pirinc: mat('#c99a35', 1, 0.28), celik: mat('#c3c9cf', 0.85, 0.28), ayak: mat('#3d4248', 0.45, 0.5), vana: mat('#3f5f80', 0.3, 0.45),
  cinko: mat('#b9bfc6', 0.9, 0.3), krom: mat('#dfe3e8', 1, 0.15), siyah: mat('#1c1e21', 0.1, 0.6), kol: mat('#f2b200', 0.1, 0.45), beyaz: mat('#f7f8f9', 0.05, 0.5)
})

// Eksen boyunca silindir: xs = x yönünde, ys = dikey, zs = öne doğru
const xs = (r, x0, x1, y, z, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, x1 - x0, n).rotateZ(Math.PI / 2), m, [(x0 + x1) / 2, y, z])
const ys = (r, y0, y1, x, z, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, y1 - y0, n), m, [x, (y0 + y1) / 2, z])
const zs = (r, z0, z1, x, y, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, z1 - z0, n).rotateX(Math.PI / 2), m, [x, y, (z0 + z1) / 2])
const dokulu = (map, ek = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.5, ...ek })

function modelKur(model, sahneEkle, M) {
  // sahne.js ışımayı yalnız ışığı olan malzemede değiştirir: kırmızı parçalar seçilince de fark edilsin diye görünmeyecek kadar küçük ışık
  const ekle = (ad, ...nesneler) => {
    if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && !m.material.emissive.getHex()) m.material.emissive.set('#010000') })
    sahneEkle(ad, ...nesneler)
  }
  const dirsek = (x, y, z, r, m) => mesh(new THREE.SphereGeometry(r, 16, 12), m, [x, y, z])
  // Küresel vana: orijinde, akış ekseni y; kol +z yüzünde, açıkken boruya paralel
  const vana = (x, y, z, r, don) => {
    const g = new THREE.Group(); g.position.set(x, y, z); if (don) g.rotation.set(...don)
    g.add(mesh(new THREE.SphereGeometry(r * 1.6, 18, 12), M.pirinc), ys(r * 1.4, -r * 2.2, -r * 1.1, 0, 0, M.pirinc, 6), ys(r * 1.4, r * 1.1, r * 2.2, 0, 0, M.pirinc, 6),
      zs(r * 0.35, r * 1.4, r * 2.2, 0, 0, M.krom, 8), mesh(yb(r * 0.9, r * 5, r * 0.4, r * 0.18), M.kol, [0, r * 1.8, r * 2.3]))
    return g
  }
  const FR = BR + 0.055 // flanş yarıçapı

  // ---- Oranlayıcı gövdesi: daralan / genişleyen venturi (bronz), uç flanşları, boğazda konsantre ağzı ----
  const kesit = [[0.001, -GB], [FR, -GB], [FR, -GB + 0.02], [0.092, -GB + 0.022], [0.092, -0.24], [0.052, -0.07], [0.052, 0.05], [0.092, 0.26], [0.092, GB - 0.022], [FR, GB - 0.02], [FR, GB], [0.001, GB]]
  ekle('govde', mesh(new THREE.LatheGeometry(kesit.map(k => new THREE.Vector2(...k)), 48).rotateZ(-Math.PI / 2), M.bronz, [0, AY, 0]), xs(0.068, -0.05, 0.05, AY, 0, M.bronz, 32),
    ys(0.036, AY + 0.03, OY - 0.022, 0, 0, M.bronz), ys(0.07, OY - 0.022, OY - 0.006, 0, 0, M.bronz, 28))

  // ---- Su hattı: iki yanda boru + karşı flanşlar; oranlayıcı flanş bağlantıları conta ve cıvatalarıyla ----
  for (const s of [-1, 1]) {
    const X = (a, b) => s > 0 ? [a, b] : [-b, -a]
    ekle(null, xs(BR, ...X(GB + 0.02, VX - 0.04), AY, 0, M.boru, 28), xs(BR, ...X(VX + 0.04, 1.3), AY, 0, M.boru, 28), xs(FR, ...X(VX - 0.045, VX - 0.026), AY, 0, M.boru, 32), xs(FR, ...X(VX + 0.026, VX + 0.045), AY, 0, M.boru, 32), xs(FR, ...X(1.28, 1.3), AY, 0, M.boru, 32))
    const f = [xs(FR - 0.004, ...X(GB, GB + 0.004), AY, 0, M.siyah, 32), xs(FR, ...X(GB + 0.004, GB + 0.024), AY, 0, M.boru, 32)]
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; f.push(xs(0.011, ...X(GB - 0.034, GB + 0.038), AY + Math.sin(a) * 0.11, Math.cos(a) * 0.11, M.cinko, 6)) }
    ekle('flans_baglantisi', ...f)
    // Kelebek vana: gövde, boyun, konum segmanı, kol (boruya paralel = açık)
    ekle(s < 0 ? 'giris_vanasi' : 'cikis_vanasi', xs(FR - 0.012, ...X(VX - 0.026, VX + 0.026), AY, 0, M.vana, 32), ys(0.018, AY + 0.1, AY + 0.17, s * VX, 0, M.vana, 14), ys(0.045, AY + 0.155, AY + 0.165, s * VX, 0, M.celik, 24),
      mesh(yb(0.25, 0.016, 0.028, 0.006), M.kol, [s * (VX + 0.09), AY + 0.178, 0]))
    // Boru desteği: taban, dikme, yatak, U kelepçe
    ekle('boru_destegi', mesh(yb(0.2, 0.014, 0.2, 0.004), M.ayak, [s * DX, 0.007, 0]), ys(0.028, 0.014, AY - BR - 0.02, s * DX, 0, M.ayak), mesh(yb(0.06, 0.02, 0.22, 0.004), M.ayak, [s * DX, AY - BR - 0.01, 0]),
      mesh(new THREE.TorusGeometry(BR + 0.007, 0.007, 8, 32, Math.PI).rotateY(Math.PI / 2), M.cinko, [s * DX, AY, 0]), ...[-1, 1].map(k => ys(0.007, AY - BR - 0.035, AY, s * DX, k * (BR + 0.007), M.cinko, 8)),
      ...[-0.075, 0.075].map(z => ys(0.013, 0.014, 0.028, s * DX + 0.07, z, M.cinko, 6)), ...[-0.075, 0.075].map(z => ys(0.013, 0.014, 0.028, s * DX - 0.07, z, M.cinko, 6)))
  }

  // ---- Konsantre hattı (boğazın üstünden yukarı): ölçü orifisi, çek valf, vana, dirsek, arkaya giden kol, zemine inen boru ----
  const KR = 0.028
  ekle('olcu_orifisi', ys(0.062, OY - 0.006, OY + 0.006, 0, 0, M.celik, 28), mesh(yb(0.1, 0.01, 0.035, 0.003), M.celik, [0.09, OY, 0]), // plaka ve dışarı taşan ölçü dili
    ys(0.07, OY + 0.006, OY + 0.022, 0, 0, M.celik, 28), ...[0, 1, 2, 3].map(i => { const a = (i + 0.5) * Math.PI / 2; return ys(0.008, OY - 0.036, OY + 0.036, Math.cos(a) * 0.054, Math.sin(a) * 0.054, M.cinko, 6) }))
  ekle('konsantre_cek_valfi', ys(0.036, CY - 0.055, CY - 0.03, 0, 0, M.pirinc, 6), mesh(new THREE.SphereGeometry(0.05, 20, 14).scale(1, 1.05, 1), M.pirinc, [0, CY + 0.015, 0]), ys(0.036, CY + 0.055, CY + 0.08, 0, 0, M.pirinc, 6),
    zs(0.03, 0.03, 0.062, 0, CY + 0.015, M.pirinc, 6))
  ekle('konsantre_vanasi', vana(0, KY, 0, KR))
  ekle('konsantre_hatti', ys(KR, OY + 0.02, CY - 0.05, 0, 0, M.celik), ys(KR, CY + 0.07, KY - 0.05, 0, 0, M.celik), ys(KR, KY + 0.05, TY, 0, 0, M.celik), dirsek(0, TY, 0, KR * 1.08, M.celik), zs(KR, KZ, 0, 0, TY, M.celik),
    dirsek(0, TY, KZ, KR * 1.08, M.celik), ys(KR, 0.015, TY, 0, KZ, M.celik), ys(0.07, 0, 0.015, 0, KZ, M.celik, 28), ys(0.055, 1.0, 1.014, 0, KZ, M.celik, 24), ys(0.055, 1.018, 1.032, 0, KZ, M.celik, 24))
  // Yıkama bağlantısı: yatay koldan yana çıkan küçük vana + kapaklı hortum ağzı
  ekle('yikama_baglantisi', xs(0.016, 0, 0.1, TY, -0.32, M.pirinc, 14), vana(0.13, TY, -0.32, 0.018, [0, 0, -Math.PI / 2]), xs(0.02, 0.165, 0.2, TY, -0.32, M.pirinc, 16), xs(0.027, 0.2, 0.225, TY, -0.32, M.siyah, 16))

  // ---- Manometreler: giriş 8 bar, çıkış 6 bar (yalnız öne bakar) ----
  const kadran = deger => tuvalDoku(256, 256, (c, w) => {
    const m = w / 2, a = v => rad(-135 + v / 16 * 270), cizgi = (v, r0, r1, renk, k) => { c.strokeStyle = renk; c.lineWidth = k; c.beginPath(); c.moveTo(m + Math.sin(a(v)) * r0, m - Math.cos(a(v)) * r0); c.lineTo(m + Math.sin(a(v)) * r1, m - Math.cos(a(v)) * r1); c.stroke() }
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, w)
    for (let v = 0; v <= 16; v++) cizgi(v, v % 2 ? 102 : 92, 114, '#1f2328', v % 2 ? 3 : 5)
    c.fillStyle = '#1f2328'; c.font = '700 22px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'
    for (let v = 0; v <= 16; v += 4) c.fillText(v, m + Math.sin(a(v)) * 72, m - Math.cos(a(v)) * 72)
    c.fillText('bar', m, m + 52); cizgi(12, 88, 122, '#d32f2f', 9); cizgi(deger, -16, 98, '#1f2328', 6)
    c.beginPath(); c.arc(m, m, 11, 0, Math.PI * 2); c.fill()
  })
  for (const [ad, x, v] of [['giris_manometresi', -MX, 8], ['cikis_manometresi', MX, 6]]) {
    const y = AY + 0.27
    ekle(ad, ys(0.02, AY + BR - 0.01, AY + BR + 0.02, x, 0, M.boru, 14), ys(0.011, AY + BR + 0.02, y - 0.06, x, 0, M.pirinc, 10), mesh(new THREE.SphereGeometry(0.02, 14, 10), M.pirinc, [x, AY + 0.14, 0]), mesh(yb(0.012, 0.045, 0.008, 0.003), M.kol, [x, AY + 0.155, 0.026]),
      zs(0.075, -0.022, 0.022, x, y, M.siyah, 32), mesh(new THREE.TorusGeometry(0.073, 0.006, 8, 40), M.krom, [x, y, 0.023]), mesh(new THREE.CircleGeometry(0.07, 40), dokulu(kadran(v)), [x, y, 0.0235]))
  }

  // ---- Akış yönü oku: gövdenin önünde braketli levha (su girişinden çözelti çıkışına) ----
  const ok = tuvalDoku(512, 144, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#1565c0'; c.beginPath(); c.moveTo(24, 44); c.lineTo(400, 44); c.lineTo(400, 16); c.lineTo(490, 72); c.lineTo(400, 128); c.lineTo(400, 100); c.lineTo(24, 100); c.closePath(); c.fill()
    c.fillStyle = '#ffffff'; c.font = '800 40px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('AKIŞ YÖNÜ', 215, 74, 340)
  })
  for (const x of [-0.1, 0.1]) ekle(null, zs(0.007, 0.03, 0.128, x, AY, M.cinko, 8))
  ekle('akis_oku', mesh(yb(0.36, 0.104, 0.006, 0.002), M.cinko, [0, AY, 0.131]), mesh(new THREE.PlaneGeometry(0.354, 0.0995), dokulu(ok), [0, AY, 0.1345]))

  // ---- Numune alma: çözelti tarafında öne çıkan küçük vana, aşağı dönen musluk ağzı ----
  const NY = AY - 0.03
  ekle('numune_vanasi', zs(0.014, BR - 0.02, 0.15, NX, NY, M.pirinc, 14), vana(NX, NY, 0.18, 0.017, [Math.PI / 2, 0, Math.PI / 2]), zs(0.012, 0.21, 0.25, NX, NY, M.pirinc, 12), dirsek(NX, NY, 0.25, 0.014, M.pirinc), ys(0.012, NY - 0.07, NY, NX, 0.25, M.pirinc, 12))

  // ---- Etiket plakası (boruya kelepçeli) ve periyodik kontrol etiketi ----
  const plaka = tuvalDoku(384, 256, (c, w, h) => {
    c.fillStyle = '#cdd2d7'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a4f55'; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8)
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 34px Segoe UI, Arial'; c.fillText('KÖPÜK ORANLAYICI', w / 2, 54, w - 40); c.fillRect(24, 70, w - 48, 3)
    c.font = '800 44px Segoe UI, Arial'; c.fillText('DN 150 · %3', w / 2, 126, w - 40)
    c.font = '600 26px Segoe UI, Arial'; c.fillText('300 – 5000 L/dk · PN 16', w / 2, 172, w - 40); c.fillText('Seri no KO-0312 · 2021', w / 2, 212, w - 40)
  })
  ekle(null, zs(0.007, BR - 0.01, BR + 0.022, -0.63, AY, M.cinko, 8), zs(0.007, BR - 0.01, BR + 0.022, -0.49, AY, M.cinko, 8))
  ekle('isim_plakasi', mesh(yb(0.21, 0.14, 0.005, 0.002), M.cinko, [-0.56, AY, BR + 0.024]), mesh(new THREE.PlaneGeometry(0.204, 0.136), dokulu(plaka, { metalness: 0.3 }), [-0.56, AY, BR + 0.0275]))
  ekle('pk_etiketi', zs(0.05, BR - 0.01, BR + 0.018, 0.44, AY, M.beyaz, 28), mesh(new THREE.CircleGeometry(0.049, 28), dokulu(pkDoku()), [0.44, AY, BR + 0.019]))
}

export default {
  ADLAR: MODEL_PARCALARI['kopuk-oranlayici'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.2, platform: { r: [1.45, 1.49], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
