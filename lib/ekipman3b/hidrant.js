// Hidrant (yer üstü, kabinli) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\hidrant-bulgu-3b.html.
// Model: hidrant ekseni x = HX (önü +z), sağında hortum kabini (x = KX0..KX1); ölçüler metre. Taslaktan farkı: sağ çıkış ağzının kapağı da 'kapak' (anahtar tüm örnekleri kapsar).
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, damla, mat, mesh, pkDoku, pkEtiketi, tuvalDoku, yb } from './yardimci'

// Ölçüler (m): hidrant ekseni x = HX; yan çıkışlar OY, pompa ağzı PY, PK etiketi PKY yüksekliğinde; kabin x = KX0..KX1
const HX = -0.3, OY = 0.76, PY = 0.68, PKY = 0.38, KX0 = 0.17, KX1 = 0.67, KY0 = 0.32, KY1 = 1.02, KZ = 0.11
const KM = (KX0 + KX1) / 2
const rad = THREE.MathUtils.degToRad
// Hidrant çevresinde bir nokta: aci = önden (+z) sağa (+x) derece, r = eksenden uzaklık
const C = (aci, y, r) => [HX + r * Math.sin(rad(aci)), y, r * Math.cos(rad(aci))]

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  kapak: C(-90, OY, 0.205), isletme_somunu: [HX, 1.0, 0], govde: C(-35, 0.24, 0.091), hortum: [0.42, 0.45, 0.06], bariyer: [HX - 0.26, 0.42, 0.296],
  pk_etiketi: C(0, PKY, 0.094), flans: [HX, 0.075, 0.1635], cikis_agzi: [HX + 0.165, OY + 0.05, 0], pompa_agzi: [HX + 0.03, PY + 0.03, 0.224],
  kabin: [KX1, 0.85, 0.06], lans: [KM, 0.88, -0.024], anahtar: [KM, 0.72, -0.037], levha: [KM, KY1 + 0.11, -0.0245]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const agiz = `<rect class="cz dolu" x="8" y="12" width="22" height="76"/><rect class="cz dolu" x="30" y="38" width="18" height="24"/><rect class="cz koyu" x="48" y="30" width="12" height="40" rx="2"/>
    <rect class="cz koyu" x="60" y="24" width="7" height="10"/><rect class="cz koyu" x="60" y="66" width="7" height="10"/>`
const direk = (x, kus = '') => `<rect class="${kus || 'cz dolu'}" x="${x}" y="30" width="14" height="58" rx="2"/><path d="M${x} 40h14v8H${x}ZM${x} 56h14v8H${x}ZM${x} 72h14v8H${x}Z" fill="#2b2f34"/><path class="cz koyu" d="M${x} 30Q${x + 7} 21 ${x + 14} 30Z"/>`
const CIZIM = {
  govde: `<path class="cz dolu" d="M34 22Q36 10 50 10Q64 10 66 22Z"/><path class="cz dolu" d="M38 86V30Q38 23 44 22H56Q62 23 62 30V86Z"/><rect class="cz koyu" x="26" y="34" width="12" height="10"/><rect class="cz koyu" x="62" y="34" width="12" height="10"/>
    <rect class="cz koyu" x="28" y="86" width="44" height="6"/><path class="kus dolu" d="M41 62q4-3 7 0q3 4-1 6q-5 1-6-6Z"/><path class="kus dolu" d="M52 72q3-2 5 1q1 3-2 4q-4 0-3-5Z"/><circle class="kus dolu" cx="46" cy="79" r="2.2"/><path class="kus" d="M38 56H62V84H38Z" stroke-dasharray="3 2.5"/>`,
  isletme_somunu: `<circle class="cz koyu" cx="50" cy="54" r="32"/><path class="cz dolu" d="M50 30L72.8 46.6L64.1 73.4H35.9L27.2 46.6Z"/><circle class="cz ince" cx="50" cy="54" r="6"/>
    <path class="kus" d="M18 40A34 34 0 0 1 82 40"/><path class="kus" d="M82 40l-1-10M82 40l-9-4"/><path class="kus" d="M45 9l10 10M55 9l-10 10"/>`,
  cikis_agzi: `${agiz}<path class="kus" d="M51 34 L56 42 L51 48 L57 57 L52 64"/>`,
  kapak: `${agiz}<rect class="kus" x="67" y="32" width="12" height="36" rx="3" stroke-dasharray="3 2.5"/><path class="kus" d="M36 74q4 4 8 0M46 80q4 4 8 0M58 82q4 4 8 0" stroke-dasharray="2.5 2"/><path class="kus" d="M80 14l10 10M90 14l-10 10"/>`,
  pompa_agzi: `<circle class="cz dolu" cx="50" cy="46" r="36"/><circle class="cz koyu" cx="50" cy="46" r="26"/><rect class="cz koyu" x="8" y="40" width="9" height="12"/><rect class="cz koyu" x="83" y="40" width="9" height="12"/>
    <rect class="cz dolu" x="44" y="20" width="12" height="52" rx="3"/><circle class="cz" cx="50" cy="46" r="5" fill="#fff"/>${damla(40, 88)}${damla(52, 92)}${damla(62, 86)}`,
  flans: `<path class="cz ince" d="M6 70H94"/><rect class="cz dolu" x="34" y="10" width="32" height="40"/><rect class="cz koyu" x="12" y="50" width="76" height="12" rx="2"/><rect class="cz dolu" x="36" y="62" width="28" height="26"/>
    <rect class="cz dolu" x="18" y="42" width="8" height="28"/><rect class="cz koyu" x="15" y="44" width="14" height="6"/><rect class="kus" x="71" y="42" width="8" height="28" stroke-dasharray="3 2"/><path class="kus" d="M70 26l10 10M80 26l-10 10"/>`,
  bariyer: `<path class="cz ince" d="M6 88H94"/>${direk(20)}<g transform="rotate(20 71 88)">${direk(64, 'kus')}</g><path class="kus" d="M58 90l-4-6M84 90l4-6"/>`,
  kabin: `<path class="cz koyu" d="M30 14L10 22V94L30 86Z"/><path class="cz" d="M14 54h4"/><rect class="cz dolu" x="30" y="14" width="58" height="72" rx="2"/><rect class="cz" x="36" y="20" width="46" height="60" fill="#fff"/>
    <path class="cz ince" d="M40 70h38M40 66h38M40 62h38"/><path class="kus" d="M66 26 L72 34 L67 38 L74 46"/><path class="kus" d="M4 50l8 4M6 62l8-2" stroke-dasharray="2 2"/>`,
  hortum: `<rect class="cz" x="18" y="10" width="64" height="80" rx="2" fill="#fff"/><path class="cz koyu" d="M26 22h32l10 2v4l-10 2H26Z"/><path class="cz koyu" d="M26 36h40v4H26Z"/>
    ${[50, 59, 68, 77].map(y => `<rect class="kus" x="26" y="${y}" width="48" height="8" rx="4" stroke-dasharray="3 2.5"/>`).join('')}`,
  lans: `<rect class="cz koyu" x="8" y="40" width="14" height="20" rx="2"/><path class="cz dolu" d="M22 42L60 44V56L22 58Z"/><path class="cz koyu" d="M38 43.5h14v13H38Z"/><path class="cz dolu" d="M60 45L88 47.5V52.5L60 55Z"/>
    <path class="cz" d="M46 43L52 28H62"/><path class="kus" d="M70 42 L74 50 L69 58"/>${damla(80, 66)}${damla(72, 72)}`,
  anahtar: `<rect class="cz koyu" x="12" y="22" width="9" height="56" rx="3"/><rect class="cz dolu" x="21" y="46" width="54" height="8"/><path class="cz koyu" d="M75 40H88L91 50L88 60H75Z"/>
    <path class="kus" d="M42 34 L48 42 L44 46 L50 54 L46 60"/><path class="kus" d="M80 28a8 8 0 0 1 8 8"/>`,
  levha: `<path class="cz" d="M32 66V88M68 66V88"/><rect class="cz dolu" x="8" y="30" width="84" height="36" rx="3"/><text class="olcu" x="50" y="52" style="font-size:14px">HİDRANT</text>
    <path class="kus" d="M14 62 L28 34 M30 62 L44 34 M58 62 L72 34 M74 62 L86 38" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (koyu kırmızı döküm hidrant, alüminyum rakorlar, beton, sac kabin, bez hortum) ----
const malzemeler = mat => ({
  dokum: mat('#a3161b', 0.25, 0.5), sac: mat('#b01c1f', 0.3, 0.42), alu: mat('#c9ced4', 0.9, 0.3), celik: mat('#3d4146', 0.7, 0.45),
  beton: mat('#c2beb5', 0, 0.95), cinko: mat('#b9bfc6', 0.9, 0.3), hortum: mat('#ece3cc', 0, 0.85), siyah: mat('#1c1e21', 0.1, 0.6),
  pirinc: mat('#c99a35', 1, 0.28), ic: mat('#d9d4ca', 0.1, 0.7)
})

function modelKur(model, sahneEkle, M) {
  // Hidrant / kabin / levha zaten kırmızı: seçilince hafif ışıma da verilsin (taslaktaki gibi). sahne.js ışımayı yalnız ışığı olan malzemede
  // değiştirdiği için anahtarlı parçalara görünmeyecek kadar küçük bir ışık verilir; seçilince vurgu.isik olur.
  const ekle = (ad, ...nesneler) => {
    if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && !m.material.emissive.getHex()) m.material.emissive.set('#010000') })
    sahneEkle(ad, ...nesneler)
  }
  // Hidrant çevresine takılan parça: içindekiler yerel düzlemde çizilir (z = eksenden dışarı), grup hidrant ekseninde aci kadar döndürülür
  const cevre = (aci, ...nesneler) => { const g = new THREE.Group(); g.position.x = HX; g.rotation.y = rad(aci); g.add(...nesneler); return g }
  // Yerel z ekseni boyunca silindir (dışarı doğru)
  const zSil = (z0, z1, y, r, m, seg = 24) => mesh(new THREE.CylinderGeometry(r, r, z1 - z0, seg).rotateX(Math.PI / 2), m, [0, y, (z0 + z1) / 2])

  // ---- Zemin betonu (hidrantın oturduğu kaide) ----
  ekle(null, mesh(yb(0.7, 0.06, 0.7, 0.015), M.beton, [HX, 0.03, 0]))

  // ---- Flanş + cıvatalar (gövdenin kaideye bağlandığı kırılabilir flanş) ----
  const civatalar = []
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + Math.PI / 8, x = Math.sin(a) * 0.142, z = Math.cos(a) * 0.142
    civatalar.push(mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.012, 6), M.cinko, [x, 0.096, z]), mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.02, 8), M.cinko, [x, 0.1, z]))
  }
  ekle('flans', cevre(0, mesh(new THREE.CylinderGeometry(0.162, 0.165, 0.03, 40), M.dokum, [0, 0.075, 0]), ...civatalar))

  // ---- Gövde (döküm, Lathe): boğaz, kolon, çıkış bölümü, üst başlık (kubbe) ----
  const prof = [[0.125, 0.09], [0.125, 0.115], [0.098, 0.135], [0.09, 0.16], [0.09, 0.58], [0.104, 0.6], [0.104, 0.83], [0.116, 0.84], [0.116, 0.866],
    [0.112, 0.872], [0.104, 0.9], [0.085, 0.928], [0.058, 0.948], [0.042, 0.955], [0, 0.956]].map(([r, y]) => new THREE.Vector2(r, y))
  ekle('govde', cevre(0, new THREE.Mesh(new THREE.LatheGeometry(prof, 48), M.dokum), mesh(new THREE.TorusGeometry(0.104, 0.006, 6, 48).rotateX(Math.PI / 2), M.dokum, [0, 0.6, 0])))

  // ---- İşletme somunu: pul + beşgen somun (başlık tepesinde) ----
  ekle('isletme_somunu', cevre(0, mesh(new THREE.CylinderGeometry(0.042, 0.044, 0.01, 24), M.celik, [0, 0.96, 0]), mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.04, 5), M.celik, [0, 0.985, 0])))

  // ---- Yan çıkış ağızları (±90°): döküm çıkıntı + alüminyum storz rakor (iki tırnaklı) ----
  const tirnak = (x, y, z, m = M.alu) => mesh(yb(0.014, 0.022, 0.026, 0.004), m, [x, y, z])
  const cikis = () => [zSil(0.095, 0.155, OY, 0.042, M.dokum), zSil(0.155, 0.185, OY, 0.05, M.alu), tirnak(-0.054, OY, 0.172), tirnak(0.054, OY, 0.172)]
  ekle('cikis_agzi', cevre(-90, ...cikis()), cevre(90, ...cikis()))
  // Storz kapak + zincir (kapak altındaki halkadan gövdedeki kulağa sarkan baklalar)
  const kapak = () => {
    const g = [zSil(0.185, 0.205, OY, 0.047, M.alu), mesh(yb(0.07, 0.014, 0.012, 0.004), M.alu, [0, OY, 0.21]),
      mesh(new THREE.TorusGeometry(0.008, 0.0022, 5, 10), M.celik, [0, OY - 0.05, 0.195], [0, Math.PI / 2, 0]), mesh(yb(0.02, 0.016, 0.02, 0.004), M.dokum, [0, OY - 0.07, 0.1])]
    const A = V(0, OY - 0.058, 0.195), B = V(0, OY - 0.072, 0.112), O = V(0, OY - 0.12, 0.16), p = new THREE.Vector3()
    for (let i = 1; i < 8; i++) {
      const t = i / 8
      p.copy(A).multiplyScalar((1 - t) ** 2).addScaledVector(O, 2 * t * (1 - t)).addScaledVector(B, t * t)
      g.push(mesh(new THREE.TorusGeometry(0.0065, 0.0018, 4, 8), M.celik, [p.x, p.y, p.z], [0, i % 2 ? Math.PI / 2 : 0, 0]))
    }
    return g
  }
  ekle('kapak', cevre(-90, ...kapak()), cevre(90, ...kapak()))

  // ---- Pompa (büyük) çıkış ağzı (önde): döküm çıkıntı, büyük storz rakor, kapak ve tutamak ----
  ekle('pompa_agzi', cevre(0, zSil(0.098, 0.165, PY, 0.056, M.dokum), zSil(0.165, 0.2, PY, 0.068, M.alu), tirnak(-0.072, PY, 0.185), tirnak(0.072, PY, 0.185),
    zSil(0.2, 0.224, PY, 0.065, M.alu), mesh(yb(0.1, 0.018, 0.016, 0.005), M.alu, [0, PY, 0.232]), zSil(0.224, 0.238, PY, 0.016, M.alu, 6)))

  // ---- Periyodik kontrol etiketi: kolon önüne sarılı yuvarlak yeşil etiket ----
  const pkR = 0.0925, pkA = 0.11 / pkR // etiket genişliği 11 cm, kolon eğrisine oturur
  ekle('pk_etiketi', cevre(0, mesh(new THREE.CylinderGeometry(pkR, pkR, 0.11, 20, 1, true, -pkA / 2, pkA), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6, alphaTest: 0.5 }), [0, PKY, 0])))

  // ---- Çarpma bariyeri: kaide köşelerinde 4 sarı-siyah şeritli kısa direk ----
  const serit = tuvalDoku(32, 128, (c, w, h) => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#1f2226' : '#f2b200'; c.fillRect(0, i * h / 4, w, h / 4) } })
  serit.wrapT = THREE.RepeatWrapping; serit.repeat.set(1, 2)
  const direkM = mat('#ffffff', 0.15, 0.5, { map: serit })
  for (const [dx, dz] of [[-0.26, 0.26], [0.26, 0.26], [-0.26, -0.26], [0.26, -0.26]])
    ekle('bariyer', mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 20), direkM, [HX + dx, 0.31, dz]),
      mesh(new THREE.SphereGeometry(0.035, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.siyah, [HX + dx, 0.56, dz]),
      mesh(new THREE.CylinderGeometry(0.055, 0.058, 0.012, 20), M.cinko, [HX + dx, 0.066, dz]))

  // ---- Hidrant kabini: sac gövde (önü açık), iki ayak, yarı açık kapak ----
  const KW = KX1 - KX0, KH = KY1 - KY0, KYM = (KY0 + KY1) / 2, T = 0.014
  ekle('kabin', mesh(yb(KW, KH, T, 0.005), M.sac, [KM, KYM, -KZ + T / 2]), mesh(yb(T, KH, 2 * KZ, 0.005), M.sac, [KX0 + T / 2, KYM, 0]), mesh(yb(T, KH, 2 * KZ, 0.005), M.sac, [KX1 - T / 2, KYM, 0]),
    mesh(yb(KW, T, 2 * KZ, 0.005), M.sac, [KM, KY1 - T / 2, 0]), mesh(yb(KW, T, 2 * KZ, 0.005), M.sac, [KM, KY0 + T / 2, 0]))
  const kapi = new THREE.Group(); kapi.position.set(KX0, KYM, KZ); kapi.rotation.y = rad(-75) // menteşe solda, kapak yarı açık
  kapi.add(mesh(yb(KW, KH, T, 0.005), M.sac, [KW / 2, 0, T / 2]), mesh(yb(0.018, 0.09, 0.016, 0.005), M.siyah, [KW - 0.04, 0, -0.008]))
  for (const y of [-0.26, 0.26]) kapi.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 10), M.celik, [0, y, 0]))
  ekle('kabin', kapi)
  ekle(null, mesh(yb(KW - 2 * T, KH - 2 * T, 0.004, 0.002), M.ic, [KM, KYM, -KZ + T + 0.002])) // iç arka yüz açık renk
  for (const x of [KX0 + 0.08, KX1 - 0.08]) ekle(null, mesh(yb(0.05, KY0, 0.05, 0.006), M.cinko, [x, KY0 / 2, 0]), mesh(yb(0.12, 0.01, 0.12, 0.003), M.cinko, [x, 0.005, 0]))

  // ---- Katlanmış yangın hortumu (kabin altında üst üste katlar) + storz rakoru ----
  const katlar = []
  for (let i = 0; i < 5; i++) katlar.push(mesh(yb(0.4, 0.03, 0.15, 0.014), M.hortum, [KM + (i % 2 ? 0.006 : -0.006), KY0 + T + 0.016 + i * 0.031, -0.025]))
  ekle('hortum', ...katlar, mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.05, 16).rotateX(Math.PI / 2), M.alu, [KX0 + 0.08, KY0 + T + 0.016 + 4 * 0.031, 0.07]))

  // ---- Lans (askıda, yatay): storz, gövde, siyah tutamak, uç, açma kolu ----
  const LY = 0.88, LZ = -0.045, xSil = (x0, x1, r0, r1, m, y = LY) => mesh(new THREE.CylinderGeometry(r0, r1, x1 - x0, 16).rotateZ(Math.PI / 2), m, [(x0 + x1) / 2, y, LZ])
  ekle('lans', xSil(0.24, 0.28, 0.027, 0.027, M.alu), xSil(0.28, 0.36, 0.02, 0.019, M.alu), xSil(0.36, 0.44, 0.021, 0.021, M.siyah), xSil(0.44, 0.54, 0.018, 0.01, M.alu),
    mesh(yb(0.012, 0.05, 0.012, 0.004), M.siyah, [0.4, LY + 0.04, LZ], [0, 0, -0.5]))
  for (const x of [0.31, 0.49]) ekle(null, mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.06, 8).rotateX(Math.PI / 2), M.celik, [x, LY - 0.025, -KZ + 0.04]))

  // ---- Hidrant anahtarı (askıda, yatay): T tutamak, mil, beşgen lokma ----
  const AY = 0.72
  ekle('anahtar', mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.14, 10), M.celik, [0.24, AY, LZ]), xSil(0.24, 0.58, 0.008, 0.008, M.celik, AY),
    mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.045, 5).rotateZ(Math.PI / 2), M.celik, [0.6, AY, LZ]))
  for (const x of [0.34, 0.5]) ekle(null, mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.06, 8).rotateX(Math.PI / 2), M.celik, [x, AY - 0.016, -KZ + 0.04]))

  // ---- "HİDRANT" levhası (kabin üstünde iki kısa ayak) ----
  const levhaDoku = tuvalDoku(400, 130, (c, w, h) => {
    c.fillStyle = '#c62828'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20)
    c.fillStyle = '#ffffff'; c.font = '800 70px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HİDRANT', w / 2, h / 2 + 4)
  })
  for (const x of [KM - 0.12, KM + 0.12]) ekle(null, mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.07, 8), M.celik, [x, KY1 + 0.035, -0.03]))
  ekle('levha', mesh(yb(0.4, 0.13, 0.01, 0.004), M.sac, [KM, KY1 + 0.13, -0.03]),
    mesh(new THREE.PlaneGeometry(0.392, 0.124), new THREE.MeshStandardMaterial({ map: levhaDoku, roughness: 0.5 }), [KM, KY1 + 0.13, -0.0245]))
}

export default {
  ADLAR: MODEL_PARCALARI.hidrant, NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2, platform: { r: [1.15, 1.18], olcek: 0.7, z: true }, vurgu: { isik: '#6a0f0f' }, // olcek 0.7: platformun ön kenarı her açıda kadraja sığar
  // Noktanın ait olduğu ekipmanın ekseni: hidrant (x = HX) ya da kabin (x = KM); öbür yanındaki nokta arkada (taslaktaki kural). Kabinde derinlik ekseni
  // kabin ortası yerine arka sac (z = -0.1): askıdaki lans / anahtar ve levha (z < 0) önden bakınca önde sayılsın; taslağın hortum noktası aynı davranır
  arkada: (s, cam) => { const [ex, ez] = s.p.x < 0.1 ? [HX, 0] : [KM, -0.1]; return (s.p.x - ex) * (cam.position.x - ex) + (s.p.z - ez) * (cam.position.z - ez) < -0.02 }
}
