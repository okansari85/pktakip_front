// Depolama rafı (paletli, 2 göz 3 kat) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\depolama-rafi-bulgu-3b.html.
// Model: x raf boyunca, +z ön (koridor), y yukarı; ölçüler metre (yarı ölçek).
// Taslaktan farkı: model kusursuz çizilir (uygun rafta da görünür): kirişte sehim yok, bütün dübeller ve pimler takılı, koruyucular yerinde.
// Bir anahtar parçanın bütün örneklerini kapsar (bütün dikmeler, kirişler, pimler, dübeller, koruyucular). Kart çizimleri taslaktaki gibi kusuru gösterir.
// Taslaktaki tür ayarları korunur: dikdörtgen beton zemin, ilk açı önden-soldan, arka kuralı noktanın yüzüne göre (varsayılan ön yüz), seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Raf ölçüleri: çerçeve x konumları, ön / arka dikme z, dikme yüksekliği, kiriş seviyeleri (üst yüzü)
const BX = [-1.4, 0, 1.4], ZF = 0.3, ZB = -0.3, HU = 2.3, LV = [0.55, 1.25, 1.95]
const KL = 1.4 - 0.064 // kiriş boyu (dikme yüzleri arası)
const UX = -1.62, AZ = ZB - 0.035 // uç bariyer x, düşme ağı z

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  dikme: [0, 0.4, ZF + 0.026], kiris: [-0.7, LV[0] - 0.05, ZF + 0.021], kilit_pimi: [-0.05, LV[1] - 0.02, ZF + 0.0485], ankraj: [-0.055, 0.035, ZB],
  dikme_koruyucu: [BX[2], 0.22, ZF + 0.0515], kapasite_levhasi: [-1.446, 1.55, 0], capraz: [BX[0] - 0.0105, 0.88, 0], raf_izgara: [0.5, LV[1] + 0.0045, 0.25],
  ayak_plakasi: [BX[2] - 0.04, 0.012, ZB + 0.038], uc_bariyer: [UX, 0.386, 0], dusme_agi: [1.05, 0.8, AZ], yuk: [-0.35, 0.75, 0.2855], pk_etiketi: [BX[2], 1.45, ZF + 0.0265]
}
// Arka kuralı: kamera noktanın baktığı yüzün (YON; yoksa ön yüz +z) gerisindeyse nokta arkada.
// Arka ayak plakası, dübel, uç bariyeri ve ağ gözlerin içinden her açıdan görünür.
const YON = { kapasite_levhasi: [-1, 0, 0], capraz: [-1, 0, 0] }
const HER_ACIDAN = new Set(['ankraj', 'ayak_plakasi', 'uc_bariyer', 'dusme_agi'])
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const delikler = (x, ys) => ys.map(y => `<rect x="${x - 2}" y="${y}" width="4" height="6" rx="2" fill="#7b8189"/>`).join('')
const CIZIM = {
  dikme: `<path class="cz dolu" d="M42 8H58V42L63 56L58 70V92H42V70L47 56L42 42Z"/>${delikler(50, [14, 24, 34, 76, 84])}
    <path class="kus" d="M58 42L63 56L58 70M42 42L47 56L42 70"/><path class="kus" d="M84 56H70M75 50L69 56L75 62"/>`,
  capraz: `<rect class="cz dolu" x="14" y="8" width="9" height="84"/><rect class="cz dolu" x="77" y="8" width="9" height="84"/>
    <path class="cz" d="M23 16H77M23 84H77M23 16L77 38L23 60"/><path class="cz" d="M23 60L44 69"/><path class="kus" d="M50 71.5L77 84M44 69l4 -5M48 73l3 -5" stroke-dasharray="3 2.5"/>`,
  kiris: `<rect class="cz koyu" x="8" y="30" width="8" height="34"/><rect class="cz koyu" x="84" y="30" width="8" height="34"/><rect class="cz dolu" x="16" y="38" width="68" height="12"/>
    <path class="kus" d="M16 50Q50 66 84 50M16 62Q50 78 84 62" stroke-dasharray="3 2.5"/><path class="kus" d="M50 22V34M45 29L50 35L55 29"/><text class="olcu k" x="50" y="88">sehim</text>`,
  kilit_pimi: `<rect class="cz dolu" x="22" y="10" width="14" height="80"/><rect class="cz koyu" x="36" y="20" width="18" height="56"/><rect class="cz dolu" x="54" y="30" width="36" height="22"/>
    <path class="cz" d="M40 30h6M40 46h6M40 62h6"/><circle class="kus" cx="45" cy="24" r="5" stroke-dasharray="2.5 2"/><path class="kus" d="M45 29Q50 44 60 50"/><rect class="kus dolu" x="57" y="50" width="6" height="18" rx="2"/>`,
  raf_izgara: `<path class="cz dolu" d="M10 64L30 34H90L70 64Z"/>${[1, 2, 3, 4, 5].map(k => `<path class="cz ince" d="M${10 + k * 10} 64L${30 + k * 10} 34"/>`).join('')}
    <path class="cz ince" d="M17 54H77M23 44H83"/><path class="cz" d="M10 64v6H70v-6M70 70L90 40V34"/><path class="kus" d="M38 46Q48 60 60 46" stroke-dasharray="3 2"/>`,
  ayak_plakasi: `<path class="cz ince" d="M6 78H94"/><rect class="cz dolu" x="40" y="10" width="20" height="58"/><rect class="cz koyu" x="18" y="68" width="64" height="10"/>
    <circle cx="28" cy="73" r="3" fill="#7b8189"/><circle cx="72" cy="73" r="3" fill="#7b8189"/><path class="kus" d="M56 68 L62 74 L58 78"/>`,
  ankraj: `<path class="cz ince" d="M6 78H94"/><rect class="cz dolu" x="40" y="10" width="20" height="58"/><rect class="cz koyu" x="16" y="68" width="68" height="10"/>
    <rect class="cz" x="22" y="56" width="6" height="12" fill="#cfd3d8"/><rect class="cz dolu" x="18" y="62" width="14" height="6"/><path class="cz ince" d="M25 78v12"/>
    <rect class="kus" x="68" y="58" width="14" height="10" stroke-dasharray="3 2"/><path class="kus" d="M72 44l6 6M78 44l-6 6"/>`,
  dikme_koruyucu: `<rect class="cz dolu" x="42" y="6" width="16" height="86"/>${delikler(50, [12, 22, 32])}<path class="cz ince" d="M6 92H94"/>
    <g transform="rotate(12 50 70)"><rect class="cz" x="30" y="46" width="40" height="44" fill="#f2b600"/><path class="cz ince" d="M30 60L44 46M30 76L60 46M38 90L70 58M54 90L70 74" stroke="#26282b"/></g>
    <path class="kus" d="M80 40l6 -6M86 40l-6 -6"/><path class="kus" d="M18 90L28 80" stroke-dasharray="3 2"/>`,
  uc_bariyer: `<path class="cz ince" d="M6 86H94"/><rect class="cz" x="18" y="34" width="10" height="52" fill="#f2b600"/><rect class="cz" x="72" y="34" width="10" height="52" fill="#f2b600"/>
    <rect class="cz" x="28" y="40" width="44" height="8" fill="#f2b600"/><rect class="cz" x="28" y="62" width="44" height="7" fill="#f2b600"/><rect x="18" y="46" width="10" height="6" fill="#26282b"/><rect x="72" y="46" width="10" height="6" fill="#26282b"/>
    <path class="kus" d="M42 40Q50 50 58 40" stroke-dasharray="3 2"/>`,
  dusme_agi: `<rect class="cz" x="12" y="12" width="76" height="76" fill="#f4f5f6"/>${[1, 2, 3, 4, 5, 6].map(k => `<path class="cz ince" d="M${12 + k * 10.9} 12V88M12 ${12 + k * 10.9}H88"/>`).join('')}
    <path class="kus" d="M52 38L58 48L50 56L60 66" /><path class="kus" d="M46 44L54 52L46 60" stroke-dasharray="2.5 2"/>`,
  kapasite_levhasi: `<rect class="cz" x="14" y="22" width="72" height="56" rx="3" fill="#fff"/><rect x="15" y="23" width="70" height="12" fill="#1f5fae"/>
    <text class="olcu" x="50" y="58" font-size="14">1000 kg</text><path class="cz ince" d="M28 66H72"/><path class="kus" d="M26 70h48M26 74h40" stroke-dasharray="3 2.5"/><text class="olcu k" x="50" y="92">kat yükü?</text>`,
  yuk: `<rect class="cz" x="20" y="22" width="28" height="26" fill="#c69a63"/><rect class="cz" x="52" y="22" width="28" height="26" fill="#b5884f"/>
    <rect class="cz" x="20" y="48" width="28" height="24" fill="#b5884f"/><rect class="cz" x="52" y="48" width="28" height="24" fill="#c69a63"/>
    <rect class="cz" x="16" y="72" width="68" height="6" fill="#c9a676"/><path class="cz" d="M20 78v8M50 78v8M80 78v8M16 86H84"/><path class="kus" d="M50 6V18M45 13L50 19L55 13"/>`,
  pk_etiketi: pkEtiketi()
}

// Tekrarlı tuval dokusu (dikme delikleri, tel ızgara, ağ gözü, koruyucu şeridi)
const tekrarli = (w, h, ciz, rx, ry) => { const d = tuvalDoku(w, h, ciz); d.wrapS = d.wrapT = THREE.RepeatWrapping; d.repeat.set(rx, ry); return d }
// Tel ızgara / ağ gözü: saydam zemin üstünde çizgiler
const gozDoku = (rx, ry, kal) => tekrarli(32, 32, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, kal); c.fillRect(0, 0, kal, h) }, rx, ry)

// ---- Malzemeler (mavi boyalı dikme, turuncu kiriş, galvaniz, ahşap palet, karton koli) ----
function malzemeler(mat) {
  // Dikme delikleri: beyaz zemin üstünde koyu damla delik (malzeme rengi maviyi verir; vurguda kırmızı olur)
  const delikDoku = tekrarli(32, 64, (c, w, h) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a222b'
    c.beginPath(); c.roundRect(11, 14, 10, 30, 5); c.fill(); c.beginPath(); c.arc(16, 44, 7, 0, Math.PI * 2); c.fill()
  }, 1, HU / 0.08)
  // Koruyucu: sarı üstünde siyah çapraz şerit (renk malzemeden)
  const seritDoku = tekrarli(64, 64, (c, w, h) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#26282b'
    for (let k = -64; k < 128; k += 32) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + 16, 0); c.lineTo(k + 16 - 64, 64); c.lineTo(k - 64, 64); c.fill() }
  }, 1, 2)
  return {
    dikme: mat('#1f5fae', 0.35, 0.45, { map: delikDoku }), capraz: mat('#2a6bb8', 0.35, 0.45), kiris: mat('#f07c1a', 0.3, 0.42), baglanti: mat('#d96a10', 0.3, 0.45),
    cinko: mat('#bfc5cb', 0.9, 0.3), pim: mat('#d8b13a', 0.9, 0.3), plaka: mat('#5d646b', 0.5, 0.5),
    izgara: mat('#9aa1a8', 0.7, 0.35, { map: gozDoku(26, 12, 6), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }),
    ag: mat('#4a5057', 0.1, 0.7, { map: gozDoku(22, 28, 2), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }),
    sari: mat('#f2b600', 0.1, 0.5), seritli: mat('#f2b600', 0.1, 0.5, { map: seritDoku }), siyah: mat('#26282b', 0.1, 0.6),
    palet: mat('#c9a676', 0, 0.85), palet2: mat('#b8945f', 0, 0.85), koli: mat('#c69a63', 0, 0.8), koli2: mat('#b5884f', 0, 0.8), bant: mat('#e8dcc4', 0, 0.5)
  }
}

const kt = (w, h, d) => new THREE.BoxGeometry(w, h, d)
const grup = (...n) => { const g = new THREE.Group(); g.add(...n); return g }

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslak: kiriş turuncu, koruyucu / bariyer sarı; fark edilsin). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; hepsine siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }

  // ---- Dikmeler (delikli, mavi) + ayak plakaları + ankraj dübelleri ----
  for (const x of BX) for (const z of [ZF, ZB]) {
    ekle('dikme', mesh(kt(0.06, HU, 0.05), M.dikme, [x, HU / 2 + 0.01, z]))
    ekle('ayak_plakasi', mesh(yb(0.15, 0.012, 0.1, 0.003), M.plaka, [x, 0.006, z]))
    const dubel = dx => grup(mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.03, 8), M.cinko, [x + dx, 0.02, z]), mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.008, 6), M.cinko, [x + dx, 0.016, z]))
    ekle('ankraj', dubel(-0.055), dubel(0.055))
  }

  // ---- Çapraz ve yatay örgü (her çerçevede ön-arka dikme arası) ----
  const ZI = ZF - 0.025, ZA = ZB + 0.025, KY = [0.1, 0.62, 1.14, 1.66, 2.2]
  for (const x of BX) {
    const ogeler = [cubuk([x, KY[0], ZA], [x, KY[0], ZI], 0.011, M.capraz), cubuk([x, KY[4], ZA], [x, KY[4], ZI], 0.011, M.capraz)]
    for (let k = 0; k < KY.length - 1; k++) ogeler.push(cubuk([x, KY[k], k % 2 ? ZI : ZA], [x, KY[k + 1], k % 2 ? ZA : ZI], 0.01, M.capraz))
    ekle('capraz', ...ogeler)
  }

  // ---- Kirişler (turuncu) + uç bağlantı plakaları + kilit pimleri (hepsi takılı) ----
  for (let b = 0; b < 2; b++) for (const y of LV) for (const z of [ZF, ZB]) {
    const xo = BX[b] + 0.7
    ekle('kiris', mesh(kt(KL, 0.1, 0.04), M.kiris, [xo, y - 0.05, z]))
    for (const s of [-1, 1]) {
      const bx = xo + s * (KL / 2 + 0.002)
      ekle(null, mesh(kt(0.012, 0.17, 0.05), M.baglanti, [bx - s * 0.006, y - 0.07, z])) // bağlantı plakası (kancalı)
      ekle('kilit_pimi', mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.03, 8).rotateX(Math.PI / 2), M.pim, [bx - s * 0.02, y - 0.02, z + 0.033]))
    }
  }

  // ---- Tel ızgara raf tabanı (2. göz 2. kat) + taşıyıcı U profiller ----
  const IY = LV[1] + 0.004
  ekle('raf_izgara', mesh(new THREE.PlaneGeometry(KL - 0.01, 0.62).rotateX(-Math.PI / 2), M.izgara, [0.7, IY, 0]),
    ...[0.2, 0.7, 1.2].map(x => mesh(kt(0.03, 0.02, 0.64), M.cinko, [x, IY - 0.012, 0])))

  // ---- Palet + koli yük ----
  function palet(x, y, kat, yuks) {
    const g = new THREE.Group(); g.position.set(x, y, 0)
    for (const z of [-0.25, -0.125, 0, 0.125, 0.25]) g.add(mesh(kt(0.4, 0.012, 0.08), M.palet, [0, 0.064, z]))
    for (const px of [-0.17, 0, 0.17]) g.add(mesh(kt(0.06, 0.046, 0.6), M.palet2, [px, 0.035, 0]))
    for (const z of [-0.25, 0, 0.25]) g.add(mesh(kt(0.4, 0.012, 0.08), M.palet, [0, 0.006, z]))
    const h = yuks / kat
    for (let k = 0; k < kat; k++) for (const [i, z] of [-0.145, 0.145].entries()) {
      g.add(mesh(yb(0.38, h - 0.006, 0.28, 0.008), (i + k) % 2 ? M.koli : M.koli2, [0, 0.07 + h * k + h / 2, z]))
      g.add(mesh(kt(0.05, 0.002, 0.282), M.bant, [0, 0.07 + h * (k + 1) - 0.002, z]))
    }
    return g
  }
  const ust = n => LV[n] // kiriş üstü
  ekle('yuk', palet(-1.05, ust(0), 2, 0.46), palet(-0.35, ust(0), 2, 0.46), palet(0.35, ust(0), 2, 0.38),
    palet(-1.05, ust(1), 1, 0.32), palet(-0.35, ust(2), 1, 0.24), palet(0.35, ust(2), 1, 0.22), palet(1.05, ust(2), 1, 0.26),
    mesh(yb(0.3, 0.22, 0.4, 0.008), M.koli, [0.3, IY + 0.11, 0.05]), mesh(yb(0.34, 0.18, 0.3, 0.008), M.koli2, [0.75, IY + 0.09, -0.08]), mesh(yb(0.26, 0.26, 0.26, 0.008), M.koli, [1.15, IY + 0.13, 0.1]))

  // ---- Dikme koruyucuları (ön dikmelerde sarı-siyah U koruyucu) ----
  function koruyucu(x) {
    const g = new THREE.Group(); g.position.set(x, 0, ZF)
    g.add(mesh(kt(0.12, 0.36, 0.012), M.seritli, [0, 0.18, 0.045]), mesh(kt(0.012, 0.36, 0.09), M.sari, [-0.066, 0.18, 0.006]), mesh(kt(0.012, 0.36, 0.09), M.sari, [0.066, 0.18, 0.006]),
      mesh(kt(0.15, 0.008, 0.1), M.siyah, [0, 0.004, 0.01]))
    return g
  }
  ekle('dikme_koruyucu', ...BX.map(koruyucu))

  // ---- Uç koruma bariyeri (sol uçta, sarı boru + siyah şerit) ----
  ekle('uc_bariyer', ...[-0.36, 0.36].flatMap(z => [mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.42, 16), M.sari, [UX, 0.21, z]), mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.05, 16), M.siyah, [UX, 0.3, z]),
    mesh(yb(0.12, 0.012, 0.12, 0.004), M.siyah, [UX, 0.006, z])]),
  cubuk([UX, 0.36, -0.36], [UX, 0.36, 0.36], 0.026, M.sari), cubuk([UX, 0.16, -0.36], [UX, 0.16, 0.36], 0.022, M.sari))

  // ---- Arka düşme önleyici ağ (2. göz) + gergi çubukları ----
  ekle('dusme_agi', mesh(new THREE.PlaneGeometry(KL, 1.7), M.ag, [0.7, LV[0] + 0.9, AZ]), cubuk([0.04, LV[0] + 0.05, AZ], [1.36, LV[0] + 0.05, AZ], 0.006, M.cinko),
    cubuk([0.04, LV[0] + 1.75, AZ], [1.36, LV[0] + 1.75, AZ], 0.006, M.cinko))

  // ---- Yük kapasite levhası (sol uç çerçevenin dış yüzünde) ----
  const levhaDoku = tuvalDoku(300, 220, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f5fae'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10)
    c.fillStyle = '#1f5fae'; c.fillRect(5, 5, w - 10, 46)
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 25px Segoe UI, Arial'; c.fillText('YÜK KAPASİTESİ', w / 2, 38)
    c.fillStyle = '#22272b'; c.font = '800 58px Segoe UI, Arial'; c.fillText('1000 kg', w / 2, 118)
    c.font = '700 24px Segoe UI, Arial'; c.fillText('göz başına', w / 2, 150)
    c.font = '600 18px Segoe UI, Arial'; c.fillStyle = '#555'; c.fillText('Raf R-12 · 2 göz · 3 kat', w / 2, 188)
  })
  const LX = BX[0] - 0.034
  ekle('kapasite_levhasi', mesh(yb(0.006, 0.22, 0.3, 0.002), M.cinko, [LX - 0.004, 1.55, 0]),
    mesh(new THREE.PlaneGeometry(0.29, 0.21).rotateY(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: levhaDoku, roughness: 0.5 }), [LX - 0.008, 1.55, 0]))

  // ---- Periyodik kontrol etiketi (sağ uç çerçeve ön dikmesinde) ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.028, 24), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [BX[2], 1.45, ZF + 0.026]))

  zeminVeKamera(model)
}

// ---- Beton zemin (taslaktaki dikdörtgen platform) ve ilk açı (önden-soldan −36°, kapasite levhası görünsün) ----
// sahne.js'in yuvarlak platformu kapalı (platform.olcek 0); döşeme sahneye eklenir, modelin sınır kutusuna girmez, yokEt sahneyle birlikte siler.
// shortcut: sahne.js'te dikdörtgen platform ve ilk kamera açısı seçeneği yok; açı sahnenin ilk onBeforeRender'ında veriliyor (kartlar görünmeden yerine kayar). Seçenek eklenirse oraya taşınmalı.
function zeminVeKamera(model) {
  const sahne = model.parent // sahne.js modeli sahneye ekleyip modelKur'u çağırır; sahnesiz (testte) yalnız model kurulur
  if (!sahne) return
  const merkez = new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3())
  const zemin = mesh(yb(3.7, 0.05, 1.55, 0.02), new THREE.MeshStandardMaterial({ color: '#d6d4cd', roughness: 0.95 }), [merkez.x, -0.025, merkez.z])
  const golge = mesh(new THREE.PlaneGeometry(3.7, 1.55).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.22 }), [merkez.x, 0.002, merkez.z])
  zemin.receiveShadow = golge.receiveShadow = true
  sahne.add(zemin, golge)
  sahne.onBeforeRender = (_, __, cam) => {
    delete sahne.onBeforeRender // yalnız ilk çizimde
    const k = new THREE.Spherical().setFromVector3(cam.position.clone().sub(merkez))
    k.theta = THREE.MathUtils.degToRad(-36)
    cam.position.setFromSpherical(k).add(merkez)
    cam.lookAt(merkez)
    cam.updateMatrixWorld()
  }
}

export default {
  ADLAR: MODEL_PARCALARI['depolama-rafi'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.6, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => !HER_ACIDAN.has(s.anahtar) && yuzArkasi(s, cam)
}
