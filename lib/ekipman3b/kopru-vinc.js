// Köprülü vinç (çift kirişli gezer köprü) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\kopru-vinc-bulgu-3b.html.
// Model: x köprü boyunca, z yürüyüş yolu boyunca (+z ön), y yukarı; ölçüler metre (sahne ölçeği küçültülmüş).
// Taslaktan farkı: bir anahtar parçanın bütün örneklerini kapsar (iki yürüyüş yolu, bütün tekerlekler, dört tampon; taslakta yalnız sağdakiler işaretliydi).
// Taslaktaki tür ayarları korunur: arka kuralı noktanın yüzüne göre (yönü olmayan nokta hep önde), seçilen parça hafif ışır (acil stop zaten kırmızı).
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const rad = THREE.MathUtils.degToRad
// Vinç ölçüleri: yürüyüş yolu x / yarı boy / kolon z, köprü rayı üstü, köprü kirişi orta yüksekliği / z
const XR = 0.7, ZL = 0.45, KOLZ = 0.38, RAY = 1.216, KY = 1.33, KZ = 0.1
// Araba (troley) ortası x, tambur ekseni x / y, kanca bloğu ortası, kanca çanağı merkezi, butonyer konumu
const TX = 0.12, DX = 0.1, DY = 1.53, HY = 0.85, YB = HY - 0.19, PX = -0.35, PZ = 0.14, PY = 0.6

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  kanca_mandali: [DX + 0.034, YB + 0.06, 0.008], halat: [DX, 1.15, 0.045], limit_salteri: [-0.035, DY, 0.026], acil_stop: [PX, 0.668, PZ + 0.059],
  kapasite_levhasi: [0.4, KY, 0.13], tampon: [XR, 1.3, 0.303], yuruyus_yolu: [XR + 0.025, 1.196, 0.38], tekerlek: [XR, RAY + 0.03, 0.2005],
  kopru_kirisi: [-0.45, 1.35, KZ + 0.025], araba: [TX - 0.06, 1.45, 0.14], tambur: [DX + 0.073, DY, 0.0565], kaldirma_motoru: [0.3, DY, 0.0425],
  kanca: [DX + 0.05, YB - 0.05, 0.0165], butonyer: [PX, PY - 0.06, PZ + 0.0285], ikaz_lambasi: [-XR, 1.4025, 0.165], platform: [-0.45, 1.395, -0.245],
  pk_etiketi: [-0.12, KY, KZ + 0.026]
}
// Noktanın baktığı yön (yüzey normali): kamera bu yüzün gerisindeyse nokta arkada. Yönü olmayan nokta (ince parça ya da üst yüz) her açıdan görünür.
const YON = {
  limit_salteri: [-1, 0, 1], acil_stop: [0, 0, 1], kapasite_levhasi: [0, 0, 1], tampon: [0, 0, 1], tekerlek: [0, 0, 1], kopru_kirisi: [0, 0, 1],
  araba: [0, 0, 1], tambur: [0, 0, 1], kaldirma_motoru: [0, 0, 1], butonyer: [0, 0, 1], pk_etiketi: [0, 0, 1]
}
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const kancaCiz = kus => `<rect class="cz koyu" x="32" y="4" width="24" height="10" rx="2"/><rect class="cz dolu" x="39" y="14" width="10" height="26"/>
    <path class="cz dolu" d="M39 40V58A20 20 0 0 0 79 58V48H69V58A10 10 0 0 1 49 58V40Z"/>${kus}`
const CIZIM = {
  yuruyus_yolu: `<rect class="cz koyu" x="42" y="14" width="16" height="12"/><rect class="cz dolu" x="22" y="26" width="56" height="9"/><rect class="cz dolu" x="45" y="35" width="10" height="42"/>
    <rect class="cz dolu" x="22" y="77" width="56" height="9"/><path class="cz" d="M28 26V20H40"/><path class="kus" d="M72 26V20H60" stroke-dasharray="3 2"/><path class="kus" d="M66 6l6 6M72 6l-6 6"/>`,
  kopru_kirisi: `<rect class="cz dolu" x="8" y="38" width="84" height="22" rx="2"/><path class="cz ince" d="M24 38v22M40 38v22M60 38v22M76 38v22"/>
    <rect class="cz koyu" x="4" y="60" width="16" height="10"/><rect class="cz koyu" x="80" y="60" width="16" height="10"/><path class="kus" d="M10 30Q50 46 90 30" stroke-dasharray="3 2.5"/>`,
  tekerlek: `<circle class="cz" cx="50" cy="44" r="32" fill="#cfd3d8"/><circle class="cz dolu" cx="50" cy="44" r="26"/><circle class="cz koyu" cx="50" cy="44" r="7"/>
    <rect class="cz koyu" x="12" y="76" width="76" height="10"/><path class="kus" d="M27 61A28 28 0 0 0 40 71" stroke-width="4"/>`,
  tampon: `<rect class="cz dolu" x="6" y="34" width="42" height="32" rx="3"/><rect class="cz koyu" x="48" y="40" width="6" height="20"/>
    <rect class="cz" x="54" y="38" width="26" height="24" rx="8" fill="#3a3f45"/><rect class="cz koyu" x="88" y="22" width="8" height="56"/><path class="kus" d="M60 42L68 50L62 54L73 60"/>`,
  araba: `<rect class="cz dolu" x="30" y="14" width="40" height="20" rx="3"/><rect class="cz koyu" x="12" y="34" width="76" height="10" rx="2"/>
    <circle class="cz koyu" cx="26" cy="50" r="6"/><circle class="cz koyu" cx="74" cy="50" r="6"/><rect class="cz dolu" x="14" y="56" width="24" height="32"/><rect class="cz dolu" x="62" y="56" width="24" height="32"/>
    <path class="kus" d="M48 34L53 40L48 43L53 47"/>`,
  kaldirma_motoru: `<rect class="cz koyu" x="8" y="40" width="12" height="24"/><rect class="cz dolu" x="20" y="32" width="48" height="40" rx="5"/><path class="cz ince" d="M30 32v40M40 32v40M50 32v40M60 32v40"/>
    <rect class="cz koyu" x="68" y="36" width="16" height="32" rx="3"/><rect class="cz koyu" x="34" y="22" width="18" height="10"/>${damla(32, 82)}${damla(46, 88)}`,
  tambur: `<rect class="cz koyu" x="14" y="24" width="6" height="52"/><rect class="cz koyu" x="80" y="24" width="6" height="52"/><rect class="cz dolu" x="20" y="30" width="60" height="40" rx="3"/>
    <path class="cz ince" d="M27 30v40M34 30v40M41 30v40M48 30v40M55 30v40M62 30v40M69 30v40"/><path class="cz" d="M38 70V94M62 70V94"/><path class="kus" d="M52 28L62 72" stroke-width="3.4"/>`,
  halat: `<rect class="cz dolu" x="40" y="4" width="20" height="92" rx="4"/><path class="cz ince" d="M40 10L60 20M40 22L60 32M40 34L60 44M40 58L60 68M40 70L60 80M40 82L60 92"/>
    <path class="kus" d="M60 44l10-6M60 49l12 1M60 54l9 7M40 46l-10-5M40 52l-11 4"/>`,
  kanca: kancaCiz(`<path class="kus" d="M55 66L60 72L56 76L61 80"/>`),
  kanca_mandali: kancaCiz(`<path class="cz kesik" d="M49 44L72 47"/><path class="kus" d="M49 44L60 22"/><path class="kus" d="M54 40l4-4l-1 6l4-4"/><circle class="cz dolu" cx="49" cy="44" r="3"/>`),
  limit_salteri: `<rect class="cz dolu" x="22" y="30" width="44" height="46" rx="4"/><rect class="cz koyu" x="30" y="38" width="28" height="12" rx="2"/>
    <rect class="cz koyu" x="66" y="46" width="16" height="10"/><rect class="cz koyu" x="38" y="76" width="12" height="10"/><path class="kus" d="M72 16l12 12M84 16l-12 12"/>`,
  platform: `<rect class="cz koyu" x="6" y="76" width="88" height="6"/><path class="cz" d="M12 76V30M38 76V30M64 76V30M90 76V30M12 30H64M12 53H90"/>
    <path class="cz ince" d="M8 88L20 82M40 88L52 82M72 88L84 82"/><path class="kus" d="M64 30H90" stroke-dasharray="3 2.5"/>`,
  butonyer: `<path class="cz" d="M50 0V12"/><rect class="cz dolu" x="32" y="12" width="36" height="84" rx="6"/><circle class="cz" cx="50" cy="26" r="7" fill="#b71c1c"/>
    ${[[43, 44], [57, 44], [43, 60], [57, 60], [43, 76], [57, 76]].map(([x, y]) => `<circle class="cz koyu" cx="${x}" cy="${y}" r="5"/>`).join('')}<path class="kus" d="M34 84L42 86L38 90L46 93"/>`,
  acil_stop: `<rect class="cz dolu" x="18" y="62" width="64" height="30" rx="4"/><rect class="cz" x="34" y="52" width="32" height="10" fill="#ffc107"/>
    <path class="cz" d="M50 26Q28 26 28 52H50Z" fill="#b71c1c"/><path class="kus" d="M50 26Q72 26 72 52H50" stroke-dasharray="3 2.5"/><path class="kus dolu" d="M78 24l9-3l1 8z"/><path class="kus dolu" d="M82 38l7 2l-4 6z"/>`,
  kapasite_levhasi: `<rect class="cz" x="10" y="28" width="80" height="44" rx="3" fill="#fff"/><text class="olcu" x="50" y="55" style="font-size:15px">SWL 5 t</text>
    <path class="kus" d="M16 68L34 32M30 70L50 30M46 70L66 30M62 70L82 30" stroke-dasharray="3 2.5"/>`,
  ikaz_lambasi: `<rect class="cz koyu" x="30" y="70" width="40" height="12" rx="2"/><path class="cz" d="M34 70V44Q34 28 50 28Q66 28 66 44V70Z" fill="#ffb74d"/><path class="cz ince" d="M34 52H66"/>
    <path class="kus" d="M76 14l12 12M88 14l-12 12"/><path class="kus" d="M22 40L12 36M20 54H10" stroke-dasharray="2.5 2"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (sarı köprü, koyu gri çelik yapı, mavi-gri motor, çelik tambur ve halat) ----
const malzemeler = mat => ({
  sari: mat('#f2b200', 0.2, 0.45), celik: mat('#4b5157', 0.45, 0.5), ray: mat('#8a9097', 0.8, 0.35), teker: mat('#5a6067', 0.8, 0.35),
  kaucuk: mat('#1c1e21', 0, 0.8), motor: mat('#4f6d8a', 0.35, 0.45), tambur: mat('#a7aeb5', 0.85, 0.35), halat: mat('#55595e', 0.8, 0.45),
  kanca: mat('#3d4248', 0.6, 0.4), krom: mat('#dfe3e8', 1, 0.15), gri: mat('#8a9097', 0.3, 0.5), siyah: mat('#1c1e21', 0.1, 0.6),
  kirmiziDugme: mat('#c62828', 0.1, 0.4), turuncu: mat('#ff9800', 0.1, 0.3), izgara: mat('#9aa0a6', 0.6, 0.55)
})

const kt = (w, h, d) => new THREE.BoxGeometry(w, h, d)
// Ekseni x (köprü boyunca) ya da z (yürüyüş yolu boyunca) olan silindir
const silX = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateZ(Math.PI / 2)
const silZ = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateX(Math.PI / 2)

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslak: acil stop zaten kırmızı, fark edilsin). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; hepsine siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }

  // ---- Yürüyüş yolu: iki yanda I profil kiriş + ray + ray sonu durdurucuları; I profil kolonlar + taban plakaları (bina çerçevesi kısmi) ----
  for (const sx of [-1, 1]) {
    const x = sx * XR
    ekle('yuruyus_yolu', mesh(kt(0.07, 0.012, 2 * ZL), M.celik, [x, 1.19, 0]), mesh(kt(0.012, 0.076, 2 * ZL), M.celik, [x, 1.146, 0]),
      mesh(kt(0.07, 0.012, 2 * ZL), M.celik, [x, 1.102, 0]), mesh(kt(0.02, 0.02, 2 * ZL), M.ray, [x, 1.206, 0]))
    for (const z of [-ZL + 0.012, ZL - 0.012]) ekle(null, mesh(yb(0.045, 0.04, 0.024, 0.005), M.celik, [x, RAY + 0.02, z]))
    for (const z of [-KOLZ, KOLZ]) ekle(null, mesh(kt(0.07, 1.096, 0.012), M.celik, [x, 0.548, z - 0.03]), mesh(kt(0.07, 1.096, 0.012), M.celik, [x, 0.548, z + 0.03]),
      mesh(kt(0.012, 1.096, 0.048), M.celik, [x, 0.548, z]), mesh(kt(0.12, 0.012, 0.12), M.celik, [x, 0.006, z]))
  }

  // ---- Köprü başları (head truck): sarı kutu, flanşlı yürüyüş tekerlekleri + yatakları, uçlarda kauçuk tamponlar ----
  for (const sx of [-1, 1]) {
    const x = sx * XR
    ekle(null, mesh(yb(0.075, 0.07, 0.5, 0.01), M.sari, [x, 1.305, 0]))
    for (const z of [-0.17, 0.17]) {
      ekle('tekerlek', mesh(silX(0.03, 0.03, 0.018), M.teker, [x, RAY + 0.03, z]), mesh(silX(0.036, 0.036, 0.005), M.teker, [x - 0.011, RAY + 0.03, z]),
        mesh(silX(0.036, 0.036, 0.005), M.teker, [x + 0.011, RAY + 0.03, z]))
      ekle(null, mesh(kt(0.012, 0.05, 0.035), M.sari, [x - 0.027, 1.255, z]), mesh(kt(0.012, 0.05, 0.035), M.sari, [x + 0.027, 1.255, z]))
    }
    for (const z of [-1, 1]) {
      ekle(null, mesh(kt(0.06, 0.05, 0.008), M.celik, [x, 1.3, z * 0.254]))
      ekle('tampon', mesh(silZ(0.02, 0.022, 0.045, 16), M.kaucuk, [x, 1.3, z * 0.28]))
    }
  }

  // ---- Köprü kirişleri (çift kiriş, sarı kutu kesit) + üstlerinde araba rayları ----
  for (const z of [-KZ, KZ]) ekle('kopru_kirisi', mesh(yb(2 * XR + 0.04, 0.12, 0.05, 0.008), M.sari, [0, KY, z]))
  for (const z of [-KZ, KZ]) ekle(null, mesh(kt(2 * XR - 0.1, 0.012, 0.014), M.ray, [0, KY + 0.066, z]))

  // ---- Vinç arabası (troley): koyu gri çerçeve + 4 tekerlek ----
  const ar = []
  for (const z of [-0.125, 0.125]) ar.push(mesh(yb(0.26, 0.03, 0.03, 0.005), M.celik, [TX, 1.45, z]))
  for (const x of [TX - 0.115, TX + 0.115]) ar.push(mesh(yb(0.03, 0.03, 0.28, 0.005), M.celik, [x, 1.45, 0]))
  for (const x of [TX - 0.09, TX + 0.09]) for (const z of [-KZ, KZ]) ar.push(mesh(silZ(0.02, 0.02, 0.014, 16), M.teker, [x, 1.422, z]))
  ekle('araba', ...ar)
  // Tambur yan plakaları
  for (const x of [0.012, 0.188]) ekle(null, mesh(kt(0.014, 0.13, 0.27), M.celik, [x, DY, 0]))

  // ---- Halat tamburu (flanşlı) + redüktör + kaldırma motoru (fan kapağı, klemens kutusu) ----
  ekle('tambur', mesh(silX(0.048, 0.048, 0.14, 32), M.tambur, [DX, DY, 0]), mesh(silX(0.056, 0.056, 0.006, 32), M.tambur, [DX - 0.073, DY, 0]),
    mesh(silX(0.056, 0.056, 0.006, 32), M.tambur, [DX + 0.073, DY, 0]))
  ekle(null, mesh(yb(0.04, 0.13, 0.11, 0.008), M.gri, [0.215, DY, 0]))
  ekle('kaldirma_motoru', mesh(silX(0.046, 0.046, 0.008, 24), M.motor, [0.239, DY, 0]), mesh(silX(0.042, 0.042, 0.1, 24), M.motor, [0.285, DY, 0]),
    mesh(silX(0.04, 0.044, 0.03, 24), M.motor, [0.35, DY, 0]), mesh(yb(0.04, 0.026, 0.04, 0.005), M.motor, [0.28, DY + 0.052, 0]))

  // ---- Üst son konum (limit) şalteri: tambur ucunda döner tip şalter, kaplin + kablo rakoru ----
  ekle('limit_salteri', mesh(silX(0.01, 0.01, 0.024, 12), M.krom, [-0.006, DY, 0]), mesh(yb(0.04, 0.05, 0.05, 0.006), M.gri, [-0.035, DY, 0]),
    mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.015, 6), M.siyah, [-0.035, DY - 0.032, 0]))

  // ---- Halat: tambur üzerindeki sarımlar + kanca bloğuna inen iki kol ----
  const sarim = []
  for (let x = 0.04; x <= 0.161; x += 0.01) sarim.push(mesh(new THREE.TorusGeometry(0.0505, 0.0035, 6, 28).rotateY(Math.PI / 2), M.halat, [x, DY, 0]))
  ekle('halat', ...sarim, cubuk([DX, DY, 0.05], [DX, HY + 0.07, 0.036], 0.0045, M.halat), cubuk([DX, DY, -0.05], [DX, HY + 0.07, -0.036], 0.0045, M.halat))

  // ---- Kanca bloğu (makara kapakları, traversa) + kanca (gövde, çanak, uç) + emniyet mandalı ----
  ekle(null, mesh(yb(0.075, 0.15, 0.12, 0.015), M.sari, [DX, HY, 0]), mesh(silX(0.05, 0.05, 0.006, 24), M.siyah, [DX - 0.039, HY + 0.012, 0]),
    mesh(silX(0.05, 0.05, 0.006, 24), M.siyah, [DX + 0.039, HY + 0.012, 0]), mesh(yb(0.065, 0.03, 0.09, 0.005), M.celik, [DX, HY - 0.09, 0]))
  const UC = [DX + 0.05 + 0.05 * Math.cos(rad(70)), YB + 0.05 * Math.sin(rad(70)), 0] // kanca ucu
  ekle('kanca', mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 6), M.kanca, [DX, HY - 0.111, 0]), cubuk([DX, HY - 0.105, 0], [DX, YB, 0], 0.014, M.kanca),
    mesh(new THREE.TorusGeometry(0.05, 0.016, 10, 28, rad(250)).rotateZ(Math.PI), M.kanca, [DX + 0.05, YB, 0]), mesh(new THREE.SphereGeometry(0.017, 12, 10), M.kanca, UC))
  ekle('kanca_mandali', cubuk([DX + 0.01, YB + 0.066, 0], [DX + 0.058, YB + 0.056, 0], 0.0065, M.krom, true), mesh(silZ(0.006, 0.006, 0.034, 10), M.krom, [DX + 0.01, YB + 0.066, 0]))

  // ---- Sarkık kumanda butonyeri: kirişe asılı kablo, sarı gövde, yön tuşları (tuval), kırmızı mantar acil stop ----
  const butonDoku = tuvalDoku(128, 280, (c, w, h) => {
    c.fillStyle = '#3a3f45'; c.fillRect(0, 0, w, h)
    const ok = (x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, -11); c.lineTo(10, 7); c.lineTo(-10, 7); c.closePath(); c.fill(); c.restore() }
    ;[[0, Math.PI], [-Math.PI / 2, Math.PI / 2], [-Math.PI / 2, Math.PI / 2]].forEach((acilar, r) => acilar.forEach((a, k) => {
      const x = 36 + k * 56, y = 52 + r * 88
      c.fillStyle = '#15171a'; c.beginPath(); c.arc(x, y, 24, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#8a9097'; c.lineWidth = 3; c.stroke(); ok(x, y, a)
    }))
  })
  ekle(null, mesh(kt(0.03, 0.016, 0.05), M.celik, [PX, 1.262, 0.125]), cubuk([PX, 1.255, PZ], [PX, PY + 0.115, PZ], 0.005, M.siyah))
  ekle('butonyer', mesh(yb(0.075, 0.2, 0.055, 0.012), M.sari, [PX, PY, PZ]), mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.02, 10), M.siyah, [PX, PY + 0.105, PZ]),
    mesh(new THREE.PlaneGeometry(0.06, 0.13), new THREE.MeshStandardMaterial({ map: butonDoku, roughness: 0.5 }), [PX, PY - 0.025, PZ + 0.0281]),
    mesh(silZ(0.027, 0.027, 0.006, 24), M.sari, [PX, 0.668, PZ + 0.03]))
  ekle('acil_stop', mesh(silZ(0.014, 0.014, 0.012, 16), M.kirmiziDugme, [PX, 0.668, PZ + 0.038]), mesh(silZ(0.022, 0.022, 0.008, 24), M.kirmiziDugme, [PX, 0.668, PZ + 0.047]),
    mesh(new THREE.SphereGeometry(0.022, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.35), M.kirmiziDugme, [PX, 0.668, PZ + 0.051]))

  // ---- Kapasite levhası (ön kirişin yan yüzünde, tuval) ----
  const levhaDoku = tuvalDoku(480, 180, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10)
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 92px Segoe UI, Arial'; c.fillText('SWL 5 t', w / 2, 80)
    c.font = '700 28px Segoe UI, Arial'; c.fillText('KV-1 · Güvenli çalışma yükü', w / 2, 146)
  })
  ekle('kapasite_levhasi', mesh(kt(0.27, 0.105, 0.004), M.gri, [0.4, KY, 0.127]), mesh(new THREE.PlaneGeometry(0.26, 0.0975), new THREE.MeshStandardMaterial({ map: levhaDoku, roughness: 0.5 }), [0.4, KY, 0.1295]))

  // ---- İkaz lambası (döner turuncu tepe lambası) + siren: sol köprü başı üstünde ----
  ekle('ikaz_lambasi', mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.014, 20), M.siyah, [-XR, 1.347, 0.165]), mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 20), M.turuncu, [-XR, 1.369, 0.165]),
    mesh(new THREE.SphereGeometry(0.018, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.turuncu, [-XR, 1.384, 0.165]),
    mesh(yb(0.03, 0.028, 0.024, 0.005), M.gri, [-XR, 1.354, 0.215]), mesh(silZ(0.008, 0.017, 0.022, 16), M.gri, [-XR, 1.354, 0.238]))

  // ---- Köprü üstü yürüyüş platformu (arka kirişin dışında): ızgara döşeme, korkuluk, diz çubuğu, etek levhası ----
  const pl = [], PLY = 1.27, PLZ = -0.245
  pl.push(mesh(kt(1.2, 0.008, 0.12), M.izgara, [0, PLY, -0.19]), mesh(kt(1.2, 0.018, 0.004), M.sari, [0, PLY + 0.013, PLZ - 0.002]))
  for (let x = -0.6; x <= 0.601; x += 0.2) pl.push(cubuk([x, PLY, PLZ], [x, PLY + 0.12, PLZ], 0.004, M.sari))
  pl.push(cubuk([-0.6, PLY + 0.12, PLZ], [0.6, PLY + 0.12, PLZ], 0.005, M.sari), cubuk([-0.6, PLY + 0.065, PLZ], [0.6, PLY + 0.065, PLZ], 0.0035, M.sari))
  for (const x of [-0.6, 0.6]) pl.push(cubuk([x, PLY + 0.12, PLZ], [x, PLY + 0.12, -0.13], 0.005, M.sari), cubuk([x, PLY + 0.065, PLZ], [x, PLY + 0.065, -0.13], 0.0035, M.sari))
  for (const x of [-0.45, 0, 0.45]) pl.push(mesh(kt(0.012, 0.01, 0.15), M.celik, [x, PLY - 0.009, -0.185]))
  ekle('platform', ...pl)

  // ---- Periyodik kontrol etiketi: ön kirişin yan yüzünde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.042, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [-0.12, KY, KZ + 0.0255]))
}

export default {
  ADLAR: MODEL_PARCALARI['kopru-vinc'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2, platform: { r: [0.95, 0.98], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
