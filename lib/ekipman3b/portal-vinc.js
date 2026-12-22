// Portal vinç (zemin raylı, A ayaklı, çift kirişli) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\portal-vinc-bulgu-3b.html.
// Model: x köprü boyunca (ayaklar x = ±XR), z yürüyüş yolu boyunca (+z ön), y yukarı; ölçüler metre (sahne ölçeği küçültülmüş); altta beton saha.
// Taslaktan farkı: bir anahtar parçanın bütün örneklerini kapsar (iki ray, dört ray sonu, dört boji, iki A ayak, iki ray kıskacı; taslakta yalnız sağdakiler işaretliydi).
// Taslaktaki tür ayarları korunur: beton saha kadraja dahil (modelin parçası: her açıda sığar), arka kuralı noktanın yüzüne göre (yönü olmayan nokta hep önde), seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const rad = THREE.MathUtils.degToRad
// Portal vinç ölçüleri: ayak / zemin rayı x, ray yarı boyu z, boji z, kiriş orta yüksekliği / z
const XR = 0.62, ZL = 0.55, BZ = 0.22, KY = 1.2, KZ = 0.11
// Araba ortası x, tambur ekseni x / y, kanca bloğu ortası, kanca çanağı merkezi, butonyer konumu, kabin ortası
const TX = 0.12, DX = 0.1, DY = KY + 0.2, HY = 0.62, YB = HY - 0.19, PX = 0.38, PZ = 0.15, PY = 0.56
const CX = -0.47, CY = 0.98, CZ = 0.17
// İkaz lambası ve rüzgâr ölçerin oturduğu uç bağlantı plakaları, kablo makarası ekseni
const LX = -(XR - 0.01), LY = KY + 0.068, AX = XR - 0.01, AY = KY + 0.25, KMX = -XR - 0.085
const UC = [DX + 0.05 + 0.05 * Math.cos(rad(70)), YB + 0.05 * Math.sin(rad(70)), 0] // kanca ucu
// Ön A ayağın ön yüzü (bacağın %65 yüksekliğinde): bacak (x, 0.195, 0.24) → (x, 1.07, 0.1), kesit 0.052
const AYAK_N = [0, 0.14, 0.875].map(v => v / Math.hypot(0.14, 0.875))

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). Taslaktakiler parçanın yüzeyine taşındı.
const NOKTA = {
  ray_kiskaci: [XR + 0.03, 0.1, 0.01], halat: [DX, 1.0, 0.0466], anemometre: [AX, AY + 0.0105, 0], ray_sonu: [XR + 0.015, 0.095, ZL + 0.02],
  kanca_mandali: [DX + 0.034, YB + 0.061, 0.007], kabin: [CX - 0.02, CY + 0.03, CZ + 0.081],
  ray: [XR, 0.02, 0.42], boji: [XR, 0.05, BZ + 0.0805], ayak: [XR, 0.195 + 0.65 * 0.875 + 0.026 * AYAK_N[1], 0.24 - 0.65 * 0.14 + 0.026 * AYAK_N[2]],
  kiris: [0.15, KY + 0.03, KZ + 0.025], araba: [TX - 0.06, KY + 0.12, 0.14], tambur: [DX + 0.073, DY, 0.0565], kaldirma_motoru: [0.3, DY, 0.0425],
  kanca: [DX + 0.05, YB - 0.05, 0.0165], butonyer: [PX, PY - 0.06, PZ + 0.0285], kapasite_levhasi: [-0.12, KY, KZ + 0.03], ikaz_lambasi: [LX, LY + 0.0625, 0.04],
  kablo_makarasi: [KMX - 0.028, 0.24 + 0.0955, 0], pk_etiketi: [0.3, KY, KZ + 0.026]
}
// Noktanın baktığı yön (yüzey normali): kamera bu yüzün gerisindeyse nokta arkada. Yönü olmayan nokta (ince parça ya da üst yüz) her açıdan görünür. İlk üçü taslaktan.
const YON = {
  ray_kiskaci: [1, 0, 0], ray_sonu: [1, 0.8, 1], kabin: [0, 0, 1], boji: [0, 0, 1], ayak: AYAK_N, kiris: [0, 0, 1], araba: [0, 0, 1], tambur: [0, 0, 1],
  kaldirma_motoru: [0, 0, 1], butonyer: [0, 0, 1], kapasite_levhasi: [0, 0, 1], pk_etiketi: [0, 0, 1]
}
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const kancaCiz = kus => `<rect class="cz koyu" x="32" y="4" width="24" height="10" rx="2"/><rect class="cz dolu" x="39" y="14" width="10" height="26"/>
    <path class="cz dolu" d="M39 40V58A20 20 0 0 0 79 58V48H69V58A10 10 0 0 1 49 58V40Z"/>${kus}`
const CIZIM = {
  ayak: `<rect class="cz koyu" x="30" y="8" width="40" height="10" rx="2"/><path class="cz dolu" d="M36 18L18 80H28L44 18Z"/><path class="cz dolu" d="M64 18L82 80H72L56 18Z"/>
    <path class="cz ince" d="M27 50H73"/><rect class="cz dolu" x="10" y="80" width="80" height="9" rx="2"/><path class="kus" d="M22 58L30 62L26 66L33 70"/>`,
  kiris: `<rect class="cz dolu" x="8" y="38" width="84" height="22" rx="2"/><path class="cz ince" d="M24 38v22M40 38v22M60 38v22M76 38v22"/>
    <rect class="cz koyu" x="4" y="60" width="16" height="10"/><rect class="cz koyu" x="80" y="60" width="16" height="10"/><path class="kus" d="M10 30Q50 46 90 30" stroke-dasharray="3 2.5"/>`,
  boji: `<rect class="cz dolu" x="10" y="26" width="80" height="32" rx="4"/><circle class="cz koyu" cx="30" cy="62" r="13"/><circle class="cz koyu" cx="70" cy="62" r="13"/>
    <circle class="cz dolu" cx="30" cy="62" r="4"/><circle class="cz dolu" cx="70" cy="62" r="4"/><rect class="cz koyu" x="4" y="75" width="92" height="8"/><path class="kus" d="M60 72A13 13 0 0 0 80 72" stroke-width="4"/>`,
  ray: `<rect class="cz koyu" x="4" y="74" width="92" height="8"/><rect class="cz dolu" x="6" y="44" width="42" height="12"/><rect class="cz dolu" x="52" y="50" width="42" height="12"/>
    <path class="cz" d="M14 56V74M40 56V74M60 62V74M86 62V74"/><path class="kus" d="M50 30V40M44 44H56" /><path class="kus" d="M46 36l4 4l4-4"/>`,
  ray_sonu: `<path class="cz" d="M4 82H96"/><rect class="cz dolu" x="6" y="72" width="62" height="10"/><rect class="cz koyu" x="66" y="76" width="28" height="6"/>
    <rect class="cz" x="68" y="26" width="22" height="50" rx="3" fill="#ffc107"/><rect class="cz" x="46" y="38" width="22" height="22" rx="7" fill="#3a3f45"/>
    <path class="kus" d="M52 42L60 49L54 53L63 58"/><path class="kus" d="M70 88l4-4M86 88l4-4"/>`,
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
  kabin: `<rect class="cz koyu" x="22" y="4" width="56" height="6"/><path class="cz" d="M34 10V18M66 10V18"/><rect class="cz dolu" x="20" y="18" width="60" height="64" rx="4"/>
    <rect class="cz" x="28" y="26" width="44" height="30" fill="#cfe3ef"/><rect class="cz koyu" x="28" y="64" width="14" height="10"/><path class="kus" d="M32 30L42 40L38 45L52 52L60 50"/>`,
  butonyer: `<path class="cz" d="M50 0V12"/><rect class="cz dolu" x="32" y="12" width="36" height="84" rx="6"/><circle class="cz" cx="50" cy="26" r="7" fill="#b71c1c"/>
    ${[[43, 44], [57, 44], [43, 60], [57, 60], [43, 76], [57, 76]].map(([x, y]) => `<circle class="cz koyu" cx="${x}" cy="${y}" r="5"/>`).join('')}<path class="kus" d="M34 84L42 86L38 90L46 93"/>`,
  ray_kiskaci: `<rect class="cz" x="26" y="10" width="48" height="30" rx="3" fill="#9fb3c6"/><rect class="cz koyu" x="44" y="4" width="12" height="6"/>
    <rect class="cz koyu" x="30" y="40" width="9" height="40"/><rect class="cz koyu" x="61" y="40" width="9" height="40"/>
    <path class="cz dolu" d="M43 56H57V64H53V82H60V88H40V82H47V64H43Z"/><path class="kus" d="M41 56V70M59 56V70"/><path class="kus" d="M20 62h6M74 62h6"/>`,
  anemometre: `<path class="cz" d="M50 40V92"/><rect class="cz koyu" x="40" y="84" width="20" height="8"/><path class="cz" d="M50 34L22 26M50 34L78 26M50 34V12"/>
    <circle class="cz dolu" cx="20" cy="26" r="7"/><circle class="cz dolu" cx="80" cy="26" r="7"/><circle class="cz dolu" cx="50" cy="10" r="7"/><circle class="cz koyu" cx="50" cy="34" r="5"/>
    <path class="kus" d="M68 52l14 14M82 52l-14 14"/>`,
  ikaz_lambasi: `<rect class="cz koyu" x="30" y="70" width="40" height="12" rx="2"/><path class="cz" d="M34 70V44Q34 28 50 28Q66 28 66 44V70Z" fill="#ffb74d"/><path class="cz ince" d="M34 52H66"/>
    <path class="kus" d="M76 14l12 12M88 14l-12 12"/><path class="kus" d="M22 40L12 36M20 54H10" stroke-dasharray="2.5 2"/>`,
  kapasite_levhasi: `<rect class="cz" x="10" y="28" width="80" height="44" rx="3" fill="#fff"/><text class="olcu" x="50" y="55" style="font-size:14px">SWL 10 t</text>
    <path class="kus" d="M16 68L34 32M30 70L50 30M46 70L66 30M62 70L82 30" stroke-dasharray="3 2.5"/>`,
  kablo_makarasi: `<circle class="cz" cx="50" cy="42" r="32" fill="#cfd3d8"/><circle class="cz" cx="50" cy="42" r="22" fill="#3a3f45"/><circle class="cz dolu" cx="50" cy="42" r="6"/>
    <path class="cz" d="M50 64V96" stroke-width="4"/><path class="kus" d="M44 80L56 84L44 88L56 92"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (sarı portal, koyu gri çelik, mavi-gri motor, çelik tambur ve halat, beton saha) ----
const malzemeler = mat => ({
  sari: mat('#f2b200', 0.2, 0.45), celik: mat('#4b5157', 0.45, 0.5), ray: mat('#8a9097', 0.8, 0.35), teker: mat('#5a6067', 0.8, 0.35),
  kaucuk: mat('#1c1e21', 0, 0.8), motor: mat('#4f6d8a', 0.35, 0.45), tambur: mat('#a7aeb5', 0.85, 0.35), halat: mat('#55595e', 0.8, 0.45),
  kanca: mat('#3d4248', 0.6, 0.4), krom: mat('#dfe3e8', 1, 0.15), gri: mat('#8a9097', 0.3, 0.5), siyah: mat('#1c1e21', 0.1, 0.6),
  kirmiziDugme: mat('#c62828', 0.1, 0.4), turuncu: mat('#ff9800', 0.1, 0.3), izgara: mat('#9aa0a6', 0.6, 0.55),
  beton: mat('#bdbab2', 0, 0.95), kabin: mat('#e8e6df', 0.1, 0.5), cam: mat('#8fb6cc', 0.3, 0.1, { transparent: true, opacity: 0.75 })
})

const kt = (w, h, d) => new THREE.BoxGeometry(w, h, d)
// Ekseni x (kiriş boyunca) ya da z (yürüyüş yolu boyunca) olan silindir
const silX = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateZ(Math.PI / 2)
const silZ = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateX(Math.PI / 2)

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi; acil stop zaten kırmızı, fark edilsin). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; hepsine siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }

  // ---- Beton saha (modelin parçası: kadraj hesabına girer) ----
  ekle(null, mesh(yb(1.6, 0.04, 1.25, 0.012), M.beton, [0, -0.02, 0]))

  // ---- Zemin rayları (taban + gövde + mantar, bağlantı klipsleri) + ray sonu durdurucuları (çelik blok, ankraj plakası, kauçuk tampon) ----
  for (const sx of [-1, 1]) {
    const x = sx * XR, r = [mesh(kt(0.036, 0.004, 2 * ZL), M.celik, [x, 0.002, 0]), mesh(kt(0.008, 0.012, 2 * ZL), M.ray, [x, 0.01, 0]), mesh(kt(0.018, 0.006, 2 * ZL), M.ray, [x, 0.017, 0])]
    for (let z = -ZL + 0.06; z < ZL; z += 0.12) r.push(mesh(kt(0.05, 0.006, 0.02), M.celik, [x, 0.003, z]))
    ekle('ray', ...r)
    for (const sz of [-1, 1]) {
      const z = sz * ZL, rs = [mesh(kt(0.1, 0.008, 0.08), M.celik, [x, 0.004, z + sz * 0.01]), mesh(yb(0.07, 0.1, 0.04, 0.006), M.sari, [x, 0.058, z]),
        mesh(silZ(0.019, 0.021, 0.035, 16), M.kaucuk, [x, 0.065, z - sz * 0.037])]
      for (const dx of [-0.04, 0.04]) rs.push(mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.01, 6), M.siyah, [x + dx, 0.012, z + sz * 0.025]))
      ekle('ray_sonu', ...rs)
    }
  }

  // ---- İki yan: yürüyüş bojileri (flanşlı tekerlek, yürüyüş motoru, uç tampon), alt kiriş, A tipi ayaklar, ayak başı, ray kıskacı ----
  for (const sx of [-1, 1]) {
    const x = sx * XR
    for (const sz of [-1, 1]) {
      const z = sz * BZ, b = [mesh(yb(0.07, 0.06, 0.17, 0.008), M.sari, [x, 0.095, z])]
      for (const dz of [-0.05, 0.05]) b.push(mesh(silX(0.03, 0.03, 0.016), M.teker, [x, 0.05, z + dz]), mesh(silX(0.036, 0.036, 0.005), M.teker, [x - 0.012, 0.05, z + dz]), mesh(silX(0.036, 0.036, 0.005), M.teker, [x + 0.012, 0.05, z + dz]))
      b.push(mesh(silX(0.022, 0.022, 0.04, 16), M.motor, [x + sx * 0.055, 0.1, z - sz * 0.03]), mesh(silZ(0.017, 0.019, 0.03, 16), M.kaucuk, [x, 0.09, z + sz * 0.1]))
      ekle('boji', ...b)
    }
    ekle(null, mesh(yb(0.08, 0.07, 2 * BZ + 0.17, 0.01), M.sari, [x, 0.16, 0]))
    ekle('ayak', cubuk([x, 0.195, -0.24], [x, 1.07, -0.1], 0.026, M.sari, true), cubuk([x, 0.195, 0.24], [x, 1.07, 0.1], 0.026, M.sari, true),
      cubuk([x, 0.6, -0.175], [x, 0.6, 0.175], 0.014, M.sari, true), mesh(yb(0.09, 0.07, 0.3, 0.01), M.sari, [x, 1.105, 0]))
    // Ray kıskacı (fırtına kilidi): bojiler arasında alt kirişe asılı hidrolik gövde + rayı iki yandan kavrayan çeneler
    ekle('ray_kiskaci', mesh(yb(0.06, 0.05, 0.08, 0.006), M.motor, [x, 0.1, 0]), mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 12), M.krom, [x, 0.13, 0]),
      mesh(kt(0.008, 0.06, 0.05), M.celik, [x - 0.018, 0.045, 0]), mesh(kt(0.008, 0.06, 0.05), M.celik, [x + 0.018, 0.045, 0]))
  }

  // ---- Ana kirişler (çift kutu kiriş, sarı) + üstlerinde araba rayları + uçlarda bağlantı plakaları ----
  for (const z of [-KZ, KZ]) ekle('kiris', mesh(yb(2 * XR + 0.1, 0.12, 0.05, 0.008), M.sari, [0, KY, z]))
  for (const z of [-KZ, KZ]) ekle(null, mesh(kt(2 * XR - 0.12, 0.012, 0.014), M.ray, [0, KY + 0.066, z]))
  for (const sx of [-1, 1]) ekle(null, mesh(kt(0.07, 0.008, 2 * KZ + 0.05), M.celik, [sx * (XR - 0.01), KY + 0.064, 0]))

  // ---- Vinç arabası: koyu gri çerçeve + 4 tekerlek ----
  const ar = []
  for (const z of [-0.125, 0.125]) ar.push(mesh(yb(0.26, 0.03, 0.03, 0.005), M.celik, [TX, KY + 0.12, z]))
  for (const x of [TX - 0.115, TX + 0.115]) ar.push(mesh(yb(0.03, 0.03, 0.28, 0.005), M.celik, [x, KY + 0.12, 0]))
  for (const x of [TX - 0.09, TX + 0.09]) for (const z of [-KZ, KZ]) ar.push(mesh(silZ(0.02, 0.02, 0.014, 16), M.teker, [x, KY + 0.092, z]))
  ekle('araba', ...ar)
  for (const x of [0.012, 0.188]) ekle(null, mesh(kt(0.014, 0.13, 0.27), M.celik, [x, DY, 0]))

  // ---- Halat tamburu (flanşlı) + redüktör + kaldırma motoru (fan kapağı, klemens kutusu) ----
  ekle('tambur', mesh(silX(0.048, 0.048, 0.14, 32), M.tambur, [DX, DY, 0]), mesh(silX(0.056, 0.056, 0.006, 32), M.tambur, [DX - 0.073, DY, 0]), mesh(silX(0.056, 0.056, 0.006, 32), M.tambur, [DX + 0.073, DY, 0]))
  ekle(null, mesh(yb(0.04, 0.13, 0.11, 0.008), M.gri, [0.215, DY, 0]))
  ekle('kaldirma_motoru', mesh(silX(0.046, 0.046, 0.008, 24), M.motor, [0.239, DY, 0]), mesh(silX(0.042, 0.042, 0.1, 24), M.motor, [0.285, DY, 0]),
    mesh(silX(0.04, 0.044, 0.03, 24), M.motor, [0.35, DY, 0]), mesh(yb(0.04, 0.026, 0.04, 0.005), M.motor, [0.28, DY + 0.052, 0]))

  // ---- Halat: tambur üzerindeki sarımlar + kanca bloğuna inen iki kol ----
  const sarim = []
  for (let x = 0.04; x <= 0.161; x += 0.01) sarim.push(mesh(new THREE.TorusGeometry(0.0505, 0.0035, 6, 28).rotateY(Math.PI / 2), M.halat, [x, DY, 0]))
  ekle('halat', ...sarim, cubuk([DX, DY, 0.05], [DX, HY + 0.07, 0.036], 0.0045, M.halat), cubuk([DX, DY, -0.05], [DX, HY + 0.07, -0.036], 0.0045, M.halat))

  // ---- Kanca bloğu (makara kapakları, traversa) + kanca (gövde, çanak, uç) + emniyet mandalı (kapalı: ucu kanca ucuna değer) ----
  ekle(null, mesh(yb(0.075, 0.15, 0.12, 0.015), M.sari, [DX, HY, 0]), mesh(silX(0.05, 0.05, 0.006, 24), M.siyah, [DX - 0.039, HY + 0.012, 0]), mesh(silX(0.05, 0.05, 0.006, 24), M.siyah, [DX + 0.039, HY + 0.012, 0]),
    mesh(yb(0.065, 0.03, 0.09, 0.005), M.celik, [DX, HY - 0.09, 0]))
  ekle('kanca', mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 6), M.kanca, [DX, HY - 0.111, 0]), cubuk([DX, HY - 0.105, 0], [DX, YB, 0], 0.014, M.kanca),
    mesh(new THREE.TorusGeometry(0.05, 0.016, 10, 28, rad(250)).rotateZ(Math.PI), M.kanca, [DX + 0.05, YB, 0]), mesh(new THREE.SphereGeometry(0.017, 12, 10), M.kanca, UC))
  ekle('kanca_mandali', cubuk([DX + 0.01, YB + 0.066, 0], [DX + 0.058, YB + 0.056, 0], 0.0065, M.krom, true), mesh(silZ(0.006, 0.006, 0.034, 10), M.krom, [DX + 0.01, YB + 0.066, 0]))

  // ---- Operatör kabini: sol ön kirişe asılı, ön (+z) ve yan (+x) camlı, kapısı ayak tarafında; ayakta platform + merdiven ----
  ekle('kabin', mesh(yb(0.15, 0.15, 0.16, 0.012), M.kabin, [CX, CY, CZ]),
    mesh(new THREE.PlaneGeometry(0.12, 0.08), M.cam, [CX, CY + 0.02, CZ + 0.0805]),
    mesh(new THREE.PlaneGeometry(0.13, 0.08), M.cam, [CX + 0.0755, CY + 0.02, CZ], [0, Math.PI / 2, 0]),
    mesh(new THREE.PlaneGeometry(0.06, 0.11), M.celik, [CX - 0.0755, CY - 0.01, CZ + 0.02], [0, -Math.PI / 2, 0]),
    cubuk([CX - 0.05, CY + 0.075, KZ], [CX - 0.05, KY - 0.06, KZ], 0.008, M.celik), cubuk([CX + 0.05, CY + 0.075, KZ], [CX + 0.05, KY - 0.06, KZ], 0.008, M.celik))
  const mp = [mesh(kt(0.1, 0.008, 0.2), M.izgara, [-0.6, 0.9, 0.2])]
  for (const z of [0.1, 0.3]) mp.push(cubuk([-0.65, 0.9, z], [-0.65, 1.0, z], 0.004, M.sari))
  mp.push(cubuk([-0.65, 1.0, 0.1], [-0.65, 1.0, 0.3], 0.005, M.sari), cubuk([-0.65, 0.95, 0.1], [-0.65, 0.95, 0.3], 0.0035, M.sari))
  for (const dx of [-0.025, 0.025]) mp.push(cubuk([-0.6 + dx, 0.2, 0.32], [-0.6 + dx, 1.0, 0.32], 0.004, M.sari))
  for (let y = 0.25; y < 0.9; y += 0.06) mp.push(cubuk([-0.625, y, 0.32], [-0.575, y, 0.32], 0.003, M.sari))
  ekle(null, ...mp)

  // ---- Sarkık kumanda butonyeri (bakım ve yedek kumanda): kirişe asılı kablo, sarı gövde, yön tuşları (tuval), acil stop ----
  const butonDoku = tuvalDoku(128, 280, (c, w, h) => {
    c.fillStyle = '#3a3f45'; c.fillRect(0, 0, w, h)
    const ok = (x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, -11); c.lineTo(10, 7); c.lineTo(-10, 7); c.closePath(); c.fill(); c.restore() }
    ;[[0, Math.PI], [-Math.PI / 2, Math.PI / 2], [-Math.PI / 2, Math.PI / 2]].forEach((acilar, r) => acilar.forEach((a, k) => {
      const x = 36 + k * 56, y = 52 + r * 88
      c.fillStyle = '#15171a'; c.beginPath(); c.arc(x, y, 24, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#8a9097'; c.lineWidth = 3; c.stroke(); ok(x, y, a)
    }))
  })
  ekle(null, mesh(kt(0.03, 0.016, 0.05), M.celik, [PX, KY - 0.068, KZ + 0.025]), cubuk([PX, KY - 0.075, PZ], [PX, PY + 0.115, PZ], 0.005, M.siyah))
  ekle('butonyer', mesh(yb(0.075, 0.2, 0.055, 0.012), M.sari, [PX, PY, PZ]), mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.02, 10), M.siyah, [PX, PY + 0.105, PZ]),
    mesh(new THREE.PlaneGeometry(0.06, 0.13), new THREE.MeshStandardMaterial({ map: butonDoku, roughness: 0.5 }), [PX, PY - 0.025, PZ + 0.0281]),
    mesh(silZ(0.027, 0.027, 0.006, 24), M.sari, [PX, PY + 0.068, PZ + 0.03]),
    mesh(silZ(0.014, 0.014, 0.012, 16), M.kirmiziDugme, [PX, PY + 0.068, PZ + 0.038]), mesh(silZ(0.022, 0.022, 0.008, 24), M.kirmiziDugme, [PX, PY + 0.068, PZ + 0.047]),
    mesh(new THREE.SphereGeometry(0.022, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.35), M.kirmiziDugme, [PX, PY + 0.068, PZ + 0.051]))

  // ---- Kapasite levhası (ön kirişin yan yüzünde, tuval) ----
  const levhaDoku = tuvalDoku(480, 180, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10)
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 88px Segoe UI, Arial'; c.fillText('SWL 10 t', w / 2, 80)
    c.font = '700 28px Segoe UI, Arial'; c.fillText('PV-1 · Güvenli çalışma yükü', w / 2, 146)
  })
  ekle('kapasite_levhasi', mesh(kt(0.27, 0.105, 0.004), M.gri, [-0.12, KY, KZ + 0.027]), mesh(new THREE.PlaneGeometry(0.26, 0.0975), new THREE.MeshStandardMaterial({ map: levhaDoku, roughness: 0.5 }), [-0.12, KY, KZ + 0.0295]))

  // ---- İkaz lambası (döner turuncu tepe lambası) + siren: sol uç bağlantı plakası üstünde ----
  ekle('ikaz_lambasi', mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.014, 20), M.siyah, [LX, LY + 0.007, 0.04]), mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 20), M.turuncu, [LX, LY + 0.029, 0.04]),
    mesh(new THREE.SphereGeometry(0.018, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.turuncu, [LX, LY + 0.044, 0.04]),
    mesh(yb(0.03, 0.028, 0.024, 0.005), M.gri, [LX, LY + 0.014, -0.03]), mesh(silZ(0.008, 0.017, 0.022, 16), M.gri, [LX, LY + 0.014, -0.053]))

  // ---- Rüzgâr ölçer (anemometre): sağ uç bağlantı plakasında direk, ölçüm kutusu, üç kepçeli rotor ----
  const an = [cubuk([AX, LY, 0], [AX, AY, 0], 0.005, M.gri), mesh(yb(0.03, 0.03, 0.02, 0.004), M.gri, [AX, LY + 0.02, 0.016]),
    mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.02, 12), M.siyah, [AX, AY, 0])]
  for (let k = 0; k < 3; k++) {
    const a = k * Math.PI * 2 / 3, ux = Math.cos(a), uz = Math.sin(a)
    an.push(cubuk([AX, AY, 0], [AX + 0.045 * ux, AY, 0.045 * uz], 0.0025, M.siyah))
    const kp = mesh(new THREE.SphereGeometry(0.013, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.krom, [AX + 0.045 * ux, AY, 0.045 * uz])
    kp.rotation.set(0, -a, Math.PI / 2) // kepçe ağzı dönüş yönüne bakar
    an.push(kp)
  }
  ekle('anemometre', ...an)

  // ---- Elektrik besleme kablo makarası: sol alt kirişin dış yüzünde yaylı makara; kablo zeminden besleme kutusuna ----
  ekle('kablo_makarasi', mesh(silX(0.075, 0.075, 0.05, 28), M.siyah, [KMX, 0.24, 0]), mesh(silX(0.095, 0.095, 0.006, 28), M.gri, [KMX - 0.028, 0.24, 0]),
    mesh(silX(0.095, 0.095, 0.006, 28), M.gri, [KMX + 0.028, 0.24, 0]), mesh(silX(0.012, 0.012, 0.09, 12), M.krom, [KMX + 0.01, 0.24, 0]),
    mesh(silX(0.03, 0.03, 0.03, 20), M.motor, [KMX - 0.048, 0.24, 0]), mesh(kt(0.012, 0.11, 0.03), M.celik, [-XR - 0.046, 0.2, 0]))
  ekle(null, cubuk([KMX, 0.165, -0.06], [KMX, 0.006, -0.12], 0.006, M.siyah), cubuk([KMX, 0.006, -0.12], [KMX, 0.006, -0.5], 0.006, M.siyah),
    mesh(yb(0.05, 0.08, 0.04, 0.006), M.gri, [KMX, 0.04, -0.52]))

  // ---- Periyodik kontrol etiketi: ön kirişin yan yüzünde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.042, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [0.3, KY, KZ + 0.0255]))
}

export default {
  ADLAR: MODEL_PARCALARI['portal-vinc'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
