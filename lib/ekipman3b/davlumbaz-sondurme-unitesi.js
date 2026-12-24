// Davlumbaz söndürme ünitesi (mutfak ocağı üstü, ıslak kimyasallı; TS EN 17446) 3B bulgu görünümü (sahne: sahne.js).
// Model: x = duvar boyunca (ocak ve davlumbaz solda, tüp / mekanizma / çekme kolu sağda), y yukarı, z öne; ölçüler metre.
// Davlumbazın ön ve yan sacları saydam: içindeki filtre, nozul ve algılama hattı her açıdan görünür.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const DZ = -0.43 // duvarın ön yüzü
const HX = 0.85, HY0 = 1.9, HY1 = 2.4, HZ1 = 0.6 // davlumbaz: yarı genişlik, alt / üst yükseklik, ön kenar
const TX = 1.1, TZ = -0.3 // söndürücü tüp ekseni
const MX = 1.5, MY = 1.76, MZ = DZ + 0.14 // mekanizma kutusu (MZ = ön yüzü)
const EX = 1.85 // elle çekme kolu, talimat ve F sınıfı cihazın x'i
const NX = [-0.5, 0, 0.5] // nozulların x'i
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  davlumbaz: [-0.6, HY0, HZ1 + 0.02], yag_filtresi: [-0.6, 2.16, -0.18], yag_haznesi: [0.72, 1.87, -0.27], kanal: [-0.12, 2.68, 0.005],
  nozul: [-0.5, 1.99, 0.22], kanal_nozulu: [0.29, 2.6, -0.17], boru_hatti: [TX, 2.0, TZ + 0.02], algilama_teli: [-0.25, 2.14, 0.02], ergir_metal: [0, 2.1, 0.03],
  mekanizma_kutusu: [MX - 0.1, MY + 0.15, MZ + 0.005], sondurucu_tup: [TX, 1.02, TZ + 0.11], manometre: [TX, 1.56, TZ + 0.095], elle_cekme: [EX, 1.24, DZ + 0.09],
  gaz_vanasi: [1.42, 0.3, DZ + 0.15], elektrik_kesme: [1.58, 1.42, DZ + 0.08], talimat: [EX, 1.6, DZ + 0.01], f_sinifi_cihaz: [EX, 0.72, DZ + 0.175], pk_etiketi: [TX, 1.24, TZ + 0.115]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı) ----
const nozulCizim = (x, y) => `<path class="cz koyu" d="M${x - 5} ${y}h10v10h-10Z"/><path class="cz dolu" d="M${x - 5} ${y + 10}h10l5 12h-20Z"/>`
const CIZIM = {
  davlumbaz: `<rect class="cz koyu" x="40" y="8" width="20" height="18"/><path class="cz dolu" d="M22 26H78L90 58H10Z"/><rect class="cz koyu" x="8" y="58" width="84" height="8" rx="2"/>
    ${damla(30, 78)}${damla(48, 84)}${damla(68, 77)}<path class="kus" d="M24 50Q34 42 44 50T64 50T80 50" stroke-dasharray="3 2.5"/>`,
  yag_filtresi: `<rect class="cz dolu" x="18" y="14" width="64" height="72" rx="3"/>${[28, 39, 50, 61, 72].map(x => `<path class="cz" d="M${x} 22V78"/>`).join('')}
    <path class="kus" d="M24 34Q36 44 48 34T76 36M24 58Q38 68 52 57T76 60"/>${damla(40, 80)}${damla(60, 78)}`,
  yag_haznesi: `<path class="cz koyu" d="M8 22H92V32H8Z"/><path class="cz dolu" d="M24 42H76L70 78H30Z"/><path class="cz" d="M34 42V32M66 42V32"/>
    <path class="kus" d="M27 50Q38 44 50 50T73 50"/>${damla(22, 62)}${damla(78, 58)}${damla(80, 74)}`,
  kanal: `<path class="cz dolu" d="M30 6H70V94H30Z"/><path class="cz koyu" d="M24 44h52v8H24Z"/><rect class="cz" x="40" y="62" width="20" height="20" rx="2"/>
    <path class="kus" d="M34 10Q42 18 34 26T36 42M66 10Q58 20 66 28T64 42"/>`,
  nozul: `<path class="cz koyu" d="M6 16H94V24H6Z"/><path class="cz dolu" d="M44 24h12v16H44Z"/><path class="cz koyu" d="M38 40H62V52H38Z"/><path class="cz dolu" d="M38 52H62L70 72H30Z"/>
    <path class="kus" d="M30 72H70L64 82H36Z" stroke-dasharray="3 2.5"/><path class="kus" d="M42 88l16 8M58 88l-16 8"/>`,
  kanal_nozulu: `<path class="cz dolu" d="M44 6H88V94H44Z"/><path class="cz koyu" d="M8 46H44V54H8Z"/><path class="cz koyu" d="M38 40H48V60H38Z"/><path class="cz dolu" d="M48 44H58L68 36V64L58 56H48Z"/>
    <path class="kus" d="M70 38Q80 44 70 50T72 64"/>`,
  boru_hatti: `<path class="cz" d="M12 90V30Q12 22 20 22H92" stroke-width="7"/><path class="cz ince" d="M40 24V44M66 24V44"/>${nozulCizim(40, 44)}${nozulCizim(66, 44)}
    <path class="kus" d="M4 54H20M4 62H20"/>${damla(26, 62)}${damla(28, 74)}`,
  algilama_teli: `<rect class="cz koyu" x="8" y="30" width="8" height="26"/><rect class="cz koyu" x="84" y="30" width="8" height="26"/><path class="cz" d="M16 42H42"/><path class="cz" d="M66 42H84"/>
    <path class="kus" d="M42 42L48 50M66 42L60 52M46 40L52 46M62 38L58 46"/><path class="kus" d="M44 66l12 12M56 66l-12 12"/>`,
  ergir_metal: `<path class="cz" d="M4 50H26M74 50H96"/><circle class="cz" cx="30" cy="50" r="5"/><circle class="cz" cx="70" cy="50" r="5"/><rect class="cz dolu" x="26" y="38" width="48" height="24" rx="4"/>
    <text class="olcu" x="50" y="53">°C</text><path class="kus" d="M34 38Q40 30 48 36T66 38M34 62Q44 72 52 64T68 62"/>`,
  mekanizma_kutusu: `<rect class="cz dolu" x="20" y="12" width="60" height="76" rx="4"/><rect x="26" y="18" width="48" height="10" fill="#b71c1c"/><rect class="cz ak" x="34" y="36" width="32" height="16" rx="2"/>
    <path class="kus" d="M38 48L48 40"/><circle class="cz koyu" cx="50" cy="68" r="7"/><path class="kus" d="M72 62q8 0 8 10M68 78l14 0"/>`,
  sondurucu_tup: `<rect class="cz koyu" x="44" y="8" width="12" height="14"/><path class="cz dolu" d="M30 34Q30 22 50 22Q70 22 70 34V84Q70 92 50 92Q30 92 30 84Z"/><path class="cz" d="M26 44H74M26 74H74"/>
    <path class="kus" d="M38 54l6 6-5 6 8 6M56 52l6 5"/><circle class="kus dolu" cx="60" cy="66" r="2.4"/>`,
  manometre: `<circle class="cz ak" cx="50" cy="46" r="34"/><path d="M32 28A25 25 0 0 1 68 28" fill="none" stroke="#2e9d3a" stroke-width="6"/><path d="M25 48A25 25 0 0 1 32 28M68 28A25 25 0 0 1 75 48" fill="none" stroke="#d9a0a0" stroke-width="6"/>
    <path class="kus" d="M50 46L30 56" stroke-width="3.2"/><circle cx="50" cy="46" r="3.5" fill="#2b2f34"/><rect class="cz koyu" x="45" y="80" width="10" height="12"/>`,
  elle_cekme: `<rect x="22" y="14" width="56" height="70" rx="5" fill="#b71c1c" stroke="#2b2f34" stroke-width="2"/><path class="cz ak" d="M32 24H68V38H32Z"/><path class="cz koyu" d="M34 54H66V64H34Z"/><path class="cz" d="M50 46V54"/>
    <path class="kus" d="M12 70L88 30M14 88H86" stroke-dasharray="4 3"/>`,
  gaz_vanasi: `<path d="M4 58H96V70H4Z" fill="#f2c230" stroke="#2b2f34" stroke-width="2"/><rect class="cz koyu" x="34" y="50" width="32" height="28" rx="3"/><rect class="cz dolu" x="38" y="22" width="24" height="28" rx="3"/><path class="cz" d="M50 22V8"/>
    <path class="kus" d="M72 48q4-6 0-12M80 50q5-8 0-16M42 28l16 16M58 28l-16 16"/>`,
  elektrik_kesme: `<rect class="cz dolu" x="22" y="28" width="56" height="44" rx="4"/><path class="cz" d="M22 60H6M78 60H94"/><circle class="cz koyu" cx="34" cy="60" r="4"/><circle class="cz koyu" cx="66" cy="60" r="4"/>
    <path class="kus" d="M36 57L58 40"/><path class="kus" d="M54 8L44 20H54L46 30"/>`,
  talimat: `<rect class="cz ak" x="22" y="10" width="56" height="80" rx="3"/><rect x="22" y="10" width="56" height="16" fill="#b71c1c"/><path class="cz ince" d="M30 38H70M30 48H70M30 58H62M30 68H70"/>
    <path class="kus" d="M78 66L62 90M26 30L74 80" stroke-dasharray="4 3"/>`,
  f_sinifi_cihaz: `<path d="M34 34Q34 26 50 26Q66 26 66 34V88H34Z" fill="#c62828" stroke="#2b2f34" stroke-width="2"/><path class="cz koyu" d="M44 14H70V20H56V26H44Z"/><path class="cz" d="M44 20Q22 24 26 60"/>
    <rect class="cz ak" x="40" y="46" width="20" height="20" rx="2"/><text class="olcu" x="50" y="60">F</text><path class="kus" d="M72 40l14 14M86 40l-14 14"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (paslanmaz davlumbaz ve ocak, kırmızı ikaz parçaları, sarı gaz borusu) ----
const malzemeler = mat => ({
  duvar: mat('#e6e3da', 0, 0.9), celik: mat('#c3c8cd', 0.75, 0.34), koyuCelik: mat('#8d949b', 0.7, 0.4), filtre: mat('#a4abb2', 0.8, 0.35), siyah: mat('#1f2226', 0.2, 0.6),
  sac: mat('#cfd8df', 0.3, 0.15, { transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }), krom: mat('#dfe3e8', 1, 0.15), boru: mat('#7d858d', 0.75, 0.35),
  pirinc: mat('#c99a35', 1, 0.28), kapak: mat('#e07b1a', 0.1, 0.5), tel: mat('#4a5057', 0.6, 0.4), kirmizi: mat('#c62828', 0.2, 0.4, { emissive: '#010000' }), // iz ışık: seçilince vurgu ışığı alır
  tup: mat('#d3d7db', 0.85, 0.25), sari: mat('#f2c230', 0.15, 0.45), pano: mat('#d5d9dd', 0.3, 0.45), yag: mat('#b98a2c', 0.1, 0.25), beyaz: mat('#f4f5f6', 0, 0.5)
})

const ys = (r, y0, y1, x, z, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, y1 - y0, n), m, [x, (y0 + y1) / 2, z])
const zs = (r, z0, z1, x, y, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, z1 - z0, n).rotateX(Math.PI / 2), m, [x, y, (z0 + z1) / 2])
const kutu = (w, h, d, m, p, don) => mesh(yb(w, h, d, Math.min(0.012, Math.min(w, h, d) * 0.3)), m, p, don)
// Noktalardan geçen boru (köşelerde küre dirsek)
const hat = (r, m, ...n) => n.slice(1).flatMap((p, i) => [cubuk(n[i], p, r, m), ...(i < n.length - 2 ? [mesh(new THREE.SphereGeometry(r * 1.15, 12, 8), m, p)] : [])])
const levha = (w, h, doku, p) => mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.55 }), p)

function modelKur(model, ekle, M) {
  // ---- Duvar: tek yüzlü (arkadan bakınca görünmez, donanımın önünü kapatmaz); kenarları ince çerçeve ----
  const [D0, D1, DH] = [-1, 2.05, 2.55]
  ekle(null, mesh(new THREE.PlaneGeometry(D1 - D0, DH), M.duvar, [(D0 + D1) / 2, DH / 2, DZ]),
    ...[[D0, 0, D0, DH], [D0, DH, D1, DH], [D1, DH, D1, 0], [D0, 0.01, D1, 0.01]].map(([a, b, c, d]) => cubuk([a, b, DZ - 0.02], [c, d, DZ - 0.02], 0.02, M.duvar, true)))

  // ---- Pişirme hattı: fritöz (sol), dört gözlü ocak (orta), ızgara (sağ) ----
  const OY = 0.85
  for (const x of [-0.68, 0.68]) for (const z of [-0.3, 0.32]) ekle(null, ys(0.025, 0, 0.12, x, z, M.koyuCelik, 12))
  for (const [x, w] of [[-0.51, 0.42], [0, 0.58], [0.51, 0.42]]) {
    ekle(null, kutu(w, OY - 0.12, 0.76, M.celik, [x, (OY + 0.12) / 2, 0.02]), kutu(w - 0.02, 0.1, 0.012, M.koyuCelik, [x, OY - 0.08, 0.405]),
      kutu(w - 0.06, 0.42, 0.015, M.celik, [x, 0.4, 0.405]), cubuk([x - w / 2 + 0.07, 0.65, 0.435], [x + w / 2 - 0.07, 0.65, 0.435], 0.01, M.krom))
    for (let i = 0, n = w > 0.5 ? 4 : 2; i < n; i++) ekle(null, zs(0.02, 0.41, 0.435, x + (i - (n - 1) / 2) * 0.12, OY - 0.08, M.siyah, 16))
  }
  for (const x of [-0.6, -0.42]) ekle(null, kutu(0.15, 0.012, 0.46, M.siyah, [x, OY + 0.002, 0.02]), kutu(0.13, 0.008, 0.44, M.yag, [x, OY + 0.006, 0.02]),
    kutu(0.12, 0.05, 0.26, M.filtre, [x, OY + 0.03, -0.04]), cubuk([x, OY + 0.05, 0.09], [x, OY + 0.13, 0.36], 0.009, M.siyah))
  for (const x of [-0.14, 0.14]) for (const z of [-0.16, 0.2]) {
    ekle(null, ys(0.06, OY, OY + 0.015, x, z, M.siyah, 24))
    for (const a of [0, 1]) ekle(null, kutu(a ? 0.012 : 0.22, 0.012, a ? 0.22 : 0.012, M.siyah, [x, OY + 0.028, z]))
  }
  ekle(null, ys(0.1, OY + 0.035, OY + 0.18, 0.14, -0.16, M.krom, 32), ys(0.104, OY + 0.18, OY + 0.19, 0.14, -0.16, M.celik, 32), ys(0.014, OY + 0.19, OY + 0.215, 0.14, -0.16, M.siyah, 12)) // tencere
  ekle(null, kutu(0.36, 0.02, 0.56, M.siyah, [0.51, OY + 0.01, 0]), kutu(0.38, 0.06, 0.012, M.celik, [0.51, OY + 0.03, -0.29]))

  // ---- Davlumbaz: üst ve arka sac, köşe profilleri, alt oluk; ön ve yan saclar saydam ----
  const zo = (DZ + HZ1) / 2, dz = HZ1 - DZ, dh = HY1 - HY0, hy = (HY0 + HY1) / 2
  const k = [[-HX, DZ + 0.012], [HX, DZ + 0.012], [HX, HZ1], [-HX, HZ1]]
  const ust = kutu(HX * 2, 0.018, dz, M.celik, [0, HY1, zo])
  ekle('davlumbaz', ust, kutu(HX * 2, dh, 0.012, M.celik, [0, hy, DZ + 0.008]),
    ...k.map(([x, z]) => cubuk([x, HY0, z], [x, HY1, z], 0.014, M.celik, true)),
    ...k.map(([x, z], i) => cubuk([x, HY0, z], [k[(i + 1) % 4][0], HY0, k[(i + 1) % 4][1]], 0.024, M.celik, true)),
    mesh(new THREE.PlaneGeometry(HX * 2, dh), M.sac, [0, hy, HZ1]), ...[-HX, HX].map(x => mesh(new THREE.PlaneGeometry(dz, dh), M.sac, [x, hy, zo], [0, Math.PI / 2, 0])))
  ust.castShadow = false // geniş düz sacda kendi gölgesi halka halka iz yapıyordu

  // ---- Yağ filtreleri: dört labirent kaset, altı duvardaki oluğa eğimli; oluk ucunda yağ haznesi ----
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Group()
    f.position.set(-0.6 + i * 0.4, 2.17, -0.21); f.rotation.x = rad(39)
    f.add(kutu(0.385, 0.48, 0.02, M.koyuCelik, [0, 0, -0.008]), ...[-0.18, 0.18].map(x => kutu(0.025, 0.48, 0.035, M.filtre, [x, 0, 0])), ...[-0.228, 0.228].map(y => kutu(0.385, 0.025, 0.035, M.filtre, [0, y, 0])))
    for (let j = -3; j <= 3; j++) f.add(kutu(0.026, 0.44, 0.02, M.filtre, [j * 0.046, 0, 0.008]))
    f.add(cubuk([-0.04, -0.17, 0.04], [0.04, -0.17, 0.04], 0.005, M.krom), ...[-0.04, 0.04].map(x => cubuk([x, -0.17, 0.015], [x, -0.17, 0.04], 0.005, M.krom)))
    ekle('yag_filtresi', f)
  }
  ekle(null, kutu(HX * 2 - 0.04, 0.03, 0.09, M.koyuCelik, [0, 1.95, -0.37]))
  ekle('yag_haznesi', kutu(0.18, 0.09, 0.11, M.krom, [0.72, 1.87, -0.33]), kutu(0.2, 0.012, 0.13, M.krom, [0.72, 1.918, -0.33]), cubuk([0.67, 1.88, -0.262], [0.77, 1.88, -0.262], 0.006, M.siyah))

  // ---- Egzoz kanalı: davlumbazdan yukarı, flanşlı, temizlik kapaklı ----
  const KZ = -0.17
  ekle('kanal', kutu(0.5, 0.48, 0.34, M.celik, [0, HY1 + 0.25, KZ]), ...[HY1 + 0.02, HY1 + 0.48].map(y => kutu(0.56, 0.02, 0.4, M.koyuCelik, [0, y, KZ])),
    kutu(0.2, 0.18, 0.012, M.koyuCelik, [-0.08, HY1 + 0.26, KZ + 0.174]), ...[-0.15, -0.01].map(x => zs(0.012, KZ + 0.18, KZ + 0.195, x, HY1 + 0.26, M.siyah, 12)))

  // ---- Boşaltma borusu: tüp vanasından davlumbaza; ocak nozullarına iniş, kanal nozuluna çıkış ----
  const BY = 2.28, BZ = 0.2
  ekle('boru_hatti', ...hat(0.016, M.boru, [TX, 1.62, TZ], [TX, BY, TZ], [0.95, BY, TZ], [0.95, BY, BZ], [-0.5, BY, BZ]), ...NX.map(x => cubuk([x, BY, BZ], [x, 2.05, BZ], 0.013, M.boru)),
    ...hat(0.013, M.boru, [0.36, BY, BZ], [0.36, 2.6, BZ], [0.36, 2.6, KZ], [0.3, 2.6, KZ]))
  for (const x of NX) ekle('nozul', ys(0.026, 2.02, 2.055, x, BZ, M.pirinc, 6), mesh(new THREE.CylinderGeometry(0.018, 0.036, 0.05, 20), M.pirinc, [x, 1.996, BZ]), ys(0.038, 1.958, 1.972, x, BZ, M.kapak, 20))
  ekle('kanal_nozulu', mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.045, 6).rotateZ(Math.PI / 2), M.pirinc, [0.285, 2.6, KZ]), kutu(0.012, 0.09, 0.09, M.kapak, [0.257, 2.6, KZ]))

  // ---- Algılama hattı: mekanizma kutusundan çelik boru içinde gelir, davlumbazda makaralı tel; tel üstünde ergir metaller ----
  const AY = 2.13, AZ = 0.02
  ekle(null, ...hat(0.009, M.krom, [MX, MY + 0.21, DZ + 0.05], [MX, AY, DZ + 0.05], [0.9, AY, DZ + 0.05], [0.9, AY, AZ], [HX, AY, AZ]))
  ekle('algilama_teli', cubuk([HX, AY, AZ], [-HX + 0.02, AY, AZ], 0.0055, M.tel), ...[-0.78, -0.25, 0.25, 0.78].flatMap(x => [cubuk([x, AY - 0.01, AZ], [x, HY1, AZ], 0.007, M.koyuCelik), zs(0.024, AZ - 0.012, AZ + 0.012, x, AY - 0.008, M.koyuCelik, 16)]))
  for (const x of NX) ekle('ergir_metal', kutu(0.1, 0.042, 0.008, M.kirmizi, [x, AY - 0.022, AZ + 0.012]), ...[-0.036, 0.036].map(d => mesh(new THREE.TorusGeometry(0.012, 0.0035, 6, 14), M.pirinc, [x + d, AY - 0.006, AZ + 0.016])))

  // ---- Mekanizma kutusu: kapağında KURULU / BOŞALDI göstergesi; tüpe tetik hattı ----
  const kapak = tuvalDoku(256, 336, (c, w, h) => {
    c.fillStyle = '#dde0e3'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a5abb1'; c.lineWidth = 5; c.strokeRect(6, 6, w - 12, h - 12)
    c.fillStyle = '#b71c1c'; c.fillRect(16, 16, w - 32, 72); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'
    c.font = '800 24px Segoe UI, Arial'; c.fillText('DAVLUMBAZ', w / 2, 39); c.font = '700 18px Segoe UI, Arial'; c.fillText('SÖNDÜRME SİSTEMİ', w / 2, 67)
    c.fillStyle = '#ffffff'; c.fillRect(48, 118, 160, 66); c.strokeStyle = '#2b2f34'; c.lineWidth = 4; c.strokeRect(48, 118, 160, 66)
    c.fillStyle = '#2e9d3a'; c.fillRect(56, 126, 72, 50); c.fillStyle = '#c9cdd2'; c.fillRect(128, 126, 72, 50)
    c.fillStyle = '#ffffff'; c.font = '800 14px Segoe UI, Arial'; c.fillText('KURULU', 92, 151); c.fillStyle = '#6b7178'; c.fillText('BOŞALDI', 164, 151)
    c.fillStyle = '#2b2f34'; c.font = '600 15px Segoe UI, Arial'; c.fillText('Yetkisiz açmayınız', w / 2, 300)
  })
  ekle('mekanizma_kutusu', kutu(0.32, 0.42, 0.13, M.pano, [MX, MY, DZ + 0.066]), levha(0.305, 0.4, kapak, [MX, MY, MZ - 0.006]), zs(0.016, MZ - 0.008, MZ + 0.012, MX, MY - 0.07, M.krom, 16), kutu(0.006, 0.02, 0.006, M.siyah, [MX, MY - 0.07, MZ + 0.012]))
  ekle(null, ...hat(0.007, M.krom, [MX - 0.16, 1.68, DZ + 0.06], [1.22, 1.68, DZ + 0.06], [1.22, 1.56, TZ], [TX + 0.03, 1.56, TZ]))

  // ---- Söndürücü tüp: paslanmaz gövde, kelepçeler, vana; manometre ibresi yeşil alanda ----
  const kubbe = (y, ters) => mesh(new THREE.SphereGeometry(0.11, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, ters ? -0.45 : 0.45, 1), M.tup, [TX, y, TZ])
  ekle('sondurucu_tup', ys(0.11, 0.98, 1.43, TX, TZ, M.tup, 36), kubbe(1.43, false), kubbe(0.98, true), ys(0.03, 1.47, 1.5, TX, TZ, M.koyuCelik, 16), kutu(0.07, 0.13, 0.07, M.pirinc, [TX, 1.56, TZ]))
  for (const y of [1.06, 1.38]) ekle(null, mesh(new THREE.CylinderGeometry(0.1135, 0.1135, 0.028, 36, 1, true), M.koyuCelik, [TX, y, TZ]), kutu(0.26, 0.028, 0.02, M.koyuCelik, [TX, y, DZ + 0.011]))
  const kadran = tuvalDoku(192, 192, (c, w) => {
    const m = w / 2; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m, m, 95, 0, Math.PI * 2); c.fill(); c.lineWidth = 18
    for (const [a, b, r] of [[-210, -120, '#d32f2f'], [-120, -60, '#2e9d3a'], [-60, 30, '#d32f2f']]) { c.strokeStyle = r; c.beginPath(); c.arc(m, m, 72, rad(a), rad(b)); c.stroke() }
    c.strokeStyle = '#1f2328'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(m, m + 14); c.lineTo(m, m - 66); c.stroke(); c.fillStyle = '#1f2328'; c.beginPath(); c.arc(m, m, 10, 0, Math.PI * 2); c.fill()
    c.font = '700 22px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('bar', m, m + 52)
  })
  ekle('manometre', zs(0.012, TZ + 0.03, TZ + 0.065, TX, 1.56, M.pirinc, 10), zs(0.042, TZ + 0.063, TZ + 0.088, TX, 1.56, M.siyah, 28), mesh(new THREE.TorusGeometry(0.04, 0.004, 8, 32), M.krom, [TX, 1.56, TZ + 0.089]),
    mesh(new THREE.CircleGeometry(0.038, 32), new THREE.MeshStandardMaterial({ map: kadran, roughness: 0.4 }), [TX, 1.56, TZ + 0.0895]))
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.05, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [TX, 1.22, TZ + 0.114]))

  // ---- Elektrik kesme (mikro şalter) kutusu ----
  ekle('elektrik_kesme', kutu(0.13, 0.11, 0.07, M.beyaz, [1.58, 1.42, DZ + 0.036]), kutu(0.05, 0.03, 0.012, M.siyah, [1.58, 1.42, DZ + 0.074]), ys(0.009, 1.475, 1.56, 1.58, DZ + 0.04, M.siyah, 10))

  // ---- Elle çekme kolu: çıkış yolunda, kablosu boru içinde mekanizma kutusuna ----
  const cekDoku = tuvalDoku(192, 96, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#b71c1c'; c.textAlign = 'center'; c.textBaseline = 'middle'
    c.font = '800 28px Segoe UI, Arial'; c.fillText('YANGINDA', w / 2, 30); c.font = '800 30px Segoe UI, Arial'; c.fillText('ÇEKİNİZ', w / 2, 66)
  })
  ekle('elle_cekme', kutu(0.16, 0.2, 0.05, M.kirmizi, [EX, 1.26, DZ + 0.026]), levha(0.13, 0.065, cekDoku, [EX, 1.315, DZ + 0.052]),
    cubuk([EX - 0.05, 1.215, DZ + 0.085], [EX + 0.05, 1.215, DZ + 0.085], 0.011, M.siyah), cubuk([EX, 1.215, DZ + 0.05], [EX, 1.215, DZ + 0.085], 0.008, M.krom))
  ekle(null, ...hat(0.008, M.krom, [EX - 0.08, 1.28, DZ + 0.025], [1.7, 1.28, DZ + 0.025], [1.7, 1.7, DZ + 0.025], [MX + 0.16, 1.7, DZ + 0.025]))

  // ---- Kullanma talimatı levhası ----
  const talimat = tuvalDoku(256, 340, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#b71c1c'; c.fillRect(0, 0, w, 66); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'
    c.font = '800 25px Segoe UI, Arial'; c.fillText('YANGIN ANINDA', w / 2, 34); c.textAlign = 'left'; c.fillStyle = '#2b2f34'; c.font = '700 20px Segoe UI, Arial'
    ;['1. Kolu çekin', '2. Gazı kapatın', '3. Fanı durdurmayın', '4. Su dökmeyin', '5. 112’yi arayın'].forEach((t, i) => c.fillText(t, 20, 100 + i * 48))
    c.strokeStyle = '#b71c1c'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
  })
  ekle('talimat', kutu(0.23, 0.3, 0.008, M.beyaz, [EX, 1.6, DZ + 0.004]), levha(0.222, 0.292, talimat, [EX, 1.6, DZ + 0.0095]))

  // ---- Gaz hattı ve kesme vanası: mekanizma kutusundan gelen kabloyla kapanır ----
  const GY = 0.3, GZ = DZ + 0.08
  ekle(null, cubuk([2.03, GY, GZ], [0.72, GY, GZ], 0.02, M.sari), ...[0.95, 1.9].map(x => kutu(0.02, 0.06, 0.08, M.koyuCelik, [x, GY, DZ + 0.04])), ...hat(0.007, M.krom, [1.42, MY - 0.21, DZ + 0.06], [1.42, 0.5, DZ + 0.06]))
  ekle('gaz_vanasi', mesh(yb(0.13, 0.1, 0.1, 0.018), M.pirinc, [1.42, GY, GZ + 0.01]), ...[1.34, 1.5].map(x => mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.04, 6).rotateZ(Math.PI / 2), M.pirinc, [x, GY, GZ])),
    ys(0.018, GY + 0.04, GY + 0.09, 1.42, GZ, M.krom, 12), kutu(0.1, 0.12, 0.09, M.kirmizi, [1.42, GY + 0.145, GZ]))

  // ---- F sınıfı taşınabilir söndürme cihazı: duvar askısında ----
  const FZ = DZ + 0.095, FR = 0.075
  const fDoku = tuvalDoku(128, 160, (c, w, h) => { c.fillStyle = '#f2c230'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '900 84px Segoe UI, Arial'; c.fillText('F', w / 2, 92); c.font = '800 24px Segoe UI, Arial'; c.fillText('SINIFI', w / 2, 134) })
  ekle('f_sinifi_cihaz', ys(FR, 0.52, 0.9, EX, FZ, M.kirmizi, 32), mesh(new THREE.SphereGeometry(FR, 28, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1), M.kirmizi, [EX, 0.9, FZ]), ys(FR * 0.96, 0.505, 0.52, EX, FZ, M.siyah, 32),
    ys(0.02, 0.935, 0.98, EX, FZ, M.pirinc, 12), kutu(0.03, 0.014, 0.12, M.siyah, [EX, 0.985, FZ + 0.03]), kutu(0.03, 0.012, 0.12, M.siyah, [EX, 1.012, FZ + 0.035], [-0.2, 0, 0]), levha(0.075, 0.095, fDoku, [EX, 0.72, FZ + FR + 0.004]),
    ...hat(0.009, M.siyah, [EX, 0.96, FZ], [EX - 0.07, 0.94, FZ], [EX - 0.095, 0.86, FZ], [EX - 0.095, 0.62, FZ]))
  ekle(null, kutu(0.05, 0.08, 0.03, M.koyuCelik, [EX, 0.93, DZ + 0.015]))
}

export default {
  ADLAR: MODEL_PARCALARI['davlumbaz-sondurme-unitesi'], NOKTA, CIZIM, malzemeler, modelKur, arkada: yonArkasi({ kanal_nozulu: [1, 0, 0] }),
  golgeKutusu: 3.2, platform: { r: [1.75, 1.78], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' }
}
