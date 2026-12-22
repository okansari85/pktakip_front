// Kule vinç (sivri tepeli, kafes bom, 6 t) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\kule-vinc-bulgu-3b.html.
// Model: kule ekseni x = z = 0, bom +x yönünde, kabin tablanın +z yanında; y yukarı; ölçüler metre (maket oranı: bom kısaltılmış).
// Taslaktaki gibi: şantiye zemini modelin parçası (kadraja girer), vinç kule ekseni etrafında döner, kamera uzaklığı taslağın zarf hesabıyla (her açıda aynı).
// Taslaktan farkı: dikey kadraj payı sahne.js'teki gibi %15 (taslakta %8); işaret noktaları bütün parçalarda (ilk altısı taslaktan).
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde).
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Kule kesit yarı genişliği, ilk bölüm altı, bölüm boyu / sayısı, kule üstü, döner tabla üstü, kule başı tepesi
const h = 0.09, KB = 0.22, SH = 0.32, NB = 8, KT = KB + NB * SH, DT = KT + 0.095, AP = 3.62
// Bom: alt başlık y, yükseklik, alt başlık z, kök x, uç x · araba x, kanca bloğu ortası y, kanca ölçeği · kabin ortası
const BY = 2.92, BH = 0.12, BZ = 0.06, B0 = 0.09, JL = 1.62, TX = 1.05, HY = 1.8, S = 1.6
const CX = 0.07, CY = 2.84, CZ = 0.19
const hw = y => h * (AP - y) / (AP - DT) // kule başı (sivri tepe) yarı genişliği
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  kule_pimi: [h + 0.016, KB + 3 * SH, h + 0.016], halat: [TX, 2.35, 0.054], moment_sinirlayici: [0, 3.05, -0.106],
  kanca_mandali: [TX + 0.034 * S, HY - 0.13 * S, 0.008 * S], temel: [h + 0.024, 0.16, h + 0.024], anemometre: [-0.13, 3.62, 0],
  kule: [h + 0.011, KB + 4.5 * SH, h + 0.011], merdiven: [0.034, 1.345, -0.055], doner_tabla: [-0.08, KT + 0.065, 0.13], kabin: [CX, CY + 0.015, CZ + 0.0605],
  bom: [0.62, BY + BH + 0.009, 0], kapasite_levhasi: [0.55, BY + 0.05, 0.0775], araba: [TX, BY - 0.01, 0.087], karsi_bom: [-0.36, 2.9, 0.095],
  karsi_agirlik: [-0.67, 2.76, 0.06], gergi_halati: [0.48, 3.264, 0], kanca: [TX + 0.05 * S, HY - 0.24 * S, 0.016 * S], ikaz_lambasi: [0, AP + 0.064, 0],
  topraklama: [0.42, 0.07, -0.3], pk_etiketi: [h + 0.0185, 0.52, 0]
}
// Noktanın baktığı yön (yüzey normali): kamera bu yüzün gerisindeyse nokta arkada. Yönü olmayan nokta (ince parça ya da tepe) her açıdan görünür (taslaktaki kural).
const YON = {
  kule_pimi: [1, 0, 1], moment_sinirlayici: [0, 0, -1], temel: [1, 0.5, 1],
  kule: [1, 0, 1], doner_tabla: [0, 0, 1], kabin: [0, 0, 1], kapasite_levhasi: [0, 0, 1], araba: [0, 0, 1], karsi_bom: [0, 0, 1], karsi_agirlik: [0, 0, 1], pk_etiketi: [1, 0, 0]
}
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const kancaCiz = kus => `<rect class="cz koyu" x="32" y="4" width="24" height="10" rx="2"/><rect class="cz dolu" x="39" y="14" width="10" height="26"/>
    <path class="cz dolu" d="M39 40V58A20 20 0 0 0 79 58V48H69V58A10 10 0 0 1 49 58V40Z"/>${kus}`
const CIZIM = {
  temel: `<rect class="cz koyu" x="6" y="62" width="88" height="28" rx="2"/><rect class="cz dolu" x="28" y="56" width="44" height="6"/><rect class="cz" x="42" y="12" width="16" height="44" fill="#ffc107"/>
    <path class="cz" d="M34 48V56"/><rect class="cz koyu" x="30" y="48" width="8" height="6"/><path class="cz" d="M66 44V56"/><rect class="kus" x="62" y="40" width="8" height="6"/>
    <path class="kus" d="M64 52h4"/><path class="kus" d="M18 66L24 74L20 80L28 88"/><path class="kus" d="M82 64L78 72L84 80"/>`,
  kule: `<path class="cz" d="M30 4V96M70 4V96" stroke-width="3.6"/><path class="cz ince" d="M30 18H70M30 50H70M30 82H70"/>
    <path class="cz" d="M30 18L70 34L30 50M30 50L70 66L30 82"/><path class="kus" d="M30 50Q52 46 54 58L70 66"/>`,
  kule_pimi: `<rect class="cz" x="38" y="4" width="24" height="36" fill="#ffc107"/><rect class="cz" x="38" y="60" width="24" height="36" fill="#ffc107"/>
    <rect class="cz koyu" x="32" y="36" width="36" height="28" rx="3"/><rect class="cz dolu" x="18" y="46" width="64" height="8" rx="2"/>
    <path class="kus" d="M82 50q10 -8 12 2q-2 8 -10 4"/><circle class="kus dolu" cx="26" cy="50" r="2.4"/><circle class="kus dolu" cx="74" cy="48" r="2"/><circle class="kus dolu" cx="58" cy="52" r="2"/>`,
  merdiven: `<path class="cz" d="M32 4V96M68 4V96" stroke-width="3"/><path class="cz" d="M32 16H68M32 28H68M32 52H68M32 64H68M32 88H68"/>
    <rect class="cz koyu" x="8" y="74" width="84" height="6"/><path class="kus" d="M32 38Q50 50 68 38"/>`,
  doner_tabla: `<rect class="cz" x="12" y="20" width="76" height="22" rx="3" fill="#ffc107"/><rect class="cz koyu" x="22" y="44" width="56" height="12"/>
    <path class="cz ince" d="M28 44v12M36 44v12M44 44v12M52 44v12M60 44v12M68 44v12"/><path class="cz" d="M30 56V96M70 56V96M30 70L70 86"/>
    <path class="kus" d="M22 43L30 40L38 43L46 40L54 43L62 40L70 43L78 40"/>`,
  kabin: `<rect class="cz" x="16" y="12" width="68" height="8" fill="#ffc107"/><rect class="cz dolu" x="18" y="20" width="64" height="66" rx="4"/>
    <rect class="cz" x="26" y="28" width="48" height="32" fill="#cfe3ef"/><rect class="cz koyu" x="26" y="66" width="14" height="10"/><path class="kus" d="M30 32L40 42L36 47L50 54L58 52"/>`,
  bom: `<path class="cz" d="M4 30H96M4 70H96" stroke-width="3.4"/><path class="cz" d="M4 70L20 30L36 70L52 30L68 70L84 30L96 58"/>
    <path class="kus" d="M52 30Q48 52 68 70" stroke-width="3"/><path class="kus" d="M54 46l6 2"/>`,
  araba: `<rect class="cz dolu" x="30" y="14" width="40" height="20" rx="3"/><rect class="cz koyu" x="12" y="34" width="76" height="10" rx="2"/>
    <circle class="cz koyu" cx="26" cy="50" r="6"/><circle class="cz koyu" cx="74" cy="50" r="6"/><rect class="cz dolu" x="14" y="56" width="24" height="32"/><rect class="cz dolu" x="62" y="56" width="24" height="32"/>
    <path class="kus" d="M48 34L53 40L48 43L53 47"/>`,
  halat: `<rect class="cz dolu" x="40" y="4" width="20" height="92" rx="4"/><path class="cz ince" d="M40 10L60 20M40 22L60 32M40 34L60 44M40 58L60 68M40 70L60 80M40 82L60 92"/>
    <path class="kus" d="M60 44l10-6M60 49l12 1M60 54l9 7M40 46l-10-5M40 52l-11 4"/>`,
  kanca: kancaCiz(`<path class="kus" d="M55 66L60 72L56 76L61 80"/>`),
  kanca_mandali: kancaCiz(`<path class="cz kesik" d="M49 44L72 47"/><path class="kus" d="M49 44L60 22"/><path class="kus" d="M54 40l4-4l-1 6l4-4"/><circle class="cz dolu" cx="49" cy="44" r="3"/>`),
  karsi_bom: `<rect class="cz" x="6" y="58" width="88" height="12" fill="#ffc107"/><path class="cz ince" d="M10 64H90"/>
    <path class="cz" d="M12 58V26M36 58V26M60 58V26M84 58V26M12 26H60M12 42H60"/><path class="kus" d="M60 26H84M60 42H84" stroke-dasharray="3 2.5"/><path class="kus" d="M66 30l12 8M78 30l-12 8"/>`,
  karsi_agirlik: `<rect class="cz" x="8" y="16" width="84" height="10" fill="#ffc107"/>${[16, 34, 52, 70].map(x => `<rect class="cz koyu" x="${x}" y="26" width="15" height="64" rx="2"/>`).join('')}
    <path class="kus" d="M56 36L62 50L56 60L63 76"/>`,
  gergi_halati: `<path class="cz" d="M24 96L30 12L36 96" fill="#ffc107"/><path class="cz" d="M30 14L94 68M30 14L6 58"/><path class="cz" d="M36 70H96" stroke-width="3.4"/>
    <path class="kus" d="M80 56l6-9M84 60l10-3M82 64l5 7"/>`,
  moment_sinirlayici: `<rect class="cz dolu" x="14" y="16" width="72" height="66" rx="5"/><rect class="cz" x="24" y="26" width="52" height="24" rx="2" fill="#2b2f34"/>
    <rect x="28" y="31" width="30" height="14" fill="#8bc34a"/><rect class="kus" x="58" y="31" width="14" height="14"/><text class="olcu k" x="50" y="70" style="font-size:13px">%110</text>`,
  anemometre: `<path class="cz" d="M50 40V92"/><rect class="cz koyu" x="40" y="84" width="20" height="8"/><path class="cz" d="M50 34L22 26M50 34L78 26M50 34V12"/>
    <circle class="cz dolu" cx="20" cy="26" r="7"/><circle class="cz dolu" cx="80" cy="26" r="7"/><circle class="cz dolu" cx="50" cy="10" r="7"/><circle class="cz koyu" cx="50" cy="34" r="5"/>
    <path class="kus" d="M68 52l14 14M82 52l-14 14"/>`,
  ikaz_lambasi: `<rect class="cz koyu" x="30" y="70" width="40" height="12" rx="2"/><path class="cz" d="M34 70V44Q34 28 50 28Q66 28 66 44V70Z" fill="#ef9a9a"/><path class="cz ince" d="M34 52H66"/>
    <path class="kus" d="M76 14l12 12M88 14l-12 12"/><path class="kus" d="M22 40L12 36M20 54H10" stroke-dasharray="2.5 2"/>`,
  kapasite_levhasi: `<rect class="cz" x="10" y="28" width="80" height="44" rx="3" fill="#fff"/><text class="olcu" x="50" y="55" style="font-size:14px">6,0 t</text>
    <path class="kus" d="M16 68L34 32M30 70L50 30M46 70L66 30M62 70L82 30" stroke-dasharray="3 2.5"/>`,
  topraklama: `<path class="cz" d="M22 8V40Q22 54 36 54H46" stroke="#7cb342" stroke-width="4"/><path class="cz" d="M58 54H70V78" stroke="#7cb342" stroke-width="4"/>
    <path class="cz" d="M56 80H84M61 86H79M66 92H74"/><rect class="cz koyu" x="16" y="6" width="12" height="8"/><path class="kus" d="M46 48l4 12M54 48l-4 12M48 44l-4-6M56 64l4 6"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (sarı kafes çelik, beton temel ve karşı ağırlık, çelik halat, şantiye zemini) ----
const malzemeler = mat => ({
  sari: mat('#f2b200', 0.2, 0.45), celik: mat('#4b5157', 0.45, 0.5), teker: mat('#5a6067', 0.8, 0.35), motor: mat('#4f6d8a', 0.35, 0.45),
  tambur: mat('#a7aeb5', 0.85, 0.35), halat: mat('#55595e', 0.8, 0.45), kanca: mat('#3d4248', 0.6, 0.4), krom: mat('#dfe3e8', 1, 0.15),
  gri: mat('#8a9097', 0.3, 0.5), siyah: mat('#1c1e21', 0.1, 0.6), izgara: mat('#9aa0a6', 0.6, 0.55), lamba: mat('#e53935', 0.1, 0.3),
  beton: mat('#bdbab2', 0, 0.95), agirlik: mat('#a9a59c', 0, 0.9), zemin: mat('#d8d2c4', 0, 0.95), kabin: mat('#e8e6df', 0.1, 0.5),
  cam: mat('#8fb6cc', 0.3, 0.1, { transparent: true, opacity: 0.75 }), kablo: mat('#7cb342', 0.1, 0.5), bakir: mat('#b87333', 0.8, 0.35)
})

const kt = (w, h, d) => new THREE.BoxGeometry(w, h, d)
// Ekseni x ya da z olan silindir
const silX = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateZ(Math.PI / 2)
const silZ = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateX(Math.PI / 2)
const dokuMat = d => new THREE.MeshStandardMaterial({ map: d, roughness: 0.55 })
// Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (vurgu.isik). sahne.js yalnız ışığı (emissive) olan malzemeyi ışıttığı için
// anahtarlı parçaların ışıksız malzemelerine gözle görülmeyen bir ışık (#000001) verilir.
const isikli = ekle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && m.material.emissive && !m.material.emissive.getHex()) m.material.emissive.setHex(1) })
  ekle(ad, ...nesneler)
}

function modelKur(model, ekleAsil, M) {
  const ekle = isikli(ekleAsil)

  // ---- Şantiye zemini (modelin parçası: kadraj hesabına girer) ----
  ekle(null, mesh(new THREE.CylinderGeometry(1.0, 1.03, 0.04, 64), M.zemin, [0, -0.02, 0]))

  // ---- Beton temel bloğu + 4 temel ayağı (ankraj plakası, kısa ayak, ankraj somunları) ----
  const tm = [mesh(yb(0.56, 0.14, 0.56, 0.01), M.beton, [0, 0.07, 0])]
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    tm.push(mesh(kt(0.07, 0.012, 0.07), M.celik, [sx * h, 0.146, sz * h]), mesh(yb(0.03, 0.08, 0.03, 0.004), M.sari, [sx * h, 0.19, sz * h]))
    for (const dx of [-0.024, 0.024]) for (const dz of [-0.024, 0.024]) tm.push(mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.014, 6), M.siyah, [sx * h + dx, 0.158, sz * h + dz]))
  }
  ekle('temel', ...tm)

  // ---- Kafes kule: 4 köşe dikmesi, her bölümde yatay ve V çaprazlar (4 yüz) ----
  const YUZ = [(y, t) => [h, y, t], (y, t) => [-h, y, t], (y, t) => [t, y, h], (y, t) => [t, y, -h]]
  const ku = []
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) ku.push(cubuk([sx * h, KB, sz * h], [sx * h, KT, sz * h], 0.011, M.sari, true))
  for (let k = 0; k <= NB; k++) for (const f of YUZ) ku.push(cubuk(f(KB + k * SH, -h), f(KB + k * SH, h), 0.005, M.sari))
  for (let k = 0; k < NB; k++) {
    const y0 = KB + k * SH, ym = y0 + SH / 2, y1 = y0 + SH
    for (const f of YUZ) ku.push(cubuk(f(y0, -h), f(ym, h), 0.005, M.sari), cubuk(f(ym, h), f(y1, -h), 0.005, M.sari))
  }
  ekle('kule', ...ku)
  // Bölüm birleşimleri: köşelerde bağlantı burcu + yatay pim
  const pm = []
  for (let k = 1; k < NB; k++) for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const y = KB + k * SH
    pm.push(mesh(kt(0.032, 0.05, 0.032), M.celik, [sx * h, y, sz * h]), mesh(silX(0.006, 0.006, 0.056, 10), M.krom, [sx * h, y, sz * h]))
  }
  ekle('kule_pimi', ...pm)

  // ---- Kule içi merdiven + iki dinlenme platformu ----
  const mr = [cubuk([-0.03, KB, -0.055], [-0.03, KT, -0.055], 0.004, M.gri), cubuk([0.03, KB, -0.055], [0.03, KT, -0.055], 0.004, M.gri)]
  for (let y = KB + 0.04; y < KT; y += 0.07) mr.push(cubuk([-0.03, y, -0.055], [0.03, y, -0.055], 0.003, M.gri))
  for (const k of [3, 6]) mr.push(mesh(kt(0.16, 0.006, 0.1), M.izgara, [0, KB + k * SH + 0.004, 0.03]))
  ekle('merdiven', ...mr)

  // ---- Döner tabla: dönme çemberi (dişli), sarı tabla, altında iki dönme motoru ----
  ekle('doner_tabla', mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.035, 32), M.celik, [0, KT + 0.0175, 0]), mesh(new THREE.TorusGeometry(0.126, 0.006, 6, 40).rotateX(Math.PI / 2), M.siyah, [0, KT + 0.012, 0]),
    mesh(yb(0.28, 0.06, 0.26, 0.008), M.sari, [0, KT + 0.065, 0]), ...[-1, 1].map(s => mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.07, 16), M.motor, [s * 0.11, KT, -0.105])))

  // ---- Operatör kabini: tablanın +z yanına asılı, ön (+x, bom yönü) ve yan (+z) camlı ----
  ekle('kabin', mesh(yb(0.13, 0.15, 0.12, 0.012), M.kabin, [CX, CY, CZ]), mesh(kt(0.14, 0.012, 0.13), M.sari, [CX, CY + 0.081, CZ]),
    mesh(new THREE.PlaneGeometry(0.1, 0.09), M.cam, [CX + 0.0655, CY + 0.01, CZ], [0, Math.PI / 2, 0]), mesh(new THREE.PlaneGeometry(0.09, 0.08), M.cam, [CX, CY + 0.015, CZ + 0.0605]),
    mesh(kt(0.1, 0.02, 0.04), M.celik, [CX, KT + 0.07, 0.14]))

  // ---- Kule başı (sivri tepe): 4 eğik dikme tepede birleşir, iki ara kuşak; tepe başlığı ----
  const tb = [mesh(yb(0.04, 0.03, 0.04, 0.006), M.sari, [0, AP, 0])]
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) tb.push(cubuk([sx * h, DT, sz * h], [0, AP - 0.01, 0], 0.009, M.sari, true))
  for (const y of [BY + BH, 3.3]) { const w = hw(y); for (const f of [(t) => [w, y, t], (t) => [-w, y, t], (t) => [t, y, w], (t) => [t, y, -w]]) tb.push(cubuk(f(-w), f(w), 0.005, M.sari)) }
  ekle(null, ...tb)

  // ---- Kafes bom (üçgen kesit): iki alt başlık (araba rayı), üst başlık, çaprazlar, alt traversler, kök bağlantısı ----
  const NBay = 15, bay = (JL - B0) / NBay, bm = [mesh(yb(0.05, 0.05, 0.15, 0.006), M.sari, [B0 + 0.01, BY - 0.01, 0])]
  for (const z of [-BZ, BZ]) bm.push(cubuk([B0, BY, z], [JL, BY, z], 0.009, M.sari, true))
  bm.push(cubuk([hw(BY + BH), BY + BH, 0], [JL, BY + BH, 0], 0.009, M.sari, true))
  for (let i = 0; i <= NBay; i++) { const x = B0 + i * bay; bm.push(cubuk([x, BY, -BZ], [x, BY, BZ], 0.004, M.sari)) }
  for (let i = 0; i < NBay; i++) {
    const x0 = B0 + i * bay, xm = x0 + bay / 2, x1 = x0 + bay
    for (const z of [-BZ, BZ]) bm.push(cubuk([x0, BY, z], [xm, BY + BH, 0], 0.0045, M.sari), cubuk([xm, BY + BH, 0], [x1, BY, z], 0.0045, M.sari))
  }
  ekle('bom', ...bm)

  // ---- Kapasite (yük-mesafe) levhaları: bomun iki yanında, kökte ve uçta ----
  const levha = (ust, alt) => tuvalDoku(400, 220, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12)
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 104px Segoe UI, Arial'; c.fillText(ust, w / 2, 92); c.font = '700 40px Segoe UI, Arial'; c.fillText(alt, w / 2, 178)
  })
  const kl = []
  for (const [x, d] of [[0.55, levha('6,0 t', 'R ≤ 18 m')], [1.42, levha('1,6 t', 'R = 50 m')]]) for (const s of [-1, 1]) {
    kl.push(mesh(kt(0.165, 0.095, 0.004), M.gri, [x, BY + 0.05, s * 0.075]), mesh(new THREE.PlaneGeometry(0.155, 0.085), dokuMat(d), [x, BY + 0.05, s * 0.0775], [0, s > 0 ? 0 : Math.PI, 0]))
  }
  ekle('kapasite_levhasi', ...kl)

  // ---- Araba (troley): alt başlıklar üzerinde 4 tekerlek, yan levhalar, alt çerçeve, iki halat makarası ----
  const ar = [mesh(yb(0.14, 0.03, 0.18, 0.005), M.celik, [TX, BY - 0.045, 0])]
  for (const z of [-1, 1]) ar.push(mesh(kt(0.14, 0.06, 0.006), M.celik, [TX, BY - 0.01, z * 0.084]))
  for (const dx of [-0.045, 0.045]) for (const z of [-1, 1]) ar.push(mesh(silZ(0.014, 0.014, 0.012, 16), M.teker, [TX + dx, BY + 0.023, z * BZ]))
  for (const z of [-1, 1]) ar.push(mesh(silX(0.022, 0.022, 0.012, 20), M.siyah, [TX, BY - 0.075, z * 0.05]))
  ekle('araba', ...ar)

  // ---- Karşı bom: iki yan kiriş, traversler, yürüme ızgarası, iki yanda korkuluk ----
  const kb = []
  for (const z of [-0.08, 0.08]) kb.push(mesh(yb(0.7, 0.05, 0.03, 0.006), M.sari, [-0.43, 2.9, z]))
  for (let x = -0.12; x > -0.6; x -= 0.11) kb.push(mesh(kt(0.02, 0.02, 0.16), M.sari, [x, 2.885, 0]))
  kb.push(mesh(kt(0.46, 0.006, 0.13), M.izgara, [-0.36, 2.928, 0]))
  for (const z of [-0.095, 0.095]) {
    for (const x of [-0.14, -0.29, -0.44, -0.58]) kb.push(cubuk([x, 2.925, z], [x, 3.0, z], 0.004, M.sari))
    kb.push(cubuk([-0.14, 3.0, z], [-0.58, 3.0, z], 0.0045, M.sari), cubuk([-0.14, 2.962, z], [-0.58, 2.962, z], 0.003, M.sari))
  }
  ekle('karsi_bom', ...kb)
  // Kaldırma vinci (tambur + redüktör + motor) ve elektrik panosu karşı bom üzerinde
  ekle(null, mesh(silZ(0.035, 0.035, 0.09, 24), M.tambur, [-0.4, 2.975, 0]), mesh(silZ(0.045, 0.045, 0.006, 24), M.celik, [-0.4, 2.975, 0.048]), mesh(silZ(0.045, 0.045, 0.006, 24), M.celik, [-0.4, 2.975, -0.048]),
    mesh(yb(0.03, 0.06, 0.07, 0.005), M.gri, [-0.46, 2.965, 0]), mesh(silX(0.028, 0.028, 0.08, 20), M.motor, [-0.515, 2.968, 0]), mesh(yb(0.06, 0.08, 0.04, 0.006), M.gri, [-0.25, 2.972, -0.04]))

  // ---- Karşı ağırlık: karşı bom ucunda kirişler arasına dizili 4 beton blok, kaldırma kulakları ----
  const ag = []
  for (let i = 0; i < 4; i++) { const x = -0.625 - i * 0.045; ag.push(mesh(yb(0.04, 0.26, 0.12, 0.006), M.agirlik, [x, 2.82, 0]), mesh(new THREE.TorusGeometry(0.01, 0.003, 6, 12), M.celik, [x, 2.955, 0], [0, Math.PI / 2, 0])) }
  ekle('karsi_agirlik', ...ag)

  // ---- Gergi halatları (askılar): tepeden boma iki, karşı boma iki ----
  const TP = [0, AP - 0.02, 0]
  ekle('gergi_halati', cubuk(TP, [0.8, BY + BH, 0], 0.005, M.halat), cubuk(TP, [1.38, BY + BH, 0], 0.005, M.halat), cubuk(TP, [-0.74, 2.93, 0.08], 0.005, M.halat), cubuk(TP, [-0.74, 2.93, -0.08], 0.005, M.halat))

  // ---- Kaldırma halatı: vinç tamburundan bom boyunca arabaya, arabadan kanca bloğuna iki kol ----
  ekle('halat', cubuk([-0.4, 3.01, 0], [B0 + 0.03, BY + 0.02, 0], 0.004, M.halat), cubuk([B0 + 0.03, BY + 0.02, 0], [TX - 0.07, BY - 0.04, 0], 0.004, M.halat),
    cubuk([TX, BY - 0.097, 0.05], [TX, HY + 0.075 * S, 0.036 * S], 0.005, M.halat), cubuk([TX, BY - 0.097, -0.05], [TX, HY + 0.075 * S, -0.036 * S], 0.005, M.halat))

  // ---- Kanca bloğu (makara kapakları, traversa) + kanca (gövde, çanak, uç) + emniyet mandalı; ölçekli grup ----
  const kg = (...n) => { const g = new THREE.Group(); g.add(...n); g.position.set(TX, HY, 0); g.scale.setScalar(S); return g }
  const YB = -0.19, UC = [0.05 + 0.05 * Math.cos(rad(70)), YB + 0.05 * Math.sin(rad(70)), 0]
  ekle(null, kg(mesh(yb(0.075, 0.15, 0.12, 0.015), M.sari), mesh(silX(0.05, 0.05, 0.006, 24), M.siyah, [-0.039, 0.012, 0]), mesh(silX(0.05, 0.05, 0.006, 24), M.siyah, [0.039, 0.012, 0]),
    mesh(yb(0.065, 0.03, 0.09, 0.005), M.celik, [0, -0.09, 0])))
  ekle('kanca', kg(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 6), M.kanca, [0, -0.111, 0]), cubuk([0, -0.105, 0], [0, YB, 0], 0.014, M.kanca),
    mesh(new THREE.TorusGeometry(0.05, 0.016, 10, 28, rad(250)).rotateZ(Math.PI), M.kanca, [0.05, YB, 0]), mesh(new THREE.SphereGeometry(0.017, 12, 10), M.kanca, UC)))
  ekle('kanca_mandali', kg(cubuk([0.01, YB + 0.066, 0], [0.058, YB + 0.056, 0], 0.0065, M.krom, true), mesh(silZ(0.006, 0.006, 0.034, 10), M.krom, [0.01, YB + 0.066, 0])))

  // ---- Moment sınırlayıcı: kule başının -z yüzünde kutu + gösterge (tuval) ----
  const MY = 3.05, mw = hw(MY)
  const momentDoku = tuvalDoku(200, 170, (c, w) => {
    c.fillStyle = '#c9ced4'; c.fillRect(0, 0, w, 170); c.fillStyle = '#1f2328'; c.fillRect(18, 18, w - 36, 70)
    c.fillStyle = '#8bc34a'; c.fillRect(28, 32, 96, 42); c.fillStyle = '#ffb300'; c.fillRect(126, 32, 22, 42)
    c.fillStyle = '#1f2328'; c.font = '800 34px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('MOMENT', w / 2, 136)
  })
  ekle('moment_sinirlayici', cubuk([-mw, MY, -mw], [mw, MY, -mw], 0.005, M.celik), mesh(yb(0.08, 0.07, 0.03, 0.006), M.gri, [0, MY, -mw - 0.02]),
    mesh(new THREE.PlaneGeometry(0.07, 0.06), dokuMat(momentDoku), [0, MY, -mw - 0.0355], [0, Math.PI, 0]), mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.02, 8), M.siyah, [0.025, MY - 0.045, -mw - 0.02]))

  // ---- Rüzgâr ölçer (anemometre): tepeye yakın kol, direk, ölçüm kutusu, üç kepçeli rotor ----
  const AX = -0.13, AY = AP, an = [cubuk([-hw(3.5), 3.5, 0], [AX, 3.5, 0], 0.004, M.gri), cubuk([AX, 3.5, 0], [AX, AY, 0], 0.004, M.gri),
    mesh(yb(0.025, 0.025, 0.02, 0.004), M.gri, [AX, 3.52, 0.014]), mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.018, 12), M.siyah, [AX, AY, 0])]
  for (let k = 0; k < 3; k++) {
    const a = k * Math.PI * 2 / 3, ux = Math.cos(a), uz = Math.sin(a)
    an.push(cubuk([AX, AY, 0], [AX + 0.04 * ux, AY, 0.04 * uz], 0.0025, M.siyah))
    const kp = mesh(new THREE.SphereGeometry(0.012, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.krom, [AX + 0.04 * ux, AY, 0.04 * uz])
    kp.rotation.set(0, -a, Math.PI / 2) // kepçe ağzı dönüş yönüne bakar
    an.push(kp)
  }
  ekle('anemometre', ...an)

  // ---- Uçak ikaz lambası (kırmızı): tepe başlığının üstünde ----
  ekle('ikaz_lambasi', mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.012, 16), M.siyah, [0, AP + 0.021, 0]), mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.025, 16), M.lamba, [0, AP + 0.039, 0]),
    mesh(new THREE.SphereGeometry(0.013, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.lamba, [0, AP + 0.051, 0]))

  // ---- Topraklama: kule dikmesinden temel üstünden zemine kablo, bakır topraklama çubuğu + kelepçe ----
  ekle('topraklama', mesh(kt(0.02, 0.03, 0.02), M.celik, [h + 0.014, 0.34, -h]), cubuk([h + 0.014, 0.33, -h], [h + 0.03, 0.15, -h - 0.03], 0.005, M.kablo),
    cubuk([h + 0.03, 0.15, -h - 0.03], [0.285, 0.15, -0.2], 0.005, M.kablo), cubuk([0.285, 0.15, -0.2], [0.295, 0.005, -0.22], 0.005, M.kablo), cubuk([0.295, 0.005, -0.22], [0.42, 0.005, -0.3], 0.005, M.kablo),
    mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 10), M.bakir, [0.42, 0.035, -0.3]), mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.012, 10), M.celik, [0.42, 0.02, -0.3]))

  // ---- Periyodik kontrol etiketi: ilk kule bölümünün +x yüzünde levha üzerinde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', cubuk([h + 0.012, 0.52, -h], [h + 0.012, 0.52, h], 0.004, M.celik), mesh(kt(0.004, 0.09, 0.09), M.gri, [h + 0.016, 0.52, 0]),
    mesh(new THREE.CircleGeometry(0.038, 28), dokuMat(pkDoku()), [h + 0.0185, 0.52, 0], [0, Math.PI / 2, 0]))

  // Görünmez denge parçası: sınır kutusu kule eksenine göre simetrik olur. sahne.js dönüş merkezini sınır küresinin merkezine koyar;
  // böylece vinç taslaktaki gibi kule ekseni etrafında döner (bom yüzünden merkez kuleden ~30 cm kaymasın). Box3 görünmez nesneyi de sayar.
  const denge = mesh(kt(0.001, 0.001, 0.001), M.gri, [-new THREE.Box3().setFromObject(model).max.x, BY, 0])
  denge.visible = false
  ekle(null, denge)

  kadrajaBagla(model)
}

// ---- Kadraj (taslaktan): kamera uzaklığı her dönüş açısında aynı, model hiçbir açıda kadrajdan çıkmaz ----
// Model 10 cm'lik yatay dilimlere bölünür, her dilimde kule eksenine en uzak köşe noktası alınır; o yarıçaptaki halkalar her açıda modeli sarar.
// Her halka noktası yatayda kartlardan kalan genişliğe (f · tan h), dikeyde sahne.js'teki gibi %15 payla sığar.
// Kamera ilk çizimde ele geçer (scene.onBeforeRender): ilk açı verilir, uzaklık ataması (position.setLength) bu hesaba bağlanır.
// shortcut: f, sahne.js'in kart payı formülünün kopyası (kart 196 px, dar sahnede 52; kenar 16 + 24); sahne.js'e kadraj seçeneği gelirse oraya taşınmalı.
function kadrajaBagla(model) {
  const sahne = model.parent // sahne.js modeli sahneye ekleyip modelKur'u çağırır; sahnesiz (testte) yalnız model kurulur
  if (!sahne) return
  model.updateMatrixWorld(true)
  const kure = new THREE.Box3().setFromObject(model).getBoundingSphere(new THREE.Sphere()), c = kure.center // sahne.js'in dönüş merkezi (kule ekseninde)
  const zarf = new Map(), v = V(0, 0, 0)
  model.traverse(m => {
    if (!m.isMesh || !m.visible) return
    const pos = m.geometry.attributes.position
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld)
      const k = Math.floor(v.y / 0.1), r = Math.hypot(v.x - c.x, v.z - c.z), d = zarf.get(k)
      if (!d) zarf.set(k, { r, y0: v.y, y1: v.y }); else { d.r = Math.max(d.r, r); d.y0 = Math.min(d.y0, v.y); d.y1 = Math.max(d.y1, v.y) }
    }
  })
  const ORNEK = []
  for (const { r, y0, y1 } of zarf.values()) for (const y of [y0, y1]) for (let a = 0; a < 24; a++) ORNEK.push(V(Math.cos(a * Math.PI / 12) * r, y - c.y, Math.sin(a * Math.PI / 12) * r))
  const yon = V(0, 0, 0), sagY = V(0, 0, 0), yukari = V(0, 0, 0), boyut = new THREE.Vector2()
  const onceki = sahne.onBeforeRender
  sahne.onBeforeRender = function (renderer, s, cam, ...a) {
    sahne.onBeforeRender = onceki
    const uzat = cam.position.setLength
    cam.position.setLength = function (L) {
      const tv = Math.tan(rad(cam.fov) / 2), W = renderer.getSize?.(boyut).x
      // Kartlardan kalan yatay pay; kutu boyu okunamazsa sahne.js'in küre uzaklığından (L) geri bulunur
      const F = W ? Math.max(0.3, (W - 2 * ((W < 640 ? 52 : 196) + 40)) / W) * tv * cam.aspect : kure.radius / L
      yon.copy(this).normalize(); sagY.set(0, 1, 0).cross(yon).normalize(); yukari.copy(yon).cross(sagY)
      let d = 0
      for (const p of ORNEK) { const z = p.dot(yon); d = Math.max(d, z + Math.abs(p.dot(sagY)) / F, z + Math.abs(p.dot(yukari)) * 1.15 / tv) }
      return uzat.call(this, d)
    }
    // İlk açı (taslaktaki gibi): önden −20°, bom sağa uzanır, kabin görünür
    const k = new THREE.Spherical().setFromVector3(cam.position.clone().sub(c))
    k.theta = rad(-20)
    cam.position.setFromSpherical(k).setLength(k.radius).add(c)
    cam.lookAt(c); cam.updateMatrixWorld()
    onceki.call(this, renderer, s, cam, ...a)
  }
}

export default {
  ADLAR: MODEL_PARCALARI['kule-vinc'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.8, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
