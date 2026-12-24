// Yangın su deposu (çelik prefabrik, modüler panel) 3B bulgu görünümü (sahne: sahne.js).
// Model: 3 x 2 x 2 m panel depo (1 m'lik preslenmiş galvaniz paneller). Ön yüzün sağ sütunu kesit olarak açık: su, şamandıra ve girdap önleyici görünür.
// x = uzun kenar, y yukarı, önü +z; ölçüler metre.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const X = 1.5, Z = 1, Y0 = 0.35, Y1 = 2.35, SU = 1.7 // deponun yarı boyu / eni, taban ve tavan kotu, su seviyesi
const EY = 0.8, EZ = 0.45, EX = 1.0 // emiş borusunun kotu, z'si ve girdap önleyicinin x'i
const DX = 1.72, DZ = -0.1, DY = 2.14, SZ = 0.5 // dolum borusu, içeride şamandıranın z'si
const GX = 0.36, GZ = Z + 0.13 // seviye göstergesi

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  govde: [-0.25, 1.15, Z + 0.03], birlesim: [0.5, 1.35, Z + 0.04], kaide: [0.5, 0.1, Z + 0.12], merdiven: [-0.8, 1.6, Z + 0.2], menhol: [-1, Y1 + 0.12, 0.3], havalandirma: [0.3, Y1 + 0.32, -0.3],
  seviye_gostergesi: [GX, 1.35, GZ + 0.015], dolum_hatti: [DX + 0.03, 1.6, DZ], samandira: [0.78, SU + 0.03, SZ + 0.09], tasma_hatti: [-X - 0.22, 1.4, 0.3], emis_hatti: [2.2, 0.5, EZ + 0.08],
  emis_vanasi: [1.85, EY + 0.1, EZ + 0.08], girdap_onleyici: [EX, 0.5, EZ + 0.23], bosaltma_vanasi: [-0.3, 0.47, Z + 0.24], levha: [0, 1.85, Z + 0.09], topraklama: [1.2, 0.08, Z + 0.4], pk_etiketi: [0, 0.88, Z + 0.075]
}
// Tek yüze bakan parçaların yüzey yönü; listede olmayanlar (tavan, borular, kaide) her açıdan görünür sayılır
const ON = [0, 0, 1]
const YON = { govde: ON, birlesim: ON, merdiven: ON, seviye_gostergesi: ON, samandira: ON, girdap_onleyici: ON, bosaltma_vanasi: ON, levha: ON, topraklama: ON, pk_etiketi: ON,
  dolum_hatti: [1, 0, 0], emis_hatti: [1, 0, 0], emis_vanasi: [1, 0, 0], tasma_hatti: [-1, 0, 0] }
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı) ----
const CIZIM = {
  govde: `<rect class="cz dolu" x="12" y="12" width="76" height="76"/><path class="cz ince" d="M12 12L36 36M88 12L64 36M12 88L36 64M88 88L64 64"/><rect class="cz dolu" x="36" y="36" width="28" height="28"/>
    <path class="kus dolu" d="M22 68q5-4 9 0q3 5-2 8q-7 1-7-8Z"/><circle class="kus dolu" cx="42" cy="78" r="3"/><path class="kus" d="M16 60Q30 54 52 72V86H16Z" stroke-dasharray="3 2.5"/>`,
  birlesim: `<path class="cz dolu" d="M8 8H42V92H8ZM58 8H92V92H58Z"/><rect class="cz koyu" x="42" y="8" width="16" height="84"/>${[20, 40, 60, 80].map(y => `<circle class="${y === 60 ? 'kus' : 'cz ak'}" cx="50" cy="${y}" r="4.5"/>`).join('')}${damla(50, 74)}${damla(66, 70)}${damla(66, 84)}`,
  kaide: `<path class="cz dolu" d="M10 14H90V38H10Z"/><path class="cz koyu" d="M10 38H90V44H10ZM10 56H90V62H10ZM46 44H54V56H46Z"/><rect class="cz ak" x="18" y="62" width="22" height="26"/><rect class="cz ak" x="60" y="62" width="22" height="26"/><path class="cz ince" d="M6 88H94"/><path class="kus" d="M68 62L74 70L69 76L77 88"/><path class="kus" d="M12 50H40" stroke-dasharray="4 3"/>`,
  merdiven: `<path class="cz" d="M34 92V20Q34 8 46 8M66 92V20Q66 8 78 8" stroke-width="4"/><path class="cz" d="M34 26H66M34 40H66M34 68H66M34 82H66" stroke-width="3"/><path class="kus" d="M34 54H44M56 54H66" stroke-width="3"/><path class="kus" d="M45 48l10 12M55 48l-10 12"/>`,
  menhol: `<path class="cz dolu" d="M8 70H92V84H8Z"/><rect class="cz koyu" x="24" y="58" width="52" height="12"/><path class="cz dolu" d="M24 56L68 22L73 28L31 60Z"/><circle class="cz ak" cx="26" cy="58" r="4"/><path class="kus" d="M80 26v-5a6 6 0 0 1 12 0v5M77 26h18v14H77Z" stroke-dasharray="3 2"/><path class="kus" d="M44 48Q58 48 64 36" stroke-dasharray="3 2.5"/>`,
  havalandirma: `<path class="cz dolu" d="M8 82H92V92H8Z"/><rect class="cz dolu" x="40" y="46" width="20" height="36"/><path class="cz koyu" d="M20 36Q50 8 80 36V42H20Z"/><path class="cz ince" d="M30 42V52M36 42V52M64 42V52M70 42V52"/><path class="kus" d="M28 44H72V54H28Z" stroke-dasharray="3 2.5"/><path class="kus" d="M34 62q-8 4-14 0M66 62q8 4 14 0"/>`,
  seviye_gostergesi: `<path class="cz dolu" d="M8 6H30V94H8Z"/><rect class="cz koyu" x="30" y="16" width="26" height="8"/><rect class="cz koyu" x="30" y="76" width="26" height="8"/><rect class="cz ak" x="54" y="14" width="14" height="72" rx="3"/><rect x="56" y="58" width="10" height="24" fill="#6fb4e0"/><path class="cz ince" d="M72 26h8M72 38h8M72 50h8M72 62h8M72 74h8"/><path class="kus" d="M50 30H90" stroke-dasharray="4 3"/><path class="kus" d="M61 34V52M57 48l4 5 4-5"/>`,
  dolum_hatti: `<path class="cz dolu" d="M66 92V28Q66 12 50 12H14V24H48Q54 24 54 30V92Z"/><rect class="cz koyu" x="48" y="52" width="24" height="20" rx="2"/><path class="cz" d="M72 62H80"/><rect class="cz koyu" x="80" y="46" width="7" height="30" rx="3"/><path class="cz dolu" d="M8 6H16V60H8Z"/>${damla(44, 80)}${damla(38, 90)}<path class="kus" d="M20 34v16M15 44l5 7 5-7"/>`,
  samandira: `<path class="cz dolu" d="M6 10H18V90H6Z"/><rect class="cz koyu" x="18" y="22" width="24" height="14" rx="2"/><path class="cz" d="M40 30L72 58" stroke-width="3"/><circle class="cz dolu" cx="78" cy="62" r="13"/><path class="cz ince" d="M18 72q8-4 16 0t16 0t16 0t16 0t12 0"/><path class="kus" d="M72 52L80 60L74 66L84 74"/><path class="kus" d="M30 38V60M25 54l5 7 5-7"/>`,
  tasma_hatti: `<path class="cz dolu" d="M88 8H94V92H88Z"/><path class="cz dolu" d="M88 20H46Q32 20 32 34V76H46V38Q46 34 50 34H88Z"/><path class="cz koyu" d="M24 84H54L48 94H30Z"/><path class="kus" d="M34 48q5-4 10 0t0 8t-10 0"/><path class="kus" d="M56 21l10 12M66 21l-10 12"/>`,
  emis_hatti: `<path class="cz dolu" d="M4 8H14V92H4Z"/><rect class="cz dolu" x="14" y="38" width="42" height="18"/><rect class="cz koyu" x="30" y="30" width="7" height="34"/><path class="cz dolu" d="M56 38Q76 38 76 58V90H58V60Q58 56 56 56Z"/><rect class="cz koyu" x="50" y="86" width="34" height="6"/>${damla(33, 76)}${damla(40, 86)}<path class="kus" d="M26 68Q33 73 42 68"/>`,
  emis_vanasi: `<rect class="cz dolu" x="6" y="58" width="88" height="16"/><rect class="cz koyu" x="26" y="50" width="6" height="32"/><rect class="cz koyu" x="68" y="50" width="6" height="32"/><path class="cz koyu" d="M32 56L50 66L32 76ZM68 56L50 66L68 76Z"/><path class="cz" d="M50 66V26"/><rect class="cz dolu" x="28" y="18" width="44" height="8" rx="4"/>
    <rect class="kus" x="76" y="26" width="16" height="13" rx="2" stroke-dasharray="3 2"/><path class="kus" d="M79 26v-4a5 5 0 0 1 10 0v4" stroke-dasharray="3 2"/>`,
  girdap_onleyici: `<path class="cz dolu" d="M92 14H54Q38 14 38 30V50H54V34Q54 30 58 30H92Z"/><path class="cz dolu" d="M38 50H54L62 62H30Z"/><rect class="cz koyu" x="10" y="70" width="72" height="7"/><path class="cz" d="M32 62V70M60 62V70"/><path class="cz ince" d="M4 92H96"/>
    <path class="kus" d="M12 24q10-6 18 0t-3 9q-10 5-12-1t9-5"/><path class="kus" d="M64 66l12 14M76 66l-12 14"/>`,
  bosaltma_vanasi: `<path class="cz dolu" d="M6 8H18V92H6Z"/><rect class="cz dolu" x="18" y="44" width="28" height="12"/><rect class="cz koyu" x="46" y="38" width="24" height="24" rx="2"/><path class="cz" d="M58 38V28"/><rect class="cz koyu" x="54" y="22" width="32" height="7" rx="3"/><path class="cz dolu" d="M70 44H82Q88 44 88 52V62H77V56H70Z"/>${damla(82, 74)}${damla(82, 88)}`,
  levha: `<rect class="cz" x="8" y="22" width="84" height="56" rx="3" style="fill:#c62828"/><path d="M20 38H80M20 50H80M30 62H70" stroke="#fff" stroke-width="5" fill="none"/><path class="kus" d="M14 74L32 26M34 74L52 26M60 74L78 26" stroke-dasharray="3 2.5" style="stroke:#7f0000"/>`,
  topraklama: `<rect class="cz koyu" x="40" y="8" width="20" height="8"/><path class="cz" d="M50 16V52M30 52H70M36 62H64M43 72H57"/><path class="kus" d="M14 24Q28 44 44 36" stroke-dasharray="4 3"/><path class="kus" d="M68 78l12 12M80 78l-12 12"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (galvaniz paneller, beton kaide, kırmızı yangın hattı, mavi dolum hattı) ----
const malzemeler = mat => ({
  panel: mat('#aeb6bd', 0.55, 0.42), flans: mat('#929ba3', 0.6, 0.42), cinko: mat('#d3d8dd', 0.9, 0.3), celik: mat('#4b5359', 0.4, 0.5), beton: mat('#c2beb5', 0, 0.95), kirmizi: mat('#b3231f', 0.3, 0.4), dokum: mat('#8e1b19', 0.3, 0.5),
  mavi: mat('#2f6fae', 0.3, 0.42), galvaniz: mat('#a7aeb5', 0.85, 0.35), pirinc: mat('#c99a35', 1, 0.28), krom: mat('#dfe3e8', 1, 0.15), siyah: mat('#1c1e21', 0.1, 0.6), sari: mat('#f2b200', 0.1, 0.45), turuncu: mat('#ef6c1a', 0.05, 0.4),
  bakir: mat('#c27a3a', 1, 0.3), cam: mat('#dff1fa', 0, 0.05, { transparent: true, opacity: 0.35 }), suBoru: mat('#4aa3dc', 0, 0.2), su: mat('#3f9bd8', 0, 0.08, { transparent: true, opacity: 0.3, depthWrite: false }), suYuzu: mat('#8fd0f5', 0, 0.05, { transparent: true, opacity: 0.55, depthWrite: false })
})

const xs = (r, x0, x1, y, z, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, x1 - x0, n).rotateZ(Math.PI / 2), m, [(x0 + x1) / 2, y, z])
const ys = (r, y0, y1, x, z, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, y1 - y0, n), m, [x, (y0 + y1) / 2, z])
const zs = (r, z0, z1, x, y, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, z1 - z0, n).rotateX(Math.PI / 2), m, [x, y, (z0 + z1) / 2])
const kure = (r, x, y, z, m) => mesh(new THREE.SphereGeometry(r, 18, 12), m, [x, y, z])
const kutu = (w, h, d, x, y, z, m, r = 0.004) => mesh(yb(w, h, d, r), m, [x, y, z])

function modelKur(model, sahneEkle, M) {
  // Kırmızı borular seçilince de fark edilsin: hafif ışıma (hidrant.js / yangin-pompasi.js ile aynı yol)
  const ekle = (ad, ...nesneler) => {
    if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && !m.material.emissive.getHex()) m.material.emissive.set('#010000') })
    sahneEkle(ad, ...nesneler)
  }

  // ---- Kaide: beton hatıllar + çelik I profiller ----
  for (const x of [-1.4, -0.5, 0.5, 1.4]) ekle('kaide', kutu(0.22, 0.18, 2.3, x, 0.09, 0, M.beton, 0.01))
  for (const z of [-0.95, 0, 0.95]) ekle('kaide', kutu(3.1, 0.014, 0.11, 0, 0.187, z, M.celik), kutu(3.1, 0.13, 0.012, 0, 0.258, z, M.celik), kutu(3.1, 0.014, 0.11, 0, 0.329, z, M.celik))

  // ---- Paneller: 1 m'lik sac + dışa preslenmiş kesik piramit ----
  const kabartma = (h, ust = 0.24) => { const g = new THREE.CylinderGeometry(ust * Math.SQRT2, 0.43 * Math.SQRT2, h, 4, 1, true).rotateY(Math.PI / 4).toNonIndexed(); g.computeVertexNormals(); return g }
  const kab = kabartma(0.06), kabTavan = kabartma(0.035)
  // Yerel eksen: y = dışarı. donus ile yüze çevrilir
  const panel = (p, donus, tavan) => {
    const g = new THREE.Group(), h = tavan ? 0.035 : 0.06; g.position.set(...p); g.rotation.set(...donus)
    g.add(mesh(yb(0.99, 0.012, 0.99, 0.003), M.panel, [0, 0.006, 0]), mesh(tavan ? kabTavan : kab, M.panel, [0, 0.012 + h / 2, 0]), mesh(new THREE.PlaneGeometry(0.481, 0.481).rotateX(-Math.PI / 2), M.panel, [0, 0.012 + h, 0]))
    return g
  }
  const H = Math.PI / 2
  for (const y of [Y0 + 0.5, Y0 + 1.5]) {
    for (const x of [-1, 0, 1]) { if (x < 1) ekle('govde', panel([x, y, Z], [H, 0, 0])); ekle('govde', panel([x, y, -Z], [-H, 0, 0])) } // ön yüzde sağ sütun kesit: açık
    for (const z of [-0.5, 0.5]) ekle('govde', panel([X, y, z], [0, 0, -H]), panel([-X, y, z], [0, 0, H]))
  }
  for (const x of [-1, 0, 1]) for (const z of [-0.5, 0.5]) ekle('govde', panel([x, Y1, z], [0, 0, 0], true))
  ekle(null, kutu(3, 0.012, 2, 0, Y0 + 0.006, 0, M.panel))

  // ---- Panel birleşimleri: dışa dönük flanşlar + cıvata sıraları ----
  const F = 0.045, civata = [], flans = (w, h, d, x, y, z) => ekle('birlesim', kutu(w, h, d, x, y, z, M.flans, 0.003))
  const sira = (n, f) => { for (let i = 0; i < n; i++) civata.push(f((i + 0.5) / n)) }
  for (const s of [1, -1]) {
    for (const x of [-X, -0.5, 0.5, X]) { flans(0.022, 2, F, x, Y0 + 1, s * (Z + F / 2)); sira(16, t => [x, Y0 + 2 * t, s * (Z + F), 0]) }
    for (const y of [Y0, Y0 + 1, Y1]) {
      const kesik = s > 0 && y === Y0 + 1, x1 = kesik ? 0.5 : X // kesit açıklığında orta flanş yok
      flans(X + x1, 0.022, F, (x1 - X) / 2, y, s * (Z + F / 2)); sira(kesik ? 16 : 24, t => [-X + (X + x1) * t, y, s * (Z + F), 0])
    }
    for (const z of [-Z, 0, Z]) { flans(F, 2, 0.022, s * (X + F / 2), Y0 + 1, z); sira(16, t => [s * (X + F), Y0 + 2 * t, z, 1]) }
    for (const y of [Y0, Y0 + 1, Y1]) { flans(F, 0.022, 2, s * (X + F / 2), y, 0); sira(16, t => [s * (X + F), y, -Z + 2 * t, 1]) }
  }
  for (const x of [-0.5, 0.5]) flans(0.022, F * 0.7, 2, x, Y1 + F * 0.35, 0)
  flans(3, F * 0.7, 0.022, 0, Y1 + F * 0.35, 0)
  const cv = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.013, 0.013, 0.014, 6).rotateX(H), M.cinko, civata.length), k = new THREE.Object3D()
  civata.forEach(([x, y, z, yan], i) => { k.position.set(x, y, z); k.rotation.set(0, yan ? H : 0, 0); k.updateMatrix(); cv.setMatrixAt(i, k.matrix) })
  ekle('birlesim', cv)
  // İç gergi çubukları
  for (const x of [-0.5, 0.5]) for (const y of [Y0 + 0.5, Y0 + 1, Y0 + 1.5]) ekle(null, zs(0.009, -Z, Z, x, y, M.galvaniz, 8))

  // ---- Su (kesitten görünür) ----
  ekle(null, mesh(new THREE.BoxGeometry(2.96, SU - Y0 - 0.014, 1.96), M.su, [0, (SU + Y0 + 0.014) / 2, 0]), mesh(new THREE.PlaneGeometry(2.96, 1.96).rotateX(-H), M.suYuzu, [0, SU + 0.001, 0]))

  // ---- Emiş hattı: girdap önleyici plakalı ağız, dirsek, depo çıkış flanşı, dış boru ----
  const fl = (x, m = M.kirmizi) => xs(0.115, x - 0.01, x + 0.01, EY, EZ, m, 32)
  ekle('emis_hatti', xs(0.065, EX, 1.66, EY, EZ, M.kirmizi, 24), kure(0.068, EX, EY, EZ, M.kirmizi), ys(0.065, 0.62, EY, EX, EZ, M.kirmizi, 24), xs(0.13, X + 0.012, X + 0.03, EY, EZ, M.kirmizi, 32), xs(0.12, X - 0.03, X - 0.006, EY, EZ, M.kirmizi, 32), fl(1.67), fl(2.03),
    xs(0.065, 2.03, 2.2, EY, EZ, M.kirmizi, 24), kure(0.068, 2.2, EY, EZ, M.kirmizi), ys(0.065, 0.02, EY, 2.2, EZ, M.kirmizi, 24), ys(0.115, 0, 0.02, 2.2, EZ, M.kirmizi, 32))
  ekle('girdap_onleyici', mesh(new THREE.CylinderGeometry(0.066, 0.13, 0.08, 28, 1, true), M.sari, [EX, 0.58, EZ]), kutu(0.46, 0.014, 0.46, EX, 0.485, EZ, M.sari, 0.003),
    ...[0, 1, 2, 3].map(i => mesh(yb(0.012, 0.055, 0.1, 0.003), M.sari, [EX + Math.sin(i * H + H / 2) * 0.13, 0.515, EZ + Math.cos(i * H + H / 2) * 0.13], [0, i * H + H / 2, 0])), ...[-0.18, 0.18].flatMap(x => [-0.18, 0.18].map(z => ys(0.01, Y0 + 0.01, 0.48, EX + x, EZ + z, M.sari, 8))))

  // ---- Emiş vanası: flanşlı sürgülü vana, yükselen mil, el çarkı, açık konumda zincir + asma kilit ----
  const VX = 1.85, vana = [fl(1.69, M.dokum), fl(2.01, M.dokum), xs(0.085, 1.69, 2.01, EY, EZ, M.dokum, 24), ys(0.065, EY, EY + 0.19, VX, EZ, M.dokum), ys(0.088, EY + 0.18, EY + 0.21, VX, EZ, M.dokum, 24)]
  for (const i of [-1, 1]) vana.push(cubuk([VX + i * 0.06, EY + 0.2, EZ], [VX + i * 0.025, EY + 0.4, EZ], 0.011, M.dokum))
  vana.push(ys(0.03, EY + 0.39, EY + 0.42, VX, EZ, M.pirinc, 6), ys(0.012, EY + 0.2, EY + 0.6, VX, EZ, M.krom, 10), mesh(new THREE.TorusGeometry(0.12, 0.011, 8, 36).rotateX(H), M.siyah, [VX, EY + 0.44, EZ]))
  for (let i = 0; i < 4; i++) vana.push(cubuk([VX, EY + 0.44, EZ], [VX + Math.cos(i * H) * 0.12, EY + 0.44, EZ + Math.sin(i * H) * 0.12], 0.008, M.siyah))
  for (let i = 0; i < 7; i++) vana.push(mesh(new THREE.TorusGeometry(0.014, 0.004, 5, 10), M.krom, [VX + 0.02, EY + 0.42 - i * 0.022, EZ + 0.12 - i * 0.012], [0, i % 2 ? H : 0, 0]))
  vana.push(kutu(0.045, 0.045, 0.022, VX + 0.02, EY + 0.25, EZ + 0.05, M.pirinc, 0.006))
  ekle('emis_vanasi', ...vana)
  ekle(null, ys(0.02, 0.012, EY - 0.085, VX, EZ, M.celik), kutu(0.14, 0.012, 0.14, VX, 0.006, EZ, M.celik), kutu(0.09, 0.012, 0.09, VX, EY - 0.085, EZ, M.celik)) // boru desteği

  // ---- Dolum hattı: zeminden çıkan mavi boru + küresel vana; içeride şamandıralı vana ----
  ekle('dolum_hatti', ys(0.05, 0, 0.012, DX, DZ, M.mavi, 24), ys(0.028, 0.012, DY, DX, DZ, M.mavi), kure(0.032, DX, DY, DZ, M.mavi), xs(0.028, X - 0.1, DX, DY, DZ, M.mavi), xs(0.05, X + 0.012, X + 0.03, DY, DZ, M.mavi, 24),
    kure(0.045, DX, 1.2, DZ, M.pirinc), ...[1.15, 1.25].map(y => ys(0.038, y - 0.013, y + 0.013, DX, DZ, M.pirinc, 6)), xs(0.008, DX + 0.04, DX + 0.065, 1.2, DZ, M.krom, 8), kutu(0.012, 0.16, 0.022, DX + 0.066, 1.25, DZ, M.siyah), kutu(0.2, 0.02, 0.03, DX - 0.1, 1.75, DZ, M.celik), ys(0.036, 1.735, 1.765, DX, DZ, M.celik))
  ekle('dolum_hatti', kure(0.032, X - 0.1, DY, DZ, M.mavi), zs(0.028, DZ, SZ, X - 0.1, DY, M.mavi), kure(0.032, X - 0.1, DY, SZ, M.mavi), ys(0.028, 1.98, DY, X - 0.1, SZ, M.mavi))
  ekle('samandira', ys(0.04, 1.93, 1.99, X - 0.1, SZ, M.pirinc, 6), kutu(0.09, 0.07, 0.06, X - 0.12, 1.9, SZ, M.pirinc, 0.01), ys(0.024, 1.82, 1.87, X - 0.1, SZ, M.pirinc), cubuk([X - 0.15, 1.9, SZ], [0.78, SU + 0.04, SZ], 0.01, M.krom),
    kure(0.1, 0.78, SU + 0.02, SZ, M.turuncu), mesh(new THREE.TorusGeometry(0.1, 0.006, 6, 32).rotateX(H), M.turuncu, [0.78, SU + 0.02, SZ]))

  // ---- Taşma hattı (sol yan): üst kottan çıkar, tahliye hunisinin üstüne iner ----
  const TX = -X - 0.18, TZ = 0.3
  ekle('tasma_hatti', xs(0.085, -X - 0.03, -X - 0.012, 2.08, TZ, M.galvaniz, 28), xs(0.05, TX, -X + 0.05, 2.08, TZ, M.galvaniz), kure(0.053, TX, 2.08, TZ, M.galvaniz), ys(0.05, 0.22, 2.08, TX, TZ, M.galvaniz), ys(0.056, 0.2, 0.23, TX, TZ, M.cinko),
    ...[0.9, 1.7].flatMap(y => [kutu(0.18, 0.02, 0.03, TX + 0.09, y, TZ, M.celik), ys(0.056, y - 0.018, y + 0.018, TX, TZ, M.celik)]))
  ekle(null, mesh(new THREE.CylinderGeometry(0.11, 0.05, 0.1, 28, 1, true), Object.assign(M.celik.clone(), { side: THREE.DoubleSide }), [TX, 0.09, TZ]), ys(0.05, 0, 0.045, TX, TZ, M.celik))

  // ---- Boşaltma vanası (ön yüz, tabana yakın) ----
  const BX = -0.3, BY = 0.44
  ekle(null, zs(0.055, Z + 0.012, Z + 0.028, BX, BY, M.galvaniz, 24), zs(0.026, Z, Z + 0.16, BX, BY, M.galvaniz), zs(0.024, Z + 0.25, Z + 0.32, BX, BY, M.galvaniz), kure(0.028, BX, BY, Z + 0.32, M.galvaniz), ys(0.024, BY - 0.12, BY, BX, Z + 0.32, M.galvaniz))
  ekle('bosaltma_vanasi', kure(0.043, BX, BY, Z + 0.205, M.pirinc), ...[0.16, 0.25].map(d => zs(0.036, Z + d - 0.013, Z + d + 0.013, BX, BY, M.pirinc, 6)), ys(0.009, BY + 0.035, BY + 0.07, BX, Z + 0.205, M.krom, 8), kutu(0.024, 0.012, 0.16, BX, BY + 0.072, Z + 0.255, M.sari))

  // ---- Su seviye göstergesi (ön yüz): musluklar, şeffaf boru, ölçek levhası ----
  const G0 = 0.52, G1 = 2.2
  const olcek = tuvalDoku(110, 1500, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f2328'; c.font = '700 34px Segoe UI, Arial'; c.textBaseline = 'middle'
    for (let i = 0; i <= 20; i++) { const y = h - 20 - i * 73; c.fillRect(0, y - 3, i % 5 ? 22 : 40, 6); if (i % 5 === 0) c.fillText(i * 5, 46, y + (i ? i === 20 ? 6 : 0 : -8)) }
  })
  ekle('seviye_gostergesi', ...[G0, G1].flatMap(y => [zs(0.014, Z, GZ, GX, y, M.pirinc), ys(0.022, y - 0.03, y + 0.03, GX, GZ, M.pirinc, 6), kutu(0.055, 0.012, 0.014, GX + 0.035, y, GZ - 0.05, M.sari)]), ys(0.012, G0 + 0.03, SU, GX, GZ, M.suBoru, 14),
    kutu(0.13, G1 - G0 - 0.1, 0.005, GX - 0.09, (G0 + G1) / 2, GZ - 0.012, M.krom, 0.001), mesh(new THREE.PlaneGeometry(0.126, G1 - G0 - 0.106), new THREE.MeshStandardMaterial({ map: olcek, roughness: 0.5 }), [GX - 0.09, (G0 + G1) / 2, GZ - 0.009]),
    ...[0.72, 2.0].map(y => kutu(0.02, 0.02, 0.12, GX - 0.09, y, GZ - 0.072, M.celik)))
  ekle(null, ys(0.018, G0 + 0.03, G1 - 0.03, GX, GZ, M.cam, 16))

  // ---- Merdiven (ön yüz, sol sütun): yan kollar tavanın üstünde tutamak yapıp depoya bağlanır ----
  const LX = -1, LZ = Z + 0.2, mer = []
  for (const x of [LX - 0.2, LX + 0.2]) {
    mer.push(ys(0.02, 0, 3.0, x, LZ, M.sari, 14), mesh(new THREE.TorusGeometry(0.12, 0.02, 8, 16, Math.PI).rotateY(H), M.sari, [x, 3.0, LZ - 0.12]), ys(0.02, Y1 + 0.02, 3.0, x, LZ - 0.24, M.sari, 14), kutu(0.09, 0.012, 0.09, x, 0.006, LZ, M.celik))
    for (const y of [0.95, 1.95]) mer.push(zs(0.012, Z + 0.01, LZ, x, y, M.sari, 10), kutu(0.06, 0.06, 0.01, x, y, Z + 0.016, M.sari))
  }
  for (let i = 0; i < 9; i++) mer.push(xs(0.013, LX - 0.2, LX + 0.2, 0.27 + i * 0.26, LZ, M.sari, 10))
  ekle('merdiven', ...mer)

  // ---- Menhol (tavan, merdivenin arkasında): boğaz, kapak, menteşe, tutamak, asma kilit ----
  const mz = 0.33
  ekle('menhol', kutu(0.62, 0.09, 0.62, LX, Y1 + 0.075, mz, M.flans, 0.01), kutu(0.68, 0.035, 0.68, LX, Y1 + 0.135, mz, M.celik, 0.012), ...[-0.2, 0.2].map(x => xs(0.014, LX + x - 0.05, LX + x + 0.05, Y1 + 0.13, mz - 0.35, M.cinko, 10)),
    kutu(0.16, 0.014, 0.014, LX, Y1 + 0.19, mz + 0.2, M.sari), ...[-0.07, 0.07].map(x => ys(0.007, Y1 + 0.15, Y1 + 0.19, LX + x, mz + 0.2, M.sari, 8)), kutu(0.045, 0.045, 0.022, LX, Y1 + 0.09, mz + 0.36, M.pirinc, 0.006))

  // ---- Havalandırma: süzgeçli mantar başlık ----
  const hx = 0.3, hz = -0.3
  ekle('havalandirma', ys(0.1, Y1 + 0.05, Y1 + 0.066, hx, hz, M.galvaniz, 28), ys(0.06, Y1 + 0.05, Y1 + 0.2, hx, hz, M.galvaniz, 24), ys(0.085, Y1 + 0.2, Y1 + 0.26, hx, hz, M.siyah, 28), mesh(new THREE.CylinderGeometry(0.03, 0.15, 0.08, 32), M.galvaniz, [hx, Y1 + 0.3, hz]),
    ...Array.from({ length: 12 }, (_, i) => ys(0.005, Y1 + 0.2, Y1 + 0.26, hx + Math.cos(i * Math.PI / 6) * 0.09, hz + Math.sin(i * Math.PI / 6) * 0.09, M.cinko, 6)))

  // ---- Levha ve periyodik kontrol etiketi ----
  const yazi = tuvalDoku(520, 340, (c, w, h) => {
    c.fillStyle = '#c62828'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'
    c.font = '800 66px Segoe UI, Arial'; c.fillText('YANGIN SUYU', w / 2, 86); c.fillText('DEPOSU', w / 2, 164); c.font = '700 42px Segoe UI, Arial'; c.fillText('Hacim 12 m³', w / 2, 232); c.font = '700 32px Segoe UI, Arial'; c.fillText('Başka amaçla kullanılmaz', w / 2, 286)
  })
  ekle('levha', kutu(0.5, 0.33, 0.01, -0.06, 1.85, Z + 0.082, M.kirmizi, 0.003), mesh(new THREE.PlaneGeometry(0.492, 0.322), new THREE.MeshStandardMaterial({ map: yazi, roughness: 0.5 }), [-0.06, 1.85, Z + 0.0875]))
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.1, 32), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [0, 0.88, Z + 0.0765]))

  // ---- Topraklama: çelik kaideden zemindeki bakır baraya sarı-yeşil iletken ----
  const sy = tuvalDoku(64, 8, c => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#2e9d3a' : '#f2d000'; c.fillRect(i * 16, 0, 16, 8) } })
  sy.wrapS = THREE.RepeatWrapping; sy.repeat.set(8, 1)
  ekle('topraklama', zs(0.018, 0.955, 0.975, 1.1, 0.258, M.cinko, 6), new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(1.1, 0.258, 0.97), V(1.1, 0.24, 1.08), V(1.14, 0.12, 1.22), V(1.17, 0.07, 1.32), V(1.2, 0.082, 1.4)]), 24, 0.011, 7), new THREE.MeshStandardMaterial({ map: sy, roughness: 0.5 })),
    kutu(0.26, 0.022, 0.045, 1.2, 0.06, Z + 0.4, M.bakir), ...[-0.1, 0.1].map(x => ys(0.014, 0, 0.05, 1.2 + x, Z + 0.4, M.siyah, 10)), ys(0.013, 0.071, 0.095, 1.2, Z + 0.4, M.cinko, 6))
}

export default {
  ADLAR: MODEL_PARCALARI['su-deposu'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 3.6, platform: { r: [2.6, 2.65], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
