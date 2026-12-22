// Elektrikli zincirli caraskal (monoray, 2 t) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\caraskal-bulgu-3b.html.
// Model: ray x boyunca, önü +z (butonyer, etiketler); y yukarı; ölçüler metre (sahne ölçeği küçültülmüş).
// Taslaktaki ölçüler korunur; zemin taslakta y = ZEM'de, burada her nesne ZEM kadar indirilir (sahne.js'in platformu y = 0'da). İşaret noktaları da.
// Taslaktan farkı: iki askı ve iki ray sonu durdurucusu anahtarlı (anahtar tüm örnekleri kapsar; taslakta sağdakiler); işaret noktaları bütün parçalarda (ilk altısı taslaktan).
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): mandal kapalı, tamponlar sağlam.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Monoray: ray yarı boyu, alt başlık ortası y, üst başlık ortası y, tavan altı y; ZEM: taslakta zemin (platform üstü) y
const RX = 0.36, RB = 1.33, RT = 1.43, TAV = 1.54, ZEM = 0.25
// Araba (troley) ortası x, caraskal gövdesi ortası y, kanca bloğu ortası, kanca çanak yarıçapı, çanak merkezi y; butonyer konumu
const TX = 0, HB = 1.18, HY = 0.68, KR0 = 0.03, YB = HY - 0.075, PX = TX - 0.12, PZ = 0.075, PY = 0.56
// Besleme kablosu: C ray yüksekliği ve z'si
const FY = 1.4, FZ = -0.075
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde; taslağın koordinatlarıyla, y ZEM kadar indirilir). İlk altısı taslaktan.
const NOKTA = Object.fromEntries(Object.entries({
  kanca_mandali: [TX + 0.02, YB + 0.037, 0.006], zincir: [TX + 0.01, 0.9, 0.022], fren: [TX - 0.168, HB + 0.05, 0], limit_salteri: [TX, HB - 0.045, 0.07],
  ray_sonu: [RX - 0.04, 1.36, 0.03], acil_stop: [PX, PY + 0.048, PZ + 0.037],
  ray: [-0.16, RB, 0.035], aski: [0.25, 1.49, 0.035], yuruyus_arabasi: [TX - 0.03, RB - 0.02, 0.048], govde: [TX + 0.065, HB + 0.056, 0],
  zincir_torbasi: [TX + 0.0482, 1.0, -0.0168], kanca: [TX + KR0, YB - KR0, 0.01], butonyer: [PX, PY - 0.022, PZ + 0.0201], besleme_kablosu: [-0.33, 1.49, FZ + 0.004],
  kapasite_etiketi: [0.2, (RB + RT) / 2, 0.0062], pk_etiketi: [-0.2, (RB + RT) / 2, 0.0045]
}).map(([k, [x, y, z]]) => [k, [x, y - ZEM, z]]))
// Noktanın baktığı yön (yüzey normali): kamera bu yüzün gerisindeyse nokta arkada. Ray uzun: eksene göre değil, noktanın yüzüne göre (taslaktaki kural).
// Yönü olmayan nokta (ince parça ya da üst yüz) her açıdan görünür.
const YON = {
  limit_salteri: [0, 0, 1], ray_sonu: [0, 0, 1], acil_stop: [0, 0, 1],
  ray: [0, 0, 1], yuruyus_arabasi: [0, 0, 1], zincir_torbasi: [1, 0, 1], butonyer: [0, 0, 1], kapasite_etiketi: [0, 0, 1], pk_etiketi: [0, 0, 1]
}
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const kancaCiz = kus => `<rect class="cz koyu" x="32" y="4" width="24" height="10" rx="2"/><rect class="cz dolu" x="39" y="14" width="10" height="26"/>
    <path class="cz dolu" d="M39 40V58A20 20 0 0 0 79 58V48H69V58A10 10 0 0 1 49 58V40Z"/>${kus}`
const CIZIM = {
  ray: `<path class="cz dolu" d="M20 12H80V22H55V78H80V88H20V78H45V22H20Z"/><path class="kus" d="M55 82L84 93"/><path class="kus" d="M62 78l4 4M70 78l4 4" stroke-width="2"/>`,
  aski: `<rect class="cz koyu" x="8" y="6" width="84" height="10"/><path class="cz" d="M38 16V62"/><path class="kus" d="M62 16Q72 40 62 62"/>
    <rect class="cz dolu" x="26" y="62" width="48" height="8"/><path class="cz dolu" d="M18 70H82V78H54V96H46V78H18Z"/><rect class="cz koyu" x="33" y="54" width="10" height="6"/>`,
  ray_sonu: `<rect class="cz koyu" x="4" y="62" width="92" height="9"/><rect class="cz dolu" x="76" y="22" width="14" height="40" rx="2"/>
    <rect class="cz" x="54" y="34" width="22" height="22" rx="7" fill="#3a3f45"/><path class="kus" d="M58 36L66 44L60 48L70 54"/><path class="cz ince" d="M10 54H40" stroke-dasharray="3 2"/>`,
  yuruyus_arabasi: `<rect class="cz koyu" x="6" y="44" width="88" height="8"/><circle class="cz dolu" cx="32" cy="34" r="10"/><circle class="cz dolu" cx="68" cy="34" r="10"/>
    <rect class="cz dolu" x="16" y="38" width="68" height="30" rx="4" fill="#ffd54f"/><circle class="cz koyu" cx="32" cy="34" r="3"/><circle class="cz koyu" cx="68" cy="34" r="3"/>
    <rect class="cz koyu" x="44" y="68" width="12" height="20"/><path class="kus" d="M22 30A10 10 0 0 1 30 24" stroke-width="3.6"/>`,
  govde: `<rect class="cz dolu" x="8" y="34" width="42" height="34" rx="6" fill="#ffd54f"/><path class="cz ince" d="M16 34v34M24 34v34M32 34v34M40 34v34"/>
    <rect class="cz dolu" x="50" y="28" width="22" height="46" rx="4" fill="#ffd54f"/><rect class="cz dolu" x="72" y="32" width="18" height="38" rx="6" fill="#ffd54f"/>
    <path class="cz" d="M61 14V28"/><path class="kus" d="M58 36L64 46L58 52L65 62"/>`,
  zincir: `${[8, 30, 52, 74].map(y => `<rect class="cz dolu" x="43" y="${y}" width="14" height="18" rx="7"/>`).join('')}${[20, 64, 86].map(y => `<rect class="cz koyu" x="48" y="${y}" width="4" height="12" rx="2"/>`).join('')}
    <rect class="kus" x="45" y="38" width="10" height="26" rx="5" fill="#fff"/><path class="cz ince" d="M66 38V64M62 38H70M62 64H70"/><path class="kus" d="M30 44l6 2M30 56l6-2"/>`,
  zincir_torbasi: `<path class="cz" d="M44 6V24"/><rect class="cz koyu" x="26" y="24" width="48" height="6"/><path class="cz dolu" d="M28 30H72L66 90H34Z" fill="#59605a"/>
    <path class="kus" d="M50 48L56 58L48 64L56 76"/>`,
  kanca: kancaCiz(`<path class="kus" d="M55 66L60 72L56 76L61 80"/>`),
  kanca_mandali: kancaCiz(`<path class="cz kesik" d="M49 44L72 47"/><path class="kus" d="M49 44Q60 40 64 26"/><circle class="cz dolu" cx="49" cy="44" r="3"/>`),
  limit_salteri: `<rect class="cz dolu" x="22" y="30" width="44" height="46" rx="4"/><rect class="cz koyu" x="30" y="38" width="28" height="12" rx="2"/>
    <circle class="cz koyu" cx="34" cy="64" r="4"/><circle class="cz koyu" cx="54" cy="64" r="4"/><path class="kus" d="M72 16l12 12M84 16l-12 12"/>`,
  fren: `<rect class="cz dolu" x="6" y="32" width="40" height="36" rx="4" fill="#ffd54f"/><rect class="cz dolu" x="46" y="26" width="26" height="48" rx="5" fill="#ffb74d"/>
    <path class="cz" d="M80 20V80"/><rect class="cz koyu" x="74" y="30" width="4" height="40"/><path class="kus" d="M84 34V66" stroke-dasharray="3 2"/><path class="kus" d="M88 46l6 4l-6 4"/>`,
  butonyer: `<path class="cz" d="M50 0V12"/><rect class="cz dolu" x="32" y="12" width="36" height="84" rx="6"/><circle class="cz" cx="50" cy="26" r="7" fill="#b71c1c"/>
    ${[[43, 48], [57, 48], [43, 68], [57, 68]].map(([x, y]) => `<circle class="cz koyu" cx="${x}" cy="${y}" r="5"/>`).join('')}<path class="kus" d="M34 82L42 84L38 88L46 91"/>`,
  acil_stop: `<rect class="cz dolu" x="18" y="62" width="64" height="30" rx="4"/><rect class="cz" x="34" y="52" width="32" height="10" fill="#ffc107"/>
    <path class="cz" d="M28 52Q28 26 50 26Q72 26 72 52Z" fill="#b71c1c"/><path class="kus" d="M76 20l12 12M88 20l-12 12"/>`,
  besleme_kablosu: `<rect class="cz koyu" x="4" y="12" width="92" height="8"/>${[14, 50, 86].map(x => `<rect class="cz dolu" x="${x - 5}" y="20" width="10" height="8"/>`).join('')}
    <path class="cz" d="M14 28Q32 80 50 28" stroke-width="3"/><path class="cz" d="M50 28Q62 62 68 62"/><path class="kus" d="M68 62Q78 58 86 28" stroke-width="3"/><path class="kus" d="M64 54l6 6M70 54l-6 6"/>`,
  kapasite_etiketi: `<rect class="cz" x="12" y="26" width="76" height="48" rx="3" fill="#fff"/><text class="olcu" x="50" y="56" style="font-size:20px">2 t</text>
    <path class="kus" d="M18 70L36 30M32 72L52 28M48 72L68 28M64 72L82 32" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (sarı caraskal, turuncu fren kapağı, koyu gri çelik ray, beton tavan, ahşap sandık) ----
const malzemeler = mat => ({
  sari: mat('#f2b200', 0.2, 0.45), turuncu: mat('#e8770e', 0.2, 0.45), celik: mat('#4b5157', 0.45, 0.5), ray: mat('#8a9097', 0.8, 0.35), teker: mat('#5a6067', 0.8, 0.35),
  kaucuk: mat('#1c1e21', 0, 0.8), zincir: mat('#6b7076', 0.85, 0.35), kanca: mat('#3d4248', 0.6, 0.4), krom: mat('#dfe3e8', 1, 0.15), gri: mat('#8a9097', 0.3, 0.5),
  siyah: mat('#1c1e21', 0.1, 0.6), kirmiziDugme: mat('#c62828', 0.1, 0.4), beton: mat('#cfcdc6', 0, 0.95), kanvas: mat('#2e332c', 0, 0.9),
  ahsap: mat('#c49a62', 0, 0.85), ahsapKoyu: mat('#9a7140', 0, 0.85)
})

const kt = (w, h, d) => new THREE.BoxGeometry(w, h, d)
// Ekseni x (ray boyunca) ya da z olan silindir
const silX = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateZ(Math.PI / 2)
const silZ = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateX(Math.PI / 2)
// Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (vurgu.isik). sahne.js yalnız ışığı (emissive) olan malzemeyi ışıttığı için
// anahtarlı parçaların ışıksız malzemelerine gözle görülmeyen bir ışık (#000001) verilir.
const isikli = ekle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && m.material.emissive && !m.material.emissive.getHex()) m.material.emissive.setHex(1) })
  ekle(ad, ...nesneler)
}

function modelKur(model, ekleAsil, M) {
  // Her nesne ZEM kadar iner: taslağın zemini (y = ZEM) sahne.js'in platform üstüne (y = 0) oturur
  const ekle = isikli((ad, ...nesneler) => { for (const n of nesneler) n.position.y -= ZEM; ekleAsil(ad, ...nesneler) })

  // ---- Kısa tavan parçası (beton döşeme; gölge düşürmez ki model karanlıkta kalmasın) ----
  const tavan = mesh(kt(0.8, 0.04, 0.3), M.beton, [0, TAV + 0.02, 0])
  ekle(null, tavan)
  tavan.castShadow = false

  // ---- Monoray: çelik I profil (alt başlık, gövde, üst başlık) ----
  ekle('ray', mesh(kt(2 * RX, 0.012, 0.07), M.celik, [0, RB, 0]), mesh(kt(2 * RX, 0.088, 0.008), M.celik, [0, (RB + RT) / 2, 0]), mesh(kt(2 * RX, 0.012, 0.07), M.celik, [0, RT, 0]))

  // ---- Askılar: tavan ankraj plakası, iki dişli askı çubuğu + somunlar, üst başlığa bağlantı kelepçesi ----
  for (const x of [-0.25, 0.25]) {
    const a = [mesh(kt(0.07, 0.008, 0.1), M.gri, [x, TAV - 0.004, 0]), mesh(kt(0.09, 0.012, 0.09), M.gri, [x, RT + 0.012, 0])]
    for (const z of [-0.03, 0.03]) a.push(cubuk([x, RT + 0.018, z], [x, TAV - 0.008, z], 0.005, M.krom),
      mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.008, 6), M.krom, [x, RT + 0.022, z]), mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.008, 6), M.krom, [x, TAV - 0.014, z]))
    ekle('aski', ...a)
  }

  // ---- Ray sonu durdurucuları: alt başlığa cıvatalı çelik takoz + içe bakan kauçuk tamponlar ----
  for (const sx of [-1, 1]) {
    const x = sx * (RX - 0.012)
    ekle('ray_sonu', mesh(yb(0.02, 0.05, 0.07, 0.004), M.celik, [x, RB + 0.03, 0]),
      ...[-0.022, 0.022].map(z => mesh(silX(0.013, 0.013, 0.022, 14), M.kaucuk, [x - sx * 0.021, RB + 0.022, z])))
  }

  // ---- Motorlu yürüyüş arabası: iki yan plaka, alt başlık üstünde 4 tekerlek + aks somunları, ara traversa, yürüyüş motoru ----
  const ar = []
  for (const z of [-0.044, 0.044]) ar.push(mesh(yb(0.13, 0.1, 0.008, 0.003), M.sari, [TX, RB + 0.005, z]))
  for (const x of [TX - 0.045, TX + 0.045]) for (const z of [-1, 1]) ar.push(mesh(silZ(0.017, 0.017, 0.01, 18), M.teker, [x, RB + 0.023, z * 0.022]),
    mesh(silZ(0.0045, 0.0045, 0.024, 8), M.krom, [x, RB + 0.023, z * 0.034]), mesh(silZ(0.008, 0.008, 0.006, 6), M.krom, [x, RB + 0.023, z * 0.05]))
  ar.push(mesh(kt(0.05, 0.018, 0.08), M.celik, [TX, RB - 0.035, 0]))
  ar.push(mesh(yb(0.032, 0.036, 0.016, 0.004), M.gri, [TX + 0.03, RB + 0.03, 0.056]), mesh(silZ(0.019, 0.019, 0.04, 18), M.gri, [TX + 0.03, RB + 0.03, 0.084]), mesh(silZ(0.017, 0.012, 0.008, 18), M.siyah, [TX + 0.03, RB + 0.03, 0.108]))
  ekle('yuruyus_arabasi', ...ar)
  ekle(null, cubuk([TX, RB - 0.044, 0], [TX, HB + 0.058, 0], 0.008, M.celik))

  // ---- Caraskal gövdesi: orta gövde, kanatlı motor, redüktör kapağı (sarı) ----
  const gv = [mesh(yb(0.08, 0.12, 0.11, 0.012), M.sari, [TX, HB, 0]), mesh(silX(0.048, 0.048, 0.11, 24), M.sari, [TX - 0.095, HB, 0]),
    mesh(silX(0.056, 0.056, 0.05, 24), M.sari, [TX + 0.065, HB, 0]), mesh(silX(0.05, 0.04, 0.014, 24), M.sari, [TX + 0.097, HB, 0])]
  for (let x = TX - 0.135; x <= TX - 0.05; x += 0.017) gv.push(mesh(silX(0.052, 0.052, 0.004, 24), M.sari, [x, HB, 0]))
  ekle('govde', ...gv)

  // ---- Fren: motor ucundaki turuncu fren kapağı ----
  ekle('fren', mesh(silX(0.05, 0.046, 0.036, 24), M.turuncu, [TX - 0.168, HB, 0]), mesh(silX(0.026, 0.018, 0.01, 18), M.turuncu, [TX - 0.191, HB, 0]))

  // ---- Üst / alt limit şalteri: gövde önünde gri kutu + iki pim ----
  ekle('limit_salteri', mesh(yb(0.044, 0.03, 0.014, 0.003), M.gri, [TX, HB - 0.045, 0.061]),
    mesh(silZ(0.004, 0.004, 0.01, 8), M.siyah, [TX - 0.011, HB - 0.045, 0.072]), mesh(silZ(0.004, 0.004, 0.01, 8), M.siyah, [TX + 0.011, HB - 0.045, 0.072]))

  // ---- Yük zinciri: gövdeden kanca bloğuna inen baklalar (dönüşümlü dik) ----
  const ZY = HB - 0.062, ZA = HY + 0.033, bakla = []
  for (let y = ZY, k = 0; y > ZA; y -= 0.0155, k++) {
    const g = new THREE.TorusGeometry(0.0052, 0.0018, 5, 10).scale(1, 1.55, 1)
    if (k % 2) g.rotateY(Math.PI / 2)
    bakla.push(mesh(g, M.zincir, [TX + 0.01, y - 0.008, 0.015]))
  }
  ekle('zincir', ...bakla)

  // ---- Zincir torbası (boş zincir kovası): gövde altında arkada, iki askı çubuğu ----
  ekle('zincir_torbasi', mesh(new THREE.CylinderGeometry(0.03, 0.024, 0.1, 16), M.kanvas, [TX + 0.03, 1.02, -0.035]),
    mesh(new THREE.TorusGeometry(0.03, 0.003, 6, 20).rotateX(Math.PI / 2), M.celik, [TX + 0.03, 1.07, -0.035]),
    cubuk([TX + 0.012, HB - 0.06, -0.035], [TX + 0.005, 1.07, -0.035], 0.0025, M.celik), cubuk([TX + 0.048, HB - 0.06, -0.035], [TX + 0.055, 1.07, -0.035], 0.0025, M.celik))

  // ---- Kanca bloğu (sarı) + kanca (gövde, çanak, uç) + emniyet mandalı ----
  ekle(null, mesh(yb(0.05, 0.066, 0.045, 0.01), M.sari, [TX, HY, 0]))
  const UC = [TX + KR0 + KR0 * Math.cos(rad(70)), YB + KR0 * Math.sin(rad(70)), 0] // kanca ucu
  ekle('kanca', mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.008, 6), M.kanca, [TX, HY - 0.037, 0]), cubuk([TX, HY - 0.035, 0], [TX, YB, 0], 0.009, M.kanca),
    mesh(new THREE.TorusGeometry(KR0, 0.01, 10, 24, rad(250)).rotateZ(Math.PI), M.kanca, [TX + KR0, YB, 0]), mesh(new THREE.SphereGeometry(0.0105, 12, 10), M.kanca, UC))
  ekle('kanca_mandali', cubuk([TX + 0.006, YB + 0.04, 0], [TX + 0.035, YB + 0.034, 0], 0.0042, M.krom, true), mesh(silZ(0.004, 0.004, 0.022, 10), M.krom, [TX + 0.006, YB + 0.04, 0]))

  // ---- Sarkık butonyer: gövdeye bağlı kablo + çelik gergi teli, sarı gövde, yön tuşları (tuval), kırmızı mantar acil stop ----
  const butonDoku = tuvalDoku(112, 230, (c, w, h) => {
    c.fillStyle = '#3a3f45'; c.fillRect(0, 0, w, h)
    const ok = (x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(0, -11); c.lineTo(10, 7); c.lineTo(-10, 7); c.closePath(); c.fill(); c.restore() }
    ;[[0, Math.PI], [-Math.PI / 2, Math.PI / 2]].forEach((acilar, r) => acilar.forEach((a, k) => {
      const x = 30 + k * 52, y = 62 + r * 106
      c.fillStyle = '#15171a'; c.beginPath(); c.arc(x, y, 23, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#8a9097'; c.lineWidth = 3; c.stroke(); ok(x, y, a)
    }))
  })
  ekle(null, mesh(kt(0.02, 0.012, 0.03), M.celik, [PX, 1.135, 0.06]), cubuk([PX - 0.006, 1.13, PZ], [PX - 0.006, PY + 0.085, PZ], 0.004, M.siyah), cubuk([PX + 0.012, 1.13, PZ], [PX + 0.012, PY + 0.075, PZ], 0.0015, M.krom))
  ekle('butonyer', mesh(yb(0.05, 0.15, 0.04, 0.009), M.sari, [PX, PY, PZ]), mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.014, 10), M.siyah, [PX - 0.006, PY + 0.08, PZ]),
    mesh(new THREE.PlaneGeometry(0.036, 0.075), new THREE.MeshStandardMaterial({ map: butonDoku, roughness: 0.5 }), [PX, PY - 0.022, PZ + 0.0201]),
    mesh(silZ(0.018, 0.018, 0.004, 24), M.sari, [PX, PY + 0.048, PZ + 0.022]))
  ekle('acil_stop', mesh(silZ(0.009, 0.009, 0.008, 16), M.kirmiziDugme, [PX, PY + 0.048, PZ + 0.027]), mesh(silZ(0.014, 0.014, 0.005, 24), M.kirmiziDugme, [PX, PY + 0.048, PZ + 0.033]),
    mesh(new THREE.SphereGeometry(0.014, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.35), M.kirmiziDugme, [PX, PY + 0.048, PZ + 0.0355]))

  // ---- Besleme kablosu (festoon): rayın arkasında C ray + konsollar, kayar kablo arabaları, sarkık yassı kablo döngüleri, arabaya ve tavana inen kablo ----
  const fs = [mesh(kt(2 * RX - 0.02, 0.014, 0.014), M.gri, [0, FY, FZ])]
  for (const x of [-0.2, 0.12, 0.3]) fs.push(mesh(kt(0.006, 0.01, 0.066), M.gri, [x, FY, -0.04]))
  const KA = [TX, -0.09, -0.18, -0.27, -0.33] // kablo arabaları (ilki yürüyüş arabasına bağlı)
  for (const x of KA) fs.push(mesh(yb(0.024, 0.016, 0.022, 0.004), M.siyah, [x, FY - 0.015, FZ]))
  const egri = (a, b, c) => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(...a), V(...b), V(...c)), 14, 0.0035, 6)
  for (let k = 0; k < KA.length - 1; k++) { const a = KA[k], b = KA[k + 1]; fs.push(mesh(egri([a, FY - 0.023, FZ], [(a + b) / 2, FY - 0.115, FZ], [b, FY - 0.023, FZ]), M.siyah)) }
  fs.push(mesh(kt(0.008, 0.008, 0.03), M.gri, [TX, FY - 0.015, -0.06]), mesh(egri([TX + 0.008, FY - 0.023, FZ], [TX + 0.03, 1.26, -0.085], [TX + 0.02, HB + 0.03, -0.056]), M.siyah),
    cubuk([-0.33, FY - 0.01, FZ], [-0.33, TAV, FZ], 0.004, M.siyah))
  ekle('besleme_kablosu', ...fs)

  // ---- Kapasite etiketi "2 t": caraskal gövdesinin önünde + ray gövdesinin ön yüzünde (tuval) ----
  const kapDoku = tuvalDoku(300, 200, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10)
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '800 110px Segoe UI, Arial'; c.fillText('2 t', w / 2, 88)
    c.font = '700 30px Segoe UI, Arial'; c.fillText('KAPASİTE', w / 2, 163)
  })
  const kapMat = new THREE.MeshStandardMaterial({ map: kapDoku, roughness: 0.5 })
  ekle('kapasite_etiketi', mesh(new THREE.PlaneGeometry(0.054, 0.036), kapMat, [TX, HB + 0.025, 0.0556]),
    mesh(kt(0.11, 0.072, 0.002), M.gri, [0.2, (RB + RT) / 2, 0.005]), mesh(new THREE.PlaneGeometry(0.105, 0.07), kapMat, [0.2, (RB + RT) / 2, 0.0062]))

  // ---- Periyodik kontrol etiketi: ray gövdesinin ön yüzünde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.03, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [-0.2, (RB + RT) / 2, 0.0045]))

  // ---- Zeminde kaldırılmamış ahşap sandık yük ----
  ekle(null, mesh(kt(0.28, 0.2, 0.2), M.ahsap, [TX + 0.06, ZEM + 0.1, 0]),
    ...[0.03, 0.17].map(y => mesh(kt(0.288, 0.03, 0.208), M.ahsapKoyu, [TX + 0.06, ZEM + y, 0])), ...[-0.125, 0.125].map(x => mesh(kt(0.03, 0.2, 0.208), M.ahsapKoyu, [TX + 0.06 + x, ZEM + 0.1, 0])))
}

export default {
  ADLAR: MODEL_PARCALARI.caraskal, NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2, platform: { r: [0.3, 0.32], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
