// Mobil vinç (teleskopik bom, 50 t, çalışma konumunda) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\mobil-vinc-bulgu-3b.html.
// Model: araç x boyunca, sürücü kabini +x'te (solda, -z); üst yapı bomu öne (kabin üstüne) çevirmiş; y yukarı; ölçüler metre (sahne ölçeği küçültülmüş).
// Taslaktaki gibi: asfalt zemin ve sarı çizgiler modelin parçası (kadraja girer); yuvarlak platform gizli (platform.olcek 0).
// Taslaktan farkı: dört denge ayağı, dört ayak tablası ve sekiz teker anahtarlı (anahtar tüm örnekleri kapsar; taslakta sağ öndekiler);
// işaret noktaları bütün parçalarda (ilk altısı taslaktan); dikey kadraj payı sahne.js'teki gibi %15.
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): A2B ağırlığının zinciri bağlı, mandal kapalı, sızıntı yok.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const rad = THREE.MathUtils.degToRad
// Aks yerleri, teker yarıçapı / ekseni, denge ayağı x'leri ve açılmış ayak z'si
const AKS = [0.82, 0.55, -0.55, -0.82], TR = 0.11, TY = 0.125, TZ = 0.235, OXS = [0.2, -0.99], OZ = 0.73
// Bom: mafsal noktası, kalkış açısı; P(s, k, z) = bom ekseni boyunca s, bomun üst yönüne k
const BX = -0.62, BY = 0.62, BA = rad(35), CA = Math.cos(BA), SA = Math.sin(BA)
const P = (s, k = 0, z = 0) => [BX + s * CA - k * SA, BY + s * SA + k * CA, z]
// Makara başlığı merkezi, kanca bloğu x / ortası, kanca çanağı merkezi, kaldırma tamburu
const SH = P(2.2, 0), HX = SH[0] + 0.05, HY = 1.0, YB = HY - 0.19, DX = -0.83, DY = 0.6
// Operatör kabini ortası, ikaz lambası tabanı
const OCX = -0.1, OCY = 0.55, OCZ = 0.17, LY = OCY + 0.1425

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  denge_ayagi: [OXS[0], 0.12, OZ + 0.033], halat: [HX, 1.45, 0.03], lmi: P(0.25, 0, -0.12), a2b_salteri: P(2.08, -0.04, 0.085),
  kanca_mandali: [HX + 0.034, YB + 0.06, 0.008], bom_silindiri: [-0.07, 0.7, 0.04],
  sasi: [-0.3, 0.28, 0.285], teker: [AKS[0], TY + 0.088, TZ + 0.0375], ayak_tablasi: [OXS[0] + 0.07, 0.025, OZ + 0.07], surucu_kabini: [1.1005, 0.51, -0.1575],
  ust_yapi: [-0.3, 0.38, 0.23], karsi_agirlik: [-0.995, 0.58, 0.235], tambur: [DX, DY + 0.0615, 0.0055], bom: P(0.6, 0.075, 0.04), bom_ucu: P(2.19, 0, 0.054),
  kanca: [HX + 0.05, YB - 0.05, 0.016], operator_kabini: [OCX + 0.06, OCY + 0.03, OCZ + 0.0705], yuk_tablosu: [OCX - 0.09, OCY - 0.01, OCZ + 0.0732],
  ikaz_lambasi: [OCX - 0.08, LY + 0.062, OCZ], pk_etiketi: [0.93, 0.4, -0.2858]
}
// Noktanın baktığı yön (yüzey normali): kamera bu yüzün gerisindeyse nokta arkada. Vinç geniş: eksene göre değil, noktanın yüzüne göre (taslaktaki kural).
// Yönü olmayan nokta (ince parça ya da üst yüz) her açıdan görünür.
const YON = {
  denge_ayagi: [0, 0.4, 1], lmi: [0, 0.3, -1], a2b_salteri: [0.3, 0.3, 1],
  sasi: [0, 0, 1], teker: [0, 0, 1], ayak_tablasi: [0, 0.4, 1], surucu_kabini: [1, 0, 0], ust_yapi: [0, 0, 1], karsi_agirlik: [0, 0, 1], bom_ucu: [0, 0, 1],
  operator_kabini: [0, 0, 1], yuk_tablosu: [0, 0, 1], pk_etiketi: [0, 0, -1]
}
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const kancaCiz = kus => `<rect class="cz koyu" x="32" y="4" width="24" height="10" rx="2"/><rect class="cz dolu" x="39" y="14" width="10" height="26"/>
    <path class="cz dolu" d="M39 40V58A20 20 0 0 0 79 58V48H69V58A10 10 0 0 1 49 58V40Z"/>${kus}`
const CIZIM = {
  denge_ayagi: `<rect class="cz" x="4" y="20" width="62" height="14" rx="2" fill="#ffc107"/><rect class="cz" x="58" y="14" width="22" height="24" rx="3" fill="#ffc107"/>
    <rect class="cz koyu" x="62" y="38" width="14" height="24"/><rect class="cz dolu" x="65" y="62" width="8" height="14"/><rect class="cz koyu" x="56" y="76" width="26" height="6" rx="2"/>
    <path class="cz" d="M4 90H96"/><path class="kus" d="M88 46V70M83 64l5 6l5-6"/>${damla(70, 88)}`,
  ayak_tablasi: `<rect class="cz dolu" x="46" y="10" width="10" height="34"/><rect class="cz koyu" x="34" y="44" width="34" height="8" rx="2"/>
    <rect class="cz" x="8" y="52" width="86" height="14" rx="2" fill="#3a3f45"/><path class="cz" d="M4 72H96"/><path class="kus" d="M22 52L28 60L24 64L30 66M74 52L70 58L76 62L72 66"/>`,
  sasi: `<rect class="cz dolu" x="4" y="36" width="92" height="18" rx="2"/><path class="cz ince" d="M20 36v18M38 36v18M62 36v18M80 36v18"/>
    <circle class="cz koyu" cx="20" cy="66" r="10"/><circle class="cz koyu" cx="40" cy="66" r="10"/><circle class="cz koyu" cx="62" cy="66" r="10"/><circle class="cz koyu" cx="82" cy="66" r="10"/>
    <path class="kus" d="M50 34L54 42L48 46L53 56"/>`,
  teker: `<circle class="cz" cx="50" cy="50" r="38" fill="#2b2f34"/><circle class="cz dolu" cx="50" cy="50" r="22"/><circle class="cz koyu" cx="50" cy="50" r="7"/>
    ${[0, 72, 144, 216, 288].map(a => `<circle class="cz" cx="${50 + 14 * Math.cos(a * Math.PI / 180)}" cy="${50 + 14 * Math.sin(a * Math.PI / 180)}" r="2.4" fill="#7b8189"/>`).join('')}<path class="kus" d="M70 22L78 30L74 34L82 40"/>`,
  surucu_kabini: `<path class="cz dolu" d="M14 88V26Q14 16 24 16H70L86 40V88Z"/><path class="cz" d="M24 24H66L78 42H24Z" fill="#cfe3ef"/><rect class="cz koyu" x="24" y="52" width="30" height="30" rx="2"/>
    <path class="cz" d="M4 88H96"/><path class="kus" d="M40 26L48 34L44 38L56 40"/>`,
  ust_yapi: `<rect class="cz" x="8" y="30" width="80" height="26" rx="3" fill="#ffc107"/><rect class="cz koyu" x="22" y="56" width="56" height="10" rx="2"/>
    <rect class="cz dolu" x="10" y="66" width="80" height="12" rx="2"/><path class="cz ince" d="M16 36v14M24 36v14M32 36v14"/>
    <circle class="kus" cx="32" cy="61" r="2.6"/><circle class="kus" cx="50" cy="61" r="2.6"/><circle class="kus" cx="68" cy="61" r="2.6"/>`,
  operator_kabini: `<rect class="cz" x="20" y="14" width="60" height="72" rx="5" fill="#ffc107"/><rect class="cz" x="28" y="22" width="44" height="38" fill="#cfe3ef"/>
    <rect class="cz koyu" x="26" y="10" width="48" height="6"/><rect class="cz koyu" x="30" y="68" width="16" height="10"/><path class="kus" d="M34 28L44 38L40 44L54 50L62 46"/>`,
  bom: `<path class="cz" d="M6 80L60 30L66 38L12 88Z" fill="#ffc107"/><path class="cz" d="M60 30L86 8L90 14L66 38Z" fill="#ffc107"/><path class="cz ince" d="M58 32L64 40"/>
    <path class="kus" d="M32 50L38 60M36 48L42 58" stroke-dasharray="3 2.5"/><path class="kus" d="M26 60Q36 50 46 44"/>`,
  bom_silindiri: `<rect class="cz koyu" x="14" y="42" width="48" height="18" rx="3"/><rect class="cz" x="62" y="46" width="28" height="10" fill="#dfe3e8"/>
    <circle class="cz dolu" cx="12" cy="51" r="7"/><circle class="cz dolu" cx="90" cy="51" r="6"/><path class="cz ince" d="M58 42v18"/>${damla(60, 70)}${damla(66, 82)}`,
  bom_ucu: `<path class="cz" d="M6 76L40 44L54 58L20 90Z" fill="#ffc107"/><rect class="cz" x="44" y="22" width="34" height="34" rx="4" fill="#ffc107"/>
    <circle class="cz" cx="66" cy="36" r="16" fill="#3a3f45"/><circle class="cz dolu" cx="66" cy="36" r="4"/><path class="cz" d="M82 36V96"/><path class="kus" d="M58 22L62 30L56 34L60 40"/>`,
  halat: `<rect class="cz dolu" x="40" y="4" width="20" height="92" rx="4"/><path class="cz ince" d="M40 10L60 20M40 22L60 32M40 70L60 80M40 82L60 92"/>
    <path class="kus" d="M40 40Q26 50 40 62M60 40Q74 50 60 62M46 40Q38 51 46 62M54 40Q62 51 54 62"/>`,
  kanca: kancaCiz(`<path class="kus" d="M55 66L60 72L56 76L61 80"/>`),
  kanca_mandali: kancaCiz(`<path class="cz kesik" d="M49 44L72 47"/><path class="kus" d="M49 44Q58 40 62 30"/><circle class="cz dolu" cx="49" cy="44" r="3"/>`),
  tambur: `<rect class="cz koyu" x="14" y="24" width="6" height="52"/><rect class="cz koyu" x="80" y="24" width="6" height="52"/><rect class="cz dolu" x="20" y="30" width="60" height="40" rx="3"/>
    <path class="cz ince" d="M27 30v40M34 30v40M41 30v40M48 30v40M55 30v40M62 30v40M69 30v40"/><path class="cz" d="M50 30V6"/><path class="kus" d="M52 28L62 72" stroke-width="3.4"/><path class="kus" d="M60 30L66 26L70 32"/>`,
  karsi_agirlik: `<rect class="cz" x="16" y="18" width="68" height="20" rx="3" fill="#4b5157"/><rect class="cz" x="16" y="40" width="68" height="20" rx="3" fill="#4b5157"/>
    <rect class="cz" x="16" y="62" width="68" height="20" rx="3" fill="#4b5157"/><circle class="cz dolu" cx="26" cy="28" r="3"/><circle class="cz dolu" cx="74" cy="28" r="3"/>
    <circle class="cz dolu" cx="26" cy="50" r="3"/><circle class="kus" cx="74" cy="50" r="4"/><path class="kus" d="M80 46l8-4M80 54l8 4"/>`,
  lmi: `<rect class="cz" x="12" y="18" width="76" height="54" rx="5" fill="#2b2f34"/><rect class="cz" x="18" y="24" width="64" height="38" fill="#10161c"/>
    <text class="olcu" x="40" y="44" style="font-size:13px;fill:#d32f2f">%100</text><text class="olcu" x="40" y="57" style="fill:#cfd8dc">L ?? m</text>
    <rect class="cz koyu" x="36" y="72" width="28" height="12"/><path class="kus" d="M66 32l10 10M76 32l-10 10"/>`,
  a2b_salteri: `<path class="cz" d="M6 40L46 12L54 22L14 50Z" fill="#ffc107"/><rect class="cz" x="40" y="26" width="18" height="16" rx="2" fill="#ff9800"/>
    <path class="cz" d="M74 8V96" stroke-width="3"/><path class="cz kesik" d="M49 42L56 56"/><path class="kus" d="M60 62L70 72" stroke-dasharray="2 2"/><path class="kus" d="M54 54l4 3M62 64l3 4"/>
    <rect class="cz" x="66" y="74" width="16" height="16" rx="3" fill="#ff9800"/>`,
  ikaz_lambasi: `<rect class="cz koyu" x="30" y="70" width="40" height="12" rx="2"/><path class="cz" d="M34 70V44Q34 28 50 28Q66 28 66 44V70Z" fill="#ffb74d"/><path class="cz ince" d="M34 52H66"/>
    <path class="kus" d="M76 14l12 12M88 14l-12 12"/><path class="kus" d="M22 40L12 36M20 54H10" stroke-dasharray="2.5 2"/>`,
  yuk_tablosu: `<rect class="cz" x="22" y="10" width="56" height="80" rx="3" fill="#fff"/><path class="cz ince" d="M28 26H72M28 38H72M28 50H72M28 62H72M28 74H72M44 26V82"/>
    <text class="olcu" x="50" y="21" style="font-size:7px">YÜK TABLOSU</text><path class="kus" d="M26 80L50 30M40 84L68 28M56 86L74 50" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (sarı üst yapı ve bom, beyaz şasi, siyah lastik, koyu gri karşı ağırlık, asfalt) ----
const malzemeler = mat => ({
  sari: mat('#f2b200', 0.2, 0.45), beyaz: mat('#eceae4', 0.15, 0.45), celik: mat('#4b5157', 0.45, 0.5), agirlik: mat('#3d4248', 0.4, 0.55),
  lastik: mat('#18191b', 0, 0.88), jant: mat('#a7aeb5', 0.7, 0.35), krom: mat('#dfe3e8', 1, 0.15), tambur: mat('#a7aeb5', 0.85, 0.35), halat: mat('#55595e', 0.8, 0.45),
  kanca: mat('#3d4248', 0.6, 0.4), gri: mat('#8a9097', 0.3, 0.5), siyah: mat('#1c1e21', 0.1, 0.6), turuncu: mat('#ff9800', 0.1, 0.3), tabla: mat('#2f3236', 0.1, 0.8),
  asfalt: mat('#5c5f63', 0, 0.95), cizgi: mat('#e8c547', 0, 0.8), cam: mat('#8fb6cc', 0.3, 0.1, { transparent: true, opacity: 0.75 })
})

const kt = (w, h, d) => new THREE.BoxGeometry(w, h, d)
// Ekseni x ya da z olan silindir
const silX = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateZ(Math.PI / 2)
const silZ = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateX(Math.PI / 2)
// Bom ekseni boyunca duran parça grubu (yerel x = bom boyunca s, yerel y = bomun üst yönü k)
function bomGrubu(...nesneler) { const g = new THREE.Group(); g.position.set(BX, BY, 0); g.rotation.z = BA; g.add(...nesneler); return g }
const doku = (d, ek = {}) => new THREE.MeshStandardMaterial({ map: d, roughness: 0.5, ...ek })
// Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (vurgu.isik). sahne.js yalnız ışığı (emissive) olan malzemeyi ışıttığı için
// anahtarlı parçaların ışıksız malzemelerine gözle görülmeyen bir ışık (#000001) verilir.
const isikli = ekle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && m.material.emissive && !m.material.emissive.getHex()) m.material.emissive.setHex(1) })
  ekle(ad, ...nesneler)
}

function modelKur(model, ekleAsil, M) {
  const ekle = isikli(ekleAsil)

  // ---- Asfalt zemin + sarı çalışma alanı çizgileri (modelin parçası: kadraj hesabına girer) ----
  ekle(null, mesh(yb(2.9, 0.04, 1.8, 0.012), M.asfalt, [0.05, -0.02, 0]))
  for (const z of [-0.84, 0.84]) ekle(null, mesh(kt(2.7, 0.002, 0.025), M.cizgi, [0.05, 0.001, z]))

  // ---- Şasi: koyu gri kutu çerçeve, beyaz üst güverte (yanlarda sarı şerit), sarı tamponlar ----
  ekle('sasi', mesh(yb(2.08, 0.12, 0.3, 0.01), M.celik, [0.02, 0.19, 0]), mesh(yb(2.12, 0.04, 0.57, 0.008), M.beyaz, [0.02, 0.27, 0]),
    mesh(yb(0.03, 0.12, 0.54, 0.006), M.sari, [1.095, 0.22, 0]), mesh(yb(0.03, 0.12, 0.54, 0.006), M.sari, [-1.055, 0.22, 0]))
  for (const z of [-0.2862, 0.2862]) ekle(null, mesh(kt(2.1, 0.012, 0.002), M.sari, [0.02, 0.27, z]))

  // ---- Tekerlekler: 4 aks, 8 teker (lastik, jant, poyra); çalışma konumunda yerden hafif kalkık ----
  for (const x of AKS) {
    ekle(null, cubuk([x, TY, -TZ], [x, TY, TZ], 0.018, M.celik))
    for (const sz of [-1, 1]) {
      const z = sz * TZ
      ekle('teker', mesh(silZ(TR, TR, 0.075, 28), M.lastik, [x, TY, z]), mesh(silZ(0.066, 0.066, 0.078, 24), M.jant, [x, TY, z]),
        mesh(silZ(0.024, 0.024, 0.084, 12), M.celik, [x, TY, z]))
    }
  }

  // ---- Denge ayakları: şasi içinde kutu yuva, dışa açılmış kiriş, dikey silindir (gövde + krom mil); altında ayak tablası (yuvarlak tabla + kare yayma plakası) ----
  for (const x of OXS) {
    ekle(null, mesh(yb(0.09, 0.08, 0.58, 0.008), M.beyaz, [x, 0.2, 0]))
    for (const sz of [-1, 1]) {
      const z = sz * OZ
      ekle('denge_ayagi', mesh(yb(0.065, 0.06, 0.44, 0.006), M.sari, [x, 0.2, sz * 0.51]), mesh(yb(0.09, 0.1, 0.09, 0.01), M.sari, [x, 0.2, z]),
        mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.07, 16), M.celik, [x, 0.12, z]), mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 14), M.krom, [x, 0.06, z]))
      ekle('ayak_tablasi', mesh(new THREE.CylinderGeometry(0.055, 0.058, 0.02, 24), M.celik, [x, 0.035, z]), mesh(yb(0.21, 0.025, 0.21, 0.006), M.tabla, [x, 0.0125, z]),
        mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 14), M.sari, [x + 0.105, 0.016, z]))
    }
  }

  // ---- Sürücü kabini: önde solda, beyaz gövde, ön ve yan cam, ayna ----
  const SKX = 0.97, SKY = 0.445, SKZ = -0.1575
  ekle('surucu_kabini', mesh(yb(0.26, 0.31, 0.255, 0.025), M.beyaz, [SKX, SKY, SKZ]),
    mesh(new THREE.PlaneGeometry(0.22, 0.13), M.cam, [1.1005, 0.51, SKZ], [0, Math.PI / 2, 0]),
    mesh(new THREE.PlaneGeometry(0.17, 0.11), M.cam, [SKX + 0.01, 0.51, -0.2857], [0, Math.PI, 0]),
    mesh(kt(0.24, 0.012, 0.004), M.sari, [SKX, 0.37, -0.2862]), mesh(kt(0.004, 0.012, 0.236), M.sari, [1.1005, 0.37, SKZ]),
    cubuk([1.08, 0.52, -0.285], [1.12, 0.52, -0.33], 0.005, M.siyah), mesh(yb(0.012, 0.06, 0.035, 0.004), M.siyah, [1.12, 0.52, -0.335]))

  // ---- Üst yapı: döner tabla (orta mafsal), sarı ana plaka, bom mafsal plakaları, solda makine dairesi (ızgaralı), sağ arkada hidrolik tank ----
  const ust = [mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 36), M.celik, [-0.35, 0.315, 0]), mesh(yb(1.03, 0.08, 0.46, 0.012), M.sari, [-0.435, 0.38, 0]),
    mesh(yb(0.62, 0.16, 0.13, 0.012), M.sari, [-0.61, 0.5, -0.165]), mesh(yb(0.5, 0.13, 0.13, 0.012), M.sari, [-0.66, 0.485, 0.165])]
  for (const z of [-0.082, 0.082]) ust.push(mesh(yb(0.26, 0.26, 0.02, 0.006), M.sari, [-0.62, 0.55, z]))
  for (let x = -0.85; x < -0.4; x += 0.05) ust.push(mesh(kt(0.012, 0.09, 0.002), M.siyah, [x, 0.5, -0.2312]))
  ekle('ust_yapi', ...ust)

  // ---- Karşı ağırlık: arkada koyu gri blok, plaka ekleri ----
  ekle('karsi_agirlik', mesh(yb(0.15, 0.28, 0.47, 0.02), M.agirlik, [-0.995, 0.48, 0]), mesh(kt(0.152, 0.006, 0.472), M.siyah, [-0.995, 0.43, 0]),
    mesh(kt(0.152, 0.006, 0.472), M.siyah, [-0.995, 0.53, 0]))

  // ---- Kaldırma vinci: flanşlı tambur, sarılı halat, yan taşıyıcılar, hidrolik motor ----
  const sarim = []
  for (let z = -0.068; z <= 0.069; z += 0.0105) sarim.push(mesh(new THREE.TorusGeometry(0.058, 0.0035, 6, 28), M.halat, [DX, DY, z]))
  ekle('tambur', mesh(silZ(0.055, 0.055, 0.15, 28), M.tambur, [DX, DY, 0]), mesh(silZ(0.068, 0.068, 0.008, 28), M.tambur, [DX, DY, -0.078]),
    mesh(silZ(0.068, 0.068, 0.008, 28), M.tambur, [DX, DY, 0.078]), ...sarim)
  ekle(null, mesh(kt(0.16, 0.2, 0.012), M.sari, [DX, 0.52, -0.094]), mesh(kt(0.16, 0.2, 0.012), M.sari, [DX, 0.52, 0.094]), mesh(silZ(0.03, 0.03, 0.05, 16), M.celik, [DX, DY, 0.125]))

  // ---- Teleskopik bom: taban + 3 kademe (kademe uçlarında koyu yaka), mafsal pimi ----
  const kademe = [[-0.12, 0.95, 0.15, 0.14], [0.9, 1.4, 0.124, 0.118], [1.35, 1.8, 0.1, 0.098], [1.75, 2.12, 0.08, 0.078]]
  const bomP = [mesh(silZ(0.03, 0.03, 0.2, 16), M.krom, [0, 0, 0])]
  kademe.forEach(([a, b, h, w], i) => {
    bomP.push(mesh(yb(b - a, h, w, 0.012), M.sari, [(a + b) / 2, 0, 0]))
    if (i < 3) bomP.push(mesh(yb(0.03, h + 0.01, w + 0.01, 0.005), M.celik, [b - 0.015, 0, 0]))
  })
  ekle('bom', bomGrubu(...bomP))

  // ---- Bom ucu makara başlığı: başlık kutusu, iki makara, yan kapak plakaları, pim ----
  ekle('bom_ucu', bomGrubu(mesh(yb(0.12, 0.11, 0.1, 0.01), M.sari, [2.16, 0, 0]), mesh(silZ(0.055, 0.055, 0.022, 24), M.siyah, [2.2, 0, -0.025]),
    mesh(silZ(0.055, 0.055, 0.022, 24), M.siyah, [2.2, 0, 0.025]), mesh(yb(0.14, 0.12, 0.008, 0.004), M.sari, [2.19, 0, -0.05]),
    mesh(yb(0.14, 0.12, 0.008, 0.004), M.sari, [2.19, 0, 0.05]), mesh(silZ(0.012, 0.012, 0.12, 10), M.krom, [2.2, 0, 0])))

  // ---- Bom kaldırma silindiri: üst yapıdan bom altına; gövde + krom mil, iki uçta bağlantı kulağı ----
  const CA0 = [-0.18, 0.43, 0], CB0 = P(0.72, -0.075), CM = CA0.map((a, i) => a + (CB0[i] - a) * 0.62)
  ekle('bom_silindiri', cubuk(CA0, CM, 0.038, M.celik), cubuk(CM, CB0, 0.022, M.krom), mesh(yb(0.08, 0.04, 0.09, 0.006), M.sari, [-0.18, 0.43, 0]),
    mesh(silZ(0.026, 0.026, 0.09, 14), M.celik, CB0))

  // ---- Kaldırma halatı: tamburdan bom üstünden makaraya, makaradan kanca bloğuna iki kol ----
  ekle('halat', cubuk([DX, DY + 0.058, 0], P(2.2, 0.055), 0.0045, M.halat),
    cubuk([HX, SH[1], 0.03], [HX, HY + 0.07, 0.03], 0.0045, M.halat), cubuk([HX, SH[1], -0.03], [HX, HY + 0.07, -0.03], 0.0045, M.halat))

  // ---- Kanca bloğu (makara kapakları, traversa) + kanca (gövde, çanak, uç) + emniyet mandalı ----
  ekle(null, mesh(yb(0.075, 0.15, 0.12, 0.015), M.sari, [HX, HY, 0]), mesh(silX(0.05, 0.05, 0.006, 24), M.siyah, [HX - 0.039, HY + 0.012, 0]), mesh(silX(0.05, 0.05, 0.006, 24), M.siyah, [HX + 0.039, HY + 0.012, 0]),
    mesh(yb(0.065, 0.03, 0.09, 0.005), M.celik, [HX, HY - 0.09, 0]))
  const UC = [HX + 0.05 + 0.05 * Math.cos(rad(70)), YB + 0.05 * Math.sin(rad(70)), 0] // kanca ucu
  ekle('kanca', mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 6), M.kanca, [HX, HY - 0.111, 0]), cubuk([HX, HY - 0.105, 0], [HX, YB, 0], 0.014, M.kanca),
    mesh(new THREE.TorusGeometry(0.05, 0.016, 10, 28, rad(250)).rotateZ(Math.PI), M.kanca, [HX + 0.05, YB, 0]), mesh(new THREE.SphereGeometry(0.017, 12, 10), M.kanca, UC))
  ekle('kanca_mandali', cubuk([HX + 0.01, YB + 0.066, 0], [HX + 0.058, YB + 0.056, 0], 0.0065, M.krom, true), mesh(silZ(0.006, 0.006, 0.034, 10), M.krom, [HX + 0.01, YB + 0.066, 0]))

  // ---- A2B şalteri: başlığın yanında şalter kutusu, zincir, halat kolunu saran ağırlık ----
  const A2 = P(2.08, -0.04, 0.068), AG = [HX, SH[1] - 0.32, 0.03]
  ekle('a2b_salteri', mesh(yb(0.04, 0.05, 0.03, 0.005), M.turuncu, A2, [0, 0, BA]), cubuk([A2[0], A2[1] - 0.025, A2[2]], [AG[0], AG[1] + 0.025, 0.045], 0.0025, M.siyah),
    mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.045, 16), M.turuncu, AG))

  // ---- Yük moment göstergesi (LMI): taban bom yanında uzunluk / açı sensörü (kablo makarası), bom boyunca kablo, operatör kabininde ekran ----
  const ekranDoku = tuvalDoku(192, 128, (c, w, h) => {
    c.fillStyle = '#10161c'; c.fillRect(0, 0, w, h); c.fillStyle = '#4caf50'; c.font = '700 30px Segoe UI, Arial'; c.fillText('%62', 12, 40)
    c.fillStyle = '#cfd8dc'; c.font = '600 18px Segoe UI, Arial'; c.fillText('L 24.6 m', 12, 74); c.fillText('α 35°', 12, 100); c.fillText('R 18.2 m', 102, 74)
    c.fillStyle = '#4caf50'; c.fillRect(12, 112, 106, 8); c.strokeStyle = '#cfd8dc'; c.strokeRect(12, 112, 168, 8)
  })
  const LR = P(0.25, 0, -0.095)
  ekle('lmi', mesh(silZ(0.045, 0.045, 0.04, 24), M.siyah, LR), mesh(yb(0.05, 0.04, 0.02, 0.004), M.gri, P(0.4, 0, -0.08), [0, 0, BA]),
    cubuk(P(0.29, 0.02, -0.08), P(2.05, 0, -0.042), 0.0025, M.siyah),
    mesh(yb(0.012, 0.05, 0.07, 0.004), M.siyah, [0.03, 0.5, OCZ]), mesh(new THREE.PlaneGeometry(0.06, 0.04), doku(ekranDoku), [0.0365, 0.5, OCZ], [0, Math.PI / 2, 0]))

  // ---- Operatör kabini: üst yapının sağında, bomun yanında; ön ve yan cam ----
  ekle('operator_kabini', mesh(yb(0.3, 0.26, 0.14, 0.02), M.sari, [OCX, OCY, OCZ]), mesh(yb(0.32, 0.015, 0.15, 0.006), M.celik, [OCX, OCY + 0.135, OCZ]),
    mesh(new THREE.PlaneGeometry(0.12, 0.16), M.cam, [OCX + 0.1505, OCY + 0.02, OCZ], [0, Math.PI / 2, 0]),
    mesh(new THREE.PlaneGeometry(0.15, 0.14), M.cam, [OCX + 0.06, OCY + 0.03, OCZ + 0.0705]))

  // ---- Yük tablosu levhası (operatör kabini yan yüzünde, tuval) ----
  const tabloDoku = tuvalDoku(180, 220, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '800 26px Segoe UI, Arial'; c.fillText('YÜK TABLOSU', w / 2, 34)
    c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(12, 52 + i * 28); c.lineTo(w - 12, 52 + i * 28); c.stroke() }
    c.beginPath(); c.moveTo(60, 52); c.lineTo(60, 192); c.stroke()
    c.font = '600 17px Segoe UI, Arial'
    ;[['3 m', '50 t'], ['6 m', '32 t'], ['10 m', '18 t'], ['16 m', '9 t'], ['24 m', '4 t']].forEach(([a, b], i) => { c.fillText(a, 36, 72 + i * 28); c.fillText(b, 118, 72 + i * 28) })
  })
  ekle('yuk_tablosu', mesh(kt(0.09, 0.11, 0.003), M.gri, [OCX - 0.09, OCY - 0.01, OCZ + 0.0715]), mesh(new THREE.PlaneGeometry(0.084, 0.104), doku(tabloDoku), [OCX - 0.09, OCY - 0.01, OCZ + 0.0732]))

  // ---- İkaz lambası (operatör kabini tepesinde döner sarı lamba) + geri vites ikazı (arka tamponda) ----
  ekle('ikaz_lambasi', mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.014, 20), M.siyah, [OCX - 0.08, LY + 0.007, OCZ]), mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 20), M.turuncu, [OCX - 0.08, LY + 0.029, OCZ]),
    mesh(new THREE.SphereGeometry(0.018, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.turuncu, [OCX - 0.08, LY + 0.044, OCZ]),
    mesh(yb(0.02, 0.035, 0.05, 0.004), M.siyah, [-1.08, 0.22, 0.17]), mesh(kt(0.002, 0.02, 0.036), M.gri, [-1.0905, 0.22, 0.17]))

  // ---- Periyodik kontrol etiketi: sürücü kabini kapısında yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.032, 28), doku(pkDoku(), { roughness: 0.6 }), [0.93, 0.4, -0.2858], [0, Math.PI, 0]))
}

export default {
  ADLAR: MODEL_PARCALARI['mobil-vinc'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.4, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
