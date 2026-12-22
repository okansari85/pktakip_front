// Kalorifer kazanı 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\kalorifer-kazani-bulgu-3b.html.
// Model: kutu gövde x boyunca, önü (brülör) +x, sağ yanı (isim plakası) +z, arkada duvar ve baca; y yukarı; ölçüler metre.
// Taslaktan farkı: taslakta bulgusu olmayan dokuz parçanın (gövde, brülör, baca, gidiş / dönüş, pompa, pano, tahliye vanası, plaka, etiket) işaret noktası yeni.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Kazan ölçüleri (m): kutu gövde x boyunca, ön (brülör) +x; z yarı genişlik; kaide üstü / gövde üstü
const XA = -0.7, XO = 0.7, ZW = 0.45, Y0 = 0.1, TOP = 1.25, YC = (Y0 + TOP) / 2
const rad = THREE.MathUtils.degToRad
const XE = [0, 0, Math.PI / 2], ZE = [Math.PI / 2, 0, 0] // y eksenli silindiri x / z eksenine çevirir

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  emniyet_ventili: [-0.05, 1.47, -0.2], genlesme_tanki: [-0.95, 0.45, -0.85], termostat: [0.15, 1.43, 0.2], patlama_kapagi: [-1.13, 1.67, 0],
  havalandirma: [-1.27, 0.38, 0.28], termomanometre: [-0.19, 1.4, -0.15],
  govde: [0.45, 0.55, ZW], brulor: [XO + 0.475, 0.66, 0], baca: [-0.85, 1.38, 0], gidis_donus: [-0.35, 1.79, -0.45], pompa: [-0.18, 0.46, -0.72],
  kumanda_panosu: [0.54, TOP + 0.2, 0.25], tahliye_vanasi: [0.5, 0.208, 0.616], isim_plakasi: [-0.3, 0.88, ZW + 0.0065], pk_etiketi: [0.15, 0.9, ZW + 0.002]
}
// Noktanın baktığı yüz (yüzey normali): kamera bu yüzün gerisine geçince nokta arkada (soluk, kesikli). Taslaktaki gibi yönü olmayan nokta
// (kazanın üstündekiler: emniyet ventili, termostat, gidiş borusu, pano üstü) hiç arkada sayılmaz.
const YON = {
  genlesme_tanki: [0, 0, -1], patlama_kapagi: [1, 0, 0], havalandirma: [1, 0, 0], termomanometre: [1, 0, 0],
  govde: [0, 0, 1], brulor: [1, 0, 0], baca: [1, 0, 0], pompa: [0, 0, -1], tahliye_vanasi: [0, 0, 1], isim_plakasi: [0, 0, 1], pk_etiketi: [0, 0, 1]
}
const yonKurali = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const yay = (cx, cy, a, r1, r2) => { const s = Math.sin(rad(a)), c = Math.cos(rad(a)); return `M${cx + s * r1} ${cy - c * r1}L${cx + s * r2} ${cy - c * r2}` }
const CIZIM = {
  govde: `<rect class="cz koyu" x="8" y="80" width="84" height="8"/><rect class="cz dolu" x="14" y="18" width="72" height="62" rx="4"/><path class="cz ince" d="M32 20V78M50 20V78M68 20V78"/>
    <rect class="cz koyu" x="14" y="12" width="72" height="8" rx="2"/><path class="kus" d="M38 32 L44 40 L40 44 L47 52"/><circle class="kus dolu" cx="60" cy="62" r="2.2"/><circle class="kus dolu" cx="65" cy="68" r="1.8"/>`,
  brulor: `<rect class="cz koyu" x="6" y="16" width="10" height="70"/><rect class="cz dolu" x="16" y="44" width="12" height="14"/><rect class="cz dolu" x="28" y="28" width="44" height="44" rx="7"/>
    <rect class="cz koyu" x="72" y="32" width="12" height="36" rx="5"/><rect class="cz koyu" x="34" y="72" width="30" height="9"/><circle class="cz dolu" cx="48" cy="44" r="10"/>
    <path class="cz" d="M60 76H88V94" stroke="#c99a35" stroke-width="3"/><path class="kus" d="M54 52l12 12M66 52l-12 12"/>`,
  baca: `<rect class="cz koyu" x="84" y="6" width="10" height="88"/><path class="cz ince" d="M84 20l10-8M84 36l10-8M84 52l10-8M84 68l10-8M84 84l10-8"/>
    <rect class="cz dolu" x="6" y="60" width="36" height="32" rx="3"/><path class="cz dolu" d="M18 60V24H84V38H32V60Z"/><path class="cz ince" d="M18 46H32M58 24V38"/>
    <path class="kus" d="M50 20q4-5 0-9q-4-4 0-8"/><path class="kus" d="M66 20q4-5 0-9q-4-4 0-8"/>`,
  patlama_kapagi: `<rect class="cz dolu" x="6" y="58" width="88" height="28"/><path class="cz ince" d="M24 58V86M76 58V86"/><rect class="cz dolu" x="36" y="44" width="28" height="14"/>
    <rect class="cz koyu" x="30" y="38" width="40" height="7" rx="2"/><circle class="cz" cx="30" cy="41" r="3.5"/><path class="cz" d="M70 41H86"/><rect class="cz koyu" x="84" y="35" width="8" height="12" rx="2"/>
    <circle class="kus dolu" cx="34" cy="49" r="2"/><circle class="kus dolu" cx="40" cy="53" r="1.6"/><circle class="kus dolu" cx="60" cy="50" r="1.8"/>
    <path class="kus" d="M50 32V12M44 18l6-6 6 6"/><path class="kus" d="M40 14l20 14M60 14l-20 14"/>`,
  gidis_donus: `<rect class="cz dolu" x="24" y="6" width="12" height="88"/><rect class="cz dolu" x="64" y="6" width="12" height="88"/><path class="cz koyu" d="M20 36H40L20 54H40Z"/>
    <path class="cz koyu" d="M60 50H80L60 68H80Z"/><path class="cz" d="M40 45H48M80 59H88"/><path class="cz ince" d="M30 22V12M26 16l4-4 4 4M70 78V88M66 84l4 4 4-4"/>${damla(86, 72)}${damla(89, 82)}`,
  emniyet_ventili: `<rect class="cz koyu" x="36" y="82" width="20" height="10"/><rect class="cz dolu" x="32" y="58" width="28" height="24" rx="3"/><rect class="cz dolu" x="60" y="64" width="14" height="10"/>
    <path class="cz dolu" d="M74 74V92H84V74Z"/><path class="cz dolu" d="M36 58L40 32H52L56 58Z"/><rect class="cz koyu" x="40" y="24" width="12" height="8"/><path class="cz" d="M46 28L16 22"/>
    <path class="kus" d="M24 18V4M19 9l5-5 5 5"/><path class="kus" d="M15 6l18 12M33 6l-18 12"/><circle class="kus dolu" cx="44" cy="44" r="2"/><circle class="kus dolu" cx="49" cy="50" r="1.8"/>`,
  termomanometre: `<circle class="cz" cx="50" cy="46" r="36" fill="#fff"/>${[-60, -30, 0, 30, 60].map(a => `<path class="cz ince" d="${yay(50, 46, a, 26, 32)}"/>`).join('')}
    ${[120, 150, 180, 210, 240].map(a => `<path class="cz ince" d="${yay(50, 46, a, 26, 32)}"/>`).join('')}<path class="cz" d="${yay(50, 46, 15, -4, 24)}" stroke-width="2.4"/>
    <path class="kus" d="${yay(50, 46, 240, -4, 22)}"/><circle cx="50" cy="46" r="3" fill="#2b2f34"/><rect class="cz koyu" x="45" y="82" width="10" height="12"/>
    <path class="kus" d="M28 22 L42 38 L36 46 L52 66 M42 38 L60 30" stroke-width="2"/><text class="olcu k" x="22" y="78">0</text>`,
  termostat: `<rect class="cz koyu" x="46" y="80" width="8" height="12"/><rect class="cz dolu" x="20" y="30" width="60" height="50" rx="6"/><circle class="cz" cx="46" cy="52" r="13" fill="#fff"/>
    <path class="cz" d="M46 52L54 44"/><circle class="cz koyu" cx="70" cy="70" r="4"/><path class="cz ince" d="M20 70H8V94"/>
    <text class="olcu k" x="50" y="20" style="font-size:13px">110 °C</text><path class="kus" d="M36 42l20 20M56 42l-20 20"/>`,
  genlesme_tanki: `<path class="cz" d="M36 84L32 95M64 84L68 95M50 86V95"/><path class="cz" d="M30 30Q30 14 50 14Q70 14 70 30V70Q70 86 50 86Q30 86 30 70Z" style="fill:#e8b0aa"/>
    <path class="cz kesik" d="M30 50H70"/><rect class="cz koyu" x="46" y="5" width="8" height="9"/><circle class="cz" cx="84" cy="24" r="11" fill="#fff"/>
    <path class="kus" d="M84 24L76 30"/><text class="olcu k" x="84" y="47">0,4</text>`,
  pompa: `<rect class="cz dolu" x="4" y="66" width="92" height="12"/><rect class="cz koyu" x="22" y="60" width="6" height="24"/><rect class="cz koyu" x="72" y="60" width="6" height="24"/>
    <ellipse class="cz dolu" cx="50" cy="72" rx="18" ry="15"/><rect class="cz koyu" x="40" y="48" width="20" height="10"/><rect class="cz dolu" x="34" y="14" width="32" height="34" rx="3"/>
    <path class="cz ince" d="M41 16V46M47 16V46M53 16V46M59 16V46"/><rect class="cz koyu" x="36" y="8" width="28" height="6" rx="2"/>${damla(60, 90)}${damla(54, 96)}<path class="kus" d="M61 51q6 2 6 8"/>`,
  tahliye_vanasi: `<rect class="cz dolu" x="6" y="52" width="88" height="12"/><path class="cz koyu" d="M36 46h28v24H36Z"/><circle class="cz dolu" cx="50" cy="58" r="10"/><path class="cz" d="M50 46V36"/>
    <rect class="cz koyu" x="46" y="31" width="44" height="7" rx="3"/>${damla(44, 82)}${damla(54, 88)}${damla(47, 96)}<path class="kus" d="M38 73 Q50 79 62 73" stroke-dasharray="3 2"/>`,
  kumanda_panosu: `<rect class="cz dolu" x="8" y="26" width="84" height="48" rx="3"/><path class="cz ince" d="M12 30H88V70H12Z"/><circle class="cz" cx="26" cy="50" r="10" fill="#fff"/>
    <path class="cz" d="M26 50L32 44"/><rect class="cz koyu" x="44" y="42" width="8" height="16"/><rect class="cz koyu" x="56" y="42" width="8" height="16"/>
    <circle class="cz" cx="74" cy="42" r="4" style="fill:#2e9e5b"/><circle class="cz" cx="82" cy="42" r="4" style="fill:#f2b200"/><rect class="cz koyu" x="70" y="54" width="16" height="8"/>
    <path class="kus" d="M42 14l16 16M58 14l-16 16"/>`,
  havalandirma: `<rect class="cz dolu" x="6" y="6" width="88" height="88"/><path class="cz ince" d="M6 18h88M6 84h88" stroke-dasharray="4 3"/><rect class="cz koyu" x="22" y="28" width="56" height="44" rx="2"/>
    ${[36, 44, 52, 60, 68].map(y => `<path class="cz" d="M26 ${y}H74"/>`).join('')}<rect class="kus" x="18" y="24" width="64" height="52" stroke-dasharray="4 3"/><path class="kus" d="M26 32l48 36M74 32l-48 36"/>`,
  isim_plakasi: `<rect class="cz" x="14" y="24" width="72" height="52" rx="3" fill="#dfe3e7"/>${[[20, 30], [80, 30], [20, 70], [80, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#7b8189"/>`).join('')}
    <path class="cz ince" d="M26 36H74"/><text class="olcu" x="50" y="52">250 kW</text><path class="cz ince" d="M26 60H74M30 67H70"/><path class="kus" d="M24 72 L40 30 M38 74 L56 28 M54 74 L72 28 M70 72 L78 52" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (krem emaye kaplama, koyu ön kapak, mavi brülör, galvaniz duman kanalı, kırmızı genleşme tankı, yeşil pompa) ----
const malzemeler = mat => ({
  kaplama: mat('#e4dfd3', 0.15, 0.45), bant: mat('#aaa497', 0.5, 0.4), kapak: mat('#3f4650', 0.35, 0.5), ayak: mat('#3a3f45', 0.4, 0.55),
  beton: mat('#bdbab2', 0, 0.95), duvar: mat('#e2dfd8', 0, 0.95), menfez: mat('#9aa0a6', 0.6, 0.4), baca: mat('#c3c8cd', 0.8, 0.35),
  brulor: mat('#2f63a6', 0.25, 0.4), brulorKoyu: mat('#244d82', 0.25, 0.45), motor: mat('#5f7f9c', 0.35, 0.45), gaz: mat('#f2b200', 0.3, 0.45),
  dokum: mat('#5a6470', 0.5, 0.5), boru: mat('#a7aeb5', 0.85, 0.35), nikel: mat('#d5d9de', 1, 0.2), tank: mat('#b3261e', 0.3, 0.4),
  pompa: mat('#3d7f5c', 0.3, 0.45), pirinc: mat('#c99a35', 1, 0.28), kol: mat('#f2b200', 0.1, 0.45), siyah: mat('#1c1e21', 0.1, 0.6), krom: mat('#dfe3e8', 1, 0.15),
  cam: mat('#ffffff', 0, 0.05, { transparent: true, opacity: 0.18 }), presostat: mat('#8a9097', 0.2, 0.5), pano: mat('#3b4148', 0.2, 0.5),
  yesil: mat('#2e9e5b', 0.1, 0.35), beyaz: mat('#f1f3f5', 0.1, 0.35), ekran: mat('#26313a', 0.2, 0.3)
})

// ---- Model yardımcıları (taslaktan; ortak olanlar yardimci.js'te). Çubuk taslaktaki gibi 12 dilimli. ----
const sil = (r, h, s = 16, r2 = r) => new THREE.CylinderGeometry(r, r2, h, s)
function cubuk(a, b, r, m) {
  const A = V(...a), B = V(...b), L = A.distanceTo(B)
  const n = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 12), m)
  n.position.copy(A).add(B).multiplyScalar(0.5)
  n.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())
  return n
}
// Kadran çizgisi / ibresi: a = tepeden saat yönünde açı
const cizgi = (c, m, a, r1, r2) => { c.beginPath(); c.moveTo(m + Math.sin(a) * r1, m - Math.cos(a) * r1); c.lineTo(m + Math.sin(a) * r2, m - Math.cos(a) * r2); c.stroke() }
// Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (vurgu.isik). sahne.js yalnız ışığı (emissive) olan malzemeyi ışıttığı için
// anahtarlı parçaların ışıksız malzemelerine gözle görülmeyen bir ışık (#000001) verilir.
const isikli = ekle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && m.material.emissive && !m.material.emissive.getHex()) m.material.emissive.setHex(1) })
  ekle(ad, ...nesneler)
}

function modelKur(model, ekleAsil, M) {
  const ekle = isikli(ekleAsil)
  const dirsek = (p, r = 0.021, m = M.boru) => mesh(new THREE.SphereGeometry(r, 12, 10), m, p)
  // Küresel vana: gövde orijinde, akış ekseni z; kol üstte, boruya paralel (açık)
  function vana(x = 0, y = 0, z = 0, olcek = 1) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(olcek)
    g.add(mesh(new THREE.SphereGeometry(0.032, 16, 12), M.nikel))
    for (const z of [-0.036, 0.036]) g.add(mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.024, 6).rotateX(Math.PI / 2), M.nikel, [0, 0, z]))
    g.add(mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.03, 8), M.krom, [0, 0.04, 0]))
    g.add(mesh(yb(0.018, 0.01, 0.12, 0.004), M.kol, [0, 0.056, 0.045]))
    return g
  }

  // ---- Beton kaide + kazan gövdesi: krem emaye kaplama, dilim ek çizgileri, alt süpürgelik ----
  ekle(null, mesh(yb(1.56, 0.1, 1.0, 0.015), M.beton, [0, 0.05, 0]))
  ekle('govde', mesh(yb(XO - XA, TOP - Y0, ZW * 2, 0.035), M.kaplama, [0, YC, 0]))
  ekle(null, mesh(yb(XO - XA + 0.01, 0.05, ZW * 2 + 0.01, 0.01), M.ayak, [0, Y0 + 0.025, 0]),
    ...[-0.35, 0, 0.35].flatMap(x => [-1, 1].map(k => mesh(yb(0.012, TOP - Y0 - 0.08, 0.006, 0.002), M.bant, [x, YC + 0.02, k * (ZW + 0.002)]))))

  // ---- Ön kapak (brülör kapağı) + temizleme kapağı, menteşeler, kol; arka duman sandığı ----
  ekle(null, mesh(yb(0.04, 0.72, 0.72, 0.02), M.kapak, [XO + 0.02, 0.64, 0]), mesh(yb(0.03, 0.12, 0.5, 0.01), M.kapak, [XO + 0.015, 0.19, 0]),
    ...[0.4, 0.88].map(y => mesh(sil(0.016, 0.1, 10), M.krom, [XO + 0.03, y, -0.37])), mesh(yb(0.04, 0.03, 0.1, 0.008), M.krom, [XO + 0.05, 0.64, 0.3]),
    mesh(yb(0.06, 0.5, 0.5, 0.02), M.kapak, [XA - 0.03, 0.9, 0]))

  // ---- Brülör (monoblok, gaz): bağlantı flanşı, boyun, fan gövdesi, arka kapak, hava damperi, motor + gaz hattı (sarı boru, gaz valfi, filtre, küresel vana) ----
  const BY = 0.64, gx = XO + 0.22, gz = -0.36
  const gazVana = vana(gx, 0.22, gz); gazVana.rotation.x = Math.PI / 2
  ekle('brulor', mesh(sil(0.13, 0.02, 32), M.brulorKoyu, [XO + 0.05, BY, 0], XE), mesh(sil(0.08, 0.06, 24), M.krom, [XO + 0.08, BY, 0], XE),
    mesh(yb(0.3, 0.34, 0.32, 0.05), M.brulor, [XO + 0.26, BY + 0.02, 0]), mesh(yb(0.07, 0.3, 0.28, 0.035), M.brulorKoyu, [XO + 0.44, BY + 0.02, 0]),
    mesh(yb(0.2, 0.09, 0.24, 0.015), M.siyah, [XO + 0.26, BY - 0.19, 0]),
    mesh(sil(0.075, 0.16, 24), M.motor, [XO + 0.24, BY + 0.06, 0.23], ZE), mesh(sil(0.078, 0.025, 24), M.siyah, [XO + 0.24, BY + 0.06, 0.32], ZE),
    ...[0.19, 0.23, 0.27].map(z => mesh(new THREE.TorusGeometry(0.076, 0.005, 6, 24), M.motor, [XO + 0.24, BY + 0.06, z])),
    cubuk([gx, 0.62, -0.15], [gx, 0.62, gz], 0.02, M.gaz), dirsek([gx, 0.62, gz], 0.026, M.gaz), cubuk([gx, 0.62, gz], [gx, 0.03, gz], 0.02, M.gaz),
    mesh(yb(0.11, 0.11, 0.09, 0.01), M.siyah, [gx, 0.48, gz]), mesh(sil(0.032, 0.05, 16), M.siyah, [gx, 0.56, gz + 0.055], ZE),
    mesh(yb(0.07, 0.09, 0.07, 0.01), M.dokum, [gx, 0.34, gz]), gazVana, mesh(sil(0.042, 0.012, 16), M.gaz, [gx, 0.006, gz]))

  // ---- Duvar parçası (arka) + duman kanalı: arka çıkış, dirsek, yükselen kanal, duvardaki bacaya giriş; ölçüm ağzı, kelepçeler, rozet ----
  const DX = -1.3 // duvar yüzü
  ekle(null, mesh(yb(0.12, 1.8, 1.3, 0.01), M.duvar, [DX - 0.06, 0.9, -0.1]))
  const FX = -0.95, FR = 0.1, FY1 = 0.95, FY2 = 1.5
  ekle('baca', cubuk([XA - 0.04, FY1, 0], [FX, FY1, 0], FR, M.baca), dirsek([FX, FY1, 0], FR, M.baca), cubuk([FX, FY1, 0], [FX, FY2, 0], FR, M.baca),
    dirsek([FX, FY2, 0], FR, M.baca), cubuk([FX, FY2, 0], [DX - 0.03, FY2, 0], FR, M.baca),
    mesh(new THREE.TorusGeometry(FR + 0.004, 0.009, 6, 32), M.bant, [-0.8, FY1, 0], [0, Math.PI / 2, 0]),
    mesh(new THREE.TorusGeometry(FR + 0.004, 0.009, 6, 32), M.bant, [FX, 1.22, 0], [Math.PI / 2, 0, 0]),
    mesh(new THREE.TorusGeometry(FR + 0.004, 0.009, 6, 32), M.bant, [-1.24, FY2, 0], [0, Math.PI / 2, 0]),
    mesh(sil(0.15, 0.015, 32), M.bant, [DX + 0.005, FY2, 0], XE), mesh(sil(0.012, 0.04, 8), M.krom, [-0.83, FY1 + FR + 0.01, 0]))

  // ---- Patlama kapağı: kanal üstünde yaka, menteşeli kapak, kol + karşı ağırlık ----
  const PKX = -1.13, PKY = FY2 + FR
  ekle('patlama_kapagi', mesh(sil(0.075, 0.06, 24), M.baca, [PKX, PKY + 0.02, 0]), mesh(sil(0.09, 0.016, 28), M.kapak, [PKX, PKY + 0.058, 0]),
    mesh(sil(0.012, 0.06, 8), M.krom, [PKX, PKY + 0.058, -0.095], XE), mesh(sil(0.02, 0.025, 12), M.siyah, [PKX, PKY + 0.078, 0.03]),
    mesh(yb(0.015, 0.012, 0.12, 0.004), M.kol, [PKX, PKY + 0.075, 0.1]), mesh(sil(0.025, 0.04, 12), M.dokum, [PKX, PKY + 0.075, 0.17]))

  // ---- Havalandırma menfezi (duvarda, alt seviye): koyu boşluk, çerçeve, eğik panjur kanatları ----
  const HY = 0.38, HZ = 0.28
  ekle('havalandirma', mesh(yb(0.004, 0.28, 0.4, 0.001), M.siyah, [DX + 0.002, HY, HZ]),
    ...[-1, 1].map(k => mesh(yb(0.03, 0.025, 0.44, 0.005), M.menfez, [DX + 0.015, HY + k * 0.15, HZ])),
    ...[-1, 1].map(k => mesh(yb(0.03, 0.3, 0.025, 0.005), M.menfez, [DX + 0.015, HY, HZ + k * 0.21])),
    ...[-0.1, -0.05, 0, 0.05, 0.1].map(dy => mesh(yb(0.035, 0.008, 0.4, 0.002), M.menfez, [DX + 0.016, HY + dy, HZ], [0, 0, -0.6])))

  // ---- Gidiş (üstten çıkan, vanalı) ve dönüş (yandan giren, vanalı) boruları ----
  const GX = -0.35, GZ = -0.15, GY = 1.75, RY = 0.3, RZ = -0.65
  const gidisVana = vana(GX, 1.58, GZ, 1.6); gidisVana.rotation.x = Math.PI / 2
  const donusVana = vana(0.22, RY, RZ, 1.6); donusVana.rotation.y = Math.PI / 2
  ekle('gidis_donus', mesh(sil(0.07, 0.018, 24), M.dokum, [GX, TOP + 0.01, GZ]), cubuk([GX, TOP, GZ], [GX, GY, GZ], 0.04, M.boru), dirsek([GX, GY, GZ], 0.045),
    cubuk([GX, GY, GZ], [GX, GY, -0.75], 0.04, M.boru), mesh(sil(0.07, 0.018, 24), M.dokum, [GX, GY, -0.75], ZE), gidisVana,
    mesh(sil(0.07, 0.018, 24), M.dokum, [-0.5, RY, -ZW - 0.01], ZE), cubuk([-0.5, RY, -ZW], [-0.5, RY, RZ], 0.04, M.boru), dirsek([-0.5, RY, RZ], 0.045),
    cubuk([-0.5, RY, RZ], [0.45, RY, RZ], 0.04, M.boru), mesh(sil(0.07, 0.018, 24), M.dokum, [0.45, RY, RZ], XE), donusVana)

  // ---- Sirkülasyon pompası (dönüş hattında, hat tipi): flanşlar, gövde, fener, motor, soğutma kanatları, fan kapağı, klemens kutusu ----
  const PX = -0.18
  ekle('pompa', ...[-0.085, 0.085].map(dx => mesh(sil(0.065, 0.018, 24), M.dokum, [PX + dx, RY, RZ], XE)), mesh(sil(0.05, 0.15, 18), M.dokum, [PX, RY, RZ], XE),
    mesh(new THREE.SphereGeometry(0.075, 20, 14), M.dokum, [PX, RY, RZ]), mesh(sil(0.045, 0.06, 18), M.dokum, [PX, RY + 0.1, RZ]),
    mesh(sil(0.07, 0.2, 24), M.pompa, [PX, RY + 0.23, RZ]), ...[0.18, 0.22, 0.26, 0.3].map(dy => mesh(new THREE.TorusGeometry(0.071, 0.005, 6, 24), M.pompa, [PX, RY + dy, RZ], [Math.PI / 2, 0, 0])),
    mesh(sil(0.072, 0.03, 24), M.siyah, [PX, RY + 0.345, RZ]), mesh(yb(0.07, 0.06, 0.05, 0.008), M.pompa, [PX, RY + 0.24, RZ - 0.09]))

  // ---- Genleşme tankı (kapalı, membranlı): üç ayak, alt / üst kubbe, gövde, membran flanşı, hava (ön basınç) ventili; dönüşe bağlantı + kilitli vana ----
  const TX = -0.95, TZ = RZ
  ekle('genlesme_tanki', ...[90, 210, 330].map(a => mesh(sil(0.012, 0.2, 8), M.ayak, [TX + 0.15 * Math.cos(rad(a)), 0.1, TZ + 0.15 * Math.sin(rad(a))])),
    mesh(new THREE.SphereGeometry(0.2, 28, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 0.5, 1), M.tank, [TX, 0.24, TZ]),
    mesh(sil(0.2, 0.42, 36), M.tank, [TX, 0.45, TZ]), mesh(new THREE.SphereGeometry(0.2, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1), M.tank, [TX, 0.66, TZ]),
    mesh(new THREE.TorusGeometry(0.202, 0.007, 6, 40), M.tank, [TX, 0.45, TZ], [Math.PI / 2, 0, 0]),
    mesh(sil(0.012, 0.04, 8), M.pirinc, [TX, 0.78, TZ]), mesh(sil(0.016, 0.015, 8), M.siyah, [TX, 0.805, TZ]))
  const baglantiVana = vana(-0.72, 0.06, TZ, 0.8); baglantiVana.rotation.y = Math.PI / 2
  ekle(null, cubuk([TX, 0.15, TZ], [TX, 0.06, TZ], 0.014, M.boru), dirsek([TX, 0.06, TZ], 0.017), cubuk([TX, 0.06, TZ], [-0.5, 0.06, TZ], 0.014, M.boru),
    dirsek([-0.5, 0.06, TZ], 0.017), cubuk([-0.5, 0.06, TZ], [-0.5, RY - 0.04, TZ], 0.014, M.boru), baglantiVana)

  // ---- Emniyet ventili (üstte, pirinç yaylı): ağız, gövde, yan çıkış, kapak konisi, şapka, kaldırma kolu; tahliye borusu + huni ----
  const EX = -0.05, EZ = -0.2
  ekle('emniyet_ventili', mesh(sil(0.025, 0.05, 14), M.boru, [EX, TOP + 0.02, EZ]), mesh(sil(0.032, 0.02, 6), M.pirinc, [EX, 1.3, EZ]),
    mesh(sil(0.035, 0.08, 18), M.pirinc, [EX, 1.33, EZ]), mesh(sil(0.022, 0.06, 14), M.pirinc, [EX, 1.33, EZ - 0.05], ZE),
    mesh(sil(0.02, 0.07, 16, 0.032), M.pirinc, [EX, 1.405, EZ]), mesh(sil(0.022, 0.03, 16), M.siyah, [EX, 1.455, EZ]),
    mesh(yb(0.1, 0.01, 0.016, 0.004), M.siyah, [EX + 0.04, 1.47, EZ], [0, 0, -0.15]))
  ekle(null, cubuk([EX, 1.33, -0.28], [EX, 1.33, -0.52], 0.016, M.boru), dirsek([EX, 1.33, -0.52], 0.019), cubuk([EX, 1.33, -0.52], [EX, 0.2, -0.52], 0.016, M.boru),
    mesh(new THREE.CylinderGeometry(0.05, 0.02, 0.08, 16, 1, true), M.boru, [EX, 0.14, -0.52]), cubuk([EX, 0.1, -0.52], [EX, 0, -0.52], 0.015, M.boru))

  // ---- Termomanometre (gidiş borusunda): T ağzı, kasa, çerçeve; üst yay sıcaklık °C, alt yay basınç bar (tuval) ----
  const tmDoku = tuvalDoku(256, 256, (c, w) => {
    const m = w / 2, tA = v => rad(-60 + v), pA = v => rad(240 - v * 30) // 0-120 °C üstte, 0-4 bar altta
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m, m, 126, 0, Math.PI * 2); c.fill()
    c.strokeStyle = '#1f2328'; c.lineCap = 'round'; c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.textBaseline = 'middle'
    for (let v = 0; v <= 120; v += 10) { c.lineWidth = v % 40 ? 2.5 : 5; cizgi(c, m, tA(v), v % 40 ? 104 : 94, 116) }
    for (let v = 0; v <= 4; v += 0.5) { c.lineWidth = v % 1 ? 2.5 : 5; cizgi(c, m, pA(v), v % 1 ? 104 : 94, 116) }
    c.font = '700 19px Segoe UI, Arial'
    for (let v = 0; v <= 120; v += 40) c.fillText(v, m + Math.sin(tA(v)) * 76, m - Math.cos(tA(v)) * 76)
    for (let v = 0; v <= 4; v++) c.fillText(v, m + Math.sin(pA(v)) * 78, m - Math.cos(pA(v)) * 78)
    c.font = '600 18px Segoe UI, Arial'; c.fillText('°C', m, m - 44); c.fillText('bar', m, m + 46)
    c.strokeStyle = '#d32f2f'; c.lineWidth = 8; cizgi(c, m, pA(3), 90, 122)
    c.strokeStyle = '#1d4e89'; c.lineWidth = 5; cizgi(c, m, tA(70), -12, 96)
    c.strokeStyle = '#1f2328'; c.lineWidth = 5; cizgi(c, m, pA(1.5), -12, 86)
    c.beginPath(); c.arc(m, m, 10, 0, Math.PI * 2); c.fill()
  })
  const TMY = 1.4, TMX = GX + 0.14
  ekle(null, cubuk([GX + 0.035, TMY, GZ], [TMX - 0.02, TMY, GZ], 0.01, M.pirinc))
  ekle('termomanometre', mesh(sil(0.06, 0.035, 32), M.siyah, [TMX, TMY, GZ], XE), mesh(new THREE.TorusGeometry(0.058, 0.006, 8, 40), M.krom, [TMX + 0.018, TMY, GZ], [0, Math.PI / 2, 0]),
    mesh(new THREE.CircleGeometry(0.054, 40), new THREE.MeshStandardMaterial({ map: tmDoku, roughness: 0.4 }), [TMX + 0.0182, TMY, GZ], [0, Math.PI / 2, 0]))
  ekle(null, mesh(new THREE.CircleGeometry(0.054, 40), M.cam, [TMX + 0.021, TMY, GZ], [0, Math.PI / 2, 0]))

  // ---- Emniyet (limit) termostatı (üstte): daldırma kovanı, ayak, gri kutu, ayar düğmesi, resetleme butonu, kablo rakoru; kılcal boru panoya ----
  const THX = 0.15, THZ = 0.2
  ekle('termostat', mesh(sil(0.018, 0.04, 12), M.pirinc, [THX, TOP + 0.02, THZ]), mesh(sil(0.012, 0.05, 8), M.krom, [THX, TOP + 0.025, THZ]),
    mesh(yb(0.14, 0.11, 0.1, 0.012), M.presostat, [THX, 1.355, THZ]), mesh(sil(0.03, 0.02, 20), M.beyaz, [THX - 0.02, 1.42, THZ]),
    mesh(yb(0.04, 0.006, 0.008, 0.002), M.siyah, [THX - 0.02, 1.432, THZ]), mesh(sil(0.012, 0.02, 12), M.siyah, [THX + 0.075, 1.36, THZ + 0.02], XE),
    mesh(sil(0.01, 0.025, 6), M.siyah, [THX, 1.33, THZ + 0.06], ZE))
  ekle(null, cubuk([THX + 0.07, 1.33, THZ - 0.03], [0.39, 1.31, THZ - 0.03], 0.003, M.krom))

  // ---- Kazan kumanda panosu (üst önde): koyu dolap, termometre (tuval), anahtarlar, sinyal lambaları, ekran ----
  const tDoku = tuvalDoku(192, 192, (c, w) => {
    const m = w / 2, aci = v => rad(-135 + v / 120 * 270)
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m, m, 94, 0, Math.PI * 2); c.fill()
    c.strokeStyle = '#1f2328'; c.lineCap = 'round'; c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.textBaseline = 'middle'
    for (let v = 0; v <= 120; v += 10) { c.lineWidth = v % 40 ? 2 : 4; cizgi(c, m, aci(v), v % 40 ? 76 : 68, 86) }
    c.font = '700 17px Segoe UI, Arial'
    for (let v = 0; v <= 120; v += 40) c.fillText(v, m + Math.sin(aci(v)) * 52, m - Math.cos(aci(v)) * 52)
    c.font = '600 16px Segoe UI, Arial'; c.fillText('°C', m, m + 38)
    c.lineWidth = 4; cizgi(c, m, aci(70), -10, 72); c.beginPath(); c.arc(m, m, 8, 0, Math.PI * 2); c.fill()
  })
  const PNX = XO + 0.004
  ekle('kumanda_panosu', mesh(yb(0.32, 0.2, 0.84, 0.02), M.pano, [XO - 0.16, TOP + 0.1, 0]),
    mesh(sil(0.05, 0.02, 28), M.siyah, [PNX, TOP + 0.1, -0.25], XE), mesh(new THREE.CircleGeometry(0.045, 32), new THREE.MeshStandardMaterial({ map: tDoku, roughness: 0.4 }), [PNX + 0.0105, TOP + 0.1, -0.25], [0, Math.PI / 2, 0]),
    ...[-0.08, 0.02].flatMap(z => [mesh(yb(0.012, 0.045, 0.03, 0.004), M.siyah, [PNX + 0.002, TOP + 0.1, z]), mesh(yb(0.01, 0.02, 0.022, 0.003), M.yesil, [PNX + 0.008, TOP + 0.11, z])]),
    ...[[0.14, M.yesil], [0.22, M.kol]].map(([z, m]) => mesh(sil(0.014, 0.012, 16), m, [PNX + 0.002, TOP + 0.13, z], XE)),
    mesh(yb(0.006, 0.04, 0.1, 0.003), M.ekran, [PNX + 0.001, TOP + 0.06, 0.18]))

  // ---- Dip tahliye vanası (sağ yan alt önde): ağız borusu, küresel vana, hortum rakoru + tapa ----
  ekle(null, cubuk([0.5, 0.18, ZW], [0.5, 0.18, 0.565], 0.016, M.boru))
  ekle('tahliye_vanasi', vana(0.5, 0.18, 0.6), mesh(sil(0.014, 0.06, 12), M.pirinc, [0.5, 0.18, 0.665], ZE), mesh(sil(0.02, 0.02, 12), M.pirinc, [0.5, 0.18, 0.7], ZE))

  // ---- İsim plakası (gövde sağ yanında metal plaka, tuval) ----
  const plakaDoku = tuvalDoku(320, 200, (c, w, h) => {
    c.fillStyle = '#cdd2d7'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a4f55'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { c.fillStyle = '#7b8189'; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill() }
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 23px Segoe UI, Arial'; c.fillText('KALORİFER KAZANI', w / 2, 44)
    c.fillRect(30, 56, w - 60, 2)
    c.font = '800 34px Segoe UI, Arial'; c.fillText('250 kW · PS 3 bar', w / 2, 102)
    c.font = '600 19px Segoe UI, Arial'; c.fillText('TS 110 °C · V 0,32 m³', w / 2, 138); c.fillText('Seri no KK-2016-0457 · 2016', w / 2, 168)
  })
  ekle('isim_plakasi', mesh(yb(0.22, 0.14, 0.006, 0.003), M.krom, [-0.3, 0.88, ZW + 0.003]),
    mesh(new THREE.PlaneGeometry(0.212, 0.132), new THREE.MeshStandardMaterial({ map: plakaDoku, roughness: 0.45, metalness: 0.4 }), [-0.3, 0.88, ZW + 0.0065]))

  // ---- Periyodik kontrol etiketi: gövde sağ yanında yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.06, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [0.15, 0.9, ZW + 0.002]))
}

export default {
  ADLAR: MODEL_PARCALARI['kalorifer-kazani'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.6, platform: { r: [1.85, 1.88], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yonKurali(s, cam)
}
