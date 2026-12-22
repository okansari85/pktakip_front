// Hidrofor (iki pompalı paket hidrofor grubu) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\hidrofor-bulgu-3b.html.
// Model: x sağa (pompalar yan yana, tank sağda), z öne (basma kollektörü önde, emme kollektörü ve pano arkada), y yukarı; ölçüler metre.
// Taslaktan farkı: dört titreşim takozu, iki pompa, iki motor, iki çek valf ve dört küresel vana (emme + basma) da işaretli parça (taslakta yalnız sol pompanınkiler).
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): manometre 4,2 bar ve camı sağlam, ventil çıkışı açık, kablolar bağlı.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb } from './yardimci'

// Hidrofor grubu ölçüleri (m): x = sağa (pompalar yan yana), y = yukarı, z = öne
const P1 = -0.2, P2 = 0.2 // pompa eksenleri
const AG = 0.2 // pompa emme / basma ağızlarının ve kollektörlerin yüksekliği
const EZ = -0.26, BZ = 0.32 // emme kollektörü arkada, basma kollektörü önde
const TX = 0.84, TZ = 0, TR = 0.21 // membranlı tank ekseni ve yarıçapı
const EVX = 0.62 // emniyet ventilinin x'i (tank bağlantı borusu üstünde)
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
// Pompa, motor, çek valf, vana ve takozda nokta sol pompanın / sol ön takozun üstünde (bulguda hangisi olduğu bilinmiyor).
const NOKTA = {
  membranli_tank: [TX, 1.05, TZ], manometre: [0, 0.42, BZ + 0.025], emniyet_ventili: [EVX + 0.05, 0.31, BZ], kuru_calisma: [0.38, 0.37, EZ + 0.022],
  topraklama: [-0.44, 0.07, 0.285], kumanda_panosu: [0, 0.86, -0.245],
  pompa: [P1, 0.39, 0.058], motor: [P1, 0.9, 0.12], cek_valf: [P1, AG + 0.033, 0.152], vana: [P1, AG + 0.059, 0.26], emme_kollektoru: [-0.45, AG + 0.04, EZ],
  basma_kollektoru: [0.1, AG, BZ + 0.04], basinc_salteri: [-0.36, 0.39, BZ + 0.024], titresim_takozu: [-0.52, 0.015, 0.272],
  pk_etiketi: [TX + (TR + 0.003) * Math.sin(rad(35)), 0.8, TZ + (TR + 0.003) * Math.cos(rad(35))]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const vanaCiz = kus => `<rect class="cz dolu" x="10" y="54" width="80" height="12"/><path class="cz koyu" d="M34 50h32v20H34Z"/><circle class="cz dolu" cx="50" cy="60" r="11"/>
    <path class="cz" d="M50 49V40"/><rect class="cz koyu" x="46" y="34" width="38" height="7" rx="3"/>${kus}`
const CIZIM = {
  pompa: `<rect class="cz koyu" x="28" y="84" width="44" height="8"/><rect class="cz koyu" x="36" y="68" width="28" height="16"/><rect class="cz dolu" x="12" y="72" width="24" height="9"/><rect class="cz dolu" x="64" y="72" width="24" height="9"/>
    <rect class="cz dolu" x="38" y="22" width="24" height="46"/><path class="cz ince" d="M38 34H62M38 45H62M38 56H62"/><rect class="cz koyu" x="35" y="12" width="30" height="10"/>
    ${damla(68, 18)}${damla(74, 28)}<path class="kus" d="M65 14q8 2 8 10" stroke-dasharray="3 2"/>`,
  motor: `<rect class="cz koyu" x="30" y="84" width="40" height="6"/><rect class="cz dolu" x="28" y="30" width="44" height="54" rx="4"/><path class="cz ince" d="M28 44H72M28 56H72M28 68H72"/>
    <path class="cz dolu" d="M32 30V18Q50 10 68 18V30Z"/><rect class="kus" x="72" y="48" width="16" height="16" stroke-dasharray="3 2"/><path class="kus" d="M76 52l8 8M84 52l-8 8"/>`,
  emme_kollektoru: `<rect class="cz dolu" x="6" y="52" width="88" height="20" rx="3"/><rect class="cz dolu" x="26" y="26" width="10" height="26"/><rect class="cz dolu" x="64" y="26" width="10" height="26"/>
    <rect class="cz koyu" x="2" y="48" width="6" height="28"/><rect class="cz koyu" x="92" y="48" width="6" height="28"/>
    <circle class="kus dolu" cx="44" cy="62" r="2.6"/><circle class="kus dolu" cx="52" cy="66" r="2"/><path class="kus" d="M38 56H58V70H38Z" stroke-dasharray="3 2"/>`,
  basma_kollektoru: `<rect class="cz dolu" x="6" y="40" width="88" height="20" rx="3"/><rect class="cz dolu" x="24" y="60" width="10" height="24"/><rect class="cz dolu" x="66" y="60" width="10" height="24"/>
    <rect class="cz dolu" x="46" y="22" width="8" height="18"/><circle class="cz" cx="50" cy="16" r="8" fill="#fff"/><rect class="cz koyu" x="2" y="36" width="6" height="28"/>
    ${damla(72, 92)}<path class="kus" d="M62 62H80" stroke-dasharray="3 2"/>`,
  vana: vanaCiz(`${damla(30, 78)}${damla(70, 82)}`),
  cek_valf: `<rect class="cz dolu" x="8" y="42" width="84" height="16"/><path class="cz koyu" d="M28 34h44v32H28Z"/><path class="cz" d="M36 50H60M54 44l7 6-7 6"/>
    <path class="kus" d="M70 80H32M40 73l-8 7 8 7"/><path class="kus" d="M44 20l12 12M56 20l-12 12"/>`,
  manometre: `<circle class="cz" cx="50" cy="44" r="32" fill="#fff"/>${Array.from({ length: 6 }, (_, i) => { const a = rad(-135 + i * 54), s = Math.sin(a), c = Math.cos(a); return `<path class="cz ince" d="M${50 + s * 24} ${44 - c * 24}L${50 + s * 29} ${44 - c * 29}"/>` }).join('')}
    <path class="cz" d="M50 44L${50 + Math.sin(rad(-135)) * 22} ${44 - Math.cos(rad(-135)) * 22}" stroke-width="2.6"/><circle cx="50" cy="44" r="3" fill="#2b2f34"/><rect class="cz koyu" x="45" y="76" width="10" height="14"/>
    <path class="kus" d="M62 18L68 34L64 44M68 34L78 38"/><text class="olcu k" x="30" y="66">0</text>`,
  basinc_salteri: `<rect class="cz koyu" x="46" y="78" width="8" height="14"/><rect class="cz koyu" x="42" y="72" width="16" height="6"/><rect class="cz dolu" x="40" y="36" width="20" height="36" rx="3"/>
    <rect class="cz koyu" x="34" y="18" width="32" height="18" rx="4"/><path class="cz" d="M66 26H78"/><path class="kus" d="M78 26q8 0 8 10l-4 4 6 4"/>`,
  membranli_tank: `<path class="cz dolu" d="M30 30Q30 16 50 16Q70 16 70 30V76Q70 90 50 90Q30 90 30 76Z" fill="#cfe0f2"/><path class="cz kesik" d="M30 48Q50 62 70 48"/>
    <rect class="cz koyu" x="46" y="8" width="8" height="8"/><text class="olcu k" x="78" y="12">0,5</text><path class="kus" d="M50 26V40M45 35l5 5 5-5"/>`,
  emniyet_ventili: `<rect class="cz koyu" x="40" y="80" width="20" height="10"/><rect class="cz dolu" x="36" y="56" width="28" height="24" rx="3"/><rect class="cz dolu" x="64" y="62" width="14" height="10"/>
    <rect class="kus dolu" x="78" y="60" width="8" height="14"/><path class="cz dolu" d="M40 56L44 30H56L60 56Z"/><rect class="cz koyu" x="44" y="22" width="12" height="8"/>
    <path class="kus" d="M76 44l10 10M86 44l-10 10"/>`,
  kumanda_panosu: `<rect class="cz dolu" x="20" y="10" width="60" height="80" rx="4"/><rect x="34" y="20" width="32" height="16" fill="#0f2a1d" stroke="#2b2f34" stroke-width="1.6"/>
    <rect class="cz" x="38" y="54" width="24" height="24" fill="#f2b200"/><circle class="cz" cx="50" cy="66" r="8" fill="#b71c1c"/><circle class="kus" cx="50" cy="66" r="16" stroke-dasharray="3 2.5"/><path class="kus" d="M70 52l10 10M80 52l-10 10"/>`,
  kuru_calisma: `<rect class="cz dolu" x="8" y="72" width="84" height="16" rx="3"/><rect class="cz dolu" x="45" y="56" width="10" height="16"/><rect class="cz koyu" x="42" y="50" width="16" height="6"/>
    <rect class="cz dolu" x="44" y="30" width="12" height="20"/><rect class="cz" x="40" y="16" width="20" height="14" rx="3" fill="#2f6fb3"/><path class="cz" d="M60 22H68"/>
    <path class="kus" d="M74 22q10 4 8 18q-2 8 4 14" stroke-dasharray="3 2.5"/><path class="kus" d="M68 16l6 6-6 6"/>`,
  titresim_takozu: `<rect class="cz koyu" x="14" y="16" width="72" height="12"/><rect class="cz" x="30" y="28" width="40" height="8" fill="#cfd3d8"/><path class="cz" d="M32 36H68L72 70H28Z" fill="#3a3d42"/>
    <rect class="cz" x="24" y="70" width="52" height="8" fill="#cfd3d8"/><path class="cz ince" d="M8 82H92"/><path class="kus" d="M40 42L46 50L42 56L50 64"/>`,
  topraklama: `<rect class="cz koyu" x="40" y="8" width="20" height="8"/><path class="cz" d="M50 16V40"/><path class="cz" d="M30 74H70M36 82H64M43 90H57" stroke="#2b2f34"/>
    <path class="kus" d="M50 46V68" stroke-dasharray="3 3"/><path class="kus" d="M62 48l12 12M74 48l-12 12"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (paslanmaz pompa ve borular, gri motor, mavi tank, açık gri pano, koyu şasi) ----
const malzemeler = mat => ({
  paslanmaz: mat('#c9ced4', 0.85, 0.3), dokum: mat('#5d6670', 0.45, 0.5), motor: mat('#6b7782', 0.35, 0.45), fan: mat('#8a9097', 0.5, 0.4),
  sasi: mat('#3d4248', 0.45, 0.5), lastik: mat('#1c1e21', 0, 0.85), cinko: mat('#b9bfc6', 0.9, 0.3), krom: mat('#dfe3e8', 1, 0.15),
  tank: mat('#1f5fa8', 0.3, 0.4), dikis: mat('#1a5291', 0.4, 0.45), pano: mat('#d9dcdf', 0.2, 0.5), siyah: mat('#1c1e21', 0.1, 0.6),
  pirinc: mat('#c99a35', 1, 0.28), nikel: mat('#d5d9de', 1, 0.2), kol: mat('#c62828', 0.1, 0.45), sari: mat('#f2b200', 0.1, 0.45),
  mavi: mat('#2f6fb3', 0.1, 0.5), bakir: mat('#c27a3a', 1, 0.3), kablo: mat('#8fb83a', 0, 0.6), cam: mat('#ffffff', 0, 0.05, { transparent: true, opacity: 0.18 }),
  dugme: mat('#c62828', 0.1, 0.3, { emissive: '#7f0000', emissiveIntensity: 0.3 }),
  lambaYesil: mat('#2e9d48', 0.1, 0.4, { emissive: '#1b5e20', emissiveIntensity: 0.5 }), lambaKirmizi: mat('#8e1b1b', 0, 0.3)
})

// ---- Model yardımcıları (taslaktan; ortak olanlar yardimci.js'te) ----
// Eksen boyunca silindir (boru, flanş, gövde): xs = x yönünde, ys = dikey, zs = öne doğru
const xs = (r, x0, x1, y, z, m, n = 18) => mesh(new THREE.CylinderGeometry(r, r, x1 - x0, n).rotateZ(Math.PI / 2), m, [(x0 + x1) / 2, y, z])
const ys = (r, y0, y1, x, z, m, n = 18) => mesh(new THREE.CylinderGeometry(r, r, y1 - y0, n), m, [x, (y0 + y1) / 2, z])
const zs = (r, z0, z1, x, y, m, n = 18) => mesh(new THREE.CylinderGeometry(r, r, z1 - z0, n).rotateX(Math.PI / 2), m, [x, y, (z0 + z1) / 2])
const kablo = (noktalar, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(noktalar.map(p => V(...p))), 24, r, 6), m)
// Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (vurgu.isik). sahne.js yalnız ışığı (emissive) olan malzemeyi ışıttığı için
// anahtarlı parçaların ışıksız malzemelerine gözle görülmeyen bir ışık (#000001) verilir.
const isikli = ekle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && m.material.emissive && !m.material.emissive.getHex()) m.material.emissive.setHex(1) })
  ekle(ad, ...nesneler)
}

function modelKur(model, ekleAsil, M) {
  const ekle = isikli(ekleAsil)
  const dirsek = (p, r = 0.04, m = M.paslanmaz) => mesh(new THREE.SphereGeometry(r, 14, 10), m, p)
  // Küresel vana: gövde (x,y,z)'de, akış ekseni z; kol üstte, boruya paralel (açık)
  function vana(x, y, z) {
    const g = new THREE.Group(); g.position.set(x, y, z)
    g.add(mesh(new THREE.SphereGeometry(0.03, 14, 10), M.nikel))
    for (const k of [-0.034, 0.034]) g.add(zs(0.025, k - 0.012, k + 0.012, 0, 0, M.nikel, 6))
    g.add(ys(0.007, 0.025, 0.05, 0, 0, M.krom, 8))
    g.add(mesh(yb(0.018, 0.01, 0.11, 0.004), M.kol, [0, 0.054, 0.04]))
    return g
  }
  // Çek valf: akış ekseni z, pirinç gövde + altıgen uçlar + akış oku plakası
  function cekValf(x, y, z) {
    const g = new THREE.Group(); g.position.set(x, y, z)
    g.add(zs(0.03, -0.026, 0.026, 0, 0, M.pirinc, 16))
    for (const k of [-0.032, 0.032]) g.add(zs(0.026, k - 0.008, k + 0.008, 0, 0, M.pirinc, 6))
    g.add(mesh(yb(0.012, 0.006, 0.04, 0.002), M.nikel, [0, 0.03, 0]))
    return g
  }

  // ---- Şasi: iki boyuna profil + iki enine profil, köşelerde titreşim takozları ----
  ekle(null, mesh(yb(1.1, 0.07, 0.06, 0.008), M.sasi, [0, 0.07, -0.24]), mesh(yb(1.1, 0.07, 0.06, 0.008), M.sasi, [0, 0.07, 0.24]),
    mesh(yb(0.06, 0.07, 0.42, 0.008), M.sasi, [-0.52, 0.07, 0]), mesh(yb(0.06, 0.07, 0.42, 0.008), M.sasi, [0.52, 0.07, 0]),
    mesh(yb(0.2, 0.02, 0.42, 0.005), M.sasi, [P1, 0.095, 0]), mesh(yb(0.2, 0.02, 0.42, 0.005), M.sasi, [P2, 0.095, 0]))
  for (const [x, z] of [[-0.52, -0.24], [0.52, -0.24], [-0.52, 0.24], [0.52, 0.24]]) ekle('titresim_takozu', ys(0.032, 0, 0.03, x, z, M.lastik), ys(0.036, 0.03, 0.036, x, z, M.cinko))

  // ---- Pompalar (dikey çok kademeli, paslanmaz) + motorlar: P1 solda, P2 sağda ----
  for (const px of [P1, P2]) {
    ekle('pompa',
      mesh(yb(0.2, 0.03, 0.16, 0.006), M.dokum, [px, 0.12, 0]), ys(0.065, 0.135, 0.26, px, 0, M.dokum), // ayak + taban gövdesi
      zs(0.032, -0.1, 0.1, px, AG, M.dokum), zs(0.045, -0.106, -0.094, px, AG, M.dokum), zs(0.045, 0.094, 0.106, px, AG, M.dokum), // emme / basma ağzı + flanşlar
      ys(0.058, 0.26, 0.6, px, 0, M.paslanmaz, 24), ...[0.34, 0.43, 0.52].map(y => ys(0.06, y - 0.004, y + 0.004, px, 0, M.paslanmaz, 24)), // kademe gömleği
      ...[45, 135, 225, 315].map(a => ys(0.006, 0.135, 0.62, px + 0.075 * Math.sin(rad(a)), 0.075 * Math.cos(rad(a)), M.krom, 8)), // gergi cıvataları
      ys(0.07, 0.6, 0.66, px, 0, M.dokum), ys(0.05, 0.66, 0.75, px, 0, M.dokum)) // üst kafa + motor tabureti
    ekle('motor',
      ys(0.09, 0.75, 0.77, px, 0, M.motor, 24), ys(0.085, 0.77, 1.02, px, 0, M.motor, 24),
      ...[0.82, 0.88, 0.94].map(y => ys(0.088, y - 0.006, y + 0.006, px, 0, M.motor, 24)), // soğutma kanatları
      ys(0.08, 1.02, 1.1, px, 0, M.fan, 24), ys(0.06, 1.1, 1.104, px, 0, M.siyah, 20), // fan kapağı + ızgara
      mesh(yb(0.08, 0.07, 0.04, 0.006), M.motor, [px, 0.9, 0.1])) // klemens kutusu
    // Emme tarafı: ağızdan kollektöre boru + küresel vana
    ekle(null, zs(0.017, EZ, -0.106, px, AG, M.paslanmaz))
    ekle('vana', vana(px, AG, -0.165))
    // Basma tarafı: ağız -> çek valf -> küresel vana -> basma kollektörü
    ekle(null, zs(0.017, 0.106, BZ, px, AG, M.paslanmaz))
    ekle('cek_valf', cekValf(px, AG, 0.152))
    ekle('vana', vana(px, AG, 0.235))
  }

  // ---- Emme kollektörü (arkada): sağ uçta depodan gelen giriş flanşı, sol uç kör flanş ----
  ekle('emme_kollektoru', xs(0.04, -0.55, 0.58, AG, EZ, M.paslanmaz, 24), xs(0.058, -0.57, -0.55, AG, EZ, M.paslanmaz, 24), xs(0.058, 0.58, 0.6, AG, EZ, M.paslanmaz, 24),
    ...[P1, P2].map(px => zs(0.024, EZ, EZ + 0.05, px, AG, M.paslanmaz)), cubuk([-0.42, 0.105, EZ], [-0.42, AG - 0.04, EZ], 0.012, M.sasi), cubuk([0.42, 0.105, EZ], [0.42, AG - 0.04, EZ], 0.012, M.sasi))

  // ---- Basma kollektörü (önde): sol uçtan binaya çıkan yükselen boru + flanş, sağ uçtan tanka giden boru ----
  ekle('basma_kollektoru', xs(0.04, -0.5, 0.5, AG, BZ, M.paslanmaz, 24), xs(0.042, 0.48, 0.5, AG, BZ, M.paslanmaz, 24), dirsek([-0.5, AG, BZ]),
    ys(0.04, AG, 0.62, -0.5, BZ, M.paslanmaz, 24), ys(0.058, 0.62, 0.64, -0.5, BZ, M.paslanmaz, 24),
    ...[P1, P2].map(px => zs(0.024, BZ - 0.05, BZ, px, AG, M.paslanmaz)), cubuk([-0.3, 0.105, 0.27], [-0.3, AG - 0.04, BZ], 0.012, M.sasi), cubuk([0.3, 0.105, 0.27], [0.3, AG - 0.04, BZ], 0.012, M.sasi))
  // Tank bağlantı borusu: kollektörden sağa, tankın altında geri, tank dibine
  ekle(null, xs(0.02, 0.5, TX, AG, BZ, M.paslanmaz), dirsek([TX, AG, BZ], 0.024), zs(0.02, TZ, BZ, TX, AG, M.paslanmaz), dirsek([TX, AG, TZ], 0.024))

  // ---- Manometre (basma kollektörü üstünde, iki pompa arasında): yükseltme borusu, musluk, kadran (tuval, ibre 4,2 bar'da) ----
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
    const n = aci(4.2); c.lineWidth = 6; c.beginPath(); c.moveTo(m - Math.sin(n) * 16, m + Math.cos(n) * 16); c.lineTo(m + Math.sin(n) * 98, m - Math.cos(n) * 98); c.stroke()
    c.beginPath(); c.arc(m, m, 11, 0, Math.PI * 2); c.fill()
  })
  const MY = 0.42 // kadran merkezi yüksekliği
  ekle(null, ys(0.01, AG + 0.035, MY - 0.05, 0, BZ, M.paslanmaz, 10), mesh(new THREE.SphereGeometry(0.016, 10, 8), M.nikel, [0, 0.3, BZ]))
  ekle('manometre', zs(0.055, BZ - 0.02, BZ + 0.015, 0, MY, M.siyah, 28), mesh(new THREE.TorusGeometry(0.054, 0.005, 6, 32), M.krom, [0, MY, BZ + 0.016]),
    mesh(new THREE.CircleGeometry(0.05, 32), new THREE.MeshStandardMaterial({ map: kadran, roughness: 0.4 }), [0, MY, BZ + 0.0155]),
    ys(0.012, MY - 0.07, MY - 0.05, 0, BZ, M.pirinc, 6))
  ekle(null, mesh(new THREE.CircleGeometry(0.05, 32), M.cam, [0, MY, BZ + 0.018]))

  // ---- Basınç transmitteri (basma kollektörü üstünde, solda): paslanmaz gövde, başlık, kablo rakoru ----
  ekle('basinc_salteri', ys(0.01, AG + 0.035, 0.3, -0.36, BZ, M.paslanmaz, 10), ys(0.016, 0.29, 0.3, -0.36, BZ, M.paslanmaz, 6), ys(0.016, 0.3, 0.37, -0.36, BZ, M.paslanmaz, 16),
    ys(0.024, 0.37, 0.41, -0.36, BZ, M.siyah, 16), xs(0.008, -0.336, -0.31, 0.39, BZ, M.siyah, 8))

  // ---- Kuru çalışma koruma sensörü (emme kollektörü üstünde, sağda): gövde, mavi başlık, panoya giden kablo ----
  ekle('kuru_calisma', ys(0.01, AG + 0.035, 0.28, 0.38, EZ, M.paslanmaz, 10), ys(0.016, 0.28, 0.295, 0.38, EZ, M.paslanmaz, 6), ys(0.013, 0.295, 0.35, 0.38, EZ, M.paslanmaz, 14),
    ys(0.022, 0.35, 0.385, 0.38, EZ, M.mavi, 16), kablo([[0.402, 0.37, EZ], [0.44, 0.4, EZ - 0.02], [0.3, 0.55, -0.34], [0.13, 0.6, -0.36], [0.12, 0.68, -0.36]], 0.005, M.siyah))

  // ---- Membranlı basınç tankı (mavi, 100 L): tek parça döner gövde (bombeli alt ve üst), dikişler, 3 ayak, hava (ön basınç) ventili, isim plakası ----
  const KB = TR / 2, YA = 0.38, YU = 0.92 // bombe yüksekliği, silindirik gövdenin alt / üst dikişi
  const prof = []
  for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI / 2; prof.push(new THREE.Vector2(TR * Math.sin(t), YA - KB * Math.cos(t))) }
  for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI / 2; prof.push(new THREE.Vector2(TR * Math.cos(t), YU + KB * Math.sin(t))) }
  const TANK_UST = YU + KB, TANK_DIP = YA - KB
  const plakaDoku = tuvalDoku(320, 200, (c, w, h) => {
    c.fillStyle = '#cdd2d7'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a4f55'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { c.fillStyle = '#7b8189'; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill() }
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 24px Segoe UI, Arial'; c.fillText('MEMBRANLI TANK', w / 2, 44)
    c.fillRect(30, 56, w - 60, 2)
    c.font = '800 34px Segoe UI, Arial'; c.fillText('PS 10 bar / V 100 L', w / 2, 102)
    c.font = '600 19px Segoe UI, Arial'; c.fillText('Ön basınç 3 bar · TS -10 / +70 °C', w / 2, 138); c.fillText('Seri no MT-2021-0318 · 2021', w / 2, 168)
  })
  const tankAyak = a => [cubuk([TX + (TR - 0.01) * Math.sin(rad(a)), 0.42, TZ + (TR - 0.01) * Math.cos(rad(a))], [TX + (TR + 0.05) * Math.sin(rad(a)), 0.01, TZ + (TR + 0.05) * Math.cos(rad(a))], 0.012, M.sasi),
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.01, 12), M.sasi, [TX + (TR + 0.05) * Math.sin(rad(a)), 0.005, TZ + (TR + 0.05) * Math.cos(rad(a))])]
  ekle('membranli_tank', mesh(new THREE.LatheGeometry(prof, 48), M.tank, [TX, 0, TZ]),
    ...[YA, YU].map(y => mesh(new THREE.TorusGeometry(TR + 0.002, 0.005, 6, 48).rotateX(Math.PI / 2), M.dikis, [TX, y, TZ])),
    ys(0.03, TANK_DIP - 0.07, TANK_DIP + 0.01, TX, TZ, M.paslanmaz, 16), // alt bağlantı ağzı
    ys(0.022, TANK_UST - 0.01, TANK_UST + 0.02, TX, TZ, M.paslanmaz, 6), ys(0.014, TANK_UST + 0.02, TANK_UST + 0.05, TX, TZ, M.siyah, 12), // hava ventili + kapağı
    ...[60, 180, 300].flatMap(tankAyak),
    mesh(yb(0.17, 0.105, 0.006, 0.003), M.cinko, [TX, 0.62, TZ + TR + 0.004]),
    mesh(new THREE.PlaneGeometry(0.162, 0.1), new THREE.MeshStandardMaterial({ map: plakaDoku, roughness: 0.45, metalness: 0.4 }), [TX, 0.62, TZ + TR + 0.0075]))

  // ---- Emniyet ventili (tank bağlantı borusu üstünde, pirinç): T, gövde, yan tahliye ağzı (açık), bonnet, kapak ----
  ekle(null, ys(0.024, AG, AG + 0.04, EVX, BZ, M.paslanmaz, 14))
  ekle('emniyet_ventili', ys(0.026, AG + 0.04, AG + 0.06, EVX, BZ, M.pirinc, 6), ys(0.03, AG + 0.06, AG + 0.12, EVX, BZ, M.pirinc, 16),
    xs(0.015, EVX, EVX + 0.06, AG + 0.09, BZ, M.pirinc, 12), mesh(new THREE.CircleGeometry(0.01, 12), M.siyah, [EVX + 0.0605, AG + 0.09, BZ], [0, Math.PI / 2, 0]), // tahliye ağzı (açık uç)
    mesh(new THREE.CylinderGeometry(0.016, 0.026, 0.06, 16), M.pirinc, [EVX, AG + 0.15, BZ]), ys(0.018, AG + 0.18, AG + 0.2, EVX, BZ, M.pirinc, 6))

  // ---- Kumanda panosu (arkada, ayaklı sehpa üstünde): gövde, kapak, ekran (tuval), lambalar, acil stop, kablo rakorları ----
  const ekranDoku = tuvalDoku(240, 140, (c, w, h) => {
    c.fillStyle = '#0f2a1d'; c.fillRect(0, 0, w, h); c.fillStyle = '#5ee08a'; c.textAlign = 'center'
    c.font = '800 46px Segoe UI, Arial'; c.fillText('4,2 bar', w / 2, 62); c.font = '600 22px Segoe UI, Arial'; c.fillText('P1 42 Hz · P2 bekler', w / 2, 108)
  })
  ekle(null, ...[-0.17, 0.17].flatMap(x => [mesh(yb(0.04, 1.22, 0.04, 0.006), M.sasi, [x, 0.61, -0.47]), mesh(yb(0.1, 0.01, 0.1, 0.003), M.sasi, [x, 0.005, -0.47])]))
  ekle('kumanda_panosu', mesh(yb(0.44, 0.52, 0.16, 0.012), M.pano, [0, 0.96, -0.36]), mesh(yb(0.41, 0.49, 0.012, 0.006), M.pano, [0, 0.96, -0.276]),
    mesh(new THREE.PlaneGeometry(0.12, 0.07), new THREE.MeshStandardMaterial({ map: ekranDoku, roughness: 0.3 }), [0, 1.08, -0.2695]),
    zs(0.01, -0.272, -0.264, -0.1, 1.08, M.lambaYesil, 12), zs(0.01, -0.272, -0.264, 0.1, 1.08, M.lambaKirmizi, 12),
    mesh(yb(0.075, 0.075, 0.006, 0.003), M.sari, [0, 0.86, -0.268]), zs(0.012, -0.268, -0.252, 0, 0.86, M.siyah, 12), // acil stop: sarı plaka + gövde
    zs(0.024, -0.252, -0.24, 0, 0.86, M.dugme, 20), // kırmızı mantar başlık
    mesh(yb(0.016, 0.05, 0.012, 0.004), M.siyah, [0.17, 0.96, -0.266]), // kapak kolu
    ...[-0.12, 0, 0.12].map(x => ys(0.012, 0.68, 0.7, x, -0.36, M.siyah, 8)))

  // ---- Topraklama: şasi önündeki topraklama cıvatası + etiket, zemindeki bakır bara, baradan cıvataya bağlı yeşil-sarı iletken ----
  ekle('topraklama', mesh(yb(0.04, 0.04, 0.004, 0.003), M.sari, [-0.44, 0.07, 0.272]), zs(0.009, 0.272, 0.285, -0.44, 0.07, M.cinko, 6),
    mesh(yb(0.12, 0.012, 0.03, 0.003), M.bakir, [-0.74, 0.006, 0.22]), ...[-0.78, -0.7].map(x => ys(0.007, 0.012, 0.022, x, 0.22, M.cinko, 6)),
    kablo([[-0.72, 0.016, 0.22], [-0.65, 0.014, 0.3], [-0.55, 0.02, 0.305], [-0.47, 0.045, 0.295], [-0.44, 0.058, 0.282]], 0.006, M.kablo), mesh(new THREE.TorusGeometry(0.012, 0.003, 6, 12), M.bakir, [-0.44, 0.07, 0.279]))

  // ---- Periyodik kontrol etiketi: tank gövdesinde yuvarlak yeşil etiket ----
  const pk = mesh(new THREE.CircleGeometry(0.045, 24), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), NOKTA.pk_etiketi)
  pk.rotation.y = rad(35)
  ekle('pk_etiketi', pk)
}

export default {
  ADLAR: MODEL_PARCALARI.hidrofor, NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.2, platform: { r: [1.25, 1.28], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' }
}
