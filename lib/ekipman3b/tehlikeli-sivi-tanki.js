// Tehlikeli sıvı tankı (dikey PE asit tankı, sızıntı havuzu içinde; pompa, dolum ağzı, göz duşu ve dökülme kiti ile) 3B bulgu görünümü (sahne: sahne.js).
// Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\tehlikeli-sivi-tanki-bulgu-3b.html.
// Model: tank ekseni dikey (TX, TZ), önü +z (çıkış vanası, GHS etiketi, havuz drenaj vanası); havuzun solunda göz duşu, sağında dolum ağzı ve dökülme kiti;
// altta beton zemin; y yukarı; ölçüler metre.
// Taslaktan farkı: model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): havuz duvarı çatlaksız, kaplama sağlam,
// çıkış flanşında kristal ve zeminde leke yok, drenaj vanasının kolu kapalı ve asma kilidi takılı, nefeslik kafesi paslanmaz, seviye hortumu berrak,
// göz duşu nozullarında toz kapakları var.
// Taslaktaki tür ayarları korunur: ilk açı önden-sağdan 30°, beton zemin kadraja dahil (modelin parçası: her açıda sığar), arka kuralı noktanın yüzüne göre, seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Tank: eksen (TX, TZ), yarıçap, taban / silindirik gövde üstü yüksekliği, üst bombe yüksekliği
const TX = -0.3, TZ = -0.3, R = 1.1, TB = 0.18, TT = 2.8, DH = 0.24
// Sızıntı havuzu: dış yüzler x ±HX, z ±HZ; duvar yüksekliği HH, kalınlığı HK; iç yüzler IX, IZ
const HX = 1.9, HZ = 1.9, HH = 0.55, HK = 0.14, IX = HX - HK, IZ = HZ - HK
const rad = THREE.MathUtils.degToRad
// Tank çevresinde nokta: aci = önden (+z) sağa (+x) derece, r = eksenden uzaklık; yonu: o noktanın baktığı yüz
const C = (aci, y, r) => [TX + r * Math.sin(rad(aci)), y, TZ + r * Math.cos(rad(aci))]
const yonu = aci => [Math.sin(rad(aci)), 0, Math.cos(rad(aci))]
// Tank çevresinde aci kadar döndürülmüş yerel düzlemde nokta (lx yana, lz eksenden dışarı); p'den n yönünde r kadar ötesi (yüzeydeki nokta)
const Y = (aci, lx, y, lz) => { const a = rad(aci); return [TX + lx * Math.cos(a) + lz * Math.sin(a), y, TZ - lx * Math.sin(a) + lz * Math.cos(a)] }
const ote = (p, n, r) => p.map((v, i) => v + n[i] * r)
const kubbe = r => TT + DH * Math.sqrt(Math.max(0, 1 - (r / R) ** 2)) // üst bombenin r uzaklıktaki yüksekliği
const [NX, , NZ] = C(-120, 0, 0.5) // nefeslik
const [MX, , MZ] = C(30, 0, 0.45) // manhol
const DVX = -1.1 // drenaj vanası (ön duvar)
const GX = -2.4, GZ = 1.0 // göz duşu istasyonu
const FX = HX + 0.35, FZ = C(75, 0, R + 0.2)[2] // dolum hattının havuz dışındaki inişi
const LZ = R + 0.2 // merdiven raylarının eksenden uzaklığı

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). Taslaktakiler parçanın yüzeyine taşındı (taslakta bazıları gövdenin ortasındaydı).
const NOKTA = {
  drenaj_vanasi: [DVX, 0.1724, HZ + 0.1724], cikis_vanasi: [TX, 0.4215, TZ + R + 0.312], nefeslik: [NX + 0.07, TT + 0.612, NZ],
  seviye_gostergesi: C(-40, 1.6, R + 0.131), goz_dusu: [GX + 0.05, 1.043, GZ + 0.33], sizinti_havuzu: [0.7, 0.3, HZ + 0.001],
  tank: C(-25, 2.2, R), manhol: [MX, TT + 0.361, MZ + 0.2], merdiven: ote(Y(-100, 0.22, 1.6, LZ), yonu(-45), 0.02), pompa: [0.46, 0.55, 1.366],
  tasma_borusu: ote(C(120, 1.5, R + 0.22), yonu(60), 0.032), dolum_agzi: [FX + 0.235, 0.98, FZ + 0.0555], ghs_etiketi: C(0, 1.85, R + 0.005),
  dokulme_kiti: [HX + 0.65, 0.45, -0.799], topraklama: C(-65, 0.3, R + 0.035), pk_etiketi: C(-14, 1.12, R + 0.006)
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada. Çıkış vanası, nefeslik, seviye göstergesi ve göz duşu taslaktan.
// Dolum ağzı ve dökülme kiti yönü sağa eğik: soldan bakınca tankın arkasında kalırlar.
const YON = {
  cikis_vanasi: [0, 0.3, 1], nefeslik: [0, 1, 0], seviye_gostergesi: yonu(-40), goz_dusu: [0, 0.4, 1], drenaj_vanasi: [0, 0.7, 0.7], tank: yonu(-25), manhol: [0, 1, 0],
  merdiven: yonu(-45), tasma_borusu: yonu(60), dolum_agzi: [0.5, 0, 1], dokulme_kiti: [0.5, 0, 1], topraklama: yonu(-65), pk_etiketi: yonu(-14)
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const capraz = (x, y, s = 8) => `<path class="kus" d="M${x - s / 2} ${y - s / 2}l${s} ${s}M${x + s / 2} ${y - s / 2}l${-s} ${s}"/>`
const kalinBoru = (d, renk) => `<path d="${d}" fill="none" stroke="#2b2f34" stroke-width="10" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${renk}" stroke-width="6" stroke-linejoin="round"/>`
const CIZIM = {
  tank: `<path class="cz dolu" d="M28 24Q50 14 72 24V84Q72 88 68 88H32Q28 88 28 84Z"/><path class="cz kesik" d="M28 42H72M28 64H72"/><rect class="cz koyu" x="44" y="12" width="12" height="7"/>
    <path class="kus" d="M38 88L42 78L37 71L41 62"/>${damla(47, 94)}`,
  sizinti_havuzu: `<path class="cz ince" d="M4 82H96"/><path class="cz koyu" d="M10 52H20V74H80V52H90V82H10Z"/><rect class="cz dolu" x="32" y="20" width="36" height="54" rx="3"/>
    <path class="kus" d="M85 52L88 60L83 67L87 75L84 82"/><path class="kus" d="M22 71H40" stroke-dasharray="3 2.5"/>`,
  nefeslik: `<path class="cz ince" d="M8 92H92"/>${kalinBoru('M50 92V20Q50 12 42 12H34Q27 12 27 20V28', '#e5e7ea')}<rect class="cz koyu" x="38" y="42" width="24" height="22" rx="2"/><path class="cz ince" d="M43 46V60M50 46V60M57 46V60"/>
    <rect class="cz" x="20" y="28" width="14" height="9" fill="#fff"/><path class="cz ince" d="M23 28V37M27 28V37M31 28V37"/><circle class="kus" cx="27" cy="33" r="10" stroke-dasharray="3 2.5"/>${capraz(27, 33, 6)}`,
  manhol: `<circle class="cz dolu" cx="50" cy="50" r="34"/><circle class="cz ince" cx="50" cy="50" r="25"/>
    ${Array.from({ length: 8 }, (_, k) => { const x = 50 + 30 * Math.sin(k * Math.PI / 4), y = 50 - 30 * Math.cos(k * Math.PI / 4); return k === 3 ? `<circle class="kus" cx="${x}" cy="${y}" r="4" stroke-dasharray="2 1.6"/>` : `<circle cx="${x}" cy="${y}" r="2.6" fill="#2b2f34"/>` }).join('')}
    <path class="cz" d="M38 50Q50 38 62 50"/>`,
  seviye_gostergesi: `<rect class="cz dolu" x="8" y="10" width="34" height="80"/><path class="cz" d="M42 18H62M42 82H62"/><rect class="cz" x="58" y="18" width="8" height="64" fill="#e9e5d3"/>
    <circle cx="62" cy="46" r="3.6" fill="#ff7a1a" stroke="#2b2f34" stroke-width="1.2"/><path class="cz ince" d="M72 26H78M72 38H78M72 50H78M72 62H78M72 74H78"/>
    <path class="kus" d="M58 28L66 34M58 38L66 44M58 50L66 56M58 60L66 66M58 70L66 76"/><text class="olcu k" x="86" y="18">?</text>`,
  dolum_agzi: `<path class="cz ince" d="M4 92H96"/>${kalinBoru('M12 8V34Q12 46 24 46H36', '#e5e7ea')}<rect class="cz koyu" x="36" y="36" width="20" height="20" rx="2"/><rect class="cz" x="56" y="33" width="14" height="26" rx="3" fill="#3a3d42"/>
    <rect class="cz" x="68" y="58" width="10" height="9" rx="1.5" fill="#d9b44a"/><rect class="cz" x="26" y="76" width="58" height="10" fill="#f6d65a"/>${damla(50, 66)}<path class="kus" d="M34 81H74" stroke-dasharray="3 2.5"/>`,
  cikis_vanasi: `<rect class="cz dolu" x="4" y="52" width="24" height="12"/><rect class="cz koyu" x="27" y="44" width="6" height="28"/><circle class="cz" cx="50" cy="58" r="13" fill="#cfd3d8"/>
    <rect class="cz koyu" x="67" y="44" width="6" height="28"/><rect class="cz dolu" x="72" y="52" width="24" height="12"/><path class="cz" d="M50 45V34"/><rect class="cz" x="47" y="28" width="34" height="6" rx="2" fill="#c62828"/>
    <path class="kus" d="M22 42L27 38L31 43M22 76L28 80L34 75"/>${damla(30, 86)}${damla(37, 94)}`,
  pompa: `<rect class="cz" x="6" y="76" width="88" height="12" fill="#dcdcd6"/><circle class="cz koyu" cx="26" cy="56" r="17"/><rect class="cz dolu" x="20" y="16" width="12" height="24"/>
    <rect class="cz dolu" x="43" y="50" width="11" height="12"/><rect class="cz" x="54" y="40" width="34" height="34" rx="4" fill="#9fb6ca"/><path class="cz ince" d="M61 44V70M68 44V70M75 44V70M82 44V70"/>
    <circle class="kus" cx="46" cy="56" r="9" stroke-dasharray="3 2.5"/>${damla(46, 72)}`,
  tasma_borusu: `<rect class="cz dolu" x="6" y="8" width="24" height="84"/>${kalinBoru('M30 22H60Q70 22 70 32V80', '#e5e7ea')}<path class="cz koyu" d="M52 92V84H90V92Z"/>
    <path class="kus" d="M56 34Q48 42 58 50" stroke-dasharray="3 2.5"/>${capraz(70, 88, 7)}`,
  drenaj_vanasi: `<path class="cz ince" d="M4 90H96"/><rect class="cz" x="8" y="20" width="18" height="70" fill="#dcdcd6"/><rect class="cz dolu" x="26" y="62" width="64" height="10"/><circle class="cz koyu" cx="56" cy="67" r="10"/>
    <path class="cz" d="M56 57V50"/><rect class="cz" x="54" y="45" width="32" height="5" rx="2" fill="#c62828"/>
    <rect class="kus" x="66" y="77" width="12" height="10" rx="2"/><path class="kus" d="M69 77V71Q72 65 76 69"/><path class="kus" d="M88 40L94 46M88 46L94 40" />`,
  ghs_etiketi: `<rect class="cz" x="8" y="18" width="84" height="64" rx="3" fill="#fff"/><path class="cz" d="M30 28L46 44L30 60L14 44Z" fill="#fff"/><path class="cz ince" d="M22 50H38M25 38V45M35 38V45"/>
    <path class="cz ince" d="M54 32H84M54 42H84M54 52H80M54 62H74M16 72H84"/><path class="kus" d="M14 80L30 22M32 80L50 22M52 80L70 22M70 80L86 26" stroke-dasharray="3 2.5"/>`,
  goz_dusu: `<path class="cz ince" d="M8 94H92"/><path d="M30 94V14H58" fill="none" stroke="#1e9b55" stroke-width="5"/><path class="cz dolu" d="M50 14L44 24H72L66 14Z"/><path class="cz ince" d="M60 24V46"/>
    <path d="M30 62H50" fill="none" stroke="#1e9b55" stroke-width="5"/><path class="cz dolu" d="M44 58Q60 76 76 58Z"/><path class="cz koyu" d="M53 52h5v6h-5zM62 52h5v6h-5z"/>
    <circle class="kus" cx="55.5" cy="48" r="4.5" stroke-dasharray="2 1.6"/><circle class="kus" cx="64.5" cy="48" r="4.5" stroke-dasharray="2 1.6"/>`,
  dokulme_kiti: `<path class="cz ince" d="M8 92H92"/><rect class="cz" x="22" y="12" width="56" height="78" rx="3" fill="#f6d65a"/><path class="cz ince" d="M50 12V90"/><rect class="cz" x="28" y="22" width="44" height="14" fill="#fff"/>
    <path class="cz" d="M45 54V64M55 54V64"/><rect class="kus" x="56" y="68" width="16" height="16" rx="2" stroke-dasharray="3 2.5"/>`,
  merdiven: `<path class="cz" d="M34 6V94M62 6V94"/><path class="cz ince" d="M34 20H62M34 32H62M34 44H62M34 68H62M34 80H62"/><path class="cz ince" d="M26 10Q48 0 70 10M26 28Q48 18 70 28"/>
    <path class="kus" d="M34 56H62" stroke-dasharray="3 2.5"/>`,
  topraklama: `<path class="cz ince" d="M6 70H94"/><rect class="cz" x="62" y="20" width="12" height="50" fill="#d9a06b"/><rect class="cz koyu" x="58" y="40" width="20" height="9"/>
    <path d="M10 14Q14 50 34 60Q40 63 46 66" fill="none" stroke="#2e8b3a" stroke-width="4.5" stroke-linecap="round"/><path d="M10 14Q14 50 34 60Q40 63 46 66" fill="none" stroke="#f2c200" stroke-width="4.5" stroke-dasharray="5 5"/>
    <circle class="kus" cx="53" cy="58" r="10" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// Tekrarlanan doku (tel kafes, kablo)
const tekrar = (d, x, y) => { d.wrapS = d.wrapT = THREE.RepeatWrapping; d.repeat.set(x, y); d.needsUpdate = true; return d }

// ---- Malzemeler (açık gri PE tank, beton havuz + aside dayanıklı kaplama, yeşil acil duş, sarı dökülme dolabı) ----
function malzemeler(mat) {
  const telDoku = tekrar(tuvalDoku(32, 32, (c, w) => { c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(0, 0, w, w) }), 8, 2)
  const kabloDoku = tekrar(tuvalDoku(32, 4, c => { c.fillStyle = '#2e8b3a'; c.fillRect(0, 0, 16, 4); c.fillStyle = '#f2c200'; c.fillRect(16, 0, 16, 4) }), 40, 1)
  return {
    tank: mat('#e9ebe6', 0, 0.5), kaburga: mat('#dcdfd9', 0, 0.5), manhol: mat('#7d848b', 0.2, 0.5), beton: mat('#c4c1b9', 0, 0.95), kaplama: mat('#8fa39a', 0.05, 0.45),
    celik: mat('#5b6168', 0.5, 0.5), paslanmaz: mat('#c3c8cd', 0.9, 0.3), boru: mat('#9aa3ab', 0.2, 0.5), vana: mat('#4a5563', 0.2, 0.5),
    kirmiziKol: mat('#c62828', 0.2, 0.45), siyah: mat('#1c1e21', 0.1, 0.6), krom: mat('#dfe3e8', 1, 0.15), motor: mat('#3f6c8f', 0.4, 0.45),
    yesil: mat('#1e9b55', 0.2, 0.45), sari: mat('#f2c200', 0.2, 0.5), turuncu: mat('#ff7a1a', 0.1, 0.5),
    hortum: mat('#eef5f7', 0, 0.15, { transparent: true, opacity: 0.45 }), bakir: mat('#c47a3e', 0.9, 0.3), kablo: mat('#ffffff', 0, 0.6, { map: kabloDoku }),
    cinko: mat('#b9bfc6', 0.9, 0.3), kilit: mat('#c9a13a', 0.9, 0.3), izgara: mat('#3a3d42', 0.6, 0.5), zemin: mat('#d6d4cd', 0, 0.95),
    tel: mat('#b9bfc6', 0.7, 0.4, { map: telDoku, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide })
  }
}
const dokuMat = (map, ek = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.5, ...ek })
const grup = ([x, y, z], don, ...nesneler) => { const g = new THREE.Group(); g.position.set(x, y, z); if (don) g.rotation.set(...don); g.add(...nesneler); return g }
// Köşeli hat: noktalar arası çubuk + köşelerde küre dirsek
function hat(noktalar, r, m) {
  const g = new THREE.Group()
  for (let k = 1; k < noktalar.length; k++) g.add(cubuk(noktalar[k - 1], noktalar[k], r, m))
  for (let k = 1; k < noktalar.length - 1; k++) g.add(mesh(new THREE.SphereGeometry(r * 1.25, 10, 8), m, noktalar[k]))
  return g
}
// Tank yüzeyine oturan eğri etiket (silindir dilimi; theta = aci, u soldan sağa)
const yuzey = (aci, y, w, h, m, r = R + 0.004) => mesh(new THREE.CylinderGeometry(r, r, h, 12, 1, true, rad(aci) - w / 2 / r, w / r), m, [TX, y, TZ])
// Flanş: eksene dik disk (eksen yon doğrultusunda)
const flans = (p, yon, r, m) => { const n = mesh(new THREE.CylinderGeometry(r, r, 0.025, 18), m, p); n.quaternion.setFromUnitVectors(V(0, 1, 0), V(...yon).normalize()); return n }

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; anahtarlı parçalara siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }

  // ---- Beton zemin ----
  ekle(null, mesh(yb(5.7, 0.06, 4.6, 0.02), M.zemin, [0, -0.03, 0.15]))

  // ---- Sızıntı havuzu: alçak beton duvarlar, iç yüzde aside dayanıklı kaplama ----
  ekle('sizinti_havuzu', mesh(yb(2 * HX, HH, HK, 0.015), M.beton, [0, HH / 2, IZ + HK / 2]), mesh(yb(2 * HX, HH, HK, 0.015), M.beton, [0, HH / 2, -IZ - HK / 2]),
    mesh(yb(HK, HH, 2 * IZ, 0.015), M.beton, [-IX - HK / 2, HH / 2, 0]), mesh(yb(HK, HH, 2 * IZ, 0.015), M.beton, [IX + HK / 2, HH / 2, 0]),
    mesh(new THREE.PlaneGeometry(2 * IX, 2 * IZ).rotateX(-Math.PI / 2), M.kaplama, [0, 0.015, 0]),
    mesh(new THREE.PlaneGeometry(2 * IX, HH - 0.02), M.kaplama, [0, HH / 2, IZ - 0.002], [0, Math.PI, 0]), mesh(new THREE.PlaneGeometry(2 * IX, HH - 0.02), M.kaplama, [0, HH / 2, -IZ + 0.002]),
    mesh(new THREE.PlaneGeometry(2 * IZ, HH - 0.02), M.kaplama, [-IX + 0.002, HH / 2, 0], [0, Math.PI / 2, 0]), mesh(new THREE.PlaneGeometry(2 * IZ, HH - 0.02), M.kaplama, [IX - 0.002, HH / 2, 0], [0, -Math.PI / 2, 0]))
  // Tank kaidesi (beton yastık)
  ekle(null, mesh(new THREE.CylinderGeometry(R + 0.12, R + 0.14, 0.15, 48), M.beton, [TX, 0.105, TZ]))

  // ---- Tank: dikey silindirik PE gövde (yuvarlatılmış taban, bombeli üst) tek Lathe; çevresel takviye kaburgaları ----
  const profil = [new THREE.Vector2(0, TB), new THREE.Vector2(R - 0.06, TB)]
  for (let i = 1; i <= 6; i++) { const t = i / 6 * Math.PI / 2; profil.push(new THREE.Vector2(R - 0.06 + 0.06 * Math.sin(t), TB + 0.06 - 0.06 * Math.cos(t))) }
  for (let i = 0; i <= 16; i++) { const t = i / 16 * Math.PI / 2; profil.push(new THREE.Vector2(R * Math.cos(t), TT + DH * Math.sin(t))) }
  ekle('tank', mesh(new THREE.LatheGeometry(profil, 64), M.tank, [TX, 0, TZ]),
    ...[0.65, 1.42, 2.45].map(y => mesh(new THREE.TorusGeometry(R + 0.005, 0.025, 6, 64).rotateX(Math.PI / 2), M.kaburga, [TX, y, TZ])))

  // ---- İnsan giriş (manhol) kapağı: tepede boğaz, cıvatalı kapak, tutamak ----
  ekle('manhol', mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.21, 32), M.kaburga, [MX, TT + 0.225, MZ]), mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.03, 32), M.manhol, [MX, TT + 0.345, MZ]),
    ...Array.from({ length: 8 }, (_, k) => mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.03, 6), M.paslanmaz, [MX + 0.295 * Math.sin(k * Math.PI / 4), TT + 0.37, MZ + 0.295 * Math.cos(k * Math.PI / 4)])),
    mesh(new THREE.TorusGeometry(0.08, 0.012, 6, 16, Math.PI), M.paslanmaz, [MX, TT + 0.36, MZ], [0, rad(30), 0]))

  // ---- Nefeslik: tepeden çıkan boru, flanşlı alev tutucu gövdesi, kuğu boynu dirsek, uçta paslanmaz tel kafes ----
  ekle('nefeslik', mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 18), M.paslanmaz, [NX, TT + 0.2, NZ]),
    hat([[NX, TT + 0.2, NZ], [NX, TT + 0.85, NZ], [NX - 0.22, TT + 0.85, NZ], [NX - 0.22, TT + 0.72, NZ]], 0.038, M.paslanmaz),
    mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.16, 20), M.celik, [NX, TT + 0.51, NZ]),
    ...[0.42, 0.6].map(y => mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.022, 20), M.celik, [NX, TT + y, NZ])),
    mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 16, 1, true), M.tel, [NX - 0.22, TT + 0.69, NZ]))

  // ---- Seviye göstergesi: dış şeffaf hortum (berrak) + şamandıra, ölçek şeridi; tepede dijital seviye transmitteri ----
  const olcekDoku = tuvalDoku(32, 1024, (c, w, h) => {
    c.fillStyle = '#f7f7f2'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f2328'
    for (let k = 0; k <= 20; k++) { const y = 20 + k / 20 * (h - 40); c.fillRect(0, y - 1.5, k % 5 ? 12 : 22, 3) }
    c.font = '700 18px Segoe UI, Arial'; c.textAlign = 'right'; for (let k = 0; k <= 4; k++) c.fillText(20 - k * 5, w - 1, 20 + k / 4 * (h - 40) + 20)
  })
  const ekranDoku = tuvalDoku(128, 64, (c, w, h) => { c.fillStyle = '#1d3b2a'; c.fillRect(0, 0, w, h); c.fillStyle = '#9ef0b4'; c.font = '700 36px Consolas, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('72 %', w / 2, h / 2 + 2) })
  const [SX, , SZ] = C(-40, 0, 0.75)
  ekle('seviye_gostergesi', cubuk(C(-40, 0.35, R + 0.1), C(-40, 2.75, R + 0.1), 0.022, M.hortum),
    ...[0.35, 2.75].map(y => cubuk(C(-40, y, R - 0.02), C(-40, y, R + 0.12), 0.018, M.boru)),
    mesh(new THREE.SphereGeometry(0.03, 12, 10), M.turuncu, C(-40, 1.8, R + 0.1)),
    ...[0.9, 1.6, 2.2].map(y => mesh(new THREE.TorusGeometry(0.026, 0.006, 6, 14).rotateX(Math.PI / 2), M.paslanmaz, C(-40, y, R + 0.1))),
    yuzey(-44.5, 1.55, 0.07, 2.3, dokuMat(olcekDoku)),
    mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 16), M.paslanmaz, [SX, kubbe(0.75) + 0.005, SZ]), cubuk([SX, kubbe(0.75), SZ], [SX, TT + 0.27, SZ], 0.018, M.paslanmaz),
    grup([SX, TT + 0.33, SZ], [0, rad(-40), 0], mesh(yb(0.15, 0.12, 0.1, 0.015), M.vana), mesh(new THREE.PlaneGeometry(0.1, 0.05), dokuMat(ekranDoku, { roughness: 0.3 }), [0, 0.01, 0.051])))

  // ---- Merdiven: dikey, sırt kafesli (tankın sol yanında) ----
  const merdiven = new THREE.Group(), MU = TT + 1.0
  for (const x of [-0.22, 0.22]) {
    merdiven.add(hat([[x, 0.02, LZ], [x, MU, LZ], [x, MU, R - 0.15], [x, kubbe(R - 0.15), R - 0.15]], 0.02, M.sari))
    for (const y of [0.8, 1.8, TT - 0.2]) merdiven.add(cubuk([x, y, R], [x, y, LZ], 0.014, M.sari))
  }
  for (let y = 0.3; y < MU - 0.1; y += 0.28) merdiven.add(cubuk([-0.22, y, LZ], [0.22, y, LZ], 0.013, M.sari))
  const KR0 = 0.38, KC = LZ + 0.3, KA0 = Math.atan2(-0.3, 0.22) // kafes halkası: raylardan geçen, tanka bakan tarafı açık yay
  for (const y of [2.2, 2.6, 3.0, 3.4, MU - 0.05]) merdiven.add(mesh(new THREE.TorusGeometry(KR0, 0.012, 6, 28, 2 * Math.PI - 2 * (Math.PI / 2 + KA0)).rotateZ(KA0).rotateX(Math.PI / 2), M.sari, [0, y, KC]))
  for (const t of [0, 45, 90, 135, 180]) merdiven.add(cubuk([KR0 * Math.cos(rad(t)), 2.2, KC + KR0 * Math.sin(rad(t))], [KR0 * Math.cos(rad(t)), MU - 0.05, KC + KR0 * Math.sin(rad(t))], 0.01, M.sari))
  merdiven.position.set(TX, 0, TZ); merdiven.rotation.y = rad(-100)
  ekle('merdiven', merdiven)

  // ---- Çıkış vanası (tank tabanı önde): nozul, flanşlar, küresel vana + kol ----
  const CV = C(0, 0.4, R + 0.24), YZ = [0, 0, 1]
  ekle('cikis_vanasi', cubuk(C(0, 0.4, R - 0.02), C(0, 0.4, R + 0.13), 0.035, M.boru), flans(C(0, 0.4, R + 0.13), YZ, 0.07, M.vana), flans(C(0, 0.4, R + 0.35), YZ, 0.07, M.vana),
    mesh(new THREE.SphereGeometry(0.075, 16, 12), M.vana, CV), cubuk(CV, [CV[0], 0.5, CV[2]], 0.012, M.krom), mesh(yb(0.03, 0.016, 0.24, 0.006), M.kirmiziKol, [CV[0], 0.505, CV[2] + 0.1]))
  // Emme borusu: vanadan pompaya
  ekle(null, hat([C(0, 0.4, R + 0.35), [TX, 0.4, 1.32], [0.03, 0.4, 1.32]], 0.035, M.boru))

  // ---- Pompa (havuz içinde beton kaide üstünde): salyangoz gövde, yatak, motor, soğutma kapağı; basma hattı havuz dışına ----
  ekle('pompa', mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 22).rotateZ(Math.PI / 2), M.vana, [0.1, 0.4, 1.32]), mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 14).rotateZ(Math.PI / 2), M.celik, [0.22, 0.4, 1.32]),
    mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.36, 22).rotateZ(Math.PI / 2), M.motor, [0.46, 0.4, 1.32]), mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 22).rotateZ(Math.PI / 2), M.siyah, [0.67, 0.4, 1.32]),
    mesh(yb(0.12, 0.08, 0.09, 0.01), M.motor, [0.46, 0.55, 1.32]), mesh(yb(0.62, 0.04, 0.24, 0.01), M.celik, [0.38, 0.29, 1.32]))
  ekle(null, mesh(yb(0.8, 0.24, 0.32, 0.02), M.beton, [0.36, 0.15, 1.32]),
    hat([[0.1, 0.53, 1.32], [0.1, 1.05, 1.32], [HX + 0.35, 1.05, 1.32], [HX + 0.35, 0.0, 1.32]], 0.03, M.boru), cubuk([HX + 0.35, 0, 1.2], [HX + 0.35, 0, 1.44], 0.02, M.celik))

  // ---- Taşma borusu: üst gövdeden çıkıp havuz tabanına inen boru ----
  ekle('tasma_borusu', flans(C(120, 2.62, R + 0.04), yonu(120), 0.06, M.vana), hat([C(120, 2.62, R - 0.02), C(120, 2.62, R + 0.22), C(120, 0.22, R + 0.22), C(120, 0.12, R + 0.32)], 0.032, M.boru))

  // ---- Dolum hattı (tank üstünden havuz dışına) + kilitli dolum ağzı: kamlok bağlantı, toz kapağı, asma kilit, damlama kabı ----
  ekle(null, hat([C(75, 2.6, R - 0.02), C(75, 2.6, R + 0.2), [FX, 2.6, FZ], [FX, 0.98, FZ], [FX + 0.12, 0.98, FZ]], 0.035, M.boru),
    cubuk([FX, 0, FZ - 0.12], [FX, 0.9, FZ - 0.12], 0.025, M.celik), mesh(yb(0.04, 0.05, 0.14, 0.008), M.celik, [FX, 0.9, FZ - 0.05]))
  ekle('dolum_agzi', mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.08, 16).rotateZ(Math.PI / 2), M.paslanmaz, [FX + 0.16, 0.98, FZ]),
    mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 16).rotateZ(Math.PI / 2), M.siyah, [FX + 0.225, 0.98, FZ]),
    ...[1, -1].map(s => mesh(yb(0.07, 0.012, 0.012, 0.004), M.paslanmaz, [FX + 0.18, 0.98, FZ + s * 0.055])),
    mesh(yb(0.045, 0.05, 0.022, 0.006), M.kilit, [FX + 0.235, 0.91, FZ]), mesh(new THREE.TorusGeometry(0.016, 0.005, 6, 14, Math.PI), M.krom, [FX + 0.235, 0.935, FZ]),
    mesh(yb(0.34, 0.07, 0.3, 0.01), M.sari, [FX + 0.14, 0.035, FZ]), mesh(new THREE.PlaneGeometry(0.3, 0.26).rotateX(-Math.PI / 2), M.siyah, [FX + 0.14, 0.071, FZ]))

  // ---- Havuz drenaj vanası (ön duvardan geçen boru): küresel vana, kolu kapalı (boruya dik), kilit kulağında kilitli asma kilit; altında ızgara ----
  ekle('drenaj_vanasi', cubuk([DVX, 0.13, IZ - 0.02], [DVX, 0.13, HZ + 0.26], 0.03, M.boru), mesh(new THREE.SphereGeometry(0.06, 14, 10), M.vana, [DVX, 0.13, HZ + 0.13]),
    cubuk([DVX, 0.13, HZ + 0.13], [DVX, 0.21, HZ + 0.13], 0.01, M.krom), mesh(yb(0.2, 0.014, 0.026, 0.005), M.kirmiziKol, [DVX + 0.08, 0.215, HZ + 0.13]),
    mesh(yb(0.05, 0.03, 0.006, 0.003), M.cinko, [DVX + 0.07, 0.17, HZ + 0.13]), mesh(yb(0.02, 0.045, 0.04, 0.006), M.kilit, [DVX + 0.08, 0.128, HZ + 0.13]),
    mesh(new THREE.TorusGeometry(0.014, 0.004, 6, 14, Math.PI), M.krom, [DVX + 0.08, 0.15, HZ + 0.13], [0, Math.PI / 2, 0]),
    mesh(new THREE.SphereGeometry(0.037, 10, 8), M.boru, [DVX, 0.13, HZ + 0.26]), cubuk([DVX, 0.13, HZ + 0.26], [DVX, 0.05, HZ + 0.26], 0.03, M.boru))
  ekle(null, mesh(yb(0.3, 0.012, 0.22, 0.004), M.izgara, [DVX, 0.006, HZ + 0.32]))

  // ---- GHS tehlike etiketi (tank ön yüzü): aşındırıcı piktogramı, ürün adı, H ifadesi, UN no ----
  const ghsDoku = tuvalDoku(512, 384, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.save(); c.translate(120, 150); c.rotate(Math.PI / 4); c.fillStyle = '#fff'; c.fillRect(-72, -72, 144, 144); c.strokeStyle = '#d32f2f'; c.lineWidth = 14; c.strokeRect(-72, -72, 144, 144); c.restore()
    c.fillStyle = '#1f2328'; c.fillRect(70, 186, 46, 12); c.fillRect(128, 186, 46, 12) // yüzey ve el
    c.fillRect(78, 98, 14, 40); c.fillRect(150, 98, 14, 40) // tüpler
    for (const [x, y] of [[85, 150], [85, 168], [157, 150], [157, 168]]) { c.beginPath(); c.arc(x, y, 5, 0, Math.PI * 2); c.fill() }
    c.textAlign = 'left'; c.font = '800 44px Segoe UI, Arial'; c.fillText('TEHLİKE', 250, 80)
    c.font = '800 36px Segoe UI, Arial'; c.fillText('SÜLFÜRİK', 250, 140); c.fillText('ASİT %98', 250, 182)
    c.font = '600 22px Segoe UI, Arial'; c.fillText('UN 1830 · Sınıf 8', 250, 226)
    c.fillRect(24, 268, w - 48, 3); c.font = '600 22px Segoe UI, Arial'; c.fillText('H314 Ciddi cilt yanıklarına ve göz hasarına', 28, 306); c.fillText('yol açar. Koruyucu eldiven / yüz siperi kullanın.', 28, 340)
  })
  ekle('ghs_etiketi', yuzey(0, 1.85, 0.68, 0.5, dokuMat(ghsDoku)))

  // ---- Göz duşu + vücut duşu istasyonu (havuzun önünde, solda): yeşil direk, duş başlığı, çekme kolu, göz duşu çanağı (nozullar toz kapaklı), itme paleti ----
  const acilDoku = tuvalDoku(128, 128, (c, w) => { c.fillStyle = '#1e9b55'; c.fillRect(0, 0, w, w); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 26px Segoe UI, Arial'; c.fillText('ACİL', w / 2, 50); c.fillText('DUŞ', w / 2, 82); c.font = '700 15px Segoe UI, Arial'; c.fillText('GÖZ DUŞU', w / 2, 110) })
  ekle('goz_dusu', mesh(yb(0.3, 0.02, 0.3, 0.005), M.yesil, [GX, 0.01, GZ]), cubuk([GX, 0, GZ], [GX, 2.25, GZ], 0.03, M.yesil),
    hat([[GX, 2.25, GZ], [GX, 2.25, GZ + 0.45], [GX, 2.2, GZ + 0.45]], 0.022, M.yesil), mesh(new THREE.CylinderGeometry(0.05, 0.15, 0.08, 22), M.yesil, [GX, 2.16, GZ + 0.45]),
    cubuk([GX, 2.25, GZ + 0.25], [GX, 1.6, GZ + 0.25], 0.006, M.paslanmaz), mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 3), M.yesil, [GX, 1.57, GZ + 0.25], [0, 0, Math.PI / 2]),
    cubuk([GX, 0.95, GZ], [GX, 0.95, GZ + 0.3], 0.02, M.yesil), mesh(new THREE.CylinderGeometry(0.16, 0.07, 0.08, 22, 1, true), M.paslanmaz, [GX, 1.0, GZ + 0.33]),
    mesh(new THREE.CircleGeometry(0.07, 18).rotateX(-Math.PI / 2), M.paslanmaz, [GX, 0.965, GZ + 0.33]),
    ...[-0.05, 0.05].flatMap(x => [mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.06, 10), M.krom, [GX + x, 1.0, GZ + 0.33]), mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.012, 12), M.sari, [GX + x, 1.036, GZ + 0.33])]),
    cubuk([GX + 0.16, 0.98, GZ + 0.33], [GX + 0.24, 0.98, GZ + 0.33], 0.008, M.yesil), mesh(yb(0.012, 0.09, 0.12, 0.004), M.yesil, [GX + 0.25, 0.98, GZ + 0.33]),
    mesh(new THREE.PlaneGeometry(0.22, 0.22), dokuMat(acilDoku), [GX, 1.75, GZ + 0.032]))

  // ---- Dökülme kiti dolabı (havuzun sağında, dışa bakan sarı dolap) ----
  const kitDoku = tuvalDoku(256, 96, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '800 30px Segoe UI, Arial'; c.fillText('DÖKÜLME KİTİ', w / 2, 42); c.font = '700 22px Segoe UI, Arial'; c.fillText('ASİT / KİMYASAL', w / 2, 76) })
  ekle('dokulme_kiti', grup([HX + 0.6, 0, -1.1], [0, Math.PI / 2, 0],
    mesh(yb(0.6, 0.85, 0.38, 0.02), M.sari, [0, 0.465, 0]), ...[-0.25, 0.25].map(x => mesh(yb(0.05, 0.04, 0.3, 0.008), M.siyah, [x, 0.02, 0])),
    mesh(yb(0.004, 0.8, 0.004, 0.001), M.siyah, [0, 0.465, 0.191]), ...[-0.04, 0.04].map(x => mesh(yb(0.015, 0.1, 0.02, 0.005), M.siyah, [x, 0.5, 0.195])),
    mesh(new THREE.PlaneGeometry(0.48, 0.18), dokuMat(kitDoku), [0, 0.73, 0.192])))

  // ---- Topraklama: tank tabanındaki pabuç, yeşil-sarı kablo, havuz duvarındaki bakır bara ----
  const kablo = new THREE.CatmullRomCurve3([V(...C(-65, 0.3, R + 0.02)), V(...C(-65, 0.12, R + 0.12)), V(...C(-65, 0.03, R + 0.25)), V(-IX + 0.01, 0.03, 0.3), V(-IX + 0.01, 0.4, 0.3)])
  ekle('topraklama', mesh(yb(0.05, 0.04, 0.05, 0.004), M.cinko, C(-65, 0.3, R + 0.01)), new THREE.Mesh(new THREE.TubeGeometry(kablo, 24, 0.008, 6), M.kablo),
    mesh(yb(0.02, 0.05, 0.22, 0.004), M.bakir, [-IX + 0.012, 0.43, 0.3]))

  // ---- İsim plakası (işaretsiz) ve periyodik kontrol etiketi (tankın ön yüzünde) ----
  const plakaDoku = tuvalDoku(320, 200, (c, w, h) => {
    c.fillStyle = '#cdd2d7'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a4f55'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { c.fillStyle = '#7b8189'; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill() }
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 24px Segoe UI, Arial'; c.fillText('DEPOLAMA TANKI ST-2', w / 2, 44)
    c.fillRect(30, 56, w - 60, 2)
    c.font = '800 30px Segoe UI, Arial'; c.fillText('V 20 m³ · PE-HD', w / 2, 100)
    c.font = '600 19px Segoe UI, Arial'; c.fillText('Ürün: sülfürik asit %98', w / 2, 136); c.fillText('Seri no ST-2017-0088 · 2017', w / 2, 166)
  })
  ekle(null, yuzey(30, 1.12, 0.3, 0.19, M.cinko, R + 0.002), yuzey(30, 1.12, 0.29, 0.18, dokuMat(plakaDoku, { metalness: 0.4, roughness: 0.45 }), R + 0.006))
  ekle('pk_etiketi', yuzey(-14, 1.12, 0.15, 0.15, dokuMat(pkDoku(), { alphaTest: 0.5, roughness: 0.6 }), R + 0.005))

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
  ADLAR: MODEL_PARCALARI['tehlikeli-sivi-tanki'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 4.5, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
