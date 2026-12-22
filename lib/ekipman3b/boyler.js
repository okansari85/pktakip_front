// Boyler (dikey sıcak su boyleri, 1000 L) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\boyler-bulgu-3b.html.
// Model: dikey silindir, eksen orijinde; ön yüzü +x (muayene kapağı, kadranlar, isim plakası), serpantin arkada (-z), su boruları solda (-x); y yukarı; ölçüler metre.
// Gövde çevresindeki parçalar a açısına göre yerleşir: a, +x'ten +z'ye doğru derece (taslaktaki gibi).
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): manometre camı sağlam, ibre çalışma basıncında (4 bar).
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Boyler ölçüleri (m): R kaplama yarıçapı, Y0 / Y1 kaplama alt / üst, YT üst kapak tepesi
const R = 0.42, Y0 = 0.3, Y1 = 1.95, YT = Y1 + R * 0.35
const EY = 1.6, KY = 1.55, TY = 1.2, RY = 0.72, BY = 0.36, MY = 0.64 // emniyet ventili, kadranlar, termostat, rezistans, boşaltma vanası, muayene kapağı yükseklikleri
const rad = THREE.MathUtils.degToRad
const XE = [0, 0, Math.PI / 2], ZE = [Math.PI / 2, 0, 0] // y eksenli silindiri x / z eksenine çevirir
// P = gövde çevresinde nokta (a açısında, eksenden r), N = o noktanın baktığı yön
const P = (a, r, y) => [Math.cos(rad(a)) * r, y, Math.sin(rad(a)) * r]
const N = a => [Math.cos(rad(a)), 0, Math.sin(rad(a))]

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). Taslaktaki altı nokta parçanın dış yüzüne alındı.
const NOKTA = {
  emniyet_ventili: P(135, R + 0.124, 1.66), anot: [0, YT + 0.0445, 0], manometre: P(18, R + 0.0905, KY + 0.025), rezistans: P(90, R + 0.115, 0.85),
  muayene_kapagi: P(0, R + 0.046, MY - 0.06), topraklama: P(40, R + 0.033, 0.36),
  govde: P(30, R, 1.38), serpantin: [0.12, 1.176, -(R + 0.2)], giris_cikis: [-(R + 0.2), 1.772, -0.12], termometre: P(-18, R + 0.0905, KY + 0.025),
  termostat: P(60, R + 0.075, TY - 0.02), bosaltma_vanasi: P(-45, R + 0.19, BY), isim_plakasi: P(8, R + 0.005, 1.16), pk_etiketi: P(-36, R + 0.005, 1.17)
}
// Noktanın baktığı yön (gövde çevresinde dışa doğru): kamera bu yüzün gerisine geçince nokta arkada. Taslaktaki gibi yönü olmayan nokta
// (üst kapak ortasındaki anot) hiç arkada sayılmaz. Serpantin borusunun tepesi: boru arkada, önden gövde örter.
const YON = {
  emniyet_ventili: N(135), manometre: N(18), rezistans: N(90), muayene_kapagi: N(0), topraklama: N(40), govde: N(30), serpantin: N(-90), giris_cikis: N(180),
  termometre: N(-18), termostat: N(60), bosaltma_vanasi: N(-45), isim_plakasi: N(8), pk_etiketi: N(-36)
}
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const yay = (cx, cy, a, r1, r2) => { const s = Math.sin(rad(a)), c = Math.cos(rad(a)); return `M${cx + s * r1} ${cy - c * r1}L${cx + s * r2} ${cy - c * r2}` }
const kadranCiz = ek => `<circle class="cz" cx="50" cy="46" r="36" fill="#fff"/>${[-135, -90, -45, 0, 45, 90, 135].map(a => `<path class="cz ince" d="${yay(50, 46, a, 26, 32)}"/>`).join('')}
    <rect class="cz koyu" x="45" y="82" width="10" height="12"/>${ek}<circle cx="50" cy="46" r="3" fill="#2b2f34"/>`
const CIZIM = {
  govde: `<rect class="cz koyu" x="10" y="88" width="80" height="6"/><path class="cz" d="M36 80V88M64 80V88"/><rect class="cz dolu" x="28" y="20" width="44" height="60"/>
    <path class="cz koyu" d="M27 22Q27 8 50 8Q73 8 73 22Z"/><rect class="cz koyu" x="27" y="72" width="46" height="8"/>
    <path class="kus" d="M40 32 L46 40 L42 44 L49 54"/><circle class="kus dolu" cx="58" cy="60" r="2"/><circle class="kus dolu" cx="62" cy="65" r="1.6"/>`,
  serpantin: `<rect class="cz dolu" x="18" y="8" width="46" height="84" rx="10"/>${[34, 44, 54, 64].map(y => `<ellipse class="cz ince" cx="41" cy="${y}" rx="16" ry="4"/>`).join('')}
    <path class="cz" d="M57 32H92" style="stroke:#c62828;stroke-width:5"/><path class="cz" d="M57 66H92" style="stroke:#1f5fa8;stroke-width:5"/>
    <path class="cz koyu" d="M76 26h8v12h-8Z"/><path class="cz koyu" d="M76 60h8v12h-8Z"/>${damla(70, 80)}${damla(74, 89)}`,
  giris_cikis: `<rect class="cz dolu" x="24" y="6" width="12" height="88"/><rect class="cz dolu" x="64" y="6" width="12" height="88"/><path class="cz koyu" d="M20 36H40L20 54H40Z"/>
    <path class="cz koyu" d="M60 50H80L60 68H80Z"/><rect x="24" y="14" width="12" height="6" fill="#c62828"/><rect x="64" y="78" width="12" height="6" fill="#1f5fa8"/>
    <path class="cz ince" d="M30 22V12M26 16l4-4 4 4M70 70V80M66 76l4 4 4-4"/>${damla(86, 66)}${damla(89, 76)}`,
  emniyet_ventili: `<rect class="cz koyu" x="36" y="82" width="20" height="10"/><rect class="cz dolu" x="32" y="58" width="28" height="24" rx="3"/><rect class="cz dolu" x="60" y="64" width="14" height="10"/>
    <path class="cz dolu" d="M74 74V92H84V74Z"/><path class="cz dolu" d="M36 58L40 32H52L56 58Z"/><rect class="cz koyu" x="40" y="24" width="12" height="8"/><path class="cz" d="M46 28L16 22"/>
    <path class="kus" d="M24 18V4M19 9l5-5 5 5"/><path class="kus" d="M15 6l18 12M33 6l-18 12"/><circle class="kus dolu" cx="44" cy="44" r="2"/><circle class="kus dolu" cx="49" cy="50" r="1.8"/>`,
  termometre: kadranCiz(`<path class="cz" d="${yay(50, 46, 0, -4, 24)}" stroke-width="2.4"/><text class="olcu" x="50" y="66">°C</text><path class="kus" d="${yay(50, 46, 135, 33, 40)}" stroke-width="3"/>`),
  manometre: kadranCiz(`<path class="kus" d="${yay(50, 46, -135, -4, 22)}"/><text class="olcu" x="50" y="66">bar</text>
    <path class="kus" d="M28 22 L42 38 L36 46 L52 66 M42 38 L60 30" stroke-width="2"/><text class="olcu k" x="22" y="78">0</text>`),
  termostat: `<rect class="cz koyu" x="46" y="80" width="8" height="12"/><rect class="cz dolu" x="20" y="30" width="60" height="50" rx="6"/><circle class="cz" cx="46" cy="52" r="13" fill="#fff"/>
    <path class="cz" d="M46 52L54 44"/><circle class="cz" cx="70" cy="70" r="4" style="fill:#2e9e5b"/><path class="cz ince" d="M20 70H8V94"/>
    <text class="olcu k" x="50" y="20" style="font-size:13px">95 °C</text><path class="kus" d="M36 42l20 20M56 42l-20 20"/>`,
  rezistans: `<rect class="cz koyu" x="56" y="8" width="8" height="84"/><path class="cz kesik" d="M64 44H92M64 56H92M92 44V56"/><rect class="cz dolu" x="48" y="34" width="8" height="32"/>
    <rect class="cz dolu" x="26" y="40" width="22" height="20" rx="4"/><rect class="cz dolu" x="22" y="14" width="30" height="22" rx="2"/><rect class="cz koyu" x="12" y="22" width="10" height="8"/>
    <path class="cz" d="M12 26H6V94"/><path class="kus" d="M2 52l8 6-8 6M14 52l-8 6 8 6" stroke-width="2"/><circle class="kus" cx="17" cy="26" r="7"/>`,
  anot: `<path class="cz dolu" d="M6 66Q50 44 94 66V94H6Z"/><rect class="cz koyu" x="38" y="38" width="24" height="16"/><path class="cz dolu" d="M42 38L44 28H56L58 38Z"/>
    <path class="cz kesik" d="M46 56V94M54 56V94"/><circle class="kus dolu" cx="36" cy="58" r="2"/><circle class="kus dolu" cx="64" cy="57" r="2.2"/><circle class="kus dolu" cx="68" cy="62" r="1.6"/>
    ${damla(30, 72)}${damla(72, 74)}`,
  bosaltma_vanasi: `<rect class="cz dolu" x="6" y="52" width="88" height="12"/><path class="cz koyu" d="M36 46h28v24H36Z"/><circle class="cz dolu" cx="50" cy="58" r="10"/><path class="cz" d="M50 46V36"/>
    <rect class="cz koyu" x="46" y="31" width="44" height="7" rx="3"/>${damla(44, 82)}${damla(54, 88)}<path class="kus" d="M38 73 Q50 79 62 73" stroke-dasharray="3 2"/>`,
  muayene_kapagi: `<circle class="cz dolu" cx="50" cy="44" r="34"/><circle class="cz koyu" cx="50" cy="44" r="24"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<circle class="cz" cx="${50 + 29 * Math.cos(rad(a))}" cy="${44 + 29 * Math.sin(rad(a))}" r="2.6" fill="#fff"/>`).join('')}
    <circle class="kus dolu" cx="${50 + 29 * Math.cos(rad(45))}" cy="${44 + 29 * Math.sin(rad(45))}" r="3"/><path class="kus" d="M32 72 Q50 82 68 72" stroke-dasharray="3 2"/>${damla(50, 88)}${damla(58, 95)}`,
  topraklama: `<rect class="cz dolu" x="6" y="6" width="18" height="70"/><circle class="cz koyu" cx="27" cy="36" r="5"/><path class="cz" d="M33 38Q54 42 62 60V74" style="stroke:#2e9e3a;stroke-width:3.4"/>
    <path class="cz" d="M46 76H78M52 83H72M58 90H66"/><path class="kus" d="M32 22l10 10M42 22l-10 10"/><circle class="kus" cx="27" cy="36" r="9"/>`,
  isim_plakasi: `<rect class="cz" x="14" y="24" width="72" height="52" rx="3" fill="#dfe3e7"/>${[[20, 30], [80, 30], [20, 70], [80, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#7b8189"/>`).join('')}
    <path class="cz ince" d="M26 36H74"/><text class="olcu" x="50" y="52">1000 L</text><path class="cz ince" d="M26 60H74M30 67H70"/><path class="kus" d="M24 72 L40 30 M38 74 L56 28 M54 74 L72 28 M70 72 L78 52" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (beyaz kaplama, gri kapaklar, kırmızı / mavi serpantin boruları, galvaniz su boruları, pirinç ventil) ----
const malzemeler = mat => ({
  kaplama: mat('#eef0f2', 0.1, 0.4), kapak: mat('#8b9299', 0.25, 0.45), ayak: mat('#3a3f45', 0.4, 0.55), beton: mat('#bdbab2', 0, 0.95),
  boru: mat('#a7aeb5', 0.85, 0.35), sicak: mat('#c62828', 0.3, 0.4), soguk: mat('#1f5fa8', 0.3, 0.4), dokum: mat('#5a6470', 0.5, 0.5),
  nikel: mat('#d5d9de', 1, 0.2), krom: mat('#dfe3e8', 1, 0.15), pirinc: mat('#c99a35', 1, 0.28), bakir: mat('#b87333', 1, 0.3),
  kol: mat('#f2b200', 0.1, 0.45), siyah: mat('#1c1e21', 0.1, 0.6), plastik: mat('#4f565e', 0.15, 0.5), gri: mat('#8a9097', 0.2, 0.5),
  beyaz: mat('#f1f3f5', 0.1, 0.35), yesil: mat('#2e9e5b', 0.1, 0.35), huni: mat('#a7aeb5', 0.85, 0.35, { side: THREE.DoubleSide }),
  cam: mat('#ffffff', 0, 0.05, { transparent: true, opacity: 0.18 })
})

function modelKur(model, ekleSahne, M) {
  // Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (serpantin giriş borusu zaten kırmızı, fark edilsin). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; hepsine siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }
  const sil = (r, h, s = 16, r2 = r) => new THREE.CylinderGeometry(r, r2, h, s)
  const dirsek = (p, r = 0.021, m = M.boru) => mesh(new THREE.SphereGeometry(r, 12, 10), m, p)
  // Gövde çevresine yerleştirme: nesneler yerel olarak +x dışa bakacak şekilde (yüzey x = R) çizilir, grup a açısına döner
  function yan(a, ...nesneler) { const g = new THREE.Group(); g.rotation.y = -rad(a); g.add(...nesneler); return g }
  // Küresel vana: gövde orijinde, akış ekseni z; kol üstte, boruya paralel (açık)
  function vana(x = 0, y = 0, z = 0, olcek = 1) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(olcek)
    g.add(mesh(new THREE.SphereGeometry(0.032, 16, 12), M.nikel))
    for (const z of [-0.036, 0.036]) g.add(mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.024, 6).rotateX(Math.PI / 2), M.nikel, [0, 0, z]))
    g.add(mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.03, 8), M.krom, [0, 0.04, 0]))
    g.add(mesh(yb(0.018, 0.01, 0.12, 0.004), M.kol, [0, 0.056, 0.045]))
    return g
  }
  // Kadran çizgisi / ibresi: a = tepeden saat yönünde açı
  const cizgi = (c, m, a, r1, r2) => { c.beginPath(); c.moveTo(m + Math.sin(a) * r1, m - Math.cos(a) * r1); c.lineTo(m + Math.sin(a) * r2, m - Math.cos(a) * r2); c.stroke() }
  // 270° kadran: en büyük değer, ana / ara çizgi adımı, ibre değeri, birim
  const kadranDoku = (enb, ana, ara, ibre, birim, ek) => tuvalDoku(256, 256, (c, w) => {
    const m = w / 2, aci = v => rad(-135 + v / enb * 270)
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m, m, 126, 0, Math.PI * 2); c.fill()
    c.strokeStyle = '#1f2328'; c.lineCap = 'round'; c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.textBaseline = 'middle'
    for (let v = 0; v <= enb + 1e-6; v += ara) { const a = Math.abs(v / ana - Math.round(v / ana)) < 1e-6; c.lineWidth = a ? 5 : 2.5; cizgi(c, m, aci(v), a ? 94 : 104, 116) }
    c.font = '700 22px Segoe UI, Arial'
    for (let v = 0; v <= enb + 1e-6; v += ana) c.fillText(+v.toFixed(1), m + Math.sin(aci(v)) * 74, m - Math.cos(aci(v)) * 74)
    c.font = '600 22px Segoe UI, Arial'; c.fillText(birim, m, m + 50)
    ek?.(c, m, aci)
    c.strokeStyle = '#1f2328'; c.lineWidth = 6; cizgi(c, m, aci(ibre), -14, 92); c.beginPath(); c.arc(m, m, 11, 0, Math.PI * 2); c.fill()
  })
  // Kadran: gövdeden çıkan sap, kasa, krom çerçeve, tuval yüz (yerel +x yönünde); cam ayrı (işaretsiz)
  const kadran = (y, doku) => [cubuk([R - 0.01, y, 0], [R + 0.055, y, 0], 0.011, M.pirinc), mesh(sil(0.012, 0.02, 6), M.pirinc, [R + 0.03, y, 0], XE),
    mesh(sil(0.06, 0.035, 32), M.siyah, [R + 0.072, y, 0], XE), mesh(new THREE.TorusGeometry(0.058, 0.006, 8, 40), M.krom, [R + 0.09, y, 0], [0, Math.PI / 2, 0]),
    mesh(new THREE.CircleGeometry(0.054, 40), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.4 }), [R + 0.0902, y, 0], [0, Math.PI / 2, 0])]
  const kadranCam = y => mesh(new THREE.CircleGeometry(0.054, 40), M.cam, [R + 0.093, y, 0], [0, Math.PI / 2, 0])

  // ---- Zemin: yuvarlak beton kaide; boyler ayakları ----
  ekle(null, mesh(sil(0.55, 0.08, 48), M.beton, [0, 0.04, 0]),
    ...[45, 135, 225, 315].flatMap(a => [mesh(sil(0.02, 0.18, 10), M.ayak, P(a, 0.3, 0.17)), mesh(sil(0.045, 0.012, 16), M.ayak, P(a, 0.3, 0.086))]))

  // ---- Gövde: beyaz izolasyonlu kaplama, gri alt bilezik + alt kubbe, gri üst bilezik + üst kapak ----
  ekle('govde', mesh(sil(R, Y1 - Y0, 48), M.kaplama, [0, (Y0 + Y1) / 2, 0]),
    mesh(sil(R + 0.006, 0.1, 48), M.kapak, [0, Y0 + 0.05, 0]), mesh(new THREE.SphereGeometry(R, 40, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 0.25, 1), M.kapak, [0, Y0, 0]),
    mesh(sil(R + 0.006, 0.06, 48), M.kapak, [0, Y1 - 0.02, 0]), mesh(new THREE.SphereGeometry(R, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.35, 1), M.kapak, [0, Y1, 0]))

  // ---- Serpantin giriş (kırmızı, üstte) ve çıkış (mavi, altta): flanş, boru, küresel vana, dirsek, zemine inen boru ----
  ekle('serpantin', yan(-90, ...[[1.15, 0.12, M.sicak], [0.55, -0.12, M.soguk]].flatMap(([y, z, m]) => {
    const v = vana(R + 0.13, y, z, 1.4); v.rotation.y = Math.PI / 2
    return [mesh(sil(0.05, 0.025, 20), M.dokum, [R - 0.008, y, z], XE), cubuk([R - 0.03, y, z], [R + 0.25, y, z], 0.026, m), v, dirsek([R + 0.25, y, z], 0.03, m),
      cubuk([R + 0.25, y, z], [R + 0.25, 0.01, z], 0.026, m), mesh(sil(0.05, 0.015, 20), M.dokum, [R + 0.25, 0.008, z])]
  })))

  // ---- Soğuk su girişi (altta) + sıcak su çıkışı (üstte): galvaniz boru, renkli işaret bandı, vana, zemine inen boru ----
  ekle('giris_cikis', yan(180, ...[[1.75, 0.12, M.sicak], [0.45, -0.12, M.soguk]].flatMap(([y, z, m]) => {
    const v = vana(R + 0.15, y, z, 1.2); v.rotation.y = Math.PI / 2
    return [mesh(sil(0.045, 0.025, 20), M.dokum, [R - 0.008, y, z], XE), cubuk([R - 0.03, y, z], [R + 0.25, y, z], 0.022, M.boru), mesh(sil(0.025, 0.04, 16), m, [R + 0.06, y, z], XE),
      v, dirsek([R + 0.25, y, z], 0.026), cubuk([R + 0.25, y, z], [R + 0.25, 0.01, z], 0.022, M.boru), mesh(sil(0.025, 0.04, 16), m, [R + 0.25, 0.3, z]), mesh(sil(0.045, 0.015, 20), M.dokum, [R + 0.25, 0.008, z])]
  })))

  // ---- Emniyet ventili (basınç-sıcaklık, pirinç): bağlantı sapı, altıgen, gövde, yay kapağı, şapka, test kolu; tahliye borusu + huni (açık hava boşluklu) ----
  ekle('emniyet_ventili', yan(135, cubuk([R - 0.01, EY, 0], [R + 0.08, EY, 0], 0.016, M.pirinc), mesh(sil(0.028, 0.02, 6), M.pirinc, [R + 0.05, EY, 0], XE),
    mesh(sil(0.03, 0.07, 18), M.pirinc, [R + 0.1, EY, 0]), mesh(sil(0.018, 0.07, 16, 0.028), M.pirinc, [R + 0.1, EY + 0.07, 0]),
    mesh(sil(0.02, 0.025, 16), M.siyah, [R + 0.1, EY + 0.115, 0]), mesh(yb(0.014, 0.01, 0.1, 0.004), M.kol, [R + 0.1, EY + 0.125, 0.04], [0.18, 0, 0])))
  ekle(null, yan(135, cubuk([R + 0.1, EY - 0.035, 0], [R + 0.1, 0.32, 0], 0.014, M.boru), mesh(new THREE.CylinderGeometry(0.055, 0.022, 0.08, 16, 1, true), M.huni, [R + 0.1, 0.25, 0]),
    cubuk([R + 0.1, 0.21, 0], [R + 0.1, 0.08, 0], 0.015, M.boru)))

  // ---- Termometre ve manometre (ön üstte, kadranlar tuval); manometrede 6 bar işletme sınırı kırmızı ----
  const termoDoku = kadranDoku(120, 40, 10, 60, '°C')
  const manoDoku = kadranDoku(10, 2, 1, 4, 'bar', (c, m, aci) => { c.strokeStyle = '#d32f2f'; c.lineWidth = 8; cizgi(c, m, aci(6), 90, 122) })
  ekle('termometre', yan(-18, ...kadran(KY, termoDoku)))
  ekle('manometre', yan(18, ...kadran(KY, manoDoku)))
  ekle(null, yan(-18, kadranCam(KY)), yan(18, kadranCam(KY)))

  // ---- Termostat (yanda): daldırma kovanı, gri kutu, ayar düğmesi + işaret, sinyal lambası; kablosu rezistans kutusuna ----
  ekle('termostat', yan(60, mesh(sil(0.016, 0.04, 12), M.pirinc, [R + 0.005, TY - 0.04, 0], XE), mesh(yb(0.07, 0.16, 0.11, 0.012), M.gri, [R + 0.04, TY, 0]),
    mesh(sil(0.032, 0.02, 24), M.beyaz, [R + 0.083, TY + 0.025, 0], XE), mesh(yb(0.006, 0.04, 0.008, 0.002), M.siyah, [R + 0.094, TY + 0.025, 0]),
    mesh(sil(0.01, 0.01, 12), M.yesil, [R + 0.077, TY - 0.05, 0.03], XE), mesh(sil(0.01, 0.025, 6), M.siyah, [R + 0.04, TY - 0.09, 0])))
  ekle(null, cubuk(P(60, R + 0.04, TY - 0.1), P(90, R + 0.07, 0.9), 0.004, M.siyah))

  // ---- Elektrikli ısıtıcı: flanş + cıvatalar, rezistans kapağı, üstünde kablo kutusu (kapaklı), rakor + kablo zemine ----
  ekle('rezistans', yan(90, mesh(sil(0.1, 0.04, 28), M.nikel, [R, RY, 0], XE),
    ...[0, 60, 120, 180, 240, 300].map(a => mesh(sil(0.009, 0.02, 6), M.krom, [R + 0.025, RY + 0.08 * Math.sin(rad(a)), 0.08 * Math.cos(rad(a))], XE)),
    mesh(sil(0.072, 0.09, 24), M.plastik, [R + 0.065, RY, 0], XE), mesh(sil(0.06, 0.012, 24), M.gri, [R + 0.114, RY, 0], XE),
    mesh(yb(0.09, 0.1, 0.13, 0.01), M.gri, [R + 0.065, 0.85, 0]), mesh(yb(0.006, 0.085, 0.115, 0.004), M.beyaz, [R + 0.112, 0.85, 0]),
    mesh(sil(0.014, 0.03, 8), M.siyah, [R + 0.065, 0.83, 0.075], ZE),
    cubuk([R + 0.065, 0.83, 0.09], [R + 0.065, 0.83, 0.16], 0.007, M.siyah), dirsek([R + 0.065, 0.83, 0.16], 0.008, M.siyah), cubuk([R + 0.065, 0.83, 0.16], [R + 0.065, 0.08, 0.16], 0.007, M.siyah)))

  // ---- Magnezyum anot kapağı (üst kapak ortasında): altıgen tapa + plastik başlık ----
  ekle('anot', mesh(sil(0.036, 0.03, 6), M.krom, [0, YT + 0.005, 0]), mesh(sil(0.022, 0.025, 16, 0.028), M.plastik, [0, YT + 0.032, 0]))

  // ---- Alt boşaltma vanası: ağız borusu, küresel vana, hortum rakoru + tapa ----
  const bVana = vana(R + 0.09, BY, 0, 0.9); bVana.rotation.y = Math.PI / 2
  ekle(null, yan(-45, cubuk([R - 0.01, BY, 0], [R + 0.06, BY, 0], 0.014, M.boru)))
  ekle('bosaltma_vanasi', yan(-45, bVana, mesh(sil(0.014, 0.05, 12), M.pirinc, [R + 0.15, BY, 0], XE), mesh(sil(0.02, 0.02, 12), M.pirinc, [R + 0.18, BY, 0], XE)))

  // ---- Temizleme (muayene) kapağı (ön altta): gövde flanşı, kapak, 8 cıvata ----
  ekle('muayene_kapagi', yan(0, mesh(sil(0.135, 0.05, 32), M.dokum, [R, MY, 0], XE), mesh(sil(0.12, 0.022, 32), M.nikel, [R + 0.035, MY, 0], XE),
    ...[0, 45, 90, 135, 180, 225, 270, 315].map(a => mesh(sil(0.011, 0.025, 6), M.krom, [R + 0.05, MY + 0.1 * Math.sin(rad(a)), 0.1 * Math.cos(rad(a))], XE)),
    mesh(sil(0.03, 0.012, 20), M.dokum, [R + 0.05, MY, 0], XE)))

  // ---- Topraklama: alt bilezikte pirinç cıvata + bakır pabuç, sarı-yeşil iletken, kaidede bakır bara (izolatörlü) ----
  const ysDoku = tuvalDoku(64, 64, (c, w) => { c.fillStyle = '#2e9e3a'; c.fillRect(0, 0, w, w); c.fillStyle = '#f2d21b'; for (let i = -1; i < 3; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 16, 0); c.lineTo(i * 32 + 48, w); c.lineTo(i * 32 + 32, w); c.fill() } })
  ysDoku.wrapS = ysDoku.wrapT = THREE.RepeatWrapping; ysDoku.repeat.set(1, 6)
  const ysMat = new THREE.MeshStandardMaterial({ map: ysDoku, roughness: 0.5 })
  ekle('topraklama', yan(40, mesh(sil(0.012, 0.03, 6), M.pirinc, [R + 0.012, 0.36, 0], XE), mesh(yb(0.006, 0.03, 0.022, 0.003), M.bakir, [R + 0.03, 0.36, 0]),
    cubuk([R + 0.034, 0.35, 0], [R + 0.1, 0.12, 0], 0.006, ysMat), cubuk([R + 0.1, 0.12, 0], [R + 0.1, 0.1, 0], 0.006, ysMat),
    mesh(yb(0.03, 0.008, 0.16, 0.002), M.bakir, [R + 0.1, 0.098, 0]), ...[-0.06, 0.06].map(z => mesh(sil(0.01, 0.016, 10), M.siyah, [R + 0.1, 0.087, z]))))

  // ---- İsim plakası (ön yüzde gövdeye uyan kavisli metal plaka, tuval) ----
  const plakaDoku = tuvalDoku(320, 200, (c, w, h) => {
    c.fillStyle = '#cdd2d7'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a4f55'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { c.fillStyle = '#7b8189'; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill() }
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 23px Segoe UI, Arial'; c.fillText('SICAK SU BOYLERİ', w / 2, 44)
    c.fillRect(30, 56, w - 60, 2)
    c.font = '800 34px Segoe UI, Arial'; c.fillText('1000 L · PS 10 bar', w / 2, 102)
    c.font = '600 19px Segoe UI, Arial'; c.fillText('Serpantin PS 6 bar · TS 95 °C', w / 2, 138); c.fillText('Seri no B-2018-0312 · 2018', w / 2, 168)
  })
  const kavis = (r, w, h) => new THREE.CylinderGeometry(r, r, h, 12, 1, true, Math.PI / 2 - w / r / 2, w / r)
  ekle('isim_plakasi', mesh(kavis(R + 0.003, 0.23, 0.15), M.krom, [0, 1.12, 0]),
    mesh(kavis(R + 0.005, 0.22, 0.14), new THREE.MeshStandardMaterial({ map: plakaDoku, roughness: 0.45, metalness: 0.4 }), [0, 1.12, 0]))

  // ---- Periyodik kontrol etiketi: ön yüzde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', yan(-36, mesh(new THREE.CircleGeometry(0.05, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [R + 0.005, 1.15, 0], [0, Math.PI / 2, 0])))
}

export default {
  ADLAR: MODEL_PARCALARI.boyler, NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.6, platform: { r: [0.85, 0.88], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
