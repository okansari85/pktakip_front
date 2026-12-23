// Paletli ekskavatör (22 t) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\ekskavator-bulgu-3b.html.
// Model: paletler x boyunca; üst yapı önü +x, kabin solda (-z), bom ortada (z = BZ); y yukarı; ölçüler metre (sahne ölçeği küçültülmüş).
// Taslaktaki gibi: asfalt zemin, sarı çizgiler ve kovanın önündeki toprak modelin parçası (kadraja girer); yuvarlak platform gizli (platform.olcek 0).
// Taslaktan farkı: iki palet anahtarlı (anahtar tüm örnekleri kapsar; taslakta soldaki); işaret noktaları bütün parçalarda (ilk altısı taslaktan).
// Taslaktaki tür ayarları korunur: ilk açı önden-soldan 145° (kabin tarafı), arka kuralı noktanın yüzüne göre, seçilen parça hafif ışır.
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): emniyet pimi yuvasında, kova dişleri tam, sızıntı yok.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, tuvalDoku, yb, yonArkasi } from './yardimci'

const rad = THREE.MathUtils.degToRad
// Palet: orta z'si, genişliği, yuvarlak uç merkezleri (±PA), yarıçapı; bomun z'si
const PZ = 0.5, PW = 0.26, PA = 0.71, PR = 0.17, BZ = 0.02
// Bom: ayak, dirsek, uç (arm mafsalı); arm: üst uç (arm silindiri), alt uç (kova mafsalı)
const B0 = [0.5, 0.62], B1 = [1.18, 1.32], B2 = [1.714, 1.22], A0 = [1.65, 1.6], A1 = [1.86, 0.36]
// Arm yönü ve arm'ın dış (+x) normali; kova silindiri uçları
const AL = Math.hypot(A1[0] - A0[0], A1[1] - A0[1]), AD = [(A1[0] - A0[0]) / AL, (A1[1] - A0[1]) / AL], AN = [-AD[1], AD[0]]
const armN = (t, k) => [A0[0] + t * AD[0] + k * AN[0], A0[1] + t * AD[1] + k * AN[1]]
const P1 = armN(0.19, 0.085), P2 = armN(1.1, 0.085)
// Bom silindirleri: üst yapı önü -> bom alt yüzü
const C0 = [0.64, 0.5], C1 = [0.924, 0.956], CZ = 0.11
// Kabin sınırları
const KX0 = 0.08, KX1 = 0.6, KZ0 = -0.6, KZ1 = -0.18

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  patlama_valfi: [0.725, 0.64, BZ - CZ - 0.045], hortum: [0.786, 1.025, BZ - 0.045], hizli_baglanti: [1.94, 0.335, BZ - 0.09],
  kova_disleri: [1.665, 0.022, BZ - 0.06], yuk_diyagrami: [0.2, 0.82, KZ1 - 0.012], emniyet_kemeri: [0.27, 0.75, -0.42],
  palet: [0.1, 0.32, -PZ - PW / 2 - 0.001], alt_sasi: [0.11, 0.19, -0.591], ust_yapi: [-0.3, 0.42, -0.601], karsi_agirlik: [-0.88, 0.741, -0.3],
  kaput: [-0.55, 0.661, 0.1], kabin: [0.4, 0.85, KZ0 - 0.002], rops: [KX1 + 0.041, 0.79, -0.4], yangin_sondurucu: [0.135, 0.665, -0.573],
  bom: [0.84, 0.97, BZ - 0.056], bom_silindiri: [0.768, 0.705, BZ - CZ - 0.031], arm: [1.755, 0.98, BZ - 0.0435], kova: [1.95, 0.15, BZ - 0.153],
  basamak_tutamak: [0.67, 0.407, -0.47], ayna: [0.69, 1.0, -0.716], far: [KX1 - 0.01, 1.041, -0.51], ikaz_lambasi: [0.17, 1.068, -0.24],
  geri_vites_ikazi: [-1.004, 0.5, 0.32], pk_etiketi: [0.5, 0.53, KZ0 - 0.003]
}
// Noktanın baktığı yön (yüzey normali): kamera bu yüzün gerisindeyse nokta arkada. Ekskavatör geniş: noktanın yüzüne göre (taslaktaki kural).
// Yönü olmayan nokta (üst yüz ya da ince parça) her açıdan görünür.
const YON = {
  patlama_valfi: [0, 0.2, -1], hizli_baglanti: [0.3, 0, -1], kova_disleri: [-1, 0.6, 0], yuk_diyagrami: [0, 0.2, -1], emniyet_kemeri: [0, 0.3, -1],
  palet: [0, 0, -1], alt_sasi: [0, 0, -1], ust_yapi: [0, 0, -1], kabin: [0, 0, -1], rops: [1, 0, 0], yangin_sondurucu: [0, 0, -1],
  bom: [0, 0, -1], bom_silindiri: [0, 0, -1], arm: [0, 0, -1], kova: [0, 0, -1], basamak_tutamak: [1, 1, -1], geri_vites_ikazi: [-1, 0, 0], pk_etiketi: [0, 0, -1]
}
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const S = 'style="fill:#ffc107"', KO = 'style="fill:#2b2f34"', CM = 'style="fill:#cfe3ef"'
const silCiz = `<rect class="cz koyu" x="10" y="42" width="50" height="18" rx="3"/><rect class="cz" x="60" y="46" width="30" height="10" style="fill:#dfe3e8"/>
    <circle class="cz dolu" cx="10" cy="51" r="7"/><circle class="cz dolu" cx="90" cy="51" r="6"/><path class="cz ince" d="M56 42v18"/>`
const CIZIM = {
  palet: `<rect class="cz" x="6" y="34" width="88" height="34" rx="17" ${KO}/><rect class="cz dolu" x="14" y="41" width="72" height="20" rx="10"/>
    <circle class="cz koyu" cx="23" cy="51" r="8"/><circle class="cz koyu" cx="77" cy="51" r="8"/><circle class="cz dolu" cx="40" cy="57" r="3.5"/><circle class="cz dolu" cx="50" cy="57" r="3.5"/><circle class="cz dolu" cx="60" cy="57" r="3.5"/>
    <path class="cz" d="M24 34v-4M34 34v-4M44 34v-4M66 34v-4M76 34v-4"/><path class="cz" d="M4 74H96"/><path class="kus" d="M52 26L56 36L50 40L56 46"/>`,
  alt_sasi: `<rect class="cz" x="6" y="52" width="22" height="28" rx="8" ${KO}/><rect class="cz" x="72" y="52" width="22" height="28" rx="8" ${KO}/>
    <rect class="cz dolu" x="28" y="56" width="44" height="16" rx="2"/><rect class="cz koyu" x="32" y="46" width="36" height="10" rx="2"/><path class="cz" d="M4 84H96"/>
    <path class="kus" d="M44 58L48 64L44 68L50 72"/><circle class="kus" cx="38" cy="51" r="2.4"/>`,
  ust_yapi: `<rect class="cz" x="8" y="52" width="84" height="12" rx="2" ${S}/><rect class="cz" x="12" y="36" width="40" height="16" rx="3" ${S}/>
    <rect class="cz" x="58" y="22" width="28" height="30" rx="2" ${CM}/><rect class="cz koyu" x="30" y="64" width="40" height="8" rx="2"/>
    <path class="kus" d="M20 54L24 60L20 64M72 54L76 62"/>`,
  karsi_agirlik: `<path class="cz" d="M24 22H70Q84 22 84 36V68Q84 82 70 82H24Z" ${S}/><path class="cz" d="M24 30V74" style="stroke-width:3"/>
    <rect class="cz" x="76" y="40" width="4" height="12" ${KO}/><path class="kus" d="M52 24L56 36L50 44L56 54"/><circle class="kus" cx="40" cy="70" r="4"/>`,
  kabin: `<path class="cz" d="M18 88V20H70L84 40V88Z" ${S}/><path class="cz" d="M24 26H66L78 42V62H24Z" ${CM}/><path class="cz ince" d="M50 26V62"/>
    <rect class="cz koyu" x="54" y="70" width="12" height="4"/><path class="cz" d="M4 88H96"/><path class="kus" d="M32 32L40 42L36 46L46 52L44 58"/>`,
  rops: `<path class="cz" d="M20 88V18H76V88" style="stroke-width:5"/><path class="cz" d="M20 18H76" style="stroke-width:5"/><path class="cz ince" d="M26 12H72M30 12V18M50 12V18M68 12V18"/>
    <path class="cz" d="M84 26V80M84 30H76M84 76H76"/><path class="cz ince" d="M84 36H90M84 46H90M84 56H90M84 66H90"/>
    <rect class="cz" x="26" y="24" width="44" height="40" ${CM}/><path class="kus" d="M84 40Q92 50 84 60" style="stroke-width:3.2"/><path class="kus" d="M20 50l-6 4"/>`,
  bom: `<path class="cz" d="M6 84L48 30L62 38L24 92Z" ${S}/><path class="cz" d="M48 30L92 40L88 52L62 38Z" ${S}/><circle class="cz koyu" cx="55" cy="35" r="7"/>
    <circle class="cz dolu" cx="12" cy="86" r="4"/><circle class="cz dolu" cx="89" cy="46" r="4"/><path class="kus" d="M40 44L46 52L42 56L48 62"/>`,
  bom_silindiri: `${silCiz}${damla(58, 72)}${damla(64, 84)}`,
  arm: `<path class="cz" d="M36 6H56L66 94H50Z" ${S}/><circle class="cz dolu" cx="46" cy="12" r="4"/><circle class="cz dolu" cx="51" cy="30" r="5"/><circle class="cz dolu" cx="58" cy="88" r="4"/>
    <rect class="cz koyu" x="68" y="16" width="8" height="40" rx="2"/><rect class="cz" x="70" y="56" width="4" height="22" style="fill:#dfe3e8"/><path class="kus" d="M50 50L56 56L52 60L58 66"/>`,
  kova: `<path class="cz" d="M26 22H74Q90 22 90 44V62Q90 82 72 82H12L26 22Z" ${S}/><path class="cz ince" d="M30 28H70Q84 28 84 46V60Q84 76 70 76H24"/>
    <path class="cz koyu" d="M12 82L4 86L12 76Z"/><path class="kus" d="M74 30L80 40L74 46L82 54"/><path class="kus" d="M40 82l2 6M50 82l-2 6"/>`,
  kova_disleri: `<rect class="cz" x="6" y="22" width="88" height="22" rx="3" ${S}/><path class="cz koyu" d="M12 44h12l-6 30Z"/><path class="cz koyu" d="M30 44h12l-6 30Z"/>
    <path class="cz koyu" d="M48 44h12l-6 14Z"/><path class="kus" d="M48 58L54 58L60 44" stroke-dasharray="3 2"/><path class="kus" d="M50 60l6 14l6-14" stroke-dasharray="3 2"/>
    <path class="cz koyu" d="M66 44h12l-6 18Z"/><path class="cz koyu" d="M82 44h10l-5 16Z"/><path class="kus" d="M68 64l8 0M82 62l8 0"/>`,
  hizli_baglanti: `<rect class="cz dolu" x="40" y="4" width="20" height="30" rx="3"/><rect class="cz" x="16" y="34" width="68" height="22" rx="4" ${KO}/>
    <circle class="cz dolu" cx="30" cy="45" r="5"/><path class="cz" d="M16 56H84V80Q84 92 72 92H28L16 56Z" ${S}/>
    <path class="kus" d="M62 45L72 44Q80 42 86 34" style="stroke-width:3.4"/><circle class="kus" cx="90" cy="30" r="4"/>`,
  hortum: `<path class="cz" d="M6 70Q30 40 50 50T94 30" style="stroke-width:9;stroke:#2b2f34"/><path class="kus" d="M40 46l6 8M45 44l6 8M50 45l6 8" style="stroke-width:1.8"/>
    <rect class="cz koyu" x="84" y="22" width="12" height="14" rx="2"/>${damla(70, 54)}${damla(76, 66)}`,
  patlama_valfi: `${silCiz}<rect class="cz" x="22" y="20" width="26" height="22" rx="3" style="fill:#b8bec5"/><path class="cz" d="M35 20V6" style="stroke-width:5;stroke:#2b2f34"/>
    <path class="kus" d="M54 14l10 10M64 14l-10 10"/>${damla(30, 74)}`,
  kaput: `<rect class="cz" x="8" y="40" width="84" height="34" rx="4" ${S}/><path class="cz ince" d="M18 46v14M24 46v14M30 46v14M36 46v14M42 46v14"/>
    <rect class="cz koyu" x="66" y="16" width="8" height="24"/><path class="cz koyu" d="M66 16l10-6v6Z"/><path class="kus" d="M8 40L4 30M8 40H18"/><circle class="kus" cx="86" cy="58" r="3.5"/>`,
  basamak_tutamak: `<path class="cz" d="M60 10V74" style="stroke-width:5;stroke:#ffc107"/><path class="cz" d="M60 14H76M60 70H76" style="stroke-width:3"/><rect class="cz" x="70" y="6" width="8" height="74" ${S}/>
    <rect class="cz koyu" x="10" y="80" width="40" height="6"/><path class="cz" d="M14 80L24 70M46 80L36 70"/><path class="kus" d="M60 30Q50 40 60 50" style="stroke-width:3.4"/><path class="kus" d="M20 86l6 6M34 86l-4 6"/>`,
  ayna: `<path class="cz" d="M10 90L46 50" style="stroke-width:4"/><rect class="cz" x="44" y="14" width="34" height="50" rx="6" ${KO}/><rect class="cz" x="49" y="19" width="24" height="40" rx="4" ${CM}/>
    <path class="kus" d="M52 24L60 36L56 42L68 52M60 36L70 30"/>`,
  far: `<rect class="cz koyu" x="20" y="26" width="46" height="46" rx="6"/><circle class="cz" cx="43" cy="49" r="16" style="fill:#fff3c4"/><path class="cz" d="M43 72V88M30 88H56"/>
    <path class="kus" d="M34 40L44 50L40 54L52 60"/><path class="kus" d="M74 40l12 12M86 40l-12 12"/>`,
  ikaz_lambasi: `<rect class="cz koyu" x="30" y="70" width="40" height="12" rx="2"/><path class="cz" d="M34 70V44Q34 28 50 28Q66 28 66 44V70Z" style="fill:#ffb74d"/><path class="cz ince" d="M34 52H66"/>
    <path class="kus" d="M76 14l12 12M88 14l-12 12"/><path class="kus" d="M22 40L12 36M20 54H10" stroke-dasharray="2.5 2"/>`,
  geri_vites_ikazi: `<rect class="cz koyu" x="14" y="30" width="34" height="40" rx="4"/><path class="cz ince" d="M20 38H42M20 46H42M20 54H42M20 62H42"/>
    <path class="cz kesik" d="M58 36Q66 50 58 64M68 28Q80 50 68 72"/><path class="kus" d="M60 26L90 74M90 26L60 74"/>`,
  emniyet_kemeri: `<path class="cz" d="M10 20L50 60" style="stroke-width:10;stroke:#ff9800"/><path class="cz" d="M50 60H90" style="stroke-width:10;stroke:#ff9800"/>
    <rect class="cz dolu" x="40" y="50" width="22" height="20" rx="3"/><rect class="cz koyu" x="46" y="56" width="10" height="8"/>
    <path class="kus" d="M22 26l-6 6M28 32l-6 6M72 54l2-6M80 54l2-6M72 66l2 6M80 66l2 6"/><path class="kus" d="M64 74l8 10"/>`,
  yangin_sondurucu: `<rect class="cz dolu" x="34" y="28" width="30" height="62" rx="8"/><rect class="cz koyu" x="42" y="16" width="14" height="12"/><path class="cz" d="M56 20Q78 22 78 46"/>
    <circle class="cz" cx="49" cy="52" r="9" style="fill:#fff"/><path class="kus" d="M49 52L43 58"/><path class="kus" d="M42 46A9 9 0 0 1 49 43" style="stroke-width:2"/>`,
  yuk_diyagrami: `<rect class="cz" x="22" y="10" width="56" height="80" rx="3" style="fill:#fff"/><path class="cz ince" d="M28 26H72M28 38H72M28 50H72M28 62H72M28 74H72M46 26V82"/>
    <text class="olcu" x="50" y="21" style="font-size:7px">YÜK DİYAGRAMI</text><path class="kus" d="M26 80L50 30M40 84L68 28M56 86L74 50" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: `<circle class="cz" cx="50" cy="50" r="34" style="fill:#fff"/><circle cx="50" cy="50" r="28" fill="none" stroke="#1e8e5a" stroke-width="5"/>
    <text x="50" y="49" text-anchor="middle" font-size="13" font-weight="800" fill="#1e8e5a" font-family="Segoe UI, Arial">P.K.</text><text x="50" y="63" text-anchor="middle" font-size="10" font-weight="700" fill="#1e8e5a" font-family="Segoe UI, Arial">2027</text>
    <path class="kus" d="M24 76 L76 24"/>`
}

// ---- Malzemeler (sarı gövde, koyu alt takım, koyu kabin camı, asfalt + toprak) ----
const malzemeler = mat => ({
  sari: mat('#f2b705', 0.2, 0.45), celik: mat('#4b5157', 0.45, 0.5), palet: mat('#2a2c2f', 0.35, 0.7), makara: mat('#3d4248', 0.5, 0.5), agirlik: mat('#3d4248', 0.4, 0.55),
  krom: mat('#dfe3e8', 1, 0.15), jant: mat('#b8bec5', 0.75, 0.3), gri: mat('#8a9097', 0.3, 0.5), siyah: mat('#1c1e21', 0.1, 0.6), turuncu: mat('#ff9800', 0.1, 0.3),
  kirmizi: mat('#c62828', 0.1, 0.35), lens: mat('#fff3c4', 0, 0.15), hortum: mat('#151618', 0, 0.75),
  asfalt: mat('#5c5f63', 0, 0.95), toprak: mat('#8a6b4a', 0, 1), cizgi: mat('#e8c547', 0, 0.8), cam: mat('#2f4552', 0.3, 0.1, { transparent: true, opacity: 0.55 })
})

const kt = (w, h, d) => new THREE.BoxGeometry(w, h, d)
const silZ = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateX(Math.PI / 2)
// xy düzleminde a'dan b'ye kutu kiriş (h: düzlemdeki yükseklik, w: z kalınlığı)
function kiris(a, b, h, w, m, z = BZ) { const dx = b[0] - a[0], dy = b[1] - a[1]; return mesh(yb(Math.hypot(dx, dy), h, w, Math.min(h, w) * 0.15), m, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z], [0, 0, Math.atan2(dy, dx)]) }
const stad = (r, s = new THREE.Shape()) => { s.moveTo(-PA, PR - r); s.lineTo(PA, PR - r); s.absarc(PA, PR, r, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-PA, PR + r); s.absarc(-PA, PR, r, Math.PI / 2, Math.PI * 1.5, false); return s }
const sekil = (nk, s = new THREE.Shape()) => { nk.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s }
const uzat = (sh, d, seg = 8) => new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: seg }).translate(0, 0, -d / 2)
const doku = (d, ek = {}) => new THREE.MeshStandardMaterial({ map: d, roughness: 0.5, ...ek })
// Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (vurgu.isik). sahne.js yalnız ışığı (emissive) olan malzemeyi ışıttığı için
// anahtarlı parçaların ışıksız malzemelerine gözle görülmeyen bir ışık (#000001) verilir.
const isikli = ekle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && m.material.emissive && !m.material.emissive.getHex()) m.material.emissive.setHex(1) })
  ekle(ad, ...nesneler)
}

function modelKur(model, ekleAsil, M) {
  const ekle = isikli(ekleAsil)
  // Hidrolik silindir: gövde (oran kadar) + krom mil + iki uçta pim
  function silindir(a, b, r, z, oran = 0.6) {
    const m = [a[0] + (b[0] - a[0]) * oran, a[1] + (b[1] - a[1]) * oran]
    return [cubuk([...a, z], [...m, z], r, M.celik), cubuk([...m, z], [...b, z], r * 0.6, M.krom), mesh(silZ(r * 0.8, r * 0.8, r * 2.6, 12), M.celik, [...a, z]), mesh(silZ(r * 0.7, r * 0.7, r * 2.4, 12), M.celik, [...b, z])]
  }

  // ---- Zemin: asfalt + kovanın önünde toprak (modelin parçası: kadraj hesabına girer) ----
  ekle(null, mesh(yb(3.5, 0.04, 1.9, 0.012), M.asfalt, [0.55, -0.02, 0]))
  for (const z of [-0.9, 0.9]) ekle(null, mesh(kt(3.3, 0.002, 0.025), M.cizgi, [0.55, 0.001, z]))
  ekle(null, mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.012, 20).scale(1, 1, 1.25), M.toprak, [1.86, 0.004, 0.05]))

  // ---- Paletler: halka palet zinciri (üstte tırnaklar), içinde ön avara, arka tahrik dişlisi + yürüyüş motoru, alt ve üst makaralar ----
  const zs = stad(PR); zs.holes.push(stad(PR - 0.04, new THREE.Path()))
  const zincir = uzat(zs, PW, 10)
  for (const sz of [-1, 1]) {
    const z = sz * PZ, p = [mesh(zincir, M.palet, [0, 0, z])]
    for (let x = -0.68; x <= 0.69; x += 0.068) p.push(mesh(kt(0.016, 0.014, PW), M.palet, [x, 2 * PR + 0.006, z]))
    p.push(mesh(silZ(0.12, 0.12, PW - 0.06, 12), M.makara, [-PA, PR, z]), mesh(silZ(0.075, 0.075, 0.07, 14), M.celik, [-PA, PR, z - sz * (PW / 2 + 0.02)]),
      mesh(silZ(0.12, 0.12, PW - 0.06, 18), M.makara, [PA, PR, z]), mesh(silZ(0.04, 0.04, PW - 0.04, 12), M.jant, [PA, PR, z]))
    for (const x of [-0.45, -0.22, 0, 0.22, 0.45]) p.push(mesh(silZ(0.05, 0.05, PW - 0.07, 12), M.makara, [x, 0.087, z]))
    for (const x of [-0.25, 0.25]) p.push(mesh(silZ(0.034, 0.034, PW - 0.1, 12), M.makara, [x, 0.27, z]))
    ekle('palet', ...p)
  }

  // ---- Alt şasi: palet şasileri (paletin içinde), orta gövde, döner tabla rulmanı ----
  ekle('alt_sasi', mesh(yb(1.18, 0.11, PW - 0.08, 0.01), M.celik, [0, 0.19, -PZ]), mesh(yb(1.18, 0.11, PW - 0.08, 0.01), M.celik, [0, 0.19, PZ]),
    mesh(yb(0.8, 0.16, 0.76, 0.015), M.celik, [0, 0.25, 0]), mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 28), M.agirlik, [0, 0.355, 0]))

  // ---- Üst yapı: sarı güverte, bom ayağı plakaları, sağ önde yakıt deposu (kapaklı), sağ üstte korkuluk ----
  ekle('ust_yapi', mesh(yb(1.44, 0.08, 1.2, 0.015), M.sari, [-0.1, 0.42, 0]),
    mesh(yb(0.26, 0.22, 0.02, 0.006), M.sari, [0.5, 0.56, BZ - 0.075]), mesh(yb(0.26, 0.22, 0.02, 0.006), M.sari, [0.5, 0.56, BZ + 0.075]),
    mesh(yb(0.07, 0.07, 0.06, 0.008), M.sari, [0.64, 0.49, BZ - CZ]), mesh(yb(0.07, 0.07, 0.06, 0.008), M.sari, [0.64, 0.49, BZ + CZ]),
    mesh(yb(0.56, 0.26, 0.4, 0.02), M.sari, [0.29, 0.59, 0.39]), mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 16), M.siyah, [0.12, 0.73, 0.46]),
    mesh(kt(0.5, 0.004, 0.002), M.siyah, [0.29, 0.56, 0.5905]))

  // ---- Karşı ağırlık: arkada yuvarlatılmış sarı blok, koyu şerit ----
  ekle('karsi_agirlik', mesh(yb(0.2, 0.34, 1.2, 0.06), M.sari, [-0.88, 0.57, 0]), mesh(kt(0.012, 0.04, 1.0), M.siyah, [-0.981, 0.66, 0]))

  // ---- Motor kaputu: arkada kapak, üstte havalandırma yarıkları, egzoz borusu ----
  const kp = [mesh(yb(0.7, 0.2, 1.18, 0.03), M.sari, [-0.43, 0.56, 0]), cubuk([-0.25, 0.66, 0.3], [-0.25, 0.8, 0.3], 0.02, M.siyah), cubuk([-0.25, 0.8, 0.3], [-0.29, 0.83, 0.3], 0.02, M.siyah)]
  for (let x = -0.68; x < -0.38; x += 0.04) kp.push(mesh(kt(0.014, 0.003, 0.32), M.siyah, [x, 0.661, -0.2]))
  ekle('kaput', ...kp)

  // ---- Kabin: sarı alt panel ve arka duvar, tavan, koyu cam (ön / sol / sağ), kapı çizgisi ----
  const KXm = (KX0 + KX1) / 2, KZm = (KZ0 + KZ1) / 2
  ekle('kabin', mesh(yb(0.52, 0.14, 0.42, 0.012), M.sari, [KXm, 0.53, KZm]), mesh(yb(0.03, 0.4, 0.42, 0.01), M.sari, [KX0 + 0.015, 0.8, KZm]),
    mesh(yb(0.54, 0.03, 0.44, 0.01), M.sari, [KXm, 0.99, KZm]),
    mesh(new THREE.PlaneGeometry(0.38, 0.36), M.cam, [KX1 + 0.001, 0.79, KZm], [0, Math.PI / 2, 0]),
    mesh(new THREE.PlaneGeometry(0.46, 0.36), M.cam, [KXm + 0.01, 0.79, KZ0 - 0.001], [0, Math.PI, 0]),
    mesh(new THREE.PlaneGeometry(0.46, 0.36), M.cam, [KXm + 0.01, 0.79, KZ1 + 0.001]),
    mesh(kt(0.008, 0.4, 0.004), M.siyah, [0.3, 0.78, KZ0 - 0.002]), mesh(kt(0.04, 0.008, 0.012), M.siyah, [0.27, 0.66, KZ0 - 0.008]))

  // ---- ROPS / FOPS: köşe dikmeleri, tavan çerçevesi, tavanda koruma çubukları, camın önünde ön ızgara ----
  const rp = []
  for (const x of [KX0 + 0.015, KX1 - 0.012]) for (const z of [KZ0 + 0.012, KZ1 - 0.012]) rp.push(cubuk([x, 0.46, z], [x, 1.005, z], 0.014, M.siyah, true))
  for (const z of [-0.54, -0.47, -0.4, -0.33, -0.26]) rp.push(cubuk([KX0 + 0.04, 1.03, z], [KX1 - 0.03, 1.03, z], 0.008, M.celik))
  for (const x of [KX0 + 0.05, KX1 - 0.04]) rp.push(cubuk([x, 1.02, KZ0 + 0.03], [x, 1.02, KZ1 - 0.03], 0.01, M.celik, true))
  for (const z of [-0.55, -0.48, -0.41, -0.34, -0.27, -0.2]) rp.push(cubuk([KX1 + 0.035, 0.61, z + 0.01], [KX1 + 0.035, 0.97, z + 0.01], 0.006, M.celik))
  for (const y of [0.61, 0.97]) rp.push(cubuk([KX1 + 0.035, y, KZ0 + 0.04], [KX1 + 0.035, y, KZ1 - 0.02], 0.009, M.celik, true), cubuk([KX1, y, KZ0 + 0.04], [KX1 + 0.035, y, KZ0 + 0.04], 0.007, M.celik), cubuk([KX1, y, KZ1 - 0.02], [KX1 + 0.035, y, KZ1 - 0.02], 0.007, M.celik))
  ekle('rops', ...rp)

  // ---- Kabin içi: koltuk (parça değil), emniyet kemeri, söndürücü, yük diyagramı ----
  ekle(null, mesh(yb(0.15, 0.05, 0.16, 0.012), M.siyah, [0.3, 0.63, -0.41]), mesh(yb(0.04, 0.2, 0.15, 0.012), M.siyah, [0.2, 0.74, -0.41], [0, 0, -0.12]),
    mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.12, 10), M.celik, [0.3, 0.55, -0.41]))
  ekle('emniyet_kemeri', cubuk([0.225, 0.835, -0.475], [0.3, 0.668, -0.37], 0.006, M.turuncu, true), cubuk([0.26, 0.662, -0.49], [0.31, 0.664, -0.41], 0.006, M.turuncu, true),
    cubuk([0.26, 0.662, -0.33], [0.31, 0.664, -0.41], 0.006, M.turuncu, true), mesh(kt(0.03, 0.012, 0.025), M.gri, [0.31, 0.668, -0.41]))
  ekle('yangin_sondurucu', mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.09, 14), M.kirmizi, [0.135, 0.665, -0.55]), mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.02, 10), M.siyah, [0.135, 0.72, -0.55]),
    cubuk([0.135, 0.725, -0.55], [0.16, 0.725, -0.55], 0.004, M.siyah), mesh(kt(0.008, 0.06, 0.03), M.siyah, [KX0 + 0.034, 0.665, -0.55]))
  const diyagramDoku = tuvalDoku(180, 220, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '800 20px Segoe UI, Arial'; c.fillText('YÜK DİYAGRAMI', w / 2, 32)
    c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(12, 50 + i * 28); c.lineTo(w - 12, 50 + i * 28); c.stroke() }
    c.beginPath(); c.moveTo(70, 50); c.lineTo(70, 190); c.stroke()
    c.font = '600 17px Segoe UI, Arial'
    ;[['3 m', '6,2 t'], ['4,5 m', '4,1 t'], ['6 m', '3,0 t'], ['7,5 m', '2,3 t'], ['9 m', '1,7 t']].forEach(([a, b], i) => { c.fillText(a, 41, 70 + i * 28); c.fillText(b, 124, 70 + i * 28) })
  })
  ekle('yuk_diyagrami', mesh(kt(0.09, 0.11, 0.003), M.gri, [0.2, 0.82, KZ1 - 0.008]), mesh(new THREE.PlaneGeometry(0.084, 0.104), doku(diyagramDoku), [0.2, 0.82, KZ1 - 0.0102], [0, Math.PI, 0]))

  // ---- Bom: muz biçimli iki parçalı kutu kiriş, dirsek, ayak ve uç pimleri, arm silindiri ayağı ----
  const d1 = [(B1[0] - B0[0]) / 0.976, (B1[1] - B0[1]) / 0.976], u1 = [-d1[1], d1[0]]
  ekle('bom', kiris([B0[0] - 0.04 * d1[0], B0[1] - 0.04 * d1[1]], B1, 0.13, 0.11, M.sari), kiris(B1, B2, 0.11, 0.1, M.sari), mesh(silZ(0.064, 0.064, 0.11, 18), M.sari, [...B1, BZ]),
    mesh(silZ(0.022, 0.022, 0.2, 12), M.krom, [...B0, BZ]), mesh(silZ(0.02, 0.02, 0.16, 12), M.krom, [...B2, BZ]),
    kiris([0.95, 1.17], [0.97, 1.37], 0.05, 0.05, M.sari), mesh(silZ(0.018, 0.018, 0.09, 12), M.krom, [0.97, 1.36, BZ]), mesh(silZ(0.014, 0.014, 0.28, 10), M.krom, [...C1, BZ]))

  // ---- Bom silindirleri: iki yanda, üst yapıdan bom altına ----
  ekle('bom_silindiri', ...silindir(C0, C1, 0.03, BZ - CZ), ...silindir(C0, C1, 0.03, BZ + CZ))

  // ---- Hortum patlama valfi: sol bom silindirinin dip ucunda valf bloğu + kısa hortum ----
  const VP = [C0[0] + (C1[0] - C0[0]) * 0.3, C0[1] + (C1[1] - C0[1]) * 0.3], CAng = Math.atan2(C1[1] - C0[1], C1[0] - C0[0])
  ekle('patlama_valfi', mesh(yb(0.055, 0.045, 0.035, 0.006), M.jant, [...VP, BZ - CZ - 0.035], [0, 0, CAng]), cubuk([VP[0], VP[1] + 0.02, BZ - CZ - 0.04], [VP[0] - 0.05, VP[1] + 0.12, BZ - 0.045], 0.007, M.hortum))

  // ---- Arm (stick) + arm silindiri (bom üstünde) ----
  ekle('arm', kiris(A0, A1, 0.1, 0.085, M.sari), mesh(silZ(0.05, 0.05, 0.085, 16), M.sari, [...A0, BZ]), ...silindir([0.97, 1.36], A0, 0.03, BZ, 0.58))

  // ---- Hidrolik hortumlar: bom üstünde iki hat, dirsekten arm'a ----
  const H0 = [B0[0] + 0.12 * d1[0] + 0.075 * u1[0], B0[1] + 0.12 * d1[1] + 0.075 * u1[1]], H1 = [1.16, 1.395], H2 = [1.628, 1.302], H3 = [P1[0] - 0.02, P1[1] + 0.01]
  const hp = []
  for (const dz of [-0.045, 0.045]) [[0.56, 0.47], H0, H1, H2, H3].reduce((a, b) => (hp.push(cubuk([...a, BZ + dz], [...b, BZ + dz], 0.009, M.hortum)), b))
  ekle('hortum', ...hp)

  // ---- Hızlı bağlantı: arm ucu ile kova arasında kilit gövdesi, mafsal pimi, yanda emniyet pimi ve halkası ----
  ekle('hizli_baglanti', mesh(yb(0.17, 0.06, 0.14, 0.01), M.agirlik, [1.9, 0.335, BZ]), mesh(silZ(0.02, 0.02, 0.16, 12), M.krom, [...A1, BZ]),
    mesh(silZ(0.008, 0.008, 0.18, 10), M.turuncu, [1.94, 0.335, BZ]), mesh(new THREE.TorusGeometry(0.014, 0.003, 6, 16), M.turuncu, [1.94, 0.322, BZ - 0.092]))

  // ---- Kova: kabuk + iki yan plaka, kova silindiri ve bağlantı kolları ----
  const KD = [[1.79, 0.31], [1.99, 0.31], [2.05, 0.26], [2.075, 0.16], [2.06, 0.07], [2.01, 0.015], [1.94, 0.005], [1.7, 0.005]]
  const KI = [[1.7, 0.023], [1.94, 0.023], [1.995, 0.033], [2.04, 0.08], [2.055, 0.16], [2.033, 0.245], [1.985, 0.29], [1.79, 0.29]]
  ekle('kova', mesh(uzat(sekil([...KD, ...KI]), 0.28), M.sari, [0, 0, BZ]), mesh(uzat(sekil(KD), 0.012), M.sari, [0, 0, BZ - 0.146]), mesh(uzat(sekil(KD), 0.012), M.sari, [0, 0, BZ + 0.146]),
    ...silindir(P1, P2, 0.026, BZ, 0.55), cubuk([...P2, BZ - 0.03], [1.845, 0.446, BZ - 0.03], 0.012, M.celik, true), cubuk([...P2, BZ + 0.03], [1.845, 0.446, BZ + 0.03], 0.012, M.celik, true),
    cubuk([...P2, BZ], [1.99, 0.36, BZ], 0.014, M.celik, true), kiris([P1[0] - 0.06, P1[1] + 0.01], P1, 0.04, 0.05, M.sari))

  // ---- Kova dişleri: ağızda 5 diş (adaptör + uç), içe (makineye) bakar ----
  const dis = []
  for (let i = 0; i < 5; i++) { const z = BZ - 0.12 + i * 0.06; dis.push(mesh(kt(0.04, 0.02, 0.028), M.celik, [1.69, 0.016, z]), mesh(new THREE.ConeGeometry(0.014, 0.05, 6).rotateZ(Math.PI / 2), M.celik, [1.65, 0.016, z])) }
  ekle('kova_disleri', ...dis)

  // ---- Basamak + tutamaklar: kabin önünde basamak, kabin solunda dikey tutamak, depo üstünde korkuluk ----
  ekle('basamak_tutamak', mesh(kt(0.1, 0.012, 0.16), M.siyah, [0.67, 0.4, -0.47]), cubuk([0.62, 0.44, -0.4], [0.67, 0.405, -0.4], 0.008, M.siyah), cubuk([0.62, 0.44, -0.54], [0.67, 0.405, -0.54], 0.008, M.siyah),
    cubuk([0.56, 0.62, KZ0 - 0.03], [0.56, 0.93, KZ0 - 0.03], 0.008, M.sari), cubuk([0.56, 0.64, KZ0], [0.56, 0.64, KZ0 - 0.03], 0.006, M.sari), cubuk([0.56, 0.91, KZ0], [0.56, 0.91, KZ0 - 0.03], 0.006, M.sari),
    cubuk([0.05, 0.85, 0.565], [0.52, 0.85, 0.565], 0.008, M.sari), cubuk([0.06, 0.72, 0.565], [0.06, 0.85, 0.565], 0.008, M.sari), cubuk([0.5, 0.72, 0.565], [0.5, 0.85, 0.565], 0.008, M.sari))

  // ---- Aynalar: sol (kabin ön dikmesinde), sağ (depo köşesinde) ----
  ekle('ayna', cubuk([KX1 - 0.01, 0.95, KZ0], [0.68, 1.0, -0.68], 0.005, M.siyah), mesh(yb(0.012, 0.08, 0.05, 0.004), M.siyah, [0.69, 1.0, -0.69]),
    cubuk([0.55, 0.72, 0.58], [0.6, 0.88, 0.62], 0.005, M.siyah), mesh(yb(0.012, 0.08, 0.05, 0.004), M.siyah, [0.605, 0.9, 0.625]))

  // ---- Farlar: bom solunda çalışma farı, kabin tavanı önünde iki far ----
  const FB = [B0[0] + 0.34 * d1[0], B0[1] + 0.34 * d1[1]]
  ekle('far', mesh(yb(0.035, 0.035, 0.03, 0.006), M.siyah, [FB[0], FB[1], BZ - 0.075]), mesh(new THREE.CircleGeometry(0.013, 14), M.lens, [FB[0] + 0.018, FB[1], BZ - 0.075], [0, Math.PI / 2, 0]),
    ...[-0.27, -0.51].flatMap(z => [mesh(yb(0.03, 0.03, 0.045, 0.006), M.siyah, [KX1 - 0.01, 1.025, z]), mesh(new THREE.PlaneGeometry(0.036, 0.02), M.lens, [KX1 + 0.006, 1.025, z], [0, Math.PI / 2, 0])]))

  // ---- Döner ikaz lambası (kabin tavanında) + sesli geri ikaz (karşı ağırlık arkasında) ----
  ekle('ikaz_lambasi', mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.014, 18), M.siyah, [0.17, 1.012, -0.24]), mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 18), M.turuncu, [0.17, 1.034, -0.24]),
    mesh(new THREE.SphereGeometry(0.018, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.turuncu, [0.17, 1.049, -0.24]))
  ekle('geri_vites_ikazi', mesh(yb(0.025, 0.045, 0.07, 0.005), M.siyah, [-0.99, 0.5, 0.32]), mesh(kt(0.002, 0.026, 0.05), M.gri, [-1.0035, 0.5, 0.32]))

  // ---- Periyodik kontrol etiketi: kabin sol alt panelinde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.032, 28), doku(pkDoku(), { roughness: 0.6 }), [0.5, 0.53, KZ0 - 0.0015], [0, Math.PI, 0]))

  ilkAci(model, 145)
}

// ---- İlk açı (taslaktaki gibi önden-soldan, kabin tarafı) ----
// shortcut: sahne.js'te ilk kamera açısı seçeneği yok; açı sahnenin ilk onBeforeRender'ında veriliyor (kartlar görünmeden yerine kayar). Seçenek eklenirse oraya taşınmalı.
function ilkAci(model, derece) {
  const sahne = model.parent // sahne.js modeli sahneye ekleyip modelKur'u çağırır; sahnesiz kurulumda açı verilmez
  if (!sahne) return
  const merkez = new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3()) // sahne.js'in dönüş merkezi (sınır küresinin merkezi)
  sahne.onBeforeRender = (_, __, cam) => {
    delete sahne.onBeforeRender // yalnız ilk çizimde
    const k = new THREE.Spherical().setFromVector3(cam.position.clone().sub(merkez))
    k.theta = rad(derece)
    cam.position.setFromSpherical(k).add(merkez)
    cam.lookAt(merkez)
    cam.updateMatrixWorld()
  }
}

export default {
  ADLAR: MODEL_PARCALARI.ekskavator, NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.6, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
