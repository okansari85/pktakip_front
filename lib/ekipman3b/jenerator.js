// Jeneratör (kabinli dizel jeneratör seti) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\jenerator-bulgu-3b.html.
// Model: kabinin ön yüzü (kapı, kontrol paneli) +z, radyatör +x; y yukarı; ölçüler metre. Taslaktan farkı: sekiz titreşim takozu da işaretli parça.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İç parçalar ön kapı boşluğundan görünen yüzlerinde.
const NOKTA = {
  topraklama: [1.3, 0.34, 0.565], acil_stop: [1.08, 1.06, 0.61], egzoz: [0.3, 1.53, 0.3], aku: [0.2, 0.67, 0.42], yakit_tanki: [-0.95, 0.05, 0.525],
  pk_etiketi: [-1.21, 1.1, 0.565], kabin: [-0.9, 1.79, 0.2], kapi: [-1.12, 1.05, 0.885], titresim_takozu: [0.55, 0.535, 0.326], motor: [0.15, 0.95, 0.245],
  radyator: [1.545, 1.1, -0.1], alternator: [-0.58, 0.86, 0.292], cikis_salteri: [-0.58, 1.3, 0.22], kontrol_paneli: [1.02, 1.36, 0.617]
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz). Kabin: çatı (kamera hep üstte, her açıdan görünür). Açık kapılar kabinin ekseninden taştığı için eksen kuralı burada iç parçaları
// yanlış "arkada" sayıyordu; nokta kameraya sırtını dönünce arkada sayılır. Kapı: açık sol kanadın iç yüzü (125° dönük).
const YON = { kabin: [0, 1, 0], radyator: [1, 0, 0], kapi: [0.8192, 0, 0.5736] }

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Topraklama, acil stop, egzoz, akü, yakıt tankı ve etiket taslaktan. ----
const CIZIM = {
  topraklama: `<rect class="cz" x="22" y="14" width="56" height="12" rx="2" fill="#e3a46a"/>${[34, 50, 66].map(x => `<circle class="cz" cx="${x}" cy="20" r="2.8" fill="#fff"/>`).join('')}
    ${[[26, 40], [62, 70]].map(([a, b]) => `<path d="M50 ${a}V${b}" stroke="#2e9d48" stroke-width="6"/><path d="M50 ${a}V${b}" stroke="#f2c200" stroke-width="6" stroke-dasharray="4 4"/>`).join('')}
    <path class="cz" d="M30 72H70M37 79H63M44 86H56"/><path class="kus" d="M42 45L58 57M58 45L42 57"/>`,
  acil_stop: `<rect class="cz dolu" x="26" y="64" width="48" height="24" rx="3"/><rect class="cz" x="44" y="48" width="12" height="16" fill="#cfd3d8"/><path class="cz koyu" d="M24 48 Q50 24 76 48Z"/>
    <path class="kus" d="M50 6V16"/><path class="kus dolu" d="M44 15 L56 15 L50 23Z"/><path class="kus" d="M80 62 L90 72 M90 62 L80 72"/>`,
  egzoz: `<rect class="cz koyu" x="8" y="42" width="22" height="16"/><rect class="cz koyu" x="70" y="42" width="22" height="16"/><rect class="cz dolu" x="28" y="34" width="5" height="32"/><rect class="cz dolu" x="67" y="34" width="5" height="32"/>
    <path class="cz" d="M33 40 L37 36 L41 40 L45 36 L49 40 L53 36 L57 40 L61 36 L67 40 M33 60 L37 64 L41 60 L45 64 L49 60 L53 64 L57 60 L61 64 L67 60"/>
    ${[40, 50, 60].map(x => `<path class="kus" d="M${x} 30 q-5 -5 0 -10 q5 -5 0 -10"/>`).join('')}`,
  aku: `<rect class="cz dolu" x="16" y="38" width="68" height="44" rx="3"/><rect class="cz koyu" x="26" y="28" width="12" height="10"/><rect class="cz koyu" x="62" y="28" width="12" height="10"/>
    <text class="olcu" x="32" y="64" style="font-size:16px">+</text><text class="olcu" x="68" y="64" style="font-size:16px">−</text>
    ${[[24, 30], [40, 29], [27, 23], [36, 22], [60, 30], [76, 29], [64, 23], [73, 22]].map(([x, y]) => `<circle class="kus dolu" cx="${x}" cy="${y}" r="2.6"/>`).join('')}`,
  yakit_tanki: `<rect class="cz dolu" x="12" y="24" width="76" height="40" rx="4"/><circle class="cz" cx="34" cy="44" r="10" fill="#fff"/><path class="cz ince" d="M34 44 L27 39"/>
    <rect class="cz koyu" x="62" y="16" width="12" height="8"/><path class="cz kesik" d="M12 60H88"/><path class="kus" d="M44 64H70"/>${damla(50, 74) + damla(60, 84) + damla(53, 93)}`,
  pk_etiketi: pkEtiketi('2027'),
  // Taslakta çizimi olmayanlar (aynı üslupta)
  kabin: `<rect class="cz koyu" x="12" y="22" width="76" height="8" rx="2"/><rect class="cz dolu" x="14" y="30" width="72" height="42"/>
    <rect class="cz koyu" x="22" y="38" width="26" height="22" rx="1"/><path class="cz ince" d="M24 43H46M24 48H46M24 53H46"/><rect class="cz koyu" x="12" y="72" width="76" height="8" rx="1"/>
    <path class="kus" d="M60 35 L66 45 L61 50 L68 61"/><path class="kus" d="M74 50 Q79 55 74 61"/>`,
  kapi: `<rect class="cz dolu" x="16" y="18" width="68" height="64" rx="2"/><rect class="cz koyu" x="23" y="25" width="26" height="50" rx="1"/><path class="cz ak" d="M51 25 L74 19 V81 L51 75 Z"/>
    <rect class="cz koyu" x="41" y="44" width="4" height="12" rx="1"/><path class="kus" d="M57 44 L65 52 M65 44 L57 52"/><path class="kus" d="M50 30 V70" stroke-dasharray="3 2.5"/>`,
  titresim_takozu: `<rect class="cz ak" x="46" y="10" width="8" height="12" rx="1"/><rect class="cz dolu" x="20" y="22" width="60" height="10" rx="2"/><path class="cz koyu" d="M30 32 H70 L66 68 H34 Z"/>
    <rect class="cz dolu" x="20" y="68" width="60" height="10" rx="2"/><rect class="cz ak" x="46" y="78" width="8" height="12" rx="1"/><path class="kus" d="M36 40 L46 47 L40 53 L54 60"/>`,
  motor: `<rect class="cz koyu" x="28" y="14" width="44" height="10" rx="2"/><rect class="cz dolu" x="22" y="24" width="56" height="14" rx="2"/><rect class="cz dolu" x="16" y="38" width="68" height="30" rx="3"/>
    <path class="cz ince" d="M24 46H76M24 53H76M24 60H76"/><path class="cz koyu" d="M24 68 H76 L71 78 H29 Z"/><path class="kus" d="M36 78 Q42 82 48 78" stroke-dasharray="3 2"/>${damla(42, 88) + damla(54, 92)}`,
  radyator: `<rect class="cz koyu" x="18" y="14" width="64" height="10" rx="2"/><rect class="cz koyu" x="60" y="8" width="10" height="6" rx="1"/><rect class="cz dolu" x="18" y="24" width="64" height="52"/>
    ${[26, 34, 42, 50, 58, 66, 74].map(x => `<path class="cz ince" d="M${x} 24V76"/>`).join('')}<rect class="cz koyu" x="18" y="76" width="64" height="8" rx="2"/>
    <path class="kus" d="M34 34 L42 42 L36 48 L46 58"/>${damla(58, 90)}`,
  alternator: `<rect class="cz koyu" x="14" y="38" width="72" height="38" rx="6"/>${[26, 38, 50, 62, 74].map(x => `<path class="cz ince" d="M${x} 38V76"/>`).join('')}
    <rect class="cz dolu" x="14" y="76" width="72" height="6" rx="2"/><path class="cz" d="M42 30V38M50 27V38M58 30V38"/><rect class="kus" x="34" y="18" width="32" height="20" rx="2" stroke-dasharray="3 2.5"/>`,
  cikis_salteri: `<rect class="cz dolu" x="24" y="10" width="52" height="40" rx="3"/><rect class="cz koyu" x="40" y="18" width="20" height="24" rx="2"/><rect class="cz ak" x="45" y="22" width="10" height="8" rx="1"/>
    <path class="cz" d="M38 50 Q38 72 22 88 M50 50 V64 M50 78 V90 M62 50 Q62 72 78 88"/><path class="kus" d="M50 64 V78"/><path class="kus" d="M56 64 L64 60 M57 71 H66 M56 78 L64 82"/>`,
  kontrol_paneli: `<rect class="cz dolu" x="14" y="20" width="72" height="60" rx="4"/><rect class="cz koyu" x="22" y="28" width="38" height="26" rx="2"/><circle class="cz ak" cx="72" cy="34" r="4.5"/><circle class="cz ak" cx="72" cy="47" r="4.5"/>
    ${[22, 34, 46, 58].map(x => `<rect class="cz koyu" x="${x}" y="63" width="9" height="8" rx="1"/>`).join('')}<path class="kus" d="M30 31 L38 40 L33 44 L44 51"/>`
}

// ---- Malzemeler: açık gri kabin, sarı motor, koyu alternatör ve şasi ----
const malzemeler = mat => ({
  kabin: mat('#d7dade', 0.3, 0.45), kopuk: mat('#4a4d52', 0, 0.95), koyu: mat('#2a2c30', 0.3, 0.6), sasi: mat('#2e3135', 0.5, 0.45), tank: mat('#3a3d42', 0.4, 0.5),
  sari: mat('#f5b301', 0.15, 0.38), alt: mat('#33383e', 0.45, 0.42), celik: mat('#33363b', 0.6, 0.45), krom: mat('#dfe3e8', 1, 0.15), egzoz: mat('#8d9095', 0.75, 0.38),
  pas: mat('#6d5a4a', 0.6, 0.55), lastik: mat('#18191b', 0, 0.88), siyah: mat('#151618', 0.1, 0.65), bakir: mat('#c97a3d', 1, 0.3), panel: mat('#5d6166', 0.3, 0.5),
  kutupArti: mat('#c62828', 0.1, 0.4), sariBoya: mat('#ffc107', 0.1, 0.4), stop: mat('#c62828', 0.1, 0.3, { emissive: '#7f0000', emissiveIntensity: 0.3 }),
  yesil: mat('#2e9d48', 0.1, 0.4, { emissive: '#1b5e20', emissiveIntensity: 0.4 })
})

// ---- Model yardımcıları (taslaktan; ortak olanlar yardimci.js'te). Çubuk taslaktaki gibi 12 dilimli. ----
function cubuk(a, b, r, m) {
  const A = V(...a), B = V(...b), L = A.distanceTo(B)
  const n = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 12), m)
  n.position.copy(A).add(B).multiplyScalar(0.5)
  n.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())
  return n
}
const boru = (noktalar, r, m, parca = 40) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(noktalar.map(p => V(...p))), parca, r, 8), m)
const XEKSEN = [0, 0, Math.PI / 2], ZEKSEN = [Math.PI / 2, 0, 0]
const yerlestirG = (g, [x, y, z], ry = 0) => { g.position.set(x, y, z); g.rotation.y = ry; return g }
const K = { x0: -1.5, x1: 1.5, y0: 0.43, y1: 1.73, z: 0.54, a0: -0.92, a1: 0.62, ay0: 0.5, ay1: 1.6 } // kabin; a: kapı boşluğu

function modelKur(model, ekle, M) {
  // Panjur: koyu zemin + eğik lameller (yerel +z'ye bakar)
  function panjur(w, h, n, m = M.kabin) {
    const g = new THREE.Group(), ara = h / n
    g.add(mesh(new THREE.BoxGeometry(w, h, 0.01), M.koyu))
    for (let i = 0; i < n; i++) g.add(mesh(new THREE.BoxGeometry(w - 0.02, 0.01, ara * 1.15), m, [0, -h / 2 + ara * (i + 0.5), 0.022], [0.75, 0, 0]))
    return g
  }

  // ---- Şasi altı yakıt tankı (yakıt göstergesi, dolum kapağı, forklift cepleri) ve şasi ----
  const gosterge = tuvalDoku(128, 128, (c) => {
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 62, 0, Math.PI * 2); c.fill()
    c.strokeStyle = '#2b2f34'; c.lineWidth = 6; c.stroke()
    c.lineWidth = 10; c.strokeStyle = '#d32f2f'; c.beginPath(); c.arc(64, 70, 40, Math.PI * 1.15, Math.PI * 1.35); c.stroke()
    c.strokeStyle = '#2e9d48'; c.beginPath(); c.arc(64, 70, 40, Math.PI * 1.35, Math.PI * 1.85); c.stroke()
    c.fillStyle = '#2b2f34'; c.font = '700 20px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('0', 28, 100); c.fillText('1/1', 100, 100)
    c.strokeStyle = '#2b2f34'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 70); c.lineTo(84, 38); c.stroke()
  })
  ekle('yakit_tanki', mesh(yb(3.0, 0.26, 1.04, 0.02), M.tank, [0, 0.15, 0]),
    mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshStandardMaterial({ map: gosterge, roughness: 0.3 }), [-0.55, 0.15, 0.5225]),
    mesh(new THREE.TorusGeometry(0.062, 0.008, 6, 24), M.krom, [-0.55, 0.15, 0.522]),
    mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 16), M.siyah, [-0.25, 0.15, 0.54], ZEKSEN), mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 16), M.celik, [-0.25, 0.15, 0.57], ZEKSEN))
  for (const x of [-1.05, 1.05]) ekle(null, mesh(yb(0.3, 0.1, 0.012, 0.004), M.siyah, [x, 0.15, 0.52]))
  for (const z of [-0.5, 0.5]) ekle(null, mesh(yb(3.08, 0.12, 0.1, 0.01), M.sasi, [0, 0.34, z]))
  ekle(null, mesh(yb(3.06, 0.03, 1.12, 0.01), M.sasi, [0, 0.415, 0]))

  // ---- Topraklama: şasi üzerinde bakır bara + yeşil-sarı iletken (zemindeki kazığa iner) ----
  const yesilSari = tuvalDoku(64, 8, (c) => { c.fillStyle = '#2e9d48'; c.fillRect(0, 0, 64, 8); c.fillStyle = '#f2c200'; c.fillRect(32, 0, 32, 8) })
  yesilSari.wrapS = THREE.RepeatWrapping; yesilSari.repeat.set(24, 1)
  const toprakIsareti = tuvalDoku(64, 64, (c) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#1e8e5a'; c.lineWidth = 6
    c.beginPath(); c.moveTo(32, 8); c.lineTo(32, 30); c.moveTo(12, 30); c.lineTo(52, 30); c.moveTo(19, 41); c.lineTo(45, 41); c.moveTo(26, 52); c.lineTo(38, 52); c.stroke()
  })
  ekle('topraklama', mesh(yb(0.18, 0.04, 0.014, 0.004), M.bakir, [1.3, 0.34, 0.557]),
    ...[1.24, 1.3, 1.36].map(x => mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.02, 8), M.krom, [x, 0.34, 0.566], ZEKSEN)),
    mesh(new THREE.PlaneGeometry(0.06, 0.06), new THREE.MeshStandardMaterial({ map: toprakIsareti, roughness: 0.6 }), [1.3, 0.2, 0.5225]),
    boru([[1.36, 0.33, 0.57], [1.42, 0.22, 0.63], [1.47, 0.06, 0.72], [1.56, 0.02, 0.84]], 0.011, new THREE.MeshStandardMaterial({ map: yesilSari, roughness: 0.5 })),
    mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.06, 10), M.bakir, [1.6, 0.03, 0.86]))

  // ---- Kabin (ses yalıtımlı, açık gri): çatı, duvarlar, ön yüzde çift kanatlı açık kapı boşluğu ----
  const kabinH = K.y1 - K.y0, kabinY = (K.y0 + K.y1) / 2
  ekle('kabin',
    mesh(yb(3.08, 0.06, 1.16, 0.025), M.kabin, [0, K.y1 + 0.03, 0]),
    mesh(yb(3.0, kabinH, 0.03, 0.01), M.kabin, [0, kabinY, -K.z]),
    ...[K.x0, K.x1].map(x => mesh(yb(0.03, kabinH, 1.1, 0.01), M.kabin, [x, kabinY, 0])),
    mesh(yb(K.a0 - K.x0, kabinH, 0.03, 0.01), M.kabin, [(K.x0 + K.a0) / 2, kabinY, K.z]),
    mesh(yb(K.x1 - K.a1, kabinH, 0.03, 0.01), M.kabin, [(K.a1 + K.x1) / 2, kabinY, K.z]),
    mesh(yb(K.a1 - K.a0, K.y1 - K.ay1, 0.03, 0.01), M.kabin, [(K.a0 + K.a1) / 2, (K.ay1 + K.y1) / 2, K.z]),
    mesh(yb(K.a1 - K.a0, K.ay0 - K.y0, 0.03, 0.01), M.kabin, [(K.a0 + K.a1) / 2, (K.y0 + K.ay0) / 2, K.z]),
    ...[[-1.42, -0.48], [-1.42, 0.48], [1.42, -0.48], [1.42, 0.48]].map(([x, z]) => mesh(new THREE.TorusGeometry(0.035, 0.01, 6, 14), M.krom, [x, K.y1 + 0.085, z])))
  // İç yüzlerde ses yalıtım köpüğü, kapı boşluğunda conta
  ekle(null, mesh(new THREE.BoxGeometry(2.94, kabinH - 0.06, 0.012), M.kopuk, [0, kabinY, -K.z + 0.022]), mesh(new THREE.BoxGeometry(2.94, 0.012, 1.02), M.kopuk, [0, K.y1 - 0.02, 0]),
    mesh(new THREE.BoxGeometry(0.012, kabinH - 0.06, 1.02), M.kopuk, [K.x0 + 0.022, kabinY, 0]), mesh(new THREE.BoxGeometry(0.012, kabinH - 0.06, 1.02), M.kopuk, [K.x1 - 0.022, kabinY, 0]))
  ekle(null, mesh(new THREE.BoxGeometry(K.a1 - K.a0, 0.016, 0.04), M.siyah, [(K.a0 + K.a1) / 2, K.ay1, K.z]), mesh(new THREE.BoxGeometry(K.a1 - K.a0, 0.016, 0.04), M.siyah, [(K.a0 + K.a1) / 2, K.ay0, K.z]),
    mesh(new THREE.BoxGeometry(0.016, K.ay1 - K.ay0, 0.04), M.siyah, [K.a0, (K.ay0 + K.ay1) / 2, K.z]), mesh(new THREE.BoxGeometry(0.016, K.ay1 - K.ay0, 0.04), M.siyah, [K.a1, (K.ay0 + K.ay1) / 2, K.z]))
  // Hava giriş panjurları: arka duvarda iki, ön sağda bir
  for (const x of [-0.75, 0.55]) ekle(null, yerlestirG(panjur(0.7, 0.5, 8), [x, 1.12, -K.z - 0.018], Math.PI))
  ekle(null, yerlestirG(panjur(0.66, 0.34, 6), [(K.a1 + K.x1) / 2, 0.76, K.z + 0.018]))
  // Çift kanatlı kapı ~125° açık (menteşeler boşluğun iki kenarında; geniş açı: kanatlar motoru ve alternatörü örtmesin)
  function kanat(menteseX, yon) {
    const g = new THREE.Group(), w = (K.a1 - K.a0) / 2, h = K.ay1 - K.ay0
    g.add(mesh(yb(w - 0.01, h - 0.01, 0.03, 0.01), M.kabin, [yon * w / 2, 0, 0]), mesh(new THREE.BoxGeometry(w - 0.1, h - 0.1, 0.012), M.kopuk, [yon * w / 2, 0, -0.02]),
      mesh(yb(0.03, 0.14, 0.03, 0.008), M.siyah, [yon * (w - 0.07), 0, 0.028]))
    g.position.set(menteseX, (K.ay0 + K.ay1) / 2, K.z + 0.015)
    g.rotation.y = -yon * THREE.MathUtils.degToRad(125)
    return g
  }
  ekle('kapi', kanat(K.a0, 1), kanat(K.a1, -1))

  // ---- İç kızak + titreşim takozları (kauçuk, iki çelik plaka) ----
  for (const z of [-0.28, 0.28]) ekle(null, mesh(yb(2.3, 0.07, 0.08, 0.01), M.sasi, [-0.1, 0.465, z]))
  const takoz = (x, z) => { const g = new THREE.Group(); g.add(mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.05, 14), M.lastik), mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.01, 14), M.celik, [0, 0.03, 0]), mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.01, 14), M.celik, [0, -0.03, 0])); g.position.set(x, 0.535, z); return g }
  for (const x of [-0.78, -0.42, -0.05, 0.55]) for (const z of [-0.28, 0.28]) ekle('titresim_takozu', takoz(x, z))

  // ---- Motor (sarı): karter, blok, silindir kapağı, külbütör kapağı, volan muhafazası, kayış koruyucu, filtreler, hava filtresi ----
  ekle('motor', mesh(yb(0.74, 0.1, 0.4, 0.02), M.koyu, [0.2, 0.62, 0]), mesh(yb(0.78, 0.36, 0.48, 0.03), M.sari, [0.2, 0.85, 0]),
    mesh(yb(0.72, 0.12, 0.42, 0.02), M.sari, [0.2, 1.09, 0]), mesh(yb(0.66, 0.07, 0.28, 0.02), M.koyu, [0.2, 1.185, 0]),
    mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 24), M.sari, [-0.23, 0.86, 0], XEKSEN), mesh(yb(0.05, 0.32, 0.26, 0.02), M.sari, [0.62, 0.92, 0.08]),
    mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 14), M.krom, [0.32, 0.74, 0.3], ZEKSEN), mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.1, 14), M.kabin, [0.05, 0.74, 0.29], ZEKSEN),
    mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.36, 18), M.siyah, [0.05, 1.33, -0.14], XEKSEN), boru([[0.24, 1.33, -0.14], [0.3, 1.3, -0.04], [0.3, 1.24, 0.14]], 0.035, M.siyah, 16),
    ...[0, 0.15, 0.3, 0.45].map(x => mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 8), M.siyah, [x - 0.02, 1.15, -0.17])))
  ekle(null, boru([[0.6, 1.12, -0.05], [0.9, 1.25, -0.1], [1.18, 1.38, -0.1]], 0.03, M.siyah, 16), boru([[0.6, 0.7, -0.1], [0.9, 0.66, -0.15], [1.18, 0.66, -0.15]], 0.03, M.siyah, 16))

  // ---- Radyatör (ön): ön duvarda panjur, içte petek, fan davlumbazı, üst depo ----
  ekle('radyator', yerlestirG(panjur(0.94, 1.02, 14), [K.x1 + 0.018, 1.07, 0], Math.PI / 2),
    mesh(yb(0.1, 0.92, 0.84, 0.015), M.koyu, [1.25, 1.03, 0]), mesh(yb(0.14, 0.08, 0.86, 0.015), M.celik, [1.25, 1.52, 0]),
    mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.12, 24, 1, true), M.koyu, [1.12, 0.98, 0], XEKSEN),
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 10), M.krom, [1.25, 1.59, 0.3]))

  // ---- Alternatör: nervürlü gövde, arka kapak, ayak; üstünde çıkış şalteri ve çıkış kabloları (kablo girişine iner) ----
  ekle('alternator', mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.55, 28), M.alt, [-0.58, 0.86, 0], XEKSEN),
    ...[-0.78, -0.68, -0.58, -0.48, -0.38].map(x => mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.02, 28), M.alt, [x, 0.86, 0], XEKSEN)),
    mesh(new THREE.CylinderGeometry(0.25, 0.27, 0.08, 28), M.koyu, [-0.89, 0.86, 0], XEKSEN), mesh(yb(0.5, 0.1, 0.46, 0.015), M.koyu, [-0.58, 0.62, 0]))
  ekle('cikis_salteri', mesh(yb(0.36, 0.26, 0.3, 0.02), M.panel, [-0.58, 1.26, 0.02]), mesh(yb(0.1, 0.12, 0.03, 0.008), M.siyah, [-0.58, 1.27, 0.18]),
    mesh(yb(0.03, 0.06, 0.03, 0.006), M.sariBoya, [-0.58, 1.3, 0.205]),
    ...[-0.5, -0.46, -0.42].map(x => boru([[x, 1.14, 0.12], [x + 0.12, 0.95, 0.36], [x + 0.2, 0.6, 0.42], [x + 0.2, 0.44, 0.44]], 0.014, M.siyah, 24)),
    mesh(yb(0.2, 0.03, 0.08, 0.008), M.celik, [-0.17, 0.445, 0.44]))

  // ---- Akü: kızak yanında, kutup başları (+ kırmızı, − siyah) ve kabloları ----
  ekle('aku', mesh(yb(0.32, 0.19, 0.16, 0.012), M.siyah, [0.3, 0.54, 0.42]), mesh(yb(0.33, 0.02, 0.17, 0.006), M.koyu, [0.3, 0.645, 0.42]),
    mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.03, 12), M.kutupArti, [0.2, 0.665, 0.42]), mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.03, 12), M.siyah, [0.4, 0.665, 0.42]),
    boru([[0.2, 0.68, 0.42], [0.18, 0.75, 0.36], [0.12, 0.72, 0.28]], 0.012, M.kutupArti, 12), boru([[0.4, 0.68, 0.42], [0.47, 0.72, 0.38], [0.5, 0.52, 0.32]], 0.012, M.siyah, 12))

  // ---- Egzoz: manifold, turbo, körük (kompansatör), çatıdan çıkan boru, çatı üstünde susturucu ve yağmur kapaklı baca ----
  ekle('egzoz', cubuk([-0.12, 1.06, 0.26], [0.3, 1.06, 0.26], 0.035, M.pas), mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 16), M.egzoz, [0.3, 1.18, 0.25]),
    cubuk([0.3, 1.22, 0.25], [0.3, 1.45, 0.25], 0.04, M.egzoz),
    ...Array.from({ length: 7 }, (_, i) => mesh(new THREE.TorusGeometry(0.045, 0.01, 6, 16), M.egzoz, [0.3, 1.47 + i * 0.02, 0.25], [Math.PI / 2, 0, 0])),
    cubuk([0.3, 1.6, 0.25], [0.3, 1.86, 0.25], 0.04, M.egzoz), mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.015, 16), M.egzoz, [0.3, 1.455, 0.25]), mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.015, 16), M.egzoz, [0.3, 1.605, 0.25]),
    mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.9, 24), M.egzoz, [0.4, 1.98, 0.22], XEKSEN), ...[-0.05, 0.85].map(x => mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.02, 24), M.celik, [x, 1.98, 0.22], XEKSEN)),
    ...[0.1, 0.7].map(x => mesh(yb(0.05, 0.12, 0.2, 0.01), M.celik, [x, 1.82, 0.22])),
    cubuk([-0.06, 1.98, 0.22], [-0.2, 1.98, 0.22], 0.04, M.egzoz), cubuk([-0.2, 1.96, 0.22], [-0.2, 2.28, 0.22], 0.04, M.egzoz),
    mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.006, 16), M.koyu, [-0.21, 2.3, 0.22], [0, 0, 0.5]))

  // ---- Ön sağ: kontrol paneli (ekranlı) + acil stop; ön sol: uyarı ve periyodik kontrol etiketi ----
  const ekran = tuvalDoku(200, 120, (c, w, h) => {
    c.fillStyle = '#0d1f17'; c.fillRect(0, 0, w, h); c.fillStyle = '#62f29a'; c.font = '700 30px Consolas, monospace'; c.fillText('400 V', 12, 38); c.fillText('50.0 Hz', 12, 74)
    c.font = '600 20px Consolas, monospace'; c.fillText('HAZIR  0 kW', 12, 106)
  })
  const PX = (K.a1 + K.x1) / 2
  ekle('kontrol_paneli', mesh(yb(0.38, 0.3, 0.06, 0.012), M.panel, [PX, 1.33, K.z + 0.045]),
    mesh(new THREE.PlaneGeometry(0.2, 0.12), new THREE.MeshBasicMaterial({ map: ekran, toneMapped: false }), [PX - 0.04, 1.36, K.z + 0.0755]),
    ...[0.11, 0.15].map((dx, i) => mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 12), i ? M.krom : M.yesil, [PX + dx, 1.4, K.z + 0.08], ZEKSEN)),
    ...[-0.12, -0.06, 0, 0.06].map(dx => mesh(yb(0.04, 0.025, 0.012, 0.004), M.koyu, [PX + dx, 1.24, K.z + 0.078])))
  ekle('acil_stop', mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.012, 24), M.sariBoya, [PX, 1.06, K.z + 0.021], ZEKSEN),
    mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 12), M.koyu, [PX, 1.06, K.z + 0.04], ZEKSEN), mesh(new THREE.SphereGeometry(0.036, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.stop, [PX, 1.06, K.z + 0.05], ZEKSEN))
  const uyari = tuvalDoku(128, 112, (c) => {
    c.fillStyle = '#ffc107'; c.strokeStyle = '#111'; c.lineWidth = 8; c.lineJoin = 'round'
    c.beginPath(); c.moveTo(64, 8); c.lineTo(122, 106); c.lineTo(6, 106); c.closePath(); c.fill(); c.stroke()
    c.fillStyle = '#111'; c.beginPath(); c.moveTo(70, 34); c.lineTo(50, 74); c.lineTo(64, 74); c.lineTo(56, 98); c.lineTo(80, 60); c.lineTo(66, 60); c.lineTo(74, 34); c.closePath(); c.fill()
  })
  const LX = (K.x0 + K.a0) / 2
  ekle(null, mesh(new THREE.PlaneGeometry(0.14, 0.12), new THREE.MeshStandardMaterial({ map: uyari, transparent: true, roughness: 0.5 }), [LX, 1.36, K.z + 0.0165]))
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshStandardMaterial({ map: pkDoku('2027'), roughness: 0.6 }), [LX, 1.1, K.z + 0.0165]))
}

export default { ADLAR: MODEL_PARCALARI.jenerator, NOKTA, CIZIM, malzemeler, modelKur, arkada: yonArkasi(YON) }
