// Konveyör (eğimli bantlı konveyör) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\konveyor-bulgu-3b.html.
// Model: bant hattı x boyunca (kuyruk / gergi -x, baş / tahrik +x), 5° eğimli; ön (operatör tarafı, ip, acil stop, kumanda) +z; y yukarı; ölçüler metre.
// Taslaktan farkı: altı ayağın hepsi ve bütün rulolar (taşıyıcı + dönüş) işaretli parça (taslakta bir ayak ve bir dönüş rulosu);
// taslaktaki dikdörtgen beton zemin + gölge yuvarlak platformun yerine modelKur'da sahneye eklenir.
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): acil durdurma ipi gergin.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Konveyör ölçüleri (m). Bant hattı x boyunca, kuyruk (gergi) -x, baş (tahrik) +x; hafif eğimli (5°).
// Yerel (eğik) düzlem: x bant boyunca, y = 0 bandın üst yüzü, z = 0 bandın ortası (+z ön / operatör tarafı)
const rad = THREE.MathUtils.degToRad
const A = rad(5), Y0 = 0.92, CA = Math.cos(A), SA = Math.sin(A)
const XB = 1.95, RT = 0.065, BW = 0.5, ZS = 0.29 // tambur ekseni x, tambur yarıçapı, bant eni, yan profil z
const DY = -0.073 // tambur ekseni (yerel y)
const MX = 1.62, MY = -0.36 // redüktörlü motor ekseni (yerel)
// Yerel noktayı dünya koordinatına çevirir (bulgu noktaları ve ayak boyları için)
const EP = (x, y, z) => [x * CA - y * SA, Y0 + x * SA + y * CA, z]

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
// Ayak: sol ön ayağın ön yüzü; tahrik tamburu: baş uçta bant kenarıyla tambur ucu arasında görünen yüzü; motor: redüktörün baş uca bakan yüzü;
// gergi tamburu: ön gergi yatağı; sıkışma koruyucusu: J sacın kuyruk altına bakan yüzü.
const NOKTA = {
  koruyucu: EP(1.785, -0.215, 0.445), ip_salteri: EP(-1.82, 0.26, 0.456), acil_stop: EP(-1.35, 0.03, 0.43), bant: EP(0.6, 0.002, 0.2), rulo: EP(0.2, -0.171, 0.29),
  uyari_levhasi: EP(-0.5, -0.24, 0.316),
  sase: EP(-1.0, -0.06, ZS + 0.015), ayak: [EP(-1.6, -0.13, 0)[0], 0.4, ZS + 0.025], tahrik_tamburu: EP(XB + RT, DY, 0.26), motor: EP(MX + 0.08, MY, 0.25),
  gergi_tamburu: EP(-XB, DY + 0.02, 0.346), sikisma_koruyucu: EP(-XB - 0.0866, DY - 0.05, 0.2), yonlendirme: EP(-0.3, 0.05, 0.266), kumanda: [1.05, 1.205, 0.705],
  pk_etiketi: EP(0.9, -0.06, ZS + 0.017)
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada. Bant: eğik üst yüz (taslaktan).
const YON = { bant: [-SA, CA, 0], tahrik_tamburu: [CA, SA, 0], motor: [CA, SA, 0], sikisma_koruyucu: [-0.866 * CA + 0.5 * SA, -0.866 * SA - 0.5 * CA, 0] }

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const CIZIM = {
  sase: `<rect class="cz dolu" x="8" y="28" width="84" height="22" rx="2"/><path class="cz ince" d="M10 35H90M10 43H90"/>
    <rect class="cz koyu" x="18" y="50" width="8" height="40"/><rect class="cz koyu" x="74" y="50" width="8" height="40"/><path class="cz ince" d="M26 58L74 84"/>
    <path class="kus" d="M42 28Q50 38 58 28"/><path class="kus" d="M48 50l3 7"/>`,
  ayak: `<rect class="cz dolu" x="10" y="8" width="80" height="12"/><rect class="cz koyu" x="42" y="20" width="16" height="50"/><path class="cz" d="M50 70V82"/><path class="cz ince" d="M45 73h10M45 76h10M45 79h10"/>
    <rect class="cz dolu" x="34" y="82" width="32" height="6" rx="2"/><rect class="cz koyu" x="20" y="88" width="60" height="5"/>
    <rect class="cz" x="25" y="80" width="5" height="8" fill="#cfd3d8"/><rect class="kus" x="70" y="80" width="5" height="8" stroke-dasharray="2 2"/><path class="kus" d="M66 64l9 9M75 64l-9 9"/>`,
  bant: `<rect class="cz koyu" x="8" y="28" width="84" height="44"/><path class="cz kesik" d="M8 50H92"/><path class="cz ince" d="M24 28V72M76 28V72"/>
    <path class="kus" d="M32 72L36 62L41 69L45 58L50 67L54 60L59 69L64 72"/><path class="kus" d="M32 80H64" stroke-dasharray="3 2"/><text class="olcu k" x="48" y="92">30 cm</text>`,
  tahrik_tamburu: `<rect class="cz koyu" x="4" y="40" width="10" height="20"/><rect class="cz koyu" x="86" y="40" width="10" height="20"/><path class="cz" d="M14 50H22M78 50H86"/>
    <rect class="cz dolu" x="22" y="28" width="56" height="44" rx="3"/><ellipse class="cz koyu" cx="78" cy="50" rx="6" ry="22"/><path class="cz ince" d="M32 28V72M44 28V72M56 28V72M68 28V72"/>
    <path class="kus" d="M30 36Q40 42 36 52Q32 62 42 66"/>`,
  motor: `<rect class="cz koyu" x="58" y="28" width="32" height="42" rx="3"/><rect class="cz dolu" x="16" y="34" width="42" height="30" rx="4"/><path class="cz ince" d="M24 34v30M32 34v30M40 34v30M48 34v30"/>
    <rect class="cz koyu" x="8" y="38" width="8" height="22" rx="2"/><rect class="cz koyu" x="30" y="24" width="16" height="10"/><circle class="cz" cx="74" cy="49" r="6"/>${damla(68, 80)}${damla(78, 88)}`,
  gergi_tamburu: `<path class="cz" d="M10 36H88M10 64H88"/><rect class="cz koyu" x="18" y="38" width="24" height="24" rx="3"/><circle class="cz dolu" cx="30" cy="50" r="6"/>
    <path class="cz" d="M42 50H84"/><path class="cz ince" d="M48 45v10M54 45v10M60 45v10M66 45v10M72 45v10"/><rect class="cz koyu" x="84" y="38" width="8" height="24"/>
    <path class="kus" d="M52 24H76M70 19l6 5-6 5"/><path class="kus" d="M52 80H76M58 75l-6 5 6 5"/>`,
  rulo: `<rect class="cz koyu" x="6" y="34" width="6" height="34"/><rect class="cz koyu" x="88" y="34" width="6" height="34"/><path class="cz" d="M12 51H18M82 51H88"/>
    <rect class="cz dolu" x="18" y="40" width="64" height="22" rx="3"/><ellipse class="cz koyu" cx="82" cy="51" rx="4" ry="11"/>
    <path class="kus" d="M30 28A24 9 0 0 1 70 28"/><path class="kus" d="M66 21l5 7-8 2"/><path class="kus" d="M44 72l12 12M56 72l-12 12"/>`,
  koruyucu: `<circle class="cz dolu" cx="66" cy="34" r="13"/><circle class="cz dolu" cx="34" cy="68" r="8"/><path class="cz ince" d="M56 25L28 62M76 43L40 74"/>
    <circle class="cz koyu" cx="66" cy="34" r="4"/><circle class="cz koyu" cx="34" cy="68" r="3"/>
    <path class="kus" d="M51.4 20.3L19.4 54.3A20 20 0 0 0 48.6 81.7L80.6 47.7A20 20 0 0 0 51.4 20.3Z" stroke-dasharray="4 3"/><path class="kus" d="M78 72l10 10M88 72l-10 10"/>`,
  sikisma_koruyucu: `<path class="cz" d="M40 24H94M40 62H94"/><circle class="cz dolu" cx="40" cy="43" r="19"/><circle class="cz koyu" cx="40" cy="43" r="4"/>
    <path class="cz" d="M12 43A28 28 0 0 0 40 71H72" stroke-width="3.2"/><path class="kus" d="M86 82L64 66"/><path class="kus" d="M64 66l8 1M64 66l3 7"/>`,
  yonlendirme: `<rect class="cz koyu" x="14" y="60" width="72" height="7"/><rect class="cz dolu" x="8" y="56" width="6" height="34"/><rect class="cz dolu" x="86" y="56" width="6" height="34"/>
    <rect class="cz dolu" x="16" y="30" width="5" height="30"/><path class="cz" d="M8 36H16"/><rect class="cz dolu" x="34" y="38" width="32" height="22"/>
    <path class="kus" d="M81 60V46L90 32"/><path class="cz" d="M84 46H92"/>`,
  ip_salteri: `<rect class="cz dolu" x="8" y="30" width="32" height="40" rx="4"/><circle class="cz" cx="24" cy="23" r="5" fill="#b71c1c"/><path class="cz" d="M40 48H50"/><circle class="cz" cx="53" cy="48" r="3"/>
    <path class="kus" d="M56 48Q74 76 94 48" stroke-dasharray="3 2"/><path class="cz ince" d="M14 40H34M14 48H30"/>`,
  acil_stop: `<rect class="cz dolu" x="26" y="46" width="48" height="42" rx="5"/><rect class="cz koyu" x="40" y="36" width="20" height="10"/><path class="cz" d="M26 36Q26 16 50 16Q74 16 74 36Z" fill="#b71c1c"/>
    <path class="kus" d="M50 88V92M50 95V99"/><path class="kus" d="M80 60l10 10M90 60l-10 10"/>`,
  kumanda: `<rect class="cz dolu" x="26" y="10" width="48" height="68" rx="5"/><circle cx="50" cy="31" r="8" fill="#2e9e5b" stroke="#2b2f34" stroke-width="2"/><circle class="cz" cx="50" cy="56" r="8" fill="#b71c1c"/>
    <rect class="cz koyu" x="46" y="78" width="8" height="16"/><path class="kus" d="M30 18L38 28L33 32L42 42"/>`,
  uyari_levhasi: `<rect class="cz" x="10" y="22" width="80" height="56" rx="3" fill="#fff"/><path class="cz" d="M28 30L42 54H14Z" fill="#eceef0"/><text class="olcu" x="28" y="51">!</text>
    <path class="cz ince" d="M50 36H82M50 45H82M18 62H82M24 70H76"/><path class="kus" d="M18 76L34 26M38 78L54 24M60 78L76 24" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (eloksal alüminyum şase, koyu lastik bant, galvaniz rulo, sarı sac muhafaza, mavi motor, karton koli) ----
const malzemeler = mat => ({
  alu: mat('#c3c8cd', 0.75, 0.32), oluk: mat('#4f565d', 0.4, 0.5), celik: mat('#8d949b', 0.8, 0.35), bant: mat('#2b2d30', 0.05, 0.85, { side: THREE.DoubleSide }),
  rulo: mat('#b9bfc6', 0.9, 0.28), cinko: mat('#bfc5cb', 0.9, 0.3), ayak: mat('#5d646b', 0.5, 0.45),
  sari: mat('#f2b600', 0.1, 0.5, { side: THREE.DoubleSide }), motor: mat('#3d5f80', 0.35, 0.45), siyah: mat('#1c1e21', 0.1, 0.6),
  kirmizi: mat('#c62828', 0.1, 0.4), yesil: mat('#2e9e5b', 0.1, 0.4), kutu: mat('#d9dcdf', 0.2, 0.5), ip: mat('#cfd4d9', 0.8, 0.35),
  koli: mat('#c69a63', 0, 0.8), koli2: mat('#b5884f', 0, 0.8), koliBant: mat('#e8dcc4', 0, 0.5)
})

// ---- Model yardımcıları (taslaktan; ortak olanlar yardimci.js'te). Çubuk taslaktaki gibi 12 dilimli. ----
function cubuk(a, b, r, m, koseli = false) {
  const A = V(...a), B = V(...b), L = A.distanceTo(B)
  const n = new THREE.Mesh(koseli ? yb(r * 2, L, r * 2, r * 0.35) : new THREE.CylinderGeometry(r, r, L, 12), m)
  n.position.copy(A).add(B).multiplyScalar(0.5)
  n.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())
  return n
}
// Eğik bant düzlemine takılan parça: içindekiler yerel (eğik) koordinatta çizilir
function egik(...nesneler) { const g = new THREE.Group(); g.position.y = Y0; g.rotation.z = A; g.add(...nesneler); return g }
// z ekseni boyunca silindir (tambur, rulo, mil)
const zsil = (r, uz, m, [x, y, z], seg = 20) => mesh(new THREE.CylinderGeometry(r, r, uz, seg).rotateX(Math.PI / 2), m, [x, y, z])
// Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (vurgu.isik). sahne.js yalnız ışığı (emissive) olan malzemeyi ışıttığı için
// anahtarlı parçaların ışıksız malzemelerine gözle görülmeyen bir ışık (#000001) verilir.
const isikli = ekle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && m.material.emissive && !m.material.emissive.getHex()) m.material.emissive.setHex(1) })
  ekle(ad, ...nesneler)
}

function modelKur(model, ekleAsil, M) {
  const ekle = isikli(ekleAsil)

  // ---- Şase: iki yan alüminyum profil (kanallı) + bağlantı traversleri ----
  const sase = []
  for (const s of [-1, 1]) {
    sase.push(mesh(yb(2 * XB, 0.14, 0.03, 0.006), M.alu, [0, -0.06, s * ZS]))
    for (const y of [-0.03, -0.09]) sase.push(mesh(new THREE.BoxGeometry(2 * XB - 0.02, 0.008, 0.002), M.oluk, [0, y, s * (ZS + 0.0155)]))
  }
  for (const x of [-1.6, -0.15, 1.3]) sase.push(mesh(yb(0.03, 0.03, 2 * ZS, 0.005), M.alu, [x, -0.095, 0]))
  ekle('sase', egik(...sase))

  // ---- Ayaklar (3 çift, dikey kutu profil) + ayarlı ayak (dişli mil, somun, taban) + zemin ankrajı ----
  function ayakCifti(xl) {
    for (const s of [1, -1]) {
      const [x, yUst] = EP(xl, -0.13, 0), z = s * ZS, n = []
      n.push(cubuk([x, 0.11, z], [x, yUst, z], 0.025, M.ayak, true))
      n.push(mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.08, 10), M.cinko, [x, 0.07, z]), mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 6), M.cinko, [x, 0.095, z]))
      n.push(mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.016, 20), M.ayak, [x, 0.018, z]), mesh(yb(0.16, 0.01, 0.07, 0.003), M.ayak, [x, 0.005, z]))
      for (const dx of [-0.065, 0.065]) n.push(mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.03, 8), M.cinko, [x + dx, 0.018, z]), mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 6), M.cinko, [x + dx, 0.014, z]))
      ekle('ayak', ...n)
    }
    const [x] = EP(xl, -0.13, 0)
    ekle(null, cubuk([x, 0.32, -ZS], [x, 0.32, ZS], 0.018, M.ayak, true))
  }
  ayakCifti(-1.6); ayakCifti(-0.15); ayakCifti(1.3)

  // ---- Bant: üst (taşıyıcı) kol, alt (dönüş) kol, iki tamburda sarım ----
  const sarim = (x, t0) => mesh(new THREE.CylinderGeometry(RT + 0.008, RT + 0.008, BW, 28, 1, true, t0, Math.PI).rotateX(Math.PI / 2), M.bant, [x, DY, 0])
  ekle('bant', egik(mesh(new THREE.BoxGeometry(2 * XB, 0.008, BW), M.bant, [0, -0.004, 0]), mesh(new THREE.BoxGeometry(2 * XB, 0.008, BW), M.bant, [0, 2 * DY + 0.004, 0]),
    sarim(XB, 0), sarim(-XB, Math.PI)))

  // ---- Taşıyıcı rulolar (bant altında) + alt dönüş ruloları (askı lamalı) ----
  const RY = 2 * DY - 0.025 // dönüş rulosu ekseni
  const ust = []
  for (let x = -1.65; x <= 1.66; x += 0.3) ust.push(zsil(0.03, 0.54, M.rulo, [x, -0.038, 0], 14))
  ekle('rulo', egik(...ust))
  for (const x of [-1.2, 0.2, 1.0]) {
    ekle(null, egik(...[-1, 1].map(s => mesh(new THREE.BoxGeometry(0.03, 0.065, 0.006), M.alu, [x, -0.16, s * (ZS + 0.012)]))))
    ekle('rulo', egik(zsil(0.025, 0.58, M.rulo, [x, RY, 0], 14), zsil(0.008, 0.62, M.celik, [x, RY, 0], 8)))
  }

  // ---- Tahrik tamburu (baş uç): tambur, mil, iki rulmanlı yatak, zincir dişlisi ----
  ekle('tahrik_tamburu', egik(zsil(RT, 0.54, M.celik, [XB, DY, 0], 28), zsil(0.016, 0.8, M.celik, [XB, DY, 0.03], 10),
    ...[-1, 1].map(s => mesh(yb(0.09, 0.075, 0.04, 0.008), M.ayak, [XB, DY, s * 0.326])), zsil(0.07, 0.012, M.siyah, [XB, DY, 0.40], 24)))

  // ---- Redüktörlü motor (baş ucun altında, askı lamalarıyla şaseye bağlı) ----
  ekle(null, egik(...[MX - 0.05, MX + 0.05].map(x => mesh(new THREE.BoxGeometry(0.02, 0.16, 0.01), M.ayak, [x, -0.205, ZS + 0.01]))))
  ekle('motor', egik(mesh(yb(0.16, 0.16, 0.14, 0.02), M.motor, [MX, MY, 0.25]), zsil(0.065, 0.34, M.motor, [MX, MY, 0.01], 24),
    ...[-0.1, -0.04, 0.02, 0.08].map(z => mesh(new THREE.TorusGeometry(0.066, 0.004, 6, 24), M.motor, [MX, MY, z])),
    zsil(0.068, 0.07, M.siyah, [MX, MY, -0.195], 24), mesh(yb(0.07, 0.05, 0.08, 0.008), M.motor, [MX, MY + 0.085, 0.05]),
    zsil(0.014, 0.12, M.celik, [MX, MY, 0.37], 10), zsil(0.045, 0.012, M.siyah, [MX, MY, 0.40], 20)))

  // ---- Tahrik koruyucusu: iki dişliyi ve zinciri saran sarı sac muhafaza (kapsül biçimli) ----
  const P1 = new THREE.Vector2(XB, DY), P2 = new THREE.Vector2(MX, MY), KR0 = 0.105
  const fi = Math.atan2(P2.y - P1.y, P2.x - P1.x)
  const kapsul = new THREE.Shape()
  kapsul.absarc(P1.x, P1.y, KR0, fi + Math.PI / 2, fi + Math.PI * 1.5, false)
  kapsul.absarc(P2.x, P2.y, KR0, fi - Math.PI / 2, fi + Math.PI / 2, false)
  const kGeo = new THREE.ExtrudeGeometry(kapsul, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1, curveSegments: 14 })
  ekle('koruyucu', egik(mesh(kGeo, M.sari, [0, 0, 0.366])))

  // ---- Gergi (kuyruk) tamburu: tambur, mil, kızaklı gergi yatakları + gergi vidaları ----
  const gergi = [zsil(RT, 0.54, M.celik, [-XB, DY, 0], 28), zsil(0.016, 0.72, M.celik, [-XB, DY, 0], 10)]
  for (const s of [-1, 1]) {
    const z = s * 0.326
    gergi.push(mesh(yb(0.08, 0.07, 0.04, 0.008), M.ayak, [-XB, DY, z]))
    for (const dy of [-0.045, 0.045]) gergi.push(mesh(new THREE.BoxGeometry(0.3, 0.014, 0.03), M.cinko, [-XB + 0.11, DY + dy, z]))
    gergi.push(mesh(new THREE.BoxGeometry(0.025, 0.11, 0.04), M.ayak, [-XB + 0.27, DY, z]))
    gergi.push(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.31, 10).rotateZ(Math.PI / 2), M.cinko, [-XB + 0.14, DY, z]))
    for (const x of [-XB + 0.06, -XB + 0.24]) gergi.push(mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.014, 6).rotateZ(Math.PI / 2), M.cinko, [x, DY, z]))
  }
  ekle('gergi_tamburu', egik(...gergi))

  // ---- Sıkışma noktası koruyucusu: kuyruk tamburunun alt girişini saran sarı J sac ----
  ekle('sikisma_koruyucu', egik(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.56, 14, 1, true, Math.PI * 1.5, Math.PI / 2).rotateX(Math.PI / 2), M.sari, [-XB, DY, 0]),
    mesh(new THREE.BoxGeometry(0.24, 0.006, 0.56), M.sari, [-XB + 0.12, DY - 0.1, 0])))

  // ---- Kenar yönlendirme profilleri (bant kenarlarında, braketli lama) ----
  const yon = []
  for (const s of [-1, 1]) {
    yon.push(mesh(yb(3.7, 0.06, 0.008, 0.003), M.cinko, [0, 0.045, s * 0.262]))
    for (const x of [-1.5, -0.5, 0.5, 1.5]) yon.push(mesh(new THREE.BoxGeometry(0.03, 0.06, 0.03), M.cinko, [x, 0.04, s * 0.282]))
  }
  ekle('yonlendirme', egik(...yon))

  // ---- Acil durdurma çekme ipi: ön kenar boyunca direkli, gergin çelik halat + kuyruk ucunda ip şalteri ----
  const IY = 0.2, IZ = 0.42
  const direk = x => [cubuk([x, -0.03, ZS + 0.015], [x, -0.03, IZ], 0.008, M.cinko), cubuk([x, -0.03, IZ], [x, IY - 0.01, IZ], 0.008, M.cinko)]
  ekle(null, egik(...[-1.82, -0.6, 0.6, 1.45].flatMap(direk), ...[-0.6, 0.6, 1.45].map(x => mesh(new THREE.TorusGeometry(0.012, 0.003, 6, 14).rotateY(Math.PI / 2), M.cinko, [x, IY, IZ]))))
  ekle('ip_salteri', egik(cubuk([-1.75, IY, IZ], [1.45, IY, IZ], 0.004, M.ip), mesh(yb(0.1, 0.12, 0.07, 0.01), M.sari, [-1.82, IY + 0.06, IZ]),
    zsil(0.016, 0.012, M.kirmizi, [-1.82, IY + 0.07, IZ + 0.041], 16), mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.04, 8).rotateZ(Math.PI / 2), M.cinko, [-1.75, IY, IZ])))

  // ---- Acil stop butonu: kuyruk ucunda şaseye braketli sarı kutu + kırmızı mantar buton ----
  ekle(null, egik(mesh(new THREE.BoxGeometry(0.06, 0.04, 0.03), M.ayak, [-1.35, -0.02, ZS + 0.025])))
  ekle('acil_stop', egik(mesh(yb(0.09, 0.09, 0.07, 0.01), M.sari, [-1.35, 0.03, 0.36]), zsil(0.018, 0.02, M.kirmizi, [-1.35, 0.03, 0.405], 14),
    mesh(new THREE.CylinderGeometry(0.03, 0.033, 0.018, 20).rotateX(Math.PI / 2), M.kirmizi, [-1.35, 0.03, 0.422])))

  // ---- Kumanda kutusu (baş uç önünde, ayaklı): start (yeşil) / stop (kırmızı) ----
  const KX = 1.05, KZ = 0.66
  ekle(null, cubuk([KX, 0.01, KZ], [KX, 1.09, KZ], 0.02, M.ayak, true), mesh(yb(0.14, 0.012, 0.14, 0.004), M.ayak, [KX, 0.006, KZ]))
  ekle('kumanda', mesh(yb(0.16, 0.22, 0.09, 0.012), M.kutu, [KX, 1.2, KZ]), zsil(0.022, 0.02, M.yesil, [KX, 1.245, KZ + 0.052], 18),
    zsil(0.022, 0.02, M.kirmizi, [KX, 1.165, KZ + 0.052], 18))

  // ---- Uyarı levhası: "DÖNEN AKSAMA DOKUNMAYIN" (şasenin altına lamalarla) ----
  const uyariDoku = tuvalDoku(300, 180, (c, w, h) => {
    c.fillStyle = '#ffd23f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    c.fillStyle = '#1f2328'; c.beginPath(); c.moveTo(56, 24); c.lineTo(100, 100); c.lineTo(12, 100); c.closePath(); c.fill()
    c.fillStyle = '#ffd23f'; c.font = '900 52px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('!', 56, 94)
    c.fillStyle = '#1f2328'; c.font = '900 40px Segoe UI, Arial'; c.fillText('DİKKAT', 200, 76)
    c.font = '800 26px Segoe UI, Arial'; c.fillText('DÖNEN AKSAMA', w / 2, 134); c.fillText('DOKUNMAYIN', w / 2, 162)
  })
  ekle(null, egik(...[-0.6, -0.4].map(x => mesh(new THREE.BoxGeometry(0.02, 0.1, 0.006), M.cinko, [x, -0.16, ZS + 0.018]))))
  ekle('uyari_levhasi', egik(mesh(yb(0.28, 0.17, 0.006, 0.003), M.cinko, [-0.5, -0.24, ZS + 0.022]),
    mesh(new THREE.PlaneGeometry(0.27, 0.162), new THREE.MeshStandardMaterial({ map: uyariDoku, roughness: 0.5 }), [-0.5, -0.24, ZS + 0.0255])))

  // ---- Periyodik kontrol etiketi: ön yan profilde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', egik(mesh(new THREE.CircleGeometry(0.05, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [0.9, -0.06, ZS + 0.017])))

  // ---- Bant üstünde koliler ----
  ekle(null, egik(...[[-1.05, 0.34, 0.24, 0.3, M.koli], [0.05, 0.28, 0.2, 0.26, M.koli2], [1.1, 0.32, 0.28, 0.3, M.koli]].flatMap(([x, w, h, d, m]) =>
    [mesh(yb(w, h, d, 0.01), m, [x, h / 2, 0]), mesh(new THREE.BoxGeometry(0.05, 0.003, d + 0.002), M.koliBant, [x, h + 0.001, 0])])))

  // ---- Zemin (taslaktaki gibi): dikdörtgen beton platform + gölge düzlemi, modelin sınır küresinin ortasında. Yuvarlak platform gizli (platform.olcek 0).
  // Modelin üst nesnesine (sahne; sahne.js modeli modelKur'dan önce sahneye ekler) konur: sınır küresine, dolayısıyla dönüş merkezine ve kadraja girmez.
  const k = new THREE.Box3().setFromObject(model).getBoundingSphere(new THREE.Sphere()).center
  const zemin = [mesh(yb(4.9, 0.05, 1.7, 0.02), new THREE.MeshStandardMaterial({ color: '#d6d4cd', roughness: 0.95 }), [k.x, -0.025, k.z]),
    mesh(new THREE.PlaneGeometry(4.9, 1.7).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.22 }), [k.x, 0.002, k.z])]
  for (const z of zemin) z.receiveShadow = true
  ;(model.parent || model).add(...zemin)
}

export default {
  ADLAR: MODEL_PARCALARI.konveyor, NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.9, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
