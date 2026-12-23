// Ağaç işleme makinesi (yürüyen tablalı daire testere, Ø300) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\agac-isleme-bulgu-3b.html.
// Model: bıçak y-z düzleminde (x = BX); ağaç +z'den (operatör, ön) -z'ye itilir; yürüyen tabla solda (-x); y yukarı; ölçüler metre.
// Taslaktan farkı: işaret noktaları bütün parçalarda (ilk altısı taslaktan; toz emişinki taslakta hortumun ekseninde, hortumun üstüne alındı);
// beton zemin modelin parçası (kadraja girer, her açıda sığar; yuvarlak platform kapalı).
// Taslaktaki tür ayarları korunur: dikdörtgen beton zemin, ilk açı önden-sağdan 30°, arka kuralı noktanın yüzüne göre (varsayılan ön yüz), seçilen parça hafif ışır.
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): dişler ve ayaklar tam, siper sağlam, kapak kilitli.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, mesh, pkDoku, tuvalDoku, yb, yonArkasi } from './yardimci'

const rad = THREE.MathUtils.degToRad
const BX = -0.18, BY = 0.81, BR = 0.15, TY = 0.88 // bıçak düzlemi, mil yüksekliği, bıçak yarıçapı (Ø300), tabla üstü

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  ust_koruyucu: [BX, 0.99, 0.19], acil_stop: [0.19, 0.52, 0.448], yarma_bicagi: [BX, 0.905, -0.168], kayis_koruyucu: [0.437, 0.4, 0.06],
  salter: [0.3, 0.72, 0.47], toz_emis: [0, 1.385, -0.45],
  govde: [0, 0.25, 0.406], tabla: [0.35, 0.881, 0.1], bicak: [BX, 0.9, 0.112], paralel_gonye: [0.17, 0.84, 0.581], yuruyen_tabla: [-0.5, 0.896, -0.3],
  aci_gonye: [-0.45, 0.925, 0.641], itme_cubugu: [-0.325, 0.6, 0.433], devir_etiketi: [-0.12, 0.66, 0.402], uyari_levhasi: [0.5, 1.28, -0.552],
  topraklama: [0.25, 0.25, -0.402], pk_etiketi: [-0.12, 0.47, 0.402]
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada (taslaktaki kural).
// Tabla, yürüyen tabla ve toz emiş hortumu üst yüzde (kamera hep üstünde: hep görünür).
const YON = {
  ust_koruyucu: [0, 0.4, 1], yarma_bicagi: [0, 0.3, -1], kayis_koruyucu: [1, 0, 0], toz_emis: [0, 1, 0],
  tabla: [0, 1, 0], yuruyen_tabla: [0, 1, 0], topraklama: [0, 0, -1]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı; dolgu style ile). Hepsi taslaktan. ----
const disler = Array.from({ length: 24 }, (_, k) => k === 4 || k === 5 ? '' : `<path class="cz koyu" d="M47 17L50 9L54 17Z" transform="rotate(${k * 15} 50 50)"/>`).join('')
const CIZIM = {
  govde: `<rect class="cz dolu" x="20" y="18" width="60" height="64" rx="3"/><rect class="cz" x="18" y="12" width="64" height="8" rx="2" style="fill:#3f9a64"/><rect class="cz ince" x="26" y="50" width="48" height="26" rx="2"/>
    <path class="cz" d="M26 82V89M74 82V89"/><rect class="cz koyu" x="19" y="89" width="14" height="4"/><rect class="kus" x="67" y="89" width="14" height="4" stroke-dasharray="2 2"/><path class="kus" d="M36 28l5 6-4 4 6 6"/>`,
  tabla: `<path class="cz dolu" d="M6 60L32 36H94L68 60Z"/><path class="cz" d="M6 60V68H68V60M68 68L94 44V36"/><path class="cz koyu" d="M36 52L45 44H54L45 52Z"/><path class="cz ince" d="M43 49L50 43"/>
    <path class="kus" d="M62 40l4 5-3 3 5 6"/>`,
  bicak: `<circle class="cz dolu" cx="50" cy="50" r="33"/>${disler}<circle class="cz koyu" cx="50" cy="50" r="8"/><circle class="cz ince" cx="50" cy="50" r="20"/>
    ${[60, 75].map(a => `<path class="kus" d="M47 17L50 9L54 17" stroke-dasharray="2 1.5" transform="rotate(${a} 50 50)"/>`).join('')}<path class="kus" d="M30 72l5-4 2 4 5-5"/>`,
  ust_koruyucu: `<path class="cz" d="M6 80H94"/><path class="cz dolu" d="M24 80A26 26 0 0 1 76 80Z"/><rect class="cz" x="16" y="44" width="68" height="34" rx="4" style="fill:#e3f2f8;fill-opacity:.75"/>
    <rect class="cz koyu" x="16" y="38" width="68" height="7" rx="2"/><path class="cz" d="M50 38V12H92" style="stroke-width:3"/><path class="kus" d="M28 48l6 10-4 4 6 12"/><circle class="kus" cx="50" cy="12" r="5"/><path class="kus" d="M64 34V20M59 25l5-5 5 5"/>`,
  yarma_bicagi: `<path class="cz" d="M4 74H96"/><path class="cz dolu" d="M14 74A30 30 0 0 1 74 74Z"/><path class="cz koyu" d="M90 74A46 46 0 0 0 73.6 38.8L69.7 43.4A40 40 0 0 1 84 74Z"/>
    <path class="kus" d="M71 61L80 57"/><circle class="kus dolu" cx="71" cy="61" r="1.8"/><circle class="kus dolu" cx="80" cy="57" r="1.8"/><text class="olcu k" x="30" y="90" style="font-size:11px">açıklık &gt; 8 mm</text>`,
  paralel_gonye: `<rect class="cz dolu" x="8" y="12" width="84" height="58" rx="2"/><path class="cz" d="M30 24V58" style="stroke-width:3"/><rect class="cz koyu" x="54" y="8" width="9" height="66" rx="1"/>
    <rect class="cz" x="4" y="76" width="92" height="7" style="fill:#ffd23f"/><rect class="cz koyu" x="48" y="72" width="22" height="16" rx="2"/><path class="kus" d="M70 84L86 94"/><circle class="kus" cx="88" cy="95" r="3"/><path class="kus" d="M66 36h14M76 32l4 4-4 4"/>`,
  aci_gonye: `<path class="cz dolu" d="M64 70H24A40 40 0 0 1 64 30Z"/><path class="cz ince" d="M64 70L36 42M64 70L49 33M64 70L28 55"/><rect class="cz koyu" x="4" y="70" width="72" height="9" rx="1"/>
    <rect class="cz" x="16" y="62" width="8" height="8" style="fill:#c62828"/><circle class="kus" cx="64" cy="74" r="6"/><path class="kus" d="M80 44A24 24 0 0 1 88 62M85 64l3-3 2 4"/>`,
  yuruyen_tabla: `<rect class="cz dolu" x="20" y="6" width="34" height="86" rx="2"/><path class="cz ince" d="M29 10V88M37 10V88M45 10V88"/><rect class="cz koyu" x="56" y="16" width="10" height="68"/>
    <path class="cz" d="M24 95H50" style="stroke-width:3"/><circle class="kus" cx="61" cy="40" r="4"/><circle class="kus" cx="61" cy="60" r="4"/><path class="kus" d="M72 46l8 8M80 46l-8 8"/>`,
  itme_cubugu: `<path class="cz" d="M36 8H54V74H66V90H44L36 82Z" style="fill:#f4a35a"/><circle class="cz" cx="45" cy="20" r="4" style="fill:#fff"/><path class="kus" d="M54 70l4 5-3 3 5 4"/>
    <path class="kus" d="M56 90H66" stroke-dasharray="2 2"/>`,
  toz_emis: `<path class="cz" d="M10 14Q10 56 38 58T70 66" style="stroke:#5a6068;stroke-width:7"/><rect class="cz" x="68" y="26" width="24" height="56" rx="8" style="fill:#f1ece0"/>
    <path class="kus" d="M30 50l5 7 3-4 5 8"/>${[[22, 72], [30, 80], [40, 74], [48, 84]].map(([x, y]) => `<circle class="kus dolu" cx="${x}" cy="${y}" r="1.8"/>`).join('')}`,
  kayis_koruyucu: `<rect class="cz dolu" x="22" y="10" width="56" height="80" rx="6"/><circle class="cz ince" cx="50" cy="28" r="12"/><circle class="cz ince" cx="50" cy="72" r="8"/>
    <path class="cz kesik" d="M38 28L42 72M62 28L58 72"/><circle class="cz koyu" cx="70" cy="50" r="5"/><path class="kus" d="M63 43l14 14M77 43l-14 14"/>`,
  salter: `<rect class="cz dolu" x="16" y="14" width="56" height="62" rx="4"/><circle class="cz" cx="32" cy="38" r="9" style="fill:#2e9d4f"/><circle class="cz" cx="56" cy="38" r="10" style="fill:#c62828"/>
    <text class="olcu" x="32" y="62">I</text><text class="olcu" x="56" y="62">O</text><circle class="kus" cx="80" cy="78" r="11"/><path class="kus" d="M80 71V78L85 82"/>`,
  acil_stop: `<rect class="cz" x="18" y="20" width="64" height="12" rx="2" style="fill:#ffd23f"/><rect class="cz" x="10" y="32" width="80" height="36" rx="5" style="fill:#c62828"/>
    <text x="50" y="56" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="Segoe UI, Arial">STOP</text><path class="kus" d="M30 72l5 5-5 5 5 5M42 76l3 3"/><path class="kus" d="M66 74l12 12M78 74l-12 12"/>`,
  devir_etiketi: `<rect class="cz" x="8" y="24" width="84" height="52" rx="3" style="fill:#fff"/><text class="olcu" x="50" y="45" style="font-size:14px">Ø 300 mm</text><text class="olcu" x="50" y="63">n max 4800</text>
    <path class="kus" d="M14 72L38 28M34 74L58 26" stroke-dasharray="3 2.5"/>`,
  uyari_levhasi: `<rect class="cz" x="8" y="20" width="84" height="60" rx="3" style="fill:#fff"/><circle cx="30" cy="44" r="14" fill="#1f5fae"/><circle cx="70" cy="44" r="14" fill="#1f5fae"/>
    <path d="M22 47A8 8 0 0 1 38 47" stroke="#fff" stroke-width="2.4" fill="none"/><rect x="20" y="45" width="4" height="8" rx="1.5" fill="#fff"/><rect x="36" y="45" width="4" height="8" rx="1.5" fill="#fff"/>
    <rect x="60" y="40" width="20" height="9" rx="4" fill="#fff"/><path class="cz ince" d="M16 68H44M56 68H84"/><path class="kus" d="M14 76L46 24M54 76L86 24" stroke-dasharray="3 2.5"/>`,
  topraklama: `<rect class="cz koyu" x="18" y="8" width="20" height="14" rx="2"/><path class="cz" d="M28 22V40Q28 50 39 54" style="stroke:#d8b400;stroke-width:4"/><path class="cz" d="M52 58Q62 62 62 68V76" style="stroke:#d8b400;stroke-width:4"/>
    <path class="cz" d="M44 76H80M50 83H74M56 90H68"/><path class="kus" d="M44 49l3 4M47 61l2-4M40 60l-4 2"/>`,
  pk_etiketi: `<circle class="cz" cx="50" cy="50" r="34" style="fill:#fff"/><circle cx="50" cy="50" r="28" fill="none" stroke="#1e8e5a" stroke-width="5"/>
    <text x="50" y="49" text-anchor="middle" font-size="13" font-weight="800" fill="#1e8e5a" font-family="Segoe UI, Arial">P.K.</text><text x="50" y="63" text-anchor="middle" font-size="10" font-weight="700" fill="#1e8e5a" font-family="Segoe UI, Arial">2027</text>
    <path class="kus" d="M24 76 L76 24"/>`
}

// ---- Malzemeler (gri sac gövde + yeşil aksan, döküm tabla, alüminyum yürüyen tabla ve gönyeler, şeffaf koruyucu, beton zemin) ----
const malzemeler = mat => ({
  gri: mat('#8d949b', 0.35, 0.5), griK: mat('#646a71', 0.4, 0.5), griA: mat('#a9afb5', 0.3, 0.5),
  yesil: mat('#2f8a55', 0.2, 0.45), yesilK: mat('#246b43', 0.2, 0.5), yesilB: mat('#2e9d4f', 0.1, 0.4),
  dokum: mat('#9ba2a8', 0.75, 0.35), alu: mat('#c5cacf', 0.75, 0.3),
  celik: mat('#9aa1a8', 0.85, 0.3), parlak: mat('#c9ced3', 0.95, 0.18), koyu: mat('#3a3f44', 0.5, 0.45), siyah: mat('#1c1e21', 0.1, 0.6),
  cinko: mat('#bfc5cb', 0.9, 0.3), kutu: mat('#d4d7d9', 0.2, 0.5),
  seffaf: mat('#cfe8f2', 0, 0.08, { transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }),
  sari: mat('#f2b600', 0.1, 0.5), kirmizi: mat('#c62828', 0.1, 0.4), turuncu: mat('#e07b1f', 0.1, 0.5),
  hortum: mat('#5a6068', 0.1, 0.55), torba: mat('#ece6d4', 0, 0.9), naylon: mat('#dfe6ea', 0, 0.2, { transparent: true, opacity: 0.55, depthWrite: false }), talas: mat('#c9a46a', 0, 0.9),
  zemin: mat('#d6d4cd', 0, 0.95)
})

// Yuvarlatılmış kutu (köşe yarıçapı ince kenara göre sınırlı; taslaktaki gibi) ve köşe koordinatlarıyla kutu
const ybs = (w, h, d, r = 0.02) => yb(w, h, d, Math.min(r, Math.min(w, h, d) / 2.2))
const kt = (x1, x2, y1, y2, z1, z2, m, r = 0.01) => mesh(ybs(x2 - x1, y2 - y1, z2 - z1, r), m, [(x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2])
// x / y / z ekseni boyunca silindir, küre, levha
const xsil = (r, uz, m, [x, y, z], seg = 20) => mesh(new THREE.CylinderGeometry(r, r, uz, seg).rotateZ(Math.PI / 2), m, [x, y, z])
const zsil = (r, uz, m, [x, y, z], seg = 20) => mesh(new THREE.CylinderGeometry(r, r, uz, seg).rotateX(Math.PI / 2), m, [x, y, z])
const ysil = (r, uz, m, [x, y, z], seg = 20) => mesh(new THREE.CylinderGeometry(r, r, uz, seg), m, [x, y, z])
const top = (r, m, p) => mesh(new THREE.SphereGeometry(r, 12, 8), m, p)
const levha = (doku, w, h, p, don) => mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.55 }), p, don)
// Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (vurgu.isik). sahne.js yalnız ışığı (emissive) olan malzemeyi ışıttığı için
// anahtarlı parçaların ışıksız malzemelerine gözle görülmeyen bir ışık (#000001) verilir.
const isikli = ekle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && m.material.emissive && !m.material.emissive.getHex()) m.material.emissive.setHex(1) })
  ekle(ad, ...nesneler)
}

function modelKur(model, ekleAsil, M) {
  const ekle = isikli(ekleAsil)
  // Kol: gövdeden çıkan çubuk + siyah topuz
  const kol = (a, b, r = 0.006, tr = 0.016) => [cubuk(a, b, r, M.parlak), top(tr, M.siyah, b)]
  // Boğumlu hortum: tüp + boğum halkaları
  function hortum(noktalar, r, adet) {
    const e = new THREE.CatmullRomCurve3(noktalar.map(p => V(...p))), n = [mesh(new THREE.TubeGeometry(e, 48, r, 8), M.hortum)]
    for (let t = 0; t <= 1; t += 1 / adet) n.push(top(r * 1.25, M.hortum, e.getPoint(t).toArray()))
    return n
  }

  // ---- Gövde dolabı: gri sac dolap + üstte yeşil bant + ön servis kapağı + ayarlı zemin ayakları ----
  const gv = [kt(-0.4, 0.4, 0.06, 0.78, -0.4, 0.4, M.gri, 0.015), kt(-0.402, 0.402, 0.78, 0.845, -0.402, 0.402, M.yesil, 0.008),
    kt(-0.37, 0.37, 0.09, 0.38, 0.399, 0.405, M.griA, 0.004), kt(0.3, 0.33, 0.2, 0.28, 0.404, 0.418, M.koyu, 0.004)]
  for (const x of [-0.34, 0.34]) for (const z of [-0.34, 0.34])
    gv.push(ysil(0.012, 0.05, M.cinko, [x, 0.035, z], 8), ysil(0.038, 0.014, M.siyah, [x, 0.007, z], 16))
  ekle('govde', ...gv)

  // ---- İş tablası: düz döküm tabla + bıçak ağzı plakası + bıçak yarığı ----
  ekle('tabla', kt(-0.25, 0.6, 0.845, TY, -0.5, 0.5, M.dokum, 0.008), kt(BX - 0.045, BX + 0.045, TY - 0.004, TY + 0.0015, -0.24, 0.24, M.koyu, 0.003),
    kt(BX - 0.003, BX + 0.003, TY + 0.001, TY + 0.0022, -0.2, 0.15, M.siyah, 0.0005))

  // ---- Testere bıçağı: tabladan çıkıntı yapan disk + sert metal dişler ----
  const bc = [xsil(BR - 0.006, 0.0028, M.parlak, [BX, BY, 0], 40)]
  for (let k = 0; k < 36; k++) { const g = new THREE.Group(); g.position.set(BX, BY, 0); g.rotation.x = k * Math.PI * 2 / 36; g.add(mesh(new THREE.BoxGeometry(0.0042, 0.014, 0.01), M.koyu, [0, BR - 0.006, 0.003], [0.35, 0, 0])); bc.push(g) }
  ekle('bicak', ...bc)

  // ---- Yarma bıçağı: bıçağın arkasında (−z), bıçağı izleyen hilal sac ----
  const ys = new THREE.Shape(), A1 = 0.17, A2 = 0.87, R1 = BR + 0.008, R2 = BR + 0.04
  for (let k = 0; k <= 8; k++) { const a = A1 + (A2 - A1) * k / 8; k ? ys.lineTo(R2 * Math.cos(a), R2 * Math.sin(a)) : ys.moveTo(R2 * Math.cos(a), R2 * Math.sin(a)) }
  for (let k = 8; k >= 0; k--) { const a = A1 + (A2 - A1) * k / 8; ys.lineTo(R1 * Math.cos(a), R1 * Math.sin(a)) }
  ekle('yarma_bicagi', mesh(new THREE.ExtrudeGeometry(ys, { depth: 0.003, bevelEnabled: false }).rotateY(Math.PI / 2), M.celik, [BX - 0.0015, BY, 0]))

  // ---- Koruyucu taşıyıcı direği: arka sağda zemine bağlı kare profil ----
  ekle(null, kt(0.4, 0.6, 0, 0.014, -0.7, -0.5, M.koyu, 0.003), kt(0.46, 0.54, 0.014, 1.62, -0.64, -0.56, M.gri, 0.008), kt(0.45, 0.55, 1.6, 1.7, -0.65, -0.55, M.yesil, 0.008))

  // ---- Bıçak üst koruyucusu: bıçağın üstünde asılı şeffaf siper + üst kapak + taşıyıcı kol + ayar topuzu ----
  ekle('ust_koruyucu', mesh(ybs(0.09, 0.12, 0.38, 0.012), M.seffaf, [BX, 0.965, 0]), kt(BX - 0.05, BX + 0.05, 1.025, 1.045, -0.2, 0.2, M.yesil, 0.006),
    cubuk([BX, 1.045, 0.04], [BX, 1.62, 0.04], 0.014, M.parlak), kt(BX - 0.035, BX + 0.035, 1.6, 1.7, 0, 0.08, M.griK, 0.008),
    ...kol([BX + 0.035, 1.65, 0.04], [BX + 0.065, 1.65, 0.04], 0.006, 0.018), cubuk([0.5, 1.65, -0.6], [BX, 1.65, 0.04], 0.022, M.gri, true))

  // ---- Paralel gönye: tabla önünde cetvelli ray + kızak + alüminyum gönye + kilit kolu ----
  ekle('paralel_gonye', cubuk([-0.27, 0.83, 0.535], [0.78, 0.83, 0.535], 0.016, M.griA, true), kt(-0.27, 0.78, 0.846, 0.849, 0.521, 0.549, M.sari, 0.001),
    ...[-0.15, 0.5].map(x => kt(x - 0.02, x + 0.02, 0.81, 0.86, 0.495, 0.53, M.griK, 0.004)),
    kt(0.06, 0.2, 0.8, 0.9, 0.5, 0.58, M.yesil, 0.008), kt(0.1, 0.15, TY, 0.97, -0.32, 0.52, M.alu, 0.006), ...kol([0.13, 0.87, 0.58], [0.13, 0.93, 0.64]))

  // ---- Yürüyen tabla (sol yanda): alüminyum tabla + T kanalları + taşıyıcı kiriş + itme tutamağı ----
  ekle('yuruyen_tabla', kt(-0.63, -0.27, 0.855, 0.895, -0.9, 0.9, M.alu, 0.006),
    ...[-0.54, -0.45, -0.36].map(x => kt(x - 0.006, x + 0.006, 0.894, 0.8965, -0.88, 0.88, M.koyu, 0.001)),
    kt(-0.6, -0.3, 0.76, 0.855, -0.78, 0.78, M.griK, 0.01),
    cubuk([-0.58, 0.895, 0.875], [-0.58, 0.94, 0.875], 0.007, M.koyu), cubuk([-0.32, 0.895, 0.875], [-0.32, 0.94, 0.875], 0.007, M.koyu), cubuk([-0.59, 0.94, 0.875], [-0.31, 0.94, 0.875], 0.012, M.siyah))

  // ---- Açılı gönye: yürüyen tabla üstünde açı skalası + gönye profili + uzatma + dayama + sıkma topuzu ----
  ekle('aci_gonye', mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.008, 16, 1, false, Math.PI, Math.PI / 2), M.cinko, [-0.3, 0.899, 0.6]),
    kt(-0.62, -0.3, 0.895, 0.955, 0.6, 0.64, M.alu, 0.005), kt(-0.98, -0.6, 0.905, 0.945, 0.605, 0.635, M.alu, 0.004),
    kt(-0.84, -0.8, 0.9, 0.97, 0.635, 0.66, M.kirmizi, 0.004), ysil(0.018, 0.03, M.siyah, [-0.33, 0.915, 0.58], 12))

  // ---- İtme çubuğu: gövde önünde askıda turuncu plastik çubuk ----
  ekle('itme_cubugu', zsil(0.005, 0.03, M.cinko, [-0.325, 0.705, 0.415], 8), kt(-0.345, -0.305, 0.41, 0.72, 0.418, 0.432, M.turuncu, 0.008),
    kt(-0.345, -0.285, 0.385, 0.425, 0.418, 0.432, M.turuncu, 0.005))

  // ---- Toz emiş: üst koruyucu hortumu + gövde alt çıkışı → arkada emiş ünitesi (ayırıcı, motor, üst filtre torbası, alt talaş torbası) ----
  const CX = 0.82, CZ = -1.0
  ekle('toz_emis', mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 16), M.koyu, [BX, 1.065, -0.1]), zsil(0.05, 0.04, M.koyu, [0, 0.3, -0.42]),
    ...hortum([[BX, 1.08, -0.1], [BX, 1.24, -0.2], [0, 1.36, -0.45], [0.42, 1.25, -0.72], [0.76, 1.0, -0.76], [0.82, 0.9, -0.79]], 0.024, 26),
    ...hortum([[0, 0.3, -0.44], [0.02, 0.3, -0.56], [0.3, 0.45, -0.78], [0.66, 0.78, -0.8], [0.8, 0.85, -0.8]], 0.038, 20),
    kt(CX - 0.2, CX + 0.2, 0.05, 0.09, CZ - 0.2, CZ + 0.2, M.griK, 0.008), ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => top(0.025, M.siyah, [CX + a * 0.17, 0.025, CZ + b * 0.17])),
    ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => cubuk([CX + a * 0.17, 0.09, CZ + b * 0.17], [CX + a * 0.17, 0.8, CZ + b * 0.17], 0.01, M.griK)),
    mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.66, 20, 1, true), M.naylon, [CX, 0.45, CZ]), ysil(0.155, 0.2, M.talas, [CX, 0.2, CZ]),
    ysil(0.19, 0.16, M.yesil, [CX, 0.87, CZ], 24), zsil(0.05, 0.08, M.koyu, [CX, 0.87, CZ + 0.21]), xsil(0.07, 0.14, M.gri, [CX - 0.25, 0.87, CZ]),
    ysil(0.17, 0.6, M.torba, [CX, 1.25, CZ], 20), mesh(new THREE.SphereGeometry(0.17, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.torba, [CX, 1.55, CZ]))

  // ---- Motor kayış koruyucusu: gövde sağ yanında kilitli yan kapak + menteşeler ----
  ekle('kayis_koruyucu', kt(0.398, 0.432, 0.12, 0.62, -0.32, 0.14, M.yesil, 0.02), xsil(0.014, 0.012, M.parlak, [0.437, 0.4, 0.06], 16), kt(0.443, 0.445, 0.393, 0.407, 0.058, 0.062, M.siyah, 0.0005),
    ...[0.2, 0.54].map(y => ysil(0.008, 0.05, M.koyu, [0.434, y, -0.315], 10)))

  // ---- Açma-kapama şalteri (yeşil I / kırmızı O) + "motor frenli" etiketi ----
  const frenDoku = tuvalDoku(240, 120, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '900 34px Segoe UI, Arial'; c.fillText('MOTOR FRENLİ', w / 2, 52); c.font = '700 26px Segoe UI, Arial'; c.fillText('duruş ≤ 10 sn', w / 2, 92)
  })
  ekle('salter', kt(0.18, 0.34, 0.64, 0.8, 0.395, 0.45, M.kutu, 0.008), zsil(0.022, 0.016, M.yesilB, [0.22, 0.72, 0.458], 16), zsil(0.024, 0.022, M.kirmizi, [0.3, 0.72, 0.461], 16),
    levha(frenDoku, 0.14, 0.07, [0.08, 0.74, 0.4012]))

  // ---- Acil stop: dizle basılabilir büyük kırmızı plaka (sarı taşıyıcı + menteşe) ----
  ekle('acil_stop', kt(0.04, 0.34, 0.44, 0.6, 0.395, 0.43, M.sari, 0.006), kt(0.03, 0.35, 0.455, 0.585, 0.43, 0.448, M.kirmizi, 0.01), xsil(0.006, 0.3, M.koyu, [0.19, 0.592, 0.432], 10))

  // ---- Bıçak devir / çap etiketi ----
  const devirDoku = tuvalDoku(300, 180, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 7; c.strokeRect(4, 4, w - 8, h - 8)
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '900 46px Segoe UI, Arial'; c.fillText('Ø 300 mm', w / 2, 70)
    c.font = '800 32px Segoe UI, Arial'; c.fillText('n max 4800 d/dk', w / 2, 118); c.font = '600 22px Segoe UI, Arial'; c.fillText('delik Ø 30 · kalınlık 3,2', w / 2, 154)
  })
  ekle('devir_etiketi', levha(devirDoku, 0.2, 0.12, [-0.12, 0.66, 0.4012]))

  // ---- Uyarı levhası: "KULAKLIK / GÖZLÜK TAKINIZ" (koruyucu direğinin önünde) ----
  const uyariDoku = tuvalDoku(320, 200, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f5fae'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    for (const x of [85, 235]) { c.fillStyle = '#1f5fae'; c.beginPath(); c.arc(x, 78, 50, 0, Math.PI * 2); c.fill() }
    c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(85, 82, 28, Math.PI, 0); c.stroke() // kulaklık
    c.fillRect(50, 76, 16, 30); c.fillRect(104, 76, 16, 30)
    c.beginPath(); c.roundRect(197, 64, 76, 30, 14); c.fill(); c.fillStyle = '#1f5fae'; c.fillRect(232, 64, 6, 14) // gözlük
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '800 22px Segoe UI, Arial'; c.fillText('KULAKLIK', 85, 156); c.fillText('GÖZLÜK', 235, 156)
    c.font = '700 18px Segoe UI, Arial'; c.fillText('TAKINIZ', 85, 182); c.fillText('TAKINIZ', 235, 182)
  })
  ekle('uyari_levhasi', kt(0.39, 0.61, 1.205, 1.355, -0.5565, -0.553, M.cinko, 0.003), levha(uyariDoku, 0.2, 0.125, [0.5, 1.28, -0.5525]))

  // ---- Topraklama: gövde arkasında bağlantı ucu + sarı-yeşil iletken + zemin bağlantı plakası + işaret ----
  const syDoku = tuvalDoku(16, 16, (c, w, h) => { c.fillStyle = '#e3b800'; c.fillRect(0, 0, w, h); c.fillStyle = '#1e9e4a'; c.fillRect(0, 0, w, h / 2) })
  syDoku.wrapS = syDoku.wrapT = THREE.RepeatWrapping; syDoku.repeat.set(1, 3)
  const topDoku = tuvalDoku(100, 100, (c, w) => {
    c.fillStyle = '#ffd23f'; c.fillRect(0, 0, w, w); c.strokeStyle = '#1f2328'; c.lineWidth = 7; c.strokeRect(3, 3, w - 6, w - 6)
    c.beginPath(); c.moveTo(50, 18); c.lineTo(50, 50); c.moveTo(24, 50); c.lineTo(76, 50); c.moveTo(32, 64); c.lineTo(68, 64); c.moveTo(41, 78); c.lineTo(59, 78); c.stroke()
  })
  const tEgri = new THREE.CatmullRomCurve3([[0.25, 0.15, -0.415], [0.27, 0.07, -0.47], [0.31, 0.02, -0.55], [0.33, 0.014, -0.6]].map(p => V(...p)))
  ekle('topraklama', kt(0.22, 0.28, 0.12, 0.18, -0.416, -0.399, M.cinko, 0.003), mesh(new THREE.TubeGeometry(tEgri, 24, 0.006, 8), new THREE.MeshStandardMaterial({ map: syDoku, roughness: 0.5 })),
    kt(0.28, 0.38, 0, 0.01, -0.65, -0.55, M.cinko, 0.002), ysil(0.012, 0.012, M.parlak, [0.33, 0.016, -0.6], 6), levha(topDoku, 0.06, 0.06, [0.25, 0.25, -0.4012], [0, Math.PI, 0]))

  // ---- Periyodik kontrol etiketi: gövde önünde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.045, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [-0.12, 0.47, 0.4012]))

  // ---- Beton zemin (taslaktaki dikdörtgen platform, modelin altına ortalı) ----
  // Modelin parçası: sınır küresine, dolayısıyla dönüş merkezine ve kadraja girer (her açıda sığar). Yuvarlak platform kapalı (platform.olcek 0).
  const m = new THREE.Box3().setFromObject(model).getCenter(V())
  ekle(null, mesh(ybs(2.0, 0.05, 2.1, 0.02), M.zemin, [m.x, -0.025, m.z]))

  ilkAci(model, 30)
}

// ---- İlk açı (taslaktaki gibi önden-sağdan) ----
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
  ADLAR: MODEL_PARCALARI['agac-isleme'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.9, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
