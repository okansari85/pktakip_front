// Buhar kazanı (alev-duman borulu, brülörlü) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\buhar-kazani-bulgu-3b.html.
// Model: gövde ekseni x boyunca, ön (brülör) +x, +z sağ yan (göstergeler, pano, pompa), y yukarı; ölçüler metre.
// Taslaktaki arka kuralı korunur: gövde üstündeki noktalar her açıdan görünür, yandakiler kameranın karşı yanındaysa arkada.
// Taslakta olmayan ön yüz noktaları (ön kapak, brülör) yüzlerine göre (+x) arkada sayılır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Kazan ölçüleri: gövde (kaplama) yarıçapı, eksen yüksekliği, ön / arka ayna
const R = 0.55, YC = 0.85, XA = -1.1, XO = 1.1, TOP = YC + R
const rad = THREE.MathUtils.degToRad
const XE = [0, 0, Math.PI / 2], ZE = [Math.PI / 2, 0, 0] // y eksenli silindiri x / z eksenine çevirir
// Parça konumları: ana buhar vanası x, seviye kontrol x, manometre x / y, besi pompası x / z, blöf x, pano x, isim plakası x / y
const BX = -0.1, SX = 0.42, MX = 0.85, MY = 1.7, PX = 0.15, PZ = 0.85, LX = -0.85, KX = -0.35, IX = 0.45, IY = 0.72

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  emniyet_ventili: [-0.48, 1.6, 0.042], seviye_gostergesi: [0.6, 1.1, 0.6925], seviye_kontrol: [SX, 1.585, 0.0685], manometre: [MX, MY, 0.024],
  presostat: [MX + 0.038, 1.525, -0.15], blof_vanasi: [LX + 0.03, 0.23, 0.56], govde: [0.1, TOP + 0.001, 0], on_kapak: [XO + 0.0855, YC + 0.35, -0.15],
  brulor: [XO + 0.5505, YC + 0.02, 0], baca: [XA - 0.07, 1.7, 0.1205], buhar_vanasi: [BX, 1.57, 0.0705], besi_pompasi: [PX, 0.24, PZ + 0.0655],
  kumanda_panosu: [KX, 1.02, 0.7495], isim_plakasi: [IX, IY, 0.567], pk_etiketi: [-0.9, 0.95, 0.5535]
}
const ON_YUZ = { on_kapak: [1, 0, 0], brulor: [1, 0, 0] }
const onYuzArkasi = yonArkasi(ON_YUZ)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const CIZIM = {
  govde: `<path class="cz koyu" d="M12 72h76v8H12Z"/><rect class="cz koyu" x="24" y="64" width="10" height="8"/><rect class="cz koyu" x="66" y="64" width="10" height="8"/>
    <rect class="cz dolu" x="8" y="26" width="84" height="42" rx="8"/><path class="cz ince" d="M26 26V68M44 26V68M62 26V68M80 26V68"/>
    <path class="kus" d="M48 34 L54 40 L50 44 L57 50"/><circle class="kus dolu" cx="34" cy="54" r="2.2"/><circle class="kus dolu" cx="39" cy="59" r="1.8"/>`,
  on_kapak: `<circle class="cz koyu" cx="50" cy="50" r="40"/><circle class="cz dolu" cx="50" cy="50" r="32"/>${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<circle class="cz ince" cx="${50 + 36 * Math.cos(a)}" cy="${50 + 36 * Math.sin(a)}" r="1.8"/>` }).join('')}
    <rect class="cz koyu" x="4" y="30" width="7" height="12"/><rect class="cz koyu" x="4" y="58" width="7" height="12"/><circle class="cz" cx="50" cy="50" r="11"/>
    <path class="kus" d="M80 24 Q90 34 88 46" stroke-dasharray="3 2"/><circle class="kus dolu" cx="84" cy="22" r="2"/><circle class="kus dolu" cx="91" cy="38" r="1.8"/>`,
  brulor: `<rect class="cz koyu" x="6" y="16" width="10" height="70"/><rect class="cz dolu" x="16" y="44" width="12" height="14"/><rect class="cz dolu" x="28" y="28" width="44" height="44" rx="7"/>
    <rect class="cz koyu" x="72" y="32" width="12" height="36" rx="5"/><rect class="cz koyu" x="34" y="72" width="30" height="9"/><circle class="cz dolu" cx="48" cy="44" r="10"/>
    <path class="cz" d="M60 76H88V94" stroke="#c99a35" stroke-width="3"/><path class="kus" d="M54 52l12 12M66 52l-12 12"/>`,
  baca: `<rect class="cz koyu" x="12" y="64" width="76" height="26" rx="4"/><rect class="cz dolu" x="38" y="8" width="24" height="56"/><rect class="cz koyu" x="34" y="30" width="32" height="5"/>
    <rect class="cz koyu" x="35" y="6" width="30" height="5"/><path class="kus" d="M70 30q6-4 3-9q-3-5 3-9"/><path class="kus" d="M30 30q-6-4-3-9q3-5-3-9"/>`,
  buhar_vanasi: `<rect class="cz dolu" x="40" y="80" width="20" height="12"/><rect class="cz koyu" x="34" y="75" width="32" height="5"/><ellipse class="cz dolu" cx="50" cy="62" rx="16" ry="13"/>
    <rect class="cz koyu" x="66" y="53" width="5" height="18"/><rect class="cz dolu" x="71" y="56" width="22" height="12"/><path class="cz dolu" d="M43 50L46 30H54L57 50Z"/>
    <path class="cz" d="M50 30V16"/><path class="cz" d="M28 15H72" stroke-width="5"/>${damla(60, 40)}${damla(63, 48)}<path class="kus" d="M56 32q5 1 5 5"/>`,
  emniyet_ventili: `<rect class="cz koyu" x="36" y="82" width="20" height="10"/><rect class="cz dolu" x="32" y="58" width="28" height="24" rx="3"/><rect class="cz dolu" x="60" y="64" width="14" height="10"/>
    <path class="cz dolu" d="M74 74V30H84V74Z"/><path class="cz dolu" d="M36 58L40 32H52L56 58Z"/><rect class="cz koyu" x="40" y="24" width="12" height="8"/><path class="cz" d="M46 28L16 22"/>
    <circle class="kus" cx="24" cy="42" r="8" stroke-dasharray="3 2.5"/><path class="kus" d="M20 38l8 8M28 38l-8 8"/><path class="kus" d="M79 24V8M74 13l5-5 5 5"/>`,
  seviye_gostergesi: `<path class="cz" d="M6 18H30M6 82H30"/><rect class="cz koyu" x="30" y="12" width="40" height="12" rx="2"/><rect class="cz koyu" x="30" y="76" width="40" height="12" rx="2"/>
    <rect class="cz" x="44" y="24" width="12" height="52"/><rect x="45" y="52" width="10" height="23" style="fill:#9cc6e6"/><path class="cz ince" d="M38 24V76M62 24V76"/><path class="cz" d="M50 88V96"/>
    <path class="kus" d="M44 36L56 30M44 46L56 40M44 56L56 50M44 66L56 60" stroke-width="2"/><text class="olcu k" x="80" y="54" style="font-size:18px">?</text>`,
  seviye_kontrol: `<path class="cz ince" d="M8 64H92"/><rect class="cz koyu" x="22" y="56" width="56" height="8"/><rect class="cz dolu" x="30" y="24" width="40" height="32" rx="4"/>
    <path class="cz dolu" d="M30 24Q50 8 70 24Z"/><rect class="cz koyu" x="70" y="34" width="12" height="8"/><path class="cz kesik" d="M40 64V92M50 64V86M60 64V80"/>
    <path class="cz ince" d="M14 76H86" style="stroke:#4a90c8"/><path class="kus" d="M34 86l12 10M46 86l-12 10"/>`,
  manometre: `<circle class="cz" cx="50" cy="46" r="34" fill="#fff"/>${Array.from({ length: 9 }, (_, i) => { const a = rad(-135 + i * 33.75), s = Math.sin(a), c = Math.cos(a); return `<path class="cz ince" d="M${50 + s * 26} ${46 - c * 26}L${50 + s * 31} ${46 - c * 31}"/>` }).join('')}
    <path class="cz" d="M50 46L36 32" stroke-width="2.6"/><circle cx="50" cy="46" r="3" fill="#2b2f34"/><rect class="cz koyu" x="45" y="80" width="10" height="12"/>
    <path class="kus" d="M${50 + Math.sin(rad(33.75)) * 24} ${46 - Math.cos(rad(33.75)) * 24}L${50 + Math.sin(rad(33.75)) * 34} ${46 - Math.cos(rad(33.75)) * 34}" stroke-dasharray="2.5 2"/><text class="olcu k" x="80" y="18">10</text>`,
  presostat: `<rect class="cz koyu" x="46" y="78" width="8" height="14"/><rect class="cz dolu" x="26" y="30" width="48" height="48" rx="6"/><rect class="cz koyu" x="24" y="20" width="52" height="12" rx="4"/>
    <rect class="cz koyu" x="56" y="10" width="10" height="10" rx="2"/><rect class="cz koyu" x="74" y="48" width="12" height="8"/><path class="kus" d="M34 40 L42 50 L37 54 L46 66"/>`,
  besi_pompasi: `<rect class="cz koyu" x="20" y="86" width="60" height="6"/><rect class="cz dolu" x="10" y="74" width="80" height="10"/><rect class="cz dolu" x="38" y="44" width="24" height="40"/>
    <path class="cz ince" d="M38 52H62M38 60H62M38 68H62"/><rect class="cz koyu" x="34" y="38" width="32" height="7"/><rect class="cz dolu" x="34" y="12" width="32" height="26" rx="3"/>
    <path class="cz ince" d="M41 14V36M47 14V36M53 14V36M59 14V36"/><rect class="cz koyu" x="36" y="6" width="28" height="6" rx="2"/>${damla(70, 50)}${damla(73, 60)}<path class="kus" d="M63 42q6 1 6 6"/>`,
  blof_vanasi: `<rect class="cz dolu" x="6" y="52" width="88" height="12"/><path class="cz koyu" d="M36 46h28v24H36Z"/><circle class="cz dolu" cx="50" cy="58" r="10"/><path class="cz" d="M50 46V36"/>
    <rect class="cz koyu" x="46" y="31" width="44" height="7" rx="3"/>${damla(44, 82)}${damla(54, 88)}${damla(47, 96)}<path class="kus" d="M38 73 Q50 79 62 73" stroke-dasharray="3 2"/>`,
  kumanda_panosu: `<rect class="cz dolu" x="22" y="10" width="56" height="80" rx="3"/><path class="cz ince" d="M26 14H74V86H26Z"/><circle class="cz" cx="36" cy="24" r="4.5" style="fill:#2e9e5b"/>
    <circle class="cz" cx="50" cy="24" r="4.5" style="fill:#f2b200"/><circle class="cz" cx="64" cy="24" r="4.5" style="fill:#fff"/><rect class="cz koyu" x="34" y="36" width="32" height="14"/>
    <rect class="cz" x="40" y="58" width="20" height="20" style="fill:#f2b200"/><path class="cz" d="M43 68H57" stroke-width="4"/><path class="kus" d="M57 17l14 14M71 17l-14 14"/>`,
  isim_plakasi: `<rect class="cz" x="14" y="24" width="72" height="52" rx="3" fill="#dfe3e7"/>${[[20, 30], [80, 30], [20, 70], [80, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#7b8189"/>`).join('')}
    <path class="cz ince" d="M26 36H74"/><text class="olcu" x="50" y="52">PS 10 bar</text><path class="cz ince" d="M26 60H74M30 67H70"/><path class="kus" d="M24 72 L40 30 M38 74 L56 28 M54 74 L72 28 M70 72 L78 52" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (alüminyum kaplamalı gövde, koyu gri aynalar, mavi brülör, dökme vanalar, sarı gaz hattı) ----
const malzemeler = mat => ({
  kaplama: mat('#c9ced3', 0.75, 0.38), bant: mat('#959ca4', 0.8, 0.35), kapak: mat('#4a5058', 0.35, 0.5), ayak: mat('#3a3f45', 0.4, 0.55),
  brulor: mat('#2f63a6', 0.25, 0.4), brulorKoyu: mat('#244d82', 0.25, 0.45), motor: mat('#5f7f9c', 0.35, 0.45), gaz: mat('#f2b200', 0.3, 0.45),
  dokum: mat('#5a6470', 0.5, 0.5), paslanmaz: mat('#cfd4d9', 0.9, 0.25), boru: mat('#a7aeb5', 0.85, 0.35), nikel: mat('#d5d9de', 1, 0.2),
  pirinc: mat('#c99a35', 1, 0.28), kol: mat('#f2b200', 0.1, 0.45), siyah: mat('#1c1e21', 0.1, 0.6), krom: mat('#dfe3e8', 1, 0.15),
  cam: mat('#ffffff', 0, 0.05, { transparent: true, opacity: 0.18 }), gostergeCam: mat('#e8f2f8', 0, 0.05, { transparent: true, opacity: 0.45 }),
  su: mat('#4a90c8', 0, 0.2, { transparent: true, opacity: 0.75 }), presostat: mat('#8a9097', 0.2, 0.5), pano: mat('#d9dcd6', 0.1, 0.55),
  yesil: mat('#2e9e5b', 0.1, 0.35), beyaz: mat('#f1f3f5', 0.1, 0.35), ekran: mat('#26313a', 0.2, 0.3)
})

const sil = (r, h, s = 16, r2 = r) => new THREE.CylinderGeometry(r, r2, h, s)

function modelKur(model, ekle, M) {
  const dirsek = (p, r = 0.021, m = M.boru) => mesh(new THREE.SphereGeometry(r, 12, 10), m, p)
  // Küresel vana: gövde orijinde, akış ekseni z; kol üstte, boruya paralel (açık)
  function vana(x = 0, y = 0, z = 0) {
    const g = new THREE.Group(); g.position.set(x, y, z)
    g.add(mesh(new THREE.SphereGeometry(0.032, 16, 12), M.nikel))
    for (const z of [-0.036, 0.036]) g.add(mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.024, 6).rotateX(Math.PI / 2), M.nikel, [0, 0, z]))
    g.add(mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.03, 8), M.krom, [0, 0.04, 0]))
    g.add(mesh(yb(0.018, 0.01, 0.12, 0.004), M.kol, [0, 0.056, 0.045]))
    return g
  }
  // Üst ağız (nozul): gövdeden çıkan kısa boru + flanş; flanş üstü = TOP + h + 0.009
  const nozul = (x, z, r, h) => [mesh(sil(r, h + 0.06), M.boru, [x, TOP + h / 2 - 0.03, z]), mesh(sil(r * 1.7, 0.018, 20), M.boru, [x, TOP + h, z])]

  // ---- Gövde: alüminyum kaplamalı silindir + arka ayna, kaplama bantları ----
  ekle('govde', mesh(sil(R, XO - XA, 64), M.kaplama, [0, YC, 0], XE))
  for (const x of [-0.9, -0.5, -0.1, 0.3, 0.7]) ekle(null, mesh(new THREE.TorusGeometry(R + 0.003, 0.007, 6, 72), M.bant, [x, YC, 0], [0, Math.PI / 2, 0]))
  ekle(null, mesh(new THREE.TorusGeometry(R, 0.018, 8, 72), M.bant, [XO, YC, 0], [0, Math.PI / 2, 0]))

  // ---- Kazan kaidesi: iki boyuna kızak, uç traversleri, iki semer ----
  for (const z of [-0.4, 0.4]) ekle(null, mesh(yb(2.5, 0.12, 0.1, 0.01), M.ayak, [0, 0.06, z]))
  for (const x of [-1.2, 1.2]) ekle(null, mesh(yb(0.1, 0.12, 0.9, 0.01), M.ayak, [x, 0.06, 0]))
  for (const x of [-0.65, 0.65]) ekle(null, mesh(yb(0.12, 0.43, 0.84, 0.01), M.ayak, [x, 0.335, 0]))

  // ---- Ön duman sandığı kapağı: menteşeli kapak, cıvata çemberi, gözetleme camı ----
  const civatalar = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return mesh(sil(0.012, 0.02, 6), M.krom, [XO + 0.095, YC + (R - 0.06) * Math.cos(a), (R - 0.06) * Math.sin(a)], XE) })
  ekle('on_kapak', mesh(sil(R - 0.02, 0.08, 64), M.kapak, [XO + 0.045, YC, 0], XE), ...civatalar,
    ...[-0.28, 0.28].flatMap(dy => [mesh(sil(0.02, 0.12), M.kapak, [XO + 0.06, YC + dy, -0.5]), mesh(yb(0.08, 0.05, 0.04, 0.008), M.kapak, [XO + 0.05, YC + dy, -0.46])]),
    mesh(sil(0.03, 0.02, 16), M.krom, [XO + 0.095, YC + 0.33, 0.2], XE), mesh(new THREE.CircleGeometry(0.02, 16), M.ekran, [XO + 0.106, YC + 0.33, 0.2], [0, Math.PI / 2, 0]))

  // ---- Brülör (monoblok): bağlantı flanşı, alev borusu, fan gövdesi, ön kapak, hava damperi, motor + gaz hattı (sarı boru, gaz valfi, filtre, küresel vana) ----
  const gx = XO + 0.3, gz = -0.42
  const gazVana = vana(gx, 0.28, gz); gazVana.rotation.x = Math.PI / 2
  ekle('brulor', mesh(sil(0.15, 0.02, 32), M.brulorKoyu, [XO + 0.1, YC, 0], XE), mesh(sil(0.09, 0.08, 24), M.krom, [XO + 0.14, YC, 0], XE),
    mesh(yb(0.32, 0.4, 0.36, 0.05), M.brulor, [XO + 0.33, YC + 0.02, 0]), mesh(yb(0.08, 0.36, 0.32, 0.04), M.brulorKoyu, [XO + 0.51, YC + 0.02, 0]),
    mesh(yb(0.22, 0.1, 0.26, 0.015), M.siyah, [XO + 0.33, YC - 0.22, 0]),
    mesh(sil(0.085, 0.2, 24), M.motor, [XO + 0.3, YC + 0.06, 0.28], ZE), mesh(sil(0.09, 0.03, 24), M.siyah, [XO + 0.3, YC + 0.06, 0.395], ZE),
    ...[0.22, 0.27, 0.32].map(z => mesh(new THREE.TorusGeometry(0.086, 0.006, 6, 24), M.motor, [XO + 0.3, YC + 0.06, z])),
    cubuk([gx, 0.8, -0.18], [gx, 0.8, gz], 0.022, M.gaz), dirsek([gx, 0.8, gz], 0.028, M.gaz), cubuk([gx, 0.8, gz], [gx, 0.03, gz], 0.022, M.gaz),
    mesh(yb(0.12, 0.12, 0.1, 0.01), M.siyah, [gx, 0.64, gz]), mesh(sil(0.035, 0.06, 16), M.siyah, [gx, 0.73, gz + 0.06], ZE),
    mesh(yb(0.08, 0.1, 0.08, 0.01), M.dokum, [gx, 0.46, gz]), gazVana, mesh(sil(0.045, 0.012, 16), M.gaz, [gx, 0.006, gz]))

  // ---- Arka duman sandığı + baca bağlantısı (üst arka): kaplamalı baca borusu, flanş, ağız halkası ----
  ekle(null, mesh(sil(0.5, 0.14, 48), M.kapak, [XA - 0.07, YC, 0], XE), mesh(sil(0.3, 0.02, 32), M.kapak, [XA - 0.15, YC, 0], XE),
    mesh(yb(0.03, 0.08, 0.03, 0.008), M.krom, [XA - 0.17, YC, 0.2]))
  ekle('baca', mesh(sil(0.12, 0.68, 32), M.kaplama, [XA - 0.07, 1.59, 0]), mesh(new THREE.TorusGeometry(0.125, 0.012, 8, 32), M.bant, [XA - 0.07, 1.48, 0], [Math.PI / 2, 0, 0]),
    mesh(new THREE.TorusGeometry(0.12, 0.012, 8, 32), M.bant, [XA - 0.07, 1.93, 0], [Math.PI / 2, 0, 0]))

  // ---- Ana buhar vanası (üstte, köşe tip): nozul, flanşlı gövde, yan çıkış + kaplamalı buhar borusu, kapak, mil, el çarkı ----
  ekle(null, ...nozul(BX, 0, 0.055, 0.09), mesh(sil(0.07, 0.3, 24), M.kaplama, [BX, 1.57, -0.26], ZE), mesh(sil(0.09, 0.018, 24), M.dokum, [BX, 1.57, -0.41], ZE))
  ekle('buhar_vanasi', mesh(sil(0.088, 0.018, 24), M.dokum, [BX, 1.508, 0]), mesh(new THREE.SphereGeometry(0.07, 20, 14).scale(1, 0.85, 1), M.dokum, [BX, 1.57, 0]),
    mesh(sil(0.05, 0.07, 18), M.dokum, [BX, 1.57, -0.065], ZE), mesh(sil(0.088, 0.018, 24), M.dokum, [BX, 1.57, -0.105], ZE),
    mesh(sil(0.03, 0.1, 18, 0.045), M.dokum, [BX, 1.65, 0]), mesh(sil(0.022, 0.04, 6), M.krom, [BX, 1.72, 0]), mesh(sil(0.009, 0.08, 8), M.krom, [BX, 1.77, 0]),
    mesh(new THREE.TorusGeometry(0.075, 0.009, 8, 32), M.kol, [BX, 1.8, 0], [Math.PI / 2, 0, 0]), mesh(yb(0.15, 0.01, 0.012, 0.004), M.kol, [BX, 1.8, 0]),
    mesh(yb(0.012, 0.01, 0.15, 0.004), M.kol, [BX, 1.8, 0]), mesh(sil(0.016, 0.02, 12), M.kol, [BX, 1.8, 0]))

  // ---- Emniyet ventilleri (2 adet, yaylı): nozul, gövde, yan çıkış, kapak konisi, şapka, kaldırma kolu + kısa boşaltma borusu ----
  const ventil = x => [mesh(sil(0.06, 0.016, 20), M.dokum, [x, 1.475, 0]), mesh(sil(0.048, 0.1, 20), M.dokum, [x, 1.53, 0]),
    mesh(sil(0.035, 0.07, 16), M.dokum, [x, 1.53, -0.065], ZE), mesh(sil(0.06, 0.016, 20), M.dokum, [x, 1.53, -0.105], ZE),
    mesh(sil(0.028, 0.1, 18, 0.045), M.dokum, [x, 1.63, 0]), mesh(sil(0.022, 0.04, 12), M.dokum, [x, 1.7, 0]),
    mesh(yb(0.17, 0.014, 0.022, 0.005), M.dokum, [x + 0.06, 1.685, 0], [0, 0, -0.12]),
    cubuk([x, 1.53, -0.113], [x, 1.53, -0.16], 0.032, M.boru), dirsek([x, 1.53, -0.16], 0.036), cubuk([x, 1.53, -0.16], [x, 1.8, -0.16], 0.032, M.boru)]
  ekle(null, ...nozul(-0.78, 0, 0.035, 0.06), ...nozul(-0.48, 0, 0.035, 0.06))
  ekle('emniyet_ventili', ...ventil(-0.78), ...ventil(-0.48))

  // ---- Su seviye göstergeleri (2 adet, sağ yanda): bağlantı boruları, üst / alt musluk, cam boru + su, muhafaza, boşaltma musluğu ----
  function gosterge(x) {
    const z = 0.68
    return [mesh(yb(0.05, 0.05, 0.05, 0.01), M.nikel, [x, 1.22, z]), mesh(yb(0.05, 0.05, 0.05, 0.01), M.nikel, [x, 0.98, z]),
      mesh(yb(0.07, 0.012, 0.012, 0.004), M.siyah, [x + 0.045, 1.22, z + 0.03]), mesh(yb(0.07, 0.012, 0.012, 0.004), M.siyah, [x + 0.045, 0.98, z + 0.03]),
      mesh(sil(0.012, 0.19, 12), M.gostergeCam, [x, 1.1, z]), mesh(sil(0.009, 0.1, 12), M.su, [x, 1.05, z]),
      mesh(yb(0.07, 0.2, 0.006, 0.002), M.ayak, [x, 1.1, z - 0.03]), ...[-0.026, 0.026].map(dx => mesh(sil(0.003, 0.19, 6), M.krom, [x + dx, 1.1, z + 0.022])),
      cubuk([x, 0.955, z], [x, 0.88, z], 0.008, M.nikel), mesh(sil(0.014, 0.03, 6), M.nikel, [x, 0.9, z])]
  }
  for (const x of [0.6, 0.82]) ekle(null, cubuk([x, 1.22, 0.38], [x, 1.22, 0.66], 0.014, M.boru), cubuk([x, 0.98, 0.52], [x, 0.98, 0.66], 0.014, M.boru))
  ekle('seviye_gostergesi', ...gosterge(0.6), ...gosterge(0.82))

  // ---- Seviye kontrol (elektrot / şamandıra) muhafazası: flanş, gövde, kubbe kapak, kablo rakoru ----
  ekle(null, ...nozul(SX, 0, 0.04, 0.04))
  ekle('seviye_kontrol', mesh(sil(0.085, 0.02, 24), M.dokum, [SX, 1.46, 0]), mesh(sil(0.068, 0.14, 24), M.presostat, [SX, 1.54, 0]),
    mesh(new THREE.SphereGeometry(0.068, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.presostat, [SX, 1.61, 0]),
    mesh(sil(0.012, 0.035, 6), M.siyah, [SX, 1.55, 0.08], ZE), cubuk([SX, 1.55, 0.095], [SX, 1.44, 0.2], 0.008, M.siyah))

  // ---- Manometre: nozul, sifon (kangal), üç yollu musluk, kırmızı çizgili kadran (tuval) ----
  const kadran = tuvalDoku(256, 256, (c, w) => {
    const m = w / 2, aci = v => rad(-135 + v / 16 * 270)
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m, m, 126, 0, Math.PI * 2); c.fill()
    c.strokeStyle = '#1f2328'; c.lineCap = 'round'
    for (let v = 0; v <= 16; v += 0.5) {
      const a = aci(v), b = v % 2 === 0 ? 92 : 102
      c.lineWidth = v % 2 === 0 ? 5 : 2.5; c.beginPath(); c.moveTo(m + Math.sin(a) * b, m - Math.cos(a) * b); c.lineTo(m + Math.sin(a) * 114, m - Math.cos(a) * 114); c.stroke()
    }
    c.fillStyle = '#1f2328'; c.font = '700 22px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'
    for (let v = 0; v <= 16; v += 4) { const a = aci(v); c.fillText(v, m + Math.sin(a) * 72, m - Math.cos(a) * 72) }
    c.font = '600 20px Segoe UI, Arial'; c.fillText('bar', m, m + 52)
    const k = aci(10); c.strokeStyle = '#d32f2f'; c.lineWidth = 9; c.beginPath(); c.moveTo(m + Math.sin(k) * 88, m - Math.cos(k) * 88); c.lineTo(m + Math.sin(k) * 122, m - Math.cos(k) * 122); c.stroke()
    const n = aci(8); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.beginPath(); c.moveTo(m - Math.sin(n) * 16, m + Math.cos(n) * 16); c.lineTo(m + Math.sin(n) * 98, m - Math.cos(n) * 98); c.stroke()
    c.beginPath(); c.arc(m, m, 11, 0, Math.PI * 2); c.fill()
  })
  ekle(null, ...nozul(MX, 0, 0.022, 0.04), mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 24), M.boru, [MX, 1.486, 0]), cubuk([MX, 1.516, 0], [MX, 1.6, 0], 0.008, M.boru),
    mesh(yb(0.03, 0.03, 0.03, 0.006), M.pirinc, [MX, 1.56, 0]), mesh(yb(0.05, 0.008, 0.01, 0.003), M.siyah, [MX + 0.03, 1.575, 0]))
  ekle('manometre', mesh(sil(0.014, 0.02, 6), M.pirinc, [MX, 1.605, 0]), mesh(sil(0.085, 0.045, 32), M.siyah, [MX, MY, 0], ZE),
    mesh(new THREE.TorusGeometry(0.083, 0.007, 8, 40), M.krom, [MX, MY, 0.0235]),
    mesh(new THREE.CircleGeometry(0.078, 40), new THREE.MeshStandardMaterial({ map: kadran, roughness: 0.4 }), [MX, MY, 0.0232]))
  ekle(null, mesh(new THREE.CircleGeometry(0.078, 40), M.cam, [MX, MY, 0.026]))

  // ---- Presostatlar (çalışma + emniyet): manometre ağzından ayrılan kollektör, gri gövde, siyah kapak, ayar düğmesi, kablo rakoru ----
  ekle(null, cubuk([MX, 1.425, -0.02], [MX, 1.425, -0.32], 0.009, M.boru), cubuk([MX, 1.3, -0.3], [MX, 1.42, -0.3], 0.008, M.boru),
    ...[-0.15, -0.28].map(z => cubuk([MX, 1.425, z], [MX, 1.47, z], 0.008, M.boru)))
  ekle('presostat', ...[-0.15, -0.28].flatMap(z => [mesh(yb(0.075, 0.1, 0.065, 0.01), M.presostat, [MX, 1.52, z]), mesh(yb(0.079, 0.025, 0.069, 0.008), M.siyah, [MX, 1.582, z]),
    mesh(sil(0.012, 0.018, 12), M.siyah, [MX + 0.02, 1.6, z]), mesh(sil(0.01, 0.022, 6), M.siyah, [MX + 0.048, 1.5, z], XE)]))

  // ---- Besi suyu pompası (dikey çok kademeli) + besi hattı: çek valf, küresel vana, gövdeye giriş; emiş hattı ----
  ekle('besi_pompasi', mesh(yb(0.26, 0.03, 0.24, 0.006), M.ayak, [PX, 0.015, PZ]), mesh(sil(0.09, 0.05, 24), M.paslanmaz, [PX, 0.055, PZ]),
    mesh(sil(0.03, 0.26, 14), M.paslanmaz, [PX, 0.08, PZ], XE), mesh(sil(0.065, 0.3, 24), M.paslanmaz, [PX, 0.23, PZ]),
    ...[0.13, 0.2, 0.27, 0.34].map(y => mesh(new THREE.TorusGeometry(0.066, 0.005, 6, 24), M.paslanmaz, [PX, y, PZ], [Math.PI / 2, 0, 0])),
    mesh(sil(0.085, 0.05, 24), M.motor, [PX, 0.405, PZ]), mesh(sil(0.085, 0.22, 24), M.motor, [PX, 0.54, PZ]), mesh(sil(0.088, 0.05, 24), M.siyah, [PX, 0.675, PZ]),
    ...[0.47, 0.52, 0.57, 0.62].map(y => mesh(new THREE.TorusGeometry(0.087, 0.005, 6, 24), M.motor, [PX, y, PZ], [Math.PI / 2, 0, 0])),
    mesh(yb(0.07, 0.06, 0.06, 0.008), M.motor, [PX, 0.56, PZ + 0.1]))
  const FX = PX + 0.13
  ekle(null, dirsek([FX, 0.08, PZ], 0.022), cubuk([FX, 0.08, PZ], [FX, 0.98, PZ], 0.017, M.boru), dirsek([FX, 0.98, PZ], 0.022), cubuk([FX, 0.98, PZ], [FX, 0.98, 0.52], 0.017, M.boru),
    mesh(sil(0.038, 0.1, 18), M.dokum, [FX, 0.55, PZ]), mesh(sil(0.05, 0.012, 18), M.dokum, [FX, 0.494, PZ]), mesh(sil(0.05, 0.012, 18), M.dokum, [FX, 0.606, PZ]),
    mesh(yb(0.05, 0.06, 0.03, 0.006), M.dokum, [FX, 0.55, PZ + 0.04]), vana(FX, 0.98, 0.7),
    cubuk([PX - 0.13, 0.08, PZ], [-0.32, 0.08, PZ], 0.02, M.boru), mesh(sil(0.04, 0.012, 16), M.boru, [-0.32, 0.08, PZ], XE))

  // ---- Blöf (dip tahliye) vanası: gövde altından inen boru, hızlı açılır kollu vana, blöf hattı ----
  ekle(null, cubuk([LX, 0.32, 0], [LX, 0.2, 0], 0.02, M.boru), dirsek([LX, 0.2, 0], 0.024), cubuk([LX, 0.2, 0], [LX, 0.2, 0.49], 0.02, M.boru),
    cubuk([LX, 0.2, 0.61], [LX, 0.2, 0.72], 0.02, M.boru), dirsek([LX, 0.2, 0.72], 0.024), cubuk([LX, 0.2, 0.72], [LX, 0.03, 0.72], 0.02, M.boru),
    mesh(sil(0.04, 0.012, 16), M.boru, [LX, 0.006, 0.72]))
  ekle('blof_vanasi', mesh(sil(0.042, 0.1, 18), M.dokum, [LX, 0.2, 0.55], ZE), mesh(sil(0.058, 0.014, 18), M.dokum, [LX, 0.2, 0.5], ZE),
    mesh(sil(0.058, 0.014, 18), M.dokum, [LX, 0.2, 0.6], ZE), mesh(sil(0.026, 0.06, 14), M.dokum, [LX, 0.26, 0.55]),
    mesh(yb(0.24, 0.014, 0.024, 0.005), M.kol, [LX + 0.1, 0.295, 0.55]))

  // ---- Kumanda panosu (gövdenin sağ yanına braketli): dolap, kapı çizgisi, sinyal lambaları, ekran, ana şalter ----
  ekle(null, mesh(yb(0.04, 0.04, 0.12, 0.006), M.ayak, [KX - 0.14, 1.1, 0.53]), mesh(yb(0.04, 0.04, 0.12, 0.006), M.ayak, [KX + 0.14, 1.1, 0.53]))
  ekle('kumanda_panosu', mesh(yb(0.4, 0.5, 0.16, 0.012), M.pano, [KX, 0.95, 0.66]), mesh(yb(0.36, 0.46, 0.004, 0.002), M.pano, [KX, 0.95, 0.742]),
    ...[[-0.08, M.yesil], [0, M.kol], [0.08, M.beyaz]].map(([dx, m]) => mesh(sil(0.016, 0.014, 16), m, [KX + dx, 1.12, 0.748], ZE)),
    mesh(yb(0.16, 0.07, 0.006, 0.003), M.ekran, [KX, 1.02, 0.746]), mesh(yb(0.08, 0.08, 0.006, 0.004), M.kol, [KX, 0.85, 0.746]),
    mesh(yb(0.06, 0.016, 0.02, 0.005), M.siyah, [KX, 0.85, 0.755]))

  // ---- İsim plakası (gövde sağ yanında braketli metal plaka, tuval) ----
  const plakaDoku = tuvalDoku(320, 200, (c, w, h) => {
    c.fillStyle = '#cdd2d7'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a4f55'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { c.fillStyle = '#7b8189'; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill() }
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 24px Segoe UI, Arial'; c.fillText('BUHAR KAZANI', w / 2, 44)
    c.fillRect(30, 56, w - 60, 2)
    c.font = '800 34px Segoe UI, Arial'; c.fillText('PS 10 bar · 2 t/h', w / 2, 102)
    c.font = '600 19px Segoe UI, Arial'; c.fillText('TS 184 °C · V 4,2 m³', w / 2, 138); c.fillText('Seri no BK-2018-0312 · 2018', w / 2, 168)
  })
  ekle(null, mesh(yb(0.02, 0.14, 0.02, 0.004), M.kaplama, [IX - 0.08, IY, 0.55]), mesh(yb(0.02, 0.14, 0.02, 0.004), M.kaplama, [IX + 0.08, IY, 0.55]))
  ekle('isim_plakasi', mesh(yb(0.22, 0.14, 0.006, 0.003), M.krom, [IX, IY, 0.563]),
    mesh(new THREE.PlaneGeometry(0.212, 0.132), new THREE.MeshStandardMaterial({ map: plakaDoku, roughness: 0.45, metalness: 0.4 }), [IX, IY, 0.5665]))

  // ---- Periyodik kontrol etiketi: gövde sağ yanında yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.06, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [-0.9, 0.95, 0.553]))
}

export default {
  ADLAR: MODEL_PARCALARI['buhar-kazani'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.6, platform: { r: [1.85, 1.88], olcek: 1, z: true },
  arkada: (s, cam, e) => ON_YUZ[s.anahtar] ? onYuzArkasi(s, cam) : s.p.y < TOP && (s.p.z - e.z) * (cam.position.z - e.z) < -0.02
}
