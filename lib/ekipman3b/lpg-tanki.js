// LPG tankı (yer üstü, yatay, tel çitli tank alanı) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\lpg-tanki-bulgu-3b.html.
// Model: tank ekseni x boyunca (y = 1 m), önü +z (isim plakası, çit kapısı); tepede vana dom'u; y yukarı; ölçüler metre.
// Taslaktan farkı: iki beton kaide de ve tel çitin tamamı (direkler, örgü, kapı, kilit) işaretli parça (taslakta sağ kaide ve kapı);
// taslaktaki dikdörtgen beton zemin + çakıl yuvarlak platformun yerine modelKur'da sahneye eklenir.
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): kaideler sağlam, ventil çıkışı yukarı, gösterge camı sağlam,
// kablo kazığa bağlı, çit kapısı kapalı ve kilitli, söndürücü etiketi 2027.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Tank ölçüleri (m): yarıçap, silindirik gövdenin yarı boyu, bombe yüksekliği, eksen yüksekliği; tank ekseni x boyunca
const R = 0.65, L2 = 1.5, KB = 0.3, TY = 1.0
const PY = 1.70 // vana dom'u taban plakasının üst yüzü
// Çit: dikdörtgen (x ±CX, z ±CZ), yükseklik CH; ön yüzde kapı x KA..KB2
const CX = 2.3, CZ = 1.3, CH = 1.5, KA = 0.6, KB2 = 1.6
const rad = THREE.MathUtils.degToRad
const DOM = [0, 0.6, 1] // dom içindeki parçalar: üstten ve önden görünür, arkadan açık kapak örter

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  topraklama: [-1.45, 0.09, 0.915], emniyet_ventili: [0.13, 1.92, -0.076], seviye_gostergesi: [-0.12, 1.77, 0.1], cit: [KB2, 1.0, CZ + 0.06],
  sondurucu: [-1.75, 0.72, CZ + 0.19], kaide: [1.0, 0.16, 0.525],
  tank: [0.1, 0.75, 0.6], dom_kapagi: [0, 2.1043, -0.3865], manometre: [0.1, 1.7973, 0.1804], dolum_agzi: [-0.02, PY + 0.12, -0.14], cikis_vanasi: [0.2, PY + 0.1, 0.088],
  regulator: [0.455, PY + 0.09, 0.12], gaz_hatti: [1.2, PY + 0.061, 0.06], uyari_levhasi: [-0.58, 1.0, CZ + 0.018], isim_plakasi: [-0.55, 1.05, R + 0.0075], pk_etiketi: [0.55, 1.05, R + 0.004]
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada. Taslaktaki gibi.
// Dom kapağı: arkaya açık kapağın iç yüzü (-105° dönük); manometre: öne eğik kadran (-35°); gaz hattı: tank üstündeki borunun tepesi (hep görünür).
const YON = {
  emniyet_ventili: DOM, seviye_gostergesi: DOM, dolum_agzi: DOM, cikis_vanasi: DOM,
  dom_kapagi: [0, 0.2588, 0.9659], manometre: [0, 0.5736, 0.8192], gaz_hatti: [0, 1, 0]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const capraz = (x, y, s = 8) => `<path class="kus" d="M${x - s / 2} ${y - s / 2}l${s} ${s}M${x + s / 2} ${y - s / 2}l${-s} ${s}"/>`
const kadranCiz = ek => `<circle class="cz" cx="50" cy="48" r="34" fill="#fff"/>${Array.from({ length: 9 }, (_, i) => { const a = rad(-135 + i * 33.75), s = Math.sin(a), c = Math.cos(a); return `<path class="cz ince" d="M${50 + s * 26} ${48 - c * 26}L${50 + s * 31} ${48 - c * 31}"/>` }).join('')}
    <circle cx="50" cy="48" r="3" fill="#2b2f34"/>${ek}`
const CIZIM = {
  tank: `<path class="cz dolu" d="M26 38H74Q92 38 92 56Q92 74 74 74H26Q8 74 8 56Q8 38 26 38Z"/><path class="cz kesik" d="M26 38V74M74 38V74"/><rect class="cz koyu" x="42" y="29" width="16" height="9"/>
    <circle class="kus dolu" cx="40" cy="68" r="2.4"/><circle class="kus dolu" cx="50" cy="70" r="1.8"/><circle class="kus dolu" cx="58" cy="67" r="2.2"/><path class="kus" d="M32 62Q50 76 68 62" stroke-dasharray="3 2.5"/>`,
  kaide: `<path class="cz kesik" d="M12 16Q50 66 88 16"/><path class="cz dolu" d="M26 52V38Q50 54 74 38V52Z"/><rect class="cz koyu" x="22" y="52" width="56" height="6"/>
    <rect class="cz" x="16" y="58" width="68" height="30" fill="#dcdcd6"/><path class="cz ince" d="M6 88H94"/><path class="kus" d="M58 60 L51 68 L58 75 L52 83 L55 88"/>`,
  dom_kapagi: `<path class="cz ince" d="M6 84Q50 72 94 84"/><rect class="cz dolu" x="30" y="54" width="42" height="24"/><rect class="cz koyu" x="28" y="50" width="46" height="5" rx="2"/>
    <path class="cz dolu" d="M28 50L20 16L27 14L35 50Z"/><circle class="cz" cx="30" cy="50" r="3" fill="#fff"/>${capraz(44, 38)}`,
  emniyet_ventili: `<rect class="cz koyu" x="32" y="80" width="22" height="10"/><rect class="cz dolu" x="35" y="52" width="16" height="28"/><path class="cz dolu" d="M35 52Q35 40 47 40H80V50H51V52Z"/>
    <path class="kus" d="M43 34V12M37 18L43 11L49 18" stroke-dasharray="3 2.5"/>${capraz(84, 45, 10)}`,
  seviye_gostergesi: `${kadranCiz('<path class="cz" d="M50 48L36 40" stroke-width="2.6"/><text class="olcu" x="50" y="70">%</text>')}
    <path class="kus" d="M60 22L54 40L66 48L58 70M54 40L38 44M66 48L82 42"/>`,
  manometre: `${kadranCiz('<path class="cz" d="M50 48L36 34" stroke-width="2.6"/><rect class="cz koyu" x="45" y="82" width="10" height="10"/>')}
    <path class="kus" d="M${50 + Math.sin(rad(51.6)) * 24} ${48 - Math.cos(rad(51.6)) * 24}L${50 + Math.sin(rad(51.6)) * 34} ${48 - Math.cos(rad(51.6)) * 34}" stroke-dasharray="2.5 2"/><text class="olcu k" x="84" y="26">17</text>`,
  dolum_agzi: `<rect class="cz koyu" x="34" y="78" width="32" height="12"/><rect class="cz dolu" x="37" y="48" width="26" height="30"/><path class="cz ince" d="M37 56H63M37 63H63M37 70H63"/>
    <rect class="kus" x="33" y="26" width="34" height="16" rx="3" stroke-dasharray="3 2.5"/>${capraz(80, 26)}`,
  cikis_vanasi: `<rect class="cz dolu" x="8" y="62" width="84" height="10"/><path class="cz koyu" d="M36 52h28v28H36Z"/><path class="cz" d="M50 52V36"/><ellipse class="cz" cx="50" cy="32" rx="22" ry="6" fill="#f3d0cf"/>
    ${damla(30, 84)}${damla(68, 88)}${damla(48, 94)}`,
  regulator: `<rect class="cz dolu" x="6" y="62" width="28" height="10"/><rect class="cz" x="66" y="62" width="28" height="10" fill="#f6d65a"/><rect class="cz koyu" x="34" y="56" width="32" height="22" rx="3"/>
    <ellipse class="cz dolu" cx="50" cy="44" rx="30" ry="10"/><rect class="cz koyu" x="46" y="24" width="8" height="10"/>${capraz(28, 86)}${damla(70, 88)}`,
  gaz_hatti: `<path d="M10 24H68Q80 24 80 36V92" fill="none" stroke="#2b2f34" stroke-width="12" stroke-linejoin="round"/><path d="M10 24H68Q80 24 80 36V92" fill="none" stroke="#f6d65a" stroke-width="7.5" stroke-linejoin="round"/>
    <circle class="kus dolu" cx="80" cy="58" r="2.4"/><circle class="kus dolu" cx="78" cy="68" r="1.8"/><circle class="kus dolu" cx="36" cy="24" r="2"/><path class="kus" d="M58 46H70M58 46V60H70" stroke-dasharray="3 2.5"/>`,
  topraklama: `<path class="cz ince" d="M6 70H94"/><rect class="cz" x="62" y="40" width="8" height="50" fill="#d9a06b"/><rect class="cz koyu" x="58" y="46" width="16" height="9"/>
    <path d="M10 14Q14 50 34 60Q40 63 46 66" fill="none" stroke="#2e8b3a" stroke-width="4.5" stroke-linecap="round"/><path d="M10 14Q14 50 34 60Q40 63 46 66" fill="none" stroke="#f2c200" stroke-width="4.5" stroke-dasharray="5 5"/>
    <circle class="kus" cx="53" cy="58" r="10" stroke-dasharray="3 2.5"/>`,
  cit: `<path class="cz" d="M12 18V88M54 18V88M88 18V88"/><path class="cz" d="M12 20H54"/><path class="cz ince" d="M12 36L28 20M12 56L48 20M12 76L54 34M22 86L54 54M42 86L54 74M12 36L54 78M12 56L42 86M12 76L22 86M28 20L54 46M48 20L54 26"/>
    <path class="cz" d="M54 22L72 30V86L54 84"/><rect class="kus" x="79" y="50" width="14" height="12" rx="2"/><path class="kus" d="M82 50V42Q86 34 90 40"/>`,
  uyari_levhasi: `<rect class="cz" x="12" y="22" width="76" height="56" rx="3" fill="#fff"/><rect class="cz koyu" x="12" y="22" width="76" height="14" rx="3"/><text class="olcu" x="50" y="55" style="font-size:15px">LPG</text>
    <path class="cz ince" d="M24 66H76M30 72H70"/><path class="kus" d="M20 76 L36 40 M36 78 L54 38 M54 78 L72 38 M70 76 L80 54" stroke-dasharray="3 2.5"/>`,
  sondurucu: `<rect class="cz dolu" x="36" y="30" width="28" height="60" rx="10"/><path class="cz koyu" d="M42 30V20H58V30Z"/><path class="cz" d="M58 18H76M50 20V12H72"/><path class="cz" d="M42 24Q22 32 28 74"/>
    <rect class="kus" x="40" y="50" width="20" height="18" rx="2"/><path class="kus" d="M44 56h12M44 62h8"/>`,
  isim_plakasi: `<rect class="cz" x="14" y="24" width="72" height="52" rx="3" fill="#dfe3e7"/>${[[20, 30], [80, 30], [20, 70], [80, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#7b8189"/>`).join('')}
    <path class="cz ince" d="M26 36H74"/><text class="olcu" x="50" y="52">V · PS</text><path class="cz ince" d="M26 60H74M30 67H70"/><path class="kus" d="M24 72 L40 30 M38 74 L56 28 M54 74 L72 28 M70 72 L78 52" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// Tuval dokusunu tekrarlı yapar (tel örgü, çakıl, kablo şeridi)
const tekrarli = (d, x, y) => { d.wrapS = d.wrapT = THREE.RepeatWrapping; d.repeat.set(x, y); return d }

// ---- Malzemeler (beyaz tank, gri dom kapağı, beton kaide, pirinç ventil, sarı gaz borusu, galvaniz çit) ----
const malzemeler = mat => {
  // Tel örgü: saydam zemin üstünde baklava gözler (renk malzemeden); topraklama kablosu: yeşil-sarı şerit
  const telDoku = tekrarli(tuvalDoku(32, 32, (c, w) => { c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, w); c.moveTo(w, 0); c.lineTo(0, w); c.stroke() }), 1, 1)
  const kabloDoku = tekrarli(tuvalDoku(32, 4, c => { c.fillStyle = '#2e8b3a'; c.fillRect(0, 0, 16, 4); c.fillStyle = '#f2c200'; c.fillRect(16, 0, 16, 4) }), 40, 1)
  return {
    tank: mat('#f1f2ef', 0.15, 0.35), dikis: mat('#dcded9', 0.2, 0.4), dom: mat('#d9dde1', 0.3, 0.4), domIc: mat('#b9bec4', 0.3, 0.5, { side: THREE.DoubleSide }),
    beton: mat('#bdbab2', 0, 0.95), celik: mat('#5b6168', 0.5, 0.5),
    pirinc: mat('#c99a35', 1, 0.28), boru: mat('#a7aeb5', 0.85, 0.35), sariBoru: mat('#f2c200', 0.2, 0.45), siyah: mat('#1c1e21', 0.1, 0.6),
    krom: mat('#dfe3e8', 1, 0.15), cam: mat('#ffffff', 0, 0.05, { transparent: true, opacity: 0.18 }), kirmiziCark: mat('#c62828', 0.2, 0.45),
    regulator: mat('#7a8a99', 0.4, 0.45), bakir: mat('#c47a3e', 0.9, 0.3), kablo: mat('#ffffff', 0, 0.6, { map: kabloDoku }),
    direk: mat('#9aa1a8', 0.8, 0.35), tel: mat('#8d949b', 0.7, 0.4, { map: telDoku, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }),
    kilit: mat('#c9a13a', 0.9, 0.3), levhaArka: mat('#9aa0a7', 0.5, 0.5), sondurucu: mat('#c62828', 0.3, 0.35), cinko: mat('#b9bfc6', 0.9, 0.3)
  }
}

// ---- Model yardımcıları (taslaktan; ortak olanlar yardimci.js'te) ----
// Köşeli hat: noktalar arası çubuk + köşelerde küre dirsek
function hat(noktalar, r, m) {
  const g = new THREE.Group()
  for (let k = 1; k < noktalar.length; k++) g.add(cubuk(noktalar[k - 1], noktalar[k], r, m))
  for (let k = 1; k < noktalar.length - 1; k++) g.add(mesh(new THREE.SphereGeometry(r * 1.25, 10, 8), m, noktalar[k]))
  return g
}
const grup = ([x, y, z], don, ...nesneler) => { const g = new THREE.Group(); g.position.set(x, y, z); if (don) g.rotation.set(...don); g.add(...nesneler); return g }
// Düzlemin UV'sini büyüt (tel örgü dokusu boy / yüksekliğe göre tekrar etsin)
const uvOlcek = (geo, sx, sy) => { const uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * sx, uv.getY(k) * sy); return geo }
// Kadran dokusu: v0..v1 ölçek, kırmızı çizgi, ibre
function kadranDoku(v0, v1, adim, birim, kirmizi, ibre) {
  return tuvalDoku(256, 256, (c, w) => {
    const m = w / 2, aci = v => rad(-135 + (v - v0) / (v1 - v0) * 270)
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m, m, 126, 0, Math.PI * 2); c.fill()
    c.strokeStyle = '#1f2328'; c.lineCap = 'round'
    for (let k = 0; k <= (v1 - v0) / adim * 2; k++) {
      const a = aci(v0 + k * adim / 2), b = k % 2 === 0 ? 92 : 102
      c.lineWidth = k % 2 === 0 ? 5 : 2.5; c.beginPath(); c.moveTo(m + Math.sin(a) * b, m - Math.cos(a) * b); c.lineTo(m + Math.sin(a) * 114, m - Math.cos(a) * 114); c.stroke()
    }
    c.fillStyle = '#1f2328'; c.font = '700 22px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'
    for (let v = v0; v <= v1; v += adim * 2) { const a = aci(v); c.fillText(v, m + Math.sin(a) * 70, m - Math.cos(a) * 70) }
    c.font = '600 22px Segoe UI, Arial'; c.fillText(birim, m, m + 52)
    const k = aci(kirmizi); c.strokeStyle = '#d32f2f'; c.lineWidth = 9; c.beginPath(); c.moveTo(m + Math.sin(k) * 88, m - Math.cos(k) * 88); c.lineTo(m + Math.sin(k) * 122, m - Math.cos(k) * 122); c.stroke()
    const n = aci(ibre); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.beginPath(); c.moveTo(m - Math.sin(n) * 16, m + Math.cos(n) * 16); c.lineTo(m + Math.sin(n) * 98, m - Math.cos(n) * 98); c.stroke()
    c.beginPath(); c.arc(m, m, 11, 0, Math.PI * 2); c.fill()
  })
}
// Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (vurgu.isik). sahne.js yalnız ışığı (emissive) olan malzemeyi ışıttığı için
// anahtarlı parçaların ışıksız malzemelerine gözle görülmeyen bir ışık (#000001) verilir.
const isikli = ekle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && m.material.emissive && !m.material.emissive.getHex()) m.material.emissive.setHex(1) })
  ekle(ad, ...nesneler)
}

function modelKur(model, ekleAsil, M) {
  const ekle = isikli(ekleAsil)

  // ---- Zemin (taslaktaki gibi): beton zemin platformu + çit içinde çakıl. Yuvarlak platform gizli (platform.olcek 0).
  // Modelin üst nesnesine (sahne; sahne.js modeli modelKur'dan önce sahneye ekler) konur: modelin sınır küresine, dolayısıyla dönüş merkezine ve kadraja girmez.
  const cakilDoku = tekrarli(tuvalDoku(256, 256, (c, w) => {
    c.fillStyle = '#a29d92'; c.fillRect(0, 0, w, w)
    for (let k = 0; k < 900; k++) { const g = 100 + Math.random() * 90 | 0; c.fillStyle = `rgb(${g},${g - 4},${g - 12})`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * w, 1.5 + Math.random() * 3, 1 + Math.random() * 2, Math.random() * 3, 0, Math.PI * 2); c.fill() }
  }), 6, 3.4)
  const zemin = [mesh(yb(5.3, 0.06, 3.4, 0.02), new THREE.MeshStandardMaterial({ color: '#d6d4cd', roughness: 0.95 }), [0, -0.03, 0.05]),
    mesh(new THREE.PlaneGeometry(2 * CX, 2 * CZ).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: cakilDoku, roughness: 1 }), [0, 0.002, 0])]
  for (const z of zemin) z.receiveShadow = true
  ;(model.parent || model).add(...zemin)

  // ---- Tank: silindirik gövde + bombeli (2:1 eliptik) uçlar tek Lathe; çevresel kaynak dikişleri ----
  const prof = []
  for (let i = 0; i <= 14; i++) { const t = i / 14 * Math.PI / 2; prof.push(new THREE.Vector2(R * Math.sin(t), -L2 - KB * Math.cos(t))) }
  for (let i = 0; i <= 14; i++) { const t = i / 14 * Math.PI / 2; prof.push(new THREE.Vector2(R * Math.cos(t), L2 + KB * Math.sin(t))) }
  ekle('tank', mesh(new THREE.LatheGeometry(prof, 56).rotateZ(-Math.PI / 2), M.tank, [0, TY, 0]))
  for (const x of [-L2, L2]) ekle(null, mesh(new THREE.TorusGeometry(R + 0.002, 0.007, 6, 64).rotateY(Math.PI / 2), M.dikis, [x, TY, 0]))

  // ---- Kaideler: beton blok + çelik taban plakası + gövde levhası + gövdeyi alttan saran semer bandı ----
  function kaide(x) {
    const parca = [mesh(yb(0.46, 0.28, 1.05, 0.02), M.beton, [x, 0.14, 0]), mesh(yb(0.3, 0.02, 0.9, 0.006), M.celik, [x, 0.29, 0]),
      mesh(yb(0.02, 0.22, 0.84, 0.005), M.celik, [x, 0.41, 0]),
      mesh(new THREE.CylinderGeometry(R + 0.012, R + 0.012, 0.2, 20, 1, true, 7 * Math.PI / 6, 2 * Math.PI / 3).rotateZ(Math.PI / 2), M.celik, [x, TY, 0])]
    ekle('kaide', ...parca)
  }
  kaide(-1.0); kaide(1.0)

  // ---- Vana dom'u: tank tepesinde boğaz, taban plakası, arkaya menteşeli açık koruma kapağı ----
  ekle('dom_kapagi', mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.23, 36, 1, true), M.domIc, [0, 1.685, 0]),
    mesh(new THREE.TorusGeometry(0.3, 0.01, 6, 36).rotateX(Math.PI / 2), M.dom, [0, 1.8, 0]),
    mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 8).rotateZ(Math.PI / 2), M.krom, [0, 1.8, -0.305]),
    grup([0, 1.8, -0.305], [rad(-105), 0, 0], mesh(new THREE.CylinderGeometry(0.315, 0.315, 0.018, 36), M.dom, [0, 0.009, 0.315]),
      mesh(new THREE.CylinderGeometry(0.315, 0.315, 0.05, 36, 1, true), M.domIc, [0, -0.025, 0.315])))
  ekle(null, mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.02, 36), M.celik, [0, PY - 0.01, 0]))

  // ---- Emniyet (tahliye) ventili: pirinç gövde, yukarı bakan tahliye borusu ----
  ekle('emniyet_ventili', mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 6), M.pirinc, [0.13, PY + 0.015, -0.1]),
    mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.12, 16), M.pirinc, [0.13, PY + 0.09, -0.1]),
    cubuk([0.13, PY + 0.15, -0.1], [0.13, PY + 0.3, -0.1], 0.024, M.pirinc))

  // ---- Seviye göstergesi (şamandıralı): gövde, öne eğik % kadranı, cam ----
  const SVX = -0.12, SVZ = 0.09
  ekle(null, mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 6), M.pirinc, [SVX, PY + 0.015, SVZ]))
  ekle('seviye_gostergesi', grup([SVX, PY + 0.03, SVZ], [rad(22), 0, 0],
    mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.04, 32), M.siyah, [0, 0.02, 0]),
    mesh(new THREE.TorusGeometry(0.07, 0.006, 6, 32).rotateX(Math.PI / 2), M.krom, [0, 0.041, 0]),
    mesh(new THREE.CircleGeometry(0.065, 32).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: kadranDoku(0, 100, 10, '% LPG', 85, 35), roughness: 0.4 }), [0, 0.0405, 0])))
  ekle(null, grup([SVX, PY + 0.03, SVZ], [rad(22), 0, 0], mesh(new THREE.CircleGeometry(0.065, 32).rotateX(-Math.PI / 2), M.cam, [0, 0.043, 0])))

  // ---- Manometre: kısa bağlantı borusu, öne bakan kadran ----
  ekle(null, cubuk([0.1, PY, 0.17], [0.1, PY + 0.06, 0.17], 0.008, M.boru))
  ekle('manometre', grup([0.1, PY + 0.09, 0.17], [rad(-35), 0, 0],
    mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.025, 28).rotateX(Math.PI / 2), M.siyah),
    mesh(new THREE.TorusGeometry(0.041, 0.004, 6, 28), M.krom, [0, 0, 0.013]),
    mesh(new THREE.CircleGeometry(0.038, 28), new THREE.MeshStandardMaterial({ map: kadranDoku(0, 25, 5, 'bar', 17.5, 7), roughness: 0.4 }), [0, 0, 0.0127])))

  // ---- Dolum ağzı: altıgen gövde, dişli boğaz, siyah koruma kapağı ----
  ekle('dolum_agzi', mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 6), M.pirinc, [-0.02, PY + 0.015, -0.14]),
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 16), M.pirinc, [-0.02, PY + 0.06, -0.14]),
    ...[0.045, 0.06, 0.075].map(y => mesh(new THREE.TorusGeometry(0.031, 0.003, 4, 16).rotateX(Math.PI / 2), M.pirinc, [-0.02, PY + y, -0.14])),
    mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 16), M.siyah, [-0.02, PY + 0.105, -0.14]))

  // ---- Sıvı ve gaz çıkış vanaları: gövde, mil, kırmızı el çarkı ----
  const vana = ([x, z]) => [mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.06, 14), M.pirinc, [x, PY + 0.03, z]), mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.04, 8), M.krom, [x, PY + 0.075, z]),
    mesh(new THREE.TorusGeometry(0.028, 0.005, 6, 20).rotateX(Math.PI / 2), M.kirmiziCark, [x, PY + 0.095, z]), mesh(yb(0.056, 0.006, 0.008, 0.002), M.kirmiziCark, [x, PY + 0.095, z])]
  ekle('cikis_vanasi', ...vana([0.2, 0.06]), ...vana([-0.2, -0.05]))

  // ---- Regülatör (dom dışında, sağda) + bağlantı borusu; sarı gaz hattı: tank üstünden uca, aşağı, çitten dışarı ----
  const GZ = 0.06, GY = PY + 0.045
  ekle(null, cubuk([0.2, GY, GZ], [0.42, GY, GZ], 0.012, M.boru))
  ekle('regulator', mesh(yb(0.07, 0.05, 0.05, 0.008), M.regulator, [0.455, GY, GZ]), mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 28), M.regulator, [0.455, GY + 0.045, GZ]),
    mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 10), M.siyah, [0.455, GY + 0.075, GZ]), mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 10).rotateX(Math.PI / 2), M.siyah, [0.455, GY + 0.045, GZ + 0.07]))
  ekle('gaz_hatti', hat([[0.49, GY, GZ], [1.95, GY, GZ], [1.95, 0.08, GZ], [CX + 0.06, 0.08, GZ]], 0.016, M.sariBoru),
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 14).rotateZ(Math.PI / 2), M.sariBoru, [CX + 0.06, 0.08, GZ]),
    cubuk([1.95, 0.002, GZ], [1.95, 0.06, GZ], 0.022, M.celik))

  // ---- Topraklama: sol kaidedeki pabuç, yeşil-sarı kablo, bakır kazık + kablonun bağlı olduğu klemens ----
  const kablo = new THREE.CatmullRomCurve3([V(-0.86, 0.3, 0.46), V(-0.9, 0.18, 0.62), V(-1.05, 0.03, 0.78), V(-1.2, 0.015, 0.86), V(-1.36, 0.04, 0.9), V(-1.43, 0.09, 0.9)])
  ekle('topraklama', mesh(yb(0.05, 0.04, 0.012, 0.003), M.cinko, [-0.86, 0.31, 0.455]), new THREE.Mesh(new THREE.TubeGeometry(kablo, 24, 0.008, 6), M.kablo),
    mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 10), M.bakir, [-1.45, 0.06, 0.9]), mesh(yb(0.04, 0.03, 0.03, 0.005), M.cinko, [-1.45, 0.09, 0.9]))

  // ---- Tel çit: galvaniz direkler, üst boru, baklava tel örgü; ön yüzde kapı (kapalı) + kilitli asma kilit ----
  const direkler = [[-CX, -CZ], [-1.15, -CZ], [0, -CZ], [1.15, -CZ], [CX, -CZ], [-CX, 0], [CX, 0], [-CX, CZ], [-1.15, CZ], [0, CZ], [KA, CZ], [KB2, CZ], [CX, CZ]]
  const panel = (a, b) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), p = mesh(uvOlcek(new THREE.PlaneGeometry(L, CH - 0.08), L / 0.1, (CH - 0.08) / 0.1), M.tel, [(a[0] + b[0]) / 2, CH / 2, (a[1] + b[1]) / 2])
    p.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); return [p, cubuk([a[0], CH, a[1]], [b[0], CH, b[1]], 0.018, M.direk)]
  }
  ekle('cit', ...direkler.map(([x, z]) => cubuk([x, 0, z], [x, CH + 0.04, z], 0.028, M.direk)),
    ...panel([-CX, -CZ], [CX, -CZ]), ...panel([-CX, -CZ], [-CX, CZ]), ...panel([CX, -CZ], [CX, CZ]), ...panel([-CX, CZ], [KA, CZ]), ...panel([KB2, CZ], [CX, CZ]))
  const KG = KB2 - KA - 0.06 // kapı kanadı genişliği
  ekle('cit', grup([KA + 0.03, 0, CZ], null,
    ...[[[0, 0.06, 0], [KG, 0.06, 0]], [[0, CH - 0.04, 0], [KG, CH - 0.04, 0]], [[0, 0.06, 0], [0, CH - 0.04, 0]], [[KG, 0.06, 0], [KG, CH - 0.04, 0]]].map(([a, b]) => cubuk(a, b, 0.016, M.direk)),
    mesh(uvOlcek(new THREE.PlaneGeometry(KG, CH - 0.1), KG / 0.1, (CH - 0.1) / 0.1), M.tel, [KG / 2, CH / 2, 0]),
    mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 8).rotateZ(Math.PI / 2), M.krom, [KG + 0.02, 1.0, 0])),
    mesh(yb(0.05, 0.06, 0.024, 0.006), M.kilit, [KB2, 0.94, CZ + 0.05]),
    mesh(new THREE.TorusGeometry(0.018, 0.005, 6, 16, Math.PI), M.krom, [KB2, 0.975, CZ + 0.05]),
    mesh(new THREE.TorusGeometry(0.022, 0.005, 6, 18).rotateY(Math.PI / 2), M.krom, [KB2, 1.0, CZ + 0.03]))

  // ---- Uyarı levhası (çitin önünde, kapının solunda) ----
  const levhaDoku = tuvalDoku(512, 340, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d32f2f'; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12)
    c.fillStyle = '#d32f2f'; c.fillRect(6, 6, w - 12, 86); c.fillStyle = '#fff'; c.font = '800 64px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TEHLİKE', w / 2, 52)
    c.fillStyle = '#1f2328'; c.font = '900 92px Segoe UI, Arial'; c.fillText('LPG', w / 2 + 60, 152)
    c.fillStyle = '#1f2328'; c.fillRect(86, 146, 60, 14); c.fillStyle = '#bdbdbd'; c.fillRect(136, 146, 10, 14)
    c.strokeStyle = '#d32f2f'; c.lineWidth = 12; c.beginPath(); c.arc(116, 153, 50, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(81, 118); c.lineTo(151, 188); c.stroke()
    c.fillStyle = '#1f2328'; c.font = '800 40px Segoe UI, Arial'; c.fillText('SİGARA İÇMEK', w / 2, 250); c.fillText('YASAKTIR', w / 2, 298)
  })
  ekle('uyari_levhasi', mesh(yb(0.62, 0.42, 0.01, 0.004), M.levhaArka, [-0.58, 1.0, CZ + 0.012]),
    mesh(new THREE.PlaneGeometry(0.6, 0.4), new THREE.MeshStandardMaterial({ map: levhaDoku, roughness: 0.5 }), [-0.58, 1.0, CZ + 0.018]))

  // ---- Yangın söndürme cihazı (KKT, çitin dışında askıda): askı, gövde, başlık, tetik, hortum, etiket ----
  const etiketDoku = tuvalDoku(128, 160, (c, w) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, 160); c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '800 26px Segoe UI, Arial'; c.fillText('KKT', w / 2, 38); c.fillText('6 kg', w / 2, 72)
    c.fillStyle = '#d32f2f'; c.fillRect(10, 96, w - 20, 50); c.fillStyle = '#fff'; c.font = '700 22px Segoe UI, Arial'; c.fillText('2027', w / 2, 130)
  })
  const SX = -1.75, SZ = CZ + 0.1
  const hortum = new THREE.CatmullRomCurve3([V(SX - 0.03, 0.93, SZ), V(SX - 0.12, 0.85, SZ + 0.02), V(SX - 0.11, 0.6, SZ + 0.03), V(SX - 0.09, 0.5, SZ + 0.05)])
  ekle('sondurucu', mesh(yb(0.08, 0.14, 0.012, 0.003), M.cinko, [SX, 0.92, CZ + 0.012]),
    mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.4, 24), M.sondurucu, [SX, 0.66, SZ]), mesh(new THREE.SphereGeometry(0.08, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.sondurucu, [SX, 0.86, SZ]),
    mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.06, 12), M.siyah, [SX, 0.95, SZ]), mesh(yb(0.1, 0.012, 0.022, 0.004), M.krom, [SX + 0.04, 0.985, SZ]),
    new THREE.Mesh(new THREE.TubeGeometry(hortum, 16, 0.009, 6), M.siyah), mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.06, 10), M.siyah, [SX - 0.09, 0.47, SZ + 0.05]),
    mesh(new THREE.PlaneGeometry(0.08, 0.1), new THREE.MeshStandardMaterial({ map: etiketDoku, roughness: 0.5 }), [SX, 0.66, SZ + 0.081]))

  // ---- İsim plakası ve periyodik kontrol etiketi (tankın ön yüzünde) ----
  const plakaDoku = tuvalDoku(320, 200, (c, w, h) => {
    c.fillStyle = '#cdd2d7'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a4f55'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { c.fillStyle = '#7b8189'; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill() }
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 24px Segoe UI, Arial'; c.fillText('LPG TANKI', w / 2, 44)
    c.fillRect(30, 56, w - 60, 2)
    c.font = '800 32px Segoe UI, Arial'; c.fillText('V 5 m³ / PS 17,2 bar', w / 2, 102)
    c.font = '600 19px Segoe UI, Arial'; c.fillText('PT 25,8 bar · TS -20 / +50 °C', w / 2, 138); c.fillText('Seri no LT-2018-0213 · 2018', w / 2, 168)
  })
  ekle('isim_plakasi', mesh(yb(0.26, 0.16, 0.006, 0.003), M.cinko, [-0.55, 1.05, R + 0.004]),
    mesh(new THREE.PlaneGeometry(0.25, 0.155), new THREE.MeshStandardMaterial({ map: plakaDoku, roughness: 0.45, metalness: 0.4 }), [-0.55, 1.05, R + 0.0075]))
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.07, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [0.55, 1.05, R + 0.004]))
}

export default {
  ADLAR: MODEL_PARCALARI['lpg-tanki'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 3.4, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
