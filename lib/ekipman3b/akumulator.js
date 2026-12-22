// UPS ve akü grubu (akü odası köşesi: UPS kabini, 3 katlı akü rafı, akü kesicisi) 3B bulgu görünümü (sahne: sahne.js).
// Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\akumulator-bulgu-3b.html.
// Model: x sağa, y yukarı, +z öne; ölçüler metre. Arka duvarın ön yüzü z = -0.6, sol duvarın ön yüzü x = -1.5.
// Taslaktan farkı: model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde). UPS ekranı ışıklı (kendinden ışıyan) standart malzeme (vurguda kırmızı olur).
// Bir anahtar parçanın bütün örneklerini kapsar (24 akü bloğu, bütün kutup başı kapakları ve bağlantı köprüleri; taslakta birer örnek işaretliydi).
// Kart çizimlerinde dolgular satır içi style ile (kart CSS'i .cz dolgusunu siler); taslakta kusur işareti olmayan çizimlere aynı üslupta kırmızı kusur eklendi.
// Taslaktaki tür ayarları korunur: ilk açı önden-sağdan 28°, yuvarlak platform 0,88 ölçekli, arka kuralı noktanın yüzüne göre, seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const RAF = { x0: -1.22, x1: 0.42, zf: -0.12, zb: -0.52, kat: [0.14, 0.6, 1.06], ust: 1.46 }
const AKU = { w: 0.17, h: 0.22, d: 0.3, ara: 0.195, x0: -1.095, z: -0.32, tz: -0.22, adet: 8 }
const akuX = i => AKU.x0 + i * AKU.ara, akuAlt = k => RAF.kat[k] + 0.025
const U = { x: 1.05, w: 0.66, z: -0.15, d: 0.8, y0: 0.06, h: 1.9 }, UON = U.z + U.d / 2, UX = U.x + U.w / 2
const KK = [0.1, 1.82, -0.53] // akü kesicisi
const SD = [-1.22, 0, 0.42] // yangın söndürücü
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). Taslaktakiler korunur; göz yıkama ve kutup kapağı noktası yüzeye alındı.
const NOKTA = {
  ups_kabini: [U.x + 0.15, 0.9, UON + 0.001], ekran: [U.x - 0.04, 1.62, UON + 0.019], aku_rafi: [(RAF.x0 + RAF.x1) / 2, 0.4, RAF.zf + 0.021],
  aku: [akuX(3), akuAlt(2) + 0.11, AKU.z + AKU.d / 2 + 0.003], kutup_kapagi: [akuX(5) - 0.055, akuAlt(1) + AKU.h + 0.02, AKU.tz + 0.024],
  baglanti_koprusu: [akuX(1) + AKU.ara / 2, akuAlt(0) + AKU.h + 0.009, AKU.tz + 0.014], aku_kesicisi: [KK[0] + 0.05, KK[1] - 0.1, KK[2] + 0.071],
  havalandirma: [-1.47, 2.05, -0.2], hidrojen_dedektoru: [-0.35, 2.17, -0.53], goz_yikama: [-1.399, 1.24, 0.205], uyari_levhasi: [-0.85, 1.74, -0.593],
  dokulme_tavasi: [-0.9, 0.045, -0.032], topraklama: [1.396, 0.2, 0], yalitkan_paspas: [0.3, 0.0125, 0.62], sondurucu: [SD[0], 0.42, SD[2] + 0.0695],
  pk_etiketi: [U.x - 0.17, 1.2, UON + 0.0025]
}
// Arka kuralı: kamera noktanın baktığı yüzün (YON; yoksa ön yüz +z) gerisindeyse nokta arkada. Paspas üstten, söndürücü önden ve sağdan görünür.
const YON = { havalandirma: [1, 0, 0], topraklama: [1, 0, 0], goz_yikama: [1, 0, 0], yalitkan_paspas: [0, 1, 1], sondurucu: [1, 0, 1] }

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı) ----
const yesilSariCizgi = (d) => `<path d="${d}" fill="none" stroke="#2e9d48" stroke-width="5"/><path d="${d}" fill="none" stroke="#f2c200" stroke-width="5" stroke-dasharray="4 4"/>`
const blokCiz = (x, y, w, h) => `<rect class="cz dolu" x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5"/>`
const CIZIM = {
  ups_kabini: `<rect class="cz dolu" x="28" y="8" width="44" height="80" rx="3"/><rect class="cz koyu" x="26" y="88" width="48" height="6"/><rect class="cz koyu" x="34" y="15" width="22" height="13"/>
    <circle cx="36" cy="34" r="1.8" fill="#2e9d48"/><circle cx="41" cy="34" r="1.8" fill="#2e9d48"/><circle cx="46" cy="34" r="1.8" fill="#f0a500"/><path class="cz" d="M66 12V84"/><rect class="cz koyu" x="61" y="42" width="3" height="12"/>
    <path class="cz ince" d="M34 62H60M34 67H60M34 72H60M34 77H60"/><path class="kus" d="M72 12 L82 17 V79 L72 84"/>`,
  ekran: `<rect class="cz koyu" x="12" y="22" width="76" height="52" rx="4"/><rect x="18" y="28" width="64" height="40" rx="2" fill="#0d1f17"/>
    <text class="olcu" x="50" y="41" style="fill:#62f29a">400 V</text><text class="olcu" x="50" y="53" style="fill:#62f29a">50 Hz</text><text class="olcu" x="50" y="64" style="fill:#62f29a">AKÜ %100</text>
    <circle cx="26" cy="83" r="3" fill="#2e9d48"/><circle cx="36" cy="83" r="3" fill="#2e9d48"/><circle cx="46" cy="83" r="3" fill="#f0a500"/>
    <circle class="kus dolu" cx="58" cy="83" r="3"/><path class="kus" d="M64 83h5M62.5 78.5l3 -3M62.5 87.5l3 3"/>`,
  aku_rafi: `<path class="cz" d="M14 10V92M86 10V92M50 10V92M10 10H90M10 37H90M10 64H90M10 91H90"/>
    ${[10, 37, 64].map(y => [18, 32, 56, 70].map(x => blokCiz(x, y + 9, 11, 17)).join('')).join('')}<path class="kus" d="M50 65 Q68 72 86 65"/>`,
  aku: `<rect class="cz koyu" x="24" y="26" width="52" height="8" rx="1"/><rect class="cz koyu" x="30" y="19" width="9" height="7"/><rect class="cz koyu" x="61" y="19" width="9" height="7"/>
    <path class="cz dolu" d="M26 34H74V86H26Z"/><path class="kus" d="M26 36 Q12 60 26 84 M74 36 Q88 60 74 84"/><path class="kus" d="M44 26 L48 31 L45 34 L52 34"/>
    <text class="olcu" x="34" y="17" style="font-size:9px">+</text><text class="olcu" x="66" y="17" style="font-size:9px">−</text>`,
  kutup_kapagi: `<rect class="cz dolu" x="12" y="62" width="76" height="26" rx="2"/><rect class="cz koyu" x="40" y="44" width="20" height="18"/>
    <path class="cz" d="M30 62 V40 Q30 30 40 30 H46 L44 38 L50 42 L46 50 L50 62Z" style="fill:#c62828"/><path class="kus" d="M54 30 H60 Q70 30 70 40 V62"/>
    <path class="kus" d="M46 30 L44 38 L50 42 L46 50 L50 62"/><path class="kus dolu" d="M76 26 l6 3 -4 5Z"/><path class="kus dolu" d="M80 44 l5 1 -2 5Z"/>`,
  baglanti_koprusu: `<rect class="cz dolu" x="8" y="56" width="38" height="32" rx="2"/><rect class="cz dolu" x="54" y="56" width="38" height="32" rx="2"/>
    <rect class="cz koyu" x="30" y="44" width="10" height="12"/><rect class="cz koyu" x="60" y="44" width="10" height="12"/><rect class="cz" x="26" y="38" width="48" height="8" rx="2" style="fill:#e3a46a"/>
    <circle class="cz" cx="35" cy="42" r="2.4" style="fill:#fff"/><circle class="cz" cx="65" cy="42" r="2.4" style="fill:#fff"/>
    <circle class="kus" cx="65" cy="42" r="6.5"/><path class="kus" d="M58 30 L55 23 M65 29 V21 M72 30 L75 23"/>`,
  aku_kesicisi: `<rect class="cz dolu" x="22" y="12" width="56" height="76" rx="3"/><rect class="cz" x="32" y="22" width="28" height="22" style="fill:#1c2a33"/><rect class="cz" x="42" y="26" width="8" height="12" style="fill:#fff"/>
    <rect class="cz koyu" x="68" y="40" width="5" height="20"/><path class="cz" d="M42 64 L58 64 L50 78Z" style="fill:#ffc107"/><path d="M51 67 L48 72 L52 72 L49 76" fill="none" stroke="#111" stroke-width="1.4"/>
    <path class="kus" d="M64 30 Q68 24 64 18 M70 32 Q74 26 70 20"/>`,
  havalandirma: `<rect class="cz dolu" x="14" y="24" width="72" height="52" rx="2"/>${[32, 41, 50, 59, 68].map(y => `<path class="cz" d="M20 ${y}H80" />`).join('')}
    ${[[26, 34], [44, 43], [62, 34], [34, 52], [56, 61], [70, 52], [28, 70]].map(([x, y]) => `<circle class="kus dolu" cx="${x}" cy="${y}" r="3"/>`).join('')}
    <path class="kus" d="M88 50 H98 M93 45 L98 50 L93 55"/>`,
  hidrojen_dedektoru: `<rect class="cz dolu" x="30" y="30" width="40" height="40" rx="6"/><circle class="cz koyu" cx="50" cy="54" r="10"/><text class="olcu" x="50" y="44">H₂</text>
    <path class="kus" d="M20 34 Q14 50 20 66 M80 34 Q86 50 80 66 M12 28 Q4 50 12 72 M88 28 Q96 50 88 72"/><path class="kus" d="M40 80 L60 96 M60 80 L40 96"/>`,
  goz_yikama: `<rect class="cz" x="16" y="8" width="68" height="84" rx="3" style="fill:#fff"/><rect x="20" y="12" width="60" height="12" fill="#1e8e5a"/>
    ${[34, 66].map(x => `<rect class="cz" x="${x - 9}" y="34" width="18" height="40" rx="3" style="fill:#1e9e5a"/><path class="cz" d="M${x - 5} 34 L${x - 3} 27 H${x + 3} L${x + 5} 34" style="fill:#fff"/>`).join('')}
    <rect class="cz dolu" x="20" y="74" width="60" height="6"/><text class="olcu k" x="50" y="56">SKT</text><path class="kus" d="M40 46 L60 62"/>`,
  uyari_levhasi: `<rect class="cz" x="8" y="18" width="84" height="64" rx="2" style="fill:#fff"/><rect x="10" y="20" width="80" height="12" fill="#ffc107"/>
    <circle cx="32" cy="54" r="12" fill="#fff" stroke="#d32f2f" stroke-width="3.5"/><path d="M23 45 L41 63" stroke="#d32f2f" stroke-width="3.5"/>
    <path d="M68 42 L80 64 H56Z" fill="#ffc107" stroke="#111" stroke-width="2" stroke-linejoin="round"/><path d="M68 50V57" stroke="#111" stroke-width="3"/><path class="cz ince" d="M16 74H84"/>
    <rect class="kus" x="50" y="36" width="38" height="42" stroke-dasharray="3 2.5" fill-opacity=".55" style="fill:#fff"/>`,
  dokulme_tavasi: `<path class="cz" d="M8 44 V74 H92 V44" style="fill:#cfd3d8"/><path class="cz koyu" d="M14 74 V68 H86 V74"/>
    ${[26, 50, 74].map(x => blokCiz(x - 9, 28, 18, 40)).join('')}<path class="cz kesik" d="M8 60H92"/><path class="kus" d="M88 46 L84 54 L89 60 L85 68"/>${damla(90, 84)}`,
  topraklama: `<rect class="cz" x="22" y="14" width="56" height="12" rx="2" style="fill:#e3a46a"/>${[34, 66].map(x => `<circle class="cz" cx="${x}" cy="20" r="2.8" style="fill:#fff"/>`).join('')}
    <circle class="kus" cx="50" cy="20" r="6"/><path class="kus" d="M40 8 Q50 0 60 8 M58 4 L60 8 L56 9"/>${yesilSariCizgi('M50 30V66')}<path class="cz" d="M30 72H70M37 79H63M44 86H56"/>`,
  yalitkan_paspas: `<path class="cz" d="M22 34 H92 L78 70 H8Z" style="fill:#5a5f66"/>${[40, 46, 52, 58, 64].map(y => { const k = (y - 34) / 36; return `<path class="cz ince" d="M${22 - 14 * k + 3} ${y} H${92 - 14 * k - 3}"/>` }).join('')}
    <path class="cz koyu" d="M8 70 H78 V75 H8Z"/><path class="kus" d="M52 34 L47 45 L55 52 L48 64 L52 70"/>`,
  sondurucu: `<rect class="cz" x="38" y="28" width="24" height="64" rx="10" style="fill:#c62828"/><rect x="38" y="52" width="24" height="10" fill="#fff"/><rect class="cz koyu" x="44" y="14" width="12" height="14"/>
    <path class="cz" d="M56 16 L74 10"/><path class="cz" d="M44 20 Q24 26 24 50 V62"/><path class="cz koyu" d="M18 62 H30 L34 86 H14Z"/>
    <circle class="kus" cx="64" cy="22" r="4.5" stroke-dasharray="2.5 2"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler: açık gri UPS, koyu gri akü blokları, mavi-gri raf, açık duvar ----
function malzemeler(mat) {
  return {
    ups: mat('#cdd0d4', 0.3, 0.45), koyu: mat('#2a2c30', 0.3, 0.6), siyah: mat('#151618', 0.1, 0.65), krom: mat('#dfe3e8', 1, 0.15), bakir: mat('#c97a3d', 1, 0.3),
    raf: mat('#4c5a68', 0.45, 0.45), akuGovde: mat('#2f3236', 0.05, 0.55), akuKapak: mat('#45494f', 0.05, 0.5), arti: mat('#c62828', 0.1, 0.4), eksi: mat('#1b1c1f', 0.1, 0.45),
    tava: mat('#3b4046', 0.05, 0.7), duvar: mat('#e2dfd8', 0, 0.95), siva: mat('#cfcac0', 0, 0.95), menfez: mat('#9aa0a6', 0.6, 0.4), panel: mat('#8e949b', 0.35, 0.45),
    kanal: mat('#eceae4', 0.05, 0.6), beyaz: mat('#f4f4f2', 0.05, 0.4), sise: mat('#1e9e5a', 0.05, 0.25), sondurucu: mat('#c62828', 0.25, 0.35),
    ledYesil: mat('#2e9d48', 0.1, 0.4, { emissive: '#1b5e20', emissiveIntensity: 0.8 }), ledSari: mat('#f0a500', 0.1, 0.4, { emissive: '#8a5a00', emissiveIntensity: 0.8 })
  }
}

const XEKSEN = [0, 0, Math.PI / 2], ZEKSEN = [Math.PI / 2, 0, 0], SOLDUVAR = [0, Math.PI / 2, 0] // SOLDUVAR: yerel +z → +x (sol duvardan sağa bakar)
const boru = (noktalar, r, m, parca = 40) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(noktalar.map(p => V(...p))), parca, r, 8), m)
const levha = (w, h, doku, p, don) => mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.55 }), p, don)

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; ışıksız malzemelere siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }
  // Panjur: koyu zemin + eğik lameller (yerel +z'ye bakar)
  function panjur(w, h, n, m) {
    const g = new THREE.Group(), ara = h / n
    g.add(mesh(new THREE.BoxGeometry(w, h, 0.01), M.koyu))
    for (let i = 0; i < n; i++) g.add(mesh(new THREE.BoxGeometry(w - 0.02, 0.01, ara * 1.15), m, [0, -h / 2 + ara * (i + 0.5), 0.022], [0.75, 0, 0]))
    return g
  }

  // ---- Duvarlar (arka + sol, köşe) ve süpürgelik ----
  ekle(null, mesh(yb(3.35, 2.35, 0.1, 0.01), M.duvar, [0.075, 1.175, -0.65]), mesh(yb(0.1, 2.35, 1.35, 0.01), M.duvar, [-1.55, 1.175, -0.025]),
    mesh(new THREE.BoxGeometry(3.25, 0.07, 0.012), M.siva, [0.125, 0.035, -0.594]), mesh(new THREE.BoxGeometry(0.012, 0.07, 1.25), M.siva, [-1.494, 0.035, 0.025]))

  // ---- Asit dökülme tavası (raf altında, kenarlı) ----
  const TV = { x0: -1.3, x1: 0.5, z0: -0.585, z1: -0.04, h: 0.07, t: 0.015 }
  ekle('dokulme_tavasi', mesh(new THREE.BoxGeometry(TV.x1 - TV.x0, 0.012, TV.z1 - TV.z0), M.tava, [(TV.x0 + TV.x1) / 2, 0.006, (TV.z0 + TV.z1) / 2]),
    ...[TV.z0, TV.z1].map(z => mesh(new THREE.BoxGeometry(TV.x1 - TV.x0, TV.h, TV.t), M.tava, [(TV.x0 + TV.x1) / 2, TV.h / 2, z])),
    ...[TV.x0, TV.x1].map(x => mesh(new THREE.BoxGeometry(TV.t, TV.h, TV.z1 - TV.z0), M.tava, [x, TV.h / 2, (TV.z0 + TV.z1) / 2])))

  // ---- Akü rafı: 6 dikme, her katta ön/arka ray + 3 travers, üst çerçeve ----
  const rafOrta = (RAF.x0 + RAF.x1) / 2, rafZ = (RAF.zf + RAF.zb) / 2, rafG = RAF.x1 - RAF.x0 + 0.04
  ekle('aku_rafi', ...[RAF.x0, rafOrta, RAF.x1].flatMap(x => [RAF.zf, RAF.zb].map(z => mesh(new THREE.BoxGeometry(0.04, RAF.ust - 0.02, 0.04), M.raf, [x, (RAF.ust + 0.02) / 2, z]))),
    ...[...RAF.kat, RAF.ust].flatMap(y => [
      ...[RAF.zf, RAF.zb].map(z => mesh(new THREE.BoxGeometry(rafG, 0.025, 0.045), M.raf, [rafOrta, y, z])),
      ...[RAF.x0, rafOrta, RAF.x1].map(x => mesh(new THREE.BoxGeometry(0.04, 0.025, RAF.zb - RAF.zf - 0.04), M.raf, [x, y, rafZ]))]),
    ...[RAF.x0, rafOrta, RAF.x1].flatMap(x => [RAF.zf, RAF.zb].map(z => mesh(new THREE.BoxGeometry(0.08, 0.01, 0.08), M.raf, [x, 0.017, z]))))

  // ---- Akü blokları (3 kat × 8), kutup başı kapakları (+ kırmızı, − siyah), bloklar arası bağlantı köprüleri ----
  function akuBlok(x, y) {
    const g = new THREE.Group()
    g.add(mesh(yb(AKU.w, AKU.h - 0.02, AKU.d, 0.008), M.akuGovde, [0, (AKU.h - 0.02) / 2, 0]), mesh(yb(AKU.w + 0.004, 0.02, AKU.d + 0.004, 0.005), M.akuKapak, [0, AKU.h - 0.01, 0]),
      ...[-0.04, 0, 0.04].map(dx => mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.008, 10), M.koyu, [dx, AKU.h + 0.004, 0.06])))
    g.position.set(x, y, AKU.z)
    return g
  }
  const kapak = (x, y, m) => mesh(yb(0.042, 0.034, 0.046, 0.008), m, [x, y + 0.017, AKU.tz])
  for (let k = 0; k < 3; k++) {
    const y = akuAlt(k), ust = y + AKU.h
    for (let i = 0; i < AKU.adet; i++) {
      ekle('aku', akuBlok(akuX(i), y))
      ekle('kutup_kapagi', kapak(akuX(i) - 0.055, ust, M.arti), kapak(akuX(i) + 0.055, ust, M.eksi))
      if (i < AKU.adet - 1) ekle('baglanti_koprusu', mesh(new THREE.BoxGeometry(0.1, 0.008, 0.026), M.bakir, [akuX(i) + AKU.ara / 2, ust + 0.009, AKU.tz]),
        ...[akuX(i) + 0.055, akuX(i + 1) - 0.055].map(x => mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.012, 8), M.krom, [x, ust + 0.016, AKU.tz])))
    }
  }
  // Katlar arası seri bağlantı ve ana akü kabloları (kesici kutusuna çıkar)
  const ucX0 = akuX(0) - 0.055, ucX1 = akuX(AKU.adet - 1) + 0.055, ky = k => akuAlt(k) + AKU.h + 0.03
  ekle(null, boru([[ucX1, ky(0), AKU.tz], [ucX1 + 0.09, ky(0) + 0.05, AKU.tz + 0.02], [ucX1 + 0.1, ky(1) - 0.05, AKU.tz + 0.02], [ucX1, ky(1), AKU.tz]], 0.011, M.siyah, 20),
    boru([[ucX0, ky(1), AKU.tz], [ucX0 - 0.09, ky(1) + 0.05, AKU.tz + 0.02], [ucX0 - 0.1, ky(2) - 0.05, AKU.tz + 0.02], [ucX0, ky(2), AKU.tz]], 0.011, M.siyah, 20),
    boru([[ucX1, ky(2), AKU.tz], [ucX1, ky(2) + 0.08, -0.3], [0.3, RAF.ust + 0.08, -0.48], [0.16, 1.62, -0.53]], 0.016, M.arti, 24),
    boru([[ucX0, ky(0), AKU.tz], [ucX0 - 0.08, ky(0) + 0.06, -0.4], [ucX0 - 0.1, RAF.ust, -0.5], [-0.6, RAF.ust + 0.1, -0.55], [0.04, 1.62, -0.53]], 0.016, M.siyah, 30))

  // ---- Akü sigorta / kesici kutusu (arka duvarda, rafın sağ üstünde) ----
  const uyari = tuvalDoku(128, 112, (c) => {
    c.fillStyle = '#ffc107'; c.strokeStyle = '#111'; c.lineWidth = 8; c.lineJoin = 'round'
    c.beginPath(); c.moveTo(64, 8); c.lineTo(122, 106); c.lineTo(6, 106); c.closePath(); c.fill(); c.stroke()
    c.fillStyle = '#111'; c.beginPath(); c.moveTo(70, 34); c.lineTo(50, 74); c.lineTo(64, 74); c.lineTo(56, 98); c.lineTo(80, 60); c.lineTo(66, 60); c.lineTo(74, 34); c.closePath(); c.fill()
  })
  ekle('aku_kesicisi', mesh(yb(0.32, 0.38, 0.14, 0.012), M.panel, KK), mesh(new THREE.BoxGeometry(0.13, 0.08, 0.004), new THREE.MeshStandardMaterial({ color: '#1c2a33', metalness: 0.2, roughness: 0.15 }), [KK[0] - 0.03, KK[1] + 0.05, KK[2] + 0.072]),
    mesh(yb(0.03, 0.05, 0.02, 0.006), M.siyah, [KK[0] - 0.03, KK[1] + 0.05, KK[2] + 0.075]), mesh(yb(0.025, 0.09, 0.025, 0.008), M.siyah, [KK[0] + 0.12, KK[1], KK[2] + 0.08]),
    mesh(new THREE.PlaneGeometry(0.07, 0.061), new THREE.MeshStandardMaterial({ map: uyari, transparent: true, roughness: 0.5 }), [KK[0] - 0.03, KK[1] - 0.08, KK[2] + 0.0705]))

  // ---- Kablo kanalı: kesici kutusundan duvar boyunca UPS'in üstüne ----
  ekle(null, mesh(new THREE.BoxGeometry(0.08, 0.17, 0.06), M.kanal, [KK[0], 2.09, -0.565]), mesh(new THREE.BoxGeometry(1.03, 0.08, 0.06), M.kanal, [0.575, 2.16, -0.565]),
    mesh(new THREE.BoxGeometry(0.08, 0.22, 0.08), M.kanal, [1.05, 2.07, -0.5]))

  // ---- UPS kabini: kaide, gövde, kapı derzi, kol, alt delikli havalandırma yüzü ----
  const delik = tuvalDoku(128, 128, (c) => { c.fillStyle = '#bfc3c8'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#3a3d42'; for (let y = 8; y < 128; y += 16) for (let x = 8 + (y / 16 % 2) * 8; x < 128; x += 16) { c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2); c.fill() } })
  delik.wrapS = delik.wrapT = THREE.RepeatWrapping; delik.repeat.set(4, 3)
  ekle('ups_kabini', mesh(yb(U.w, U.y0, U.d, 0.008), M.siyah, [U.x, U.y0 / 2, U.z]), mesh(yb(U.w, U.h, U.d, 0.02), M.ups, [U.x, U.y0 + U.h / 2, U.z]),
    mesh(new THREE.BoxGeometry(0.004, U.h - 0.08, 0.004), M.koyu, [U.x + U.w / 2 - 0.04, U.y0 + U.h / 2, UON + 0.001]),
    mesh(yb(0.025, 0.16, 0.03, 0.008), M.siyah, [U.x + U.w / 2 - 0.08, 1.1, UON + 0.015]),
    mesh(new THREE.PlaneGeometry(0.5, 0.36), new THREE.MeshStandardMaterial({ map: delik, roughness: 0.5, metalness: 0.3 }), [U.x - 0.03, 0.42, UON + 0.002]),
    mesh(new THREE.PlaneGeometry(0.5, 0.36), new THREE.MeshStandardMaterial({ map: delik, roughness: 0.5, metalness: 0.3 }), [U.x + U.w / 2 + 0.001, 0.42, U.z], SOLDUVAR))
  // Ön paneldeki LCD ekran (kendinden ışıyan doku), durum LED'leri ve tuşlar
  const ekranDoku = tuvalDoku(256, 160, (c, w, h) => {
    c.fillStyle = '#0d1f17'; c.fillRect(0, 0, w, h); c.fillStyle = '#62f29a'; c.font = '700 22px Consolas, monospace'
    c.fillText('UPS U-1  60 kVA', 12, 30); c.font = '600 19px Consolas, monospace'
    c.fillText('GİRİŞ  400 V', 12, 62); c.fillText('ÇIKIŞ  400 V 50 Hz', 12, 88); c.fillText('AKÜ    %100 ŞARJ', 12, 114); c.fillText('YÜK    %38', 12, 140)
  })
  ekle('ekran', mesh(yb(0.32, 0.22, 0.02, 0.006), M.koyu, [U.x - 0.04, 1.62, UON + 0.008]),
    mesh(new THREE.PlaneGeometry(0.27, 0.17), new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#ffffff', emissiveMap: ekranDoku, roughness: 0.35, toneMapped: false }), [U.x - 0.04, 1.62, UON + 0.0185]),
    ...[[-0.15, M.ledYesil], [-0.11, M.ledYesil], [-0.07, M.ledSari]].map(([dx, m]) => mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.01, 10), m, [U.x + dx, 1.46, UON + 0.005], ZEKSEN)),
    ...[0.0, 0.04, 0.08].map(dx => mesh(yb(0.03, 0.022, 0.01, 0.004), M.koyu, [U.x + dx, 1.46, UON + 0.005])))

  // ---- UPS topraklaması: kabinin sağ yan yüzünde bakır bara + yeşil-sarı iletken (zemindeki kazığa iner) ----
  const yesilSari = tuvalDoku(64, 8, (c) => { c.fillStyle = '#2e9d48'; c.fillRect(0, 0, 64, 8); c.fillStyle = '#f2c200'; c.fillRect(32, 0, 32, 8) })
  yesilSari.wrapS = THREE.RepeatWrapping; yesilSari.repeat.set(24, 1)
  const toprakIsareti = tuvalDoku(64, 64, (c) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#1e8e5a'; c.lineWidth = 6
    c.beginPath(); c.moveTo(32, 8); c.lineTo(32, 30); c.moveTo(12, 30); c.lineTo(52, 30); c.moveTo(19, 41); c.lineTo(45, 41); c.moveTo(26, 52); c.lineTo(38, 52); c.stroke()
  })
  ekle('topraklama', mesh(yb(0.014, 0.04, 0.18, 0.004), M.bakir, [UX + 0.007, 0.2, 0]),
    ...[-0.06, 0, 0.06].map(dz => mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.02, 8), M.krom, [UX + 0.016, 0.2, dz], XEKSEN)),
    levha(0.06, 0.06, toprakIsareti, [UX + 0.002, 0.3, 0], SOLDUVAR),
    boru([[UX + 0.02, 0.19, 0.06], [UX + 0.07, 0.12, 0.16], [UX + 0.13, 0.04, 0.3], [UX + 0.18, 0.02, 0.36]], 0.011, new THREE.MeshStandardMaterial({ map: yesilSari, roughness: 0.5 })),
    mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.06, 10), M.bakir, [UX + 0.2, 0.03, 0.37]))

  // ---- Periyodik kontrol etiketi (UPS ön yüzü) ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [U.x - 0.17, 1.2, UON + 0.002]))

  // ---- Akü odası havalandırma menfezi (sol duvarda, üstte) ----
  const menfez = panjur(0.4, 0.25, 6, M.menfez)
  menfez.position.set(-1.478, 2.05, -0.2); menfez.rotation.y = Math.PI / 2
  ekle('havalandirma', mesh(yb(0.02, 0.32, 0.47, 0.006), M.menfez, [-1.495, 2.05, -0.2]), menfez)

  // ---- Hidrojen dedektörü (arka duvarda, tavana yakın): beyaz gövde, ızgaralı sensör başı, yeşil LED ----
  const HD = [-0.35, 2.17, -0.6]
  ekle('hidrojen_dedektoru', mesh(yb(0.12, 0.12, 0.04, 0.012), M.beyaz, [HD[0], HD[1], HD[2] + 0.02]),
    mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 16), M.beyaz, [HD[0], HD[1] - 0.005, HD[2] + 0.055], ZEKSEN),
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.004, 16), M.koyu, [HD[0], HD[1] - 0.005, HD[2] + 0.071], ZEKSEN),
    mesh(new THREE.SphereGeometry(0.008, 10, 8), M.ledYesil, [HD[0] + 0.04, HD[1] + 0.04, HD[2] + 0.042]))

  // ---- Uyarı levhası: AKÜ ODASI – SİGARA VE AÇIK ALEV YASAK / ASİT TEHLİKESİ (arka duvarda, rafın üstünde) ----
  const levhaDoku = tuvalDoku(320, 240, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2b2f34'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#ffc107'; c.fillRect(6, 6, w - 12, 48); c.fillStyle = '#111'; c.font = '800 32px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('AKÜ ODASI', w / 2, 42)
    // sigara yasak: kırmızı halka, sigara, çapraz çizgi
    c.fillStyle = '#fff'; c.strokeStyle = '#d32f2f'; c.lineWidth = 10; c.beginPath(); c.arc(90, 118, 42, 0, Math.PI * 2); c.stroke()
    c.fillStyle = '#2b2f34'; c.fillRect(58, 112, 52, 12); c.fillStyle = '#e07b39'; c.fillRect(110, 112, 12, 12)
    c.strokeStyle = '#d32f2f'; c.beginPath(); c.moveTo(60, 88); c.lineTo(120, 148); c.stroke()
    // asit tehlikesi: sarı üçgen, damlayan sıvı
    c.fillStyle = '#ffc107'; c.strokeStyle = '#111'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(230, 74); c.lineTo(278, 158); c.lineTo(182, 158); c.closePath(); c.fill(); c.stroke()
    c.fillStyle = '#111'; c.fillRect(212, 104, 14, 22); c.beginPath(); c.arc(219, 136, 6, 0, Math.PI * 2); c.fill(); c.fillRect(204, 146, 36, 6)
    c.fillStyle = '#111'; c.font = '700 19px Segoe UI, Arial'; c.fillText('SİGARA VE AÇIK ALEV YASAK', w / 2, 192); c.fillStyle = '#b26a00'; c.fillText('ASİT TEHLİKESİ', w / 2, 220)
  })
  ekle('uyari_levhasi', levha(0.42, 0.315, levhaDoku, [-0.85, 1.78, -0.5935]))

  // ---- Göz yıkama şişesi istasyonu (sol duvarda): beyaz arka plaka, iki yeşil şişe, tutucu, yeşil levha ----
  const gozDoku = tuvalDoku(192, 64, (c, w, h) => {
    c.fillStyle = '#1e8e5a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '800 22px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('GÖZ YIKAMA', w / 2 + 16, 40)
    c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.ellipse(26, 32, 16, 9, 0, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(26, 32, 5, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill()
  })
  const GZ = { x: -1.5, y: 1.3, z: 0.28 }
  ekle('goz_yikama', mesh(yb(0.015, 0.46, 0.32, 0.005), M.beyaz, [GZ.x + 0.008, GZ.y, GZ.z]),
    levha(0.27, 0.09, gozDoku, [GZ.x + 0.017, GZ.y + 0.17, GZ.z], SOLDUVAR),
    mesh(yb(0.07, 0.025, 0.28, 0.006), M.beyaz, [GZ.x + 0.05, GZ.y - 0.15, GZ.z]),
    ...[-0.075, 0.075].flatMap(dz => [
      mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.19, 16), M.sise, [GZ.x + 0.06, GZ.y - 0.04, GZ.z + dz]),
      mesh(new THREE.CylinderGeometry(0.018, 0.03, 0.04, 14), M.sise, [GZ.x + 0.06, GZ.y + 0.075, GZ.z + dz]),
      mesh(new THREE.SphereGeometry(0.024, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.beyaz, [GZ.x + 0.06, GZ.y + 0.094, GZ.z + dz])]))

  // ---- CO2'li yangın söndürücü (sol ön köşede, zeminde): kırmızı tüp, siyah vana, kol, hortum ve boru (kornet) ----
  ekle('sondurucu', mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 20), M.sondurucu, [SD[0], 0.27, SD[2]]), mesh(new THREE.SphereGeometry(0.07, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.sondurucu, [SD[0], 0.52, SD[2]]),
    mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.02, 20), M.siyah, [SD[0], 0.02, SD[2]]), mesh(new THREE.CylinderGeometry(0.073, 0.073, 0.08, 20), M.beyaz, [SD[0], 0.32, SD[2]]),
    mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.05, 12), M.krom, [SD[0], 0.6, SD[2]]), mesh(yb(0.07, 0.04, 0.04, 0.006), M.siyah, [SD[0], 0.64, SD[2]]),
    mesh(yb(0.12, 0.012, 0.025, 0.004), M.siyah, [SD[0] + 0.04, 0.68, SD[2]], [0, 0, -0.2]),
    boru([[SD[0] + 0.03, 0.64, SD[2] + 0.02], [SD[0] + 0.1, 0.55, SD[2] + 0.06], [SD[0] + 0.1, 0.3, SD[2] + 0.08], [SD[0] + 0.08, 0.22, SD[2] + 0.075]], 0.009, M.siyah, 20),
    mesh(new THREE.CylinderGeometry(0.045, 0.014, 0.2, 14, 1, true), M.siyah, [SD[0] + 0.085, 0.13, SD[2] + 0.075]))

  // ---- Yalıtkan paspas (UPS ve raf önünde, nervürlü kauçuk) ----
  const paspasDoku = tuvalDoku(64, 64, (c) => { c.fillStyle = '#3d4147'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#2c2f34'; for (let y = 0; y < 64; y += 8) c.fillRect(0, y, 64, 3) })
  paspasDoku.wrapS = paspasDoku.wrapT = THREE.RepeatWrapping; paspasDoku.repeat.set(1, 3)
  ekle('yalitkan_paspas', mesh(new THREE.BoxGeometry(2.3, 0.012, 0.5), new THREE.MeshStandardMaterial({ map: paspasDoku, roughness: 0.9 }), [0.2, 0.006, 0.55]))

  ilkAci(model, 28)
}

// ---- İlk açı (taslaktaki gibi önden-sağdan 28°) ----
// shortcut: sahne.js'te ilk kamera açısı seçeneği yok; açı sahnenin ilk onBeforeRender'ında veriliyor (kartlar görünmeden yerine kayar). Seçenek eklenirse oraya taşınmalı.
function ilkAci(model, derece) {
  const sahne = model.parent // sahne.js modeli sahneye ekleyip modelKur'u çağırır; sahnesiz kurulumda açı verilmez
  if (!sahne) return
  const merkez = new THREE.Box3().setFromObject(model).getBoundingSphere(new THREE.Sphere()).center // sahne.js'in dönüş merkezi (sınır küresinin merkezi)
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
  ADLAR: MODEL_PARCALARI.akumulator, NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 3, platform: { r: [2.25, 2.3], olcek: 0.88, z: true }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
