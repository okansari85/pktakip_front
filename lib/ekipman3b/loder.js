// Lastikli loder (belden kırma, 3,5 m³ kova) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\loder-bulgu-3b.html.
// Model: makine x boyunca, kova +x'te, belden kırma mafsalı x = 0'da; +z sağ yan; y yukarı; ölçüler metre (sahne ölçeği küçültülmüş).
// Taslaktaki gibi: asfalt zemin ve sarı çizgiler modelin parçası (kadraja girer); yuvarlak platform gizli (platform.olcek 0).
// Taslaktan farkı: dört lastik ve iki kaldırma silindiri anahtarlı (anahtar tüm örnekleri kapsar; taslakta sağ öndeki lastik ve sağ silindir);
// işaret noktaları bütün parçalarda (ilk altısı taslaktan).
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): pimler yerinde, kova dişleri tam, sızıntı yok.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, tuvalDoku, yb, yonArkasi } from './yardimci'

const rad = THREE.MathUtils.degToRad
// Aks x'leri, teker yarıçapı / ekseni / z'si
const AKS = [0.5, -0.5], TR = 0.24, TZ = 0.33
// Kaldırma kolu: mafsal pimi, dirsek, kova pimi (kolların z'si ±KZ)
const KP = [0.25, 0.72], KD = [0.7, 0.62], KV = [0.96, 0.3], KZ = 0.24
// Kaldırma silindiri: taban ve kol altındaki uç
const LS0 = [0.1, 0.42], LS1 = [0.58, 0.6]
// Kabin: orta x, tavan y, yarı genişlik
const CX = -0.24, CY1 = 0.99, CZ = 0.21

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  mafsal_kilidi: [0, 0.37, 0.218], lastik: [0.55, 0.38, 0.418], kova: [1.43, 0.04, -0.13], kaldirma_silindiri: [0.34, 0.51, KZ + 0.035],
  geri_vites_ikazi: [-1.07, 0.3, 0.12], emniyet_kemeri: [-0.25, 0.72, 0],
  on_sasi: [0.2, 0.58, 0.216], arka_sasi: [-0.62, 0.518, 0.36], mafsal: [-0.03, 0.491, -0.02], kaldirma_kolu: [0.48, 0.7, KZ],
  devirme_silindiri: [0.27, 0.869, 0], kabin: [CX + 0.04, 0.84, 0.201], rops: [-0.1, 1.011, 0.2], kaput: [-0.7, 0.741, 0],
  karsi_agirlik: [-1.0, 0.511, 0.28], basamak_tutamak: [-0.17, 0.346, 0.42], ayna: [0.02, 0.92, 0.333], far: [-0.03, 1.018, 0.15],
  ikaz_lambasi: [CX - 0.13, CY1 + 0.087, 0], yangin_sondurucu: [-0.37, 0.64, -CZ - 0.045], hortum: [0, 0.509, 0.12],
  yuk_diyagrami: [CX + 0.03, 0.59, -CZ - 0.005], pk_etiketi: [CX - 0.08, 0.59, CZ + 0.003]
}
// Noktanın baktığı yön (yüzey normali): kamera bu yüzün gerisindeyse nokta arkada. Makine uzun: noktanın yüzüne göre (taslaktaki kural).
// Yönü olmayan nokta (üst yüz ya da ince parça) her açıdan görünür.
const YON = {
  mafsal_kilidi: [0, 0.2, 1], lastik: [0, 0.2, 1], kova: [1, 0.5, 0], kaldirma_silindiri: [0, 0.2, 1], geri_vites_ikazi: [-1, 0, 0],
  on_sasi: [0, 0, 1], arka_sasi: [0, 0.6, 0.8], mafsal: [1, 1, 0], kabin: [0, 0, 1], basamak_tutamak: [0, 0.4, 1],
  yangin_sondurucu: [0, 0, -1], yuk_diyagrami: [0, 0, -1], pk_etiketi: [0, 0, 1]
}
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const SR = 'style="fill:#ffc107"'
const silCiz = ek => `<rect class="cz koyu" x="10" y="42" width="50" height="18" rx="3"/><rect class="cz" x="60" y="46" width="28" height="10" style="fill:#dfe3e8"/>
    <circle class="cz dolu" cx="10" cy="51" r="7"/><circle class="cz dolu" cx="90" cy="51" r="6"/><path class="cz ince" d="M56 42v18"/>${ek}`
const CIZIM = {
  on_sasi: `<rect class="cz" x="6" y="44" width="80" height="22" rx="3" style="fill:#4b5157"/><path class="cz" d="M22 44V16H52V44" ${SR}/><circle class="cz dolu" cx="40" cy="24" r="5"/>
    <circle class="cz koyu" cx="62" cy="76" r="16"/><path class="cz" d="M2 92H98"/><path class="kus" d="M26 44L30 52L26 56L31 64"/>`,
  arka_sasi: `<rect class="cz" x="6" y="40" width="88" height="20" rx="3" style="fill:#4b5157"/><circle class="cz koyu" cx="50" cy="72" r="16"/><circle class="cz dolu" cx="50" cy="72" r="5"/>
    <path class="cz" d="M2 92H98"/><path class="cz ince" d="M22 40v20M78 40v20"/><path class="kus" d="M64 38L68 46L63 50L68 60"/>`,
  mafsal: `<rect class="cz" x="4" y="30" width="38" height="40" rx="3" style="fill:#4b5157"/><rect class="cz" x="58" y="30" width="38" height="40" rx="3" style="fill:#4b5157"/>
    <rect class="cz koyu" x="36" y="26" width="28" height="10" rx="2"/><rect class="cz koyu" x="36" y="64" width="28" height="10" rx="2"/><rect class="cz dolu" x="46" y="18" width="8" height="64" rx="2"/>
    <path class="kus" d="M42 20l-6 -6M58 20l6 -6M42 80l-6 6M58 80l6 6"/>`,
  mafsal_kilidi: `<rect class="cz" x="2" y="30" width="26" height="40" rx="3" style="fill:#4b5157"/><rect class="cz" x="72" y="30" width="26" height="40" rx="3" style="fill:#4b5157"/>
    <rect class="cz" x="12" y="44" width="76" height="12" rx="4" style="fill:#c62828"/><circle class="cz dolu" cx="20" cy="50" r="4"/>
    <circle class="kus" cx="80" cy="50" r="7" stroke-dasharray="3 2"/><path class="kus" d="M80 64V82M74 76l6 6l6-6"/>`,
  lastik: `<circle class="cz" cx="50" cy="50" r="40" style="fill:#2b2f34"/><circle class="cz" cx="50" cy="50" r="22" ${SR}/><circle class="cz koyu" cx="50" cy="50" r="7"/>
    ${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => `<rect x="47" y="8" width="6" height="7" style="fill:#5a5f66" transform="rotate(${a} 50 50)"/>`).join('')}
    <path class="kus" d="M68 20L76 28L72 32L82 38" style="stroke-width:3"/>`,
  kova: `<path class="cz" d="M14 14V62Q14 82 34 84H90V78H36Q22 76 22 62V14Z" ${SR}/><path class="cz" d="M14 14H30L90 78" style="fill:none"/>
    <path class="cz" d="M90 80l8 1l-8 3Z" style="fill:#5a5f66"/><path class="kus" d="M76 84l3 -2l3 2l3 -2M62 85l2 4M70 85l-2 5"/><path class="kus" d="M40 88H60" stroke-dasharray="3 2"/>`,
  kaldirma_kolu: `<path class="cz" d="M8 30L58 44L92 86L84 92L52 52L6 40Z" ${SR}/><circle class="cz dolu" cx="10" cy="35" r="5"/><circle class="cz dolu" cx="87" cy="88" r="4"/>
    <path class="kus" d="M54 40L60 48L55 52L62 58"/>`,
  kaldirma_silindiri: silCiz(`${damla(56, 70)}${damla(62, 84)}`),
  devirme_silindiri: silCiz(`<path class="cz" d="M88 51L78 14L70 16L80 54" ${SR}/><path class="kus" d="M60 46Q74 38 88 46" />`),
  kabin: `<path class="cz" d="M18 88V18H76L84 30V88Z" ${SR}/><path class="cz" d="M24 24H72L78 34V56H24Z" style="fill:#2c3e4a"/><rect class="cz koyu" x="24" y="62" width="30" height="20"/>
    <path class="cz" d="M4 88H96"/><path class="kus" d="M36 26L46 36L42 42L58 46L66 40"/>`,
  rops: `<rect class="cz" x="14" y="12" width="72" height="10" rx="2" ${SR}/><rect class="cz koyu" x="18" y="22" width="8" height="66"/><rect class="cz koyu" x="74" y="22" width="8" height="66"/>
    <path class="cz" d="M4 90H96"/><path class="kus" d="M78 24Q90 50 78 86" style="stroke-width:3"/><path class="kus" d="M60 30l6 6M60 36l6 -6"/>`,
  kaput: `<rect class="cz" x="8" y="28" width="74" height="40" rx="6" ${SR}/><rect class="cz koyu" x="82" y="32" width="8" height="32"/><path class="cz ince" d="M24 38v20M32 38v20M40 38v20M48 38v20"/>
    <rect class="cz koyu" x="58" y="14" width="7" height="14"/><path class="kus" d="M14 28L10 18M26 28L28 16"/><circle class="kus" cx="70" cy="40" r="4"/>`,
  karsi_agirlik: `<rect class="cz" x="18" y="14" width="64" height="62" rx="5" ${SR}/><rect class="cz koyu" x="18" y="70" width="64" height="12"/><circle class="cz dolu" cx="30" cy="28" r="3"/>
    <circle class="cz dolu" cx="70" cy="28" r="3"/><circle class="cz dolu" cx="30" cy="58" r="3"/><circle class="kus" cx="70" cy="58" r="4.5"/><path class="kus" d="M78 54l10-4M78 62l10 4"/>`,
  basamak_tutamak: `<path class="cz" d="M30 8V92M70 8V92" style="stroke-width:3.2"/><path class="cz" d="M30 26H70M30 46H70M30 86H70" style="stroke-width:4"/>
    <path class="kus" d="M30 66H44M56 70L70 64" style="stroke-width:4"/><path class="cz ince" d="M84 10V60"/>`,
  ayna: `<path class="cz" d="M10 70L50 52" style="stroke-width:3"/><rect class="cz" x="48" y="18" width="36" height="62" rx="6" style="fill:#2b2f34"/><rect class="cz" x="53" y="23" width="26" height="52" rx="3" style="fill:#cfd8e3"/>
    <path class="kus" d="M56 28L66 44L60 50L76 68M66 44L76 36"/>`,
  far: `<rect class="cz" x="14" y="24" width="64" height="48" rx="6" style="fill:#2b2f34"/><rect class="cz" x="20" y="30" width="52" height="36" rx="3" style="fill:#fffbe6"/>
    <path class="kus" d="M30 32L42 48L36 54L50 64M42 48L56 40"/><path class="cz" d="M78 48H94"/>`,
  ikaz_lambasi: `<rect class="cz koyu" x="30" y="70" width="40" height="12" rx="2"/><path class="cz" d="M34 70V44Q34 28 50 28Q66 28 66 44V70Z" style="fill:#ffb74d"/><path class="cz ince" d="M34 52H66"/>
    <path class="kus" d="M76 14l12 12M88 14l-12 12"/><path class="kus" d="M22 40L12 36M20 54H10" stroke-dasharray="2.5 2"/>`,
  geri_vites_ikazi: `<rect class="cz" x="16" y="30" width="40" height="40" rx="5" style="fill:#2b2f34"/><path class="cz ince" d="M24 40H48M24 50H48M24 60H48" style="stroke:#9aa0a7"/>
    <path class="cz kesik" d="M64 38Q72 50 64 62M74 30Q86 50 74 70"/><path class="kus" d="M70 40l20 20M90 40l-20 20"/>`,
  emniyet_kemeri: `<rect class="cz koltuk" x="22" y="8" width="18" height="60" rx="4" style="fill:#3a3f45"/><rect class="cz" x="22" y="60" width="58" height="16" rx="4" style="fill:#3a3f45"/>
    <path class="cz" d="M20 54H48" style="stroke:#e65100;stroke-width:5"/><path class="cz" d="M60 54H86" style="stroke:#e65100;stroke-width:5"/><rect class="cz dolu" x="46" y="48" width="14" height="12" rx="2"/>
    <path class="kus" d="M50 40l6 6M56 40l-6 6"/><path class="kus" d="M66 50l4 8M74 50l4 8"/>`,
  yangin_sondurucu: `<rect class="cz" x="36" y="26" width="28" height="64" rx="10" style="fill:#c62828"/><rect class="cz koyu" x="44" y="16" width="12" height="10"/><path class="cz" d="M56 20H72L76 30"/>
    <circle class="cz" cx="50" cy="48" r="9" style="fill:#fff"/><path class="kus" d="M50 48L44 52"/><path class="kus" d="M42 44A9 9 0 0 1 46 40" style="stroke-width:3"/>`,
  hortum: `<path class="cz" d="M6 76Q30 76 42 52T92 24" style="stroke:#151618;stroke-width:7"/><rect class="cz koyu" x="2" y="70" width="10" height="12" rx="2"/><rect class="cz koyu" x="86" y="18" width="10" height="12" rx="2"/>
    <path class="kus" d="M38 50l6 6M44 48l2 8"/>${damla(46, 68)}${damla(50, 82)}`,
  yuk_diyagrami: `<rect class="cz" x="16" y="14" width="68" height="72" rx="3" style="fill:#fff"/><text class="olcu" x="50" y="26" style="font-size:7px">YÜK DİYAGRAMI</text>
    <path class="cz ince" d="M24 34V76H78"/><path class="cz ince" d="M26 40Q52 44 74 72"/><path class="kus" d="M22 74L48 36M38 80L70 40M56 82L80 56" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: `<circle class="cz" cx="50" cy="50" r="34" style="fill:#fff"/><circle cx="50" cy="50" r="28" fill="none" stroke="#1e8e5a" stroke-width="5"/>
    <text x="50" y="49" text-anchor="middle" font-size="13" font-weight="800" fill="#1e8e5a" font-family="Segoe UI, Arial">P.K.</text><text x="50" y="63" text-anchor="middle" font-size="10" font-weight="700" fill="#1e8e5a" font-family="Segoe UI, Arial">2027</text>
    <path class="kus" d="M24 76 L76 24"/>`
}

// ---- Malzemeler (sarı gövde, koyu cam kabin, siyah lastik, koyu gri şasi, asfalt) ----
const malzemeler = mat => ({
  sari: mat('#f2b705', 0.2, 0.45), sariCift: mat('#f2b705', 0.2, 0.45, { side: THREE.DoubleSide }), celik: mat('#3d4248', 0.45, 0.5), koyu: mat('#2a2d31', 0.3, 0.55),
  lastik: mat('#18191b', 0, 0.88), krom: mat('#dfe3e8', 1, 0.15), siyah: mat('#151618', 0.1, 0.65), gri: mat('#8a9097', 0.3, 0.5), kova: mat('#5a5f66', 0.5, 0.5),
  kirmizi: mat('#c62828', 0.15, 0.4), turuncu: mat('#ff8f00', 0.1, 0.3, { emissive: '#ff6d00', emissiveIntensity: 0.4 }), kemer: mat('#e65100', 0, 0.7),
  far: mat('#fffbe6', 0, 0.08, { emissive: '#fff3c4', emissiveIntensity: 0.6 }), stop: mat('#b71c1c', 0.1, 0.3, { emissive: '#7f0000', emissiveIntensity: 0.4 }),
  ayna: mat('#cfd8e3', 1, 0.05), koltuk: mat('#2b2e33', 0, 0.8),
  cam: mat('#2c3e4a', 0.3, 0.1, { transparent: true, opacity: 0.55 }), asfalt: mat('#5c5f63', 0, 0.95), cizgi: mat('#e8c547', 0, 0.8)
})

const kt = (w, h, d) => new THREE.BoxGeometry(w, h, d)
const silZ = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateX(Math.PI / 2)
const doku = (d, ek = {}) => new THREE.MeshStandardMaterial({ map: d, roughness: 0.5, ...ek })
const sekil = pts => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))
// Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (vurgu.isik). sahne.js yalnız ışığı (emissive) olan malzemeyi ışıttığı için
// anahtarlı parçaların ışıksız malzemelerine gözle görülmeyen bir ışık (#000001) verilir.
const isikli = ekle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && m.material.emissive && !m.material.emissive.getHex()) m.material.emissive.setHex(1) })
  ekle(ad, ...nesneler)
}

function modelKur(model, ekleAsil, M) {
  const ekle = isikli(ekleAsil)
  const hortum = (...p) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(a => new THREE.Vector3(...a))), 24, 0.008, 6), M.siyah)

  // ---- Asfalt zemin + sarı çalışma alanı çizgileri (modelin parçası: kadraj hesabına girer) ----
  ekle(null, mesh(yb(2.85, 0.04, 1.3, 0.012), M.asfalt, [0.2, -0.02, 0]))
  for (const z of [-0.6, 0.6]) ekle(null, mesh(kt(2.65, 0.002, 0.025), M.cizgi, [0.2, 0.001, z]))

  // ---- Tekerlekler: 4 büyük lastik (iri sırt dişleri), sarı jant, poyra ----
  for (const x of AKS) for (const sz of [-1, 1]) {
    const z = sz * TZ, p = [mesh(silZ(0.226, 0.226, 0.17, 32), M.lastik, [x, TR, z]), mesh(silZ(0.13, 0.13, 0.174, 20), M.sari, [x, TR, z]),
      mesh(silZ(0.05, 0.05, 0.18, 12), M.celik, [x, TR, z])]
    for (let k = 0; k < 20; k++) {
      const a = k / 20 * Math.PI * 2, r = 0.228
      p.push(mesh(kt(0.03, 0.024, 0.085), M.lastik, [x + r * Math.cos(a), TR + r * Math.sin(a), z + (k % 2 ? 0.043 : -0.043)], [0, 0, a]))
    }
    ekle('lastik', ...p)
  }

  // ---- Ön şasi: kutu çerçeve, aks gövdesi, kol mafsal kuleleri, devirme silindiri kulesi, ön çamurluklar (yay) ----
  ekle('on_sasi', mesh(yb(0.73, 0.2, 0.36, 0.015), M.celik, [0.415, 0.38, 0]), mesh(silZ(0.05, 0.05, 0.5, 14), M.koyu, [AKS[0], TR, 0]),
    mesh(yb(0.3, 0.34, 0.03, 0.008), M.sari, [0.22, 0.61, 0.2]), mesh(yb(0.3, 0.34, 0.03, 0.008), M.sari, [0.22, 0.61, -0.2]),
    mesh(yb(0.12, 0.36, 0.12, 0.01), M.sari, [0.11, 0.66, 0]),
    mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.2, 20, 1, true, Math.PI - 0.95, 1.9).rotateX(Math.PI / 2), M.sariCift, [AKS[0], TR, TZ]),
    mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.2, 20, 1, true, Math.PI - 0.95, 1.9).rotateX(Math.PI / 2), M.sariCift, [AKS[0], TR, -TZ]))

  // ---- Arka şasi: kutu çerçeve, aks gövdesi, düz arka çamurluklar ----
  ekle('arka_sasi', mesh(yb(0.9, 0.18, 0.38, 0.015), M.celik, [-0.5, 0.37, 0]), mesh(silZ(0.05, 0.05, 0.5, 14), M.koyu, [AKS[1], TR, 0]),
    mesh(yb(0.6, 0.025, 0.22, 0.006), M.sari, [-0.5, 0.505, TZ]), mesh(yb(0.6, 0.025, 0.22, 0.006), M.sari, [-0.5, 0.505, -TZ]),
    mesh(yb(0.025, 0.12, 0.22, 0.006), M.sari, [-0.79, 0.45, TZ]), mesh(yb(0.025, 0.12, 0.22, 0.006), M.sari, [-0.79, 0.45, -TZ]))

  // ---- Belden kırma mafsalı: iki çerçeve arasında üst / alt menteşe kulakları ve dikey pimler ----
  ekle('mafsal', mesh(yb(0.16, 0.04, 0.2, 0.006), M.koyu, [0, 0.47, 0]), mesh(yb(0.16, 0.04, 0.2, 0.006), M.koyu, [0, 0.3, 0]),
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 14), M.krom, [0, 0.47, 0]), mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 14), M.krom, [0, 0.3, 0]),
    mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 14), M.celik, [0, 0.385, 0]))

  // ---- Mafsal kilidi: sağ yanda iki çerçeveyi bağlayan kırmızı kilit kolu, iki uçta pim ----
  ekle('mafsal_kilidi', mesh(yb(0.26, 0.035, 0.012, 0.005), M.kirmizi, [0, 0.37, 0.205]),
    mesh(silZ(0.014, 0.014, 0.03, 12), M.krom, [-0.115, 0.37, 0.205]), mesh(silZ(0.014, 0.014, 0.03, 12), M.krom, [0.115, 0.37, 0.205]))

  // ---- Kaldırma kolları (boom): iki dirsekli kol + ortada çapraz kiriş ----
  const kol = []
  for (const z of [-KZ, KZ]) kol.push(cubuk([...KP, z], [...KD, z], 0.03, M.sari, true), cubuk([...KD, z], [...KV, z], 0.03, M.sari, true),
    mesh(silZ(0.028, 0.028, 0.08, 12), M.krom, [...KP, z]), mesh(silZ(0.024, 0.024, 0.07, 12), M.krom, [...KV, z]))
  kol.push(mesh(silZ(0.03, 0.03, 2 * KZ, 14), M.sari, [0.62, 0.64, 0]))
  ekle('kaldirma_kolu', ...kol)

  // ---- Kaldırma silindirleri: ön şasiden kolların altına; gövde + krom mil ----
  const LSM = LS0.map((a, i) => a + (LS1[i] - a) * 0.6)
  for (const z of [KZ, -KZ]) ekle('kaldirma_silindiri', cubuk([...LS0, z], [...LSM, z], 0.032, M.celik), cubuk([...LSM, z], [...LS1, z], 0.018, M.krom),
    mesh(silZ(0.02, 0.02, 0.07, 12), M.celik, [...LS0, z]), mesh(silZ(0.02, 0.02, 0.07, 12), M.celik, [...LS1, z]))

  // ---- Devirme silindiri + Z bağlantı: kuleden Z kolunun üstüne silindir, Z kolu (çapraz kirişte döner), kovaya bağlantı çubuğu ----
  const DS0 = [0.14, 0.83, 0], ZU = [0.56, 0.84, 0], ZA = [0.68, 0.5, 0], DSM = DS0.map((a, i) => a + (ZU[i] - a) * 0.6)
  ekle('devirme_silindiri', cubuk(DS0, DSM, 0.036, M.celik), cubuk(DSM, ZU, 0.018, M.krom), cubuk(ZU, ZA, 0.026, M.sari, true),
    cubuk(ZA, [0.96, 0.42, 0], 0.02, M.sari, true), mesh(silZ(0.022, 0.022, 0.07, 12), M.krom, ZU), mesh(silZ(0.022, 0.022, 0.07, 12), M.krom, ZA))

  // ---- Kova: kalın C kesitli gövde, yan plakalar, üst taşma sacı, arka bağlantı kulakları, bıçak + 7 diş ----
  const kesit = sekil([[0, 0.46], [0, 0.15], [0.025, 0.06], [0.09, 0], [0.42, 0], [0.42, 0.022], [0.095, 0.024], [0.045, 0.075], [0.024, 0.15], [0.024, 0.46]])
  const yan = sekil([[0, 0.46], [0.12, 0.46], [0.42, 0.03], [0.42, 0], [0.09, 0], [0.025, 0.06], [0, 0.16]])
  const kova = [mesh(new THREE.ExtrudeGeometry(kesit, { depth: 0.9, bevelEnabled: false }).translate(0, 0, -0.45), M.sari, [0.98, 0.02, 0]),
    mesh(new THREE.ExtrudeGeometry(yan, { depth: 0.016, bevelEnabled: false }), M.sari, [0.98, 0.02, 0.434]),
    mesh(new THREE.ExtrudeGeometry(yan, { depth: 0.016, bevelEnabled: false }), M.sari, [0.98, 0.02, -0.45]),
    mesh(kt(0.07, 0.016, 0.9), M.sari, [1.01, 0.485, 0], [0, 0, -0.35]), mesh(kt(0.04, 0.012, 0.88), M.kova, [1.385, 0.03, 0]),
    mesh(kt(0.05, 0.08, 0.06), M.koyu, [0.96, 0.42, 0])]
  for (const z of [-KZ, KZ]) kova.push(mesh(kt(0.05, 0.1, 0.03), M.koyu, [0.96, 0.3, z + Math.sign(z) * 0.035]))
  for (let k = -3; k <= 3; k++) kova.push(mesh(new THREE.ConeGeometry(0.018, 0.07, 6).rotateZ(-Math.PI / 2), M.kova, [1.43, 0.034, k * 0.13]))
  ekle('kova', ...kova)

  // ---- Kabin: sarı alt panel, koyu cam gövde, içinde koltuk, direksiyon ve gösterge (park freni lambası) ----
  const gostergeDoku = tuvalDoku(160, 64, (c, w, h) => {
    c.fillStyle = '#10161c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#cfd8dc'; c.lineWidth = 3
    for (const x of [30, 80]) { c.beginPath(); c.arc(x, 34, 20, Math.PI * 0.8, Math.PI * 2.2); c.stroke() }
    c.fillStyle = '#d32f2f'; c.beginPath(); c.arc(132, 32, 18, 0, Math.PI * 2); c.fill(); c.fillStyle = '#fff'; c.font = '800 22px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('P', 132, 40)
  })
  ekle('kabin', mesh(yb(0.36, 0.14, 2 * CZ, 0.015), M.sari, [CX, 0.59, 0]), mesh(yb(0.34, 0.33, 2 * CZ - 0.02, 0.01), M.cam, [CX, 0.825, 0]),
    mesh(yb(0.12, 0.04, 0.14, 0.01), M.koltuk, [-0.29, 0.68, 0]), mesh(yb(0.04, 0.17, 0.14, 0.01), M.koltuk, [-0.355, 0.78, 0]),
    mesh(yb(0.05, 0.1, 0.2, 0.008), M.siyah, [-0.1, 0.71, 0]), mesh(new THREE.PlaneGeometry(0.08, 0.032), doku(gostergeDoku), [-0.1255, 0.74, 0], [0, -Math.PI / 2, 0]),
    cubuk([-0.11, 0.72, 0], [-0.16, 0.79, 0], 0.008, M.siyah), mesh(new THREE.TorusGeometry(0.04, 0.006, 6, 18), M.siyah, [-0.16, 0.79, 0], [0, Math.PI / 2, rad(35)]))

  // ---- ROPS / FOPS: dört köşe direk + tavan çerçevesi ----
  const rops = [mesh(yb(0.44, 0.04, 2 * CZ + 0.06, 0.012), M.sari, [CX, CY1, 0])]
  for (const x of [CX + 0.175, CX - 0.175]) for (const z of [CZ - 0.008, -CZ + 0.008]) rops.push(mesh(yb(0.026, 0.33, 0.026, 0.006), M.koyu, [x, 0.825, z]))
  ekle('rops', ...rops)

  // ---- Emniyet kemeri: koltuk üstünde turuncu bel kemeri + toka ----
  ekle('emniyet_kemeri', cubuk([-0.25, 0.715, -0.075], [-0.25, 0.715, 0.075], 0.006, M.kemer, true), mesh(kt(0.016, 0.014, 0.028), M.gri, [-0.25, 0.716, 0.02]))

  // ---- Motor kaputu: arkada sarı kaput, yan havalandırma ızgaraları, arka radyatör ızgarası, egzoz borusu ----
  const kaput = [mesh(yb(0.5, 0.28, 0.44, 0.03), M.sari, [-0.67, 0.6, 0]), mesh(yb(0.012, 0.2, 0.34, 0.004), M.siyah, [-0.925, 0.6, 0]),
    mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.15, 12), M.koyu, [-0.56, 0.81, 0.11]), mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.02, 12), M.siyah, [-0.56, 0.89, 0.11])]
  for (let y = 0.52; y < 0.69; y += 0.028) kaput.push(mesh(kt(0.006, 0.01, 0.34), M.gri, [-0.933, y, 0]))
  for (const z of [-0.2205, 0.2205]) for (let x = -0.85; x < -0.6; x += 0.04) kaput.push(mesh(kt(0.012, 0.12, 0.002), M.siyah, [x, 0.6, z]))
  ekle('kaput', ...kaput)

  // ---- Karşı ağırlık: arkada geniş sarı blok, alt koyu bant ----
  ekle('karsi_agirlik', mesh(yb(0.14, 0.3, 0.78, 0.03), M.sari, [-0.99, 0.36, 0]), mesh(kt(0.142, 0.05, 0.782), M.koyu, [-0.99, 0.235, 0]))

  // ---- Basamaklar + tutamaklar: sağ arka çamurluğun önünde merdiven, kabin kapısı yanında tutamaklar ----
  const bas = [cubuk([-0.21, 0.1, 0.405], [-0.21, 0.52, 0.405], 0.007, M.koyu), cubuk([-0.13, 0.1, 0.405], [-0.13, 0.52, 0.405], 0.007, M.koyu)]
  for (const y of [0.14, 0.24, 0.34, 0.44]) bas.push(mesh(kt(0.08, 0.01, 0.06), M.gri, [-0.17, y, 0.4]))
  bas.push(cubuk([-0.07, 0.6, CZ + 0.02], [-0.07, 0.94, CZ + 0.02], 0.007, M.krom), cubuk([-0.41, 0.6, CZ + 0.02], [-0.41, 0.94, CZ + 0.02], 0.007, M.krom),
    cubuk([-0.13, 0.52, 0.405], [-0.13, 0.66, 0.405], 0.007, M.krom))
  ekle('basamak_tutamak', ...bas)

  // ---- Aynalar: kabin ön direklerinden kollara bağlı iki ayna ----
  const ayna = []
  for (const sz of [-1, 1]) ayna.push(cubuk([-0.06, 0.9, sz * CZ], [0.02, 0.92, sz * 0.3], 0.005, M.siyah), mesh(yb(0.014, 0.075, 0.045, 0.004), M.siyah, [0.02, 0.92, sz * 0.31]),
    mesh(new THREE.PlaneGeometry(0.04, 0.068), M.ayna, [0.028, 0.92, sz * 0.31], [0, Math.PI / 2, 0]))
  ekle('ayna', ...ayna)

  // ---- Farlar: kabin tavanında iki ön çalışma farı, karşı ağırlıkta iki arka lamba ----
  const far = []
  for (const sz of [-1, 1]) far.push(mesh(yb(0.03, 0.035, 0.06, 0.006), M.siyah, [-0.03, 1.0, sz * 0.15]), mesh(new THREE.PlaneGeometry(0.05, 0.026), M.far, [-0.0145, 1.0, sz * 0.15], [0, Math.PI / 2, 0]),
    mesh(kt(0.006, 0.035, 0.06), M.stop, [-1.063, 0.46, sz * 0.32]))
  ekle('far', ...far)

  // ---- Döner ikaz lambası: kabin tavanının arka ortasında turuncu tepe lambası ----
  ekle('ikaz_lambasi', mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.014, 18), M.siyah, [CX - 0.13, CY1 + 0.027, 0]), mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.032, 18), M.turuncu, [CX - 0.13, CY1 + 0.05, 0]),
    mesh(new THREE.SphereGeometry(0.02, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.turuncu, [CX - 0.13, CY1 + 0.066, 0]))

  // ---- Sesli geri ikaz: karşı ağırlığın arka yüzünde ızgaralı korna ----
  ekle('geri_vites_ikazi', mesh(yb(0.02, 0.04, 0.06, 0.004), M.siyah, [-1.07, 0.3, 0.12]), mesh(kt(0.002, 0.024, 0.044), M.gri, [-1.081, 0.3, 0.12]))

  // ---- Kabin yangın söndürücüsü: sol yanda kabin paneline kelepçeli kırmızı tüp ----
  ekle('yangin_sondurucu', mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 14), M.kirmizi, [-0.37, 0.64, -CZ - 0.024]),
    mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.02, 10), M.siyah, [-0.37, 0.7, -CZ - 0.024]), mesh(kt(0.03, 0.01, 0.006), M.siyah, [-0.37, 0.65, -CZ - 0.004]))

  // ---- Hidrolik hortumlar: mafsaldan kaldırma silindirlerine ve devirme silindirine ----
  ekle('hortum', hortum([-0.12, 0.46, 0.08], [0, 0.5, 0.12], [0.07, 0.47, 0.19], [LS0[0], LS0[1] + 0.01, KZ - 0.02]),
    hortum([-0.12, 0.46, -0.08], [0, 0.5, -0.12], [0.07, 0.47, -0.19], [LS0[0], LS0[1] + 0.01, -KZ + 0.02]),
    hortum([0, 0.5, 0.03], [0.05, 0.62, 0.07], [0.1, 0.78, 0.07], [0.14, 0.83, 0.03]))

  // ---- Yük diyagramı: kabin sol alt panelinde levha (tuval) ----
  const diyagramDoku = tuvalDoku(200, 150, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '800 22px Segoe UI, Arial'; c.fillText('YÜK DİYAGRAMI', w / 2, 30)
    c.lineWidth = 3; c.beginPath(); c.moveTo(24, 46); c.lineTo(24, 130); c.lineTo(180, 130); c.stroke()
    c.strokeStyle = '#d32f2f'; c.beginPath(); c.moveTo(30, 56); c.quadraticCurveTo(110, 64, 172, 122); c.stroke()
    c.font = '600 15px Segoe UI, Arial'; c.fillText('3,5 m³ · 6200 kg', 112, 82)
  })
  ekle('yuk_diyagrami', mesh(kt(0.1, 0.075, 0.003), M.gri, [CX + 0.03, 0.59, -CZ - 0.002]), mesh(new THREE.PlaneGeometry(0.094, 0.07), doku(diyagramDoku), [CX + 0.03, 0.59, -CZ - 0.0037], [0, Math.PI, 0]))

  // ---- Periyodik kontrol etiketi: kabin sağ alt panelinde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.03, 28), doku(pkDoku(), { roughness: 0.6 }), [CX - 0.08, 0.59, CZ + 0.002]))
}

export default {
  ADLAR: MODEL_PARCALARI.loder, NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.4, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
