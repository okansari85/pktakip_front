// Köpük konsantre tankı (yatay, membranlı / bladder tip, TS EN 13565-2) 3B bulgu görünümü (sahne: sahne.js).
// Model: tank ekseni x (su girişi solda, membran flanşı sağda), y yukarı, önü +z; ölçüler metre.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const R = 0.42, AY = 0.8, L = 0.85 // tank yarıçapı, eksen yüksekliği, silindirik gövdenin yarı boyu
const UST = AY + R // tankın üst sırtı
const SUY = 1.62, SUX = -0.55, SUS = -1.4 // su giriş hattı: yatay kot, tank ağzı x, zemine inen kol x
const KY = 1.48, KX = 0.55, KS = 1.42 // konsantre çıkış hattı: yatay kot, tank ağzı x, zemine inen kol x
const GX = 0.72, GZ = 0.5 // seviye göstergesi
const rad = THREE.MathUtils.degToRad
// Gövde yüzeyinde bir nokta: aci = önden (+z) yukarı doğru derece
const C = (x, aci, r = R) => [x, AY + r * Math.sin(rad(aci)), r * Math.cos(rad(aci))]

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  govde: C(0.32, 20), membran_flansi: [L + 0.31, AY + 0.08, 0.06], ayak: [-0.5, 0.3, 0.2], ankraj: [0.56, 0.05, 0.37], su_girisi: [-1.0, SUY + 0.12, 0],
  konsantre_cikisi: [1.0, KY + 0.045, 0], emniyet_ventili: [0, UST + 0.26, 0.03], hava_alma: [-0.28, UST + 0.13, 0.02], dolum_vanasi: [0.28, UST + 0.13, 0.03],
  bosaltma_vanasi: [-0.25, 0.2, 0.32], seviye_gostergesi: [GX, AY, GZ + 0.02], manometre: [-0.74, SUY + 0.16, 0.025], isim_plakasi: [-0.52, AY + 0.02, R + 0.045],
  konsantre_etiketi: C(-0.1, 2, R + 0.004), topraklama: [-0.62, 0.05, 0.56], pk_etiketi: C(0.24, 0, R + 0.004)
}
// Yalnız tek yüze bakan parçalar: kamera bu yüzün gerisindeyse nokta arkada (soluk)
const on = [0, 0, 1]
const YON = { membran_flansi: [1, 0, 0], bosaltma_vanasi: on, seviye_gostergesi: on, manometre: on, isim_plakasi: on, konsantre_etiketi: on, topraklama: on, pk_etiketi: on, govde: on, ankraj: on }
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı) ----
const TANK = '<path class="cz dolu" d="M26 34H74Q88 34 88 52Q88 70 74 70H26Q12 70 12 52Q12 34 26 34Z"/>'
const vanaCiz = kus => `<rect class="cz dolu" x="10" y="54" width="80" height="12"/><path class="cz koyu" d="M34 50h32v20H34Z"/><circle class="cz dolu" cx="50" cy="60" r="11"/>
    <path class="cz" d="M50 49V40"/><rect class="cz koyu" x="46" y="34" width="38" height="7" rx="3"/>${kus}`
const CIZIM = {
  govde: `${TANK}<path class="cz kesik" d="M26 34V70M74 34V70"/><path class="cz koyu" d="M28 70h10v12H28ZM62 70h10v12H62Z"/>
    <path class="kus dolu" d="M40 48q5-3 8 1q3 5-2 7q-6 1-6-8Z"/><circle class="kus dolu" cx="56" cy="58" r="3"/><circle class="kus dolu" cx="62" cy="49" r="2"/><path class="kus" d="M34 42H68V64H34Z" stroke-dasharray="3 2.5"/>`,
  membran_flansi: `<circle class="cz koyu" cx="50" cy="50" r="36"/><circle class="cz dolu" cx="50" cy="50" r="22"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<circle class="cz" cx="${(50 + 29 * Math.cos(rad(a))).toFixed(1)}" cy="${(50 + 29 * Math.sin(rad(a))).toFixed(1)}" r="3.2" fill="#fff"/>`).join('')}
    <path class="kus" d="M38 44Q46 40 48 50T62 56"/>${damla(46, 80)}${damla(56, 88)}`,
  ayak: `<path class="cz dolu" d="M22 34A30 30 0 0 0 78 34L74 78H26Z"/><path class="cz ince" d="M50 53V78M34 48V78M66 48V78"/><rect class="cz koyu" x="16" y="78" width="68" height="8"/><path class="kus" d="M38 52L44 60L38 65L45 74"/>`,
  ankraj: `<path class="cz ince" d="M8 80H92"/><rect class="cz koyu" x="16" y="70" width="68" height="10"/><path class="cz dolu" d="M38 70V24H62V70Z"/>
    <rect class="cz ak" x="24" y="56" width="6" height="14"/><rect class="cz dolu" x="19" y="62" width="16" height="8"/><rect class="kus" x="67" y="62" width="16" height="8" stroke-dasharray="3 2"/><path class="kus" d="M71 50l7 7M78 50l-7 7"/>`,
  su_girisi: vanaCiz(`<path class="cz ince" d="M12 78H34M28 73l6 5-6 5"/><text class="olcu" x="22" y="48">SU</text><path class="kus" d="M58 76l12 12M70 76l-12 12"/>`),
  konsantre_cikisi: vanaCiz(`${damla(30, 78)}${damla(38, 88)}<path class="kus" d="M24 70Q32 75 42 71"/>`),
  emniyet_ventili: `<rect class="cz koyu" x="40" y="80" width="20" height="10"/><rect class="cz dolu" x="36" y="56" width="28" height="24" rx="3"/><rect class="cz dolu" x="64" y="62" width="16" height="10"/>
    <path class="cz dolu" d="M40 56L44 30H56L60 56Z"/><rect class="cz koyu" x="44" y="22" width="12" height="8"/><circle class="cz" cx="50" cy="15" r="6"/><circle class="kus" cx="30" cy="26" r="9" stroke-dasharray="3 2.5"/><path class="kus" d="M26 22l8 8M34 22l-8 8"/>`,
  hava_alma: `<path class="cz dolu" d="M10 90Q50 66 90 90Z"/><rect class="cz dolu" x="45" y="58" width="10" height="18"/><circle class="cz koyu" cx="50" cy="50" r="11"/><path class="cz" d="M50 39V32"/><rect class="cz koyu" x="46" y="26" width="34" height="7" rx="3"/>
    <path class="kus" d="M36 40q-5-5 0-10t0-10M26 44q-5-5 0-10t0-10"/>`,
  dolum_vanasi: `<path class="cz dolu" d="M10 92Q50 72 90 92Z"/><rect class="cz dolu" x="44" y="62" width="12" height="18"/><circle class="cz koyu" cx="50" cy="54" r="11"/><path class="cz" d="M61 54H84"/><rect class="cz dolu" x="44" y="32" width="12" height="12"/>
    <rect class="kus" x="36" y="16" width="28" height="13" rx="3" stroke-dasharray="3 2"/><path class="kus" d="M70 14l9 9M79 14l-9 9"/>`,
  bosaltma_vanasi: `<path class="cz dolu" d="M8 10Q50 34 92 10"/><rect class="cz dolu" x="44" y="22" width="12" height="22"/><circle class="cz koyu" cx="50" cy="54" r="12"/><path class="cz" d="M62 54H70"/><rect class="cz koyu" x="68" y="38" width="7" height="32" rx="3"/><rect class="cz dolu" x="44" y="66" width="12" height="9"/>${damla(50, 84)}${damla(50, 94)}`,
  seviye_gostergesi: `<rect class="cz koyu" x="38" y="10" width="24" height="10" rx="2"/><rect class="cz koyu" x="38" y="80" width="24" height="10" rx="2"/><rect class="cz ak" x="43" y="20" width="14" height="60"/><rect x="44.5" y="62" width="11" height="17" fill="#e0b040"/>
    <path class="cz ince" d="M64 26h8M64 38h5M64 50h8M64 62h5M64 74h8"/><path class="kus" d="M34 40H66M30 62H42"/><text class="olcu k" x="24" y="43">MİN</text>`,
  manometre: `<circle class="cz ak" cx="50" cy="46" r="34"/>${Array.from({ length: 9 }, (_, i) => { const a = rad(-135 + i * 33.75), s = Math.sin(a), c = Math.cos(a); return `<path class="cz ince" d="M${(50 + s * 26).toFixed(1)} ${(46 - c * 26).toFixed(1)}L${(50 + s * 31).toFixed(1)} ${(46 - c * 31).toFixed(1)}"/>` }).join('')}
    <path class="cz" d="M50 46L33 63"/><circle cx="50" cy="46" r="3" fill="#2b2f34"/><rect class="cz koyu" x="45" y="80" width="10" height="12"/><path class="kus" d="M62 16L57 30L65 38L59 52M57 30L46 27"/>`,
  isim_plakasi: `<rect class="cz dolu" x="14" y="24" width="72" height="52" rx="3"/><path class="cz ince" d="M26 36H74M26 60H74M30 67H70"/><text class="olcu" x="50" y="52">PS · V</text><path class="kus" d="M24 72L40 30M38 74L56 28M54 74L72 28M70 72L78 52" stroke-dasharray="3 2.5"/>`,
  konsantre_etiketi: `<rect class="cz ak" x="14" y="18" width="72" height="64" rx="3"/><rect x="16" y="20" width="68" height="14" fill="#f2b200"/><text class="olcu" x="50" y="50">KÖPÜK %3</text><path class="cz ince" d="M24 58H50"/><rect class="kus" x="24" y="64" width="52" height="11" stroke-dasharray="3 2"/><text class="olcu k" x="50" y="73">TARİH ?</text>`,
  topraklama: `<rect class="cz koyu" x="40" y="8" width="20" height="8"/><path class="cz" d="M50 16V52M30 52H70M36 62H64M43 72H57"/><path class="kus" d="M14 24Q28 44 44 36" stroke-dasharray="4 3"/><path class="kus" d="M68 78l12 12M80 78l-12 12"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (kırmızı tank ve su hattı, paslanmaz konsantre hattı, pirinç armatür) ----
const malzemeler = mat => ({
  tank: mat('#a8201e', 0.25, 0.42), dikis: mat('#8c1a18', 0.4, 0.5), boru: mat('#b3231f', 0.3, 0.4), celik: mat('#c3c9cf', 0.85, 0.28), ayak: mat('#3d4248', 0.45, 0.5),
  cinko: mat('#b9bfc6', 0.9, 0.3), pirinc: mat('#c99a35', 1, 0.28), krom: mat('#dfe3e8', 1, 0.15), siyah: mat('#1c1e21', 0.1, 0.6), kol: mat('#f2b200', 0.1, 0.45),
  kopuk: mat('#d79a24', 0, 0.35), beyaz: mat('#f4f5f6', 0.05, 0.5), bakir: mat('#c27a3a', 1, 0.3), cam: mat('#ffffff', 0, 0.05, { transparent: true, opacity: 0.22 })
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
  // Küresel vana: orijinde, akış ekseni y; kol açıkken boruya paralel, +z yüzünde
  const vana = (x, y, z, r, don, gm = M.pirinc) => {
    const g = new THREE.Group(); g.position.set(x, y, z); if (don) g.rotation.set(...don)
    g.add(mesh(new THREE.SphereGeometry(r * 1.6, 18, 12), gm), ys(r * 1.4, -r * 2.2, -r * 1.1, 0, 0, gm, 6), ys(r * 1.4, r * 1.1, r * 2.2, 0, 0, gm, 6),
      zs(r * 0.35, r * 1.4, r * 2.2, 0, 0, M.krom, 8), mesh(yb(r * 0.9, r * 5, r * 0.4, r * 0.18), M.kol, [0, r * 1.8, r * 2.3]))
    return g
  }
  // Tank yüzeyine oturan bükülmüş etiket (genişlik x boyunca, orta açısı aci)
  const bukulu = (w, h, x, aci, map, r = R + 0.003) => {
    const g = new THREE.PlaneGeometry(w, h, 1, 12), p = g.attributes.position
    for (let i = 0; i < p.count; i++) { const a = rad(aci) + p.getY(i) / r; p.setXYZ(i, x + p.getX(i), AY + Math.sin(a) * r, Math.cos(a) * r) }
    g.computeVertexNormals()
    return new THREE.Mesh(g, dokulu(map))
  }

  // ---- Tank: silindirik gövde + bombeli kapaklar, kaynak dikişleri, yan yüzünde ad ----
  const profilNok = [], KH = R / 2
  for (let i = 0; i <= 14; i++) { const t = i / 14 * Math.PI / 2; profilNok.push(new THREE.Vector2(R * Math.sin(t), -L - KH * Math.cos(t))) }
  for (let i = 0; i <= 14; i++) { const t = i / 14 * Math.PI / 2; profilNok.push(new THREE.Vector2(R * Math.cos(t), L + KH * Math.sin(t))) }
  ekle('govde', mesh(new THREE.LatheGeometry(profilNok, 64).rotateZ(-Math.PI / 2), M.tank, [0, AY, 0]))
  for (const x of [-L, L]) ekle(null, mesh(new THREE.TorusGeometry(R + 0.001, 0.006, 6, 72).rotateY(Math.PI / 2), M.dikis, [x, AY, 0]))
  ekle(null, bukulu(1.2, 0.13, -0.12, 33, tuvalDoku(1024, 111, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#a8201e'; c.font = '800 66px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('KÖPÜK KONSANTRE TANKI', w / 2, h / 2 + 4, w - 60)
  })))

  // ---- Membran (iç torba) flanşı: sağ kapakta boğaz, karşı flanş, kör kapak, cıvatalar; ortada membran bağlantı tapası ----
  const FX = L + KH - 0.05
  const flans = [xs(0.15, FX, FX + 0.1, AY, 0, M.tank, 32), xs(0.21, FX + 0.1, FX + 0.125, AY, 0, M.tank, 40), xs(0.205, FX + 0.125, FX + 0.131, AY, 0, M.siyah, 40), xs(0.21, FX + 0.131, FX + 0.156, AY, 0, M.celik, 40),
    xs(0.04, FX + 0.156, FX + 0.18, AY, 0, M.pirinc, 6)]
  for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * Math.PI * 2; flans.push(xs(0.013, FX + 0.085, FX + 0.172, AY + Math.sin(a) * 0.18, Math.cos(a) * 0.18, M.cinko, 6)) }
  ekle('membran_flansi', ...flans)

  // ---- Eyer ayaklar (gövdeyi saran yay + dikme + taban) ve ankraj cıvataları ----
  for (const x of [-0.5, 0.5]) {
    const s = new THREE.Shape()
    s.moveTo(-0.3, 0.02); s.lineTo(0.3, 0.02); s.lineTo((R + 0.012) * Math.cos(rad(30)), AY - (R + 0.012) / 2)
    s.absarc(0, AY, R + 0.004, rad(-30), rad(-150), true); s.closePath()
    const levha = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, -0.015).rotateY(Math.PI / 2)
    const ayak = [mesh(levha, M.ayak, [x, 0, 0]), mesh(yb(0.2, 0.02, 0.84, 0.005), M.ayak, [x, 0.01, 0])]
    for (const z of [-0.2, 0, 0.2]) ayak.push(mesh(yb(0.15, AY - Math.sqrt(R * R - z * z) - 0.01, 0.02, 0.004), M.ayak, [x, (AY - Math.sqrt(R * R - z * z) + 0.01) / 2, z]))
    ekle('ayak', ...ayak)
    const civata = []
    for (const z of [-0.37, 0.37]) for (const dx of [-0.06, 0.06]) civata.push(ys(0.02, 0.02, 0.024, x + dx, z, M.cinko, 14), ys(0.016, 0.024, 0.038, x + dx, z, M.cinko, 6), ys(0.009, 0.038, 0.06, x + dx, z, M.cinko, 8))
    ekle('ankraj', ...civata)
  }

  // ---- Su giriş hattı: zeminden çıkan boru, yatay kol, vana, tank üst ağzı (kırmızı) ----
  const BR = 0.045
  const agiz = (x, r, m) => [ys(r + 0.01, UST - 0.03, UST + 0.04, x, 0, M.tank), ys(r + 0.045, UST + 0.04, UST + 0.055, x, 0, M.tank, 28), ys(r + 0.045, UST + 0.058, UST + 0.073, x, 0, m, 28)]
  ekle('su_girisi', ys(0.09, 0, 0.018, SUS, 0, M.boru, 28), ys(BR, 0.018, SUY, SUS, 0, M.boru), dirsek(SUS, SUY, 0, BR * 1.06, M.boru), xs(BR, SUS, SUX, SUY, 0, M.boru), dirsek(SUX, SUY, 0, BR * 1.06, M.boru),
    ys(BR, UST + 0.07, SUY, SUX, 0, M.boru), ...agiz(SUX, BR, M.boru),
    // kelebek vana: iki flanş arasında gövde, boyun, kol
    xs(0.085, -1.05, -1.035, SUY, 0, M.boru, 28), xs(0.076, -1.035, -0.985, SUY, 0, M.ayak, 28), xs(0.085, -0.985, -0.97, SUY, 0, M.boru, 28), ys(0.014, SUY + 0.07, SUY + 0.115, -1.01, 0, M.krom, 10), mesh(yb(0.2, 0.014, 0.026, 0.005), M.kol, [-1.08, SUY + 0.12, 0]))

  // ---- Konsantre çıkış hattı: membranın içinden çıkan paslanmaz boru, vana, oranlayıcıya giden kol ----
  const KR = 0.03
  ekle('konsantre_cikisi', ...agiz(KX, KR, M.celik), ys(KR, UST + 0.07, KY, KX, 0, M.celik), dirsek(KX, KY, 0, KR * 1.08, M.celik), xs(KR, KX, KS, KY, 0, M.celik), dirsek(KS, KY, 0, KR * 1.08, M.celik),
    ys(KR, 0.015, KY, KS, 0, M.celik), ys(0.07, 0, 0.015, KS, 0, M.celik, 28), vana(1.0, KY, 0, KR, [0, 0, -Math.PI / 2], M.pirinc))

  // ---- Emniyet ventili (tank sırtında, pirinç): bağlantı, gövde, yan tahliye, yay kapağı, kaldırma halkası ----
  ekle(null, ys(0.026, UST - 0.02, UST + 0.05, 0, 0, M.tank))
  ekle('emniyet_ventili', ys(0.036, UST + 0.05, UST + 0.08, 0, 0, M.pirinc, 6), ys(0.04, UST + 0.08, UST + 0.16, 0, 0, M.pirinc), zs(0.02, -0.1, 0, 0, UST + 0.12, M.pirinc, 14),
    mesh(new THREE.CylinderGeometry(0.022, 0.036, 0.1, 18), M.pirinc, [0, UST + 0.21, 0]), ys(0.02, UST + 0.26, UST + 0.29, 0, 0, M.pirinc, 6), mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 18), M.krom, [0, UST + 0.305, 0]))

  // ---- Hava alma vanaları (tank ve membran tarafı) ve dolum vanası (üstte kapaklı dolum ağzı) ----
  for (const x of [-0.28, -0.78]) {
    ekle(null, ys(0.014, UST - 0.02, UST + 0.06, x, 0, M.celik, 12))
    ekle('hava_alma', vana(x, UST + 0.09, 0, 0.018), ys(0.012, UST + 0.12, UST + 0.17, x, 0, M.pirinc, 12))
  }
  ekle(null, ys(0.026, UST - 0.02, UST + 0.07, 0.28, 0, M.celik))
  ekle('dolum_vanasi', vana(0.28, UST + 0.12, 0, 0.026), ys(0.026, UST + 0.17, UST + 0.2, 0.28, 0, M.celik), mesh(new THREE.CylinderGeometry(0.06, 0.028, 0.06, 24), M.celik, [0.28, UST + 0.23, 0]), ys(0.063, UST + 0.26, UST + 0.275, 0.28, 0, M.siyah, 24))

  // ---- Boşaltma vanaları: tank dibinden inip öne dönen iki kol (su tarafı ve membran tarafı) ----
  for (const x of [-0.25, 0.25]) {
    ekle(null, ys(0.02, 0.18, AY - R + 0.02, x, 0, M.celik, 14), dirsek(x, 0.18, 0, 0.022, M.celik), zs(0.02, 0, 0.27, x, 0.18, M.celik, 14))
    ekle('bosaltma_vanasi', vana(x, 0.18, 0.31, 0.02, [Math.PI / 2, 0, 0]), zs(0.018, 0.35, 0.4, x, 0.18, M.pirinc, 14))
  }

  // ---- Seviye göstergesi: gövdeye iki rakorla bağlı cam tüp, içinde konsantre, arkada bölüntülü skala ----
  const gosterge = []
  for (const y of [AY - 0.27, AY + 0.27]) { gosterge.push(zs(0.013, 0.29, GZ, GX, y, M.celik, 12), mesh(yb(0.045, 0.045, 0.045, 0.008), M.pirinc, [GX, y, GZ])) }
  gosterge.push(ys(0.01, AY - 0.25, AY + 0.1, GX, GZ, M.kopuk, 14), mesh(yb(0.05, 0.48, 0.005, 0.002), M.beyaz, [GX + 0.045, AY, GZ - 0.005]))
  for (let i = 0; i <= 10; i++) gosterge.push(mesh(yb(i % 5 ? 0.018 : 0.034, 0.004, 0.003, 0.001), M.siyah, [GX + 0.045, AY - 0.22 + i * 0.044, GZ - 0.001]))
  gosterge.push(ys(0.016, AY - 0.25, AY + 0.25, GX, GZ, M.cam, 16))
  ekle('seviye_gostergesi', ...gosterge)

  // ---- Manometre: su giriş hattının üstünde (ibre 8 bar) ----
  const kadran = tuvalDoku(256, 256, (c, w) => {
    const m = w / 2, a = v => rad(-135 + v / 16 * 270), cizgi = (v, r0, r1, renk, k) => { c.strokeStyle = renk; c.lineWidth = k; c.beginPath(); c.moveTo(m + Math.sin(a(v)) * r0, m - Math.cos(a(v)) * r0); c.lineTo(m + Math.sin(a(v)) * r1, m - Math.cos(a(v)) * r1); c.stroke() }
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, w)
    for (let v = 0; v <= 16; v++) cizgi(v, v % 2 ? 102 : 92, 114, '#1f2328', v % 2 ? 3 : 5)
    c.fillStyle = '#1f2328'; c.font = '700 22px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'
    for (let v = 0; v <= 16; v += 4) c.fillText(v, m + Math.sin(a(v)) * 72, m - Math.cos(a(v)) * 72)
    c.fillText('bar', m, m + 52); cizgi(12, 88, 122, '#d32f2f', 9); cizgi(8, -16, 98, '#1f2328', 6)
    c.beginPath(); c.arc(m, m, 11, 0, Math.PI * 2); c.fill()
  })
  const MX = -0.74, MY = SUY + 0.16
  ekle('manometre', ys(0.011, SUY + 0.03, MY - 0.06, MX, 0, M.pirinc, 10), zs(0.068, -0.02, 0.02, MX, MY, M.siyah, 32), mesh(new THREE.TorusGeometry(0.066, 0.006, 8, 40), M.krom, [MX, MY, 0.021]),
    mesh(new THREE.CircleGeometry(0.063, 40), dokulu(kadran), [MX, MY, 0.0215]))

  // ---- İsim plakası (braketli metal levha), konsantre etiketi ve periyodik kontrol etiketi ----
  const plaka = tuvalDoku(384, 256, (c, w, h) => {
    c.fillStyle = '#cdd2d7'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a4f55'; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8)
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 28px Segoe UI, Arial'; c.fillText('MEMBRANLI KÖPÜK TANKI', w / 2, 50, w - 40); c.fillRect(24, 66, w - 48, 3)
    c.font = '800 36px Segoe UI, Arial'; c.fillText('PS 12 bar / V 1000 L', w / 2, 118, w - 40)
    c.font = '600 24px Segoe UI, Arial'; c.fillText('PT 18 bar · TS 0 / +50 °C', w / 2, 164, w - 40); c.fillText('Seri no KT-0457 · 2021', w / 2, 206, w - 40)
  })
  for (const y of [AY - 0.05, AY + 0.09]) ekle(null, mesh(yb(0.2, 0.014, 0.05, 0.004), M.tank, [-0.52, y, R + 0.01]))
  ekle('isim_plakasi', mesh(yb(0.3, 0.2, 0.006, 0.003), M.cinko, [-0.52, AY + 0.02, R + 0.036]), mesh(new THREE.PlaneGeometry(0.29, 0.193), dokulu(plaka, { metalness: 0.3 }), [-0.52, AY + 0.02, R + 0.0395]))
  ekle('konsantre_etiketi', bukulu(0.36, 0.24, -0.1, 0, tuvalDoku(384, 256, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2b200'; c.fillRect(0, 0, w, 66); c.strokeStyle = '#2b2f34'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '800 32px Segoe UI, Arial'; c.fillText('KÖPÜK KONSANTRESİ', w / 2, 46, w - 30)
    c.font = '800 50px Segoe UI, Arial'; c.fillText('AFFF %3', w / 2, 128); c.font = '600 25px Segoe UI, Arial'; c.fillText('Dolum: 03.2025', w / 2, 176); c.fillText('Son analiz: 03.2026', w / 2, 216)
  })))
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.058, 28), dokulu(pkDoku()), [0.24, AY, R + 0.006]))

  // ---- Topraklama: sol ayak tabanından sarı-yeşil iletken, zeminde bakır baraya bağlı ----
  const sy = tuvalDoku(64, 8, c => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#2e9d3a' : '#f2d000'; c.fillRect(i * 16, 0, 16, 8) } })
  sy.wrapS = THREE.RepeatWrapping; sy.repeat.set(8, 1)
  ekle('topraklama', mesh(yb(0.03, 0.05, 0.012, 0.003), M.cinko, [-0.6, 0.12, 0.226]), zs(0.01, 0.23, 0.245, -0.6, 0.125, M.cinko, 6), cubuk([-0.6, 0.12, 0.22], [-0.52, 0.12, 0.2], 0.007, M.cinko),
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.6, 0.12, 0.245), V(-0.66, 0.13, 0.34), V(-0.67, 0.07, 0.46), V(-0.62, 0.075, 0.56)]), 24, 0.008, 6), dokulu(sy)),
    mesh(yb(0.18, 0.02, 0.03, 0.004), M.bakir, [-0.62, 0.06, 0.56]), ys(0.01, 0, 0.05, -0.69, 0.56, M.siyah, 8), ys(0.01, 0, 0.05, -0.55, 0.56, M.siyah, 8), ys(0.01, 0.07, 0.084, -0.62, 0.56, M.cinko, 6))
}

export default {
  ADLAR: MODEL_PARCALARI['kopuk-konsantre-tanki'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.4, platform: { r: [1.6, 1.64], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
