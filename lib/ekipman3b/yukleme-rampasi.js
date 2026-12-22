// Yükleme rampası (hidrolik rampa köprüsü YR-2, kapı ağzında) 3B bulgu görünümü (sahne: sahne.js).
// Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\yukleme-rampasi-bulgu-3b.html.
// Model: bina duvarı z = 0 (dış yüz) ile z = -0,25 (iç yüz) arasında; dışarısı +z (asfalt, y = 0), içerisi -z (beton döşeme, üstü y = 1,2); ölçüler metre.
// Rampa çukuru içeride, kapının hemen arkasında (çukurun sağ yanı kesit: içi görünür); köprü plakası dinlenme konumunda, dil dışarıda duvar yüzüne sarkık.
// Taslaktan farkı yok denecek kadar az: model taslakta da kusursuzdu (tamponlar sağlam, takoz zinciri bağlı, lambalar yanıyor).
// Bir anahtar parçanın bütün örneklerini kapsar (iki tampon, iki trafik ışığı, üç silindir; taslakta yalnız sol tampon işaretliydi).
// Kart çizimlerinde dolgular satır içi style ile (kart CSS'i .cz dolgusunu siler). Takoz, trafik ışığı ve silindir noktaları gövdenin içindeydi, yüzeye alındı.
// Taslaktaki tür ayarları korunur: ilk açı sahne.js'inki (36°), yuvarlak platform ölçeksiz, arka kuralı noktanın yüzüne göre, seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const DY = 1.2, PZ0 = -0.02, PZ1 = -2.34, CX = 1.05 // döşeme üstü, plaka ön / arka kenarı, çukur yarı genişliği

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan (takoz, trafik ışığı ve silindir noktası yüzeye alındı).
const NOKTA = {
  dil: [0.35, 1.0, 0.035], tampon: [-1.2, 0.93, 0.12], teker_takozu: [-1.05, 0.12, 1.569], trafik_isigi: [1.93, 2.17, 0.142], acil_stop: [-1.9, 2.46, -0.4],
  silindir: [0.483, 0.882, -1.38], kopru_plakasi: [-0.5, DY + 0.002, -0.12], bakim_destegi: [0.777, 0.695, -0.9], yan_etek: [1.0, 1.07, -0.6],
  kenar_seridi: [-1.16, DY + 0.0025, -1.0], koruk: [-1.5, 2.7, 0.581], kapi: [-0.3, DY + 0.99, -0.277], kumanda: [-1.82, 2.26, -0.371],
  kapasite_levhasi: [-1.5, 2.45, -0.253], pk_etiketi: [-1.5, 2.12, -0.253]
}
// Arka kuralı: kamera noktanın baktığı yüzün (YON; yoksa dış ön yüz +z) gerisindeyse nokta arkada. İçteki döşeme şeridi üstten ve içeriden,
// çukurdaki parçalar sağdaki kesitten görünür; kumanda, acil stop ve levhalar içe (−z) bakar.
const YON = {
  teker_takozu: [0, 0.3, 1], acil_stop: [0, 0, -1], silindir: [1, 0, 0], bakim_destegi: [1, 0, 0], yan_etek: [1, 0, 0], kenar_seridi: [0, 1, -1],
  kumanda: [0, 0, -1], kapasite_levhasi: [0, 0, -1], pk_etiketi: [0, 0, -1]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const desen = (x0, y0, n, m, d) => Array.from({ length: n * m }, (_, i) => { const x = x0 + (i % n) * d + (Math.floor(i / n) % 2) * d / 2, y = y0 + Math.floor(i / n) * d * 0.8; return `<path class="cz ince" d="M${x - 2.5} ${y + (i % 2 ? 2 : -2)}L${x + 2.5} ${y + (i % 2 ? -2 : 2)}"/>` }).join('')
const CIZIM = {
  kopru_plakasi: `<path class="cz dolu" d="M10 40L90 30V40L10 50Z"/><path class="cz koyu" d="M10 50L90 40V44L10 54Z"/>${desen(18, 38, 6, 1, 12)}<path class="cz ince" d="M8 62H92"/><circle class="cz koyu" cx="12" cy="52" r="4"/>
    <path class="kus" d="M44 36 L49 41 L46 44 L52 48"/><path class="kus" d="M40 72 Q50 64 60 72"/>`,
  dil: `<path class="cz dolu" d="M6 30H58V38H6Z"/>${desen(12, 34, 4, 1, 12)}<circle class="cz koyu" cx="62" cy="34" r="5"/><path class="cz dolu" d="M60 39L66 39L70 84L62 84Z"/><path class="cz ince" d="M76 20V90"/>
    <circle class="kus" cx="62" cy="34" r="10" stroke-dasharray="3 2.5"/><path class="kus" d="M80 46 L88 46 M80 54 L88 54"/><path class="kus dolu" d="M76 50 L82 46.5 L82 53.5Z"/>`,
  silindir: `<rect class="cz koyu" x="10" y="20" width="12" height="12"/><path class="cz dolu" d="M16 32L58 58L52 66L10 40Z" transform="translate(4 -6)"/><path class="cz" d="M60 54L84 72" style="stroke-width:5"/><rect class="cz koyu" x="80" y="68" width="12" height="12"/>
    <path class="cz ince" d="M8 92H92"/>${damla(60, 70)}${damla(64, 80)}<ellipse class="kus dolu" cx="58" cy="90" rx="12" ry="2.6"/>`,
  bakim_destegi: `<path class="cz dolu" d="M8 22L92 14V22L8 30Z"/><path class="cz ince" d="M8 88H92"/><rect class="cz koyu" x="40" y="80" width="16" height="8"/>
    <path class="cz" d="M48 80L50 24" style="stroke:#f2b600;stroke-width:7"/><path class="cz" d="M48 80L50 24" style="stroke-width:1.2"/><path class="kus" d="M50 66 Q60 52 50 38"/><path class="kus" d="M66 40l8 8M74 40l-8 8"/>`,
  yan_etek: `<path class="cz dolu" d="M6 22H94V30H6Z"/><path class="cz" d="M10 30H90V72Z" style="fill:#f2b600"/><path class="cz ince" d="M6 80H94"/>
    <path class="kus" d="M90 52 Q80 60 90 72"/><path class="kus" d="M70 74V82"/><path class="kus dolu" d="M70 88 L66 81 L74 81Z"/>`,
  tampon: `<rect class="cz koyu" x="22" y="12" width="8" height="76"/>${[0, 1, 2, 3, 4, 5].map(k => `<rect class="cz" x="30" y="${14 + k * 12}" width="40" height="11" style="fill:#3a3d42"/>`).join('')}
    <path class="kus" d="M70 26 L60 30 L66 34 L56 40 L64 44 L70 46" style="fill:#fff"/><path class="kus" d="M70 62 L62 66 L70 70"/>`,
  teker_takozu: `<path class="cz" d="M30 82H72L70 76Q56 70 40 50H30Z" style="fill:#f2b600"/><path class="cz ince" d="M8 82H92"/><rect class="cz koyu" x="6" y="14" width="10" height="14"/>
    <path class="cz" d="M16 22 Q22 30 26 36" stroke-dasharray="4 3"/><path class="cz" d="M30 58 Q30 54 34 50" stroke-dasharray="4 3"/><path class="kus" d="M24 38 L32 46 M32 38 L24 46"/>`,
  trafik_isigi: `<rect class="cz koyu" x="34" y="10" width="32" height="76" rx="6"/><circle class="cz" cx="50" cy="32" r="10" style="fill:#e6e8ea"/><circle class="cz" cx="50" cy="64" r="10" style="fill:#2e8b3e"/>
    <path class="cz ince" d="M50 86V94"/><path class="kus" d="M42 24 L58 40 M58 24 L42 40"/><text class="olcu k" x="80" y="36">K</text>`,
  kumanda: `<rect class="cz dolu" x="26" y="10" width="48" height="80" rx="5"/><circle class="cz" cx="50" cy="26" r="9" style="fill:#c62828"/><circle class="cz" cx="50" cy="48" r="5" style="fill:#2e7d32"/><circle class="cz" cx="50" cy="62" r="5" style="fill:#fff"/>
    <circle class="cz koyu" cx="50" cy="76" r="5"/><path class="kus" d="M30 40 L38 48 L34 52 L42 60"/>`,
  acil_stop: `<circle class="cz" cx="50" cy="50" r="36" style="fill:#ffc107"/><circle class="cz koyu" cx="50" cy="50" r="22" style="fill:#c62828"/><circle class="cz ince" cx="50" cy="50" r="15"/><path class="kus" d="M22 22 L78 78"/>`,
  koruk: `<rect class="cz koyu" x="10" y="10" width="80" height="16"/><rect class="cz koyu" x="10" y="26" width="16" height="66"/><rect class="cz koyu" x="74" y="26" width="16" height="66"/>
    <rect class="cz dolu" x="26" y="26" width="48" height="66"/><path class="cz" d="M20 30V88M80 30V88" style="stroke:#f2b600;stroke-width:3"/><path class="kus" d="M77 40 L83 48 L78 54 L84 62"/>`,
  kenar_seridi: `<path class="cz ince" d="M6 70H94"/><rect class="cz" x="10" y="40" width="80" height="22" style="fill:#f2b600"/>${[0, 1, 2, 3, 4].map(k => `<path d="M${14 + k * 16} 62L${24 + k * 16} 40H${30 + k * 16}L${20 + k * 16} 62Z" fill="#22272b"/>`).join('')}
    <rect class="kus" x="54" y="36" width="34" height="30" stroke-dasharray="3 2.5" fill-opacity=".55" style="fill:#fff"/>`,
  kapasite_levhasi: `<rect class="cz" x="14" y="22" width="72" height="56" rx="3" style="fill:#fff"/><rect x="15.5" y="23.5" width="69" height="11" fill="#ffc107"/><text class="olcu" x="50" y="62" style="font-size:20px">6 t</text>
    <path class="kus" d="M22 74 L40 40 M38 76 L56 36 M54 76 L72 36" stroke-dasharray="3 2.5"/>`,
  kapi: `<rect class="cz dolu" x="14" y="12" width="72" height="80"/><path class="cz ince" d="M14 32H86M14 52H86M14 72H86"/>${[22, 38, 54, 70].map(x => `<rect class="cz" x="${x}" y="38" width="10" height="7" style="fill:#4f6475"/>`).join('')}
    <path class="kus" d="M30 80 Q42 72 54 80 Q48 86 30 80Z"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler: açık beton duvar ve döşeme, koyu asfalt, boyalı çelik plaka, sarı koruyucular, siyah kauçuk ----
function malzemeler(mat) {
  // Gözyaşı desenli sac (plaka ve dil) ve sarı-siyah zemin şeridi; tekrar sayısı yüzeye göre
  const desenDoku = tuvalDoku(256, 256, (c, w) => {
    c.fillStyle = '#56626e'; c.fillRect(0, 0, w, w)
    for (let r = 0; r < 8; r++) for (let k = 0; k < 9; k++) {
      const x = k * 32 + (r % 2) * 16, y = r * 32 + 16, a = (r + k) % 2 ? Math.PI / 4 : -Math.PI / 4
      c.fillStyle = '#3b444d'; c.beginPath(); c.ellipse(x + 1.5, y + 1.5, 11, 3.6, a, 0, Math.PI * 2); c.fill()
      c.fillStyle = '#8693a0'; c.beginPath(); c.ellipse(x, y, 11, 3.6, a, 0, Math.PI * 2); c.fill()
    }
  })
  const seritDoku = tuvalDoku(128, 128, (c, w) => {
    c.fillStyle = '#f5b301'; c.fillRect(0, 0, w, w); c.fillStyle = '#1f2226'
    for (let x = -w; x < w * 2; x += 64) { c.beginPath(); c.moveTo(x, w); c.lineTo(x + 32, w); c.lineTo(x + 32 + w, 0); c.lineTo(x + w, 0); c.fill() }
  })
  const tekrar = (doku, x, y) => { const d = doku.clone(); d.wrapS = d.wrapT = THREE.RepeatWrapping; d.repeat.set(x, y); d.needsUpdate = true; return d }
  return {
    duvar: mat('#e3e1db', 0, 0.92), beton: mat('#cfccc4', 0, 0.95), cukur: mat('#aeaba3', 0, 0.95), asfalt: mat('#4b4e53', 0, 0.95),
    celik: mat('#55606b', 0.5, 0.45), galvaniz: mat('#a9b0b7', 0.85, 0.35), krom: mat('#dfe3e8', 1, 0.15), koyu: mat('#2a2d31', 0.4, 0.5),
    sari: mat('#f2b600', 0.15, 0.45), lastik: mat('#18191b', 0, 0.85), kumas: mat('#2f3337', 0, 0.9), silindir: mat('#2f4a66', 0.45, 0.4),
    panel: mat('#eceef0', 0.35, 0.42), oluk: mat('#c3c8ce', 0.3, 0.5), cam: mat('#4f6475', 0.3, 0.12), kutu: mat('#d7dbe0', 0.2, 0.45),
    beyaz: mat('#f2f3f5', 0.1, 0.4), yesilDugme: mat('#2e7d32', 0.1, 0.4), mantar: mat('#c62828', 0.1, 0.3), motor: mat('#3b4a5a', 0.4, 0.45),
    lambaK: mat('#c62828', 0.1, 0.25, { emissive: '#5a0000', emissiveIntensity: 0.6 }), lambaY: mat('#2e8b3e', 0.1, 0.25, { emissive: '#0d3d16', emissiveIntensity: 0.6 }),
    desen: mat('#c4cad0', 0.3, 0.6, { map: tekrar(desenDoku, 6, 7) }), dilDesen: mat('#c4cad0', 0.3, 0.6, { map: tekrar(desenDoku, 6, 1.2) }),
    seritSol: mat('#ffffff', 0, 0.7, { map: tekrar(seritDoku, 1, 11) }), seritArka: mat('#ffffff', 0, 0.7, { map: tekrar(seritDoku, 13, 1) })
  }
}

const kt = (w, h, d) => new THREE.BoxGeometry(w, h, d)
// Kutu, iki köşesinden: [x0, y0, z0] – [x1, y1, z1]
const blok = ([x0, y0, z0], [x1, y1, z1], m) => mesh(kt(x1 - x0, y1 - y0, z1 - z0), m, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2])
function cubuk(a, b, r, m, seg = 10) {
  const A = V(...a), B = V(...b), L = A.distanceTo(B)
  const n = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, seg), m)
  n.position.copy(A).add(B).multiplyScalar(0.5)
  n.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())
  return n
}
const grup = (...n) => { const g = new THREE.Group(); g.add(...n); return g }

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi; lambalar kendi ışığını korur). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; ışıksızlara siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }

  // ---- Bina cephesi parçası: iki ayak, lento, kapı altındaki rampa duvarı (üstü plaka için 5 cm düşük) + yan çelik kenarlar ----
  ekle(null, blok([-2.2, 0, -0.25], [-1.3, 4.3, 0], M.duvar), blok([1.3, 0, -0.25], [2.2, 4.3, 0], M.duvar), blok([-1.3, 3.8, -0.25], [1.3, 4.3, 0], M.duvar),
    blok([-1.3, 0, -0.25], [1.3, DY - 0.05, 0], M.duvar), blok([-1.3, DY - 0.05, -0.25], [-1.0, DY, 0], M.celik), blok([1.0, DY - 0.05, -0.25], [1.3, DY, 0], M.celik))
  // Dışta asfalt, içte beton döşeme yükseltisi (sağ yanı çukur kenarında kesit: çukurun içi görünsün)
  ekle(null, blok([-2.2, 0, 0], [2.2, 0.03, 2.0], M.asfalt))
  ekle(null, blok([-2.2, 0, -2.55], [-CX, DY, -0.25], M.beton), blok([-CX, 0, -2.55], [CX, DY, PZ1 - 0.01], M.beton), blok([-CX, 0, PZ1 - 0.01], [CX, 0.6, -0.25], M.cukur))

  // ---- Köprü plakası: gözyaşı desenli üst yüz, alt kirişler, arka menteşe ----
  const PL = PZ0 - PZ1, PM = (PZ0 + PZ1) / 2
  ekle('kopru_plakasi', mesh(kt(2.0, 0.05, PL), M.celik, [0, DY - 0.025, PM]), mesh(new THREE.PlaneGeometry(2.0, PL).rotateX(-Math.PI / 2), M.desen, [0, DY + 0.0015, PM]),
    ...[-0.95, -0.65, -0.15, 0.15, 0.65, 0.95].map(x => mesh(kt(0.05, 0.09, PL - 0.1), M.celik, [x, DY - 0.095, PM])))
  ekle(null, cubuk([-1.0, DY - 0.03, PZ1], [1.0, DY - 0.03, PZ1], 0.025, M.koyu), blok([-CX, 0.6, PZ1 + 0.01], [CX, DY - 0.06, PZ1 + 0.08], M.celik))

  // ---- Dil (lip): plaka ön kenarındaki menteşe borusu + duvar yüzüne sarkık desenli dil; altta dil yuvaları ----
  ekle('dil', cubuk([-0.98, DY - 0.022, 0.0], [0.98, DY - 0.022, 0.0], 0.022, M.koyu, 14),
    mesh(kt(1.96, 0.38, 0.025), M.celik, [0, DY - 0.21, 0.022]), mesh(new THREE.PlaneGeometry(1.96, 0.38), M.dilDesen, [0, DY - 0.21, 0.0352]))
  for (const x of [-0.55, 0.55]) ekle(null, mesh(yb(0.12, 0.06, 0.07, 0.01), M.koyu, [x, DY - 0.43, 0.04]))

  // ---- Hidrolik: iki kaldırma silindiri (çukur tabanından plaka altına), dil silindiri, hidrolik ünite ve hortumlar ----
  function silindir(a, b, rg, rr) {
    const A = V(...a), B = V(...b), O = A.clone().lerp(B, 0.58).toArray()
    const bilezik = cubuk(A.clone().lerp(B, 0.56).toArray(), O, rg + 0.008, M.koyu, 16) // rot contası bileziği
    return [cubuk(a, O, rg, M.silindir, 16), bilezik, cubuk(O, b, rr, M.krom, 12), mesh(kt(0.08, 0.06, 0.08), M.koyu, a), mesh(kt(0.07, 0.05, 0.07), M.koyu, b)]
  }
  const ANA = x => [[x, 0.66, -1.95], [x, DY - 0.15, -0.95]]
  ekle('silindir', ...silindir(...ANA(-0.42), 0.055, 0.025), ...silindir(...ANA(0.42), 0.055, 0.025), ...silindir([0, DY - 0.16, -0.75], [0, DY - 0.1, -0.1], 0.035, 0.018))
  ekle(null, mesh(yb(0.36, 0.3, 0.26, 0.02), M.silindir, [-0.55, 0.75, -2.05]), cubuk([-0.55, 0.9, -2.05], [-0.55, 1.0, -2.05], 0.06, M.motor, 14),
    cubuk([-0.42, 0.68, -2.0], [-0.42, 0.68, -1.95], 0.012, M.lastik), cubuk([-0.37, 0.66, -2.0], [0.42, 0.66, -1.98], 0.009, M.lastik))

  // ---- Bakım desteği (servis çubuğu): çukur tabanında ön mafsala bağlı, yatık duran sarı çubuk + dayama takozu ----
  ekle('bakim_destegi', cubuk([0.75, 0.66, -0.45], [0.75, 0.73, -1.35], 0.028, M.sari, 12), mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 12), M.koyu, [0.75, 0.735, -1.36], [Math.PI / 2 - 0.08, 0, 0]))
  ekle(null, mesh(kt(0.1, 0.08, 0.08), M.koyu, [0.75, 0.64, -0.45]), mesh(kt(0.1, 0.1, 0.06), M.koyu, [0.75, 0.65, -1.3]))

  // ---- Yan etekler (ayak sıkışma koruyucu): plaka iki yanında, önde derin arkada sivri üçgen sac ----
  const etek = new THREE.Shape([new THREE.Vector2(PZ1 + 0.04, DY - 0.05), new THREE.Vector2(PZ0 - 0.03, DY - 0.05), new THREE.Vector2(PZ0 - 0.03, DY - 0.27)])
  const etekGeo = new THREE.ExtrudeGeometry(etek, { depth: 0.008, bevelEnabled: false }).rotateY(-Math.PI / 2)
  for (const s of [-1, 1]) ekle('yan_etek', mesh(etekGeo, M.sari, [s * 0.995 + 0.004, 0, 0]))

  // ---- Kenar şeritleri: çukurun sol ve arka kenarında sarı-siyah zemin şeridi ----
  ekle('kenar_seridi', mesh(new THREE.PlaneGeometry(0.18, 2.05).rotateX(-Math.PI / 2), M.seritSol, [-1.16, DY + 0.002, -1.3]),
    mesh(new THREE.PlaneGeometry(2.3, 0.18).rotateX(-Math.PI / 2), M.seritArka, [-0.1, DY + 0.002, -2.46]))

  // ---- Kauçuk rampa tamponları: duvar dış yüzünde, kapı ağzının iki yanında; çelik sırt plakası + katmanlı kauçuk ----
  for (const s of [-1, 1]) {
    const kat = [0, 1, 2, 3, 4, 5].map(k => mesh(kt(0.2, 0.065, 0.1), M.lastik, [s * 1.2, 0.73 + k * 0.074, 0.06]))
    ekle('tampon', mesh(kt(0.24, 0.47, 0.012), M.celik, [s * 1.2, 0.92, 0.006]), ...kat,
      ...[0.71, 1.13].map(y => mesh(kt(0.22, 0.012, 0.115), M.celik, [s * 1.2, y, 0.06])))
  }

  // ---- Tekerlek kılavuzları (sarı boru, asfalta ayaklı) ----
  for (const s of [-1, 1]) {
    const yol = new THREE.CatmullRomCurve3([V(s * 1.45, 0.24, 0.25), V(s * 1.45, 0.24, 1.25), V(s * 1.52, 0.24, 1.6), V(s * 1.68, 0.24, 1.9)])
    ekle(null, new THREE.Mesh(new THREE.TubeGeometry(yol, 30, 0.04, 10), M.sari), ...[0.3, 0.8, 1.3, 1.85].map(z => { const p = yol.getPoint((z - 0.25) / 1.7); return cubuk([p.x, 0.03, z], [p.x, 0.22, z], 0.03, M.sari) }))
  }

  // ---- Tekerlek takozu (sarı kama, tutma halkası) + duvardaki halkaya zincir ----
  const kama = new THREE.Shape()
  kama.moveTo(0, 0); kama.lineTo(0.34, 0); kama.lineTo(0.33, 0.025); kama.quadraticCurveTo(0.16, 0.06, 0.03, 0.2); kama.lineTo(0, 0.2); kama.lineTo(0, 0)
  const kamaGeo = new THREE.ExtrudeGeometry(kama, { depth: 0.2, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 }).translate(0, 0, -0.1).rotateY(Math.PI / 2)
  const TK = [-1.05, 0.03, 1.56] // takozun arka (dik) yüzü
  const zincirYolu = new THREE.QuadraticBezierCurve3(V(-1.85, 0.45, 0.03), V(-1.55, 0.03, 0.9), V(TK[0], 0.2, TK[2] + 0.03))
  const halkalar = Array.from({ length: 26 }, (_, i) => {
    const t = i / 25, tan = zincirYolu.getTangent(t), n = mesh(new THREE.TorusGeometry(0.016, 0.005, 5, 10).scale(1.5, 1, 1), M.galvaniz, zincirYolu.getPoint(t).toArray())
    n.quaternion.setFromAxisAngle(tan, i % 2 ? Math.PI / 2 : 0).multiply(new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), tan)); return n
  })
  ekle('teker_takozu', mesh(kamaGeo, M.sari, TK), mesh(new THREE.TorusGeometry(0.04, 0.009, 6, 16), M.koyu, [TK[0], 0.18, TK[2] + 0.02]), ...halkalar)
  ekle(null, mesh(kt(0.08, 0.08, 0.01), M.celik, [-1.85, 0.45, 0.005]), mesh(new THREE.TorusGeometry(0.025, 0.007, 6, 14), M.galvaniz, [-1.85, 0.45, 0.025], [Math.PI / 2, 0, 0]))

  // ---- Körük (rampa barınağı): kapı ağzı çevresinde iki yan yastık, üst başlık ve sarkan perde, sarı kılavuz şeritler ----
  ekle('koruk', ...[-1, 1].flatMap(s => [blok([s < 0 ? -1.65 : 1.3, DY, 0], [s < 0 ? -1.3 : 1.65, 3.85, 0.58], M.kumas), mesh(kt(0.06, 2.55, 0.01), M.sari, [s * 1.37, 2.52, 0.585])]),
    blok([-1.65, 3.85, 0], [1.65, 4.2, 0.64], M.kumas), blok([-1.3, 3.3, 0.6], [1.3, 3.85, 0.62], M.kumas), mesh(kt(2.6, 0.05, 0.01), M.sari, [0, 3.35, 0.625]))

  // ---- Seksiyonel kapı (kapalı, içte duvar yüzüne monte): 4 panel, oluklar, pencere sırası, dikey raylar, alt fitil ----
  const KZ = -0.3
  ekle('kapi', ...[0, 1, 2, 3].flatMap(k => { const y = DY + 0.33 + k * 0.66; return [mesh(yb(2.8, 0.654, 0.045, 0.012), M.panel, [0, y, KZ]), ...[-1, 1].flatMap(z => [-0.16, 0.16].map(dy => mesh(kt(2.76, 0.01, 0.006), M.oluk, [0, y + dy, KZ + z * 0.0235])))] }),
    ...[-0.9, -0.3, 0.3, 0.9].map(x => mesh(yb(0.42, 0.2, 0.05, 0.005), M.cam, [x, DY + 0.33 + 2 * 0.66, KZ])),
    ...[-1, 1].map(s => mesh(kt(0.06, 2.75, 0.08), M.galvaniz, [s * 1.44, DY + 1.375, KZ - 0.02])), mesh(kt(2.8, 0.02, 0.05), M.lastik, [0, DY + 0.01, KZ]))

  // ---- Trafik ışıkları: dışta sağ ayakta (sürücüye), içte sol ayakta (forklifte); kırmızı üstte, yeşil altta, siperlikli ----
  function isik(x, y, z, iceri) {
    const g = new THREE.Group(); g.position.set(x, y, z); if (iceri) g.rotation.y = Math.PI
    g.add(mesh(kt(0.06, 0.06, 0.04), M.koyu, [0, 0, 0.02]), mesh(yb(0.17, 0.36, 0.1, 0.015), M.koyu, [0, 0, 0.09]))
    for (const [dy, m] of [[0.085, M.lambaK], [-0.085, M.lambaY]]) g.add(mesh(new THREE.CircleGeometry(0.05, 20), m, [0, dy, 0.141]),
      mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.06, 16, 1, true, -Math.PI / 2, Math.PI), M.koyu, [0, dy + 0.005, 0.17], [Math.PI / 2, 0, 0]))
    return g
  }
  ekle('trafik_isigi', isik(1.93, 2.1, 0, false), isik(-1.9, 3.05, -0.25, true))

  // ---- Kumanda kutusu (içte sol ayakta): yukarı / dil / aşağı butonları, kablo kanalı; üstte acil stop ----
  const kumanda = grup(mesh(yb(0.26, 0.38, 0.12, 0.02), M.kutu), ...[[0.0, M.yesilDugme], [-0.06, M.beyaz], [-0.12, M.koyu]].map(([dy, m]) => mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.015, 14), m, [0, dy, 0.065], [Math.PI / 2, 0, 0])))
  kumanda.position.set(-1.9, 2.35, -0.31); kumanda.rotation.y = Math.PI
  ekle('kumanda', kumanda)
  const acil = grup(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.008, 20), M.sari, [0, 0, 0.064], [Math.PI / 2, 0, 0]), mesh(new THREE.CylinderGeometry(0.033, 0.028, 0.03, 20), M.mantar, [0, 0, 0.082], [Math.PI / 2, 0, 0]))
  acil.position.set(-1.9, 2.46, -0.31); acil.rotation.y = Math.PI
  ekle('acil_stop', acil)
  ekle(null, cubuk([-1.9, 2.16, -0.27], [-1.9, DY, -0.27], 0.012, M.oluk))

  // ---- Kapasite levhası ve periyodik kontrol etiketi (içte sol ayak yüzünde) ----
  const levhaDoku = tuvalDoku(300, 210, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffc107'; c.fillRect(0, 0, w, 50)
    c.strokeStyle = '#22272b'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 26px Segoe UI, Arial'; c.fillText('YÜKLEME RAMPASI YR-2', w / 2, 36)
    c.font = '900 84px Segoe UI, Arial'; c.fillText('6 t', w / 2, 140); c.font = '600 22px Segoe UI, Arial'; c.fillText('Azami dinamik kapasite', w / 2, 184)
  })
  ekle('kapasite_levhasi', mesh(new THREE.PlaneGeometry(0.26, 0.182), new THREE.MeshStandardMaterial({ map: levhaDoku, roughness: 0.5 }), [-1.5, 2.45, -0.252], [0, Math.PI, 0]))
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.065, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [-1.5, 2.12, -0.252], [0, Math.PI, 0]))
}

export default {
  ADLAR: MODEL_PARCALARI['yukleme-rampasi'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 5, platform: { r: [3.35, 3.4], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
