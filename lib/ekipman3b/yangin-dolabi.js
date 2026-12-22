// Yangın dolabı (duvara asılı, makaralı) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\yangin-dolabi-bulgu-3b.html.
// Model: duvar z = 0 düzleminde, dolabın önü +z; kapak solda menteşeli, ~110° açık; ölçüler metre.
// Dolap kırmızı olduğu için seçilen parça sarı boyanır (kart ve çizgi seçimi öteki türlerdeki gibi kırmızı kalır).
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, tuvalDoku, yb, yonArkasi } from './yardimci'

const SECIM = '#ffc107'
// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). Kapak, cam ve kilit açık kapağın üstünde (110° dönük).
const NOKTA = {
  govde: [0.378, 0.92, 0.16], hortum: [-0.19, 1.24, 0.13], kilit: [-0.616, 1.05, 0.925], makara: [-0.02, 1.05, 0.16], kapi: [-0.503, 1.3275, 0.614],
  cam: [-0.503, 0.99, 0.614], mentese: [-0.375, 1.31, 0.273], lans: [0.236, 0.761, 0.169], vana: [0.29, 1.31, 0.077], on_alan: [0, 0.006, 0.65]
}
// Noktanın baktığı yön (verilmeyen +z); duvarın arkasından bakılıyorsa (kamera z < 0) hepsi arkada (taslaktaki kural)
const YON = { govde: [1, 0, 0], on_alan: [0, 1, 0] }
const yonKurali = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const CIZIM = {
  kilit: `<rect class="cz dolu" x="16" y="14" width="30" height="72" rx="2"/><rect class="cz koyu" x="70" y="14" width="14" height="72"/><rect class="cz" x="70" y="44" width="8" height="12" fill="#fff"/>
    <rect class="cz koyu" x="32" y="36" width="20" height="28" rx="2"/><circle class="cz" cx="42" cy="46" r="3.5" fill="#fff"/><path class="cz" d="M42 49v7"/>
    <path class="cz dolu" d="M52 45H59L61.5 48L58.5 51L61 55H52Z"/><path class="kus" d="M59 45L61.5 48L58.5 51L61 55"/><rect class="kus" x="64" y="45" width="11" height="10" stroke-dasharray="2.5 2"/>`,
  makara: `<circle class="cz dolu" cx="50" cy="50" r="38"/>${[32, 27, 22].map(r => `<circle class="cz ince" cx="50" cy="50" r="${r}"/>`).join('')}
    <circle class="cz koyu" cx="50" cy="50" r="15"/><circle class="cz" cx="50" cy="50" r="5" fill="#fff"/>
    <path class="kus" d="M59 38 L63 33 L60 30 L66 25 L64 21 L69 17"/><path class="kus" d="M41 62 L37 67"/>`,
  govde: `<path class="cz dolu" d="M21 16H79Q82 16 82 19V40Q72 51 82 62V81Q82 84 79 84H21Q18 84 18 81V19Q18 16 21 16Z"/>
    <rect class="cz koyu" x="26" y="22" width="44" height="8" rx="1"/><rect class="cz ince" x="26" y="35" width="44" height="42" rx="2"/>
    <path class="kus" d="M82 40Q72 51 82 62"/><path class="kus" d="M87 43l5 -4M88 51h6M87 59l5 4"/>`,
  hortum: `<path class="kus" style="stroke-width:11" d="M26 24H70Q80 24 80 33Q80 42 70 42H30Q20 42 20 51Q20 60 30 60H70Q80 60 80 69Q80 78 70 78H46"/>
    <path d="M26 24H70Q80 24 80 33Q80 42 70 42H30Q20 42 20 51Q20 60 30 60H70Q80 60 80 69Q80 78 70 78H46" fill="none" stroke="#fdecea" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/>
    <rect class="cz koyu" x="32" y="71" width="14" height="14" rx="2"/><path class="cz ince" d="M36 71v14M42 71v14"/>`,
  lans: `<rect class="cz dolu" x="12" y="44" width="18" height="12"/><rect class="cz koyu" x="30" y="40" width="12" height="20" rx="2"/>
    <path class="cz dolu" d="M42 42H64L84 46V54L64 58H42Z"/><path class="cz ince" d="M50 42v16M56 42v16"/><path class="cz" d="M60 42L70 27" stroke-width="4.5"/>
    <path class="kus" d="M84 45L79 48.5L83 51L78 55"/>`,
  vana: `<rect class="cz dolu" x="10" y="44" width="80" height="14"/><path class="cz koyu" d="M34 38H66L70 51L66 64H34L30 51Z"/><rect class="cz dolu" x="46" y="28" width="8" height="10"/>
    <rect class="cz" x="26" y="21" width="50" height="7" rx="3.5" fill="#3a3d42"/>${damla(42, 74) + damla(52, 81) + damla(61, 73)}`,
  kapi: `<path class="cz dolu" d="M24 12H78V66Q80 78 71 88H24Z"/><path class="cz kesik" d="M78 66V88H71"/><path class="kus" d="M78 66Q80 78 71 88"/>
    <rect class="cz koyu" x="30" y="18" width="40" height="9" rx="1"/><rect class="cz ince" x="30" y="33" width="40" height="44" rx="2" fill="#e6f1f7"/>
    <rect class="cz koyu" x="19" y="22" width="5" height="12" rx="1"/><rect class="cz koyu" x="19" y="66" width="5" height="12" rx="1"/>`,
  cam: `<rect class="cz koyu" x="16" y="16" width="68" height="68" rx="3"/><rect class="cz" x="24" y="24" width="52" height="52" fill="#e6f1f7"/><path class="cz ince" d="M30 42L42 30M30 52L52 30"/>
    <path class="kus" d="M60 58L66 52L64 48L72 42M60 58L68 62L74 66M60 58L58 66L60 72M60 58L52 55L46 58L40 56M60 58L58 48L62 40L60 32"/>`,
  mentese: `<rect class="cz dolu" x="20" y="18" width="24" height="64" rx="2"/><rect class="cz dolu" x="56" y="18" width="24" height="64" rx="2"/>
    ${[[30, 30], [30, 70], [70, 30], [70, 70]].map(([x, y]) => `<circle class="cz" cx="${x}" cy="${y}" r="3.5" fill="#fff"/>`).join('')}
    <rect class="cz koyu" x="44" y="18" width="12" height="19" rx="2"/><rect class="cz koyu" x="44" y="40" width="12" height="20" rx="2"/><rect class="cz koyu" x="44" y="63" width="12" height="19" rx="2"/>
    <path class="kus" d="M44 50L48 47L52 52L56 49"/><circle class="kus" cx="50" cy="12" r="4" stroke-dasharray="2 2"/>`,
  on_alan: `<path class="cz ince" d="M8 84H92"/><rect class="cz dolu" x="32" y="14" width="38" height="38" rx="2"/><rect class="cz koyu" x="37" y="18" width="28" height="6" rx="1"/><rect class="cz ince" x="37" y="28" width="28" height="19" rx="1"/>
    <rect class="kus" x="20" y="58" width="30" height="26"/><path class="kus" d="M20 67H50M35 58v9"/><rect class="kus" x="52" y="66" width="26" height="18"/>`
}

// ---- Malzemeler: RAL 3000 kırmızı sac, açık gri makara, kırmızı kauçuk hortum, pirinç vana; dolap önü alanı yarı saydam sarı ----
const malzemeler = mat => ({
  sac: mat('#af2b1e', 0.2, 0.42), duvar: mat('#ebe8e1', 0, 0.95), makara: mat('#c9ccd1', 0.55, 0.38), hortum: mat('#d4261c', 0, 0.55),
  krom: mat('#dfe3e8', 1, 0.15), boru: mat('#9aa0a6', 0.7, 0.35), pirinc: mat('#c9a43a', 0.85, 0.32), siyah: mat('#1f2226', 0.1, 0.6),
  cam: mat('#bfe3f0', 0, 0.05, { transparent: true, opacity: 0.32, depthWrite: false }),
  alan: new THREE.MeshBasicMaterial({ color: SECIM, transparent: true, opacity: 0.38, depthWrite: false })
})

const ZD = [Math.PI / 2, 0, 0] // silindiri z eksenine yatır

function modelKur(model, ekle, M) {
  // ---- Duvar parçası (dolabın asılı olduğu) ----
  ekle(null, mesh(yb(1.25, 1.7, 0.1, 0.015), M.duvar, [0, 0.85, -0.05]))

  // ---- Gövde: önü açık sac kutu (75×75×25 cm), ön kenarda dönük flanş ----
  const GW = 0.75, GH = 0.75, GD = 0.25, CY = 1.05, T = 0.014
  ekle('govde',
    mesh(yb(GW, GH, T, 0.006), M.sac, [0, CY, T / 2]),
    mesh(yb(GW, T, GD, 0.006), M.sac, [0, CY + GH / 2 - T / 2, GD / 2]), mesh(yb(GW, T, GD, 0.006), M.sac, [0, CY - GH / 2 + T / 2, GD / 2]),
    mesh(yb(T, GH, GD, 0.006), M.sac, [-GW / 2 + T / 2, CY, GD / 2]), mesh(yb(T, GH, GD, 0.006), M.sac, [GW / 2 - T / 2, CY, GD / 2]),
    mesh(yb(GW, 0.03, T, 0.006), M.sac, [0, CY + GH / 2 - 0.015, GD - T / 2]), mesh(yb(GW, 0.03, T, 0.006), M.sac, [0, CY - GH / 2 + 0.015, GD - T / 2]),
    mesh(yb(0.03, GH, T, 0.006), M.sac, [-GW / 2 + 0.015, CY, GD - T / 2]), mesh(yb(0.03, GH, T, 0.006), M.sac, [GW / 2 - 0.015, CY, GD - T / 2]))

  // ---- Kapak: solda menteşeli, ~110° açık; kırmızı çerçeve, cam pencere, "YANGIN DOLABI" yazısı, kilit ----
  const kapi = new THREE.Group()
  kapi.position.set(-GW / 2, CY, GD + 0.012)
  kapi.rotation.y = THREE.MathUtils.degToRad(-110)
  model.add(kapi)
  const kapiya = (ad, ...n) => { ekle(ad, ...n); kapi.add(...n) }
  const KW2 = GW
  kapiya('kapi',
    mesh(yb(KW2, 0.195, 0.02, 0.006), M.sac, [KW2 / 2, 0.2775, 0]), mesh(yb(KW2, 0.075, 0.02, 0.006), M.sac, [KW2 / 2, -0.3375, 0]),
    mesh(yb(0.08, 0.48, 0.02, 0.006), M.sac, [0.04, -0.06, 0]), mesh(yb(0.08, 0.48, 0.02, 0.006), M.sac, [KW2 - 0.04, -0.06, 0]))
  kapiya('cam', mesh(new THREE.BoxGeometry(KW2 - 0.16, 0.48, 0.006), M.cam, [KW2 / 2, -0.06, 0]))
  const yazi = tuvalDoku(512, 96, (c) => { c.fillStyle = '#ffffff'; c.font = '700 62px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('YANGIN DOLABI', 256, 52) })
  kapi.add(mesh(new THREE.PlaneGeometry(0.6, 0.1125), new THREE.MeshBasicMaterial({ map: yazi, transparent: true, toneMapped: false }), [KW2 / 2, 0.28, 0.0105]))
  // Kilit: dışta döner kol, içte kilit dili (kasaya geçen)
  const kilit = new THREE.Group()
  kilit.add(mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.036, 14), M.siyah, [KW2 - 0.045, 0, 0.004], ZD),
    mesh(yb(0.014, 0.075, 0.012, 0.005), M.siyah, [KW2 - 0.045, -0.02, 0.028]),
    mesh(yb(0.065, 0.016, 0.008, 0.003), M.krom, [KW2 - 0.025, 0, -0.016]))
  kapiya('kilit', kilit)
  // Menteşeler (kapak ekseninde iki mafsal)
  ekle('mentese', ...[CY + 0.26, CY - 0.26].flatMap(y => [
    mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.075, 12), M.krom, [-GW / 2, y, GD + 0.012]),
    mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.09, 6), M.boru, [-GW / 2, y, GD + 0.012])]))

  // ---- Makara: arka disk, tambur, göbek, ön kollar (açık gri) ----
  const RX = -0.02, RR = 0.3
  const makara = new THREE.Group()
  makara.add(mesh(new THREE.CylinderGeometry(RR, RR, 0.008, 32), M.makara, [0, 0, 0.06], ZD),
    mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.085, 24), M.makara, [0, 0, 0.1], ZD),
    mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 14), M.krom, [0, 0, 0.11], ZD))
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a)
    makara.add(cubuk([c * 0.1, s * 0.1, 0.142], [c * (RR + 0.004), s * (RR + 0.004), 0.142], 0.006, M.makara), cubuk([c * (RR + 0.004), s * (RR + 0.004), 0.06], [c * (RR + 0.004), s * (RR + 0.004), 0.145], 0.006, M.makara))
  }
  makara.position.set(RX, CY, 0)
  ekle('makara', makara)

  // ---- Hortum: makaraya iki kat sarılı yarı sert hortum + lansa giden uç ----
  const sarim = new THREE.Group()
  for (const z of [0.085, 0.112]) for (let R = 0.115; R < 0.29; R += 0.027) sarim.add(mesh(new THREE.TorusGeometry(R, 0.0125, 6, 36), M.hortum, [0, 0, z]))
  sarim.position.set(RX, CY, 0)
  const uc = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(RX + 0.196, CY - 0.196, 0.112), V(0.12, CY - 0.29, 0.14), V(0.17, CY - 0.335, 0.15)]), 16, 0.0125, 6), M.hortum)
  ekle('hortum', sarim, uc)

  // ---- Lans (nozul): rakor, gövde, uç halkası, açma kolu; sağ alt köşede ----
  const lans = new THREE.Group()
  lans.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 14), M.pirinc, [0, 0.015, 0]),
    mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.1, 14), M.siyah, [0, 0.08, 0]),
    mesh(new THREE.CylinderGeometry(0.019, 0.017, 0.02, 14), M.krom, [0, 0.14, 0]),
    cubuk([0.02, 0.05, 0], [0.034, 0.11, 0], 0.005, M.siyah))
  lans.position.set(0.17, CY - 0.335, 0.15)
  lans.quaternion.setFromUnitVectors(V(0, 1, 0), V(1, 0.7, 0).normalize())
  ekle('lans', lans)

  // ---- Giriş: tavandan gelen boru, küresel vana, döner kolun (swing arm) mili ve kolu ----
  const VX = 0.29, VZ = 0.045
  ekle(null, cubuk([VX, CY + 0.43, VZ], [VX, CY + 0.3, VZ], 0.016, M.boru), cubuk([VX, CY + 0.22, VZ], [VX, CY + 0.16, VZ], 0.016, M.boru))
  const vana = new THREE.Group()
  vana.add(mesh(new THREE.SphereGeometry(0.032, 14, 10), M.pirinc, [VX, CY + 0.26, VZ]),
    mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.026, 6), M.pirinc, [VX, CY + 0.298, VZ]), mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.026, 6), M.pirinc, [VX, CY + 0.222, VZ]),
    mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 8), M.krom, [VX, CY + 0.26, VZ + 0.04], ZD),
    mesh(yb(0.018, 0.12, 0.01, 0.004), M.siyah, [VX, CY + 0.3, VZ + 0.066]))
  ekle('vana', vana)
  ekle(null, cubuk([VX, CY + 0.16, VZ], [VX, CY - 0.2, VZ], 0.018, M.makara), cubuk([VX, CY, VZ], [RX, CY, VZ], 0.014, M.makara),
    mesh(yb(0.075, 0.03, 0.03, 0.006), M.makara, [VX + 0.035, CY + 0.15, VZ]), mesh(yb(0.075, 0.03, 0.03, 0.006), M.makara, [VX + 0.035, CY - 0.19, VZ]))

  // ---- Dolap önü: zeminde bırakılması gereken alan (yalnız seçilince sarı belirir) ----
  const onAlan = mesh(new THREE.PlaneGeometry(0.9, 0.7).rotateX(-Math.PI / 2), M.alan, [0, 0.006, GD + 0.4])
  ekle('on_alan', onAlan)
  Object.assign(onAlan, { visible: false, castShadow: false })
  onAlan.userData.secince = true
}

export default {
  ADLAR: MODEL_PARCALARI['yangin-dolabi'], NOKTA, CIZIM, malzemeler, modelKur,
  platform: { olcek: k => k.radius * 0.95 / 2.25, z: true }, vurgu: { renk: SECIM },
  arkada: (s, cam) => cam.position.z < 0 || yonKurali(s, cam)
}
