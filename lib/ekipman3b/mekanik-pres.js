// Mekanik (eksantrik) pres MP-2, 80 t, C gövdeli 3B bulgu görünümü (sahne: sahne.js).
// Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\mekanik-pres-bulgu-3b.html.
// Model: C gövdenin ağzı öne (+z), volan sağda (+x), kavrama-fren solda, motor arkada; y yukarı; ölçüler metre.
// Taslaktan farkı: model taslakta da kusursuzdu (volan kapağının sekiz cıvatası yerinde, pedal kapağı tam). Volan kapağındaki dairesel tel ızgara
// gölgelendirici kırpması yerine daire geometrisiyle çizilir (sahne.js malzemeyi kopyalayınca kırpma kaybolurdu).
// Bir anahtar parçanın bütün örneklerini kapsar (iki acil stop: gövdede ve iki el ünitesinde; iki ışık perdesi sütunu; iki yan ve arka koruyucu).
// Kart çizimleri taslaktan; kusur işareti olmayanlara aynı üslupta kırmızı kusur eklendi. Acil stop ve pedal noktası yüzeye alındı.
// Taslaktaki tür ayarları korunur: ilk açı sahne.js'inki (36°), yuvarlak platform ölçeksiz, arka kuralı noktanın yüzüne göre, seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const VO = { x: 0.6, y: 2.08, z: -0.3 } // krank mili / volan ekseni
const MO = { y: 2.3, z: -0.98 } // motor ekseni
const EL = { z: 1.05, y: 0.98 } // iki el kumanda ünitesi
const PZ = -0.48 // kumanda panosu
const kd = V(0, VO.y - MO.y, VO.z - MO.z).normalize(), kU = 0.45 // kayış koruyucu ekseni (motor kasnağından volana)

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan (pedal ve acil stop noktası yüzeye alındı).
const NOKTA = {
  isik_perdesi: [0.5, 1.5, 0.655], iki_el_kumanda: [-0.19, 1.07, 1.05], kavrama_fren: [-0.645, 2.16, -0.24], volan_koruyucu: [0.735, 2.43, -0.12],
  ayak_pedali: [0.55, 0.1905, 0.94], acil_stop: [-0.25, 1.95, 0.588], govde: [-0.1, 0.6, 0.516], ankraj: [0.52, 0.0505, 0.395], kalip: [0.15, 1.085, 0.351],
  koc: [0.15, 1.52, 0.361], volan: [0.65, 1.716, -0.09], motor: [-0.08, MO.y + 0.14, MO.z], kayis_koruyucu: [0.671, MO.y + kd.y * (kU / 2 - 0.2), MO.z + kd.z * (kU / 2 - 0.2)],
  yan_koruyucu: [0.483, 1.72, 0.15], kumanda_panosu: [-0.556, 1.15, PZ - 0.07], mod_secici: [-0.557, 1.45, PZ - 0.02], emniyet_takozu: [-0.486, 0.6, 0.2],
  isim_plakasi: [-0.08, 2.17, 0.521], pk_etiketi: [0.24, 2.2, 0.517], uyari_levhasi: [0.22, 1.93, 0.517]
}
// Arka kuralı: kamera noktanın baktığı yüzün (YON; yoksa ön yüz +z) gerisindeyse nokta arkada.
const YON = {
  iki_el_kumanda: [0, 1, 0], kavrama_fren: [-1, 0, 0], volan_koruyucu: [1, 0, 0], ayak_pedali: [0, 1, 1], ankraj: [1, 0, 1], volan: [1, 0, 0], motor: [0, 1, -1],
  kayis_koruyucu: [1, 0, 0], yan_koruyucu: [1, 0, 0], kumanda_panosu: [-1, 0, 0], mod_secici: [-1, 0, 0], emniyet_takozu: [-1, 0, 1]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı) ----
const sari = 'style="fill:#ffe08a"'
const solgun = (x, y, w, h) => `<rect class="kus" x="${x}" y="${y}" width="${w}" height="${h}" stroke-dasharray="3 2.5" fill-opacity=".55" style="fill:#fff"/>` // solmuş / okunmayan bölüm
const CIZIM = {
  govde: `<path class="cz dolu" style="fill:#c5d3c9" d="M26 10H74V36H50V62H74V90H26Z"/><path class="cz ince" d="M34 18V82"/><path class="kus" d="M50 62 L46 67 L50 71 L45 78"/>`,
  ankraj: `<path class="cz ince" d="M8 82H92"/>${[16, 30, 44, 58, 72, 86].map(x => `<path class="cz ince" d="M${x} 82l-6 8"/>`).join('')}<rect class="cz dolu" x="16" y="72" width="68" height="10"/>
    <rect class="cz" x="22" y="30" width="30" height="42" style="fill:#c5d3c9"/><path class="cz" d="M68 44V72"/><rect class="cz koyu" x="60" y="60" width="16" height="12"/>
    <path class="kus" d="M57 54 Q68 46 79 54"/><path class="kus dolu" d="M80 55 L79 48 L74 52Z"/>`,
  volan: `<circle class="cz" cx="50" cy="50" r="36" style="stroke-width:6"/>${[0, 72, 144, 216, 288].map(a => `<path class="cz" d="M50 50L${(50 + 33 * Math.sin(a * Math.PI / 180)).toFixed(1)} ${(50 - 33 * Math.cos(a * Math.PI / 180)).toFixed(1)}"/>`).join('')}<circle class="cz koyu" cx="50" cy="50" r="9"/>
    <path class="kus" d="M80 19 L74 25 L78 28 L71 35"/>`,
  volan_koruyucu: `<circle class="cz dolu" ${sari} cx="50" cy="50" r="38"/><circle class="cz kesik" cx="50" cy="50" r="27"/><circle class="cz ince" cx="50" cy="50" r="31"/>
    ${[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => { const x = (50 + 34.5 * Math.sin(a * Math.PI / 180)).toFixed(1), y = (50 - 34.5 * Math.cos(a * Math.PI / 180)).toFixed(1); return i === 1 || i === 2 ? `<circle class="kus" cx="${x}" cy="${y}" r="4" stroke-dasharray="2 2"/>` : `<circle class="cz koyu" cx="${x}" cy="${y}" r="2.6"/>` }).join('')}
    <path class="kus" d="M92 30l-4 5 4 5-4 5 4 5-4 5"/>`,
  kayis_koruyucu: `<rect class="cz dolu" ${sari} x="10" y="34" width="80" height="32" rx="16"/><circle class="cz kesik" cx="26" cy="50" r="7"/><circle class="cz kesik" cx="72" cy="50" r="12"/><path class="cz kesik" d="M26 43L72 38M26 57L72 62"/>
    <rect class="kus" x="38" y="38" width="18" height="24" rx="3" stroke-dasharray="3 2"/>`,
  motor: `<rect class="cz dolu" style="fill:#b8c4d2" x="20" y="32" width="50" height="36" rx="4"/>${[30, 40, 50, 60].map(x => `<path class="cz ince" d="M${x} 32V68"/>`).join('')}<rect class="cz koyu" x="36" y="22" width="16" height="10"/>
    <path class="cz" d="M70 50H90"/><rect class="cz koyu" x="12" y="36" width="8" height="28"/><path class="cz" d="M22 68L18 78H72L68 68"/>
    <path class="kus" d="M58 28 Q62 22 58 16 M66 28 Q70 22 66 16"/>`,
  kavrama_fren: `<circle class="cz dolu" cx="50" cy="50" r="28"/><circle class="cz koyu" cx="50" cy="50" r="8"/><circle class="cz kesik" cx="50" cy="50" r="20"/>
    <rect class="cz koyu" x="12" y="38" width="10" height="24"/><rect class="kus" x="79" y="40" width="5" height="20"/><path class="kus" d="M86 38V62"/>
    <text class="olcu k" x="50" y="94">260 ms</text>`,
  koc: `<rect class="cz koyu" x="18" y="10" width="64" height="12"/><rect class="cz dolu" x="28" y="22" width="44" height="48"/><rect class="cz koyu" x="22" y="22" width="6" height="48"/><rect class="cz koyu" x="72" y="22" width="6" height="48"/>
    <path class="cz ince" d="M50 74V90M44 84L50 90L56 84"/><path class="kus" d="M18 30 V62 M82 30 V62"/>`,
  kalip: `<rect class="cz koyu" x="14" y="14" width="72" height="10"/><rect class="cz dolu" x="32" y="24" width="36" height="14"/><rect class="cz dolu" x="26" y="56" width="48" height="16"/><rect class="cz koyu" x="14" y="72" width="72" height="10"/>
    <path class="cz ince" d="M20 24V72M80 24V72"/><path class="kus" d="M52 24 L48 29 L53 33 L49 38"/>`,
  isik_perdesi: `<rect class="cz" style="fill:#f5c000" x="16" y="12" width="10" height="76" rx="2"/><rect class="cz" style="fill:#f5c000" x="74" y="12" width="10" height="76" rx="2"/>
    ${[24, 36, 48, 60, 72].map(y => `<path class="cz kesik" d="M26 ${y}H74"/>`).join('')}<path class="kus" d="M42 40L58 56M58 40L42 56"/><path class="kus" d="M21 88 Q50 100 79 88"/>`,
  iki_el_kumanda: `<rect class="cz dolu" x="12" y="40" width="76" height="20" rx="3"/><circle class="cz" cx="30" cy="40" r="8" style="fill:#2e9d48"/><circle class="cz" cx="70" cy="40" r="8" style="fill:#2e9d48"/>
    <rect class="cz koyu" x="46" y="60" width="8" height="26"/><path class="cz" d="M32 88H68"/><rect class="kus dolu" x="17" y="35" width="26" height="9" transform="rotate(-22 30 40)" opacity=".9"/>`,
  ayak_pedali: `<rect class="cz koyu" x="16" y="74" width="68" height="10"/><path class="cz dolu" d="M30 72L70 62V68L30 74Z"/>
    <path class="cz dolu" ${sari} d="M14 74V36H50L46 46L54 52L48 60"/><path class="cz dolu" ${sari} d="M58 36H86V74"/><path class="kus" d="M50 36L46 46L54 52L48 60M58 36L54 44L62 50"/>`,
  acil_stop: `<rect class="cz dolu" x="26" y="64" width="48" height="24" rx="3"/><rect class="cz" x="44" y="48" width="12" height="16" style="fill:#cfd3d8"/><path class="cz koyu" d="M24 48 Q50 24 76 48Z"/>
    <path class="kus" d="M50 6V16"/><path class="kus dolu" d="M44 15 L56 15 L50 23Z"/><path class="kus" d="M80 62 L90 72 M90 62 L80 72"/>`,
  kumanda_panosu: `<rect class="cz dolu" x="22" y="10" width="56" height="80" rx="3"/><path class="cz ince" d="M26 14H74V86H26Z"/><rect class="cz koyu" x="66" y="44" width="5" height="14"/>
    <circle class="cz" cx="38" cy="24" r="4" style="fill:#2e9d48"/><circle class="cz" cx="52" cy="24" r="4" style="fill:#c62828"/><circle class="cz" cx="42" cy="44" r="8" style="fill:#fff"/>
    <path class="kus" d="M78 14 L88 20 V80 L78 86"/>`,
  mod_secici: `<circle class="cz" cx="50" cy="52" r="34" style="fill:#fff"/><text class="olcu" x="28" y="36">TEK</text><text class="olcu" x="74" y="36">SÜR.</text><text class="olcu" x="50" y="82">0</text>
    <circle class="cz koyu" cx="50" cy="52" r="10"/><path class="cz" d="M50 52L34 38" style="stroke-width:4"/><path class="kus" d="M50 52L66 38" stroke-dasharray="3 2.5"/>`,
  yan_koruyucu: `<rect class="cz" x="14" y="16" width="72" height="68" style="stroke:#c9a000;stroke-width:4"/>${[26, 38, 50, 62, 74].map(v => `<path class="cz ince" d="M${v} 16V84M14 ${v + 4}H86"/>`).join('')}
    <path class="kus" d="M50 34 Q63 29 70 41 Q65 56 52 53 Q43 46 50 34Z"/>`,
  emniyet_takozu: `<path class="cz" d="M50 8V16"/><circle class="cz ince" cx="50" cy="20" r="4"/><circle class="cz ince" cx="50" cy="27" r="4"/>
    <rect class="cz" x="36" y="32" width="28" height="58" style="fill:#ffc107"/>${[40, 54, 68].map(y => `<path d="M37 ${y + 8}L63 ${y}V${y + 6}L37 ${y + 14}Z" fill="#1b1b1b"/>`).join('')}
    <path class="kus" d="M64 44 L58 50 L63 55 L57 62"/>`,
  uyari_levhasi: `<path class="cz" d="M50 12L90 84H10Z" style="fill:#ffc107"/><rect x="40" y="36" width="20" height="7" fill="#111"/><path d="M42 43H58L50 52Z" fill="#111"/><rect x="32" y="68" width="36" height="6" fill="#111"/><ellipse cx="50" cy="62" rx="10" ry="5" fill="#111"/>
    ${solgun(48, 52, 22, 28)}`,
  isim_plakasi: `<rect class="cz dolu" x="10" y="28" width="80" height="44" rx="3"/>${[[18, 32], [82, 32], [18, 68], [82, 68]].map(([x, y]) => `<circle class="cz ince" cx="${x}" cy="${y}" r="1.6"/>`).join('')}
    <text class="olcu" x="50" y="44">MP-2</text><text class="olcu" x="50" y="58">80 t</text>${solgun(54, 34, 30, 32)}`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler: yeşil-gri döküm gövde, çelik koç/kalıp, sarı koruyucular ----
function malzemeler(mat) {
  return {
    govde: mat('#7a8f82', 0.25, 0.55), koyu: mat('#2a2c30', 0.3, 0.6), celik: mat('#8e959c', 0.7, 0.35), tabla: mat('#4b5157', 0.6, 0.45), kalip: mat('#aab0b7', 0.8, 0.3),
    krom: mat('#dfe3e8', 1, 0.15), siyah: mat('#151618', 0.1, 0.65), volan: mat('#3a3f44', 0.5, 0.45), fren: mat('#4a5056', 0.5, 0.45), pano: mat('#d9dcdf', 0.2, 0.5),
    sariBoya: mat('#f2c200', 0.15, 0.4), sariCift: mat('#f2c200', 0.15, 0.4, { side: THREE.DoubleSide }), perde: mat('#f5c000', 0.15, 0.4), lens: mat('#1d2126', 0.3, 0.2), kablo: mat('#33363b', 0, 0.7),
    stop: mat('#c62828', 0.1, 0.3, { emissive: '#7f0000', emissiveIntensity: 0.3 }), yesil: mat('#2e9d48', 0.1, 0.4, { emissive: '#1b5e20', emissiveIntensity: 0.4 }),
    motor: mat('#5a6f86', 0.4, 0.45)
  }
}

function cubuk(a, b, r, m, k = 12) {
  const A = V(...a), B = V(...b), L = A.distanceTo(B)
  const n = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, k), m)
  n.position.copy(A).add(B).multiplyScalar(0.5)
  n.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())
  return n
}
const boru = (noktalar, r, m, parca = 40) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(noktalar.map(p => V(...p))), parca, r, 8), m)
const XEKSEN = [0, 0, Math.PI / 2], ZEKSEN = [Math.PI / 2, 0, 0], YUKARI = [0, 0, 0]
const levha = (doku, w, h, poz, don, ek = {}) => mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.5, ...ek }), poz, don)
// Izgara çerçevesi (kare boru): düzlemde dört kenar, yerel +z'ye bakan çerçeve
function cerceve(w, h, t, m) {
  const g = new THREE.Group()
  g.add(mesh(new THREE.BoxGeometry(w, t, t), m, [0, h / 2, 0]), mesh(new THREE.BoxGeometry(w, t, t), m, [0, -h / 2, 0]), mesh(new THREE.BoxGeometry(t, h, t), m, [w / 2, 0, 0]), mesh(new THREE.BoxGeometry(t, h, t), m, [-w / 2, 0, 0]))
  return g
}
const yerlestirG = (g, [x, y, z], ry = 0) => { g.position.set(x, y, z); g.rotation.y = ry; return g }

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; ışıksızlara siyah ışık verilir.
  // Tel ızgara gölge vermez (taslaktaki gibi; sahne.js yalnız saydam malzemenin gölgesini kapatır).
  const ekle = (ad, ...n) => {
    ekleSahne(ad, ...n)
    for (const x of n) x.traverse(m => {
      if (!m.isMesh) return
      if (m.userData.golgesiz) m.castShadow = false
      if (ad && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0)
    })
  }
  // Tel ızgara: kesik dokulu düzlem (w x h, yerel +z'ye bakar; daire için geometri verilir)
  const izgaraDoku = tuvalDoku(64, 64, (c) => { c.strokeStyle = '#ffffff'; c.lineWidth = 14; c.strokeRect(0, 0, 64, 64) })
  izgaraDoku.wrapS = izgaraDoku.wrapT = THREE.RepeatWrapping
  izgaraDoku.generateMipmaps = false; izgaraDoku.minFilter = THREE.LinearFilter // uzaktan bakınca teller saydamlaşıp kaybolmasın
  function izgara(w, h, poz, don, ara = 0.05, geo = new THREE.PlaneGeometry(w, h)) {
    const d = izgaraDoku.clone(); d.repeat.set(w / ara, h / ara); d.needsUpdate = true
    const n = mesh(geo, new THREE.MeshStandardMaterial({ map: d, color: '#8f969d', metalness: 0.6, roughness: 0.4, alphaTest: 0.5, side: THREE.DoubleSide }), poz, don)
    n.userData.golgesiz = true
    return n
  }

  // ---- Gövde: C biçimli döküm (yandan bakınca C, ağız öne), dört ayak ----
  // Kesit z-y düzleminde çizilir, x boyunca 0.8 m çekilir (pah 1.5 cm: ağız iç yüzleri 0.015 içeri gelir)
  const cKesit = new THREE.Shape([[-0.75, 0.1], [0.5, 0.1], [0.5, 0.95], [-0.16, 0.95], [-0.22, 1.01], [-0.22, 1.69], [-0.16, 1.75], [0.5, 1.75], [0.5, 2.38], [-0.75, 2.38]].map(([z, y]) => new THREE.Vector2(z, y)))
  const cGeo = new THREE.ExtrudeGeometry(cKesit, { depth: 0.8, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 }).translate(0, 0, -0.4)
  const AYAKLAR = [[-0.3, -0.62], [0.3, -0.62], [-0.3, 0.38], [0.3, 0.38]]
  ekle('govde', mesh(cGeo, M.govde, [0, 0, 0], [0, -Math.PI / 2, 0]),
    ...AYAKLAR.map(([x, z]) => mesh(yb(0.22, 0.1, 0.22, 0.01), M.govde, [x, 0.05, z])),
    ...[-1, 1].map(s => mesh(yb(0.02, 1.9, 0.08, 0.008), M.govde, [s * 0.425, 1.3, -0.62]))) // yan nervürler
  // Ankraj: her ayağın dışında taban plakası, saplama ve somun
  ekle('ankraj', ...AYAKLAR.flatMap(([x, z]) => { const s = Math.sign(x); return [
    mesh(yb(0.3, 0.02, 0.16, 0.005), M.tabla, [s * 0.43, 0.01, z]),
    mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 6), M.krom, [s * 0.52, 0.035, z]),
    mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 10), M.krom, [s * 0.52, 0.055, z])] }))

  // ---- Alt tabla (bolster, T kanallı) ----
  ekle(null, mesh(yb(0.86, 0.09, 0.68, 0.01), M.tabla, [0, 1.01, 0.14]),
    ...[-0.18, 0.18].map(x => mesh(new THREE.BoxGeometry(0.03, 0.005, 0.68), M.siyah, [x, 1.0575, 0.14])))

  // ---- Kalıp: alt kalıp tablası + dişi, üst kalıp tablası + zımba, dört kılavuz kolon ----
  ekle('kalip', mesh(yb(0.6, 0.06, 0.42, 0.006), M.tabla, [0, 1.085, 0.14]), mesh(yb(0.36, 0.09, 0.26, 0.006), M.kalip, [0, 1.16, 0.14]),
    mesh(yb(0.6, 0.06, 0.42, 0.006), M.tabla, [0, 1.39, 0.14]), mesh(yb(0.3, 0.07, 0.2, 0.006), M.kalip, [0, 1.325, 0.14]),
    ...[[-0.25, -0.03], [0.25, -0.03], [-0.25, 0.31], [0.25, 0.31]].flatMap(([x, z]) => [mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.29, 12), M.krom, [x, 1.26, z]),
      mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 12), M.kalip, [x, 1.335, z])]))

  // ---- Koç (slide): kafa altına asılı, iki yanda kızak (gib) ----
  ekle('koc', mesh(yb(0.5, 0.315, 0.44, 0.01), M.celik, [0, 1.5775, 0.14]),
    ...[-1, 1].map(s => mesh(yb(0.05, 0.315, 0.1, 0.006), M.koyu, [s * 0.275, 1.5775, 0.14])),
    mesh(yb(0.2, 0.05, 0.02, 0.005), M.koyu, [0, 1.62, 0.365]))

  // ---- Volan (sağ yan, krank milinin ucunda): jant, kollar, göbek ----
  ekle(null, mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 14), M.celik, [0.49, VO.y, VO.z], XEKSEN))
  ekle('volan', mesh(new THREE.TorusGeometry(0.42, 0.05, 8, 36), M.volan, [VO.x, VO.y, VO.z], [0, Math.PI / 2, 0]),
    mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.16, 18), M.volan, [VO.x, VO.y, VO.z], XEKSEN),
    ...Array.from({ length: 5 }, (_, i) => { const a = i * Math.PI * 2 / 5; return cubuk([VO.x, VO.y + Math.sin(a) * 0.08, VO.z + Math.cos(a) * 0.08], [VO.x, VO.y + Math.sin(a) * 0.4, VO.z + Math.cos(a) * 0.4], 0.025, M.volan, 8) }))
  // Volan koruyucu kapağı (kapalı muhafaza): sarı kuşak, iç yan kapak, dış yüzde dairesel tel ızgara + sekiz cıvatalı çember
  ekle('volan_koruyucu', mesh(new THREE.CylinderGeometry(0.53, 0.53, 0.23, 40, 1, true), M.sariCift, [0.605, VO.y, VO.z], XEKSEN),
    mesh(new THREE.RingGeometry(0.07, 0.53, 40), M.sariCift, [0.49, VO.y, VO.z], [0, Math.PI / 2, 0]),
    izgara(0.94, 0.94, [0.72, VO.y, VO.z], [0, Math.PI / 2, 0], 0.06, new THREE.CircleGeometry(0.47, 48)),
    mesh(new THREE.RingGeometry(0.46, 0.535, 40), M.sariCift, [0.722, VO.y, VO.z], [0, Math.PI / 2, 0]),
    ...Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + 0.2; return mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.016, 6), M.krom, [0.73, VO.y + Math.sin(a) * 0.5, VO.z + Math.cos(a) * 0.5], XEKSEN) }))

  // ---- Motor (arkada, raf üstünde) + kayış koruyucu (motor kasnağından volana) ----
  ekle(null, mesh(yb(0.5, 0.03, 0.38, 0.006), M.govde, [0.025, 2.145, -0.95]),
    ...[-0.18, 0.22].map(x => cubuk([x, 2.13, -1.12], [x, 1.85, -0.77], 0.016, M.govde, 8)))
  ekle('motor', mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 24), M.motor, [0.03, MO.y, MO.z], XEKSEN),
    ...[-0.12, -0.04, 0.04, 0.12, 0.2].map(x => mesh(new THREE.CylinderGeometry(0.148, 0.148, 0.018, 24), M.motor, [x, MO.y, MO.z], XEKSEN)),
    mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 24), M.koyu, [-0.22, MO.y, MO.z], XEKSEN),
    mesh(yb(0.12, 0.07, 0.12, 0.01), M.motor, [0.05, MO.y + 0.17, MO.z]),
    mesh(yb(0.36, 0.03, 0.26, 0.006), M.motor, [0.03, 2.175, MO.z]),
    mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.36, 10), M.krom, [0.42, MO.y, MO.z], XEKSEN))
  ekle('kayis_koruyucu', mesh(yb(0.14, 0.26, kU + 0.26, 0.06), M.sariBoya, [0.6, MO.y + kd.y * kU / 2, MO.z + kd.z * kU / 2], [Math.atan2(-kd.y, kd.z), 0, 0]))

  // ---- Kavrama-fren ünitesi (sol yan, krank milinin öbür ucu): gövde, kapak, döner hava bağlantısı, valf ----
  ekle('kavrama_fren', mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.17, 30), M.fren, [-0.505, VO.y, VO.z], XEKSEN),
    ...Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 6), M.krom, [-0.595, VO.y + Math.sin(a) * 0.175, VO.z + Math.cos(a) * 0.175], XEKSEN) }),
    mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 30), M.celik, [-0.61, VO.y, VO.z], XEKSEN),
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 12), M.krom, [-0.66, VO.y, VO.z], XEKSEN),
    boru([[-0.69, VO.y, VO.z], [-0.72, VO.y - 0.1, VO.z - 0.08], [-0.6, 1.88, -0.55], [-0.47, 1.85, -0.58]], 0.012, M.kablo, 24),
    mesh(yb(0.08, 0.12, 0.1, 0.008), M.koyu, [-0.455, 1.85, -0.6]), mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.05, 10), M.siyah, [-0.455, 1.93, -0.6]))

  // ---- Ön çalışma bölgesi: ışık perdesi (iki sarı sütun: verici / alıcı), tablaya ve kafaya bağlantı ----
  ekle('isik_perdesi', ...[-1, 1].flatMap(s => [mesh(yb(0.055, 0.88, 0.065, 0.008), M.perde, [s * 0.5, 1.34, 0.62]),
    mesh(new THREE.BoxGeometry(0.008, 0.78, 0.034), M.lens, [s * 0.47, 1.34, 0.62]),
    mesh(new THREE.SphereGeometry(0.014, 10, 8), M.yesil, [s * 0.5, 1.79, 0.62]),
    ...[0.92, 1.76].map(y => mesh(yb(0.18, 0.04, 0.11, 0.006), M.koyu, [s * 0.44, y, 0.57]))]))

  // ---- Yan sabit koruyucular (tel ızgara, iki yanda) + arka koruyucu (motor ve kayışın arkası) ----
  const YG = { z0: -0.19, z1: 0.48, y0: 1.07, y1: 1.72 }, ygW = YG.z1 - YG.z0, ygH = YG.y1 - YG.y0
  ekle('yan_koruyucu', ...[-1, 1].flatMap(s => [yerlestirG(cerceve(ygW, ygH, 0.025, M.sariBoya), [s * 0.47, (YG.y0 + YG.y1) / 2, (YG.z0 + YG.z1) / 2], Math.PI / 2),
      izgara(ygW, ygH, [s * 0.47, (YG.y0 + YG.y1) / 2, (YG.z0 + YG.z1) / 2], [0, Math.PI / 2, 0])]),
    yerlestirG(cerceve(1.02, 0.56, 0.025, M.sariBoya), [0.21, 2.3, -1.22]), izgara(1.02, 0.56, [0.21, 2.3, -1.22]),
    ...[[-0.28, 2.06], [0.7, 2.06], [-0.28, 2.54], [0.7, 2.54]].map(([x, y]) => cubuk([x, y, -1.22], [Math.max(-0.38, Math.min(x, 0.38)), Math.min(y, 2.36), -0.77], 0.01, M.sariBoya, 8)))

  // ---- Ön: iki el kumanda ünitesi (ayaklı; iki yeşil buton + ortada acil stop), ayak pedalı (koruyucu kapaklı) ----
  ekle('iki_el_kumanda', mesh(yb(0.36, 0.02, 0.3, 0.006), M.tabla, [0, 0.01, EL.z]), mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.92, 12), M.koyu, [0, 0.46, EL.z]),
    mesh(yb(0.56, 0.13, 0.2, 0.02), M.pano, [0, EL.y, EL.z]),
    ...[-0.19, 0.19].flatMap(x => [mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 18), M.yesil, [x, EL.y + 0.075, EL.z]),
      mesh(new THREE.TorusGeometry(0.045, 0.01, 6, 20), M.sariBoya, [x, EL.y + 0.07, EL.z], [Math.PI / 2, 0, 0])]),
    boru([[0, 0.03, EL.z - 0.13], [-0.1, 0.02, 0.8], [-0.3, 0.02, 0.6], [-0.3, 0.3, 0.52]], 0.01, M.kablo, 24))
  ekle('ayak_pedali', mesh(yb(0.22, 0.05, 0.3, 0.008), M.koyu, [0.55, 0.025, 0.85]),
    mesh(yb(0.15, 0.018, 0.17, 0.004), M.siyah, [0.55, 0.075, 0.88], [-0.12, 0, 0]),
    mesh(yb(0.25, 0.02, 0.24, 0.005), M.sariBoya, [0.55, 0.18, 0.84]),
    ...[-1, 1].map(s => mesh(yb(0.02, 0.15, 0.24, 0.005), M.sariBoya, [0.55 + s * 0.115, 0.105, 0.84])),
    mesh(yb(0.25, 0.15, 0.02, 0.005), M.sariBoya, [0.55, 0.105, 0.72]),
    boru([[0.55, 0.05, 0.7], [0.5, 0.03, 0.6], [0.32, 0.1, 0.53], [0.3, 0.3, 0.52]], 0.01, M.kablo, 24))

  // ---- Acil stop: gövde önünde ve iki el ünitesinin ortasında (sarı taban + kırmızı mantar) ----
  const acil = (poz, don) => {
    const g = new THREE.Group()
    g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.012, 24), M.sariBoya, [0, 0.006, 0]), mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.03, 12), M.koyu, [0, 0.025, 0]),
      mesh(new THREE.SphereGeometry(0.034, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.stop, [0, 0.038, 0]))
    g.position.set(...poz); g.rotation.set(...don); return g
  }
  ekle('acil_stop', acil([-0.25, 1.95, 0.515], ZEKSEN), acil([0, EL.y + 0.065, EL.z], YUKARI))

  // ---- Kumanda panosu (sol yan, kolon üzerinde) + mod seçici anahtar (tek vuruş / sürekli) ----
  ekle('kumanda_panosu', mesh(yb(0.14, 0.6, 0.42, 0.015), M.pano, [-0.485, 1.3, PZ]), mesh(new THREE.BoxGeometry(0.004, 0.56, 0.004), M.koyu, [-0.556, 1.3, PZ + 0.17]),
    mesh(yb(0.02, 0.1, 0.025, 0.006), M.siyah, [-0.562, 1.24, PZ + 0.15]),
    ...[[1.52, M.yesil], [1.52, M.stop]].map(([y, m], i) => mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 12), m, [-0.56, y, PZ - 0.1 + i * 0.06], XEKSEN)),
    boru([[-0.485, 1.6, PZ], [-0.485, 1.68, PZ], [-0.43, 1.72, PZ]], 0.015, M.kablo, 12))
  const kadran = tuvalDoku(128, 128, (c) => {
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(64, 64, 62, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#2b2f34'; c.lineWidth = 4; c.stroke()
    c.fillStyle = '#2b2f34'; c.font = '800 20px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('TEK', 34, 40); c.fillText('SÜR.', 96, 40); c.fillText('0', 64, 112)
  })
  ekle('mod_secici', levha(kadran, 0.09, 0.09, [-0.5565, 1.42, PZ - 0.04], [0, -Math.PI / 2, 0]),
    mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 16), M.siyah, [-0.565, 1.42, PZ - 0.04], XEKSEN), mesh(yb(0.012, 0.05, 0.012, 0.004), M.krom, [-0.578, 1.43, PZ - 0.05], [-0.6, 0, 0]))

  // ---- Kalıp emniyet takozu (sarı-siyah blok, tablanın sol yanında kancaya zincirle asılı) ----
  const takozDoku = tuvalDoku(64, 256, (c) => { c.fillStyle = '#ffc107'; c.fillRect(0, 0, 64, 256); c.fillStyle = '#1b1b1b'; for (let y = -64; y < 256; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(64, y + 32); c.lineTo(64, y + 52); c.lineTo(0, y + 20); c.fill() } })
  ekle('emniyet_takozu', mesh(yb(0.03, 0.03, 0.05, 0.006), M.koyu, [-0.43, 0.88, 0.2]),
    ...[0, 1, 2].map(i => mesh(new THREE.TorusGeometry(0.012, 0.004, 6, 10), M.krom, [-0.45, 0.85 - i * 0.022, 0.2], [0, i % 2 ? 0 : Math.PI / 2, 0])),
    mesh(new THREE.BoxGeometry(0.06, 0.32, 0.09), new THREE.MeshStandardMaterial({ map: takozDoku, roughness: 0.6 }), [-0.455, 0.62, 0.2]))

  // ---- Kafa önü: isim/kapasite plakası, periyodik kontrol etiketi, uyarı levhası ----
  const plaka = tuvalDoku(300, 120, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h); g?.addColorStop(0, '#e9ecef'); g?.addColorStop(1, '#bfc5cb'); c.fillStyle = g; c.fillRect(0, 0, w, h) // ?.: Node testindeki sahte tuval degrade döndürmez
    c.strokeStyle = '#555'; c.lineWidth = 4; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = '#22272b'; c.textAlign = 'center'
    c.font = '800 26px Segoe UI, Arial'; c.fillText('EKSANTRİK PRES', w / 2, 38); c.font = '700 22px Segoe UI, Arial'; c.fillText('MP-2  ·  80 t', w / 2, 70)
    c.font = '600 17px Segoe UI, Arial'; c.fillText('Seri no: 1042  ·  Yapım: 2019', w / 2, 100)
  })
  ekle('isim_plakasi', mesh(yb(0.29, 0.125, 0.006, 0.002), M.krom, [-0.08, 2.2, 0.517]), levha(plaka, 0.28, 0.112, [-0.08, 2.2, 0.5205], YUKARI, { metalness: 0.4 }))
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.05, 24), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [0.24, 2.2, 0.5165]))
  const uyari = tuvalDoku(128, 112, (c) => {
    c.fillStyle = '#ffc107'; c.strokeStyle = '#111'; c.lineWidth = 8; c.lineJoin = 'round'
    c.beginPath(); c.moveTo(64, 8); c.lineTo(122, 106); c.lineTo(6, 106); c.closePath(); c.fill(); c.stroke()
    c.fillStyle = '#111'; c.fillRect(46, 34, 36, 12); c.beginPath(); c.moveTo(52, 46); c.lineTo(76, 46); c.lineTo(64, 60); c.fill() // inen koç
    c.fillRect(34, 80, 60, 9); c.beginPath(); c.ellipse(64, 72, 16, 8, 0, 0, Math.PI * 2); c.fill() // el
  })
  ekle('uyari_levhasi', mesh(new THREE.PlaneGeometry(0.14, 0.122), new THREE.MeshStandardMaterial({ map: uyari, transparent: true, roughness: 0.5 }), [0.22, 1.95, 0.5165]))
}

export default {
  ADLAR: MODEL_PARCALARI['mekanik-pres'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 3, platform: { r: [1.55, 1.6], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
