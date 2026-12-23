// Beko-loder (kazıcı yükleyici) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\beko-loder-bulgu-3b.html.
// Model: makine x boyunca, ön yükleyici kovası +x'te, kazıcı kol -x'te; +z sağ yan; y yukarı; ölçüler metre (sahne ölçeği küçültülmüş).
// Taslaktaki gibi: asfalt zemin, arkadaki toprak alan ve sarı çizgiler modelin parçası (kadraja girer); yuvarlak platform gizli (platform.olcek 0).
// Taslaktan farkı: iki ön kaldırma silindiri ve iki denge ayağı anahtarlı (anahtar tüm örnekleri kapsar; taslakta sağdakiler);
// işaret noktaları bütün parçalarda (ilk altısı taslaktan; hortumunki taslakta hortumun 5 cm yanındaydı, hortumun üstüne alındı).
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): taşıma kilidi pimi yuvasında, kova dişleri tam, sızıntı yok.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, tuvalDoku, yb, yonArkasi } from './yardimci'

const PI = Math.PI
// Arka teker (büyük) ve ön teker (küçük): x, yarıçap, genişlik, z
const RX = -0.35, RR = 0.2, RW = 0.13, RZ = 0.36, FX = 0.58, FR = 0.14, FW = 0.1, FZ = 0.33
// Kabin: x aralığı, yarı genişlik, taban / tavan yüksekliği
const KX0 = -0.38, KX1 = 0.2, KZ = 0.28, KY0 = 0.36, KY1 = 1.0, KXM = (KX0 + KX1) / 2
// Kazıcı kol: bom mafsalı, bom dirseği, bom ucu (arm mafsalı), arm üst ucu, kova mafsalı
const BF = [-0.9, 0.5], BM = [-1.06, 1.02], BT = [-1.335, 0.96], AU = [-1.29, 1.18], AT = [-1.48, 0.26]
// Ön yükleyici kolu: kule mafsalı, kol dirseği, kova mafsalı (z = ±LZ)
const LA = [0.26, 0.66], LK = [0.78, 0.5], LB = [1.02, 0.17], LZ = 0.25
// Arka denge ayakları: x, açılmış ayak tablası z'si
const OX = -0.76, OZ = 0.61

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  denge_ayagi: [OX, 0.045, OZ - 0.02], kova_disleri: [AT[0] + 0.15, AT[1] - 0.226, 0.03], tasima_kilidi: [-0.88, 0.64, 0.13],
  hortum: [-0.9185, 0.78, 0.066], silindir: [0.45, 0.415, LZ + 0.03], emniyet_kemeri: [-0.08, 0.6, 0.03],
  sasi: [0.05, 0.27, 0.181], lastik: [RX, RR + 0.15, RZ + RW / 2 + 0.001], on_kova: [1.08, 0.105, 0.431], on_kaldirma_kolu: [0.53, 0.609, LZ],
  kazici_bom: [-0.98, 0.76, 0.051], kazici_arm: [-1.385, 0.72, 0.039], kazici_kova: [AT[0], AT[1] - 0.12, 0.111],
  kabin: [-0.12, 0.8, KZ + 0.001], rops: [KX1, 0.75, KZ + 0.019], kaput: [0.65, 0.541, 0], basamak_tutamak: [0.03, 0.277, -0.35],
  ayna: [KX1 + 0.055, 0.92, KZ + 0.123], far: [0.878, 0.48, 0.125], ikaz_lambasi: [-0.15, 1.113, 0.15], geri_vites_ikazi: [-0.822, 0.27, 0.17],
  yangin_sondurucu: [-0.34, 0.6, -0.258], yuk_diyagrami: [0.04, 0.445, KZ + 0.004], pk_etiketi: [0.15, 0.445, KZ + 0.003]
}
// Noktanın baktığı yön (yüzey normali): kamera bu yüzün gerisindeyse nokta arkada. Makine uzun: noktanın yüzüne göre (taslaktaki kural).
// Yönü olmayan nokta (üst yüz ya da ince parça) her açıdan görünür.
const YON = {
  denge_ayagi: [0, 0.3, 1], tasima_kilidi: [-0.4, 0.3, 1], hortum: [0, 0.3, 1], silindir: [0, 0.3, 1],
  sasi: [0, 0, 1], lastik: [0, 0.2, 1], on_kova: [0, 0, 1], kazici_bom: [0, 0, 1], kazici_arm: [0, 0, 1], kazici_kova: [0, 0, 1],
  kabin: [0, 0, 1], rops: [0.5, 0, 1], basamak_tutamak: [0, 0.4, -1], far: [1, 0, 0], geri_vites_ikazi: [-1, 0, 0],
  yangin_sondurucu: [0, 0, -1], yuk_diyagrami: [0, 0, 1], pk_etiketi: [0, 0, 1]
}
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const S = '#ffc107' // çizimdeki sarı gövde
const CIZIM = {
  sasi: `<rect class="cz" x="6" y="34" width="88" height="20" rx="2" style="fill:#cfd3d8"/><path class="cz ince" d="M22 34v20M40 34v20M60 34v20M78 34v20"/>
    <circle class="cz" cx="26" cy="68" r="14" style="fill:#2b2f34"/><circle class="cz" cx="78" cy="70" r="10" style="fill:#2b2f34"/><path class="kus" d="M50 32L55 40L48 46L54 56"/>`,
  lastik: `<circle class="cz koyu" cx="50" cy="50" r="40"/>${Array.from({ length: 16 }, (_, i) => { const a = i / 16 * PI * 2, c = Math.cos(a), s = Math.sin(a); return `<path class="cz" d="M${50 + c * 33} ${50 + s * 33}L${50 + c * 40} ${50 + s * 40}" style="stroke-width:4"/>` }).join('')}
    <circle class="cz" cx="50" cy="50" r="22" style="fill:${S}"/><circle class="cz dolu" cx="50" cy="50" r="8"/><path class="kus" d="M69 25L73.5 30L69.5 33L75 38L71.5 41.5"/>`,
  on_kova: `<path class="cz" d="M26 14L16 50Q14 84 46 84H92L30 14Z" style="fill:${S}"/><path class="cz ince" d="M24 22L20 50Q20 76 46 78"/><path class="cz" d="M4 90H96"/>
    <path class="kus" d="M54 87L60 82L66 87L72 82L78 87L84 82L90 87"/>`,
  on_kaldirma_kolu: `<path class="cz" d="M8 30L58 48L88 84L80 90L52 58L6 40Z" style="fill:${S}"/><circle class="cz dolu" cx="10" cy="35" r="5"/><circle class="cz dolu" cx="84" cy="86" r="4"/>
    <path class="kus" d="M50 44L56 52L52 56L58 62"/>`,
  kazici_bom: `<path class="cz" d="M14 90L32 22Q36 12 46 14L90 30L86 40L48 26L28 90Z" style="fill:${S}"/><circle class="cz dolu" cx="21" cy="87" r="5"/><circle class="cz dolu" cx="86" cy="35" r="4"/>
    <path class="kus" d="M28 40L36 44L30 50L38 54"/>`,
  kazici_arm: `<path class="cz" d="M40 6H56L62 94H48Z" style="fill:${S}"/><circle class="cz dolu" cx="49" cy="20" r="4"/><circle class="cz dolu" cx="55" cy="88" r="4"/>
    <path class="kus" d="M43 48L54 52L45 56L56 60"/>`,
  kazici_kova: `<path class="cz" d="M32 10L22 44Q22 80 54 84L80 80L74 72L54 74Q34 70 34 44L42 12Z" style="fill:${S}"/><path class="cz" d="M80 80L94 78L80 73Z" style="fill:#7b8189"/>
    <path class="kus" d="M24 52L31 58L26 63L33 70"/>`,
  kova_disleri: `<rect class="cz" x="8" y="18" width="84" height="32" rx="3" style="fill:${S}"/><path class="cz ince" d="M8 44H92"/>
    <path class="cz" d="M14 50H26L20 82Z" style="fill:#7b8189"/><path class="cz" d="M54 50H66L60 82Z" style="fill:#7b8189"/>
    <path class="cz" d="M34 50H46L45 60H35Z" style="fill:#7b8189"/><path class="cz" d="M74 50H86L85 58H75Z" style="fill:#7b8189"/>
    <path class="kus" d="M34 61L37 58L40 62L43 59L46 62M74 59L77 56L80 60L83 57L86 60"/><path class="kus" d="M36 70L44 78M44 70L36 78" style="stroke-dasharray:2 2"/>`,
  silindir: `<rect class="cz koyu" x="14" y="42" width="48" height="18" rx="3"/><rect class="cz" x="62" y="46" width="28" height="10" style="fill:#dfe3e8"/>
    <circle class="cz dolu" cx="12" cy="51" r="7"/><circle class="cz dolu" cx="90" cy="51" r="6"/><path class="cz ince" d="M58 42v18"/>${damla(60, 70)}${damla(66, 82)}`,
  denge_ayagi: `<path class="cz" d="M10 14L24 8L66 70L56 76Z" style="fill:${S}"/><rect class="cz" x="34" y="80" width="50" height="8" rx="2" style="fill:#3a3f45"/><circle class="cz dolu" cx="61" cy="75" r="5"/>
    <path class="cz" d="M4 94H96"/><circle class="kus" cx="61" cy="75" r="9"/><path class="kus" d="M28 82L22 76M90 82L96 76"/>`,
  tasima_kilidi: `<rect class="cz dolu" x="16" y="28" width="24" height="52" rx="3"/><rect class="cz" x="58" y="20" width="30" height="40" rx="4" style="fill:${S}"/>
    <path class="cz kesik" d="M28 50H86"/><circle class="cz" cx="73" cy="40" r="5" style="fill:#fff"/><path class="kus" d="M22 54H46Q56 54 62 44"/><path class="kus" d="M12 46V62" style="stroke-width:4"/>`,
  kabin: `<path class="cz dolu" d="M18 90V18H78L84 40V90Z"/><rect class="cz" x="26" y="24" width="48" height="40" style="fill:#9fb3c2"/><path class="cz" d="M4 90H96"/>
    <path class="kus" d="M38 30L48 40L44 46L58 52M48 40L62 34"/>`,
  rops: `<rect class="cz" x="12" y="12" width="76" height="10" rx="2" style="fill:#eceae4"/><path class="cz" d="M18 22V90M82 22V40M82 64V90" style="stroke-width:6"/>
    <path class="cz" d="M4 90H96"/><path class="kus" d="M82 40Q92 52 82 64" style="stroke-width:5"/>`,
  kaput: `<path class="cz" d="M8 44H70Q86 44 90 58V78H8Z" style="fill:${S}"/><path class="cz ince" d="M78 54v18M83 56v16"/><rect class="cz koyu" x="20" y="22" width="8" height="22"/>
    <rect class="kus" x="44" y="40" width="12" height="8"/><path class="kus" d="M42 34l16 20M58 34l-16 20"/>`,
  basamak_tutamak: `<rect class="cz koyu" x="18" y="56" width="42" height="7"/><rect class="cz koyu" x="18" y="80" width="42" height="7"/><path class="cz" d="M20 46V92M58 46V92"/>
    <path class="cz" d="M78 8V30" style="stroke-width:6;stroke:${S}"/><path class="kus" d="M78 38V58" style="stroke-width:6"/><path class="kus" d="M71 34l14 2"/>`,
  ayna: `<path class="cz" d="M8 82L40 58" style="stroke-width:4"/><rect class="cz" x="40" y="16" width="40" height="58" rx="6" style="fill:#dfe3e8"/>
    <path class="kus" d="M50 24L60 42L54 48L70 66M60 42L74 32"/>`,
  far: `<rect class="cz koyu" x="18" y="24" width="64" height="52" rx="10"/><circle class="cz" cx="50" cy="50" r="18" style="fill:#fff7d6"/><path class="kus" d="M38 38l24 24M62 38l-24 24"/>`,
  ikaz_lambasi: `<rect class="cz koyu" x="30" y="70" width="40" height="12" rx="2"/><path class="cz" d="M34 70V44Q34 28 50 28Q66 28 66 44V70Z" style="fill:#ffb74d"/><path class="cz ince" d="M34 52H66"/>
    <path class="kus" d="M76 14l12 12M88 14l-12 12"/><path class="kus" d="M22 40L12 36M20 54H10" style="stroke-dasharray:2.5 2"/>`,
  geri_vites_ikazi: `<rect class="cz koyu" x="14" y="28" width="40" height="44" rx="4"/><path class="cz ince" d="M22 38h24M22 46h24M22 54h24M22 62h24"/>
    <path class="kus" d="M62 38Q70 50 62 62M72 30Q84 50 72 70"/><path class="kus" d="M60 24L90 76"/>`,
  emniyet_kemeri: `<rect class="cz koyu" x="22" y="10" width="20" height="56" rx="4"/><rect class="cz koyu" x="22" y="62" width="58" height="16" rx="4"/>
    <path class="cz" d="M30 60H58" style="stroke:#ff9800;stroke-width:5"/><rect class="cz dolu" x="66" y="54" width="12" height="11" rx="2"/>
    <path class="kus" d="M58 56l6 8M64 56l-6 8"/><path class="kus" d="M80 60l10-4M80 60h10M80 60l10 4"/>`,
  yangin_sondurucu: `<rect class="cz dolu" x="36" y="28" width="28" height="62" rx="10"/><rect class="cz koyu" x="42" y="16" width="16" height="12" rx="2"/><path class="cz" d="M58 20Q76 22 74 44"/>
    <circle class="cz" cx="50" cy="52" r="10" style="fill:#fff"/><path class="cz ince" d="M42 52A8 8 0 0 1 58 52"/><path class="kus" d="M50 52L43 47" style="stroke-width:2.4"/><path class="kus" d="M41 54A9 9 0 0 1 43 46" style="stroke-width:3.2"/>`,
  hortum: `<path class="cz" d="M10 84Q26 22 56 40T92 18" style="stroke-width:7"/><rect class="cz dolu" x="82" y="12" width="12" height="12" rx="2"/>
    <path class="kus" d="M36 36l4 8M42 32l4 8M48 32l2 8"/>${damla(88, 34)}${damla(84, 46)}`,
  yuk_diyagrami: `<rect class="cz" x="20" y="10" width="60" height="80" rx="3" style="fill:#fff"/><text class="olcu" x="50" y="21" style="font-size:6.5px">YÜK DİYAGRAMI</text>
    <path class="cz ince" d="M28 82V30M28 82H74"/><path class="cz ince" d="M28 66A16 16 0 0 1 44 82M28 52A30 30 0 0 1 58 82M28 38A44 44 0 0 1 72 82"/>
    <path class="kus" d="M30 80L52 32M44 84L70 38" style="stroke-dasharray:3 2.5"/>`,
  pk_etiketi: `<circle class="cz" cx="50" cy="50" r="34" style="fill:#fff"/><circle cx="50" cy="50" r="28" fill="none" stroke="#1e8e5a" stroke-width="5"/>
    <text x="50" y="49" text-anchor="middle" font-size="13" font-weight="800" fill="#1e8e5a" font-family="Segoe UI, Arial">P.K.</text><text x="50" y="63" text-anchor="middle" font-size="10" font-weight="700" fill="#1e8e5a" font-family="Segoe UI, Arial">2027</text>
    <path class="kus" d="M24 76 L76 24"/>`
}

// ---- Malzemeler (sarı gövde ve kollar, koyu şasi, siyah lastik, koyu cam, asfalt + toprak) ----
const malzemeler = mat => ({
  sari: mat('#f2b705', 0.2, 0.45), beyaz: mat('#eceae4', 0.15, 0.45), celik: mat('#4b5157', 0.45, 0.5), lastik: mat('#18191b', 0, 0.88), jant: mat('#f2b705', 0.3, 0.4),
  krom: mat('#dfe3e8', 1, 0.15), gri: mat('#8a9097', 0.3, 0.5), siyah: mat('#1c1e21', 0.1, 0.6), turuncu: mat('#ff9800', 0.1, 0.3), tabla: mat('#2f3236', 0.1, 0.8),
  kirmizi: mat('#c62828', 0.2, 0.4), lens: mat('#fff8e0', 0.1, 0.15), koltuk: mat('#2a2d31', 0, 0.8), hortum: mat('#151617', 0, 0.7),
  asfalt: mat('#5c5f63', 0, 0.95), toprak: mat('#8a6a48', 0, 1), cizgi: mat('#e8c547', 0, 0.8),
  cam: mat('#3d5566', 0.3, 0.1, { transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })
})

const kt = (w, h, d) => new THREE.BoxGeometry(w, h, d)
// Ekseni x ya da z olan silindir
const silX = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateZ(PI / 2)
const silZ = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateX(PI / 2)
// x-y düzleminde çizilen profili z boyunca kalınlaştır (kova kabuğu, yan sac)
const profil = (sekil, d, m, z = 0) => new THREE.Mesh(new THREE.ExtrudeGeometry(sekil, { depth: d, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, z - d / 2), m)
function sekil(...noktalar) { const s = new THREE.Shape(); noktalar.forEach(([k, ...p], i) => i === 0 ? s.moveTo(...p) : k === 'q' ? s.quadraticCurveTo(...p) : s.lineTo(...p)); s.closePath(); return s }
const doku = (d, ek = {}) => new THREE.MeshStandardMaterial({ map: d, roughness: 0.5, ...ek })
// Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (vurgu.isik). sahne.js yalnız ışığı (emissive) olan malzemeyi ışıttığı için
// anahtarlı parçaların ışıksız malzemelerine gözle görülmeyen bir ışık (#000001) verilir.
const isikli = ekle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && m.material.emissive && !m.material.emissive.getHex()) m.material.emissive.setHex(1) })
  ekle(ad, ...nesneler)
}

function modelKur(model, ekleAsil, M) {
  const ekle = isikli(ekleAsil)
  // Hidrolik silindir: gövde (çelik) + krom mil, iki uçta göz
  const hSilindir = (a, b, r = 0.026, oran = 0.58) => { const m = a.map((v, i) => v + (b[i] - v) * oran); return [cubuk(a, m, r, M.celik), cubuk(m, b, r * 0.6, M.krom), mesh(silZ(r * 0.9, r * 0.9, r * 2.6, 12), M.celik, a), mesh(silZ(r * 0.8, r * 0.8, r * 2.4, 12), M.celik, b)] }

  // ---- Zemin: asfalt, arkada kazı yapılan toprak alan ve toprak yığını, sarı çalışma alanı çizgileri (modelin parçası: kadraj hesabına girer) ----
  ekle(null, mesh(yb(3.08, 0.04, 1.6, 0.012), M.asfalt, [-0.18, -0.02, 0]), mesh(kt(0.62, 0.004, 1.0), M.toprak, [-1.38, 0.002, 0]),
    mesh(new THREE.CylinderGeometry(0.07, 0.2, 0.07, 14), M.toprak, [-1.5, 0.035, 0]))
  for (const z of [-0.76, 0.76]) ekle(null, mesh(kt(2.9, 0.002, 0.025), M.cizgi, [-0.18, 0.001, z]))

  // ---- Şasi: koyu gövde, arka çamurluklar, ön tampon ızgarası, yükleyici kuleleri, arka kiriş (denge ayakları ve döner kolon bağlantısı) ----
  ekle('sasi', mesh(yb(1.5, 0.14, 0.36, 0.012), M.celik, [0, 0.27, 0]), mesh(yb(0.04, 0.12, 0.36, 0.008), M.celik, [0.875, 0.3, 0]),
    mesh(yb(0.08, 0.18, 0.5, 0.01), M.celik, [-0.76, 0.32, 0]),
    ...[-1, 1].flatMap(s => [mesh(yb(0.46, 0.02, 0.16, 0.006), M.sari, [RX, 0.43, s * RZ]), mesh(yb(0.1, 0.34, 0.05, 0.01), M.sari, [0.26, 0.5, s * 0.215]),
      mesh(yb(0.05, 0.05, 0.06, 0.006), M.celik, [0.32, 0.3, s * 0.22]), mesh(yb(0.06, 0.08, 0.04, 0.006), M.celik, [-0.6, 0.39, s * 0.19])]))

  // ---- Lastikler: arkada büyük, önde küçük; dişli sırt (kabaralar), sarı jant, poyra; aks gövdeleri ----
  ekle(null, cubuk([RX, RR, -RZ], [RX, RR, RZ], 0.03, M.celik), cubuk([FX, FR, -FZ], [FX, FR, FZ], 0.025, M.celik))
  for (const [x, r, w, z0] of [[RX, RR, RW, RZ], [FX, FR, FW, FZ]]) for (const s of [-1, 1]) {
    const z = s * z0, dis = []
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; dis.push(mesh(kt(0.03, 0.016, w * 0.9), M.lastik, [x + Math.cos(a) * r, r + Math.sin(a) * r, z], [0, 0, a + PI / 2])) }
    ekle('lastik', mesh(silZ(r - 0.008, r - 0.008, w, 28), M.lastik, [x, r, z]), mesh(silZ(r * 0.55, r * 0.55, w + 0.004, 24), M.jant, [x, r, z]),
      mesh(silZ(r * 0.2, r * 0.2, w + 0.012, 12), M.celik, [x, r, z]), ...dis)
  }

  // ---- Motor kaputu (önde): sarı gövde, ön ızgara, egzoz borusu, hava filtresi ----
  ekle('kaput', mesh(yb(0.62, 0.2, 0.34, 0.045), M.sari, [0.55, 0.44, 0]), mesh(kt(0.003, 0.12, 0.16), M.siyah, [0.861, 0.43, 0]),
    ...[-0.05, -0.02, 0.01, 0.04].map(dy => mesh(kt(0.004, 0.006, 0.15), M.gri, [0.863, 0.43 + dy, 0])),
    mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.18, 12), M.siyah, [0.36, 0.63, -0.11]), mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 12), M.siyah, [0.36, 0.725, -0.11]),
    mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.06, 16), M.siyah, [0.4, 0.57, 0.1]))

  // ---- Farlar: kaput önünde iki ön far, kabin tavanında önde ve arkada çalışma farları ----
  const farlar = []
  for (const s of [-1, 1]) {
    farlar.push(mesh(silX(0.026, 0.026, 0.02, 16), M.celik, [0.866, 0.48, s * 0.125]), mesh(new THREE.CircleGeometry(0.02, 16), M.lens, [0.877, 0.48, s * 0.125], [0, PI / 2, 0]))
    for (const [x, yon] of [[KX1 - 0.03, 1], [KX0 + 0.03, -1]])
      farlar.push(mesh(yb(0.03, 0.035, 0.05, 0.006), M.siyah, [x, 1.07, s * 0.2]), mesh(new THREE.PlaneGeometry(0.04, 0.025), M.lens, [x + yon * 0.0155, 1.07, s * 0.2], [0, yon * PI / 2, 0]))
  }
  ekle('far', ...farlar)

  // ---- Kabin: sarı alt gövde, dört yan cam (koyu), kapı çizgisi ve kolu, iki yöne dönen koltuk, direksiyon (öne), kazıcı kumanda kolları (arkaya) ----
  ekle('kabin', mesh(yb(KX1 - KX0, 0.16, 2 * KZ, 0.015), M.sari, [KXM, 0.44, 0]),
    mesh(new THREE.PlaneGeometry(2 * KZ - 0.04, 0.46), M.cam, [KX1, 0.75, 0], [0, PI / 2, 0]), mesh(new THREE.PlaneGeometry(2 * KZ - 0.04, 0.46), M.cam, [KX0, 0.75, 0], [0, -PI / 2, 0]),
    mesh(new THREE.PlaneGeometry(KX1 - KX0 - 0.04, 0.46), M.cam, [KXM, 0.75, KZ]), mesh(new THREE.PlaneGeometry(KX1 - KX0 - 0.04, 0.46), M.cam, [KXM, 0.75, -KZ], [0, PI, 0]),
    mesh(kt(0.012, 0.46, 0.006), M.siyah, [-0.14, 0.75, -KZ - 0.002]), mesh(kt(0.03, 0.008, 0.008), M.siyah, [-0.12, 0.7, -KZ - 0.006]),
    mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.04, 14), M.celik, [-0.1, 0.54, 0]), mesh(yb(0.14, 0.04, 0.14, 0.012), M.koltuk, [-0.1, 0.575, 0]),
    mesh(yb(0.035, 0.17, 0.13, 0.012), M.koltuk, [-0.175, 0.67, 0]), cubuk([0.15, 0.52, 0], [0.08, 0.67, 0], 0.01, M.siyah),
    mesh(new THREE.TorusGeometry(0.04, 0.006, 6, 20).rotateY(PI / 2).rotateZ(0.45), M.siyah, [0.08, 0.67, 0]),
    ...[-0.07, 0.07].map(z => cubuk([-0.3, 0.52, z], [-0.27, 0.62, z], 0.006, M.siyah)), ...[-0.07, 0.07].map(z => mesh(new THREE.SphereGeometry(0.012, 10, 8), M.kirmizi, [-0.27, 0.625, z])))

  // ---- ROPS / FOPS: dört köşe dikmesi ve koruyucu tavan ----
  ekle('rops', ...[KX0, KX1].flatMap(x => [-KZ, KZ].map(z => cubuk([x, KY0, z], [x, KY1 + 0.005, z], 0.018, M.celik, true))),
    mesh(yb(KX1 - KX0 + 0.08, 0.05, 2 * KZ + 0.06, 0.015), M.beyaz, [KXM, KY1 + 0.025, 0]))

  // ---- Emniyet kemeri: koltukta turuncu kucak kemeri ve kilit ----
  ekle('emniyet_kemeri', mesh(kt(0.012, 0.006, 0.13), M.turuncu, [-0.085, 0.6, 0]), mesh(kt(0.014, 0.03, 0.006), M.turuncu, [-0.09, 0.585, 0.068]),
    mesh(kt(0.014, 0.03, 0.006), M.turuncu, [-0.09, 0.585, -0.068]), mesh(yb(0.02, 0.012, 0.03, 0.003), M.krom, [-0.085, 0.603, 0.03]))

  // ---- Kabin söndürücüsü: içeride sol arka köşede, tutucuyla ----
  ekle('yangin_sondurucu', mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.09, 16), M.kirmizi, [-0.34, 0.6, -0.235]), mesh(new THREE.SphereGeometry(0.022, 14, 8, 0, PI * 2, 0, PI / 2), M.kirmizi, [-0.34, 0.645, -0.235]),
    mesh(kt(0.012, 0.022, 0.018), M.siyah, [-0.34, 0.672, -0.235]), mesh(kt(0.006, 0.05, 0.03), M.siyah, [-0.365, 0.6, -0.235]))

  // ---- Aynalar: ön dikmelerden dışa uzanan kol + ayna ----
  ekle('ayna', ...[-1, 1].flatMap(s => [cubuk([KX1, 0.92, s * KZ], [KX1 + 0.05, 0.95, s * (KZ + 0.09)], 0.005, M.siyah),
    mesh(yb(0.012, 0.075, 0.045, 0.005), M.siyah, [KX1 + 0.055, 0.92, s * (KZ + 0.1)]), mesh(new THREE.PlaneGeometry(0.038, 0.066), M.krom, [KX1 + 0.062, 0.92, s * (KZ + 0.1)], [0, PI / 2, 0])]))

  // ---- Basamaklar ve tutamaklar: sol kapı önünde iki basamak, kapı iki yanında dikey tutamak ----
  ekle('basamak_tutamak', mesh(kt(0.12, 0.012, 0.08), M.siyah, [0.03, 0.14, -0.33]), mesh(kt(0.12, 0.012, 0.08), M.siyah, [0.03, 0.27, -0.33]),
    cubuk([-0.03, 0.1, -0.35], [-0.03, 0.36, -0.29], 0.006, M.siyah), cubuk([0.09, 0.1, -0.35], [0.09, 0.36, -0.29], 0.006, M.siyah),
    ...[KX1 + 0.012, -0.165].flatMap(x => [cubuk([x, 0.55, -KZ - 0.03], [x, 0.88, -KZ - 0.03], 0.007, M.sari), cubuk([x, 0.56, -KZ], [x, 0.56, -KZ - 0.03], 0.005, M.siyah),
      cubuk([x, 0.87, -KZ], [x, 0.87, -KZ - 0.03], 0.005, M.siyah)]))

  // ---- Döner ikaz lambası (kabin tavanında) ----
  ekle('ikaz_lambasi', mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.014, 20), M.siyah, [-0.15, 1.057, 0.15]), mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 20), M.turuncu, [-0.15, 1.079, 0.15]),
    mesh(new THREE.SphereGeometry(0.018, 16, 8, 0, PI * 2, 0, PI / 2), M.turuncu, [-0.15, 1.094, 0.15]))

  // ---- Sesli geri ikaz: arka kirişte ızgaralı korna kutusu ----
  ekle('geri_vites_ikazi', mesh(yb(0.02, 0.04, 0.06, 0.004), M.siyah, [-0.81, 0.27, 0.17]), ...[-0.01, 0, 0.01].map(dy => mesh(kt(0.002, 0.004, 0.044), M.gri, [-0.821, 0.27 + dy, 0.17])))

  // ---- Yük diyagramı levhası ve periyodik kontrol etiketi: kabinin sağ alt yüzünde (tuval) ----
  const diyDoku = tuvalDoku(200, 180, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '800 22px Segoe UI, Arial'; c.fillText('YÜK DİYAGRAMI', w / 2, 32)
    c.lineWidth = 2; c.beginPath(); c.moveTo(24, 160); c.lineTo(24, 48); c.moveTo(24, 160); c.lineTo(180, 160); c.stroke()
    c.lineWidth = 3; for (const r of [50, 80, 110]) { c.beginPath(); c.arc(24, 160, r, -PI / 2, 0); c.stroke() }
    c.font = '600 15px Segoe UI, Arial'; c.fillText('1000 kg', 64, 150); c.fillText('700 kg', 112, 120); c.fillText('450 kg', 150, 80)
  })
  ekle('yuk_diyagrami', mesh(kt(0.105, 0.095, 0.003), M.gri, [0.04, 0.445, KZ + 0.0015]), mesh(new THREE.PlaneGeometry(0.1, 0.09), doku(diyDoku), [0.04, 0.445, KZ + 0.0032]))
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.03, 28), doku(pkDoku(), { roughness: 0.6 }), [0.15, 0.445, KZ + 0.002]))

  // ---- Ön yükleyici: kaldırma kolları (iki parçalı, dirsekli) + ön çapraz boru; kaldırma ve devirme silindirleri ----
  const kolNok = t => [LK[0] + (LB[0] - LK[0]) * t, LK[1] + (LB[1] - LK[1]) * t]
  ekle('on_kaldirma_kolu', ...[-1, 1].flatMap(s => [cubuk([...LA, s * LZ], [...LK, s * LZ], 0.03, M.sari, true), cubuk([...LK, s * LZ], [...LB, s * LZ], 0.03, M.sari, true),
    mesh(silZ(0.034, 0.034, 0.07, 14), M.sari, [...LK, s * LZ]), mesh(silZ(0.02, 0.02, 0.075, 12), M.krom, [...LA, s * LZ])]),
    cubuk([...kolNok(0.71), -LZ], [...kolNok(0.71), LZ], 0.022, M.sari))
  for (const s of [-1, 1]) {
    ekle('silindir', ...hSilindir([0.32, 0.3, s * LZ], [0.57, 0.525, s * LZ]))
    ekle(null, ...hSilindir([0.72, 0.6, s * LZ], [0.99, 0.27, s * LZ], 0.02))
  }

  // ---- Ön yükleyici kovası: kabuk (arka + taban), yan saclar, üst takviye, mafsal kulakları ----
  const OK = [1.0, 0.005]
  const onKabuk = sekil(['m', 0, 0.22], ['l', -0.025, 0.08], ['q', -0.02, 0, 0.05, 0], ['l', 0.27, 0], ['l', 0.27, 0.016], ['l', 0.055, 0.018], ['q', 0, 0.02, -0.003, 0.08], ['l', 0.02, 0.22])
  const onYan = sekil(['m', 0, 0.22], ['l', -0.025, 0.08], ['q', -0.02, 0, 0.05, 0], ['l', 0.27, 0], ['l', 0.27, 0.016], ['l', 0.03, 0.22])
  const onKova = new THREE.Group()
  onKova.position.set(...OK, 0)
  onKova.add(profil(onKabuk, 0.86, M.sari), profil(onYan, 0.012, M.sari, -0.424), profil(onYan, 0.012, M.sari, 0.424), mesh(kt(0.04, 0.022, 0.86), M.sari, [0.01, 0.22, 0]),
    mesh(kt(0.012, 0.012, 0.86), M.celik, [0.27, 0.006, 0]), ...[-1, 1].map(s => mesh(kt(0.05, 0.08, 0.05), M.celik, [0.0, LB[1] - OK[1], s * LZ])))
  ekle('on_kova', onKova)

  // ---- Arka döner kolon, döndürme (swing) silindirleri ----
  ekle(null, mesh(yb(0.12, 0.34, 0.18, 0.014), M.sari, [-0.86, 0.42, 0]), mesh(silZ(0.03, 0.03, 0.2, 14), M.krom, [...BF, 0]))
  for (const s of [-1, 1]) ekle(null, ...hSilindir([-0.6, 0.45, s * 0.19], [-0.85, 0.45, s * 0.095], 0.02, 0.55))

  // ---- Kazıcı bom (dirsekli), dirsekte arm silindiri kulağı; bom ve arm silindirleri ----
  ekle('kazici_bom', cubuk([...BF, 0], [...BM, 0], 0.05, M.sari, true), cubuk([...BM, 0], [...BT, 0], 0.046, M.sari, true), mesh(silZ(0.052, 0.052, 0.1, 16), M.sari, [...BM, 0]),
    mesh(yb(0.06, 0.05, 0.06, 0.008), M.sari, [-1.04, 1.075, 0]), mesh(silZ(0.018, 0.018, 0.12, 12), M.krom, [...BT, 0]))
  ekle(null, ...hSilindir([-0.8, 0.38, 0], [-0.945, 0.885, 0], 0.03), ...hSilindir([-1.03, 1.1, 0], [AU[0], AU[1], 0], 0.024))

  // ---- Kazıcı arm (dipper) ve kova silindiri ----
  ekle('kazici_arm', cubuk([...AU, 0], [...AT, 0], 0.038, M.sari, true), mesh(silZ(0.015, 0.015, 0.1, 12), M.krom, [...AT, 0]))
  ekle(null, ...hSilindir([-1.29, 0.89, 0], [AT[0] + 0.06, AT[1] + 0.06, 0], 0.022), cubuk([AT[0] + 0.06, AT[1] + 0.06, 0], [AT[0] - 0.005, AT[1] + 0.05, 0], 0.01, M.celik, true))

  // ---- Kazıcı kova (makineye doğru açık): kabuk, yan saclar; ağızda 4 kova dişi ----
  const kKabuk = sekil(['m', -0.02, 0.03], ['l', -0.07, -0.08], ['q', -0.075, -0.24, 0.03, -0.24], ['l', 0.125, -0.228], ['l', 0.122, -0.212], ['l', 0.035, -0.222], ['q', -0.052, -0.22, -0.05, -0.08], ['l', 0, 0.02])
  const kYan = sekil(['m', -0.02, 0.03], ['l', -0.07, -0.08], ['q', -0.075, -0.24, 0.03, -0.24], ['l', 0.125, -0.228], ['l', 0, 0.02])
  const kova = new THREE.Group(), disler = new THREE.Group()
  kova.position.set(...AT, 0); disler.position.set(...AT, 0)
  kova.add(profil(kKabuk, 0.22, M.sari), profil(kYan, 0.008, M.sari, -0.106), profil(kYan, 0.008, M.sari, 0.106), mesh(kt(0.03, 0.03, 0.08), M.celik, [0, 0.02, 0]))
  for (const z of [-0.078, -0.026, 0.026, 0.078]) disler.add(mesh(kt(0.03, 0.014, 0.026), M.celik, [0.13, -0.222, z]), mesh(new THREE.ConeGeometry(0.013, 0.05, 4).rotateZ(-PI / 2), M.celik, [0.165, -0.224, z]))
  ekle('kazici_kova', kova)
  ekle('kova_disleri', disler)

  // ---- Kazıcı kol taşıma kilidi: döner kolon tepesinde kilit kulağı, bom kilit pimi, T kollu sap ----
  ekle('tasima_kilidi', mesh(kt(0.06, 0.07, 0.01), M.celik, [-0.86, 0.62, 0.095]), mesh(kt(0.06, 0.07, 0.01), M.celik, [-0.86, 0.62, -0.095]),
    mesh(silZ(0.01, 0.01, 0.24, 10), M.krom, [-0.88, 0.64, 0.01]), mesh(silX(0.007, 0.007, 0.05, 8), M.sari, [-0.88, 0.64, 0.13]))

  // ---- Denge ayakları: arka kirişin iki ucunda yuva, dışa ve aşağı açılmış ayak, silindir; altta mafsallı ayak tablası ----
  for (const s of [-1, 1]) {
    ekle('denge_ayagi', mesh(yb(0.1, 0.14, 0.08, 0.01), M.sari, [OX, 0.42, s * 0.3]), cubuk([OX, 0.42, s * 0.32], [OX, 0.06, s * (OZ - 0.03)], 0.032, M.sari, true),
      ...hSilindir([OX - 0.06, 0.5, s * 0.29], [OX - 0.06, 0.2, s * 0.5], 0.022), mesh(silX(0.022, 0.022, 0.08, 12), M.celik, [OX, 0.045, s * (OZ - 0.02)]),
      mesh(yb(0.15, 0.025, 0.12, 0.006), M.tabla, [OX, 0.0125, s * OZ]))
  }

  // ---- Hidrolik hortumlar: bomun iki yanında döner kolondan arm ucuna ----
  const hY = [[-0.86, 0.6], [-0.99, 1.0], [-1.06, 1.07], [-1.27, 1.03], [-1.32, 0.86]]
  ekle('hortum', ...[-1, 1].flatMap(s => hY.slice(1).map((p, i) => cubuk([...hY[i], s * 0.058], [...p, s * 0.058], 0.0075, M.hortum))),
    ...[-1, 1].map(s => mesh(silZ(0.011, 0.011, 0.02, 10), M.krom, [...hY[0], s * 0.058])))
}

export default {
  ADLAR: MODEL_PARCALARI['beko-loder'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.4, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
