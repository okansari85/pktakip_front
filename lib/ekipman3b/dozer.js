// Paletli dozer (20 t, U bıçak, tek dişli riper) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\dozer-bulgu-3b.html.
// Model: makine x boyunca, bıçak +x'te (önde), riper -x'te; paletler z = ±PZ (sağ +z); y yukarı; ölçüler metre (sahne ölçeği küçültülmüş, 1 birim ≈ 2,2 m).
// Taslaktaki gibi: toprak zemin, kesekler ve palet izleri modelin parçası (kadraja girer); yuvarlak platform gizli (platform.olcek 0).
// Taslaktan farkı: palet, alt şasi, itme kolu ve hortum anahtarı iki yandakileri de kapsar (taslakta yalnız sağdakiler); işaret noktaları bütün parçalarda
// (altısı taslaktan; sağ paletin noktası önden bakınca bıçağın arkasında kalır: yönü aşağı eğik, önden ve arkadan arkada sayılır); dikey kadraj payı sahne.js'teki gibi %15.
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde).
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, pkEtiketi, yb, yonArkasi } from './yardimci'

const rad = THREE.MathUtils.degToRad
// Palet: merkez z, genişlik, pabuç kalınlığı; avare teker (önde) ve zincir dişlisi (arkada): [x, y, r]
const PZ = 0.36, PW = 0.2, T = 0.022, ON = [0.66, 0.168, 0.145], ARKA = [-0.62, 0.203, 0.18]
// Bıçak: ön alt kenarın x'i, U bıçak kanat açısı, orta bölüm yarı genişliği, kanat genişliği
const BLX = 1.08, KA = rad(25), BZ = 0.46, KW = 0.24
// Bıçak kaldırma silindiri: kaput yanındaki mafsal ve bıçak arkasındaki mafsal (z işaretsiz)
const LB = [0.52, 0.72, 0.31], LR = [BLX - 0.17, 0.46, 0.31], LM = LB.map((a, i) => a + (LR[i] - a) * 0.6)
// Döner ikaz lambası tabanı
const LY = 1.1925

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  bicak_silindiri: [LM[0], LM[1] + 0.01, 0.345], palet: [0.6, 0.03, PZ + PW / 2 + 0.005], kesici_kenar: [BLX + 0.02, 0.035, 0.3], rops: [-0.67, 0.95, 0.36],
  emniyet_kemeri: [-0.43, 0.67, 0.05], geri_vites_ikazi: [-0.826, 0.49, 0],
  alt_sasi: [0.2, 0.215, 0.42], bicak: [BLX - 0.1135, 0.315, -0.15], itme_kolu: [0.45, 0.1475, 0.532], riper: [-1.14, 0.32, 0.15], riper_silindiri: [-0.934, 0.504, 0.12],
  kaput: [0.05, 0.68, 0.25], kabin: [-0.45, 0.9, 0.29], basamak_tutamak: [-0.45, 0.53, 0.478], ayna: [-0.0566, 1.02, 0.45], far: [0.7185, 0.785, 0.19],
  ikaz_lambasi: [-0.55, LY + 0.062, 0.22], yangin_sondurucu: [0.02, 0.5, 0.424], hortum: [0.6, 0.6, 0.288], yakit_deposu: [-0.8, 0.62, 0.12], pk_etiketi: [0.3, 0.48, 0.2515]
}
// Noktanın baktığı yön (yüzey normali): kamera bu yüzün gerisindeyse nokta arkada. Dozer geniş: eksene göre değil, noktanın yüzüne göre (taslaktaki kural).
// Yönü olmayan nokta (kabin içi, tepe) her açıdan görünür. Sağ paletin noktası önden ve arkadan soluk: önden bıçak, arkadan palet ve riper onu örter.
// Yönler ışın taramasıyla ayarlandı (kamera yörüngesinden noktaya: gerçekten görünüyor mu): aşağı eğik yön (y < 0) görünür açı aralığını daraltır,
// çünkü kamera hep yukarıdan bakar (ör. iki parça arasında yalnız yandan görünen nokta).
const YON = {
  bicak_silindiri: [0.3, 0.6, 0.5], palet: [0, -0.6, 1], kesici_kenar: [1, 0.3, 0], rops: [0, 0.3, 1], geri_vites_ikazi: [-1, 0, 0],
  alt_sasi: [0, 0, 1], bicak: [1, -0.3, 0], itme_kolu: [0, 0, 1], riper: [-1, 0, 0], riper_silindiri: [-1, 1, 0], kaput: [0, 0, 1], kabin: [0, 0, 1],
  basamak_tutamak: [0, 1, 1], ayna: [-0.7, -1, 0.7], far: [1, 0, 0], yangin_sondurucu: [0.3, 0.3, 1], hortum: [-0.3, -0.6, 0.5], yakit_deposu: [-1, 0, 0], pk_etiketi: [0, 0, 1]
}
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı; dolgular style ile). Hepsi taslaktan. ----
const silCiz = kus => `<rect class="cz koyu" x="14" y="42" width="48" height="18" rx="3"/><rect class="cz" x="62" y="46" width="28" height="10" style="fill:#dfe3e8"/>
    <circle class="cz dolu" cx="12" cy="51" r="7"/><circle class="cz dolu" cx="90" cy="51" r="6"/><path class="cz ince" d="M58 42v18"/>${kus}`
const CIZIM = {
  palet: `<rect class="cz" x="6" y="34" width="88" height="40" rx="20" style="fill:#3a3f45"/><rect class="cz dolu" x="16" y="42" width="68" height="24" rx="12"/>
    <circle class="cz koyu" cx="27" cy="54" r="9"/><circle class="cz koyu" cx="73" cy="54" r="9"/><circle class="cz dolu" cx="44" cy="62" r="4"/><circle class="cz dolu" cx="56" cy="62" r="4"/>
    <path class="cz" d="M20 74v6M30 74v6M40 74v6M50 74v6"/><path class="kus" d="M60 75v2M70 75v2M80 75v2"/><circle class="kus" cx="65" cy="70" r="2.4"/><circle class="kus" cx="75" cy="70" r="2.4"/><path class="cz" d="M2 84H98"/>`,
  alt_sasi: `<rect class="cz" x="12" y="30" width="76" height="20" rx="3" style="fill:#4b5157"/><circle class="cz dolu" cx="14" cy="44" r="12"/><circle class="cz koyu" cx="14" cy="44" r="4"/>
    <circle class="cz dolu" cx="32" cy="60" r="7"/><circle class="cz dolu" cx="48" cy="60" r="7"/><circle class="cz dolu" cx="64" cy="60" r="7"/><circle class="cz dolu" cx="80" cy="60" r="7"/>
    <rect class="cz dolu" x="45" y="18" width="8" height="12"/><circle class="cz dolu" cx="49" cy="16" r="6"/><path class="cz" d="M2 70H98"/><path class="kus" d="M60 30L64 38L58 42L63 50"/>`,
  bicak: `<path class="cz" d="M6 26L22 34V76L6 70Z" style="fill:#f0a500"/><path class="cz" d="M94 26L78 34V76L94 70Z" style="fill:#f0a500"/><rect class="cz" x="22" y="34" width="56" height="42" style="fill:#ffc107"/>
    <path class="cz ince" d="M22 46H78M22 62H78"/><rect class="cz koyu" x="22" y="76" width="56" height="6"/><path class="kus" d="M40 38L46 48L42 52L48 62"/><path class="kus" d="M58 54Q65 60 72 54"/>`,
  kesici_kenar: `<rect class="cz" x="6" y="16" width="88" height="46" style="fill:#ffc107"/><path class="cz ince" d="M6 34H94M6 48H94"/><rect class="cz koyu" x="6" y="62" width="52" height="10"/>
    <path class="cz kesik" d="M58 72H94V62"/><path class="kus" d="M58 62H94V65L87 69L81 65L74 70L66 66L58 70Z" style="fill:#fde0e0"/><path class="cz" d="M2 84H98"/>`,
  itme_kolu: `<path class="cz" d="M10 62L80 44L84 54L14 72Z" style="fill:#ffc107"/><circle class="cz dolu" cx="12" cy="67" r="7"/><circle class="cz koyu" cx="12" cy="67" r="2.5"/>
    <rect class="cz" x="80" y="22" width="12" height="50" rx="2" style="fill:#ffc107"/><circle class="cz dolu" cx="86" cy="50" r="4"/><path class="kus" d="M46 52L50 58L46 61L50 66"/>`,
  bicak_silindiri: silCiz(`${damla(60, 70)}${damla(66, 82)}`),
  riper: `<rect class="cz" x="10" y="12" width="44" height="16" rx="2" style="fill:#ffc107"/><path class="cz" d="M24 28H40V64L60 80L52 88L24 68Z" style="fill:#4b5157"/>
    <circle class="cz dolu" cx="32" cy="20" r="3"/><path class="cz kesik" d="M56 84L72 94L58 96"/><path class="kus" d="M54 84L62 90L55 92"/>`,
  riper_silindiri: `<g transform="rotate(28 50 50)">${silCiz('<path class="kus" d="M66 45l4 11M76 45l4 11"/>')}</g>`,
  kaput: `<path class="cz" d="M8 36H80L92 46V80H8Z" style="fill:#ffc107"/><rect class="cz koyu" x="84" y="50" width="8" height="28"/>
    <path class="cz ince" d="M22 48v20M30 48v20M38 48v20M46 48v20"/><rect class="cz" x="58" y="14" width="7" height="22" style="fill:#2b2f34"/><path class="kus" d="M64 46L69 54L63 58L68 66"/>`,
  kabin: `<rect class="cz" x="16" y="12" width="68" height="78" rx="4" style="fill:#ffc107"/><rect class="cz" x="22" y="18" width="56" height="48" style="fill:#3c4f5c"/>
    <path class="cz ince" d="M50 18V66"/><rect class="cz koyu" x="56" y="72" width="16" height="6"/><path class="kus" d="M28 24L38 34L34 40L46 46L54 42"/>`,
  rops: `<rect class="cz" x="10" y="10" width="80" height="10" rx="2" style="fill:#ffc107"/><rect class="cz" x="14" y="20" width="10" height="72" style="fill:#ffc107"/>
    <rect class="cz" x="76" y="20" width="10" height="72" style="fill:#ffc107"/><rect class="cz" x="28" y="34" width="44" height="40" style="fill:#3c4f5c"/><path class="cz" d="M4 92H96"/>
    <path class="kus" d="M72 54L78 51L81 57L90 54"/>`,
  basamak_tutamak: `<path class="cz" d="M30 10V80" style="stroke-width:5"/><path class="cz ince" d="M30 18H44M30 72H44"/><path class="cz" d="M48 60H92"/><path class="cz ince" d="M54 60V78M86 60V78"/>
    <rect class="cz dolu" x="50" y="78" width="40" height="6"/><path class="kus" d="M31 34Q20 44 31 54" style="stroke-width:3.2"/>`,
  ayna: `<path class="cz" d="M8 80L40 58" style="stroke-width:4"/><rect class="cz koyu" x="40" y="20" width="44" height="60" rx="8"/><rect class="cz" x="46" y="26" width="32" height="48" rx="5" style="fill:#dfe9f0"/>
    <path class="kus" d="M50 30L62 46L56 52L74 70M62 46L74 38"/>`,
  far: `<rect class="cz koyu" x="20" y="26" width="52" height="48" rx="6"/><circle class="cz" cx="46" cy="50" r="17" style="fill:#fff6d5"/><path class="cz ince" d="M30 74V86H62V74"/>
    <path class="kus" d="M76 22l14 14M90 22l-14 14"/>`,
  ikaz_lambasi: `<rect class="cz koyu" x="30" y="70" width="40" height="12" rx="2"/><path class="cz" d="M34 70V44Q34 28 50 28Q66 28 66 44V70Z" style="fill:#ffb74d"/><path class="cz ince" d="M34 52H66"/>
    <path class="kus" d="M76 14l12 12M88 14l-12 12"/><path class="kus" d="M22 40L12 36M20 54H10" style="stroke-dasharray:2.5 2"/>`,
  geri_vites_ikazi: `<rect class="cz koyu" x="14" y="30" width="40" height="40" rx="4"/><path class="cz ince" d="M22 40H46M22 48H46M22 56H46M22 62H46"/>
    <path class="kus" d="M62 38Q70 50 62 62M72 30Q84 50 72 70" style="stroke-dasharray:3 2.5"/><path class="kus" d="M80 16l12 12M92 16l-12 12"/>`,
  emniyet_kemeri: `<path class="cz dolu" d="M24 12H44V60H82V76H24Z"/><path class="cz" d="M32 56L60 66" style="stroke:#ff9800;stroke-width:6"/>
    <rect class="cz koyu" x="58" y="60" width="14" height="10" rx="2"/><path class="kus" d="M74 50l8 8M82 50l-8 8"/><path class="cz" d="M20 88H90"/>`,
  yangin_sondurucu: `<rect class="cz dolu" x="34" y="30" width="30" height="60" rx="10"/><path class="cz" d="M42 30V20H58V30M58 22H74L78 28"/><circle class="cz" cx="49" cy="46" r="9" style="fill:#fff"/>
    <path class="cz ince" d="M42 42A9 9 0 0 1 56 42"/><path class="kus" d="M49 46L42 42"/>`,
  hortum: `<path class="cz" d="M10 78Q30 22 58 40T90 24" style="stroke-width:7"/><rect class="cz dolu" x="4" y="74" width="14" height="12" rx="2"/><rect class="cz dolu" x="84" y="18" width="14" height="12" rx="2"/>
    <ellipse class="kus" cx="44" cy="36" rx="7" ry="6"/>${damla(46, 54)}${damla(50, 66)}`,
  yakit_deposu: `<rect class="cz" x="12" y="24" width="76" height="58" rx="6" style="fill:#ffc107"/><rect class="cz koyu" x="60" y="14" width="16" height="10" rx="2"/>
    <rect class="cz" x="20" y="38" width="6" height="30" style="fill:#dfe9f0"/><path class="kus" d="M38 82L42 74L46 82"/>${damla(42, 92)}`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (sarı gövde ve bıçak, koyu çelik alt takım, siyah palet, koyu kabin camı, toprak zemin) ----
const malzemeler = mat => ({
  sari: mat('#f2b705', 0.2, 0.45), celik: mat('#4b5157', 0.45, 0.5), palet: mat('#2a2c2f', 0.5, 0.6), krom: mat('#dfe3e8', 1, 0.15), siyah: mat('#1c1e21', 0.1, 0.6),
  gri: mat('#8a9097', 0.3, 0.5), koltuk: mat('#3a3f45', 0.05, 0.8), turuncu: mat('#ff9800', 0.1, 0.3), kirmizi: mat('#c62828', 0.2, 0.4),
  lamba: mat('#fffbe6', 0, 0.2, { emissive: '#fff3c4', emissiveIntensity: 0.35 }), toprak: mat('#9a7a55', 0, 0.97), toprakKoyu: mat('#7d6243', 0, 0.97),
  cam: mat('#2b3a44', 0.3, 0.08, { transparent: true, opacity: 0.6 })
})

const kt = (w, h, d) => new THREE.BoxGeometry(w, h, d)
// Ekseni z olan silindir
const silZ = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateX(Math.PI / 2)
// Kanat grubu: menteşe (BLX, 0, ±BZ), yerel z kanat boyunca 0 → ±KW
function kanat(sz, ...n) { const g = new THREE.Group(); g.position.set(BLX, 0, sz * BZ); g.rotation.y = sz * KA; g.add(...n); return g }
// Palet yolu: çemberlerin dış zarfı boyunca eşit aralıklı noktalar { x, y, a (yön açısı) }
function paletYolu(cs, ara) {
  const p = []
  for (const [x, y, r] of cs) for (let i = 0; i < 96; i++) { const t = i / 96 * Math.PI * 2; p.push([x + r * Math.cos(t), y + r * Math.sin(t)]) }
  p.sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const alt = [], ust = []
  for (const q of p) { while (alt.length > 1 && cr(alt.at(-2), alt.at(-1), q) <= 0) alt.pop(); alt.push(q) }
  for (const q of p.reverse()) { while (ust.length > 1 && cr(ust.at(-2), ust.at(-1), q) <= 0) ust.pop(); ust.push(q) }
  const h = alt.slice(0, -1).concat(ust.slice(0, -1)) // saat yönü tersine kapalı zarf
  const seg = h.map((a, i) => { const b = h[(i + 1) % h.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]) })
  const L = seg.reduce((s, v) => s + v, 0), n = Math.round(L / ara), out = []
  for (let k = 0, i = 0, acc = 0; k < n; k++) {
    const d = k * L / n
    while (acc + seg[i] < d) acc += seg[i++]
    const a = h[i], b = h[(i + 1) % h.length], t = (d - acc) / seg[i]
    out.push({ x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, a: Math.atan2(b[1] - a[1], b[0] - a[0]) })
  }
  return out
}
// Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (vurgu.isik; söndürücü zaten kırmızı, ikaz lambası ve kemer turuncu: fark edilsin).
// sahne.js yalnız ışığı (emissive) olan malzemeyi ışıttığı için anahtarlı parçaların ışıksız malzemelerine gözle görülmeyen bir ışık (#000001) verilir.
const isikli = ekle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && m.material.emissive && !m.material.emissive.getHex()) m.material.emissive.setHex(1) })
  ekle(ad, ...nesneler)
}

function modelKur(model, ekleAsil, M) {
  const ekle = isikli(ekleAsil)
  // Gövde + krom milden hidrolik silindir (a: gövde ucu, b: mil ucu)
  const silindir = (a, b, r, oran = 0.6) => { const m = a.map((v, i) => v + (b[i] - v) * oran); return [cubuk(a, m, r, M.celik), cubuk(m, b, r * 0.55, M.krom)] }
  const hortum = (...p) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q))), 20, 0.008, 6), M.siyah)
  // Far: gövde + ışık camı (yon: +1 öne, -1 arkaya bakar)
  const far = (x, y, z, yon) => [mesh(yb(0.035, 0.045, 0.06, 0.006), M.siyah, [x, y, z]), mesh(new THREE.CircleGeometry(0.019, 16), M.lamba, [x + yon * 0.0185, y, z], [0, yon * Math.PI / 2, 0])]

  // ---- Toprak zemin: hafif kesekler ve arkada palet izleri (modelin parçası: kadraj hesabına girer) ----
  ekle(null, mesh(yb(2.68, 0.04, 1.75, 0.012), M.toprak, [0.02, -0.02, 0]))
  for (const z of [-PZ, PZ]) ekle(null, mesh(kt(0.18, 0.002, PW), M.toprakKoyu, [-1.22, 0.001, z]), mesh(kt(0.32, 0.002, PW), M.toprakKoyu, [1.18, 0.001, z]))
  for (const [x, z, s] of [[-0.95, 0.62, 1], [1.2, -0.62, 1.3], [0.25, 0.76, 0.8], [-1.15, -0.55, 1.1], [0.85, 0.72, 1.2], [-0.4, -0.74, 0.9], [1.25, 0.4, 0.7], [-0.2, 0.7, 1]])
    ekle(null, mesh(new THREE.DodecahedronGeometry(0.028 * s), M.toprakKoyu, [x, 0.008, z]))

  // ---- Palet: avare teker ile zincir dişlisini saran pabuç halkası (her pabuçta tırnak); iki yan tek geometri ----
  const pabuclar = [], mx = new THREE.Matrix4(), qt = new THREE.Quaternion(), zEks = new THREE.Vector3(0, 0, 1), bir = new THREE.Vector3(1, 1, 1)
  for (const s of paletYolu([[ON[0], ON[1], ON[2] + T / 2], [ARKA[0], ARKA[1], ARKA[2] + T / 2]], 0.052)) {
    mx.compose(new THREE.Vector3(s.x, s.y, 0), qt.setFromAxisAngle(zEks, s.a), bir)
    pabuclar.push(kt(0.046, T, PW).applyMatrix4(mx), kt(0.01, 0.012, PW).translate(0, -T / 2 - 0.006, 0).applyMatrix4(mx)) // tırnak dışa (zarfın sağı)
  }
  const paletGeo = mergeGeometries(pabuclar)

  // ---- Alt şasi: palet şasisi, avare teker + gergi (yay silindiri), alt makaralar, üst taşıyıcı makara, zincir dişlisi + nihai tahrik ----
  for (const sz of [-1, 1]) {
    const z = sz * PZ
    ekle('palet', mesh(paletGeo, M.palet, [0, 0, z]))
    const alt = [mesh(yb(1.0, 0.13, 0.12, 0.01), M.celik, [0.04, 0.165, z]), mesh(silZ(0.14, 0.14, 0.11, 24), M.celik, [ON[0], ON[1], z]), mesh(silZ(0.05, 0.05, 0.13, 14), M.gri, [ON[0], ON[1], z]),
      cubuk([0.53, ON[1], z], [ON[0], ON[1], z], 0.022, M.krom), mesh(yb(0.05, 0.07, 0.13, 0.006), M.celik, [0.63, ON[1], z]),
      mesh(silZ(0.17, 0.17, 0.12, 13), M.celik, [ARKA[0], ARKA[1], z]), mesh(silZ(0.07, 0.07, 0.14, 16), M.gri, [ARKA[0], ARKA[1], z]),
      mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 8), M.celik, [0, 0.27, z]), mesh(silZ(0.03, 0.03, 0.1, 14), M.gri, [0, 0.318, z])]
    for (const x of [-0.38, -0.22, -0.06, 0.1, 0.26, 0.42]) alt.push(mesh(silZ(0.04, 0.04, 0.15, 14), M.gri, [x, 0.063, z]))
    ekle('alt_sasi', ...alt)
    ekle(null, mesh(silZ(0.11, 0.11, 0.08, 20), M.celik, [ARKA[0], ARKA[1], sz * (PZ - 0.13)]))
  }
  // Ana şasi (paletler arası), denge kirişi
  ekle(null, mesh(yb(1.56, 0.2, 0.5, 0.015), M.celik, [-0.03, 0.27, 0]), cubuk([0.3, 0.15, -PZ], [0.3, 0.15, PZ], 0.025, M.celik, true))

  // ---- Çamurluklar (paletlerin arka yarısı üstünde) ve kabin tabanı ----
  for (const sz of [-1, 1]) ekle(null, mesh(yb(0.82, 0.025, 0.24, 0.006), M.sari, [-0.3, 0.425, sz * 0.37]))
  ekle(null, mesh(yb(0.56, 0.03, 0.5, 0.006), M.celik, [-0.38, 0.425, 0]))

  // ---- Motor kaputu: sarı gövde, yanlarda panjur, önde radyatör ızgarası, üstte egzoz ve ön temizleyici ----
  const kap = [mesh(yb(0.84, 0.38, 0.5, 0.02), M.sari, [0.305, 0.57, 0]), mesh(kt(0.012, 0.3, 0.4), M.siyah, [0.731, 0.57, 0]),
    mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.2, 14), M.siyah, [0.4, 0.86, -0.12]), mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 14), M.siyah, [0.4, 0.966, -0.12]),
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 14), M.siyah, [0.2, 0.79, 0.13])]
  for (let y = 0.45; y < 0.7; y += 0.04) kap.push(mesh(kt(0.016, 0.012, 0.42), M.sari, [0.737, y, 0]))
  for (let x = 0.15; x < 0.56; x += 0.05) for (const sz of [-1, 1]) kap.push(mesh(kt(0.012, 0.12, 0.002), M.siyah, [x, 0.6, sz * 0.2512]))
  ekle('kaput', ...kap)
  for (const sz of [-1, 1]) ekle(null, mesh(yb(0.09, 0.09, 0.08, 0.008), M.sari, [LB[0], LB[1], sz * 0.29])) // kaldırma silindiri mafsal kulağı

  // ---- Bıçak (U tipi): içbükey ön yüzlü orta bölüm + öne açılı iki kanat, arkada takviye kaburgaları ----
  const al = Math.atan2(0.285, 0.3), prof = new THREE.Shape()
  for (let k = 0; k <= 12; k++) { const t = Math.PI + al - 2 * al * k / 12; prof[k ? 'lineTo' : 'moveTo'](0.3 + 0.4135 * Math.cos(t), 0.315 + 0.4135 * Math.sin(t)) }
  for (const [x, y] of [[-0.03, 0.62], [-0.17, 0.56], [-0.17, 0.08], [-0.06, 0.02]]) prof.lineTo(x, y)
  const bicakGeo = d => new THREE.ExtrudeGeometry(prof, { depth: d, bevelEnabled: false, curveSegments: 1 })
  const bic = [mesh(bicakGeo(2 * BZ).translate(0, 0, -BZ), M.sari, [BLX, 0, 0])]
  for (const sz of [-1, 1]) bic.push(kanat(sz, mesh(bicakGeo(KW).translate(0, 0, sz < 0 ? -KW : 0), M.sari)))
  for (const z of [-0.36, -0.12, 0.12, 0.36]) bic.push(mesh(yb(0.04, 0.46, 0.03, 0.006), M.sari, [BLX - 0.19, 0.32, z]))
  for (const sz of [-1, 1]) bic.push(mesh(yb(0.07, 0.07, 0.06, 0.006), M.sari, [BLX - 0.2, 0.13, sz * 0.5]), mesh(yb(0.06, 0.06, 0.06, 0.006), M.sari, [BLX - 0.2, LR[1], sz * LR[2]]))
  ekle('bicak', ...bic)
  // Kesici kenar (orta bölüm + kanatlar) ve köşe uçları
  const kes = [mesh(kt(0.03, 0.06, 2 * BZ), M.celik, [BLX + 0.004, 0.035, 0])]
  for (const sz of [-1, 1]) kes.push(kanat(sz, mesh(kt(0.03, 0.06, KW), M.celik, [0.004, 0.035, sz * KW / 2]), mesh(yb(0.04, 0.08, 0.06, 0.006), M.siyah, [0.006, 0.045, sz * (KW - 0.03)])))
  ekle('kesici_kenar', ...kes)

  // ---- Bıçak itme kolları (palet şasisinden bıçağa), sağda destek çubuğu, solda eğim silindiri ----
  for (const sz of [-1, 1]) {
    const z = sz * 0.5
    ekle('itme_kolu', cubuk([BLX - 0.2, 0.13, z], [0.02, 0.165, z], 0.032, M.sari, true), mesh(silZ(0.04, 0.04, 0.05, 16), M.celik, [0.02, 0.165, sz * 0.48]))
  }
  ekle(null, cubuk([0.62, 0.17, 0.5], [BLX - 0.19, 0.52, 0.5], 0.016, M.sari, true), ...silindir([0.62, 0.17, -0.5], [BLX - 0.19, 0.52, -0.5], 0.026))

  // ---- Bıçak kaldırma silindirleri (iki yanda) + hidrolik hortumları ----
  for (const sz of [-1, 1]) ekle('bicak_silindiri', ...silindir([LB[0], LB[1], sz * LB[2]], [LR[0], LR[1], sz * LR[2]], 0.034), mesh(silZ(0.02, 0.02, 0.09, 12), M.krom, [LR[0], LR[1], sz * LR[2]]))
  for (const sz of [-1, 1]) ekle('hortum', hortum([0.62, 0.42, sz * 0.255], [0.6, 0.6, sz * 0.28], [0.54, 0.7, sz * 0.335]), hortum([0.66, 0.42, sz * 0.255], [0.68, 0.58, sz * 0.3], [0.7, 0.625, sz * 0.34]))

  // ---- Kabin: sarı alt panel, koyu cam gövde, sarı tavan, köşe dikmeleri, sağ kapı çizgisi + kolu ----
  const kab = [mesh(yb(0.52, 0.14, 0.6, 0.015), M.sari, [-0.38, 0.51, 0]), mesh(yb(0.5, 0.52, 0.58, 0.02), M.cam, [-0.38, 0.84, 0]), mesh(yb(0.54, 0.04, 0.62, 0.012), M.sari, [-0.38, 1.12, 0]),
    mesh(kt(0.012, 0.5, 0.004), M.siyah, [-0.22, 0.84, 0.2905]), mesh(yb(0.03, 0.01, 0.012, 0.003), M.krom, [-0.26, 0.76, 0.296])]
  for (const x of [-0.625, -0.135]) for (const sz of [-1, 1]) kab.push(mesh(kt(0.025, 0.52, 0.025), M.siyah, [x, 0.84, sz * 0.285]))
  ekle('kabin', ...kab)
  // Koltuk ve kumanda kolu (camdan görünür)
  ekle(null, mesh(yb(0.14, 0.05, 0.16, 0.012), M.koltuk, [-0.44, 0.625, 0]), mesh(yb(0.04, 0.2, 0.16, 0.012), M.koltuk, [-0.52, 0.73, 0]), mesh(yb(0.08, 0.06, 0.06, 0.008), M.koltuk, [-0.44, 0.575, 0]),
    cubuk([-0.33, 0.6, 0.1], [-0.33, 0.68, 0.1], 0.006, M.siyah), mesh(new THREE.SphereGeometry(0.012, 10, 8), M.siyah, [-0.33, 0.685, 0.1]))
  // Emniyet kemeri: kucak kemeri + kilit
  ekle('emniyet_kemeri', cubuk([-0.43, 0.662, -0.085], [-0.43, 0.662, 0.085], 0.006, M.turuncu, true), mesh(yb(0.02, 0.016, 0.03, 0.004), M.siyah, [-0.43, 0.664, 0.02]))

  // ---- ROPS / FOPS kafesi: kabini saran dört dikme ve üst koruma tavanı ----
  const rp = [mesh(yb(0.66, 0.035, 0.74, 0.008), M.sari, [-0.38, 1.175, 0])]
  for (const x of [-0.09, -0.67]) for (const sz of [-1, 1]) rp.push(mesh(kt(0.045, 0.74, 0.045), M.sari, [x, 0.8, sz * 0.335]))
  ekle('rops', ...rp)

  // ---- Aynalar (ön dikmelerde), farlar (kaput önü, kafes önü / arkası, yakıt deposu arkası), döner ikaz lambası ----
  for (const sz of [-1, 1]) ekle('ayna', cubuk([-0.09, 1.02, sz * 0.355], [-0.05, 1.02, sz * 0.43], 0.006, M.siyah), mesh(yb(0.012, 0.075, 0.05, 0.004), M.siyah, [-0.05, 1.02, sz * 0.45]),
    mesh(new THREE.PlaneGeometry(0.04, 0.065), M.krom, [-0.0565, 1.02, sz * 0.45], [0, -Math.PI / 2, 0]))
  const farlar = []
  for (const sz of [-1, 1]) farlar.push(...far(0.7, 0.785, sz * 0.19, 1), ...far(-0.06, 1.21, sz * 0.24, 1), ...far(-0.7, 1.21, sz * 0.24, -1), ...far(-0.818, 0.7, sz * 0.2, -1))
  ekle('far', ...farlar)
  ekle('ikaz_lambasi', mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.014, 20), M.siyah, [-0.55, LY + 0.007, 0.22]), mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 20), M.turuncu, [-0.55, LY + 0.029, 0.22]),
    mesh(new THREE.SphereGeometry(0.018, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.turuncu, [-0.55, LY + 0.044, 0.22]))

  // ---- Basamak (sağ çamurluk altında) ve tutamaklar (kabin yanında, çamurluk kenarında) ----
  ekle('basamak_tutamak', mesh(kt(0.12, 0.012, 0.07), M.celik, [-0.5, 0.25, 0.53]), cubuk([-0.55, 0.425, 0.49], [-0.55, 0.25, 0.53], 0.006, M.celik), cubuk([-0.45, 0.425, 0.49], [-0.45, 0.25, 0.53], 0.006, M.celik),
    cubuk([-0.56, 0.55, 0.335], [-0.56, 0.98, 0.335], 0.008, M.sari), cubuk([-0.56, 0.57, 0.3], [-0.56, 0.57, 0.335], 0.006, M.sari), cubuk([-0.56, 0.95, 0.3], [-0.56, 0.95, 0.335], 0.006, M.sari),
    cubuk([-0.7, 0.53, 0.47], [-0.2, 0.53, 0.47], 0.008, M.sari), cubuk([-0.68, 0.4375, 0.47], [-0.68, 0.53, 0.47], 0.006, M.sari), cubuk([-0.22, 0.4375, 0.47], [-0.22, 0.53, 0.47], 0.006, M.sari))

  // ---- Yangın söndürücü: kabin önünde sağ çamurlukta askı üzerinde ----
  ekle('yangin_sondurucu', mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.11, 16), M.kirmizi, [0.02, 0.505, 0.4]), mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.025, 10), M.siyah, [0.02, 0.572, 0.4]),
    mesh(kt(0.06, 0.012, 0.012), M.siyah, [0.03, 0.59, 0.4]), mesh(kt(0.006, 0.09, 0.06), M.celik, [-0.008, 0.49, 0.4]))

  // ---- Yakıt deposu (kabin arkasında) + dolum kapağı, seviye camı; geri vites ikazı deponun arka yüzünde ----
  ekle('yakit_deposu', mesh(yb(0.13, 0.33, 0.56, 0.02), M.sari, [-0.735, 0.595, 0]), mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 16), M.siyah, [-0.735, 0.77, 0.18]),
    mesh(kt(0.002, 0.14, 0.02), M.cam, [-0.801, 0.6, -0.12]))
  ekle('geri_vites_ikazi', mesh(yb(0.025, 0.04, 0.06, 0.004), M.siyah, [-0.812, 0.49, 0]), mesh(kt(0.002, 0.026, 0.046), M.gri, [-0.8255, 0.49, 0]))

  // ---- Riper: arka bağlantı plakaları, paralelkenar kolları, kiriş, tek diş + tırnak; iki riper silindiri ----
  const rip = [mesh(yb(0.08, 0.24, 0.48, 0.01), M.sari, [-1.1, 0.32, 0]), mesh(yb(0.055, 0.42, 0.04, 0.006), M.celik, [-1.13, 0.31, 0]),
    cubuk([-1.13, 0.12, 0], [-1.08, 0.035, 0], 0.022, M.celik, true), cubuk([-1.085, 0.04, 0], [-1.05, 0.012, 0], 0.015, M.siyah, true),
    mesh(silZ(0.01, 0.01, 0.05, 10), M.siyah, [-1.13, 0.47, 0])]
  for (const sz of [-1, 1]) rip.push(mesh(yb(0.1, 0.38, 0.035, 0.006), M.sari, [-0.84, 0.33, sz * 0.2]),
    cubuk([-0.86, 0.44, sz * 0.2], [-1.08, 0.4, sz * 0.2], 0.022, M.sari, true), cubuk([-0.86, 0.2, sz * 0.2], [-1.08, 0.24, sz * 0.2], 0.022, M.sari, true))
  ekle('riper', ...rip)
  for (const sz of [-1, 1]) ekle('riper_silindiri', ...silindir([-0.86, 0.5, sz * 0.12], [-1.08, 0.43, sz * 0.12], 0.026))

  // ---- Periyodik kontrol etiketi: kaputun sağ yan yüzünde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.032, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [0.3, 0.48, 0.2515]))
}

export default {
  ADLAR: MODEL_PARCALARI.dozer, NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.4, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
