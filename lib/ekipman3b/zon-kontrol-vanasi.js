// Kat / zon kontrol vanası grubu 3B bulgu görünümü (sahne: sahne.js).
// Model: besleme kolonu x = CX'te dikey, zon hattı y = HY'de +x yönünde (DN100): kelebek vana → akış anahtarı → manometre → test ve drenaj kolu. Önü +z; ölçüler metre.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { CATLAK, boru, cark, flans, hat, isikliEkle, kaplin, kartLevha, kartManometre, kuresel, levha, malzemeler, manometre, pkBoru, sil, yonlu, zincir } from './yangin-boru'
import { damla, mesh, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const R = 0.057, FR = 0.11 // boru ve flanş yarıçapı
const HY = 1.05, CX = -0.62 // zon hattı yüksekliği, kolon ekseni
const VX = -0.3, AX = 0.02, MX = 0.21, TX = 0.37, SX = 0.62, UX = 0.86 // vana, akış anahtarı, manometre, test kolu, destek, hat ucu
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1]

const NOKTA = {
  besleme_kolonu: [CX, 0.5, R], kelebek_vana: [VX, HY, 0.1], konum_gostergesi: [VX, HY + 0.275, 0], izleme_anahtari: [VX - 0.085, HY + 0.19, 0.04], akis_anahtari: [AX, HY + 0.17, 0.045],
  manometre: [MX, HY + 0.25, 0.018], manometre_vanasi: [MX, HY + 0.12, 0.035], test_drenaj_vanasi: [TX, HY - 0.17, 0.06], gozetleme_cami: [TX, HY - 0.36, 0.04], drenaj_hatti: [TX, 0.3, 0.03],
  kaplin: [0.5, HY, R + 0.02], zon_borusu: [0.76, HY, R], boru_destegi: [SX, 0.35, 0.03], izleme_modulu: [SX, 0.72, 0.075], zon_levhasi: [-0.12, 0.72, 0.012], pk_etiketi: [CX, 0.76, R + 0.002]
}
const YON = Object.fromEntries(['manometre', 'zon_levhasi', 'pk_etiketi', 'izleme_modulu'].map(k => [k, Z]))
const yuzArkasi = yonArkasi(YON)

const CIZIM = {
  besleme_kolonu: `<rect class="cz dolu" x="28" y="6" width="24" height="88"/><path class="cz dolu" d="M52 38H92V60H52Z"/><rect class="cz koyu" x="22" y="78" width="36" height="7"/><circle class="kus dolu" cx="36" cy="24" r="2.4"/><circle class="kus dolu" cx="44" cy="30" r="2"/><path class="kus" d="M30 18H50V36H30Z" stroke-dasharray="3 2.5"/>`,
  kelebek_vana: `<circle class="cz dolu" cx="50" cy="58" r="32"/><circle class="cz ak" cx="50" cy="58" r="22"/><ellipse class="cz koyu" cx="50" cy="58" rx="8" ry="22"/><rect class="cz koyu" x="44" y="10" width="12" height="17"/><path class="kus" d="M74 40A30 30 0 0 1 74 76M74 76l0-9M74 76l-9-2"/>${damla(30, 94)}`,
  konum_gostergesi: `<circle class="cz dolu" cx="50" cy="50" r="36"/><path class="cz" d="M18 50H26M74 50H82M50 18V26M50 74V82"/><rect x="44" y="24" width="12" height="52" rx="4" fill="#f2b200" stroke="#2b2f34" stroke-width="2.2" transform="rotate(35 50 50)"/><path class="kus" d="M50 10A40 40 0 0 1 86 32M86 32l1-10M86 32l-10-1"/>`,
  izleme_anahtari: `<rect class="cz dolu" x="16" y="30" width="46" height="44" rx="4"/><path class="cz koyu" d="M62 44H78V52H62Z"/><circle class="cz koyu" cx="84" cy="48" r="7"/><path class="cz" d="M30 74V92"/><path class="kus" d="M24 58H34L48 44M46 58H54"/><path class="kus" d="M22 84l16 6M38 82l-16 10"/>`,
  akis_anahtari: `<path class="cz dolu" d="M6 58H94V88H6Z"/><rect class="cz koyu" x="42" y="46" width="16" height="12"/><rect class="cz dolu" x="28" y="14" width="44" height="32" rx="4"/><path class="cz" d="M50 58V82"/><path class="kus" d="M50 60Q50 74 62 82" stroke-dasharray="3 2.5"/><path class="cz ince" d="M12 73H34M28 68l6 5-6 5"/><path class="kus" d="M38 24l12 12M50 24l-12 12"/>`,
  manometre: kartManometre(CATLAK),
  manometre_vanasi: `<rect class="cz koyu" x="44" y="6" width="12" height="24"/><path class="cz dolu" d="M32 30H68V70H32Z"/><rect class="cz koyu" x="44" y="70" width="12" height="24"/><circle class="cz koyu" cx="50" cy="50" r="8"/><path class="kus" d="M50 50H92" stroke-width="5"/>${damla(26, 82)}${damla(34, 90)}`,
  test_drenaj_vanasi: `<rect class="cz dolu" x="38" y="6" width="24" height="18"/><path class="cz dolu" d="M30 24H70V72H30Z"/><rect class="cz dolu" x="38" y="72" width="24" height="20"/><circle class="cz koyu" cx="50" cy="48" r="9"/><path class="cz" d="M50 48L84 34" stroke-width="5"/><text class="olcu" x="40" y="37">T</text><text class="olcu" x="60" y="68">D</text><path class="kus" d="M84 48A36 36 0 0 1 66 78M66 78l9 0M66 78l2-9"/>${damla(26, 86)}`,
  gozetleme_cami: `<rect class="cz dolu" x="36" y="4" width="28" height="18"/><rect class="cz dolu" x="36" y="78" width="28" height="18"/><rect class="cz koyu" x="24" y="22" width="52" height="56" rx="6"/><circle class="cz ak" cx="50" cy="50" r="20"/><path class="kus" d="M42 34L50 46L45 52L54 66M50 46L62 42"/>`,
  drenaj_hatti: `<path class="cz dolu" d="M38 6H62V70H38Z"/><path class="cz koyu" d="M26 78H74L66 94H34Z"/><path class="kus" d="M40 44Q50 38 60 44V66H40Z" stroke-dasharray="3 2"/><path class="kus" d="M74 48l12 12M86 48l-12 12"/>`,
  kaplin: `<rect class="cz dolu" x="4" y="38" width="92" height="28"/><rect class="cz koyu" x="34" y="28" width="32" height="48" rx="4"/><rect class="cz koyu" x="40" y="16" width="20" height="12" rx="2"/><path class="kus" d="M36 12H64" stroke-dasharray="3 2"/>${damla(42, 88)}${damla(56, 92)}`,
  zon_borusu: `<rect class="cz dolu" x="4" y="36" width="92" height="28"/><path class="cz ince" d="M12 50H34M28 45l6 5-6 5"/><circle class="kus dolu" cx="58" cy="46" r="2.6"/><circle class="kus dolu" cx="68" cy="54" r="2"/><path class="kus" d="M48 38H80V62H48Z" stroke-dasharray="3 2.5"/>${damla(64, 78)}`,
  boru_destegi: `<circle class="cz dolu" cx="50" cy="28" r="18"/><path class="cz" d="M28 28A22 22 0 0 0 72 28"/><rect class="cz koyu" x="44" y="50" width="12" height="36"/><rect class="cz koyu" x="28" y="86" width="44" height="7"/><path class="kus" d="M44 60L56 68M56 60L44 68"/><path class="kus" d="M22 82l-6 8M78 82l6 8"/>`,
  izleme_modulu: `<rect class="cz dolu" x="22" y="20" width="56" height="46" rx="4"/><circle cx="36" cy="34" r="4" fill="#2e7d32"/><circle cx="50" cy="34" r="4" fill="#d32f2f"/><path class="cz ince" d="M32 50H68"/><path class="cz" d="M40 66V78Q40 92 20 92"/><path class="kus" d="M60 66V76M60 84V92M54 78l12 4"/>`,
  zon_levhasi: kartLevha('ZON 2', 18),
  pk_etiketi: pkEtiketi()
}

function modelKur(model, sahneEkle, M) {
  const ekle = isikliEkle(sahneEkle)
  const hx = (x0, x1, r = R, m = M.boru) => boru([x0, HY, 0], [x1, HY, 0], r, m)

  // ---- Besleme kolonu: zemin flanşı, dikey boru, zon ayrımı (T) ve üst flanş ----
  ekle('besleme_kolonu', boru([CX, 0, 0], [CX, 1.62, 0], R + 0.008, M.boru), flans([CX, 0.018, 0], Y, FR + 0.01, M), flans([CX, 1.62, 0], Y, FR + 0.01, M),
    yonlu([CX, HY, 0], Y, sil(R + 0.016, -0.1, 0.1, M.dokum)), boru([CX, HY, 0], [CX + 0.13, HY, 0], R + 0.006, M.dokum))

  // ---- Kelebek vana: iki flanş arasında gövde, boyun, dişli kutusu, öne bakan el çarkı ----
  ekle(null, hx(CX + 0.13, VX - 0.03))
  ekle('kelebek_vana', flans([VX - 0.043, HY, 0], X, FR, M), flans([VX + 0.043, HY, 0], X, FR, M), yonlu([VX, HY, 0], X, sil(0.098, -0.026, 0.026, M.celik, 36)),
    boru([VX, HY + 0.09, 0], [VX, HY + 0.16, 0], 0.024, M.celik), mesh(yb(0.1, 0.085, 0.1, 0.012), M.celik, [VX, HY + 0.195, 0]),
    boru([VX + 0.02, HY + 0.19, 0.04], [VX + 0.02, HY + 0.19, 0.2], 0.01, M.krom, 12), yonlu([VX + 0.02, HY + 0.19, 0.2], Z, ...cark(0.085, M.dokum)))
  // Konum göstergesi: dişli kutusu üstünde sarı ok (boruya paralel = açık)
  ekle('konum_gostergesi', yonlu([VX, HY + 0.237, 0], Y, sil(0.036, 0, 0.014, M.siyah)), mesh(yb(0.064, 0.012, 0.018, 0.004), M.sari, [VX - 0.002, HY + 0.257, 0]), mesh(new THREE.ConeGeometry(0.016, 0.022, 4).rotateZ(-Math.PI / 2), M.sari, [VX + 0.036, HY + 0.257, 0]))
  // İzleme anahtarı: dişli kutusunun soluna bağlı küçük kutu
  ekle('izleme_anahtari', mesh(yb(0.07, 0.07, 0.075, 0.008), M.gri, [VX - 0.085, HY + 0.195, 0]), mesh(yb(0.074, 0.014, 0.079, 0.005), M.dokum, [VX - 0.085, HY + 0.234, 0]), boru([VX - 0.12, HY + 0.18, 0], [VX - 0.14, HY + 0.18, 0], 0.012, M.siyah, 12))

  // ---- Zon hattı ve oluklu kaplinler ----
  ekle('zon_borusu', hx(VX + 0.03, UX), flans([UX, HY, 0], X, FR, M))
  ekle('kaplin', kaplin([-0.15, HY, 0], X, R, M), kaplin([0.5, HY, 0], X, R, M))

  // ---- Akış anahtarı: boruya U cıvatalı semer, boyun, kutu ----
  ekle('akis_anahtari', yonlu([AX, HY, 0], X, sil(R + 0.007, -0.035, 0.035, M.galvaniz)), ...[-0.022, 0.022].flatMap(x => [-1, 1].map(s => boru([AX + x, HY, s * (R + 0.008)], [AX + x, HY + 0.085, s * (R + 0.008)], 0.004, M.cinko, 8))),
    mesh(yb(0.08, 0.012, 0.15, 0.003), M.galvaniz, [AX, HY + 0.075, 0]), boru([AX, HY + 0.05, 0], [AX, HY + 0.13, 0], 0.02, M.pirinc, 8), mesh(yb(0.11, 0.075, 0.085, 0.008), M.dokum, [AX, HY + 0.165, 0]), mesh(yb(0.114, 0.012, 0.089, 0.004), M.gri, [AX, HY + 0.208, 0]))

  // ---- Manometre ve altındaki küçük vana ----
  ekle(null, boru([MX, HY + 0.05, 0], [MX, HY + 0.2, 0], 0.009, M.krom, 12))
  ekle('manometre_vanasi', kuresel([MX, HY + 0.12, 0], Y, 0.013, M, { kol: M.mavi }))
  ekle('manometre', manometre([MX, HY + 0.26, 0], M, { r: 0.055, deger: 8 }))

  // ---- Test ve drenaj kolu: T, üç konumlu vana, gözetleme camı, drenaj borusu ----
  ekle(null, yonlu([TX, HY, 0], X, sil(R + 0.01, -0.05, 0.05, M.dokum)), boru([TX, HY - 0.05, 0], [TX, HY - 0.13, 0], 0.028, M.boru))
  ekle('test_drenaj_vanasi', yonlu([TX, HY - 0.17, 0], Y, sil(0.042, -0.035, 0.035, M.pirinc), sil(0.045, 0.03, 0.055, M.pirinc, 6), sil(0.045, -0.055, -0.03, M.pirinc, 6)), boru([TX, HY - 0.17, 0.03], [TX, HY - 0.17, 0.066], 0.014, M.pirinc, 12),
    mesh(yb(0.15, 0.022, 0.009, 0.004), M.mavi, [TX + 0.055, HY - 0.17, 0.066]))
  ekle(null, boru([TX, HY - 0.22, 0], [TX, HY - 0.31, 0], 0.022, M.galvaniz))
  // Gözetleme camı: pirinç kafes içinde saydam silindir (iki yanda çubuk)
  ekle('gozetleme_cami', yonlu([TX, HY - 0.36, 0], Y, sil(0.038, 0.032, 0.052, M.pirinc, 8), sil(0.038, -0.052, -0.032, M.pirinc, 8), sil(0.029, -0.033, 0.033, M.cam), ...[-1, 1].map(s => mesh(yb(0.01, 0.07, 0.016, 0.003), M.pirinc, [s * 0.034, 0, 0]))))
  ekle('drenaj_hatti', boru([TX, HY - 0.41, 0], [TX, 0.08, 0], 0.022, M.galvaniz), yonlu([TX, 0, 0], Y, sil([0.03, 0.058], 0.02, 0.095, M.dokum), sil(0.042, 0, 0.02, M.dokum)))

  // ---- Boru desteği: taban, dikme, borunun altına oturan yarım yatak ----
  ekle('boru_destegi', mesh(yb(0.17, 0.012, 0.17, 0.003), M.galvaniz, [SX, 0.006, 0]), mesh(yb(0.05, HY - R - 0.02, 0.05, 0.004), M.galvaniz, [SX, (HY - R - 0.01) / 2, 0]), mesh(yb(0.08, 0.012, 0.12, 0.003), M.galvaniz, [SX, HY - R - 0.014, 0]),
    yonlu([SX, HY, 0], X, sil(R + 0.007, -0.022, 0.022, M.galvaniz)), ...[-1, 1].map(s => boru([SX, HY - R - 0.02, s * (R + 0.012)], [SX, HY, s * (R + 0.012)], 0.005, M.cinko, 8)),
    ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => boru([SX + a * 0.065, 0.01, b * 0.065], [SX + a * 0.065, 0.024, b * 0.065], 0.009, M.cinko, 6)))

  // ---- İzleme modülü (destek dikmesinde) ve anahtarlardan gelen kablolar ----
  const modulDoku = tuvalDoku(192, 224, (c, w, h) => {
    c.fillStyle = '#f3f3f0'; c.fillRect(0, 0, w, h); c.fillStyle = '#c62828'; c.fillRect(0, 0, w, 52); c.fillStyle = '#ffffff'; c.font = '800 25px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('ZON MODÜLÜ', w / 2, 35)
    c.fillStyle = '#2b2f34'; c.font = '700 22px Segoe UI, Arial'; c.textAlign = 'left'
    for (const [y, t, r] of [[96, 'NORMAL', '#2e9d3a'], [144, 'AKIŞ', '#9b3b3b'], [192, 'VANA', '#b58a2a']]) { c.fillStyle = r; c.beginPath(); c.arc(36, y, 12, 0, Math.PI * 2); c.fill(); c.fillStyle = '#2b2f34'; c.fillText(t, 62, y + 8) }
  })
  const kablo = n => hat(n, 0.0055, M.siyah, 0.025)
  ekle('izleme_modulu', mesh(yb(0.13, 0.15, 0.05, 0.007), M.beyaz, [SX, 0.72, 0.05]), mesh(new THREE.PlaneGeometry(0.118, 0.138), new THREE.MeshStandardMaterial({ map: modulDoku, roughness: 0.5 }), [SX, 0.72, 0.0757]),
    kablo([[VX - 0.14, HY + 0.18, 0], [VX - 0.18, HY + 0.18, 0], [VX - 0.18, HY + 0.13, -0.09], [SX - 0.03, HY + 0.13, -0.09], [SX - 0.03, 0.72, -0.09], [SX - 0.03, 0.72, 0.03]]),
    kablo([[AX, HY + 0.17, -0.04], [AX, HY + 0.17, -0.105], [AX, HY + 0.13, -0.105], [SX + 0.03, HY + 0.13, -0.105], [SX + 0.03, 0.74, -0.105], [SX + 0.03, 0.74, 0.03]]))

  // ---- Zon levhası: hatta zincirle asılı ----
  const l = levha(0.34, 0.2, [['ZON KONTROL VANASI', 1], ['2. KAT - DOĞU', 1.35], ['NORMALDE AÇIK', 1]]); l.position.set(-0.12, 0.72, 0)
  const LX = [-0.22, -0.045]
  ekle('zon_levhasi', l, ...LX.flatMap(x => [...zincir([x, 0.985, 0], [x, 0.825, 0], 0, M, 11), yonlu([x, HY, 0], X, mesh(new THREE.TorusGeometry(R + 0.004, 0.004, 6, 36).rotateX(Math.PI / 2), M.cinko))]))

  ekle('pk_etiketi', pkBoru([CX, 0.76, 0], R + 0.008, 0.095))
}

export default {
  ADLAR: MODEL_PARCALARI['zon-kontrol-vanasi'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 1.6, platform: { r: [1.0, 1.02], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
