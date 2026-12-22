// Araç kaldırma lifti (iki kolonlu, hidrolik) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\arac-kaldirma-lifti-bulgu-3b.html.
// Model: kolonlar x = ±XC, +z ön, y yukarı; ölçüler metre. Sağ kolonun ön kapağı açık çizilir (hidrolik silindir ve emniyet kilidi görünsün).
// Taslaktan farkı: model kusursuz çizilir (uygun liftte de görünür): sol kolondaki eksik ankraj cıvatası yerinde.
// Bir anahtar parçanın bütün örneklerini kapsar (dört takoz, dört kol kilidi, iki kolonun ankrajları). Kart çizimleri taslaktaki gibi kusuru gösterir.
// Taslaktaki tür ayarları korunur: büyük model için güneş, gölge alanı ve kamera uzak düzlemi; arka kuralı sahnenin varsayılanı (dikey eksen).
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb } from './yardimci'

const rad = THREE.MathUtils.degToRad
// Lift ölçüleri: kolon ekseni x = ±XC, kolon yüksekliği, kaldırma kollarının yüksekliği, araç tabanı (takoz üstü)
const XC = 1.62, HC = 3.75, YA = 1.05, B = YA + 0.14

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  kol_kilidi: [-1.28, YA + 0.0755, 0.14], emniyet_kilidi: [XC - 0.09, YA + 0.6, 0.12], takoz: [0.62, YA + 0.14, -0.85], halat: [XC - 0.02, 1.95, 0.0765],
  ankraj: [-XC + 0.2, 0.0805, 0.2], kapasite_levhasi: [-XC, 1.85, 0.187], kolon: [-XC, 2.6, 0.1805], ust_kiris: [0.4, HC + 0.08, 0.0805],
  limit_salteri: [-1.2, HC - 0.1, 0.0355], kaldirma_kolu: [1.089, YA + 0.0335, 0.385], hidrolik: [XC + 0.05, 1, 0.0255], hidrolik_unite: [-1.9, 0.85, 0.1005],
  kumanda: [-1.9, 1.44, 0.2605], pk_etiketi: [-XC, 1.55, 0.1815]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const CIZIM = {
  kolon: `<rect class="cz dolu" x="36" y="8" width="28" height="78"/><path class="cz ince" d="M44 14V80M56 14V80"/><rect class="cz koyu" x="24" y="86" width="52" height="6"/>
    <path class="kus" d="M64 36q-7 4 0 8q-7 4 0 8"/><path class="kus" d="M70 30l8-4M70 58l8 4"/>`,
  ust_kiris: `<rect class="cz dolu" x="14" y="30" width="12" height="62"/><rect class="cz dolu" x="74" y="30" width="12" height="62"/><rect class="cz koyu" x="10" y="20" width="80" height="10"/>
    <path class="kus" d="M14 38Q50 54 86 38" stroke-dasharray="3 2.5"/>`,
  limit_salteri: `<rect class="cz koyu" x="8" y="14" width="84" height="10"/><path class="cz" d="M34 24V56M74 24V56"/><rect class="cz dolu" x="22" y="56" width="66" height="8" rx="4"/>
    <rect class="cz koyu" x="10" y="24" width="14" height="18"/><path class="cz ince" d="M17 42L24 58"/><circle class="kus" cx="17" cy="34" r="12" stroke-dasharray="3 2.5"/><path class="kus" d="M40 76l10 10M50 76l-10 10"/>`,
  kaldirma_kolu: `<g transform="rotate(35 50 50)"><rect class="cz dolu" x="6" y="42" width="56" height="16" rx="2"/><rect class="cz koyu" x="58" y="45" width="32" height="10"/>
    <circle class="cz" cx="13" cy="50" r="4"/><circle class="cz dolu" cx="88" cy="50" r="8"/><path class="kus" d="M38 40l4 6l-4 5l4 7"/></g>`,
  takoz: `<rect x="22" y="30" width="56" height="14" rx="4" fill="#3a3d41" stroke="#2b2f34" stroke-width="2.2"/><rect class="cz dolu" x="28" y="44" width="44" height="10" rx="2"/>
    <rect class="cz koyu" x="40" y="54" width="20" height="30"/><path class="cz ince" d="M40 60H60M40 66H60M40 72H60M40 78H60"/><rect class="cz koyu" x="16" y="84" width="68" height="8"/>
    <path class="kus" d="M30 26 L37 36 L42 29 L49 39 L54 30 L61 38 L66 28"/>`,
  kol_kilidi: `<path class="cz dolu" d="M18 76A32 32 0 0 1 82 76Z"/>${Array.from({ length: 9 }, (_, i) => { const a = rad(-80 + i * 20), s = Math.sin(a), c = Math.cos(a); return `<path class="cz" style="stroke-width:4" d="M${50 + s * 32} ${76 - c * 32}L${50 + s * 38} ${76 - c * 38}"/>` }).join('')}
    <circle class="cz koyu" cx="50" cy="76" r="6"/><rect class="cz koyu" x="44" y="8" width="12" height="18" fill="#f2b200"/><path class="cz" d="M50 26V30"/>
    <path class="kus" d="M50 30V38" stroke-dasharray="2 2"/><path class="kus" d="M68 10l10 10M78 10l-10 10"/>`,
  emniyet_kilidi: `<rect class="cz dolu" x="54" y="6" width="12" height="88"/>${[12, 26, 40, 54, 68, 82].map(y => `<path class="cz koyu" d="M54 ${y}l-10 5v4h10Z"/>`).join('')}
    <circle class="cz koyu" cx="16" cy="50" r="5"/><path class="cz koyu" d="M16 46H34l6 4l-6 4H16Z"/><path class="kus" d="M40 50 L44 52" stroke-dasharray="2 2"/>
    <path class="kus" d="M22 66l9 9M31 66l-9 9"/><path class="kus" d="M30 36Q38 28 46 36" stroke-dasharray="3 2.5"/>`,
  hidrolik: `<rect class="cz dolu" x="36" y="42" width="28" height="48" rx="3"/><rect class="cz" x="44" y="8" width="12" height="32" fill="#fff"/><rect class="cz koyu" x="33" y="36" width="34" height="7"/>
    ${damla(30, 52)}${damla(70, 58)}${damla(28, 70)}<path class="kus" d="M33 44Q28 46 30 50" stroke-dasharray="2 2"/>`,
  halat: `<circle class="cz dolu" cx="50" cy="28" r="20"/><circle class="cz koyu" cx="50" cy="28" r="5"/><path class="cz" d="M30 28V92M70 28V92"/>
    <path class="kus" d="M70 60l-8-6M70 63l9-5M70 66l-7 6M70 69l8 6"/><circle class="kus" cx="70" cy="64" r="13" stroke-dasharray="3 2.5"/>`,
  hidrolik_unite: `<rect class="cz koyu" x="34" y="10" width="32" height="32" rx="4"/><path class="cz ince" d="M38 17H62M38 23H62M38 29H62M38 35H62"/><rect class="cz koyu" x="22" y="42" width="56" height="8"/>
    <rect class="cz dolu" x="24" y="50" width="52" height="36" rx="3"/><path class="cz kesik" d="M28 62H72"/>${damla(36, 94)}${damla(48, 92)}${damla(62, 95)}`,
  kumanda: `<rect class="cz dolu" x="24" y="12" width="40" height="76" rx="5"/><circle cx="44" cy="34" r="8" fill="#2e9e5b" stroke="#2b2f34" stroke-width="2"/><circle cx="44" cy="60" r="8" fill="#3a3d41" stroke="#2b2f34" stroke-width="2"/>
    <path d="M44 30l-4 6h8Z" fill="#fff"/><path d="M44 64l-4-6h8Z" fill="#fff"/><path class="cz" d="M64 68L82 82"/><circle cx="84" cy="83" r="5" fill="#f2b200" stroke="#2b2f34" stroke-width="2"/>
    <path class="kus" d="M36 26l16 16M52 26l-16 16"/>`,
  ankraj: `<path class="cz ince" d="M8 80H92"/><rect class="cz koyu" x="16" y="70" width="68" height="10"/><path class="cz dolu" d="M38 70L40 22H60L62 70Z"/>
    <rect class="cz" x="24" y="56" width="6" height="14" fill="#cfd3d8"/><rect class="cz dolu" x="19" y="62" width="16" height="8"/>
    <rect class="kus" x="65" y="62" width="16" height="8" stroke-dasharray="3 2"/><path class="kus" d="M70 52l6 6M76 52l-6 6"/>`,
  kapasite_levhasi: `<rect x="24" y="10" width="52" height="80" rx="3" fill="#ffc107" stroke="#2b2f34" stroke-width="2.2"/><path class="cz ince" d="M32 20H68M32 26H68" style="stroke:#2b2f34"/>
    <text class="olcu" x="50" y="58" style="font-size:22px">4 t</text><rect class="kus" x="30" y="68" width="40" height="16" stroke-dasharray="3 2"/><text class="olcu k" x="50" y="80" style="font-size:12px">?</text>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (mavi boyalı kolon ve kiriş, gri taşıyıcı ve kollar, siyah kauçuk, çelik halat) ----
const malzemeler = mat => ({
  mavi: mat('#2f5d95', 0.35, 0.42), gri: mat('#5b6168', 0.45, 0.45), kolIc: mat('#8d949b', 0.6, 0.35), kaucuk: mat('#1c1e21', 0.05, 0.85),
  celik: mat('#a7aeb5', 0.85, 0.35), cinko: mat('#b9bfc6', 0.9, 0.3), krom: mat('#dfe3e8', 1, 0.15), sari: mat('#f2b200', 0.1, 0.45),
  tank: mat('#e9e7e0', 0, 0.55), motor: mat('#27323d', 0.4, 0.45), alu: mat('#c3c8ce', 0.8, 0.35), yesil: mat('#2e9e5b', 0.1, 0.4),
  plaka: mat('#3d4248', 0.5, 0.55), kopuk: mat('#d9dbdd', 0, 0.85), halat: mat('#8f969d', 0.9, 0.4), zincir: mat('#3a3f45', 0.7, 0.5),
  arac: mat('#9fb3c8', 0, 0.3, { transparent: true, opacity: 0.16, depthWrite: false })
})

const kt = (w, h, d) => new THREE.BoxGeometry(w, h, d)
const sil = (r1, r2, h, n = 16) => new THREE.CylinderGeometry(r1, r2, h, n)

function modelKur(model, ekle, M) {
  sahneAyari(model)

  // ---- Kolonlar: sac profil (dış plaka, yan plakalar, iç tarafta taşıyıcının kaydığı yarık); sağ kolonun ön yan kapağı açık (içi görünür) ----
  function kolon(s) {
    const x = s * XC, T = 0.012, p = [mesh(kt(T, HC, 0.36), M.mavi, [x + s * 0.144, HC / 2, 0]), mesh(kt(0.3, HC, T), M.mavi, [x, HC / 2, -0.174])]
    if (s > 0) p.push(mesh(kt(0.3, 0.45, T), M.mavi, [x, 0.225, 0.174]), mesh(kt(0.3, HC - 2.45, T), M.mavi, [x, (HC + 2.45) / 2, 0.174]))
    else p.push(mesh(kt(0.3, HC, T), M.mavi, [x, HC / 2, 0.174]))
    for (const z of [-0.13, 0.13]) p.push(mesh(kt(T, HC, 0.1), M.mavi, [x - s * 0.144, HC / 2, z]))
    p.push(mesh(yb(0.32, 0.025, 0.38, 0.006), M.mavi, [x, HC - 0.012, 0]))
    return p
  }
  ekle('kolon', ...kolon(-1), ...kolon(1))

  // ---- Üst bağlantı kirişi + üst limit (araç tavan) şalter çubuğu: askılı köpük kaplı çubuk, solda limit şalteri ----
  ekle('ust_kiris', mesh(yb(2 * XC + 0.32, 0.16, 0.16, 0.02), M.mavi, [0, HC + 0.08, 0]))
  ekle('limit_salteri', mesh(sil(0.03, 0.03, 2.1, 14).rotateZ(Math.PI / 2), M.kopuk, [0, 3.5, 0]),
    ...[-0.85, 0.85].map(x => cubuk([x, HC, 0], [x, 3.5, 0], 0.008, M.celik)),
    mesh(yb(0.09, 0.13, 0.07, 0.01), M.gri, [-1.2, HC - 0.065, 0]), cubuk([-1.2, HC - 0.13, 0], [-1.06, 3.5, 0], 0.006, M.celik),
    mesh(sil(0.014, 0.014, 0.02, 12).rotateX(Math.PI / 2), M.kaucuk, [-1.2, HC - 0.07, 0.04]))

  // ---- Taşıyıcı arabası + iki teleskopik kol + kaldırma takozu + otomatik kol kilidi (her kolonda) ----
  for (const s of [-1, 1]) {
    ekle(null, mesh(yb(0.12, 0.8, 0.34, 0.015), M.gri, [s * (XC - 0.21), YA + 0.22, 0]), mesh(kt(0.1, 0.7, 0.14), M.gri, [s * (XC - 0.12), YA + 0.22, 0]))
    for (const zs of [-1, 1]) {
      const px = s * (XC - 0.36), pz = zs * 0.14, tx = s * 0.62, tz = zs * 0.85
      const ara = f => [px + (tx - px) * f, YA, pz + (tz - pz) * f]
      // Kol mafsalı: üst / alt bağlantı plakası + pim
      ekle(null, mesh(yb(0.16, 0.015, 0.11, 0.004), M.gri, [px + s * 0.05, YA + 0.045, pz]), mesh(yb(0.16, 0.015, 0.11, 0.004), M.gri, [px + s * 0.05, YA - 0.045, pz]),
        mesh(sil(0.022, 0.022, 0.13, 12), M.krom, [px, YA, pz]))
      ekle('kaldirma_kolu', cubuk(ara(0), ara(0.62), 0.05, M.gri, true), cubuk(ara(0.5), ara(1), 0.036, M.kolIc, true))
      // Takoz: dişli çelik ayak + kauçuk pabuç (aracın kaldırma noktasına değer)
      ekle('takoz', mesh(sil(0.05, 0.06, 0.07), M.celik, [tx, YA + 0.07, tz]), mesh(sil(0.075, 0.075, 0.035, 20), M.kaucuk, [tx, YA + 0.122, tz]))
      // Kol kilidi: mafsalda yarım dişli (taşıyıcıya bakan) + yaylı kilit pimi bloğu + çekme halkası
      const t0 = s > 0 ? 0 : Math.PI, kilit = [mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 14, 1, false, t0, Math.PI), M.celik, [px, YA + 0.065, pz])]
      for (let k = 1; k < 8; k++) { const a = t0 + k * Math.PI / 8; kilit.push(mesh(kt(0.016, 0.02, 0.016), M.celik, [px + 0.077 * Math.sin(a), YA + 0.065, pz + 0.077 * Math.cos(a)], [0, a, 0])) }
      kilit.push(mesh(yb(0.03, 0.06, 0.04, 0.006), M.sari, [px + s * 0.077, YA + 0.12, pz]), mesh(sil(0.007, 0.007, 0.03, 8), M.krom, [px + s * 0.077, YA + 0.08, pz]),
        mesh(new THREE.TorusGeometry(0.014, 0.004, 6, 14), M.krom, [px + s * 0.077, YA + 0.165, pz]))
      ekle('kol_kilidi', ...kilit)
    }
  }

  // ---- Mekanik emniyet kilidi (sağ kolon içi): dişli mandal çubuğu + taşıyıcı üstündeki mandal ----
  const LX = XC - 0.09, dis = []
  for (let y = 0.5; y < 2.32; y += 0.1) dis.push(mesh(kt(0.04, 0.022, 0.03), M.celik, [LX, y, 0.12]))
  ekle('emniyet_kilidi', mesh(kt(0.04, 1.9, 0.015), M.celik, [LX, 1.4, 0.1]), ...dis,
    mesh(kt(0.035, 0.025, 0.08), M.zincir, [LX, YA + 0.6, 0.09], [rad(-18), 0, 0]), mesh(yb(0.05, 0.05, 0.05, 0.008), M.sari, [LX, YA + 0.6, 0.03]))

  // ---- Hidrolik silindir (sağ kolon içi, açık kapaktan görünür): gövde, keçe başlığı, krom mil, makara, zincir ----
  const HX = XC + 0.05, HZ = -0.03
  ekle('hidrolik', mesh(sil(0.055, 0.055, 1.6, 20), M.gri, [HX, 0.9, HZ]), mesh(sil(0.065, 0.065, 0.05, 20), M.gri, [HX, 1.72, HZ]),
    mesh(sil(0.028, 0.028, 0.9, 14), M.krom, [HX, 2.15, HZ]), mesh(sil(0.07, 0.07, 0.03, 20).rotateX(Math.PI / 2), M.celik, [HX, 2.63, HZ]),
    mesh(kt(0.012, 2.63 - YA - 0.57, 0.03), M.zincir, [XC - 0.02, (2.63 + YA + 0.57) / 2, HZ]), mesh(kt(0.012, 2.53, 0.03), M.zincir, [XC + 0.12, 1.365, HZ]))

  // ---- Senkronizasyon halatları: her taşıyıcının üstünden kolonda yukarı, kirişin altından karşıya, karşı kolonda aşağı, alt makaradan karşı taşıyıcıya ----
  const HCX = XC - 0.02, HU = HC - 0.04, halat = []
  for (const s of [-1, 1]) {
    const z = s > 0 ? 0.07 : -0.1
    halat.push(cubuk([s * HCX, YA + 0.57, z], [s * HCX, HU, z], 0.006, M.halat), cubuk([s * HCX, HU, z], [-s * HCX, HU, z], 0.006, M.halat),
      cubuk([-s * HCX, HU, z], [-s * HCX, 0.12, z], 0.006, M.halat), cubuk([-s * (XC - 0.08), 0.12, z], [-s * (XC - 0.08), YA - 0.13, z], 0.006, M.halat),
      mesh(sil(0.032, 0.032, 0.02, 14).rotateX(Math.PI / 2), M.celik, [-s * (XC - 0.05), 0.12, z]),
      mesh(sil(0.03, 0.03, 0.02, 14).rotateX(Math.PI / 2), M.celik, [s * HCX, HU, z]), mesh(sil(0.03, 0.03, 0.02, 14).rotateX(Math.PI / 2), M.celik, [-s * HCX, HU, z]))
  }
  ekle('halat', ...halat)

  // ---- Hidrolik ünite (sol kolonun dış yüzünde): yağ tankı, pompa bloğu, motor, hortum ----
  ekle('hidrolik_unite', mesh(yb(0.22, 0.36, 0.24, 0.02), M.tank, [-1.9, 0.95, -0.02]), mesh(yb(0.2, 0.08, 0.2, 0.01), M.alu, [-1.9, 1.17, -0.02]),
    mesh(sil(0.095, 0.095, 0.3, 24), M.motor, [-1.9, 1.36, -0.02]), mesh(sil(0.07, 0.08, 0.05, 20), M.motor, [-1.9, 1.535, -0.02]),
    mesh(sil(0.02, 0.02, 0.03, 10), M.kaucuk, [-1.95, 1.145, -0.1]), cubuk([-1.82, 1.17, 0.05], [-1.765, 1.17, 0.05], 0.014, M.kaucuk))

  // ---- Kumanda kutusu: yukarı (yeşil) ve aşağı (siyah) düğmesi, sarı kilit bırakma kolu ----
  ekle('kumanda', mesh(yb(0.16, 0.26, 0.09, 0.012), M.tank, [-1.9, 1.38, 0.2]),
    mesh(sil(0.022, 0.022, 0.02, 16).rotateX(Math.PI / 2), M.yesil, [-1.9, 1.44, 0.25]), mesh(sil(0.022, 0.022, 0.02, 16).rotateX(Math.PI / 2), M.kaucuk, [-1.9, 1.36, 0.25]),
    cubuk([-1.84, 1.3, 0.22], [-1.76, 1.24, 0.29], 0.008, M.krom), mesh(new THREE.SphereGeometry(0.02, 12, 10), M.sari, [-1.76, 1.24, 0.29]))

  // ---- Kapı çarpma köşebentleri (kolon iç köşelerinde kauçuk) + ayak koruma (sarı, kolon tabanında) ----
  for (const s of [-1, 1]) {
    ekle(null, mesh(yb(0.03, 0.9, 0.03, 0.008), M.kaucuk, [s * (XC - 0.15), 0.75, 0.18]), mesh(yb(0.03, 0.9, 0.03, 0.008), M.kaucuk, [s * (XC - 0.15), 0.75, -0.18]),
      mesh(yb(0.05, 0.22, 0.3, 0.01), M.sari, [s * (XC - 0.2), 0.13, 0]))
  }

  // ---- Taban plakaları + ankraj cıvataları (her kolonda dört cıvata) ----
  const civata = (x, z) => [mesh(sil(0.012, 0.012, 0.07, 8), M.cinko, [x, 0.045, z]), mesh(sil(0.028, 0.028, 0.005, 14), M.cinko, [x, 0.0225, z]), mesh(sil(0.022, 0.022, 0.02, 6), M.cinko, [x, 0.033, z])]
  for (const s of [-1, 1]) {
    ekle(null, mesh(yb(0.5, 0.02, 0.5, 0.005), M.plaka, [s * XC, 0.01, 0]))
    ekle('ankraj', ...[-0.2, 0.2].flatMap(dx => [-0.2, 0.2].flatMap(dz => civata(s * XC + dx, dz))))
  }

  // ---- Kapasite levhası (sol kolon önünde, sarı, "4 t") ----
  const kapDoku = tuvalDoku(240, 320, (c, w, h) => {
    c.fillStyle = '#ffc107'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f2328'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '800 22px Segoe UI, Arial'; c.fillText('KALDIRMA', w / 2, 46); c.fillText('KAPASİTESİ', w / 2, 72)
    c.fillRect(28, 88, w - 56, 3)
    c.font = '800 96px Segoe UI, Arial'; c.fillText('4 t', w / 2, 196)
    c.font = '700 24px Segoe UI, Arial'; c.fillText('4000 kg', w / 2, 240); c.font = '600 18px Segoe UI, Arial'; c.fillText('Lift L-2', w / 2, 284)
  })
  ekle('kapasite_levhasi', mesh(yb(0.25, 0.33, 0.006, 0.003), M.cinko, [-XC, 1.85, 0.183]), mesh(new THREE.PlaneGeometry(0.24, 0.32), new THREE.MeshStandardMaterial({ map: kapDoku, roughness: 0.5 }), [-XC, 1.85, 0.1865]))

  // ---- Periyodik kontrol etiketi: sol kolon önünde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.06, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [-XC, 1.55, 0.181]))

  // ---- Sade, yarı saydam otomobil silueti (takozların üstünde; gölge vermez, vurgulanmaz) ----
  for (const [geo, p] of [[yb(1.76, 0.6, 4.4, 0.2), [0, B + 0.3, 0]], [yb(1.5, 0.46, 2.3, 0.2), [0, B + 0.83, -0.15]],
    ...[-1, 1].flatMap(x => [-1, 1].map(z => [sil(0.31, 0.31, 0.2, 24).rotateZ(Math.PI / 2), [x * 0.78, B + 0.12, z * 1.35]]))]) {
    const n = mesh(geo, M.arac, p); n.renderOrder = 2; model.add(n)
  }
}

// ---- Büyük model için ışık ve kamera (taslaktaki gibi): güneş daha uzakta, gölge haritası 2048, gölge kamerası 25 m; kamera uzak düzlemi 80 m (dar ve uzun sahnede model kırpılmasın) ----
// shortcut: sahne.js'te güneş ve kamera uzaklığı seçeneği yok; güneş sahnedeki ışıktan (ilk çizimden önce), uzak düzlem ilk onBeforeRender'da ayarlanıyor. Seçenek eklenirse oraya taşınmalı.
function sahneAyari(model) {
  const sahne = model.parent // sahne.js modeli sahneye ekleyip modelKur'u çağırır; sahnesiz (testte) ayar yok
  const gunes = sahne?.children.find(n => n.isDirectionalLight)
  if (!gunes) return
  gunes.position.set(4, 9, 5.5)
  gunes.shadow.mapSize.set(2048, 2048)
  gunes.shadow.camera.far = 25
  sahne.onBeforeRender = (_, __, cam) => {
    delete sahne.onBeforeRender // yalnız ilk çizimde
    cam.far = 80
    cam.updateProjectionMatrix()
  }
}

export default {
  ADLAR: MODEL_PARCALARI['arac-kaldirma-lifti'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 3.4, platform: { r: [2.6, 2.64], olcek: 1, z: true }
}
