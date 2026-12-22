// Sepetli platform (eklemli bom, 16 m, akülü) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\sepetli-platform-bulgu-3b.html.
// Model: x = makine boyu (+x bom / sepet yönü), z = genişlik (+z alt kumanda / akü yanı, sepet giriş kapısı); y yukarı; ölçüler metre (~0,45 ölçek).
// Taslaktan farkı: dört teker anahtarlı (anahtar tüm örnekleri kapsar; taslakta sağ ön); işaret noktaları bütün parçalarda (ilk altısı taslaktan);
// yuvarlak platform taslaktaki gibi modelin kutu ortasında, kadraja sığsın diye biraz küçük (platform.olcek).
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): kapı kapalı ve mandallı, silindirde sızıntı yok, levha okunur.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Sepet: taban üstü, üst ve ara korkuluk yüksekliği; arka (boma yakın) ve ön dikme x'i, yan dikme z'si; giriş kapısı x aralığı
const FY = 2.72, RU = FY + 0.5, RO = FY + 0.27, SX0 = 2.02, SX1 = 2.48, SZ = 0.53, KX0 = 2.12, KX1 = 2.38
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  giris_kapisi: [2.25, RO, SZ + 0.01], acil_stop: [2.42, 3.2, 0.04], silindir: [0.48, 1.27, 0.05], ankraj_halkasi: [2.1, FY + 0.03, -0.3],
  egim_sensoru: [0.8, 0.53, 0.25], kapasite_levhasi: [2.51, FY + 0.175, -0.25],
  sasi: [0, 0.3, 0.4], teker: [0.78, 0.36, 0.66], doner_tabla: [-0.02, 0.68, 0.43], karsi_agirlik: [-0.82, 0.72, 0.46], aku: [-0.2, 0.685, 0.442],
  alt_kumanda: [0.12, 0.7, 0.465], pk_etiketi: [-0.55, 0.76, 0.4305], ikaz_lambasi: [-0.82, 1.134, 0.3], alt_bom: [0.44, 1.45, 0.125], ust_bom: [0.89, 2.378, 0.09],
  jib: [1.64, 3.02, 0.1], sepet: [SX1, RU + 0.018, 0.3], yuk_sinirlayici: [2.08, FY - 0.105, 0.17], ust_kumanda: [2.4, 3.175, -0.13]
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada (taslaktaki kural)
const YON = {
  acil_stop: [0, 1, 0], silindir: [1, 0, 0], ankraj_halkasi: [0, 1, 0], egim_sensoru: [1, 0, 1], kapasite_levhasi: [1, 0, 0],
  ikaz_lambasi: [0, 1, 0], sepet: [0, 1, 0], ust_kumanda: [0, 1, 0]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
// cb: kenarlı kalın çubuk (kol, boru, dikme); tr: turuncu dolgu
const cb = (x1, y1, x2, y2, k = 8, ic = '#eceef0') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#2b2f34" stroke-width="${k}" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${ic}" stroke-width="${k - 4.4}" stroke-linecap="round"/>`
const tr = 'style="fill:#ec7a12"'
const mantar = (x, y, r) => `<circle class="cz" cx="${x}" cy="${y}" r="${r}" style="fill:#f5c400"/><circle class="cz" cx="${x}" cy="${y}" r="${r * 0.6}" style="fill:#b71c1c"/>`
const CIZIM = {
  sasi: `<rect class="cz dolu" x="8" y="40" width="84" height="26" rx="3"/><rect class="cz koyu" x="5" y="34" width="90" height="7" rx="2"/>
    <circle class="cz" cx="25" cy="70" r="12" style="fill:#4a4e54"/><circle class="cz" cx="75" cy="70" r="12" style="fill:#4a4e54"/><circle class="cz dolu" cx="25" cy="70" r="5"/><circle class="cz dolu" cx="75" cy="70" r="5"/>
    <path class="kus" d="M46 42 L51 50 L47 54 L53 63"/>`,
  teker: `<circle class="cz" cx="50" cy="50" r="38" style="fill:#4a4e54"/><circle class="cz dolu" cx="50" cy="50" r="20"/><circle class="cz koyu" cx="50" cy="50" r="7"/>
    ${[0, 72, 144, 216, 288].map(a => `<circle cx="${50 + Math.sin(rad(a)) * 13}" cy="${50 - Math.cos(rad(a)) * 13}" r="2" fill="#2b2f34"/>`).join('')}
    <path class="kus" d="M70 18 L76 28 L68 30 L74 40" stroke-width="3"/>`,
  doner_tabla: `<rect class="cz" x="22" y="18" width="56" height="30" rx="4" ${tr}/><ellipse class="cz koyu" cx="50" cy="66" rx="40" ry="14"/><ellipse class="cz dolu" cx="50" cy="60" rx="40" ry="14"/><ellipse class="cz ince" cx="50" cy="60" rx="30" ry="9"/>
    ${[200, 240, 300, 340, 20].map(a => `<circle cx="${50 + Math.cos(rad(a)) * 35}" cy="${60 - Math.sin(rad(a)) * 11.5}" r="2.2" fill="#2b2f34"/>`).join('')}
    <circle class="kus" cx="${50 + Math.cos(rad(270)) * 35}" cy="${60 + 11.5}" r="4" stroke-dasharray="2.5 2"/><path class="kus" d="M60 84 l6 6 M66 84 l-6 6"/>`,
  karsi_agirlik: `<rect class="cz koyu" x="20" y="20" width="60" height="62" rx="7"/><path class="cz ince" d="M26 40H74M26 54H74M26 68H74"/>
    <circle class="cz dolu" cx="28" cy="28" r="3.5"/><circle class="cz dolu" cx="72" cy="28" r="3.5"/><circle class="cz dolu" cx="28" cy="75" r="3.5"/>
    <circle class="kus" cx="72" cy="75" r="5" stroke-dasharray="2.5 2"/><path class="kus" d="M80 84 L90 92"/>`,
  alt_bom: `${cb(26, 88, 70, 22, 6)}${cb(16, 82, 60, 16, 13, '#ec7a12')}<circle class="cz koyu" cx="16" cy="82" r="5"/><circle class="cz koyu" cx="60" cy="16" r="5"/>
    <rect class="cz" x="54" y="8" width="26" height="24" rx="3" ${tr}/><path class="kus" d="M33 48 q7 3 3 10"/><path class="kus" d="M44 40 l4 4"/>`,
  ust_bom: `<rect class="cz" x="6" y="38" width="54" height="24" rx="2" ${tr}/><rect class="cz" x="58" y="42" width="36" height="16" rx="2" ${tr}/><rect class="cz koyu" x="54" y="36" width="7" height="28"/>
    <circle class="cz koyu" cx="14" cy="50" r="4"/><path class="kus" d="M66 50 l4 -4 4 8 4 -8 4 8 4 -4"/>`,
  jib: `<rect class="cz" x="8" y="34" width="22" height="34" rx="3" ${tr}/>${cb(28, 46, 76, 46, 10, '#ec7a12')}${cb(28, 34, 76, 34, 4)}<rect class="cz koyu" x="74" y="26" width="10" height="56" rx="2"/>
    <circle class="cz koyu" cx="80" cy="40" r="3"/><path class="kus" d="M50 40 L54 48 L50 51 L55 58"/>`,
  silindir: `<rect class="cz koyu" x="12" y="36" width="50" height="22" rx="4"/><rect class="cz dolu" x="62" y="42" width="24" height="10"/><rect class="cz koyu" x="58" y="38" width="6" height="18"/>
    <circle class="cz dolu" cx="10" cy="47" r="6"/><circle class="cz dolu" cx="90" cy="47" r="6"/>${damla(60, 66)}${damla(55, 78)}<ellipse class="kus dolu" cx="56" cy="90" rx="14" ry="3"/>`,
  sepet: `<path class="cz" d="M10 70 L30 58 H90 L70 70Z" style="fill:#d6d9dd"/>${cb(10, 70, 10, 28, 5, '#ec7a12')}${cb(70, 70, 70, 28, 5, '#ec7a12')}${cb(90, 58, 90, 16, 5, '#ec7a12')}
    ${cb(10, 48, 70, 48, 5, '#ec7a12')}${cb(70, 48, 90, 36, 5, '#ec7a12')}${cb(70, 28, 90, 16, 5, '#ec7a12')}<path class="cz" d="M10 70H70V78H10Z" ${tr}/>
    <path class="cz kesik" d="M10 28H70"/><path class="kus" d="M10 28 Q40 44 70 28" stroke-width="3.6"/>`,
  giris_kapisi: `${cb(14, 10, 14, 90, 6)}${cb(86, 10, 86, 90, 6)}<rect class="cz" x="20" y="20" width="50" height="62" rx="2" style="stroke:#2b2f34"/><path class="cz" d="M20 50H70"/>
    <rect class="cz koyu" x="11" y="26" width="10" height="6"/><rect class="cz koyu" x="11" y="70" width="10" height="6"/><rect class="cz koyu" x="80" y="45" width="10" height="10"/>
    <path class="kus" d="M70 50 H79" stroke-dasharray="2 2"/><path class="kus" d="M82 47 l6 6 M88 47 l-6 6" stroke-width="2"/>`,
  ust_kumanda: `<rect class="cz koyu" x="12" y="50" width="76" height="34" rx="5"/>${cb(34, 48, 34, 26, 5)}<circle class="cz" cx="34" cy="22" r="7" style="fill:#2b2f34"/>
    <rect class="cz dolu" x="26" y="46" width="16" height="6" rx="2"/><rect class="cz" x="54" y="44" width="24" height="7" rx="2" style="fill:#f5c400"/><path class="cz" d="M57 44 Q66 30 75 44Z" style="fill:#b71c1c"/>
    <path class="kus" d="M50 58 L55 66 L51 69 L57 78"/>`,
  alt_kumanda: `<rect class="cz dolu" x="14" y="16" width="72" height="68" rx="5"/><circle class="cz koyu" cx="32" cy="36" r="7"/><path class="cz" d="M32 32v8"/>
    <rect class="cz koyu" x="47" y="30" width="10" height="14" rx="2"/><path class="cz" d="M52 30 V22"/>${mantar(66, 62, 12)}
    <rect class="kus" x="20" y="56" width="28" height="14" stroke-dasharray="3 2"/>`,
  acil_stop: `<rect class="cz koyu" x="18" y="66" width="64" height="20" rx="4"/><rect class="cz" x="26" y="58" width="48" height="9" rx="2" style="fill:#f5c400"/><path class="cz" d="M28 58 Q50 26 72 58Z" style="fill:#b71c1c"/>
    <path class="kus" d="M50 8 V20 M44 15 L50 21 L56 15"/><path class="kus" d="M78 14l10 10M88 14l-10 10"/>`,
  ankraj_halkasi: `<rect class="cz koyu" x="22" y="72" width="56" height="10" rx="2"/><path d="M34 72 V48 Q50 20 66 48 V72" fill="none" stroke="#2b2f34" stroke-width="8"/><path d="M34 72 V48 Q50 20 66 48 V72" fill="none" stroke="#eceef0" stroke-width="3.6"/>
    <path class="kus" d="M60 66 L66 72 L62 75 L68 82"/>`,
  egim_sensoru: `<rect class="cz koyu" x="26" y="44" width="48" height="30" rx="4"/><path class="cz" d="M40 44 V36 Q50 22 60 36 V44Z" style="fill:#f59f00"/>
    <path class="cz kesik" d="M6 88H94"/><path class="kus" d="M6 88 L94 76"/><text class="olcu k" x="84" y="70">5°</text>`,
  yuk_sinirlayici: `<rect class="cz koyu" x="40" y="10" width="20" height="22"/><rect class="cz dolu" x="16" y="32" width="68" height="22" rx="3"/><circle class="cz koyu" cx="30" cy="43" r="4"/><circle class="cz koyu" cx="70" cy="43" r="4"/>
    <path class="cz" d="M84 43 Q92 43 92 56"/><rect class="cz" x="14" y="62" width="72" height="10" ${tr}/><text class="olcu" x="50" y="88">kg</text><path class="kus" d="M62 80 l10 10 M72 80 l-10 10"/>`,
  kapasite_levhasi: `<rect class="cz" x="12" y="20" width="76" height="60" rx="3" style="fill:#fff"/><rect x="13" y="21" width="74" height="12" fill="#f2b200"/>
    ${[26, 40].map(x => `<circle cx="${x}" cy="44" r="4" fill="#2b2f34"/><rect x="${x - 4.5}" y="49" width="9" height="16" rx="2" fill="#2b2f34"/>`).join('')}<text class="olcu" x="66" y="56">230</text>
    <path class="kus" d="M18 76 L34 36 M32 78 L50 34 M48 78 L66 34 M64 78 L80 40" stroke-dasharray="3 2.5"/><path class="kus" d="M88 60 L74 80"/>`,
  aku: `<rect class="cz dolu" x="14" y="30" width="72" height="52" rx="4"/><rect class="cz koyu" x="24" y="22" width="12" height="8"/><rect class="cz koyu" x="64" y="22" width="12" height="8"/>
    <text class="olcu" x="30" y="48">+</text><text class="olcu" x="70" y="48">−</text><path class="cz ince" d="M24 62H76M24 70H76"/>
    <circle class="kus dolu" cx="24" cy="19" r="2.6"/><circle class="kus dolu" cx="31" cy="15" r="2.2"/><circle class="kus dolu" cx="36" cy="20" r="2"/>`,
  ikaz_lambasi: `<rect class="cz koyu" x="30" y="70" width="40" height="12" rx="2"/><path class="cz" d="M34 70 V48 Q50 20 66 48 V70Z" style="fill:#f59f00"/>
    <path class="cz ince" d="M34 56H66"/><path class="kus" d="M54 32 L50 42 L56 46 L52 56"/><path class="kus" d="M78 22l10 10M88 22l-10 10"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (turuncu bom / döner tabla / sepet, koyu gri şasi ve karşı ağırlık, dolgu lastik, çelik, krom rot) ----
const malzemeler = mat => ({
  turuncu: mat('#ec7a12', 0.15, 0.45), sari: mat('#f2b200', 0.15, 0.45), koyu: mat('#3d4248', 0.3, 0.55), gri: mat('#62686f', 0.25, 0.55), kapak: mat('#8a9097', 0.3, 0.5),
  taban: mat('#7d838a', 0.6, 0.45), lastik: mat('#2a2c2f', 0, 0.85), jant: mat('#c9ced4', 0.6, 0.35), celik: mat('#b9bfc6', 0.85, 0.3),
  krom: mat('#dfe3e8', 1, 0.15), siyah: mat('#1c1e21', 0.1, 0.6), hidrolik: mat('#2f3338', 0.4, 0.4), kirmiziDugme: mat('#b71c1c', 0.1, 0.4),
  sariDugme: mat('#f5c400', 0.1, 0.45), ikaz: mat('#f59f00', 0, 0.3, { emissive: '#f08c00', emissiveIntensity: 0.35, transparent: true, opacity: 0.9 })
})

// İki nokta arası çubuk (yuvarlak boru) ya da kutu kesitli kol (yassi verilirse: genişlik, z kalınlığı, uç payı)
function cubuk(a, b, r, m, yassi) {
  const A = V(...a), B = V(...b), L = A.distanceTo(B)
  const n = new THREE.Mesh(yassi ? yb(yassi[0], L + yassi[2], yassi[1], 0.01) : new THREE.CylinderGeometry(r, r, L, 12), m)
  n.position.copy(A).add(B).multiplyScalar(0.5)
  n.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())
  return n
}
const zEks = (r, h, seg = 14) => new THREE.CylinderGeometry(r, r, h, seg).rotateX(Math.PI / 2) // ekseni z boyunca silindir
const ara = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
// Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (vurgu.isik). sahne.js yalnız ışığı (emissive) olan malzemeyi ışıttığı için
// anahtarlı parçaların ışıksız malzemelerine gözle görülmeyen bir ışık (#000001) verilir (ikaz lambası kendi ışığıyla).
const isikli = ekle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && m.material.emissive && !m.material.emissive.getHex()) m.material.emissive.setHex(1) })
  ekle(ad, ...nesneler)
}

function modelKur(model, ekleAsil, M) {
  const ekle = isikli(ekleAsil)
  // Hidrolik silindir: gövde + krom rot + mafsal gözleri + rot keçesi başlığı
  const silindirYap = (P, Q, rg = 0.045) => {
    const O = ara(P, Q, 0.6), Ob = ara(P, Q, 0.56)
    return [cubuk(P, O, rg, M.hidrolik), cubuk(O, Q, rg * 0.48, M.krom), cubuk(Ob, O, rg * 1.12, M.hidrolik), mesh(zEks(rg * 0.7, 0.07, 12), M.hidrolik, P), mesh(zEks(rg * 0.62, 0.07, 12), M.hidrolik, Q)]
  }

  // ---- Şasi: koyu gri gövde, üst saç, turuncu tamponlar, akslar ve teker çamurlukları ----
  ekle('sasi', mesh(yb(2.2, 0.22, 0.8, 0.03), M.koyu, [0, 0.31, 0]), mesh(yb(2.24, 0.04, 0.86, 0.012), M.gri, [0, 0.44, 0]),
    mesh(yb(0.08, 0.16, 0.82, 0.02), M.turuncu, [1.12, 0.3, 0]), mesh(yb(0.08, 0.16, 0.82, 0.02), M.turuncu, [-1.12, 0.3, 0]),
    ...[-0.78, 0.78].map(x => mesh(zEks(0.045, 1.0, 12), M.koyu, [x, 0.2, 0])),
    ...[-0.78, 0.78].flatMap(x => [-1, 1].map(s => mesh(yb(0.52, 0.03, 0.2, 0.01), M.gri, [x, 0.435, s * 0.58]))))

  // ---- Tekerler (4 adet dolgu lastik + jant + göbek) ----
  for (const x of [-0.78, 0.78]) for (const s of [-1, 1]) {
    ekle('teker', mesh(zEks(0.2, 0.16, 28), M.lastik, [x, 0.2, s * 0.58]), mesh(zEks(0.12, 0.164, 20), M.jant, [x, 0.2, s * 0.58]),
      mesh(zEks(0.045, 0.17, 10), M.koyu, [x, 0.2, s * 0.58]))
  }

  // ---- Döner tabla: bilyalı dönme dişlisi (cıvatalı) + turuncu tabla gövdesi + alt bom pim yatağı ----
  const civatalar = Array.from({ length: 16 }, (_, k) => mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 8), M.celik, [Math.cos(k / 16 * Math.PI * 2) * 0.38, 0.515, Math.sin(k / 16 * Math.PI * 2) * 0.38]))
  ekle('doner_tabla', mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.05, 40), M.koyu, [0, 0.485, 0]), mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 40), M.celik, [0, 0.53, 0]), ...civatalar,
    mesh(yb(1.2, 0.36, 0.86, 0.04), M.turuncu, [-0.15, 0.73, 0]), mesh(yb(0.32, 0.14, 0.3, 0.02), M.koyu, [0.24, 0.96, 0]),
    mesh(yb(0.9, 0.012, 0.012, 0.004), M.koyu, [-0.2, 0.83, 0.431]), mesh(yb(0.9, 0.012, 0.012, 0.004), M.koyu, [-0.2, 0.83, -0.431]))

  // ---- Karşı ağırlık (döner tablanın arkasında): dökme blok, yatay yivler ----
  ekle('karsi_agirlik', mesh(yb(0.34, 0.48, 0.92, 0.05), M.koyu, [-0.82, 0.78, 0]),
    ...[0.66, 0.78, 0.9].map(y => mesh(yb(0.01, 0.014, 0.8, 0.004), M.siyah, [-0.992, y, 0])))

  // ---- Akü bölmesi kapağı, alt (yer) kumanda paneli, periyodik kontrol etiketi: döner tablanın +z yüzünde ----
  const panjur = [0, 1, 2, 3].map(i => mesh(yb(0.26, 0.008, 0.006, 0.002), M.koyu, [-0.28, 0.67 + i * 0.03, 0.444]))
  ekle('aku', mesh(yb(0.34, 0.24, 0.014, 0.008), M.kapak, [-0.28, 0.73, 0.435]), ...panjur, mesh(yb(0.12, 0.018, 0.02, 0.006), M.siyah, [-0.28, 0.82, 0.446]))
  ekle('alt_kumanda', mesh(yb(0.22, 0.2, 0.04, 0.008), M.koyu, [0.18, 0.74, 0.445]),
    mesh(zEks(0.014, 0.02, 12), M.krom, [0.11, 0.79, 0.47]), mesh(yb(0.02, 0.04, 0.016, 0.005), M.siyah, [0.16, 0.79, 0.47]), mesh(yb(0.02, 0.04, 0.016, 0.005), M.siyah, [0.2, 0.79, 0.47]),
    mesh(zEks(0.03, 0.008, 18), M.sariDugme, [0.24, 0.7, 0.468]), mesh(zEks(0.02, 0.024, 16), M.kirmiziDugme, [0.24, 0.7, 0.48]))
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.055, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [-0.55, 0.76, 0.4305]))

  // ---- İkaz lambası (döner sarı tepe lambası): karşı ağırlığın üstünde ----
  ekle('ikaz_lambasi', mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.03, 16), M.siyah, [-0.82, 1.035, 0.3]),
    mesh(new THREE.CylinderGeometry(0.034, 0.036, 0.05, 16), M.ikaz, [-0.82, 1.075, 0.3]), mesh(new THREE.SphereGeometry(0.034, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.ikaz, [-0.82, 1.1, 0.3]))

  // ---- Eğim sensörü (kutu) + eğim alarmı (sesli ikaz): şasi üst saçında, ön uçta ----
  ekle('egim_sensoru', mesh(yb(0.12, 0.07, 0.09, 0.01), M.koyu, [0.8, 0.495, 0.25]), mesh(yb(0.04, 0.012, 0.03, 0.004), M.sariDugme, [0.8, 0.533, 0.25]),
    mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.04, 14), M.siyah, [0.93, 0.48, 0.25]))

  // ---- Alt eklemli bom: iki yan levha (kutu kesit) + paralel denge kolu; uçta dikey bağlantı (riser) ----
  const A = [0.28, 0.98], B = [0.6, 1.92], A2 = [0.138, 1.028], B2 = [0.458, 1.968]
  ekle('alt_bom', ...[-1, 1].map(s => cubuk([...A, s * 0.1], [...B, s * 0.1], 0, M.turuncu, [0.15, 0.05, 0.12])), cubuk([...A2, 0], [...B2, 0], 0.024, M.turuncu),
    mesh(zEks(0.032, 0.3, 12), M.celik, [...A, 0]), mesh(zEks(0.032, 0.3, 12), M.celik, [...B, 0]), mesh(zEks(0.022, 0.12, 10), M.celik, [...A2, 0]),
    mesh(yb(0.32, 0.42, 0.26, 0.03), M.turuncu, [0.6, 2.0, 0]))

  // ---- Üst teleskopik bom: ana kesit + içinden çıkan uç kesit, aşınma pabuçları ----
  const C = [0.62, 2.14], D = [1.64, 3.04], U = [0.75, 0.662] // pim noktaları ve bom yönü
  const nok = (P, t) => [P[0] + U[0] * t, P[1] + U[1] * t]
  ekle('ust_bom', cubuk([...nok(C, -0.1), 0], [...nok(C, 0.82), 0], 0, M.turuncu, [0.2, 0.18, 0]), cubuk([...nok(C, 0.7), 0], [...nok(D, 0.05), 0], 0, M.turuncu, [0.14, 0.12, 0]),
    cubuk([...nok(C, 0.8), 0], [...nok(C, 0.84), 0], 0, M.koyu, [0.22, 0.2, 0]), mesh(zEks(0.035, 0.32, 12), M.celik, [...C, 0]))

  // ---- Jib (pandül): eklem bloğu, kol + üst paralel bağlantı, sepet döndürücü (rotator) ----
  const E = [1.95, 3.0]
  ekle('jib', mesh(yb(0.14, 0.2, 0.2, 0.02), M.turuncu, [D[0], D[1] - 0.02, 0]), cubuk([D[0], 3.0, 0], [...E, 0], 0, M.turuncu, [0.08, 0.1, 0.04]),
    cubuk([D[0], 3.11, 0], [E[0], 3.11, 0], 0.016, M.turuncu), mesh(zEks(0.025, 0.14, 10), M.celik, [...E, 0]),
    mesh(yb(0.06, 0.48, 0.18, 0.015), M.koyu, [1.96, FY + 0.11, 0]))

  // ---- Bom kaldırma silindirleri: alt bom (döner tablada) ve üst bom (riser'da) ----
  ekle('silindir', ...silindirYap([0.42, 0.95, 0], [0.513, 1.478, 0]), mesh(zEks(0.022, 0.24, 10), M.celik, [0.513, 1.478, 0]),
    ...silindirYap([0.74, 1.86, 0], [1.056, 2.365, 0], 0.04))

  // ---- Sepet: taban saçı + turuncu çerçeve, topuk levhası, dikmeler, üst ve ara korkuluk (kapı +z yanında) ----
  const SC = (SX0 + SX1) / 2, sepet = []
  sepet.push(mesh(yb(0.5, 0.04, 1.1, 0.01), M.taban, [SC, FY - 0.02, 0]), mesh(yb(0.52, 0.05, 1.12, 0.01), M.turuncu, [SC, FY - 0.055, 0]))
  const TY = FY + 0.04
  sepet.push(mesh(yb(0.012, 0.08, 1.1, 0.004), M.turuncu, [SX1 + 0.015, TY, 0]), mesh(yb(0.012, 0.08, 1.1, 0.004), M.turuncu, [SX0 - 0.015, TY, 0]),
    mesh(yb(0.5, 0.08, 0.012, 0.004), M.turuncu, [SC, TY, -SZ - 0.015]),
    mesh(yb(KX0 - SX0 + 0.02, 0.08, 0.012, 0.004), M.turuncu, [(SX0 + KX0) / 2 - 0.01, TY, SZ + 0.015]), mesh(yb(SX1 - KX1 + 0.02, 0.08, 0.012, 0.004), M.turuncu, [(KX1 + SX1) / 2 + 0.01, TY, SZ + 0.015]))
  for (const [x, z] of [[SX0, -SZ], [SX0, SZ], [SX1, -SZ], [SX1, SZ], [SX0, 0], [SX1, 0], [KX0, SZ], [KX1, SZ]]) sepet.push(cubuk([x, FY, z], [x, RU, z], 0.016, M.turuncu))
  for (const y of [RU, RO]) {
    for (const x of [SX0, SX1]) sepet.push(cubuk([x, y, -SZ], [x, y, SZ], 0.018, M.turuncu))
    sepet.push(cubuk([SX0, y, -SZ], [SX1, y, -SZ], 0.018, M.turuncu), cubuk([SX0, y, SZ], [KX0, y, SZ], 0.018, M.turuncu), cubuk([KX1, y, SZ], [SX1, y, SZ], 0.018, M.turuncu))
  }
  ekle('sepet', ...sepet)

  // ---- Yük sınırlayıcı (sepet yük hücresi): döndürücü ile sepet tabanı arasında, kablolu ----
  ekle('yuk_sinirlayici', mesh(yb(0.12, 0.05, 0.16, 0.01), M.celik, [2.03, FY - 0.105, 0]), mesh(yb(0.05, 0.04, 0.06, 0.008), M.siyah, [2.08, FY - 0.105, 0.14]),
    cubuk([2.06, FY - 0.105, 0.06], [2.08, FY - 0.105, 0.11], 0.006, M.siyah))

  // ---- Sepet giriş kapısı (+z yanında, yaylı kendinden kapanan): çerçeve, menteşeler, mandal ----
  ekle('giris_kapisi', cubuk([KX0 + 0.02, FY + 0.03, SZ], [KX0 + 0.02, RU - 0.02, SZ], 0.013, M.sari), cubuk([KX1 - 0.02, FY + 0.03, SZ], [KX1 - 0.02, RU - 0.02, SZ], 0.013, M.sari),
    ...[FY + 0.08, RO, RU - 0.02].map(y => cubuk([KX0 + 0.02, y, SZ], [KX1 - 0.02, y, SZ], 0.013, M.sari)),
    ...[FY + 0.15, RU - 0.12].map(y => mesh(yb(0.035, 0.04, 0.035, 0.006), M.koyu, [KX0, y, SZ + 0.005])),
    mesh(yb(0.04, 0.045, 0.035, 0.006), M.koyu, [KX1, RO, SZ + 0.005]))

  // ---- Sepet kumanda paneli (ön korkuluğa asılı): joystick, anahtarlar + acil stop ----
  ekle('ust_kumanda', mesh(yb(0.1, 0.15, 0.34, 0.015), M.siyah, [2.42, 3.1, -0.08]),
    ...[-0.2, 0.04].map(z => mesh(yb(0.08, 0.05, 0.03, 0.006), M.koyu, [2.45, RU, z])),
    mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.02, 14), M.koyu, [2.42, 3.185, -0.18]), mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.08, 8), M.krom, [2.42, 3.23, -0.18]),
    mesh(new THREE.SphereGeometry(0.018, 12, 10), M.siyah, [2.42, 3.275, -0.18]),
    ...[-0.1, -0.05].map(z => mesh(yb(0.014, 0.03, 0.014, 0.004), M.krom, [2.42, 3.19, z])))
  ekle('acil_stop', mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.006, 20), M.sariDugme, [2.42, 3.178, 0.04]),
    mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.02, 12), M.kirmiziDugme, [2.42, 3.19, 0.04]),
    mesh(new THREE.SphereGeometry(0.024, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1), M.kirmiziDugme, [2.42, 3.199, 0.04]))

  // ---- Emniyet kemeri bağlama noktaları (ankraj halkaları): sepet tabanında, arka tarafta ----
  const halkalar = []
  for (const s of [-1, 1]) halkalar.push(mesh(yb(0.07, 0.012, 0.04, 0.004), M.celik, [2.1, FY + 0.006, s * 0.3]), mesh(new THREE.TorusGeometry(0.03, 0.006, 8, 20, Math.PI), M.celik, [2.1, FY + 0.01, s * 0.3]))
  ekle('ankraj_halkasi', ...halkalar)

  // ---- Sepet kapasite levhası: ön yüzde, topuk levhası ile ara korkuluk arasındaki saç üstünde ----
  const kapDoku = tuvalDoku(300, 180, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2b200'; c.fillRect(0, 0, w, 40)
    c.strokeStyle = '#22272b'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 23px Segoe UI, Arial'; c.fillText('SEPET KAPASİTESİ', w / 2, 30)
    for (const x of [40, 82]) { c.beginPath(); c.arc(x, 72, 11, 0, Math.PI * 2); c.fill(); c.fillRect(x - 12, 86, 24, 36); c.fillRect(x - 10, 122, 8, 22); c.fillRect(x + 2, 122, 8, 22) }
    c.font = '800 44px Segoe UI, Arial'; c.fillText('230 kg', 200, 100); c.font = '700 22px Segoe UI, Arial'; c.fillText('en çok 2 kişi', 200, 132)
    c.font = '600 17px Segoe UI, Arial'; c.fillText('Rüzgâr ≤ 12,5 m/s · Yalnız düz zemin', w / 2, 166)
  })
  ekle('kapasite_levhasi', mesh(yb(0.008, 0.19, 0.26, 0.003), M.gri, [SX1 + 0.01, FY + 0.175, -0.25]),
    mesh(new THREE.PlaneGeometry(0.22, 0.132), new THREE.MeshStandardMaterial({ map: kapDoku, roughness: 0.6 }), [SX1 + 0.0145, FY + 0.175, -0.25], [0, Math.PI / 2, 0]))
}

export default {
  ADLAR: MODEL_PARCALARI['sepetli-platform'], NOKTA, CIZIM, malzemeler, modelKur,
  // olcek: platform sahne.js'in sınır küresine sığar (ön kenarı kadrajda kalır), şasinin arka tamponu platformdan taşmaz
  golgeKutusu: 3.4, platform: { r: [2.0, 2.03], olcek: 0.945, z: true }, vurgu: { isik: '#6a0f0f' },
  arkada: yonArkasi(YON)
}
