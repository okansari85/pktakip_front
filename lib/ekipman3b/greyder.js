// Motor greyder (14 ft bıçak, ön itme bıçağı, riperli) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\greyder-bulgu-3b.html.
// Model: makine x boyunca, ön aks +x'te; kabin mafsalın hemen arkasında, motor en arkada; sağ taraf +z; y yukarı; ölçüler metre (sahne ölçeği küçültülmüş).
// Taslaktaki gibi: toprak zemin ve tesviye izi modelin parçası (kadraja girer); yuvarlak platform gizli (platform.olcek 0).
// Taslaktan farkı: ön lastik anahtarı iki ön lastiği, arka lastik anahtarı dört tandem lastiğini kapsar (taslakta yalnız sağdakiler); işaret noktaları bütün
// parçalarda (altısı taslaktan); dikey kadraj payı sahne.js'teki gibi %15.
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): mafsal kilidinin iki pimi takılı, riperin bütün diş uçları yerinde.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, pkEtiketi, yb, yonArkasi } from './yardimci'

const rad = THREE.MathUtils.degToRad
// Ön aks x'i, arka tandem aks x'leri, teker yarıçapı / ekseni / z'si
const FX = 1.0, RXS = [-0.5, -0.92], TR = 0.19, TY = 0.19, FZ = 0.3, RZ = 0.31
// Döner tabla (circle) merkezi; bıçak grubu x'i ve plan açısı (ön ucu sağa / öne)
const CX = 0.2, CY = 0.25, BGX = 0.16, BAY = rad(30)
// Bıçak kaldırma silindirleri: çerçeve semerindeki üst uç, döner tabladaki alt uç (z işaretle çarpılır)
const LT = [0.38, 0.54, 0.2], LB = [0.3, 0.265, 0.17]
// Kabin ortası / yarı genişliği; kabin taban ve tavan yüksekliği; döner ikaz lambası
const KX = -0.34, KZ = 0.25, KY0 = 0.54, KY1 = 0.92, LY = 0.96, LX = -0.46
// Bıçak grubunda yerel noktayı dünyaya çevirir (yerel z = bıçak boyunca, yerel x = bıçağın önü)
const BG = (x, y, z) => [BGX + x * Math.cos(BAY) + z * Math.sin(BAY), y, -x * Math.sin(BAY) + z * Math.cos(BAY)]

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  bicak_silindiri: [0.332, 0.375, 0.2], on_lastik: [FX, 0.28, 0.366], mafsal_kilidi: [-0.13, 0.44, 0.152], geri_vites_ikazi: [-1.142, 0.47, 0.17],
  emniyet_kemeri: [-0.4, 0.66, 0], riper: [-1.366, 0.06, 0.12],
  on_cerceve: [0.55, 0.52, 0.065], arka_lastik: [RXS[1], TY + 0.15, RZ + 0.06], bicak: BG(-0.031, 0.025, 0.4), doner_tabla: [CX - 0.1, CY + 0.018, 0.1732],
  ceki_kolu: [0.64, 0.302, 0.085], on_bicak: [1.3306, 0.1485, -0.2], kabin: [-0.32, 0.8, KZ], rops: [KX - 0.18, 0.8, KZ + 0.014], kaput: [-0.66, 0.6, 0.22],
  basamak_tutamak: [-0.2, 0.226, 0.28], ayna: [-0.086, 0.85, 0.355], far: [1.1005, 0.4, 0.12], ikaz_lambasi: [LX, LY + 0.062, 0], yangin_sondurucu: [-0.47, 0.6, 0.302],
  hortum: [0.1, 0.5965, 0.072], pk_etiketi: [-0.27, 0.48, KZ + 0.0008]
}
// Noktanın baktığı yön (yüzey normali): kamera bu yüzün gerisindeyse nokta arkada. Greyder uzun: eksene göre değil, noktanın yüzüne göre (taslaktaki kural).
// Yönü olmayan nokta (kabin içi, tepe, gövdenin ortası) her açıdan görünür. Aynanın noktası camında (geriye bakar).
// Yönler ışın taramasıyla ayarlandı (kamera yörüngesinden noktaya: gerçekten görünüyor mu): aşağı eğik yön (y < 0) görünür açı aralığını daraltır,
// çünkü kamera hep yukarıdan bakar (ör. iki parça arasında yalnız yandan görünen nokta).
const YON = {
  bicak_silindiri: [0.2, 0, 1], on_lastik: [0, 0, 1], mafsal_kilidi: [0.5, -1, 1], geri_vites_ikazi: [-1, 0, 0], riper: [-1, -0.3, 0],
  on_cerceve: [0, 0, 1], arka_lastik: [0, 0, 1], bicak: [0.866, 0, -0.5], on_bicak: [1, 0, 0], kabin: [0, 0, 1], rops: [0, 0, 1], kaput: [0, 0, 1],
  basamak_tutamak: [0.7, 0.3, 1], ayna: [-0.7, -1, 0.7], far: [1, 0, 0], yangin_sondurucu: [-0.3, 0.3, 1], pk_etiketi: [0, 0, 1]
}
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı; dolgular style ile). Hepsi taslaktan. ----
const SR = 'style="fill:#ffc107"', LS = 'style="fill:#2b2f34"', CM = 'style="fill:#cfe3ef"', KM = 'style="fill:#dfe3e8"'
const tekerCiz = (cx, cy, r, kus) => `<circle class="cz" cx="${cx}" cy="${cy}" r="${r}" ${LS}/><circle class="cz" cx="${cx}" cy="${cy}" r="${r * 0.55}" ${SR}/><circle class="cz koyu" cx="${cx}" cy="${cy}" r="${r * 0.18}"/>${kus}`
const CIZIM = {
  on_cerceve: `<path class="cz" d="M6 34H64L94 64V78H80V70L58 50H6Z" ${SR}/><path class="cz ince" d="M24 34v16M42 34v16"/><rect class="cz koyu" x="30" y="50" width="14" height="10"/>
    <path class="cz" d="M4 90H96"/><path class="kus" d="M54 34L50 40L56 44L52 50"/>`,
  on_lastik: tekerCiz(50, 50, 40, `<path class="kus" d="M70 24L76 32L71 36L78 42"/><path class="kus" d="M18 30A40 40 0 0 1 40 11" stroke-dasharray="3 2.5"/>`),
  arka_lastik: `<rect class="cz" x="22" y="50" width="56" height="14" rx="4" style="fill:#3d4248"/>${tekerCiz(26, 58, 20, '')}${tekerCiz(74, 58, 20, '')}<circle class="cz dolu" cx="50" cy="57" r="5"/>
    <path class="cz" d="M2 80H98"/><path class="kus" d="M60 74A20 20 0 0 0 88 74"/><path class="kus" d="M84 42L90 48L86 52"/>`,
  bicak: `<path class="cz" d="M6 30H94V64H6Z" ${SR}/><path class="cz ince" d="M6 38H94"/><rect class="cz koyu" x="6" y="64" width="88" height="9"/>
    <circle class="cz dolu" cx="20" cy="68.5" r="2"/><circle class="cz dolu" cx="80" cy="68.5" r="2"/><path class="cz" d="M2 84H98"/><path class="kus" d="M36 73L42 67L48 73L54 67L60 73"/>`,
  doner_tabla: `<circle class="cz" cx="50" cy="50" r="38" ${KM}/><circle class="cz" cx="50" cy="50" r="27" style="fill:#fff"/>
    ${Array.from({ length: 24 }, (_, i) => { const a = i * 15 * Math.PI / 180; return `<path class="cz ince" d="M${50 + 30 * Math.cos(a)} ${50 + 30 * Math.sin(a)}L${50 + 38 * Math.cos(a)} ${50 + 38 * Math.sin(a)}"/>` }).join('')}
    <path class="kus" d="M78 22L84 28M84 22L78 28"/><path class="kus" d="M74 26A34 34 0 0 1 84 40"/>`,
  ceki_kolu: `<path class="cz" d="M50 14L16 84H30L50 34L70 84H84Z" ${SR}/><rect class="cz koyu" x="14" y="80" width="72" height="8" rx="2"/>
    <circle class="cz dolu" cx="50" cy="14" r="7"/><circle class="kus" cx="50" cy="14" r="11" stroke-dasharray="3 2.5"/><path class="kus" d="M36 50L42 54L38 60"/>`,
  bicak_silindiri: `<rect class="cz koyu" x="40" y="6" width="20" height="46" rx="3"/><rect class="cz" x="45" y="52" width="10" height="34" ${KM}/>
    <circle class="cz dolu" cx="50" cy="8" r="6"/><circle class="cz dolu" cx="50" cy="88" r="6"/><path class="cz ince" d="M40 48h20"/>${damla(64, 62)}${damla(70, 76)}`,
  on_bicak: `<path class="cz" d="M6 40H34L74 58" style="stroke-width:6"/><path class="cz" d="M76 24V82Q66 54 76 24Z" ${SR}/><rect class="cz koyu" x="72" y="80" width="12" height="6"/>
    <rect class="cz" x="2" y="30" width="22" height="20" rx="3" ${SR}/><path class="cz" d="M2 92H98"/><path class="kus" d="M50 44L54 52L50 56"/>`,
  riper: `<rect class="cz" x="8" y="20" width="84" height="14" rx="3" ${SR}/>${[18, 34, 50, 66, 82].map(x => `<path class="cz" d="M${x - 4} 34H${x + 4}L${x + 2} 72H${x - 2}Z" style="fill:#3d4248"/>`).join('')}
    ${[18, 34, 66, 82].map(x => `<path class="cz dolu" d="M${x - 3} 72H${x + 3}L${x} 82Z"/>`).join('')}<path class="kus" d="M47 72H53L50 82Z" stroke-dasharray="2.5 2"/><circle class="kus" cx="50" cy="56" r="3.2"/>
    <path class="cz" d="M2 90H98"/>`,
  kabin: `<rect class="cz" x="16" y="10" width="68" height="8" rx="2" ${SR}/><rect class="cz" x="20" y="18" width="60" height="52" ${CM}/><path class="cz ince" d="M50 18V70"/>
    <rect class="cz" x="18" y="70" width="64" height="18" rx="3" ${SR}/><path class="kus" d="M28 26L36 36L32 42L44 50L40 56"/>`,
  rops: `<path class="cz" d="M20 88V16H80V88" style="stroke-width:6"/><path class="cz ince" d="M20 16L80 16"/><rect class="cz" x="14" y="84" width="14" height="8" ${KM}/><rect class="cz" x="72" y="84" width="14" height="8" ${KM}/>
    <path class="kus" d="M76 40L84 46L78 52L86 58"/><circle class="kus" cx="21" cy="88" r="3"/>`,
  kaput: `<path class="cz" d="M8 30H82Q92 30 92 40V78H8Z" ${SR}/><path class="cz ince" d="M24 42v26M32 42v26M40 42v26M48 42v26M56 42v26M64 42v26"/>
    <rect class="cz koyu" x="74" y="48" width="10" height="8" rx="2"/><path class="kus" d="M72 46L86 58M86 46L72 58"/>`,
  mafsal_kilidi: `<rect class="cz" x="6" y="30" width="34" height="40" rx="3" ${SR}/><rect class="cz" x="60" y="30" width="34" height="40" rx="3" style="fill:#3d4248"/>
    <rect class="cz" x="20" y="44" width="60" height="12" rx="3" style="fill:#ff9800"/><circle class="cz dolu" cx="26" cy="50" r="4"/><circle class="kus" cx="74" cy="50" r="5" stroke-dasharray="2.5 2"/>
    <path class="kus" d="M68 70L80 82M80 70L68 82"/>`,
  basamak_tutamak: `<path class="cz" d="M30 92V12M60 92V12" style="stroke-width:3"/><path class="cz" d="M30 28H60M30 50H60M30 72H60" style="stroke-width:4;stroke:#8a9097"/>
    <path class="cz" d="M78 10V60" style="stroke-width:3"/><path class="cz ince" d="M78 14H70M78 56H70"/><path class="kus" d="M30 50Q45 62 60 50"/>`,
  ayna: `<path class="cz" d="M10 20L52 40" style="stroke-width:4"/><rect class="cz" x="50" y="22" width="34" height="56" rx="6" style="fill:#2b2f34"/><rect class="cz" x="55" y="27" width="24" height="46" rx="4" ${CM}/>
    <path class="kus" d="M60 30L68 44L62 52L74 66"/>`,
  far: `<rect class="cz" x="16" y="24" width="68" height="52" rx="8" style="fill:#2b2f34"/><circle class="cz" cx="50" cy="50" r="20" style="fill:#f4f1e6"/>
    <path class="kus" d="M40 36L50 48L44 54L58 64"/>`,
  ikaz_lambasi: `<rect class="cz koyu" x="30" y="70" width="40" height="12" rx="2"/><path class="cz" d="M34 70V44Q34 28 50 28Q66 28 66 44V70Z" style="fill:#ffb74d"/><path class="cz ince" d="M34 52H66"/>
    <path class="kus" d="M76 14l12 12M88 14l-12 12"/><path class="kus" d="M22 40L12 36M20 54H10" stroke-dasharray="2.5 2"/>`,
  geri_vites_ikazi: `<rect class="cz" x="14" y="30" width="40" height="40" rx="4" style="fill:#2b2f34"/><circle class="cz" cx="34" cy="50" r="12" ${KM}/><path class="cz ince" d="M26 50H42M34 42V58"/>
    <path class="kus" d="M62 38Q70 50 62 62M72 30Q84 50 72 70" stroke-dasharray="3 2.5"/><path class="kus" d="M80 14l10 10M90 14l-10 10"/>`,
  emniyet_kemeri: `<path class="cz" d="M26 14H52V58H26Z" style="fill:#3d4248"/><path class="cz" d="M22 58H78V70H22Z" style="fill:#3d4248"/><path class="cz" d="M48 18L66 64" style="stroke-width:5;stroke:#ff9800"/>
    <rect class="cz" x="60" y="60" width="14" height="10" rx="2" ${KM}/><path class="kus" d="M78 76l10 10M88 76l-10 10"/><path class="kus" d="M52 28l6 3M55 38l6 3"/>`,
  yangin_sondurucu: `<rect class="cz dolu" x="34" y="30" width="32" height="60" rx="10"/><rect class="cz koyu" x="42" y="18" width="16" height="12"/><path class="cz" d="M58 22H74L80 30" style="stroke-width:3"/>
    <circle class="cz" cx="50" cy="52" r="10" style="fill:#fff"/><path class="kus" d="M50 52L44 46"/><path class="kus" d="M43 48A10 10 0 0 1 46 43" style="stroke-width:4"/>`,
  hortum: `<path class="cz" d="M6 70Q30 70 46 50T94 30" style="stroke-width:8;stroke:#2b2f34"/><rect class="cz" x="4" y="62" width="10" height="16" rx="2" ${KM}/><rect class="cz" x="86" y="22" width="10" height="16" rx="2" ${KM}/>
    <ellipse class="kus" cx="46" cy="50" rx="8" ry="6"/>${damla(46, 70)}`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (sarı gövde, koyu cam, siyah lastik, toprak zemin) ----
const malzemeler = mat => ({
  sari: mat('#f2b705', 0.2, 0.45), sariCift: mat('#f2b705', 0.2, 0.45, { side: THREE.DoubleSide }), celik: mat('#4b5157', 0.45, 0.5), koyu: mat('#3d4248', 0.4, 0.55),
  lastik: mat('#18191b', 0, 0.88), jant: mat('#e0a800', 0.3, 0.4), krom: mat('#dfe3e8', 1, 0.15), kesici: mat('#8a9097', 0.7, 0.35),
  gri: mat('#8a9097', 0.3, 0.5), siyah: mat('#1c1e21', 0.1, 0.6), turuncu: mat('#ff9800', 0.1, 0.3), kirmizi: mat('#c62828', 0.2, 0.4), lens: mat('#f4f1e6', 0.1, 0.2),
  toprak: mat('#a6865e', 0, 0.97), toprakKoyu: mat('#8f7150', 0, 0.97), cam: mat('#3f5a6a', 0.3, 0.1, { transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })
})

const kt = (w, h, d) => new THREE.BoxGeometry(w, h, d)
// Ekseni z olan silindir
const silZ = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateX(Math.PI / 2)
// Bıçak ekseni boyunca duran parça grubu (yerel z = bıçak boyunca, yerel x = bıçağın önü)
function bicakGrubu(...nesneler) { const g = new THREE.Group(); g.position.set(BGX, 0, 0); g.rotation.y = BAY; g.add(...nesneler); return g }
// Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (vurgu.isik; söndürücü zaten kırmızı, mafsal kilidi, ikaz lambası ve kemer turuncu: fark edilsin).
// sahne.js yalnız ışığı (emissive) olan malzemeyi ışıttığı için anahtarlı parçaların ışıksız malzemelerine gözle görülmeyen bir ışık (#000001) verilir.
const isikli = ekle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && m.material.emissive && !m.material.emissive.getHex()) m.material.emissive.setHex(1) })
  ekle(ad, ...nesneler)
}

function modelKur(model, ekleAsil, M) {
  const ekle = isikli(ekleAsil)
  // Esnek hortum (noktalardan geçen boru); teker (lastik, sarı jant, poyra)
  const boru = (pts, r = 0.0065) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 28, r, 6), M.siyah)
  const teker = (x, z) => [mesh(silZ(TR, TR, 0.12, 30), M.lastik, [x, TY, z]), mesh(silZ(0.11, 0.11, 0.124, 24), M.jant, [x, TY, z]), mesh(silZ(0.035, 0.035, 0.13, 12), M.celik, [x, TY, z])]

  // ---- Toprak zemin + tesviye izi (modelin parçası: kadraj hesabına girer) ----
  ekle(null, mesh(yb(2.92, 0.04, 1.2, 0.012), M.toprak, [-0.01, -0.02, 0]))
  for (const z of [-0.31, 0.31]) ekle(null, mesh(kt(2.7, 0.002, 0.13), M.toprakKoyu, [-0.05, 0.001, z]))

  // ---- Ön çerçeve (boyun): burun bloğu, öne inen kaz boynu, bıçağın üstünden geçen kutu kiriş, kaldırma semeri, mafsal çatalı ----
  ekle('on_cerceve', mesh(yb(0.16, 0.1, 0.18, 0.015), M.sari, [1.04, 0.33, 0]), cubuk([1.0, 0.36, 0], [0.72, 0.56, 0], 0.065, M.sari, true),
    cubuk([0.74, 0.56, 0], [-0.08, 0.5, 0], 0.065, M.sari, true), mesh(yb(0.09, 0.07, 0.46, 0.012), M.sari, [0.38, 0.54, 0]),
    mesh(yb(0.1, 0.16, 0.18, 0.015), M.sari, [-0.08, 0.46, 0]), mesh(yb(0.06, 0.08, 0.08, 0.01), M.celik, [0.92, 0.34, 0]))

  // ---- Ön aks: salınım pimi, aks kirişi, eğim (lean) mafsalları ----
  ekle(null, mesh(yb(0.1, 0.08, 0.1, 0.01), M.celik, [FX, 0.25, 0]), cubuk([FX, TY, -0.25], [FX, TY, 0.25], 0.025, M.celik, true))
  for (const s of [-1, 1]) ekle(null, mesh(yb(0.05, 0.12, 0.03, 0.006), M.celik, [FX, TY + 0.02, s * 0.232]))

  // ---- Lastikler: önde 2, arkada tandemde 4 ----
  for (const s of [-1, 1]) ekle('on_lastik', ...teker(FX, s * FZ))
  for (const x of RXS) for (const s of [-1, 1]) ekle('arka_lastik', ...teker(x, s * RZ))

  // ---- Arka çerçeve, tandem kutuları (salınım göbeği), çamurluklar ----
  ekle(null, mesh(yb(1.02, 0.12, 0.26, 0.012), M.koyu, [-0.66, 0.36, 0]), mesh(yb(0.08, 0.14, 0.24, 0.012), M.koyu, [-0.18, 0.43, 0]))
  for (const s of [-1, 1]) {
    ekle(null, mesh(yb(0.62, 0.12, 0.05, 0.015), M.koyu, [-0.71, TY, s * 0.215]), mesh(silZ(0.05, 0.05, 0.06, 18), M.celik, [-0.71, 0.24, s * 0.17]),
      mesh(yb(0.62, 0.015, 0.14, 0.005), M.sari, [-0.71, 0.42, s * 0.31]))
  }

  // ---- Mafsal (belden kırma): dikey pim gövdesi; mafsal kilidi sağ yanda (turuncu kilit kolu, iki pim) ----
  ekle(null, mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 16), M.krom, [-0.13, 0.45, 0]))
  ekle('mafsal_kilidi', mesh(yb(0.04, 0.04, 0.06, 0.006), M.celik, [-0.05, 0.45, 0.115]), mesh(yb(0.04, 0.04, 0.03, 0.006), M.celik, [-0.22, 0.43, 0.135]),
    cubuk([-0.04, 0.45, 0.145], [-0.23, 0.43, 0.145], 0.012, M.turuncu, true),
    mesh(silZ(0.008, 0.008, 0.05, 10), M.krom, [-0.04, 0.45, 0.15]), mesh(silZ(0.008, 0.008, 0.05, 10), M.krom, [-0.225, 0.43, 0.15]))

  // ---- Çeki kolu (drawbar): burun altındaki küresel mafsaldan döner tablaya A çerçeve ----
  ekle('ceki_kolu', mesh(new THREE.SphereGeometry(0.03, 14, 10), M.celik, [0.92, 0.3, 0]),
    cubuk([0.92, 0.3, 0], [0.36, 0.26, -0.17], 0.022, M.sari, true), cubuk([0.92, 0.3, 0], [0.36, 0.26, 0.17], 0.022, M.sari, true),
    cubuk([0.36, 0.26, -0.18], [0.36, 0.26, 0.18], 0.022, M.sari, true))

  // ---- Döner tabla (circle): dişli halka, iç halka, tahrik dişli kutusu ----
  const dis = [mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 40).rotateX(Math.PI / 2), M.celik, [CX, CY, 0]),
    mesh(new THREE.TorusGeometry(0.17, 0.008, 6, 40).rotateX(Math.PI / 2), M.koyu, [CX, CY, 0]), mesh(yb(0.07, 0.06, 0.07, 0.008), M.koyu, [0.38, 0.29, 0.06])]
  for (let a = 0; a < 360; a += 15) dis.push(mesh(kt(0.012, 0.022, 0.012), M.celik, [CX + 0.219 * Math.cos(rad(a)), CY, 0.219 * Math.sin(rad(a))], [0, -rad(a), 0]))
  ekle('doner_tabla', ...dis)

  // ---- Orta bıçak (moldboard, 14 ft): kavisli bıçak, kesici ağız, uç bıçakları, arka kiriş, tablaya askı kolları ----
  ekle('bicak', bicakGrubu(
    mesh(new THREE.CylinderGeometry(0.105, 0.105, 1.05, 12, 1, true, Math.PI + 0.4, Math.PI - 0.8).rotateX(Math.PI / 2), M.sariCift, [0, 0.109, 0]),
    mesh(kt(0.014, 0.035, 1.05), M.kesici, [-0.038, 0.025, 0]), mesh(kt(0.02, 0.012, 1.05), M.sari, [-0.045, 0.205, 0]),
    mesh(yb(0.03, 0.06, 0.95, 0.008), M.celik, [-0.115, 0.11, 0]), mesh(kt(0.07, 0.07, 0.012), M.kesici, [-0.05, 0.05, -0.526]), mesh(kt(0.07, 0.07, 0.012), M.kesici, [-0.05, 0.05, 0.526]),
    cubuk([-0.12, 0.11, -0.16], [-0.06, CY, -0.16], 0.016, M.sari, true), cubuk([-0.12, 0.11, 0.16], [-0.06, CY, 0.16], 0.016, M.sari, true)))

  // ---- Bıçak silindirleri: iki kaldırma silindiri (semerden tablaya, gövde + krom mil) + bıçak arkasında yan kaydırma silindiri ----
  const sil = []
  for (const s of [-1, 1]) {
    const T = [LT[0], LT[1], s * LT[2]], B = [LB[0], LB[1], s * LB[2]], O = T.map((t, i) => t + (B[i] - t) * 0.55)
    sil.push(mesh(yb(0.05, 0.04, 0.05, 0.006), M.celik, T), cubuk(T, O, 0.022, M.celik), cubuk(O, B, 0.012, M.krom), mesh(new THREE.SphereGeometry(0.018, 12, 8), M.celik, B))
  }
  ekle('bicak_silindiri', ...sil, bicakGrubu(cubuk([-0.135, 0.17, -0.36], [-0.135, 0.17, 0.02], 0.016, M.celik), cubuk([-0.135, 0.17, 0.02], [-0.135, 0.17, 0.3], 0.009, M.krom)))

  // ---- Ön itme bıçağı: burundan iki kol, küçük kaldırma silindiri, düz bıçak + kesici ağız ----
  ekle('on_bicak', cubuk([1.1, 0.3, -0.08], [1.3, 0.14, -0.13], 0.016, M.sari, true), cubuk([1.1, 0.3, 0.08], [1.3, 0.14, 0.13], 0.016, M.sari, true),
    cubuk([1.11, 0.4, 0], [1.2, 0.29, 0], 0.016, M.celik), cubuk([1.2, 0.29, 0], [1.29, 0.18, 0], 0.009, M.krom),
    mesh(yb(0.025, 0.12, 0.72, 0.006), M.sari, [1.315, 0.12, 0], [0, 0, rad(-6)]), mesh(kt(0.03, 0.02, 0.72), M.kesici, [1.322, 0.066, 0]))

  // ---- Kabin: alt gövde, geniş camlar (dört yan), tavan; içte koltuk ve direksiyon ----
  const KCY = (KY0 + KY1) / 2, KH = KY1 - KY0
  ekle('kabin', mesh(yb(0.36, 0.12, 0.5, 0.02), M.sari, [KX, 0.48, 0]),
    mesh(new THREE.PlaneGeometry(0.48, KH), M.cam, [KX + 0.18, KCY, 0], [0, Math.PI / 2, 0]), mesh(new THREE.PlaneGeometry(0.48, KH), M.cam, [KX - 0.18, KCY, 0], [0, Math.PI / 2, 0]),
    mesh(new THREE.PlaneGeometry(0.34, KH), M.cam, [KX, KCY, KZ]), mesh(new THREE.PlaneGeometry(0.34, KH), M.cam, [KX, KCY, -KZ]),
    mesh(yb(0.42, 0.04, 0.56, 0.012), M.sari, [KX, 0.94, 0]))
  ekle(null, mesh(yb(0.12, 0.035, 0.14, 0.01), M.siyah, [-0.39, 0.6, 0]), mesh(yb(0.035, 0.17, 0.14, 0.01), M.siyah, [-0.455, 0.7, 0]),
    cubuk([-0.39, KY0, 0], [-0.39, 0.585, 0], 0.012, M.celik), cubuk([-0.19, KY0, 0], [-0.25, 0.68, 0], 0.01, M.siyah),
    mesh(new THREE.TorusGeometry(0.035, 0.005, 6, 20), M.siyah, [-0.255, 0.69, 0], [0, Math.PI / 2, rad(25)]))

  // ---- ROPS: kabini taşıyan dört köşe dikmesi + tavan altı çerçeve ----
  const rops = []
  const kose = [[KX + 0.18, KZ], [KX + 0.18, -KZ], [KX - 0.18, -KZ], [KX - 0.18, KZ]]
  kose.forEach(([x, z], i) => {
    rops.push(cubuk([x, KY0 - 0.01, z], [x, KY1 + 0.005, z], 0.014, M.koyu, true))
    const [x2, z2] = kose[(i + 1) % 4]
    rops.push(cubuk([x, KY1, z], [x2, KY1, z2], 0.012, M.koyu, true))
  })
  ekle('rops', ...rops)

  // ---- Emniyet kemeri: koltukta omuz ve kucak kayışı (turuncu), toka ----
  ekle('emniyet_kemeri', cubuk([-0.44, 0.77, 0.055], [-0.385, 0.63, -0.05], 0.006, M.turuncu, true), cubuk([-0.4, 0.628, -0.068], [-0.4, 0.628, 0.068], 0.006, M.turuncu, true),
    mesh(yb(0.02, 0.012, 0.022, 0.003), M.gri, [-0.4, 0.63, -0.075]))

  // ---- Motor kaputu: arkada sarı kaput, yan ızgaralar, arka radyatör ızgarası; egzoz ve hava ön temizleyici ----
  const kap = [mesh(yb(0.56, 0.28, 0.44, 0.04), M.sari, [-0.84, 0.56, 0]), mesh(kt(0.003, 0.2, 0.34), M.siyah, [-1.1205, 0.55, 0])]
  for (let x = -1.04; x < -0.72; x += 0.04) for (const s of [-1, 1]) kap.push(mesh(kt(0.014, 0.12, 0.003), M.siyah, [x, 0.58, s * 0.2212]))
  for (let y = 0.47; y < 0.64; y += 0.03) kap.push(mesh(kt(0.004, 0.008, 0.34), M.gri, [-1.123, y, 0]))
  ekle('kaput', ...kap)
  ekle(null, cubuk([-0.66, 0.7, -0.12], [-0.66, 0.84, -0.12], 0.018, M.siyah), mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 16), M.gri, [-0.74, 0.74, 0.12]))

  // ---- Riper (skarifikatör): arka bağlantı plakası, paralel kollar, travers, 5 diş + uçlar, kaldırma silindiri ----
  const rip = [mesh(yb(0.04, 0.18, 0.3, 0.008), M.koyu, [-1.17, 0.32, 0]), mesh(yb(0.07, 0.1, 0.62, 0.01), M.sari, [-1.34, 0.24, 0]),
    cubuk([-1.12, 0.44, 0], [-1.23, 0.34, 0], 0.016, M.celik), cubuk([-1.23, 0.34, 0], [-1.31, 0.27, 0], 0.009, M.krom)]
  for (const z of [-0.1, 0.1]) rip.push(cubuk([-1.17, 0.38, z], [-1.33, 0.29, z], 0.014, M.sari, true), cubuk([-1.17, 0.25, z], [-1.33, 0.2, z], 0.014, M.sari, true))
  for (const z of [-0.24, -0.12, 0, 0.12, 0.24]) rip.push(cubuk([-1.34, 0.22, z], [-1.36, 0.06, z], 0.013, M.koyu, true), mesh(new THREE.ConeGeometry(0.014, 0.05, 4), M.kesici, [-1.362, 0.035, z], [Math.PI, 0, 0]))
  ekle('riper', ...rip)

  // ---- Basamaklar + tutamaklar: kabin önünde sağda üç basamaklı merdiven, kabin köşesinde tutamak ----
  const bas = [cubuk([-0.15, 0.08, 0.28], [-0.15, 0.42, 0.28], 0.007, M.siyah), cubuk([-0.25, 0.08, 0.28], [-0.25, 0.42, 0.28], 0.007, M.siyah),
    cubuk([-0.2, 0.38, 0.13], [-0.2, 0.38, 0.28], 0.008, M.siyah), cubuk([-0.175, 0.58, 0.266], [-0.175, 0.86, 0.266], 0.007, M.siyah)]
  for (const y of [0.12, 0.22, 0.32]) bas.push(mesh(kt(0.1, 0.012, 0.05), M.gri, [-0.2, y, 0.28]))
  for (const y of [0.6, 0.84]) bas.push(cubuk([-0.175, y, KZ], [-0.175, y, 0.266], 0.005, M.siyah))
  ekle('basamak_tutamak', ...bas)

  // ---- Aynalar: kabin ön üst köşelerinden kollar ----
  const ayn = []
  for (const s of [-1, 1]) ayn.push(cubuk([KX + 0.18, 0.9, s * KZ], [-0.08, 0.88, s * 0.34], 0.005, M.siyah), mesh(yb(0.012, 0.09, 0.055, 0.004), M.siyah, [-0.08, 0.85, s * 0.355]))
  ekle('ayna', ...ayn)

  // ---- Farlar: tavan önünde iki çalışma farı, burunda iki yol farı ----
  const far = []
  for (const s of [-1, 1]) {
    far.push(mesh(yb(0.04, 0.035, 0.05, 0.006), M.siyah, [-0.13, 0.975, s * 0.18]), mesh(new THREE.CircleGeometry(0.014, 16), M.lens, [-0.1095, 0.975, s * 0.18], [0, Math.PI / 2, 0]))
    far.push(mesh(yb(0.04, 0.035, 0.045, 0.006), M.siyah, [1.08, 0.4, s * 0.12]), mesh(new THREE.CircleGeometry(0.013, 16), M.lens, [1.1005, 0.4, s * 0.12], [0, Math.PI / 2, 0]))
  }
  ekle('far', ...far)

  // ---- Döner ikaz lambası: tavan arkasında turuncu tepe lambası ----
  ekle('ikaz_lambasi', mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.014, 20), M.siyah, [LX, LY + 0.007, 0]), mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 20), M.turuncu, [LX, LY + 0.029, 0]),
    mesh(new THREE.SphereGeometry(0.018, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.turuncu, [LX, LY + 0.044, 0]))

  // ---- Sesli geri ikaz: radyatör ızgarasının sağ altında ızgaralı ses kutusu ----
  ekle('geri_vites_ikazi', mesh(yb(0.02, 0.04, 0.06, 0.004), M.siyah, [-1.13, 0.47, 0.17]), mesh(kt(0.002, 0.024, 0.044), M.gri, [-1.1405, 0.47, 0.17]))

  // ---- Yangın söndürücü: kabinin sağ arka yanında braketli tüp ----
  ekle('yangin_sondurucu', mesh(yb(0.05, 0.01, 0.05, 0.003), M.siyah, [-0.47, 0.545, 0.276]), mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.1, 16), M.kirmizi, [-0.47, 0.6, 0.28]),
    mesh(new THREE.SphereGeometry(0.022, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.kirmizi, [-0.47, 0.65, 0.28]), mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.02, 10), M.siyah, [-0.47, 0.675, 0.28]),
    cubuk([-0.47, 0.685, 0.28], [-0.455, 0.6, 0.302], 0.003, M.siyah))

  // ---- Hidrolik hortumlar: mafsaldan çerçeve boyunca kaldırma silindirlerine ----
  const hor = []
  for (const s of [-1, 1]) for (const d of [0, -0.016]) hor.push(boru([[-0.1, 0.57 + d, s * 0.07], [0.1, 0.59 + d, s * 0.072], [0.3, 0.59 + d, s * 0.08], [0.37, 0.585 + d, s * 0.15], [LT[0], LT[1] + 0.02, s * (LT[2] - 0.01)]]))
  ekle('hortum', ...hor)

  // ---- Periyodik kontrol etiketi: kabin alt gövdesinin sağ yanında yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.03, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [-0.27, 0.48, KZ + 0.0008]))
}

export default {
  ADLAR: MODEL_PARCALARI.greyder, NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.2, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
