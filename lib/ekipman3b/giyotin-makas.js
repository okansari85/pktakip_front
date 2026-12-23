// Hidrolik giyotin makas (3 m) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\giyotin-makas-bulgu-3b.html.
// Model: kesim hattı x boyunca, z = 0 kesim hattı, +z ön (operatör tarafı, ön tabla), -z arka (arka dayama, koruyucu çit); tabla üstü y = 0.85; ölçüler metre.
// Taslaktan farkı: iki zemin ankrajı ve iki hidrolik silindir de işaretli (taslakta yalnız soldakiler); işaret noktaları bütün parçalarda
// (ilk altısı taslaktan; ön parmak koruyucununki taslakta iki çubuğun arasında kalıyordu, çubuğun üstüne alındı); kapasite plakası ve P.K. etiketi
// gövde ön yüzünün 1-5 mm gerisinde kalıp görünmüyordu, yüzün önüne alındı; kart çizimlerinde dolgu ve çizgi kalınlığı style ile (öznitelik olarak
// verilince .cz / .kus sınıfının CSS'i eziyor); beton zemin modelin parçası (kadraja girer, her açıda sığar; yuvarlak platform kapalı).
// Taslaktaki tür ayarları korunur: dikdörtgen beton zemin, ilk açı önden-sağdan 24°, arka kuralı noktanın yüzüne göre (varsayılan ön yüz), seçilen parça hafif ışır.
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): bıçak ağzı sağlam, ızgara düz, kapı kapalı ve şalteri takılı, kaçak yok.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, tuvalDoku, yb, yonArkasi } from './yardimci'

const rad = THREE.MathUtils.degToRad
const TY = 0.85, GX = 1.71, GK = 0.14 // tabla üstü, gövde iç yüzü, gövde kalınlığı
const KY = 1.35, KZ = -0.1, KA = rad(0.8) // bıçak kirişi merkezi (y, z) ve eğimi (kesim açısı)
const GY = 0.306 // gövde plakasının üst ön yüzü (profil 0.3 + pah 0.006): levha ve etiketler bunun önünde

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  parmak_koruyucu: [1.027, 1.0, 0.2655], kapi_salteri: [1.3, 1.1, -1.262], ayak_pedali: [0.5, 0.25, 1.24], acil_stop: [-1.78, 1.2, 0.405],
  ust_bicak: [0.2, 1.06, 0.006], silindir: [-1.58, 1.7, -0.01],
  govde: [1.78, 0.55, 0.457], ankraj: [1.91, 0.038, 0.45], alt_bicak: [0.6, 0.8505, -0.035], bicak_kirisi: [0.398, 1.506, -0.0195],
  uyari_levhasi: [-0.9017, 1.4674, -0.0128], hidrolik_unite: [-0.45, 1.95, -0.2295], baski_ayagi: [0.5, 1.05, 0.1205], on_tabla: [1.1, 0.815, 1.3205],
  arka_dayama: [0.4, 0.86, -0.5755], arka_koruyucu: [-0.825, 0.9, -1.2], bicak_araligi: [-GX - GK - 0.009, 1.03, 0.02], kumanda_paneli: [2.12, 1.47, 0.512],
  kapasite_plakasi: [GX + GK / 2, 1.42, GY + 0.0055], pk_etiketi: [-GX - GK / 2, 1.5, GY + 0.0015]
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada (taslaktaki kural).
// Alt bıçak üst yüzde (kamera hep üstünde: hep görünür).
const YON = {
  kapi_salteri: [0, 0, -1], ayak_pedali: [0, 1, 0.3], alt_bicak: [0, 1, 0], arka_dayama: [0, 0, -1], arka_koruyucu: [0, 0, -1], bicak_araligi: [-1, 0, 0]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı; dolgu style ile). Hepsi taslaktan. ----
const CIZIM = {
  govde: `<path class="cz dolu" d="M22 90V18L32 8H70V40L80 50V90Z"/><path class="cz ince" d="M30 22H62M30 30H62"/><rect class="cz koyu" x="14" y="88" width="72" height="6"/>
    <path class="kus" d="M80 54l-8 5 5 5-9 6 5 4"/>`,
  ankraj: `<rect class="cz dolu" x="30" y="8" width="40" height="64"/><rect class="cz koyu" x="12" y="72" width="76" height="8"/><path class="cz" d="M8 88H92"/>
    <rect class="cz" x="18" y="63" width="9" height="9" style="fill:#cfd3d8"/><path class="cz" d="M22.5 63V57"/><rect class="kus" x="73" y="63" width="9" height="9" stroke-dasharray="2 2"/><path class="kus" d="M71 42l12 12M83 42l-12 12"/>`,
  bicak_kirisi: `<path class="cz dolu" d="M6 38L94 30V58L6 66Z"/><path class="cz ince" d="M24 37V64M44 35V62M64 33V60M82 31V58"/><path class="cz koyu" d="M8 66L92 58V64L8 72Z"/>
    <path class="kus" d="M52 34l-4 8 5 5-4 8"/>`,
  ust_bicak: `<path class="cz koyu" d="M6 22L94 16V34L6 40Z"/><path class="cz dolu" d="M6 40L94 34V52L6 58Z"/><circle class="cz ince" cx="20" cy="47" r="2.6"/><circle class="cz ince" cx="50" cy="45" r="2.6"/><circle class="cz ince" cx="80" cy="43" r="2.6"/>
    <path class="kus" d="M36 57l3 6 4-7M54 55l3 7 4-8M66 54l2 5 3-5"/><path class="cz kesik" d="M6 80H94"/><path class="kus" d="M30 76l4 4-4 4M44 76l4 4-4 4"/>`,
  alt_bicak: `<rect class="cz koyu" x="8" y="50" width="84" height="36"/><rect class="cz dolu" x="8" y="40" width="84" height="10"/><circle class="cz ince" cx="22" cy="45" r="2.4"/><circle class="cz ince" cx="78" cy="45" r="2.4"/>
    <path class="kus" d="M44 40l4 6 5-6"/><path class="cz kesik" d="M8 32H92"/>`,
  baski_ayagi: `<rect class="cz koyu" x="10" y="8" width="80" height="16"/><rect class="cz dolu" x="38" y="24" width="24" height="40" rx="2"/><rect class="cz" x="46" y="64" width="8" height="10" style="fill:#e3e7ea"/>
    <rect class="cz koyu" x="36" y="74" width="28" height="6" rx="2"/><path class="cz" d="M6 88H94" style="stroke-width:3"/>${damla(70, 58)}${damla(75, 72)}`,
  parmak_koruyucu: `<rect class="cz" x="8" y="12" width="84" height="56" style="fill:#fff6d0"/><path class="cz ince" d="M18 12V68M28 12V68M38 12V68M48 12V68M58 12V68"/>
    <path class="kus" d="M68 12Q76 40 66 68M78 12Q88 40 80 68"/><path class="cz" d="M6 88H94" style="stroke-width:3"/><path class="kus" d="M88 70V86M85 70h6M85 86h6"/><text class="olcu k" x="66" y="82">25 mm</text>`,
  arka_dayama: `<rect class="cz koyu" x="10" y="18" width="10" height="64"/><rect class="cz koyu" x="80" y="18" width="10" height="64"/><rect class="cz dolu" x="20" y="40" width="60" height="10"/>
    <path class="cz ince" d="M15 22V78M85 22V78"/><path class="kus" d="M20 58L80 68" stroke-dasharray="4 3"/><text class="olcu k" x="50" y="88">±3 mm</text>`,
  arka_koruyucu: `<rect class="cz" x="8" y="12" width="84" height="76" style="fill:#fff"/><path class="cz ince" d="M8 24H92M8 36H92M8 48H92M8 60H92M8 72H92M20 12V88M32 12V88M44 12V88M56 12V88M68 12V88M80 12V88"/>
    <path class="kus" d="M36 36L50 40L58 34L62 50L52 60L42 54Z" style="fill:#fff"/>`,
  kapi_salteri: `<rect class="cz dolu" x="12" y="24" width="34" height="48" rx="4"/><rect class="cz koyu" x="20" y="16" width="18" height="8"/><rect class="cz koyu" x="46" y="42" width="16" height="12"/>
    <path class="cz" d="M62 34H88V62H62" style="stroke-width:3"/><path class="kus" d="M18 72Q18 92 30 92Q42 92 40 72"/><circle class="kus dolu" cx="18" cy="72" r="2.5"/><circle class="kus dolu" cx="40" cy="72" r="2.5"/>`,
  on_tabla: `<rect class="cz dolu" x="30" y="6" width="40" height="88" rx="3"/><circle class="cz koyu" cx="50" cy="20" r="7"/><circle class="cz koyu" cx="50" cy="44" r="7"/>
    <circle class="kus" cx="50" cy="68" r="7" stroke-dasharray="3 2"/><path class="cz ince" d="M65 10V90"/><path class="kus" d="M74 62l12 12M86 62l-12 12"/>`,
  silindir: `<rect class="cz koyu" x="30" y="6" width="40" height="8"/><rect class="cz dolu" x="36" y="14" width="28" height="46" rx="3"/><rect class="cz koyu" x="34" y="58" width="32" height="6"/>
    <rect class="cz" x="45" y="64" width="10" height="28" style="fill:#e3e7ea"/><path class="kus" d="M42 64H58"/>${damla(61, 74)}${damla(64, 87)}`,
  hidrolik_unite: `<rect class="cz dolu" x="10" y="44" width="80" height="40" rx="3"/><rect class="cz" x="18" y="22" width="36" height="22" rx="4" style="fill:#9fb4c8"/><path class="cz ince" d="M26 22v22M34 22v22M42 22v22"/>
    <rect class="cz koyu" x="54" y="28" width="16" height="16"/><rect class="cz" x="76" y="52" width="6" height="22" style="fill:#fff"/><path class="cz ince" d="M76 64h6"/>${damla(64, 52)}${damla(70, 93)}`,
  ayak_pedali: `<rect class="cz koyu" x="8" y="80" width="84" height="8" rx="2"/><path class="cz" d="M50 26A34 34 0 0 1 84 60V80" style="stroke-width:3"/><path class="kus" d="M16 80V60A34 34 0 0 1 44 26.6" stroke-dasharray="4 3"/>
    <rect class="cz dolu" x="30" y="62" width="40" height="12" rx="2"/><path class="kus" d="M42 22l6 6-5 2 6 6"/><circle class="cz" cx="58" cy="17" r="6" style="fill:#b71c1c"/>`,
  kumanda_paneli: `<rect class="cz dolu" x="20" y="8" width="60" height="84" rx="5"/><rect class="cz" x="28" y="16" width="44" height="26" style="fill:#2b2f34"/>
    <text x="50" y="33" text-anchor="middle" font-size="10" font-weight="700" fill="#7be495" font-family="Segoe UI, Arial">650.0</text>
    <circle cx="36" cy="58" r="6" fill="#2e9e5b" stroke="#2b2f34" stroke-width="2"/><circle class="cz koyu" cx="50" cy="58" r="6"/><circle cx="64" cy="58" r="6" fill="#b71c1c" stroke="#2b2f34" stroke-width="2"/>
    <rect class="cz koyu" x="44" y="72" width="12" height="12" rx="2"/><path class="kus" d="M32 18L42 28L38 32L50 40"/>`,
  acil_stop: `<rect class="cz dolu" x="26" y="46" width="48" height="42" rx="5"/><rect class="cz koyu" x="40" y="36" width="20" height="10"/><path class="cz" d="M26 36Q26 16 50 16Q74 16 74 36Z" style="fill:#b71c1c"/>
    <path class="kus" d="M50 88V92M50 95V99"/><path class="kus" d="M80 60l10 10M90 60l-10 10"/>`,
  bicak_araligi: `<path class="cz dolu" d="M14 70A36 36 0 0 1 86 70Z"/><path class="cz ince" d="M21 61l6 2M28 47l5 4M42 37l2 6M58 37l-2 6M72 47l-5 4M79 61l-6 2"/>
    <path class="cz" d="M50 70L72 32" style="stroke-width:4"/><circle class="cz koyu" cx="74" cy="28" r="6"/><circle class="cz koyu" cx="50" cy="70" r="7"/><path class="kus" d="M50 70L28 40" stroke-dasharray="3 2"/><path class="kus" d="M70 80l10 10M80 80l-10 10"/>`,
  uyari_levhasi: `<rect class="cz" x="10" y="22" width="80" height="56" rx="3" style="fill:#fff"/><path class="cz" d="M28 30L42 54H14Z" style="fill:#eceef0"/><text class="olcu" x="28" y="51">!</text>
    <path class="cz ince" d="M50 36H82M50 45H82M18 62H82M24 70H76"/><path class="kus" d="M18 76L34 26M38 78L54 24M60 78L76 24" stroke-dasharray="3 2.5"/>`,
  kapasite_plakasi: `<rect class="cz" x="10" y="20" width="80" height="60" rx="3" style="fill:#e3e7ea"/><circle class="cz ince" cx="16" cy="26" r="1.8"/><circle class="cz ince" cx="84" cy="26" r="1.8"/><circle class="cz ince" cx="16" cy="74" r="1.8"/><circle class="cz ince" cx="84" cy="74" r="1.8"/>
    <path class="cz" d="M24 34H76"/><path class="cz ince" d="M24 44H70"/><path class="kus" d="M24 56H76M24 66H62" stroke-dasharray="3 3"/>`,
  pk_etiketi: `<circle class="cz" cx="50" cy="50" r="34" style="fill:#fff"/><circle cx="50" cy="50" r="28" fill="none" stroke="#1e8e5a" stroke-width="5"/>
    <text x="50" y="49" text-anchor="middle" font-size="13" font-weight="800" fill="#1e8e5a" font-family="Segoe UI, Arial">P.K.</text><text x="50" y="63" text-anchor="middle" font-size="10" font-weight="700" fill="#1e8e5a" font-family="Segoe UI, Arial">2027</text>
    <path class="kus" d="M24 76 L76 24"/>`
}

// ---- Malzemeler (gri-mavi boyalı gövde, parlak bıçak çeliği, krom rot, sarı koruyucu, mavi motor, beton zemin) ----
const malzemeler = mat => ({
  govde: mat('#5b7590', 0.3, 0.5), kiris: mat('#526a83', 0.3, 0.5), tabla: mat('#4d5964', 0.5, 0.45), ust: mat('#9aa3ab', 0.8, 0.3),
  bicak: mat('#d3d9de', 0.95, 0.18), krom: mat('#e6eaed', 1, 0.12), celik: mat('#8d949b', 0.8, 0.35), cinko: mat('#bfc5cb', 0.9, 0.3), ayak: mat('#5d646b', 0.5, 0.45),
  sari: mat('#f2b600', 0.1, 0.5), sariCift: mat('#f2b600', 0.1, 0.5, { side: THREE.DoubleSide }), motor: mat('#3d5f80', 0.35, 0.45), siyah: mat('#1c1e21', 0.1, 0.6), lastik: mat('#24272a', 0.05, 0.8),
  kirmizi: mat('#c62828', 0.1, 0.4), yesil: mat('#2e9e5b', 0.1, 0.4), kutu: mat('#d9dcdf', 0.2, 0.5), bilye: mat('#cfd4d9', 1, 0.15),
  lamba: mat('#fffbe6', 0, 0.3, { emissive: '#fff2b0', emissiveIntensity: 0.6 }), zemin: mat('#d6d4cd', 0, 0.95)
})

// Dikey / z ekseni boyunca / x ekseni boyunca silindir, hortum, levha
const sil = (r, uz, m, p, seg = 20) => mesh(new THREE.CylinderGeometry(r, r, uz, seg), m, p)
const zsil = (r, uz, m, p, seg = 20) => mesh(new THREE.CylinderGeometry(r, r, uz, seg).rotateX(Math.PI / 2), m, p)
const xsil = (r, uz, m, p, seg = 20) => mesh(new THREE.CylinderGeometry(r, r, uz, seg).rotateZ(Math.PI / 2), m, p)
const boru = (noktalar, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(noktalar.map(p => V(...p))), 40, r, 8), m)
const levha = (doku, w, h, p, don) => mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.5 }), p, don)
// Kirişin eğik eksenine takılan parça: içindekiler kiriş merkezine göre çizilir
function egik(...nesneler) { const g = new THREE.Group(); g.position.set(0, KY, KZ); g.rotation.z = KA; g.add(...nesneler); return g }
// Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (vurgu.isik). sahne.js yalnız ışığı (emissive) olan malzemeyi ışıttığı için
// anahtarlı parçaların ışıksız malzemelerine gözle görülmeyen bir ışık (#000001) verilir.
const isikli = ekle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && m.material.emissive && !m.material.emissive.getHex()) m.material.emissive.setHex(1) })
  ekle(ad, ...nesneler)
}

function modelKur(model, ekleAsil, M) {
  const ekle = isikli(ekleAsil)

  // ---- Gövde: iki yan gövde plakası (önde boğaz basamağı) + alt ve üst arka traversler ----
  const profil = new THREE.Shape([[-0.6, 0], [0.45, 0], [0.45, 0.78], [0.3, 0.95], [0.3, 1.82], [-0.45, 1.82], [-0.6, 1.67]].map(([z, y]) => new THREE.Vector2(z, y)))
  const gGeo = new THREE.ExtrudeGeometry(profil, { depth: GK, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1 }).rotateY(-Math.PI / 2) // şekil x = dünya z, kalınlık -x yönünde
  ekle('govde', mesh(gGeo, M.govde, [-GX, 0.03, 0]), mesh(gGeo, M.govde, [GX + GK, 0.03, 0]),
    mesh(yb(2 * GX, 0.27, 0.2), M.govde, [0, 0.165, -0.45]), mesh(yb(2 * GX, 0.15, 0.2), M.govde, [0, 1.775, -0.4]))

  // ---- Zemin ankrajı: her gövde altında taban plakası + 4 ankraj cıvatası (somun, pul); iki yan da aynı parça ----
  for (const s of [-1, 1]) {
    const x = s * (GX + GK / 2), n = [mesh(yb(0.34, 0.03, 1.2, 0.006), M.ayak, [x, 0.015, -0.075])]
    for (const dx of [-0.13, 0.13]) for (const z of [-0.58, 0.43]) n.push(sil(0.012, 0.05, M.cinko, [x + dx, 0.045, z], 8), sil(0.022, 0.016, M.cinko, [x + dx, 0.038, z], 6), sil(0.028, 0.004, M.cinko, [x + dx, 0.031, z], 14))
    ekle('ankraj', ...n)
  }

  // ---- Alt tabla (iki gövde arasında) + tabla üst plakası + hurda kaydırağı ----
  ekle(null, mesh(yb(2 * GX, 0.5, 0.42, 0.01), M.govde, [0, 0.57, 0.2]), mesh(new THREE.BoxGeometry(2 * GX, 0.02, 0.47), M.tabla, [0, TY - 0.01, 0.215]))
  ekle(null, mesh(new THREE.BoxGeometry(2 * GX - 0.02, 0.01, 0.65), M.ust, [0, 0.56, -0.28], [-0.829, 0, 0]))

  // ---- Alt bıçak: tablanın arka kenarında, cıvatalı ----
  ekle('alt_bicak', mesh(new THREE.BoxGeometry(3.3, 0.04, 0.03), M.bicak, [0, TY - 0.02, -0.035]),
    ...[-1.5, -0.9, -0.3, 0.3, 0.9, 1.5].map(x => sil(0.009, 0.004, M.siyah, [x, TY + 0.001, -0.035], 6)))

  // ---- Bıçak kirişi (eğimli, arkası nervürlü) + üst bıçak (cıvatalı) + uyarı levhası: hepsi kirişin eğik ekseninde ----
  ekle('bicak_kirisi', egik(mesh(yb(3.4, 0.5, 0.16, 0.015), M.kiris, [0, 0, 0]), ...[-1.2, -0.4, 0.4, 1.2].map(x => mesh(new THREE.BoxGeometry(0.03, 0.46, 0.07), M.kiris, [x, 0, -0.11])),
    mesh(new THREE.BoxGeometry(3.4, 0.05, 0.03), M.kiris, [0, -0.235, 0.06])))
  ekle('ust_bicak', egik(mesh(new THREE.BoxGeometry(3.3, 0.1, 0.025), M.bicak, [0, -0.27, 0.0925]),
    ...[-1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.5].map(x => mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.006, 6).rotateX(Math.PI / 2), M.siyah, [x, -0.25, 0.107]))))
  const uyariDoku = tuvalDoku(300, 200, (c, w, h) => {
    c.fillStyle = '#ffd23f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    c.fillStyle = '#1f2328'; c.beginPath(); c.moveTo(56, 22); c.lineTo(100, 100); c.lineTo(12, 100); c.closePath(); c.fill()
    c.fillStyle = '#ffd23f'; c.font = '900 52px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('!', 56, 94)
    c.fillStyle = '#1f2328'; c.font = '900 40px Segoe UI, Arial'; c.fillText('DİKKAT', 200, 76)
    c.font = '800 25px Segoe UI, Arial'; c.fillText('EL KESİLME TEHLİKESİ', w / 2, 140); c.font = '700 21px Segoe UI, Arial'; c.fillText('Bıçak hattına el uzatmayın', w / 2, 174)
  })
  ekle('uyari_levhasi', egik(mesh(yb(0.31, 0.21, 0.006, 0.003), M.cinko, [-0.9, 0.13, 0.083]), levha(uyariDoku, 0.3, 0.2, [-0.9, 0.13, 0.0865])))

  // ---- Hidrolik silindirler: iki yanda dikey gövde + krom rot + üst bağlantı; gövde üstünde taşıyıcı kolon; iki silindir de aynı parça ----
  for (const s of [-1, 1]) {
    const x = s * 1.58
    ekle(null, mesh(yb(0.14, 0.42, 0.24, 0.01), M.govde, [s * (GX + GK / 2), 2.03, -0.1]))
    ekle('silindir', sil(0.085, 0.5, M.govde, [x, 1.95, -0.1], 24), sil(0.095, 0.04, M.celik, [x, 1.72, -0.1], 24), sil(0.095, 0.04, M.celik, [x, 2.18, -0.1], 24),
      sil(0.035, 0.12, M.krom, [x, 1.65, -0.1], 16), mesh(yb(0.4, 0.06, 0.24, 0.01), M.celik, [s * 1.66, 2.23, -0.1]),
      zsil(0.018, 0.04, M.celik, [x, 2.1, -0.2], 10), zsil(0.018, 0.04, M.celik, [x, 1.8, -0.2], 10))
  }

  // ---- Hidrolik ünite: üst arka travers üstünde yağ tankı, elektrik motoru + pompa, valf bloğu, seviye göstergesi; hortumlar ----
  ekle('hidrolik_unite', mesh(yb(0.9, 0.36, 0.34, 0.015), M.govde, [-0.45, 2.03, -0.4]), xsil(0.09, 0.34, M.motor, [-0.68, 2.3, -0.4], 24),
    ...[-0.78, -0.7, -0.62].map(x => mesh(new THREE.TorusGeometry(0.091, 0.005, 6, 24).rotateY(Math.PI / 2), M.motor, [x, 2.3, -0.4])), xsil(0.092, 0.05, M.siyah, [-0.87, 2.3, -0.4], 24),
    mesh(yb(0.12, 0.13, 0.13, 0.01), M.celik, [-0.45, 2.28, -0.4]), mesh(yb(0.22, 0.1, 0.08, 0.008), M.celik, [-0.2, 2.25, -0.4]),
    sil(0.025, 0.04, M.siyah, [-0.05, 2.23, -0.48], 14), mesh(new THREE.BoxGeometry(0.04, 0.15, 0.008), M.siyah, [-0.1, 2.03, -0.229]), mesh(new THREE.BoxGeometry(0.022, 0.12, 0.004), M.cinko, [-0.1, 2.03, -0.224]))
  ekle(null, boru([[-0.2, 2.3, -0.4], [-0.6, 2.38, -0.3], [-1.3, 2.32, -0.25], [-1.58, 2.1, -0.22]], 0.012, M.lastik),
    boru([[-0.15, 2.3, -0.4], [0.5, 2.38, -0.32], [1.3, 2.32, -0.25], [1.58, 2.1, -0.22]], 0.012, M.lastik),
    boru([[-0.25, 2.21, -0.4], [-0.9, 2.0, -0.28], [-1.4, 1.86, -0.24], [-1.58, 1.8, -0.22]], 0.012, M.lastik))

  // ---- Sac baskı ayakları: bıçak önünde sabit baskı kirişi altında sıra halinde küçük silindirler + taban pabuçları ----
  ekle(null, mesh(yb(2 * GX, 0.16, 0.14, 0.01), M.govde, [0, 1.28, 0.09]))
  const baski = []
  for (let x = -1.5; x <= 1.51; x += 0.25) baski.push(sil(0.03, 0.24, M.celik, [x, 1.08, 0.09], 14), sil(0.013, 0.06, M.krom, [x, 0.94, 0.09], 10), sil(0.036, 0.02, M.siyah, [x, 0.91, 0.09], 16))
  ekle('baski_ayagi', ...baski)
  // Kesim hattı aydınlatması (gölge çizgisi lambası): baskı kirişi üstünde uzun lamba gövdesi
  ekle(null, mesh(yb(3.1, 0.045, 0.06, 0.01), M.kutu, [0, 1.383, 0.1]), mesh(new THREE.BoxGeometry(3.0, 0.012, 0.02), M.lamba, [0, 1.38, 0.132]))

  // ---- Ön parmak koruyucu: bıçak önünde sabit, sarı çerçeveli ızgara (tabla ile arasında dar açıklık) + baskı kirişine bağlantı lamaları ----
  const PZ = 0.26, pk = [mesh(new THREE.BoxGeometry(3.32, 0.04, 0.03), M.sari, [0, 1.24, PZ]), mesh(new THREE.BoxGeometry(3.32, 0.03, 0.03), M.sari, [0, 0.875, PZ])]
  for (const s of [-1, 1]) pk.push(mesh(new THREE.BoxGeometry(0.03, 0.39, 0.03), M.sari, [s * 1.65, 1.05, PZ]))
  for (let x = -1.58; x <= 1.59; x += 0.079) pk.push(mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.34, 6), M.cinko, [x, 1.06, PZ]))
  for (const x of [-1.2, 0, 1.2]) pk.push(mesh(new THREE.BoxGeometry(0.03, 0.02, 0.1), M.sari, [x, 1.25, 0.205]))
  ekle('parmak_koruyucu', ...pk)

  // ---- Ön tabla: tabla üstünde bilyalı taşıyıcılar + 3 destek kolu (bilyalı, çapraz destekli, cetvelli) ----
  const ot = []
  const bilye = (x, z, y = TY) => [sil(0.022, 0.012, M.celik, [x, y + 0.002, z], 14), mesh(new THREE.SphereGeometry(0.015, 12, 8), M.bilye, [x, y + 0.008, z])]
  for (const z of [0.13, 0.32]) for (let x = -1.4; x <= 1.41; x += 0.4) ot.push(...bilye(x, z))
  for (const x of [-1.1, 0, 1.1]) {
    ot.push(mesh(yb(0.07, 0.07, 0.9, 0.008), M.tabla, [x, TY - 0.035, 0.87]), cubuk([x, TY - 0.06, 1.0], [x, 0.45, 0.43], 0.015, M.tabla))
    for (const z of [0.6, 0.85, 1.1]) ot.push(...bilye(x, z))
  }
  ot.push(mesh(new THREE.BoxGeometry(0.003, 0.03, 0.86), M.sari, [1.137, TY - 0.03, 0.87]))
  ekle('on_tabla', ...ot)

  // ---- Arka dayama: iki kızak (gövdelere bağlı), arabalar, dayama kirişi, kızak sonunda servo motor ----
  const ad = [mesh(yb(3.1, 0.1, 0.05, 0.008), M.celik, [0, 0.86, -0.55])]
  for (const s of [-1, 1]) {
    const x = s * 1.5
    ad.push(mesh(yb(0.06, 0.06, 0.78, 0.006), M.ayak, [x, 0.98, -0.66]), mesh(new THREE.BoxGeometry(0.18, 0.05, 0.06), M.ayak, [s * 1.62, 0.98, -0.42]),
      mesh(yb(0.1, 0.1, 0.1, 0.01), M.kutu, [x, 0.98, -0.55]), mesh(new THREE.BoxGeometry(0.06, 0.1, 0.04), M.kutu, [x, 0.9, -0.55]),
      zsil(0.04, 0.12, M.siyah, [x, 0.98, -1.1], 16))
  }
  ekle('arka_dayama', ...ad)

  // ---- Arka koruyucu çit: sarı direkler + tel örgü paneller (yanlar ve arka) + kilitli kapı ----
  const orgu = tuvalDoku(128, 128, (c, w) => { c.strokeStyle = '#ffffff'; c.lineWidth = 7; for (let i = 0; i <= 4; i++) { const k = i * w / 4; c.beginPath(); c.moveTo(k, 0); c.lineTo(k, w); c.moveTo(0, k); c.lineTo(w, k); c.stroke() } })
  orgu.wrapS = orgu.wrapT = THREE.RepeatWrapping; orgu.generateMipmaps = false; orgu.minFilter = THREE.LinearFilter
  const orguMat = new THREE.MeshStandardMaterial({ color: '#3a3f45', map: orgu, alphaTest: 0.5, transparent: false, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.5 })
  function panel(w, h, p, donY = 0) { // tel örgü: dokunun bir karesi 0.2 m
    const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 0.2, uv.getY(i) * h / 0.2)
    return mesh(g, orguMat, p, [0, donY, 0])
  }
  const FZ = -1.2, FH = 1.6, ak = []
  const direk = (x, z) => mesh(yb(0.05, FH, 0.05, 0.006), M.sari, [x, FH / 2, z])
  for (const [x, z] of [[-1.9, -0.62], [-1.9, FZ], [1.9, FZ], [1.9, -0.62], [0.25, FZ], [1.3, FZ]]) ak.push(direk(x, z))
  for (const s of [-1, 1]) ak.push(panel(0.53, 1.4, [s * 1.9, 0.85, (FZ - 0.62) / 2], Math.PI / 2), mesh(new THREE.BoxGeometry(0.04, 0.04, 0.58), M.sari, [s * 1.9, FH - 0.02, (FZ - 0.62) / 2]))
  ak.push(panel(2.1, 1.4, [-0.825, 0.85, FZ]), mesh(new THREE.BoxGeometry(2.1, 0.04, 0.04), M.sari, [-0.825, FH - 0.02, FZ]),
    panel(0.55, 1.4, [1.6, 0.85, FZ]), mesh(new THREE.BoxGeometry(0.55, 0.04, 0.04), M.sari, [1.6, FH - 0.02, FZ]))
  // Kapı: çerçeve + örgü + kol + menteşe
  ak.push(panel(0.9, 1.36, [0.775, 0.84, FZ]), ...[[0.775, 0.15, 0.95, 0.035], [0.775, 1.53, 0.95, 0.035]].map(([x, y, w, h]) => mesh(new THREE.BoxGeometry(w, h, 0.035), M.sari, [x, y, FZ])),
    ...[0.31, 1.24].map(x => mesh(new THREE.BoxGeometry(0.035, 1.38, 0.035), M.sari, [x, 0.84, FZ])), mesh(new THREE.BoxGeometry(0.02, 0.14, 0.03), M.siyah, [1.18, 1.0, FZ - 0.04]),
    ...[0.4, 1.3].map(y => sil(0.015, 0.08, M.celik, [0.28, y, FZ], 10)))
  ekle('arka_koruyucu', ...ak)

  // ---- Kapı şalteri: kapı direğinde (dış yüz) sarı emniyet şalteri + kapı üstünde dil ----
  ekle('kapi_salteri', mesh(yb(0.06, 0.1, 0.045, 0.006), M.sari, [1.3, 1.1, FZ - 0.048]), mesh(new THREE.BoxGeometry(0.04, 0.025, 0.012), M.siyah, [1.3, 1.1, FZ - 0.076]),
    mesh(new THREE.BoxGeometry(0.08, 0.02, 0.02), M.celik, [1.23, 1.1, FZ - 0.045]))

  // ---- Yan koruyucular: gövde dış yüzlerinde sarı sac kapaklar (kiriş kılavuzu bölgesi) ----
  for (const s of [-1, 1]) ekle(null, mesh(yb(0.012, 0.5, 0.5, 0.005), M.sari, [s * (GX + GK + 0.008), 1.52, -0.18]))

  // ---- Gövde acil stop: sol gövde ön yüzünde sarı kutu + kırmızı mantar buton ----
  ekle('acil_stop', mesh(yb(0.1, 0.1, 0.07, 0.01), M.sari, [-1.78, 1.2, 0.335]), zsil(0.018, 0.02, M.kirmizi, [-1.78, 1.2, 0.38], 14),
    mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.018, 20).rotateX(Math.PI / 2), M.kirmizi, [-1.78, 1.2, 0.397]))

  // ---- Bıçak aralığı ayar kolu: sol gövde dış yüzünde skala + kol + topuz ----
  const skala = tuvalDoku(200, 110, c => {
    c.fillStyle = '#e8ebee'; c.beginPath(); c.arc(100, 104, 98, Math.PI, 0); c.fill()
    c.strokeStyle = '#1f2328'; c.lineWidth = 4; for (let i = 0; i <= 8; i++) { const a = Math.PI + i * Math.PI / 8; c.beginPath(); c.moveTo(100 + Math.cos(a) * 70, 104 + Math.sin(a) * 70); c.lineTo(100 + Math.cos(a) * 92, 104 + Math.sin(a) * 92); c.stroke() }
    c.fillStyle = '#1f2328'; c.font = '700 18px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('1   2   3   4   5', 100, 100)
  })
  ekle('bicak_araligi', levha(skala, 0.2, 0.11, [-GX - GK - 0.008, 1.0, 0.05], [0, -Math.PI / 2, 0]), xsil(0.03, 0.03, M.siyah, [-GX - GK - 0.02, 0.95, 0.05], 16),
    cubuk([-GX - GK - 0.03, 0.95, 0.05], [-GX - GK - 0.03, 1.1, 0.12], 0.011, M.krom), mesh(new THREE.SphereGeometry(0.026, 14, 10), M.siyah, [-GX - GK - 0.03, 1.11, 0.125]))

  // ---- Kumanda paneli: sağ gövdeye kollu, ölçü ekranlı (arka dayama konumu) + düğmeler ----
  const ekran = tuvalDoku(220, 120, (c, w, h) => {
    c.fillStyle = '#101a14'; c.fillRect(0, 0, w, h); c.fillStyle = '#7be495'; c.font = '700 20px Consolas, monospace'; c.fillText('X', 14, 34); c.fillText('ADET', 14, 96)
    c.font = '700 40px Consolas, monospace'; c.textAlign = 'right'; c.fillText('650.0', 206, 48); c.font = '700 26px Consolas, monospace'; c.fillText('12', 206, 100)
  })
  ekle(null, cubuk([GX + GK, 1.55, 0.18], [2.12, 1.55, 0.18], 0.022, M.ayak, true), cubuk([2.12, 1.55, 0.16], [2.12, 1.55, 0.39], 0.022, M.ayak, true))
  ekle('kumanda_paneli', mesh(yb(0.32, 0.42, 0.12, 0.015), M.kutu, [2.12, 1.4, 0.45]), levha(ekran, 0.24, 0.13, [2.12, 1.5, 0.511]),
    zsil(0.02, 0.02, M.yesil, [2.04, 1.32, 0.515], 16), zsil(0.02, 0.02, M.siyah, [2.12, 1.32, 0.515], 16), zsil(0.02, 0.02, M.kirmizi, [2.2, 1.32, 0.515], 16),
    mesh(yb(0.05, 0.05, 0.02, 0.005), M.siyah, [2.12, 1.24, 0.515]))

  // ---- Kapasite plakası: sağ gövde ön yüzünde perçinli metal plaka (taslakta yüzün gerisindeydi; yüzün önüne alındı) ----
  const kapDoku = tuvalDoku(240, 200, (c, w, h) => {
    c.fillStyle = '#dfe3e7'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '800 19px Segoe UI, Arial'; c.fillText('HİDROLİK GİYOTİN', w / 2, 32); c.fillText('MAKAS GM-1', w / 2, 56)
    c.textAlign = 'left'; c.font = '600 17px Segoe UI, Arial'
    ;['Kesme boyu: 3000 mm', 'Sac kalınlığı: 6 mm', 'Seri no: 19-0457', 'İmal yılı: 2019'].forEach((t, i) => c.fillText(t, 16, 92 + i * 27))
  })
  ekle('kapasite_plakasi', mesh(yb(0.125, 0.105, 0.004, 0.002), M.cinko, [GX + GK / 2, 1.42, GY + 0.0025]), levha(kapDoku, 0.12, 0.1, [GX + GK / 2, 1.42, GY + 0.005]))

  // ---- Periyodik kontrol etiketi: sol gövde ön yüzünde yuvarlak yeşil etiket (taslakta yüzün gerisindeydi; yüzün önüne alındı) ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.05, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [-GX - GK / 2, 1.5, GY + 0.001]))

  // ---- Ayak pedalı: seyyar, kapaklı (üstü kemerli koruma) + üstünde acil stop; kablo zeminden sol gövdeye ----
  const PX = 0.5, PZ2 = 1.18
  ekle('ayak_pedali', mesh(yb(0.34, 0.03, 0.4, 0.008), M.sari, [PX, 0.015, PZ2]), mesh(yb(0.3, 0.06, 0.34, 0.008), M.sari, [PX, 0.055, PZ2]),
    mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.32, 18, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), M.sariCift, [PX, 0.11, PZ2]),
    mesh(new THREE.CircleGeometry(0.15, 18, 0, Math.PI), M.sari, [PX, 0.11, PZ2 - 0.16], [0, Math.PI, 0]),
    mesh(new THREE.BoxGeometry(0.18, 0.02, 0.2), M.siyah, [PX, 0.11, PZ2 + 0.04], [-0.2, 0, 0]),
    mesh(yb(0.08, 0.04, 0.08, 0.006), M.sari, [PX, 0.275, PZ2 - 0.08]), sil(0.016, 0.02, M.kirmizi, [PX, 0.3, PZ2 - 0.08], 14), sil(0.03, 0.016, M.kirmizi, [PX, 0.315, PZ2 - 0.08], 18))
  ekle(null, boru([[PX, 0.06, PZ2 - 0.2], [PX - 0.2, 0.014, 0.9], [-0.6, 0.014, 0.75], [-1.45, 0.014, 0.6], [-1.64, 0.02, 0.5], [-1.68, 0.25, 0.47]], 0.01, M.lastik))

  // ---- Beton zemin (taslaktaki dikdörtgen platform, modelin altına ortalı) ----
  // Modelin parçası: sınır küresine, dolayısıyla dönüş merkezine ve kadraja girer (her açıda sığar). Yuvarlak platform kapalı (platform.olcek 0).
  const m = new THREE.Box3().setFromObject(model).getCenter(V())
  ekle(null, mesh(yb(5.0, 0.05, 3.0, 0.02), M.zemin, [m.x, -0.025, m.z]))

  ilkAci(model, 24)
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
  ADLAR: MODEL_PARCALARI['giyotin-makas'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 3.3, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
