// Duman egzoz fanı (kanal tipi aksiyel; TS EN 12101-3) 3B bulgu görünümü (sahne: sahne.js).
// Model: x = fan ekseni (emiş ızgarası solda, atış kanalı sağda), y yukarı, z öne; ölçüler metre. Gövdenin ön-üst dilimi açık: kanat ve motor görünür.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const EY = 0.88, R = 0.4 // fan ekseni yüksekliği, gövde yarıçapı
const G0 = -0.65, G1 = 0.28 // fan gövdesi
const K0 = 0.44, K1 = 1.1 // atış kanalı
const rad = THREE.MathUtils.degToRad
// Gövde çevresinde nokta: aci = önden (+z) yukarı derece, r = eksenden uzaklık
const C = (x, aci, r = R) => [x, EY + r * Math.sin(rad(aci)), r * Math.cos(rad(aci))]

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  govde: C(0.18, 82, R + 0.005), kanat: C(-0.36, 45, 0.3), motor: C(0, 45, 0.14), baglanti_kutusu: C(-0.1, -22, R + 0.09), esnek_baglanti: C(0.36, 35, R + 0.03),
  titresim_takozu: [-0.55, 0.09, 0.36], salter: [0.6, 0.5, 0.575], kablo: [0.36, 0.33, 0.52], koruyucu_izgara: [-0.86, EY + 0.2, 0.12], yon_oku: C(-0.44, -20, R + 0.01),
  kanal: C(0.6, 60, R + 0.005), geri_akis_klapesi: [K1 + 0.02, EY + 0.15, 0.15], kontrol_kapagi: C(0.86, 12, R + 0.03), sasi: [-0.2, 0.22, 0.37], topraklama: [-0.8, 0.06, 0.4],
  sicaklik_etiketi: C(0.16, -20, R + 0.01), pk_etiketi: C(0.6, -12, R + 0.01)
}
// Tek yöne bakan parçalar (kamera yüzün gerisindeyse nokta soluk); ötekiler her açıdan görünür
const YON = { salter: [0, 0, 1], yon_oku: [0, 0, 1], sicaklik_etiketi: [0, 0, 1], pk_etiketi: [0, 0, 1], kontrol_kapagi: [0, 0, 1], baglanti_kutusu: [0, 0, 1], motor: [0, 1, 1], kanat: [-1, 0.7, 1], koruyucu_izgara: [-1, 0, 0.5], geri_akis_klapesi: [1, 0, 0.3] }
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı) ----
const kanatlar = Array.from({ length: 6 }, (_, i) => `<path class="cz dolu" d="M46 38Q36 24 44 14Q54 14 56 24L54 38Z" transform="rotate(${i * 60} 50 50)"/>`).join('')
const CIZIM = {
  govde: `<path class="cz dolu" d="M18 24H82V76H18Z"/><rect class="cz koyu" x="12" y="16" width="8" height="68" rx="2"/><rect class="cz koyu" x="80" y="16" width="8" height="68" rx="2"/>
    <path class="kus" d="M34 24l7 12-6 9 8 11"/><circle class="kus dolu" cx="58" cy="62" r="3"/><circle class="kus dolu" cx="66" cy="66" r="2"/><circle class="kus dolu" cx="62" cy="56" r="1.8"/>`,
  kanat: `<circle class="cz" cx="50" cy="50" r="40"/>${kanatlar}<circle class="cz koyu" cx="50" cy="50" r="12"/><path class="kus" d="M62 14L56 22L64 26L58 32"/><path class="kus" d="M82 34A36 36 0 0 1 86 54" stroke-dasharray="3 2.5"/>`,
  motor: `<rect class="cz dolu" x="22" y="30" width="54" height="40" rx="5"/><path class="cz ince" d="M28 38H70M28 46H70M28 54H70M28 62H70"/><rect class="cz koyu" x="76" y="34" width="8" height="32" rx="2"/><path class="cz" d="M22 50H8" stroke-width="5"/>
    <path class="kus" d="M36 24q4-5 0-10M48 24q4-5 0-10M60 24q4-5 0-10"/><path class="kus" d="M8 40V34M8 66V60"/>`,
  baglanti_kutusu: `<rect class="cz dolu" x="18" y="22" width="64" height="50" rx="4"/><path class="cz koyu" d="M28 42H72V52H28Z"/>${[36, 50, 64].map(x => `<circle class="cz ak" cx="${x}" cy="47" r="3.4"/><path class="cz" d="M${x} 52V72"/>`).join('')}
    <path class="cz koyu" d="M42 72H58V82H42Z"/><path class="kus" d="M50 40L44 30M54 38L58 28"/><path class="kus" d="M18 22L30 12H92L82 22" stroke-dasharray="4 3"/>`,
  esnek_baglanti: `<rect class="cz dolu" x="4" y="22" width="22" height="56"/><rect class="cz dolu" x="74" y="22" width="22" height="56"/><path class="cz koyu" d="M26 20l8 5 8-5 8 5 8-5 8 5 8-5V80l-8-5-8 5-8-5-8 5-8-5-8 5Z"/>
    <path class="kus" d="M42 34L50 42L44 50L56 60L50 68"/><path class="kus" d="M58 36l6 6"/>`,
  titresim_takozu: `<rect class="cz koyu" x="18" y="14" width="64" height="12" rx="2"/><rect class="cz koyu" x="24" y="76" width="52" height="10" rx="2"/><path class="cz" d="M34 26L66 34L34 43L66 52L34 61L66 70L50 76" stroke-width="4"/>
    <path class="kus" d="M80 36L88 50L80 64" /><path class="kus" d="M42 46l12 8M54 44l-12 12"/>`,
  salter: `<rect class="cz dolu" x="24" y="14" width="52" height="68" rx="5"/><circle class="cz" cx="50" cy="44" r="20" fill="#f2b200"/><rect x="45" y="28" width="10" height="32" rx="4" fill="#b71c1c" stroke="#2b2f34" stroke-width="1.6"/><text class="olcu" x="50" y="76">0 / I</text>
    <path class="kus" d="M80 60v-6a6 6 0 0 1 12 0v6M78 60h16v13H78Z" stroke-dasharray="3 2"/>`,
  kablo: `<path class="cz" d="M6 34Q34 34 42 50T94 66" stroke-width="11"/><path d="M6 34Q34 34 42 50T94 66" fill="none" stroke="#e8792b" stroke-width="7"/><path class="kus" d="M38 34L50 62M46 32L56 58"/><path class="kus" d="M52 38l8-6M56 46l10-3"/>`,
  koruyucu_izgara: `<circle class="cz dolu" cx="50" cy="50" r="40"/>${[30, 20, 10].map(r => `<circle class="cz" cx="50" cy="50" r="${r}"/>`).join('')}<path class="cz" d="M50 10V90M10 50H90"/><path class="kus" d="M62 24L78 36L72 54L58 46Z" stroke-dasharray="3 2.5"/><path class="kus" d="M58 60q8 6 16 2"/>`,
  yon_oku: `<rect class="cz ak" x="10" y="26" width="80" height="48" rx="4"/><path d="M22 44H58V34L80 50L58 66V56H22Z" fill="#1565c0"/><path class="kus" d="M16 30L84 70M84 30L16 70" stroke-dasharray="4 3"/>`,
  kanal: `<path class="cz dolu" d="M6 26H94V74H6Z"/><path class="cz ince" d="M20 26L30 74M44 26L54 74M68 26L78 74"/><rect class="cz koyu" x="46" y="18" width="8" height="64" rx="2"/><path class="kus" d="M56 28q8-6 4-14M60 34q10-4 12-14M56 72q6 6 2 14"/>`,
  geri_akis_klapesi: `<circle class="cz dolu" cx="50" cy="50" r="40"/><path class="cz koyu" d="M46 16A34 34 0 0 0 46 84Z"/><path class="cz koyu" d="M54 16Q70 30 70 50T54 84Z"/><path class="cz" d="M50 8V92" stroke-width="4"/><path class="kus" d="M78 28A34 34 0 0 1 78 72M74 34L78 27L85 31"/><path class="kus" d="M58 44l8 12M66 44l-8 12"/>`,
  kontrol_kapagi: `<path class="cz dolu" d="M6 16H94V84H6Z"/><rect class="cz koyu" x="24" y="28" width="52" height="44" rx="4"/>${[[31, 35], [69, 35], [31, 65]].map(([x, y]) => `<circle class="cz ak" cx="${x}" cy="${y}" r="4"/>`).join('')}<circle class="kus" cx="69" cy="65" r="5" stroke-dasharray="3 2"/><path class="kus" d="M80 60q8 4 12 0M80 70q8 5 14 0"/>`,
  sasi: `<path class="cz dolu" d="M10 40H90V56H10Z"/><path class="cz koyu" d="M20 40L28 18H36V40ZM80 40L72 18H64V40Z"/><path class="cz" d="M20 56V84M80 56V84M12 84H28M72 84H88"/><path class="kus" d="M46 38L52 46L47 50L54 58"/><circle class="kus" cx="28" cy="48" r="4.5" stroke-dasharray="3 2"/>`,
  topraklama: `<rect class="cz koyu" x="40" y="8" width="20" height="8"/><path class="cz" d="M50 16V52M30 52H70M36 62H64M43 72H57"/><path class="kus" d="M14 24Q28 44 44 36" stroke-dasharray="4 3"/><path class="kus" d="M68 78l12 12M80 78l-12 12"/>`,
  sicaklik_etiketi: `<rect class="cz ak" x="12" y="20" width="76" height="60" rx="4"/><rect x="12" y="20" width="76" height="15" fill="#b71c1c"/><text class="olcu" x="50" y="50" style="font-size:13px">F400</text><path class="cz ince" d="M22 60H78M22 69H60"/><path class="kus" d="M20 40L80 76M30 74L74 38" stroke-dasharray="4 3"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (galvaniz gövde ve kanal, koyu gri motor, turuncu yangına dayanıklı kablo) ----
const malzemeler = mat => ({
  galvaniz: mat('#b4bbc2', 0.7, 0.38, { side: THREE.DoubleSide }), kanal: mat('#c9ced3', 0.65, 0.4, { side: THREE.DoubleSide }), flans: mat('#7d858d', 0.6, 0.42), motor: mat('#4a5560', 0.35, 0.45),
  kanat: mat('#d9dde1', 0.8, 0.3), gobek: mat('#6d757d', 0.6, 0.4), esnek: mat('#3a3f45', 0, 0.9, { side: THREE.DoubleSide }), sasi: mat('#39404a', 0.45, 0.5), yay: mat('#c62828', 0.4, 0.4, { emissive: '#010000' }), // iz ışık: seçilince vurgu ışığı alır
  cinko: mat('#b9bfc6', 0.9, 0.3), kutu: mat('#d8dbdf', 0.15, 0.5), siyah: mat('#1c1e21', 0.1, 0.6), sari: mat('#f2b200', 0.1, 0.45), kirmizi: mat('#c62828', 0.1, 0.4, { emissive: '#010000' }),
  kablo: mat('#e8792b', 0, 0.55), bakir: mat('#c27a3a', 1, 0.3)
})

const xs = (r, x0, x1, y, z, m, n = 24) => mesh(new THREE.CylinderGeometry(r, r, x1 - x0, n).rotateZ(Math.PI / 2), m, [(x0 + x1) / 2, y, z])
const ys = (r, y0, y1, x, z, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, y1 - y0, n), m, [x, (y0 + y1) / 2, z])
const zs = (r, z0, z1, x, y, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, z1 - z0, n).rotateX(Math.PI / 2), m, [x, y, (z0 + z1) / 2])
const kutu = (w, h, d, m, p, don) => mesh(yb(w, h, d, Math.min(0.012, Math.min(w, h, d) * 0.3)), m, p, don)
// İçi boş boru (eksen x); a0'dan başlayan aci derecelik dilim (0 = ön, 90 = üst)
const tup = (r0, r1, x0, x1, m, a0 = 0, aci = 360) => mesh(new THREE.CylinderGeometry(r0, r1, x1 - x0, 64, 1, true, rad(a0), rad(aci)).rotateZ(Math.PI / 2), m, [(x0 + x1) / 2, EY, 0])
// Halka flanş (eksen x)
const halka = (r0, r1, x, e, m) => mesh(new THREE.ExtrudeGeometry(Object.assign(new THREE.Shape().absarc(0, 0, r1, 0, Math.PI * 2), { holes: [new THREE.Path().absarc(0, 0, r0, 0, Math.PI * 2, true)] }), { depth: e, bevelEnabled: false, curveSegments: 40 }).rotateY(Math.PI / 2), m, [x - e / 2, EY, 0])
// Gövdeye teğet parça: g içindeki +z dışa bakar
function teget(x, aci, r, ...nesneler) { const g = new THREE.Group(); g.position.set(...C(x, aci, r)); g.rotation.x = -rad(aci); g.add(...nesneler); return g }
const levha = (w, h, doku) => [mesh(yb(w + 0.012, h + 0.012, 0.004, 0.001), new THREE.MeshStandardMaterial({ color: '#f4f5f6', roughness: 0.6 })), mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.55 }), [0, 0, 0.003])]
const egri = (n, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n.map(p => V(...p))), 40, r, 10), m)

function modelKur(model, ekle, M) {
  // ---- Gövde: ön-üst dilimi (8°-74°) açık silindir, uç flanşları ve cıvataları, kesit kenarları ----
  const civata = x => Array.from({ length: 16 }, (_, i) => xs(0.009, x - 0.016, x + 0.016, ...C(0, i * 22.5 + 11, R + 0.028).slice(1), M.cinko, 6))
  ekle('govde', tup(R, R, G0, G1, M.galvaniz, 74, 294), ...[G0 + 0.01, G1 - 0.01].flatMap(x => [halka(R - 0.004, R + 0.05, x, 0.014, M.flans), ...civata(x)]),
    ...[8, 74].map(a => cubuk(C(G0, a), C(G1, a), 0.008, M.flans)))

  // ---- Çark: göbek ve sekiz burulmuş kanat; motor eksende, gövdeye dört kolla bağlı ----
  const KX = -0.36
  ekle('kanat', xs(0.12, KX - 0.06, KX + 0.06, EY, 0, M.gobek, 32), mesh(new THREE.SphereGeometry(0.12, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.5, 1).rotateZ(Math.PI / 2), M.gobek, [KX - 0.06, EY, 0]))
  for (let i = 0; i < 8; i++) {
    const g = new THREE.Group(), s = new THREE.Shape()
    s.moveTo(-0.045, 0); s.quadraticCurveTo(-0.075, 0.14, -0.085, 0.265); s.quadraticCurveTo(0, 0.28, 0.085, 0.265); s.quadraticCurveTo(0.06, 0.12, 0.045, 0); s.closePath()
    g.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1 }), M.kanat, [0, 0.11, 0], [0, rad(48), 0]))
    g.position.set(KX, EY, 0); g.rotation.x = i / 8 * Math.PI * 2
    ekle('kanat', g)
  }
  const m = [xs(0.12, -0.27, 0.14, EY, 0, M.motor, 32), xs(0.128, -0.27, -0.24, EY, 0, M.motor, 32), xs(0.128, 0.12, 0.17, EY, 0, M.gobek, 32)]
  for (let i = 0; i < 20; i++) m.push(kutu(0.34, 0.03, 0.009, M.motor, C(-0.06, i * 18, 0.127), [Math.PI / 2 - rad(i * 18), 0, 0]))
  ekle('motor', ...m)
  ekle(null, xs(0.025, -0.31, -0.26, EY, 0, M.cinko, 14), ...[-0.2, 0.08].flatMap(x => [100, 180, 270, 350].map(a => cubuk(C(x, a, 0.12), C(x, a, R), 0.014, M.flans))))

  // ---- Emiş ağzı: çan ağız ve tel koruyucu ızgara ----
  const cx = -0.82
  ekle(null, tup(R, 0.47, cx, G0, M.galvaniz), mesh(new THREE.TorusGeometry(0.47, 0.012, 10, 64).rotateY(Math.PI / 2), M.flans, [cx, EY, 0]))
  const tel = r => cx - 0.05 * (1 - (r / 0.47) ** 2)
  const izgara = [0.06, 0.13, 0.2, 0.27, 0.34, 0.41].map(r => mesh(new THREE.TorusGeometry(r, 0.0045, 6, 56).rotateY(Math.PI / 2), M.cinko, [tel(r), EY, 0]))
  for (let i = 0; i < 8; i++) { const a = i * 45, n = [0.06, 0.2, 0.34, 0.47].map(r => C(tel(r), a, r)); for (let j = 0; j < 3; j++) izgara.push(cubuk(n[j], n[j + 1], 0.0055, M.cinko)) }
  ekle('koruyucu_izgara', ...izgara)

  // ---- Esnek bağlantı: gövde ile kanal arasında körüklü yanmaz kumaş, iki kelepçe ----
  const f0 = G1, f1 = K0, n = 5, w = (f1 - f0) / (2 * n)
  ekle('esnek_baglanti', ...Array.from({ length: 2 * n }, (_, i) => i % 2 ? tup(R + 0.004, R + 0.028, f0 + i * w, f0 + (i + 1) * w, M.esnek) : tup(R + 0.028, R + 0.004, f0 + i * w, f0 + (i + 1) * w, M.esnek)))

  // ---- Atış kanalı: kenet dikişli yuvarlak kanal; ucunda çift kanatlı geri akış klapesi (yarı açık) ----
  ekle('kanal', tup(R, R, K0, K1, M.kanal), halka(R - 0.004, R + 0.05, K0 + 0.01, 0.014, M.flans), halka(R - 0.004, R + 0.04, K1 - 0.01, 0.014, M.flans),
    ...[0.52, 0.74, 0.97].map(x => mesh(new THREE.TorusGeometry(R + 0.001, 0.006, 6, 64).rotateY(Math.PI / 2), M.kanal, [x, EY, 0])))
  const kx = K1 - 0.03
  ekle('geri_akis_klapesi', ys(0.012, EY - R, EY + R, kx, 0, M.cinko, 12), ...[1, -1].map(y => { // yarım daire kanatlar düşey milden akış yönüne (+x) açılır
    const k = mesh(new THREE.ExtrudeGeometry(new THREE.Shape().absarc(0, 0, R - 0.02, -Math.PI / 2, Math.PI / 2), { depth: 0.006, bevelEnabled: false, curveSegments: 32 }), M.kanat, [kx, EY, 0], [0, -y * rad(48), 0])
    return k
  }))

  // ---- Kontrol kapağı: kanalın önünde kavisli kapak, dört kelebek kilit ----
  ekle('kontrol_kapagi', tup(R + 0.012, R + 0.012, 0.76, 0.96, M.flans, -12, 48), ...[[0.785, -7], [0.935, -7], [0.785, 31], [0.935, 31]].map(([x, a]) => teget(x, a, R + 0.02, zs(0.014, -0.012, 0.014, 0, 0, M.siyah, 14), kutu(0.045, 0.012, 0.01, M.siyah, [0, 0, 0.016]))))

  // ---- Şasi: iki boy profil, enine kirişler, gövde beşikleri; kanal kendi ayağında ----
  const besik = (x, z, y0, m) => { // üstü gövde kavisinde oyuk sac
    const s = new THREE.Shape(); s.moveTo(-z, y0); s.lineTo(z, y0); s.lineTo(z, EY - Math.sqrt(R * R - z * z)); s.absarc(0, EY, R + 0.001, -Math.acos(z / R), -Math.PI + Math.acos(z / R), true); s.closePath()
    return mesh(new THREE.ExtrudeGeometry(s, { depth: 0.014, bevelEnabled: false, curveSegments: 24 }).rotateY(Math.PI / 2), m, [x - 0.007, 0, 0])
  }
  ekle('sasi', ...[-0.32, 0.32].map(z => kutu(0.98, 0.08, 0.06, M.sasi, [-0.185, 0.21, z])), ...[-0.55, 0.18].flatMap(x => [kutu(0.06, 0.06, 0.6, M.sasi, [x, 0.21, 0]), besik(x, 0.3, 0.24, M.sasi)]))
  ekle(null, besik(0.7, 0.26, 0.05, M.sasi), kutu(0.14, 0.012, 0.6, M.sasi, [0.7, 0.045, 0]), ...[-0.25, 0.25].map(z => ys(0.02, 0, 0.045, 0.7, z, M.cinko, 12)))

  // ---- Titreşim takozları: dört köşede yaylı ----
  for (const x of [-0.55, 0.18]) for (const z of [-0.32, 0.32]) {
    const yay = Array.from({ length: 73 }, (_, i) => V(x + 0.032 * Math.cos(i / 12 * Math.PI * 2), 0.025 + i / 72 * 0.125, z + 0.032 * Math.sin(i / 12 * Math.PI * 2)))
    ekle('titresim_takozu', kutu(0.13, 0.018, 0.1, M.siyah, [x, 0.009, z]), kutu(0.1, 0.018, 0.08, M.siyah, [x, 0.161, z]), new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(yay), 140, 0.0075, 8), M.yay),
      ys(0.009, 0.015, 0.16, x, z, M.cinko, 10))
  }

  // ---- Bağlantı kutusu (gövde dışında), tamir-bakım şalteri ve yangına dayanıklı kablo ----
  ekle('baglanti_kutusu', teget(-0.1, -22, R, kutu(0.17, 0.13, 0.08, M.kutu, [0, 0, 0.042]), kutu(0.18, 0.14, 0.014, M.kutu, [0, 0, 0.084]), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => zs(0.006, 0.09, 0.095, a * 0.075, b * 0.055, M.siyah, 8))))
  const SX = 0.6, SY = 0.5, SZ = 0.5
  ekle(null, kutu(0.05, 0.62, 0.03, M.sasi, [SX, 0.31, SZ - 0.055]), kutu(0.16, 0.012, 0.14, M.sasi, [SX, 0.006, SZ - 0.04]))
  const salterDoku = tuvalDoku(160, 208, (c, w, h) => {
    c.fillStyle = '#dfe2e5'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.textBaseline = 'middle'
    c.font = '800 19px Segoe UI, Arial'; c.fillText('TAMİR-BAKIM', w / 2, 24); c.fillText('ŞALTERİ', w / 2, 46); c.font = '800 20px Segoe UI, Arial'; c.fillText('I', w / 2, 72); c.fillText('0', 142, 128)
  })
  ekle('salter', kutu(0.15, 0.195, 0.08, M.kutu, [SX, SY, SZ]), mesh(new THREE.PlaneGeometry(0.138, 0.18), new THREE.MeshStandardMaterial({ map: salterDoku, roughness: 0.55 }), [SX, SY, SZ + 0.041]),
    zs(0.036, SZ + 0.04, SZ + 0.05, SX, SY - 0.02, M.sari, 28), kutu(0.02, 0.066, 0.026, M.kirmizi, [SX, SY - 0.02, SZ + 0.062]))
  const kb = C(-0.1, -36, R + 0.05)
  ekle('kablo', egri([kb, [-0.08, 0.5, 0.42], [0.08, 0.34, 0.47], [0.36, 0.31, 0.51], [0.55, 0.33, 0.505], [SX, 0.41, SZ]], 0.013, M.kablo), egri([[SX + 0.04, 0.41, SZ], [SX + 0.05, 0.2, SZ + 0.005], [SX + 0.12, 0.03, SZ + 0.03], [1.0, 0.014, 0.56]], 0.013, M.kablo),
    ys(0.018, 0.385, 0.408, SX, SZ, M.siyah, 10), ys(0.018, 0.385, 0.408, SX + 0.04, SZ, M.siyah, 10))

  // ---- Levhalar: hava yönü oku, sıcaklık sınıfı etiketi, periyodik kontrol etiketi ----
  const ok = tuvalDoku(320, 176, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1565c0'; c.beginPath(); for (const [x, y] of [[30, 72], [190, 72], [190, 38], [292, 92], [190, 146], [190, 112], [30, 112]]) c.lineTo(x, y); c.closePath(); c.fill()
    c.font = '800 28px Segoe UI, Arial'; c.fillText('HAVA YÖNÜ', 24, 34)
  })
  ekle('yon_oku', teget(-0.44, -20, R + 0.006, ...levha(0.22, 0.12, ok)))
  const sinif = tuvalDoku(320, 220, (c, w, h) => {
    c.fillStyle = '#f4f5f6'; c.fillRect(0, 0, w, h); c.fillStyle = '#b71c1c'; c.fillRect(0, 0, w, 54); c.textAlign = 'center'; c.textBaseline = 'middle'
    c.fillStyle = '#ffffff'; c.font = '800 27px Segoe UI, Arial'; c.fillText('DUMAN EGZOZ FANI', w / 2, 29); c.fillStyle = '#1f2328'; c.font = '900 56px Segoe UI, Arial'; c.fillText('F400', w / 2, 98)
    c.font = '700 25px Segoe UI, Arial'; c.fillText('400 °C / 120 dakika', w / 2, 152); c.font = '600 21px Segoe UI, Arial'; c.fillText('TS EN 12101-3', w / 2, 190)
  })
  ekle('sicaklik_etiketi', teget(0.13, -20, R + 0.006, ...levha(0.19, 0.13, sinif)))
  ekle('pk_etiketi', teget(0.62, -12, R + 0.008, mesh(new THREE.CircleGeometry(0.055, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }))))

  // ---- Topraklama: şasi ucundan sarı-yeşil iletken, zeminde bakır bara ----
  const sy = tuvalDoku(64, 8, c => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#2e9d3a' : '#f2d000'; c.fillRect(i * 16, 0, 16, 8) } })
  sy.wrapS = THREE.RepeatWrapping; sy.repeat.set(10, 1)
  ekle('topraklama', xs(0.013, -0.69, -0.672, 0.21, 0.32, M.cinko, 6), egri([[-0.685, 0.21, 0.32], [-0.74, 0.18, 0.34], [-0.79, 0.09, 0.38], [-0.8, 0.075, 0.42]], 0.009, new THREE.MeshStandardMaterial({ map: sy, roughness: 0.5 })),
    kutu(0.035, 0.022, 0.18, M.bakir, [-0.8, 0.06, 0.42]), ...[0.35, 0.49].map(z => ys(0.011, 0, 0.05, -0.8, z, M.siyah, 8)), ys(0.01, 0.07, 0.086, -0.8, 0.42, M.cinko, 6))
}

export default {
  ADLAR: MODEL_PARCALARI['duman-egzoz-fani'], NOKTA, CIZIM, malzemeler, modelKur, arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam),
  golgeKutusu: 2, platform: { r: [1.2, 1.23], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' }
}
