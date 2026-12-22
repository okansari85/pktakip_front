// Kriyojenik tank (dikey, çift cidarlı sıvı azot tankı; ortam havalı buharlaştırıcı ve tel çitli alan) 3B bulgu görünümü (sahne: sahne.js).
// Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\kriyojenik-tank-bulgu-3b.html.
// Model: tank ekseni dikey (x = TX), önü +z (vana grubu, göstergeler, çit kapısı); sağda buharlaştırıcı; altta beton zemin + çakıl; y yukarı; ölçüler metre.
// Taslaktan farkı: bir anahtar parçanın bütün örneklerini kapsar (dört ayağın ankrajları; sıvı ve gaz faz vanaları; tel çitin tamamı, kapı ve kilit).
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): iki emniyet ventili de mühürlü, seviye göstergesinin camı buğusuz,
// buharlaştırıcıda buz yok, çit kapısı kapalı ve asma kilitli, ankrajların bütün somunları takılı, topraklama kablosu ayaktaki pabuçtan kazığa bağlı.
// Taslaktaki tür ayarları korunur: ilk açı önden-sağdan 25°, beton zemin + çakıl kadraja dahil (modelin parçası: her açıda sığar), arka kuralı noktanın yüzüne göre, seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Tank (şematik): dış cidar yarıçapı, eksen x konumu, silindirik gövdenin alt / üst dikişi, bombe yüksekliği, boğaz
const R = 0.42, TX = -0.35, YA = 0.95, YU = 2.75, KH = 0.21, FL = 0.02
const ALT_UC = YA - FL - KH, UST_UC = YU + FL + KH // alt ve üst bombenin uç noktası
const HY = 0.36, HZ = 0.3 // vana grubu: alt bombenin önünde yatay kollektör (y, z)
const DX = TX - 0.26, EX = TX - 0.12, PDX = TX + 0.02 // dolum kolu, emniyet ventilleri, patlama diski (x)
const GY = 1.28, GZ = R + 0.09 // gösterge panosu
const SZ = -0.64, SR = 0.09, SY0 = 0.36, SY1 = 1.0 // basınç yükseltme serpantini (tankın arkasında)
const BXS = [0.62, 0.82, 1.02], BZS = [0.11, -0.11], BY0 = 0.3, BY1 = 2.15 // buharlaştırıcı kanatlı boruları
// Çit: dikdörtgen (x CX1..CX2, z ±CZ), yükseklik CH; ön yüzde kapı x KA..KB2
const CX1 = -1.1, CX2 = 1.25, CZ = 0.9, CH = 1.2, KA = 0.25, KB2 = 0.95
const ZX = (CX1 + CX2) / 2 // zemin merkezi x
const rad = THREE.MathUtils.degToRad
// Tank çevresinde nokta: aci = önden (+z) sağa (+x) derece; lx yerel yana kayma, lz eksenden uzaklık
const Y = (aci, lx, y, lz) => { const a = rad(aci); return [TX + lx * Math.cos(a) + lz * Math.sin(a), y, -lx * Math.sin(a) + lz * Math.cos(a)] }

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan (buzsuz buharlaştırıcı, kapalı kapı, bağlı kablo için yeni yerinde).
const NOKTA = {
  emniyet_ventili: [EX + 0.065, 0.632, HZ + 0.0135], seviye_gostergesi: [TX - 0.1, GY, R + 0.15], buharlastirici: [BXS[0], 1.85, BZS[0] + 0.066],
  cit: [KB2, 0.6, CZ + 0.0625], ankraj: Y(45, -0.05, 0.165, R + 0.214), topraklama: Y(-45, 0, 0.32, R + 0.157),
  tank: [TX, 2.3, R], ayak: Y(45, 0, 0.7, 0.513), dolum_baglantisi: [DX, HY, 0.655], patlama_diski: [PDX, 0.446, HZ + 0.03],
  cikis_vanasi: [TX + 0.13, HY + 0.15, HZ + 0.039], manometre: [TX + 0.11, GY, GZ + 0.05], serpantin: [TX + 0.072, 0.667, SZ - 0.072],
  uyari_levhasi: [-0.7, 0.75, CZ + 0.019], isim_plakasi: Y(-16, 0, 1.85, R + 0.0085), pk_etiketi: Y(20, 0, 1.85, R + 0.005)
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada
const yonu = aci => [Math.sin(rad(aci)), 0, Math.cos(rad(aci))]
const YON = { buharlastirici: [-0.4, 0, 1], ankraj: yonu(45), ayak: yonu(45), topraklama: yonu(-45), serpantin: [0.7, 0, -0.7], isim_plakasi: yonu(-16), pk_etiketi: yonu(20) }

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const capraz = (x, y, s = 8) => `<path class="kus" d="M${x - s / 2} ${y - s / 2}l${s} ${s}M${x + s / 2} ${y - s / 2}l${-s} ${s}"/>`
const kadranCiz = ek => `<circle class="cz" cx="50" cy="48" r="34" fill="#fff"/>${Array.from({ length: 9 }, (_, i) => { const a = rad(-135 + i * 33.75), s = Math.sin(a), c = Math.cos(a); return `<path class="cz ince" d="M${50 + s * 26} ${48 - c * 26}L${50 + s * 31} ${48 - c * 31}"/>` }).join('')}
    <circle cx="50" cy="48" r="3" fill="#2b2f34"/>${ek}`
const CIZIM = {
  tank: `<path class="cz dolu" d="M32 24Q32 8 50 8Q68 8 68 24V72Q68 86 50 86Q32 86 32 72Z"/><path class="cz kesik" d="M38 26Q38 15 50 15Q62 15 62 26V70Q62 79 50 79Q38 79 38 70Z"/>
    <path class="cz" d="M36 82L28 96M64 82L72 96"/><path class="kus" d="M34 44Q50 38 66 46V60Q50 66 34 58Z" stroke-dasharray="3 2.5"/><circle class="kus dolu" cx="44" cy="52" r="2.4"/><circle class="kus dolu" cx="55" cy="55" r="2"/>`,
  ayak: `<path class="cz dolu" d="M20 8V60Q20 70 30 72"/><rect class="cz koyu" x="26" y="40" width="10" height="22"/><path class="cz dolu" d="M30 50L44 50L62 86L52 86Z"/>
    <rect class="cz koyu" x="40" y="86" width="40" height="6"/><path class="kus" d="M38 54 L44 58 L40 61 L47 65"/>`,
  ankraj: `<path class="cz ince" d="M8 80H92"/><rect class="cz koyu" x="16" y="70" width="68" height="10"/><path class="cz dolu" d="M38 70L46 22H56L60 70Z"/>
    <rect class="cz" x="24" y="56" width="6" height="14" fill="#cfd3d8"/><rect class="cz dolu" x="19" y="62" width="16" height="8"/>
    <rect class="cz" x="70" y="54" width="6" height="16" fill="#cfd3d8"/><rect class="kus" x="65" y="60" width="16" height="9" stroke-dasharray="3 2"/>${capraz(73, 46)}`,
  dolum_baglantisi: `<rect class="cz dolu" x="4" y="58" width="56" height="10"/><path class="cz koyu" d="M22 52h16v22H22Z"/><path class="cz" d="M30 52V36"/><ellipse class="cz koyu" cx="30" cy="33" rx="14" ry="4"/>
    <path class="cz koyu" d="M60 52H72V74H60Z"/><path class="cz ince" d="M64 52V74M68 52V74"/><rect class="kus" x="74" y="54" width="14" height="18" rx="3" stroke-dasharray="3 2"/>${damla(80, 88)}`,
  cikis_vanasi: `<rect class="cz dolu" x="6" y="68" width="88" height="10"/><circle class="cz dolu" cx="50" cy="73" r="12"/><rect class="cz dolu" x="45" y="30" width="10" height="32"/><rect class="cz koyu" x="42" y="54" width="16" height="8"/>
    <path class="cz" d="M50 30V20"/><ellipse class="cz" cx="50" cy="18" rx="22" ry="6" fill="#9fd3a8"/>${damla(34, 90)}${damla(64, 92)}`,
  emniyet_ventili: `<rect class="cz koyu" x="46" y="82" width="8" height="12"/><rect class="cz dolu" x="16" y="70" width="68" height="12" rx="3"/>
    ${[30, 70].map(x => `<rect class="cz dolu" x="${x - 8}" y="50" width="16" height="20"/><path class="cz dolu" d="M${x - 6} 50L${x - 4} 28H${x + 4}L${x + 6} 50Z"/><rect class="cz koyu" x="${x - 5}" y="20" width="10" height="8"/>`).join('')}
    <circle cx="30" cy="38" r="2.6" fill="#7d8288"/><circle class="kus" cx="70" cy="38" r="8" stroke-dasharray="3 2.5"/>${capraz(70, 38, 7)}`,
  patlama_diski: `<rect class="cz dolu" x="42" y="72" width="16" height="22"/><rect class="cz koyu" x="24" y="62" width="52" height="10" rx="2"/><rect class="cz koyu" x="24" y="46" width="52" height="10" rx="2"/>
    <path class="cz ince" d="M30 56V62M40 56V62M60 56V62M70 56V62"/><rect class="cz dolu" x="42" y="18" width="16" height="28"/><rect class="cz koyu" x="38" y="12" width="24" height="7" rx="2"/>
    <path class="kus" d="M26 59Q50 49 74 59" stroke-dasharray="3 2"/>${capraz(84, 40)}`,
  seviye_gostergesi: `${kadranCiz('<path class="cz" d="M50 48L64 34" stroke-width="2.6"/><text class="olcu" x="50" y="70">%</text>')}
    <path class="kus" d="M26 40Q36 34 46 40T66 40T76 42M24 54Q34 48 46 54T70 54T78 56" stroke-dasharray="3 2.5"/>${damla(36, 66)}${damla(62, 68)}`,
  manometre: `${kadranCiz('<path class="cz" d="M50 48L36 34" stroke-width="2.6"/><rect class="cz koyu" x="45" y="82" width="10" height="10"/>')}
    <path class="kus" d="M${50 + Math.sin(rad(59.4)) * 24} ${48 - Math.cos(rad(59.4)) * 24}L${50 + Math.sin(rad(59.4)) * 34} ${48 - Math.cos(rad(59.4)) * 34}" stroke-dasharray="2.5 2"/><text class="olcu k" x="86" y="30">18</text>`,
  buharlastirici: `<path class="cz ince" d="M4 92H96"/><rect class="cz koyu" x="14" y="86" width="72" height="6"/>
    ${[28, 50, 72].map(x => `<rect class="cz dolu" x="${x - 3}" y="14" width="6" height="72"/><path class="cz ince" d="M${x - 9} 20V84M${x + 9} 20V84"/>`).join('')}
    <path class="cz" d="M16 12H84"/><path class="kus" d="M14 16Q24 8 34 16T54 16T74 16T86 18V40Q76 46 66 40T46 40T26 40T14 38Z" stroke-dasharray="3 2.5"/>`,
  serpantin: `<rect class="cz koyu" x="47" y="10" width="6" height="80"/>${[22, 34, 46, 58, 70].map(y => `<path class="cz ince" d="M72 ${y + 6}Q50 ${y - 2} 28 ${y + 12}"/><path class="cz" d="M28 ${y}Q50 ${y + 10} 72 ${y + 6}"/>`).join('')}
    <path class="cz" d="M28 82V94M72 18V6"/>${damla(40, 94)}<circle class="kus" cx="60" cy="54" r="10" stroke-dasharray="3 2.5"/>`,
  topraklama: `<path class="cz ince" d="M6 78H94"/><rect class="cz koyu" x="8" y="72" width="34" height="6"/><path class="cz dolu" d="M18 72L26 14H34L32 72Z"/><rect class="cz koyu" x="32" y="44" width="8" height="6"/>
    <rect class="cz" x="76" y="56" width="8" height="34" fill="#d9a06b"/><rect class="cz koyu" x="72" y="54" width="16" height="8"/>
    <path d="M78 60Q70 72 60 72Q52 72 48 68" fill="none" stroke="#2e8b3a" stroke-width="4.5" stroke-linecap="round"/><path d="M78 60Q70 72 60 72Q52 72 48 68" fill="none" stroke="#f2c200" stroke-width="4.5" stroke-dasharray="5 5"/>
    <circle class="kus" cx="40" cy="47" r="9" stroke-dasharray="3 2.5"/><path class="kus" d="M46 64L42 56"/>`,
  cit: `<path class="cz" d="M12 18V88M54 18V88M88 18V88"/><path class="cz" d="M12 20H54"/><path class="cz ince" d="M12 36L28 20M12 56L48 20M12 76L54 34M22 86L54 54M42 86L54 74M12 36L54 78M12 56L42 86M12 76L22 86M28 20L54 46M48 20L54 26"/>
    <path class="cz" d="M54 22L72 30V86L54 84"/><rect class="kus" x="79" y="56" width="14" height="12" rx="2"/><path class="kus" d="M82 56V48Q86 40 90 46"/>`,
  uyari_levhasi: `<rect class="cz" x="12" y="22" width="76" height="56" rx="3" fill="#fff"/><rect class="cz koyu" x="12" y="22" width="76" height="14" rx="3"/><text class="olcu" x="50" y="55" style="font-size:15px">N₂</text>
    <path class="cz ince" d="M24 66H76M30 72H70"/><path class="kus" d="M20 76 L36 40 M36 78 L54 38 M54 78 L72 38 M70 76 L80 54" stroke-dasharray="3 2.5"/>`,
  isim_plakasi: `<rect class="cz" x="14" y="24" width="72" height="52" rx="3" fill="#dfe3e7"/>${[[20, 30], [80, 30], [20, 70], [80, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#7b8189"/>`).join('')}
    <path class="cz ince" d="M26 36H74"/><text class="olcu" x="50" y="52">V · PS</text><path class="cz ince" d="M26 60H74M30 67H70"/><path class="kus" d="M24 72 L40 30 M38 74 L56 28 M54 74 L72 28 M70 72 L78 52" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// Tekrarlanan doku (tel örgü, çakıl, kablo)
const tekrar = (d, x, y) => { d.wrapS = d.wrapT = THREE.RepeatWrapping; d.repeat.set(x, y); d.needsUpdate = true; return d }

// ---- Malzemeler (beyaz tank ve ayaklar, beton kaide, paslanmaz boru ve vanalar, pirinç ventil, alüminyum buharlaştırıcı, galvaniz çit) ----
function malzemeler(mat) {
  // Tel örgü: saydam zemin üstünde baklava gözler (renk malzemeden); topraklama kablosu: yeşil-sarı şerit
  const telDoku = tekrar(tuvalDoku(32, 32, (c, w) => { c.strokeStyle = '#fff'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, w); c.moveTo(w, 0); c.lineTo(0, w); c.stroke() }), 1, 1)
  const kabloDoku = tekrar(tuvalDoku(32, 4, c => { c.fillStyle = '#2e8b3a'; c.fillRect(0, 0, 16, 4); c.fillStyle = '#f2c200'; c.fillRect(16, 0, 16, 4) }), 30, 1)
  return {
    tank: mat('#f3f4f1', 0.15, 0.35), dikis: mat('#dcded9', 0.2, 0.4), ayak: mat('#e4e5e1', 0.25, 0.45), beton: mat('#bdbab2', 0, 0.95), plaka: mat('#5b6168', 0.5, 0.5),
    paslanmaz: mat('#c2c8ce', 0.9, 0.3), pirinc: mat('#c99a35', 1, 0.28), siyah: mat('#1c1e21', 0.1, 0.6), krom: mat('#dfe3e8', 1, 0.15),
    cam: mat('#ffffff', 0, 0.05, { transparent: true, opacity: 0.18 }), yesil: mat('#2e8b57', 0.2, 0.45), mavi: mat('#1f5fa8', 0.2, 0.45), kursun: mat('#7d8288', 0.6, 0.5),
    alu: mat('#cfd4d8', 0.85, 0.32), pano: mat('#e9eaea', 0.3, 0.45), bakir: mat('#c47a3e', 0.9, 0.3), kablo: mat('#ffffff', 0, 0.6, { map: kabloDoku }),
    cinko: mat('#b9bfc6', 0.9, 0.3), direk: mat('#9aa1a8', 0.8, 0.35), tel: mat('#8d949b', 0.7, 0.4, { map: telDoku, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }),
    kilit: mat('#c9a13a', 0.9, 0.3), levhaArka: mat('#9aa0a7', 0.5, 0.5), zemin: mat('#d6d4cd', 0, 0.95)
  }
}
const dokuMat = (map, ek = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.5, ...ek })
const sil = (r1, r2, h, s = 14) => new THREE.CylinderGeometry(r1, r2, h, s)
const grup = ([x, y, z], don, ...nesneler) => { const g = new THREE.Group(); g.position.set(x, y, z); if (don) g.rotation.set(...don); g.add(...nesneler); return g }
// Tank çevresine takılan parça: yerel düzlemde çizilir (z = eksenden dışarı), grup aci kadar döndürülür
const cevre = (aci, ...nesneler) => grup([TX, 0, 0], [0, rad(aci), 0], ...nesneler)
// Düzlemin UV'sini büyüt (tel örgü dokusu boy / yüksekliğe göre tekrar etsin)
const uvOlcek = (geo, sx, sy) => { const uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * sx, uv.getY(k) * sy); return geo }
// Köşeli hat: noktalar arası çubuk + köşelerde küre dirsek
function hat(noktalar, r, m) {
  const g = new THREE.Group()
  for (let k = 1; k < noktalar.length; k++) g.add(cubuk(noktalar[k - 1], noktalar[k], r, m))
  for (let k = 1; k < noktalar.length - 1; k++) g.add(mesh(new THREE.SphereGeometry(r * 1.25, 10, 8), m, noktalar[k]))
  return g
}

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; anahtarlı parçalara siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }

  // ---- Beton zemin + çit içinde çakıl; tankın altında beton kaide ----
  const cakilDoku = tekrar(tuvalDoku(256, 256, (c, w) => {
    c.fillStyle = '#a29d92'; c.fillRect(0, 0, w, w)
    for (let k = 0; k < 900; k++) { const g = 100 + Math.random() * 90 | 0; c.fillStyle = `rgb(${g},${g - 4},${g - 12})`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * w, 1.5 + Math.random() * 3, 1 + Math.random() * 2, Math.random() * 3, 0, Math.PI * 2); c.fill() }
  }), 3.4, 2.6)
  ekle(null, mesh(yb(CX2 - CX1 + 0.3, 0.06, 2 * CZ + 0.3, 0.02), M.zemin, [ZX, -0.03, 0]),
    mesh(new THREE.PlaneGeometry(CX2 - CX1, 2 * CZ).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: cakilDoku, roughness: 1 }), [ZX, 0.002, 0]),
    mesh(yb(1.1, 0.14, 1.1, 0.015), M.beton, [TX, 0.07, 0]))

  // ---- Tank (çift cidarlı, beyaz dış cidar): silindirik gövde + 2:1 bombeli uçlar tek Lathe; çevresel dikişler, üstte kaldırma kulakları ve vakum tapası ----
  const profil = []
  for (let i = 0; i <= 16; i++) { const t = i / 16 * Math.PI / 2; profil.push(new THREE.Vector2(R * Math.sin(t), YA - FL - KH * Math.cos(t))) }
  profil.push(new THREE.Vector2(R, YA), new THREE.Vector2(R, YU))
  for (let i = 0; i <= 16; i++) { const t = i / 16 * Math.PI / 2; profil.push(new THREE.Vector2(R * Math.cos(t), YU + FL + KH * Math.sin(t))) }
  ekle('tank', mesh(new THREE.LatheGeometry(profil, 56), M.tank, [TX, 0, 0]))
  for (const y of [YA, YU, (YA + YU) / 2]) ekle(null, mesh(new THREE.TorusGeometry(R + 0.002, 0.005, 6, 64).rotateX(Math.PI / 2), M.dikis, [TX, y, 0]))
  ekle(null, ...[-1, 1].map(s => mesh(yb(0.012, 0.08, 0.1, 0.004), M.ayak, [TX + s * 0.2, UST_UC - 0.01, 0])),
    mesh(sil(0.035, 0.035, 0.05, 16), M.paslanmaz, [TX, UST_UC + 0.02, 0]), mesh(sil(0.04, 0.04, 0.02, 16), M.siyah, [TX, UST_UC + 0.05, 0]))

  // ---- Ayaklar (4 adet, kutu profil) + takviye plakası + taban plakası; her ayakta iki ankraj cıvatası (pul + somun) ----
  for (const aci of [45, 135, 225, 315]) {
    ekle('ayak', cevre(aci, cubuk([0, 1.25, R - 0.01], [0, 0.15, R + 0.15], 0.024, M.ayak, true), mesh(yb(0.12, 0.26, 0.012, 0.004), M.ayak, [0, 1.18, R + 0.004]),
      mesh(yb(0.16, 0.012, 0.16, 0.003), M.plaka, [0, 0.146, R + 0.15])))
    ekle('ankraj', cevre(aci, ...[-0.05, 0.05].flatMap(x => [mesh(sil(0.008, 0.008, 0.05, 8), M.cinko, [x, 0.165, R + 0.2]),
      mesh(sil(0.018, 0.018, 0.004), M.cinko, [x, 0.154, R + 0.2]), mesh(sil(0.015, 0.015, 0.014, 6), M.cinko, [x, 0.163, R + 0.2])])))
  }

  // ---- Vana grubu (alt bombenin önü): bombeden inen boru, yatay kollektör ----
  ekle(null, hat([[TX, ALT_UC + 0.01, 0], [TX, HY, 0], [TX, HY, HZ]], 0.017, M.paslanmaz), cubuk([TX - 0.26, HY, HZ], [TX + 0.3, HY, HZ], 0.016, M.paslanmaz))
  // Kriyojenik glob vana: gövde, uzun boyun (bonnet), salmastra somunu, mil, el çarkı (renk: işlevine göre)
  const vana = (x, y, z, cark) => [mesh(new THREE.SphereGeometry(0.026, 14, 10), M.paslanmaz, [x, y, z]), mesh(sil(0.011, 0.011, 0.12), M.paslanmaz, [x, y + 0.07, z]),
    mesh(sil(0.017, 0.017, 0.02, 6), M.paslanmaz, [x, y + 0.035, z]), mesh(sil(0.006, 0.006, 0.03, 8), M.krom, [x, y + 0.14, z]),
    mesh(new THREE.TorusGeometry(0.034, 0.005, 6, 20).rotateX(Math.PI / 2), cark, [x, y + 0.15, z]), mesh(yb(0.068, 0.006, 0.008, 0.002), cark, [x, y + 0.15, z]), mesh(yb(0.008, 0.006, 0.068, 0.002), cark, [x, y + 0.15, z])]

  // ---- Dolum bağlantısı (sol uç, öne çıkan kol): dolum vanası, pirinç rakor, toz kapağı ----
  ekle(null, cubuk([DX, HY, HZ], [DX, HY, 0.6], 0.016, M.paslanmaz))
  ekle('dolum_baglantisi', ...vana(DX, HY, 0.45, M.siyah), mesh(sil(0.026, 0.026, 0.04, 6).rotateX(Math.PI / 2), M.pirinc, [DX, HY, 0.6]),
    mesh(sil(0.03, 0.03, 0.035, 16).rotateX(Math.PI / 2), M.mavi, [DX, HY, 0.637]))

  // ---- Emniyet ventilleri (çift) + değiştirme (çevirme) vanası: kollektörden yükselen boru, değiştirme bloğu ve kolu, iki pirinç ventil; ikisi de kurşun mühürlü ----
  ekle(null, cubuk([EX, HY, HZ], [EX, 0.46, HZ], 0.014, M.paslanmaz))
  ekle('emniyet_ventili', mesh(yb(0.17, 0.045, 0.05, 0.008), M.paslanmaz, [EX, 0.48, HZ]), mesh(yb(0.012, 0.01, 0.09, 0.003), M.siyah, [EX, 0.508, HZ + 0.05]),
    ...[-1, 1].flatMap(s => { const x = EX + s * 0.065; return [mesh(sil(0.022, 0.022, 0.05, 16), M.pirinc, [x, 0.528, HZ]), mesh(sil(0.012, 0.012, 0.04).rotateX(Math.PI / 2), M.pirinc, [x, 0.528, HZ + 0.03]),
      mesh(sil(0.012, 0.02, 0.07, 14), M.pirinc, [x, 0.588, HZ]), mesh(sil(0.014, 0.014, 0.018, 6), M.pirinc, [x, 0.632, HZ]), mesh(yb(0.006, 0.006, 0.05, 0.002), M.pirinc, [x, 0.645, HZ + 0.02])] }))
  ekle(null, ...[-1, 1].map(s => mesh(sil(0.007, 0.007, 0.004, 10).rotateX(Math.PI / 2), M.kursun, [EX + s * 0.065, 0.6, HZ + 0.02])))

  // ---- Patlama diski: kollektörden yükselen boru, iki flanş arası disk tutucu, cıvatalar, tahliye ağzı ----
  ekle(null, cubuk([PDX, HY, HZ], [PDX, 0.44, HZ], 0.012, M.paslanmaz))
  ekle('patlama_diski', mesh(sil(0.03, 0.03, 0.012, 18), M.paslanmaz, [PDX, 0.446, HZ]), mesh(sil(0.026, 0.026, 0.006, 18), M.krom, [PDX, 0.455, HZ]), mesh(sil(0.03, 0.03, 0.012, 18), M.paslanmaz, [PDX, 0.464, HZ]),
    ...[0, 1, 2, 3].map(k => mesh(sil(0.004, 0.004, 0.04, 6), M.cinko, [PDX + 0.022 * Math.cos(k * Math.PI / 2 + 0.78), 0.455, HZ + 0.022 * Math.sin(k * Math.PI / 2 + 0.78)])),
    mesh(sil(0.01, 0.01, 0.05), M.paslanmaz, [PDX, 0.495, HZ]), mesh(sil(0.014, 0.014, 0.012), M.siyah, [PDX, 0.524, HZ]))

  // ---- Sıvı çıkış vanası (yeşil çark) ve gaz faz vanası (mavi çark) ----
  ekle('cikis_vanasi', ...vana(TX + 0.13, HY, HZ, M.yesil), ...vana(TX + 0.25, HY, HZ, M.mavi))

  // ---- Göstergeler: tank önünde pano (iki konsol), solda seviye göstergesi (fark basınç), sağda manometre; ölçüm boruları vana grubuna iner ----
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
  ekle(null, mesh(yb(0.44, 0.24, 0.014, 0.005), M.pano, [TX, GY, GZ]), ...[-0.15, 0.15].map(x => cubuk([TX + x, GY, 0.38], [TX + x, GY, GZ - 0.007], 0.012, M.ayak)),
    ...[-0.04, 0.04, 0.11].map(x => hat([[TX + x, GY - 0.12, GZ], [TX + x, 0.45, GZ], [TX + x, 0.45, HZ + 0.04]], 0.004, M.bakir)))
  ekle('seviye_gostergesi', mesh(sil(0.08, 0.08, 0.05, 32).rotateX(Math.PI / 2), M.siyah, [TX - 0.1, GY, GZ + 0.032]),
    mesh(new THREE.TorusGeometry(0.078, 0.007, 8, 36), M.krom, [TX - 0.1, GY, GZ + 0.057]),
    mesh(new THREE.CircleGeometry(0.073, 36), dokuMat(kadranDoku(0, 100, 10, '% DOLU', 90, 60), { roughness: 0.4 }), [TX - 0.1, GY, GZ + 0.0575]))
  ekle('manometre', mesh(sil(0.06, 0.06, 0.04, 28).rotateX(Math.PI / 2), M.siyah, [TX + 0.11, GY, GZ + 0.027]),
    mesh(new THREE.TorusGeometry(0.058, 0.006, 8, 32), M.krom, [TX + 0.11, GY, GZ + 0.047]),
    mesh(new THREE.CircleGeometry(0.054, 32), dokuMat(kadranDoku(0, 25, 5, 'bar', 18, 9), { roughness: 0.4 }), [TX + 0.11, GY, GZ + 0.0475]))
  ekle(null, mesh(new THREE.CircleGeometry(0.073, 36), M.cam, [TX - 0.1, GY, GZ + 0.06]), mesh(new THREE.CircleGeometry(0.054, 32), M.cam, [TX + 0.11, GY, GZ + 0.05]))

  // ---- Basınç yükseltme serpantini (tankın arkasında): sarmal boru, orta taşıyıcı lama ve konsol, bağlantı boruları ----
  const sarmal = new THREE.CatmullRomCurve3(Array.from({ length: 97 }, (_, k) => { const t = k / 96, a = t * 6 * Math.PI * 2; return V(TX + SR * Math.cos(a), SY0 + t * (SY1 - SY0), SZ + SR * Math.sin(a)) }))
  ekle('serpantin', new THREE.Mesh(new THREE.TubeGeometry(sarmal, 220, 0.012, 6), M.alu), mesh(yb(0.03, SY1 - SY0 + 0.1, 0.008, 0.003), M.ayak, [TX, (SY0 + SY1) / 2, SZ]))
  ekle(null, cubuk([TX, 0.7, SZ], [TX, 0.7, -0.4], 0.01, M.ayak),
    hat([[TX + SR, SY0, SZ], [TX + SR, 0.3, SZ], [TX + SR, 0.3, -0.15], [TX + SR, 0.76, -0.15]], 0.012, M.paslanmaz),
    hat([[TX + SR, SY1, SZ], [TX + SR, 1.08, SZ], [TX + SR, 1.08, -0.39]], 0.012, M.paslanmaz))

  // ---- Ortam havalı buharlaştırıcı (sağda): 2 x 3 kanatlı alüminyum dikey boru, üst bağlantı boruları, alt şase, köşe dikmeleri ve üst çerçeve ----
  const kanatli = (x, z) => [mesh(sil(0.016, 0.016, BY1 - BY0 + 0.1, 10), M.alu, [x, (BY0 + BY1) / 2, z]),
    ...[0, 45, 90, 135].map(a => mesh(new THREE.BoxGeometry(0.13, BY1 - BY0, 0.005), M.alu, [x, (BY0 + BY1) / 2, z], [0, rad(a), 0]))]
  ekle('buharlastirici', ...BXS.flatMap(x => BZS.flatMap(z => kanatli(x, z))),
    ...BXS.map(x => cubuk([x, BY1 + 0.06, BZS[0]], [x, BY1 + 0.06, BZS[1]], 0.016, M.alu)),
    ...[-0.2, 0.2].map(z => mesh(yb(0.68, 0.05, 0.05, 0.005), M.plaka, [0.82, 0.025, z])),
    ...BXS.map(x => mesh(yb(0.05, 0.05, 0.46, 0.005), M.plaka, [x, 0.2, 0])),
    ...[-0.2, 0.2].flatMap(z => [0.48, 1.16].map(x => cubuk([x, 0.05, z], [x, BY1 + 0.12, z], 0.012, M.alu, true))),
    ...[-0.2, 0.2].map(z => cubuk([0.48, BY1 + 0.12, z], [1.16, BY1 + 0.12, z], 0.012, M.alu, true)))
  // Alt dönüş boruları + giriş (sıvı çıkış vanasından) + çıkış (çitten dışarı gaz hattı)
  ekle(null, hat([[TX + 0.3, HY, HZ], [0.5, HY, HZ], [0.5, 0.24, HZ], [0.5, 0.24, BZS[0]], [BXS[0], 0.24, BZS[0]]], 0.016, M.paslanmaz),
    cubuk([BXS[0], 0.24, BZS[1]], [BXS[1], 0.24, BZS[1]], 0.016, M.paslanmaz), cubuk([BXS[1], 0.24, BZS[0]], [BXS[2], 0.24, BZS[0]], 0.016, M.paslanmaz),
    hat([[BXS[2], 0.24, BZS[1]], [BXS[2], 0.12, BZS[1]], [CX2 + 0.08, 0.12, BZS[1]]], 0.016, M.paslanmaz), mesh(sil(0.03, 0.03, 0.012).rotateZ(Math.PI / 2), M.paslanmaz, [CX2 + 0.08, 0.12, BZS[1]]))

  // ---- Topraklama: sol ön ayaktaki pabuçtan yeşil-sarı kablo kaidenin önünden bakır kazıktaki klemense ----
  const kablo = new THREE.CatmullRomCurve3([V(...Y(-45, 0, 0.307, R + 0.16)), V(-0.79, 0.22, 0.45), V(-0.83, 0.16, 0.54), V(-0.86, 0.09, 0.59), V(-0.88, 0.016, 0.645), V(-0.892, 0.05, 0.69), V(-0.896, 0.1, 0.706)])
  ekle('topraklama', cevre(-45, mesh(yb(0.04, 0.03, 0.01, 0.003), M.cinko, [0, 0.32, R + 0.152])), new THREE.Mesh(new THREE.TubeGeometry(kablo, 24, 0.007, 6), M.kablo),
    mesh(sil(0.012, 0.012, 0.14, 10), M.bakir, [-0.9, 0.07, 0.72]), mesh(yb(0.035, 0.03, 0.03, 0.005), M.cinko, [-0.9, 0.11, 0.72]))

  // ---- Tel çit: galvaniz direkler, üst boru, baklava tel örgü; ön yüzde kapı (kapalı) + kilitli asma kilit ----
  const direkler = [[CX1, -CZ], [ZX, -CZ], [CX2, -CZ], [CX1, 0], [CX2, 0], [CX1, CZ], [-0.42, CZ], [KA, CZ], [KB2, CZ], [CX2, CZ]]
  const panel = (a, b) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), p = mesh(uvOlcek(new THREE.PlaneGeometry(L, CH - 0.08), L / 0.1, (CH - 0.08) / 0.1), M.tel, [(a[0] + b[0]) / 2, CH / 2, (a[1] + b[1]) / 2])
    p.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); return [p, cubuk([a[0], CH, a[1]], [b[0], CH, b[1]], 0.016, M.direk)]
  }
  ekle('cit', ...direkler.map(([x, z]) => cubuk([x, 0, z], [x, CH + 0.04, z], 0.025, M.direk)),
    ...panel([CX1, -CZ], [CX2, -CZ]), ...panel([CX1, -CZ], [CX1, CZ]), ...panel([CX2, -CZ], [CX2, CZ]), ...panel([CX1, CZ], [KA, CZ]), ...panel([KB2, CZ], [CX2, CZ]))
  const KG = KB2 - KA - 0.06 // kapı kanadı genişliği
  ekle('cit', grup([KA + 0.03, 0, CZ], null,
    ...[[[0, 0.06, 0], [KG, 0.06, 0]], [[0, CH - 0.04, 0], [KG, CH - 0.04, 0]], [[0, 0.06, 0], [0, CH - 0.04, 0]], [[KG, 0.06, 0], [KG, CH - 0.04, 0]]].map(([a, b]) => cubuk(a, b, 0.014, M.direk)),
    mesh(uvOlcek(new THREE.PlaneGeometry(KG, CH - 0.1), KG / 0.1, (CH - 0.1) / 0.1), M.tel, [KG / 2, CH / 2, 0]),
    mesh(sil(0.007, 0.007, 0.09, 8).rotateZ(Math.PI / 2), M.krom, [KG + 0.02, 0.66, 0])),
    mesh(yb(0.05, 0.06, 0.024, 0.006), M.kilit, [KB2, 0.6, CZ + 0.05]),
    mesh(new THREE.TorusGeometry(0.018, 0.005, 6, 16, Math.PI), M.krom, [KB2, 0.635, CZ + 0.05]),
    mesh(new THREE.TorusGeometry(0.022, 0.005, 6, 18).rotateY(Math.PI / 2), M.krom, [KB2, 0.66, CZ + 0.03]))

  // ---- Uyarı levhası (çitin önünde, kapının solunda) ----
  const levhaDoku = tuvalDoku(512, 340, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d32f2f'; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12)
    c.fillStyle = '#d32f2f'; c.fillRect(6, 6, w - 12, 86); c.fillStyle = '#fff'; c.font = '800 64px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TEHLİKE', w / 2, 52)
    c.fillStyle = '#1f2328'; c.font = '900 72px Segoe UI, Arial'; c.fillText('SIVI AZOT', w / 2, 150)
    c.font = '800 38px Segoe UI, Arial'; c.fillText('SOĞUK YANIK', w / 2, 232); c.fillText('BOĞULMA TEHLİKESİ', w / 2, 284)
  })
  ekle('uyari_levhasi', mesh(yb(0.52, 0.35, 0.01, 0.004), M.levhaArka, [-0.75, 0.78, CZ + 0.012]), mesh(new THREE.PlaneGeometry(0.5, 0.333), dokuMat(levhaDoku), [-0.75, 0.78, CZ + 0.018]))

  // ---- İsim plakası ve periyodik kontrol etiketi (tankın ön yüzünde) ----
  const plakaDoku = tuvalDoku(320, 200, (c, w, h) => {
    c.fillStyle = '#cdd2d7'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a4f55'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { c.fillStyle = '#7b8189'; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill() }
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 24px Segoe UI, Arial'; c.fillText('KRİYOJENİK TANK', w / 2, 44)
    c.fillRect(30, 56, w - 60, 2)
    c.font = '800 32px Segoe UI, Arial'; c.fillText('V 10 m³ / PS 18 bar', w / 2, 102)
    c.font = '600 19px Segoe UI, Arial'; c.fillText('Sıvı azot · TS -196 / +50 °C', w / 2, 138); c.fillText('Seri no KT-2017-0088 · 2017', w / 2, 168)
  })
  ekle('isim_plakasi', cevre(-16, mesh(yb(0.2, 0.125, 0.006, 0.003), M.cinko, [0, 1.85, R + 0.004]), mesh(new THREE.PlaneGeometry(0.192, 0.12), dokuMat(plakaDoku, { roughness: 0.45, metalness: 0.4 }), [0, 1.85, R + 0.0075])))
  ekle('pk_etiketi', cevre(20, mesh(new THREE.CircleGeometry(0.06, 28), dokuMat(pkDoku(), { roughness: 0.6 }), [0, 1.85, R + 0.004])))

  ilkAci(model, 25)
}

// ---- İlk açı (taslaktaki gibi önden-sağdan) ----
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
  ADLAR: MODEL_PARCALARI['kriyojenik-tank'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.6, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
