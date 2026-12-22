// Akülü transpalet 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\transpalet-bulgu-3b.html.
// Model: +x ön (çatallar), +z sağ taraf, y yukarı; ölçüler metre. Taslaktan farkı: iki çatal, iki yanın yük tekerleri ve iki denge tekeri de işaretli parça.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, YUK_DIYAGRAMI, cubuk, mesh, pkDoku, pkEtiketi, profil, s1, tuvalDoku, yb, yukDiyagramiDoku, yuvarlakKesit } from './yardimci'

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  karin_butonu: [-1.18, 1.33, 0], acil_stop: [-0.56, 0.89, 0.22], yuk_tekeri: [1.02, 0.05, 0.23], hidrolik: [-0.095, 0.4, 0.03], yuk_diyagrami: [-0.32, 0.55, 0.365],
  pk_etiketi: [-0.56, 0.58, 0.365], govde: [-0.45, 0.55, -0.365], aku: [-0.38, 0.86, 0], kontak: [-0.56, 0.875, -0.22], tahrik_tekeri: [-0.42, 0.09, 0.04],
  denge_tekeri: [-0.22, 0.05, 0.293], catal: [0.45, 0.101, 0.19], kumanda_kolu: [-0.766, 1.091, 0], korna: [-1.035, 1.286, 0]
}
// Kaput üstündekiler ve kumanda kolu tepeden her açıdan görünür: arkada sayılmaz
const HER_ACIDAN = new Set(['aku', 'acil_stop', 'kontak', 'korna', 'kumanda_kolu'])

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Karın butonu, acil stop, yük tekeri, hidrolik ve etiketler taslaktan. ----
const CIZIM = {
  karin_butonu: `<path class="cz" d="M22 84 V42 Q22 18 46 18 H54 Q78 18 78 42 V84" stroke-width="5"/><rect class="cz koyu" x="39" y="46" width="22" height="40" rx="4"/>
    <circle class="cz dolu" cx="50" cy="33" r="10"/><path class="kus" d="M43 26 L57 40 M57 26 L43 40"/>`,
  acil_stop: `<rect class="cz koyu" x="24" y="70" width="52" height="10" rx="2"/><rect class="cz dolu" x="42" y="58" width="16" height="12"/>
    <path class="cz koyu" d="M24 58 Q24 30 50 30 Q76 30 76 58 Z"/><path class="kus" d="M52 30 L46 39 L54 45 L47 53 L51 58"/>`,
  yuk_tekeri: `<rect class="cz dolu" x="8" y="22" width="84" height="14" rx="2"/><path class="cz ince" d="M34 36 V62 M66 36 V62"/><rect class="cz ince" x="28" y="50" width="44" height="8" rx="2"/>
    <circle class="cz koyu" cx="34" cy="62" r="15"/><circle class="cz koyu" cx="66" cy="62" r="15"/><circle class="cz" cx="34" cy="62" r="4" fill="#fff"/><circle class="cz" cx="66" cy="62" r="4" fill="#fff"/>
    <path class="cz ince" d="M10 79 H90"/><path class="kus" d="M26.5 75 H41.5"/><path class="kus" d="M57 71 L61 76 L65 72 L69 77 L74 72"/>`,
  hidrolik: `<rect class="cz kesik" x="28" y="30" width="36" height="8"/><rect class="cz koyu" x="28" y="10" width="36" height="8" rx="1"/><rect class="cz" x="42" y="18" width="8" height="24" fill="#fff"/>
    <rect class="cz dolu" x="35" y="42" width="22" height="44" rx="2"/><rect class="cz koyu" x="30" y="84" width="32" height="8" rx="1"/>
    <path class="kus" d="M76 18 V54"/><path class="kus dolu" d="M70 50 L82 50 L76 61Z"/>`,
  yuk_diyagrami: YUK_DIYAGRAMI,
  pk_etiketi: pkEtiketi(),
  // Taslakta çizimi olmayanlar (aynı üslupta)
  govde: `<path class="cz dolu" d="M20 70 V32 L28 24 H74 L80 30 V70 Z"/><rect class="cz koyu" x="16" y="70" width="68" height="12" rx="3"/>
    <path class="kus" d="M44 30 L50 40 L45 45 L53 56"/><path class="kus" d="M62 46 Q68 52 62 58"/>`,
  aku: `<rect class="cz dolu" x="14" y="32" width="72" height="48" rx="4"/><rect class="cz koyu" x="24" y="24" width="14" height="8" rx="1"/><rect class="cz koyu" x="62" y="24" width="14" height="8" rx="1"/>
    <path class="cz ince" d="M26 45h10M31 40v10M64 45h10"/><rect class="cz koyu" x="26" y="57" width="48" height="14" rx="2"/>
    <rect class="kus dolu" x="30" y="60" width="7" height="8" rx="1"/>${[40, 48, 56, 64].map(x => `<rect class="cz kesik" x="${x}" y="60" width="6" height="8" rx="1"/>`).join('')}`,
  kontak: `<circle class="cz koyu" cx="36" cy="50" r="24"/><circle class="cz dolu" cx="36" cy="50" r="14"/><rect class="cz ak" x="33" y="40" width="6" height="20" rx="1.5"/>
    <path class="cz" d="M42 50 H62"/><circle class="cz dolu" cx="74" cy="50" r="12"/><circle class="cz ak" cx="74" cy="50" r="4"/><path class="kus" d="M50 41 L55 47 L49 52 L54 59"/>`,
  tahrik_tekeri: `<circle class="cz koyu" cx="50" cy="50" r="38"/>${Array.from({ length: 20 }, (_, i) => { const a = i / 20 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return `<path class="cz ince" d="M${s1(50 + c * 33)} ${s1(50 + s * 33)}L${s1(50 + c * 38)} ${s1(50 + s * 38)}"/>` }).join('')}
    <circle class="cz dolu" cx="50" cy="50" r="20"/><circle class="cz ak" cx="50" cy="50" r="6"/><path class="kus" d="M27 78 L33 70 L39 79 L45 72" /><path class="kus" d="M60 74 Q68 72 74 66" stroke-dasharray="3 2.5"/>`,
  denge_tekeri: `<rect class="cz koyu" x="28" y="12" width="44" height="8" rx="2"/><circle class="cz koyu" cx="52" cy="62" r="20"/>
    <path class="cz dolu" d="M40 20 H60 V30 L57 62 H47 L40 30 Z"/><circle class="cz ak" cx="52" cy="62" r="4.5"/><path class="cz ince" d="M14 84H86"/>
    <path class="kus" d="M33 72 L38 67 L42 75"/><path class="kus" d="M64 74 L69 69 L72 77"/>`,
  catal: `<rect class="cz koyu" x="14" y="26" width="10" height="40" rx="2"/><path class="cz dolu" d="M24 54 H80 L90 59 V64 H24 Z"/>
    <circle class="cz koyu" cx="68" cy="72" r="6"/><circle class="cz koyu" cx="82" cy="72" r="6"/><path class="cz ince" d="M12 80H88"/>
    <path class="kus" d="M42 48 L47 55 L42 61 L48 69"/>`,
  kumanda_kolu: `<rect class="cz koyu" x="60" y="70" width="24" height="12" rx="3"/><path class="cz" d="M72 72 L38 32" style="stroke-width:7"/>
    <path class="cz" d="M36 32 L24 26 Q16 20 22 15 Q28 11 37 16 L44 24" style="stroke-width:3.5"/><path class="kus" d="M50 45 L58 50 L52 54 L60 59"/>`,
  korna: `<rect class="cz koyu" x="12" y="42" width="46" height="28" rx="9"/><rect class="cz dolu" x="25" y="34" width="20" height="8" rx="2"/><ellipse class="cz dolu" cx="35" cy="34" rx="10" ry="3.5"/>
    <path class="cz ince" d="M66 44 q6 7 0 14 M74 39 q10 12 0 24"/><path class="kus" d="M68 72 l12 12 M80 72 l-12 12"/>`
}

// ---- Malzemeler (sarı kaput, koyu gri şasi ve çatallar, siyah tahrik tekeri, poliüretan yük tekerleri) ----
const malzemeler = mat => ({
  sari: mat('#f5b301', 0.15, 0.38), gri: mat('#3a3d42', 0.25, 0.5), koyu: mat('#2a2c30', 0.4, 0.5), celik: mat('#33363b', 0.6, 0.45), krom: mat('#dfe3e8', 1, 0.15),
  lastik: mat('#18191b', 0, 0.88), poli: mat('#d9cba6', 0, 0.7), jant: mat('#2e3135', 0.5, 0.4), siyah: mat('#151618', 0.1, 0.65),
  turuncu: mat('#ff8f00', 0.1, 0.35), stop: mat('#c62828', 0.1, 0.3, { emissive: '#7f0000', emissiveIntensity: 0.3 }), halka: mat('#ffd54f', 0.1, 0.4), mavi: mat('#1e5fa8', 0.1, 0.4)
})

function modelKur(model, ekle, M) {
  // ---- Gövde: sarı kaput (üstü yaklaşık 0,84 m), altında koyu gri şasi; arkada (−x) kullanıcı tarafı ----
  ekle('govde', profil(yuvarlakKesit([[-0.7, 0.3], [-0.18, 0.3], [-0.18, 0.74], [-0.24, 0.8], [-0.64, 0.8], [-0.7, 0.72]], 0.04), 0.72, M.sari, 0, 0.04))
  ekle(null, profil(yuvarlakKesit([[-0.72, 0.18], [-0.16, 0.18], [-0.16, 0.32], [-0.72, 0.32]], 0.03), 0.76, M.koyu, 0, 0.02))
  // Akü kapağı + akü göstergesi (kaput üstünde)
  const gosterge = tuvalDoku(128, 64, (c, w, h) => {
    c.fillStyle = '#1d2023'; c.fillRect(0, 0, w, h)
    for (let i = 0; i < 5; i++) { c.fillStyle = i < 4 ? '#43c76a' : '#3a3f45'; c.fillRect(14 + i * 21, 16, 15, 32) }
  })
  ekle('aku', mesh(yb(0.24, 0.02, 0.5, 0.008), M.gri, [-0.31, 0.845, 0]), mesh(new THREE.PlaneGeometry(0.09, 0.045).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: gosterge, toneMapped: false }), [-0.38, 0.857, 0]))
  // Acil stop (sarı halka + kırmızı mantar), anahtarlı kontak
  ekle('acil_stop', mesh(new THREE.CylinderGeometry(0.042, 0.045, 0.016, 20), M.halka, [-0.56, 0.848, 0.22]), mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 10), M.siyah, [-0.56, 0.864, 0.22]),
    mesh(new THREE.SphereGeometry(0.036, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.stop, [-0.56, 0.872, 0.22]))
  ekle('kontak', mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.02, 16), M.siyah, [-0.56, 0.85, -0.22]), mesh(yb(0.006, 0.03, 0.02, 0.002), M.krom, [-0.56, 0.875, -0.22]), mesh(yb(0.008, 0.022, 0.03, 0.004), M.siyah, [-0.56, 0.9, -0.22]))
  // Kapasite (yük diyagramı) etiketi ve periyodik kontrol etiketi: kaputun sağ yanında
  ekle('yuk_diyagrami', mesh(new THREE.PlaneGeometry(0.2, 0.14), new THREE.MeshStandardMaterial({ map: yukDiyagramiDoku(), roughness: 0.5, metalness: 0.3 }), [-0.32, 0.55, 0.3615]))
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [-0.56, 0.58, 0.3615]))

  // ---- Tekerler: tahrik tekeri (ortada, gövde altı), iki denge tekeri (sarmal çatallı) ----
  function tekerlek(R, en, m, [x, y, z], gobek) {
    const g = new THREE.Group()
    g.add(mesh(new THREE.CylinderGeometry(R, R, en, 24), m), mesh(new THREE.CylinderGeometry(gobek, gobek, en * 1.06, 14), M.jant))
    g.rotation.x = Math.PI / 2; g.position.set(x, y, z)
    return g
  }
  ekle('tahrik_tekeri', tekerlek(0.115, 0.075, M.lastik, [-0.42, 0.115, 0], 0.06))
  for (const z of [0.27, -0.27]) ekle('denge_tekeri', mesh(yb(0.07, 0.07, 0.07, 0.012), M.celik, [-0.22, 0.125, z]), tekerlek(0.045, 0.04, M.poli, [-0.22, 0.045, z], 0.02))

  // ---- Hidrolik: kaput önü ile çatal sırtlığı arasında kaldırma silindiri + pompa bloğu ----
  ekle('hidrolik', mesh(yb(0.08, 0.06, 0.1, 0.01), M.celik, [-0.095, 0.16, 0]), cubuk([-0.095, 0.19, 0], [-0.095, 0.44, 0], 0.03, M.celik), cubuk([-0.095, 0.44, 0], [-0.095, 0.51, 0], 0.015, M.krom))
  ekle(null, mesh(yb(0.06, 0.03, 0.08, 0.008), M.koyu, [-0.095, 0.52, 0])) // silindir başı
  // Çatal sırtlığı (alçak: silindir yandan ve önden görünsün) ve gövdeye bağlantı
  ekle(null, mesh(yb(0.04, 0.3, 0.58, 0.012), M.gri, [-0.03, 0.2, 0]))
  for (const z of [-0.27, 0.27]) ekle(null, mesh(yb(0.12, 0.1, 0.06, 0.01), M.koyu, [-0.09, 0.24, z]))

  // ---- Çatallar: alt kenarı yük tekerleri hizasında açık, uçta konik ----
  const catal = new THREE.Shape()
  catal.moveTo(-0.05, 0.035); catal.lineTo(0.9, 0.035); catal.lineTo(0.93, 0.075); catal.lineTo(1.12, 0.075); catal.lineTo(1.17, 0.078)
  catal.lineTo(1.17, 0.088); catal.lineTo(1.12, 0.1); catal.lineTo(-0.05, 0.1); catal.closePath()
  for (const z of [-0.19, 0.19]) {
    ekle('catal', profil(catal, 0.16, M.gri, z, 0.008))
    // Tandem yük tekerleri: iki teker + yan bağlantı plakaları
    ekle('yuk_tekeri', tekerlek(0.045, 0.065, M.poli, [0.975, 0.045, z], 0.018), tekerlek(0.045, 0.065, M.poli, [1.07, 0.045, z], 0.018),
      mesh(yb(0.13, 0.03, 0.008, 0.004), M.celik, [1.022, 0.055, z + 0.037]), mesh(yb(0.13, 0.03, 0.008, 0.004), M.celik, [1.022, 0.055, z - 0.037]))
  }

  // ---- Kumanda kolu (tiller): kaput üstünden geriye uzanır; başlıkta tutamak halkası, kelebek hız kolu, korna, karın butonu ----
  const KOK = [-0.52, 0.9, 0], UC = [-1.04, 1.24, 0], ACI = Math.atan2(UC[1] - KOK[1], UC[0] - KOK[0])
  ekle(null, mesh(yb(0.12, 0.08, 0.14, 0.02), M.koyu, [-0.52, 0.87, 0])) // mafsal yuvası
  ekle('kumanda_kolu', cubuk(KOK, UC, 0.024, M.siyah, true))
  const bas = new THREE.Group() // başlık: yerel +x kol doğrultusunda dışa, yerel −y yukarı
  bas.position.set(UC[0] + Math.cos(ACI) * 0.05, UC[1] + Math.sin(ACI) * 0.05, 0); bas.rotation.z = ACI
  model.add(bas)
  function basaEkle(ad, ...n) { ekle(ad, ...n); bas.add(...n) }
  const halka = new THREE.CatmullRomCurve3([[-0.02, 0, -0.06], [0.03, 0, -0.18], [0.12, 0, -0.19], [0.17, 0, -0.1], [0.18, 0, 0], [0.17, 0, 0.1], [0.12, 0, 0.19], [0.03, 0, 0.18], [-0.02, 0, 0.06]].map(p => V(...p)))
  basaEkle('kumanda_kolu', mesh(yb(0.16, 0.06, 0.12, 0.02), M.siyah), new THREE.Mesh(new THREE.TubeGeometry(halka, 48, 0.018, 8), M.siyah))
  for (const z of [-0.068, 0.068]) basaEkle('kumanda_kolu', mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.014, 18), M.gri, [0.03, -0.01, z], [Math.PI / 2, 0, 0])) // kelebek
  basaEkle('korna', mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 14), M.mavi, [-0.03, -0.034, 0]))
  basaEkle('karin_butonu', mesh(new THREE.CylinderGeometry(0.032, 0.03, 0.036, 18), M.turuncu, [0.098, 0, 0], [0, 0, Math.PI / 2]))
}

export default { ADLAR: MODEL_PARCALARI.transpalet, NOKTA, CIZIM, malzemeler, modelKur, herAcidan: HER_ACIDAN }
