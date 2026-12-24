// Söndürme kontrol paneli (gazlı söndürme sistemi kumandası, TS EN 12094-1) 3B bulgu görünümü (sahne: sahne.js).
// Model: duvar yüzü z = 0, önü +z; panel ortada, altında akü bölmesi, üstte ışıklı levha, siren-flaşör ve dedektörler; ölçüler metre.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const PW = 0.6, PH = 0.66, PD = 0.13, PY = 0.92 // panel gövdesi (x merkezi 0)
const F = PD + 0.004 // panel ön yüzünün z'si
const kp = (px, py) => [(px - 300) / 1000, PY + (330 - py) / 1000] // panel dokusu 600 x 660 px, 1 px = 1 mm
const AY = 0.3, AW = 0.5, AH = 0.28, AD = 0.17 // akü bölmesi
const HY = 1.7 // tavan altı kablo borusu kotu
const DX = [-0.8, -0.5], DZ = 0.36 // dedektör kolları
const SX = 0.72, SY = 1.38 // siren-flaşör
const BX = -0.68, BY = 0.96 // sigorta kutusu
const TX = 0.7, TY = 0.82 // talimat levhası

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  govde: [0.27, PY - 0.28, F], ekran: [...kp(165, 150), F + 0.01], durum_isiklari: [...kp(362, 170), F + 0.01], mod_anahtari: [...kp(110, 420), F + 0.03], bosaltma_butonu: [...kp(300, 416), F + 0.05],
  durdurma_butonu: [...kp(490, 416), F + 0.04], siren_flasor: [SX, SY + 0.06, 0.09], uyari_levhasi: [0.1, 1.46, 0.08], aku: [0.1, AY, AD], dedektor: [DX[1], HY - 0.07, DZ + 0.04], kablo: [0.46, HY, 0.07], besleme: [BX, BY, 0.09],
  topraklama: [-0.55, 0.32, 0.03], talimat_levhasi: [TX, TY, 0.012], isim_plakasi: [...kp(300, 585), F + 0.005], pk_etiketi: [PW / 2 + 0.002, PY - 0.05, PD / 2]
}
const YON = { pk_etiketi: [1, 0, 0] }
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı) ----
const butonCiz = (renk, kus) => `<rect class="cz dolu" x="16" y="16" width="68" height="68" rx="6"/><circle class="cz koyu" cx="50" cy="50" r="25"/><circle cx="50" cy="50" r="18" fill="${renk}" stroke="#2b2f34" stroke-width="2"/>${kus}`
const CIZIM = {
  govde: `<rect class="cz dolu" x="20" y="10" width="60" height="78" rx="4"/><rect x="26" y="16" width="48" height="10" fill="#f2b200"/><rect class="cz koyu" x="27" y="32" width="24" height="14"/><circle class="cz" cx="34" cy="62" r="5"/><circle class="cz" cx="50" cy="62" r="5"/><circle class="cz" cx="66" cy="62" r="5"/>
    <path class="kus" d="M80 10L90 16V82L80 88" stroke-dasharray="4 3"/><path class="kus" d="M60 76L66 80L62 84L70 88"/>`,
  ekran: `<rect class="cz koyu" x="8" y="22" width="84" height="56" rx="4"/><rect x="15" y="29" width="70" height="42" fill="#cfe6d4" stroke="#2b2f34" stroke-width="1.6"/><text class="olcu k" x="50" y="48">ARIZA</text><path class="cz ince" d="M24 60H76"/><path class="kus" d="M66 29L58 42L68 50L60 71"/>`,
  durum_isiklari: `${[22, 42, 62, 82].map((y, i) => `<circle cx="28" cy="${y}" r="7" fill="${['#2e9d3a', '#e8eaec', '#f2b200', '#e8eaec'][i]}" stroke="#2b2f34" stroke-width="2"/><path class="cz ince" d="M44 ${y}H${84 - i * 5}"/>`).join('')}<path class="kus" d="M16 42H40M28 30V54" transform="rotate(45 28 42)"/><circle class="kus" cx="28" cy="62" r="12" stroke-dasharray="3 2.5"/>`,
  mod_anahtari: `<circle class="cz dolu" cx="50" cy="56" r="28"/><circle class="cz koyu" cx="50" cy="56" r="17"/><path class="cz" d="M50 47V65" stroke-width="5"/><text class="olcu" x="26" y="22">OTO</text><text class="olcu k" x="74" y="22">MAN</text><path class="kus" d="M50 56L68 36M59 36L69 35L69 45"/>`,
  bosaltma_butonu: butonCiz('#f2b200', '<path class="cz" d="M42 50H58M50 42V58"/><path class="kus" d="M12 20L20 6H80L88 20" stroke-dasharray="4 3"/><path class="kus" d="M78 78l12 12M90 78l-12 12"/>'),
  durdurma_butonu: butonCiz('#1565c0', '<path d="M43 42V58M57 42V58" stroke="#fff" stroke-width="5"/><path class="kus" d="M22 24L32 34L26 40L36 48"/>'),
  siren_flasor: `<rect class="cz koyu" x="24" y="54" width="52" height="34" rx="4"/><path class="cz ince" d="M34 64H66M34 71H66M34 78H66"/><path class="cz dolu" d="M32 54V40Q32 24 50 24Q68 24 68 40V54Z"/><path class="kus" d="M20 34L10 28M22 22L14 14M80 34L90 28M78 22L86 14" stroke-dasharray="3 2.5"/><path class="kus" d="M42 34L58 48M58 34L42 48"/>`,
  uyari_levhasi: `<rect class="cz koyu" x="8" y="26" width="84" height="46" rx="4"/><rect x="14" y="32" width="72" height="34" fill="#fff" stroke="#2b2f34" stroke-width="1.6"/><text class="olcu" x="50" y="47">GAZ BOŞALDI</text><text class="olcu" x="50" y="59">GİRMEYİNİZ</text><path class="kus" d="M12 78L88 20" stroke-dasharray="4 3"/>`,
  aku: `<rect class="cz dolu" x="10" y="32" width="36" height="50" rx="3"/><rect class="cz dolu" x="54" y="32" width="36" height="50" rx="3"/><path class="cz koyu" d="M16 24h8v8h-8ZM32 24h8v8h-8ZM60 24h8v8h-8ZM76 24h8v8h-8Z"/><path class="cz" d="M36 24Q50 8 64 24"/><text class="olcu" x="28" y="62">12 V</text><path class="kus" d="M54 48Q48 58 54 68M90 48Q96 58 90 68"/><text class="olcu k" x="72" y="62">2019</text>`,
  dedektor: `<path class="cz" d="M8 18H92"/><rect class="cz koyu" x="26" y="18" width="48" height="12" rx="2"/><path class="cz dolu" d="M22 30H78L70 52H30Z"/><path class="cz dolu" d="M36 52H64V62Q50 72 36 62Z"/><path class="cz ince" d="M42 52V64M50 52V67M58 52V64"/><circle class="kus dolu" cx="30" cy="78" r="2.4"/><circle class="kus dolu" cx="44" cy="84" r="2"/><circle class="kus dolu" cx="58" cy="78" r="2.6"/><circle class="kus dolu" cx="70" cy="86" r="2"/><path class="kus" d="M24 70Q50 94 76 70" stroke-dasharray="3 2.5"/>`,
  kablo: `<rect class="cz dolu" x="4" y="42" width="24" height="12"/><rect class="cz koyu" x="28" y="28" width="38" height="40" rx="3"/><path class="cz" d="M66 44H72"/><path class="cz dolu" d="M82 42H96V54H82Z"/><path class="kus" d="M66 46Q74 40 76 48T84 48M66 52Q72 58 77 53T84 52"/><circle class="cz" cx="34" cy="34" r="2"/><circle class="cz" cx="60" cy="62" r="2"/>`,
  besleme: `<rect class="cz dolu" x="16" y="12" width="68" height="76" rx="4"/><rect class="cz ak" x="26" y="32" width="48" height="36"/><rect class="cz koyu" x="32" y="36" width="16" height="28"/><rect class="cz koyu" x="52" y="36" width="16" height="28"/><rect x="36" y="40" width="8" height="10" fill="#2b2f34"/><rect class="kus dolu" x="56" y="51" width="8" height="10"/><path class="kus" d="M60 26V16M55 21L60 28L65 21"/><text class="olcu k" x="42" y="82">KAPALI</text>`,
  topraklama: `<rect class="cz koyu" x="40" y="8" width="20" height="8"/><path class="cz" d="M50 16V52M30 52H70M36 62H64M43 72H57"/><path class="kus" d="M14 24Q28 44 44 36" stroke-dasharray="4 3"/><path class="kus" d="M68 78l12 12M80 78l-12 12"/>`,
  talimat_levhasi: `<rect class="cz ak" x="18" y="10" width="64" height="80" rx="3"/><rect x="20" y="12" width="60" height="14" fill="#1565c0"/>${[38, 52, 66].map((y, i) => `<circle class="cz" cx="29" cy="${y}" r="4"/><path class="cz ince" d="M38 ${y}H${74 - i * 6}"/>`).join('')}<path class="kus" d="M82 62L66 74L70 80L58 90"/><path class="kus" d="M36 34L68 72" stroke-dasharray="4 3"/>`,
  isim_plakasi: `<rect class="cz dolu" x="10" y="28" width="80" height="44" rx="3"/><path class="cz ince" d="M22 38H78M22 62H78"/><text class="olcu" x="50" y="54">SERİ NO</text><path class="kus" d="M22 70L38 32M38 70L54 32M54 70L70 32M70 70L82 40" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (koyu gri panel, sarı boşaltma, mavi durdurma, kırmızı siren) ----
const malzemeler = mat => ({
  duvar: mat('#e9e6df', 0, 0.95), govde: mat('#4a525b', 0.35, 0.5), kutu: mat('#d3d7db', 0.2, 0.55), siyah: mat('#1c1e21', 0.1, 0.6), koyu: mat('#2f353b', 0.3, 0.55), krom: mat('#dfe3e8', 1, 0.15), cinko: mat('#b9bfc6', 0.9, 0.3),
  boru: mat('#c9cdd1', 0.1, 0.6), sari: mat('#f2b200', 0.1, 0.4), mavi: mat('#1565c0', 0.1, 0.35), kirmizi: mat('#c62828', 0.1, 0.4), beyaz: mat('#f4f5f6', 0.05, 0.5), bakir: mat('#c27a3a', 1, 0.3), aku: mat('#33383e', 0.05, 0.6),
  cam: mat('#ffffff', 0, 0.05, { transparent: true, opacity: 0.22 }), flasor: mat('#ff9d1e', 0, 0.2, { emissive: '#a85a00', emissiveIntensity: 0.5 }),
  yesilIsik: mat('#2e9d3a', 0, 0.3, { emissive: '#1b8a2a', emissiveIntensity: 0.8 }), kirmiziSonuk: mat('#8e1b1b', 0, 0.3), sariSonuk: mat('#a8821c', 0, 0.3)
})

// Eksen boyunca silindir: xs = x yönünde, ys = dikey, zs = öne doğru
const xs = (r, x0, x1, y, z, m, n = 16) => mesh(new THREE.CylinderGeometry(r, r, x1 - x0, n).rotateZ(Math.PI / 2), m, [(x0 + x1) / 2, y, z])
const ys = (r, y0, y1, x, z, m, n = 16) => mesh(new THREE.CylinderGeometry(r, r, y1 - y0, n), m, [x, (y0 + y1) / 2, z])
const zs = (r, z0, z1, x, y, m, n = 24) => mesh(new THREE.CylinderGeometry(r, r, z1 - z0, n).rotateX(Math.PI / 2), m, [x, y, (z0 + z1) / 2])
const dokulu = (map, ek = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.5, ...ek })
const duzlem = (w, h, map, konum, ek) => mesh(new THREE.PlaneGeometry(w, h), dokulu(map, ek), konum)
const egri = (nok, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nok.map(p => V(...p))), 28, r, 8), m)

function modelKur(model, ekle, M) {
  ekle(null, mesh(yb(1.95, 1.84, 0.08, 0.008), M.duvar, [-0.02, 0.92, -0.04]))

  // ---- Panel gövdesi ve kapağı: başlık, bölüm yazıları ----
  const LED = [['ENERJİ', M.yesilIsik], ['YANGIN 1', M.kirmiziSonuk], ['YANGIN 2', M.kirmiziSonuk], ['GAZ BOŞALDI', M.kirmiziSonuk], ['ARIZA', M.sariSonuk], ['MANUEL', M.sariSonuk]]
  const ledY = i => 118 + i * 32
  const yuz = tuvalDoku(1200, 1320, (c, w, h) => {
    c.scale(2, 2); w /= 2; h /= 2
    c.fillStyle = '#3b434b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6c7681'; c.lineWidth = 4; c.strokeRect(8, 8, w - 16, h - 16)
    c.fillStyle = '#f2b200'; c.fillRect(24, 24, w - 48, 58); c.textAlign = 'center'; c.textBaseline = 'middle'
    c.fillStyle = '#1f2328'; c.font = '800 32px Segoe UI, Arial'; c.fillText('SÖNDÜRME KONTROL PANELİ', w / 2, 55, w - 80)
    c.fillStyle = '#ffffff'; c.font = '700 21px Segoe UI, Arial'; c.textAlign = 'left'; LED.forEach(([t], i) => c.fillText(t, 384, ledY(i) + 1, 180))
    c.strokeStyle = '#6c7681'; c.lineWidth = 2; c.beginPath(); c.moveTo(24, 318); c.lineTo(w - 24, 318); c.moveTo(205, 332); c.lineTo(205, 520); c.moveTo(395, 332); c.lineTo(395, 520); c.stroke()
    c.textAlign = 'center'; c.font = '700 19px Segoe UI, Arial'; c.fillText('ÇALIŞMA ŞEKLİ', 110, 344, 160); c.fillText('OTO', 62, 376); c.fillText('MANUEL', 146, 376, 90)
    c.fillStyle = '#f2b200'; c.fillText('BOŞALTMA', 300, 344); c.fillStyle = '#8ec5ff'; c.fillText('DURDURMA', 490, 344)
    c.fillStyle = '#ffffff'; c.font = '600 16px Segoe UI, Arial'; c.fillText('Kapağı kaldır, bas', 300, 512, 170); c.fillText('Basılı tut', 490, 512)
  })
  ekle('govde', mesh(yb(PW, PH, PD, 0.012), M.govde, [0, PY, PD / 2]), mesh(yb(PW - 0.01, PH - 0.01, 0.006, 0.003), M.govde, [0, PY, PD + 0.0005]), duzlem(PW - 0.02, PH - 0.02, yuz, [0, PY, F]), ...[0.2, -0.2].map(y => ys(0.008, PY + y - 0.04, PY + y + 0.04, -PW / 2 - 0.004, PD - 0.01, M.cinko, 10)),
    zs(0.012, F, F + 0.01, PW / 2 - 0.03, PY + 0.02, M.krom)) // menteşeler ve kapak kilidi
  // Ekran
  const lcd = tuvalDoku(520, 300, (c, w, h) => {
    c.fillStyle = '#bfe0c6'; c.fillRect(0, 0, w, h); c.fillStyle = '#12301a'; c.textAlign = 'left'; c.font = '700 48px Consolas, monospace'; c.fillText('SİSTEM NORMAL', 28, 74, w - 56)
    c.font = '600 38px Consolas, monospace'; c.fillText('Mod: OTOMATİK', 28, 142, w - 56); c.fillText('Akü: 27,2 V', 28, 200, w - 56); c.fillText('24.12.2026 09:30', 28, 258, w - 56)
  })
  const [ex, ey] = kp(165, 180)
  ekle('ekran', mesh(yb(0.27, 0.16, 0.012, 0.004), M.siyah, [ex, ey, F + 0.004]), duzlem(0.246, 0.138, lcd, [ex, ey, F + 0.0105], { emissive: '#1d3a24', emissiveIntensity: 0.3 }))
  ekle('durum_isiklari', ...LED.flatMap(([, m], i) => { const [x, y] = kp(358, ledY(i)); return [zs(0.012, F, F + 0.005, x, y, M.siyah), mesh(new THREE.SphereGeometry(0.0095, 14, 10), m, [x, y, F + 0.005])] }))

  // ---- Otomatik / manuel anahtarı (anahtarlı, OTO'da) ----
  {
    const [x, y] = kp(110, 430), g = new THREE.Group()
    g.position.set(x, y, F); g.rotation.z = Math.PI / 5
    g.add(zs(0.034, 0, 0.008, 0, 0, M.krom, 32), zs(0.025, 0.008, 0.02, 0, 0, M.siyah), mesh(yb(0.006, 0.03, 0.03, 0.002), M.cinko, [0, 0, 0.034]), mesh(new THREE.TorusGeometry(0.014, 0.004, 8, 20).rotateY(Math.PI / 2), M.cinko, [0, 0, 0.058]))
    ekle('mod_anahtari', g)
  }
  // ---- Elle boşaltma: sarı kutu, sarı buton, saydam koruma kapağı ----
  {
    const [x, y] = kp(300, 416)
    ekle('bosaltma_butonu', mesh(yb(0.12, 0.12, 0.02, 0.006), M.sari, [x, y, F + 0.01]), zs(0.04, F + 0.02, F + 0.026, x, y, M.siyah, 32), zs(0.031, F + 0.026, F + 0.042, x, y, M.sari, 32), xs(0.005, x - 0.055, x + 0.055, y + 0.062, F + 0.018, M.cinko, 8),
      mesh(yb(0.116, 0.112, 0.028, 0.005), M.cam, [x, y, F + 0.036]))
    const [dx, dy] = kp(490, 416)
    ekle('durdurma_butonu', mesh(yb(0.12, 0.12, 0.02, 0.006), M.beyaz, [dx, dy, F + 0.01]), zs(0.026, F + 0.02, F + 0.034, dx, dy, M.siyah), mesh(new THREE.SphereGeometry(0.042, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.45), M.mavi, [dx, dy, F + 0.034]))
  }
  // ---- Etiket plakası ve periyodik kontrol etiketi (sağ yan yüz) ----
  const plaka = tuvalDoku(560, 180, (c, w, h) => {
    c.fillStyle = '#cdd2d7'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a4f55'; c.lineWidth = 6; c.strokeRect(4, 4, w - 8, h - 8); c.fillStyle = '#22272b'; c.textAlign = 'center'
    c.font = '800 36px Segoe UI, Arial'; c.fillText('TS EN 12094-1 · 1 BÖLGE', w / 2, 56, w - 50); c.font = '600 30px Segoe UI, Arial'; c.fillText('230 V~ / 24 V⎓ · IP 30', w / 2, 102, w - 50); c.fillText('Seri no SP-0218 · 2021', w / 2, 146, w - 50)
  })
  const [ix, iy] = kp(300, 585)
  ekle('isim_plakasi', mesh(yb(0.29, 0.094, 0.004, 0.0015), M.cinko, [ix, iy, F + 0.002]), duzlem(0.28, 0.09, plaka, [ix, iy, F + 0.0048], { metalness: 0.3 }))
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.045, 28).rotateY(Math.PI / 2), dokulu(pkDoku()), [PW / 2 + 0.002, PY - 0.05, PD / 2]))

  // ---- Akü bölmesi: önü saydam kapaklı kutu, içinde iki akü ve köprü kablosu ----
  const y0 = AY - AH / 2, y1 = AY + AH / 2, aku = [mesh(yb(AW, AH, 0.01, 0.003), M.kutu, [0, AY, 0.006]), mesh(yb(AW, 0.012, AD, 0.003), M.kutu, [0, y0, AD / 2]), mesh(yb(AW, 0.012, AD, 0.003), M.kutu, [0, y1, AD / 2]), ...[-1, 1].map(s => mesh(yb(0.012, AH, AD, 0.003), M.kutu, [s * AW / 2, AY, AD / 2]))]
  const akuEtiket = tuvalDoku(300, 200, (c, w, h) => { c.fillStyle = '#f4f5f6'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '800 54px Segoe UI, Arial'; c.fillText('12 V 7 Ah', w / 2, 84, w - 30); c.font = '700 38px Segoe UI, Arial'; c.fillText('Tarih: 03.2025', w / 2, 150, w - 30) })
  for (const x of [-0.115, 0.115]) aku.push(mesh(yb(0.17, 0.15, 0.1, 0.006), M.aku, [x, y0 + 0.082, 0.07]), duzlem(0.13, 0.087, akuEtiket, [x, y0 + 0.08, 0.1205]), mesh(yb(0.018, 0.014, 0.012, 0.003), M.kirmizi, [x - 0.055, y0 + 0.163, 0.08]), mesh(yb(0.018, 0.014, 0.012, 0.003), M.siyah, [x + 0.055, y0 + 0.163, 0.08]))
  aku.push(egri([[-0.06, y0 + 0.17, 0.08], [-0.03, y0 + 0.205, 0.09], [0.03, y0 + 0.205, 0.09], [0.06, y0 + 0.17, 0.08]], 0.005, M.kirmizi), egri([[-0.17, y0 + 0.17, 0.08], [-0.17, y0 + 0.22, 0.07], [-0.1, y1 - 0.01, 0.06]], 0.005, M.kirmizi), egri([[0.17, y0 + 0.17, 0.08], [0.17, y0 + 0.22, 0.07], [-0.04, y1 - 0.01, 0.06]], 0.005, M.siyah),
    mesh(yb(AW - 0.02, AH - 0.02, 0.006, 0.002), M.cam, [0, AY, AD - 0.004]), ...[-1, 1].map(s => zs(0.009, AD - 0.002, AD + 0.008, s * (AW / 2 - 0.03), AY, M.krom)))
  ekle('aku', ...aku)
  ekle(null, ys(0.014, y1, PY - PH / 2, -0.07, 0.06, M.boru)) // akü kablosu kısa borusu

  // ---- Kablo boruları: panelden çıkış, bağlantı kutusu, siren / levha / dedektör dağıtımı ----
  const KX = 0.4, BZ = 0.03
  const kelepce = (x, y, dikey) => mesh(yb(dikey ? 0.05 : 0.012, dikey ? 0.012 : 0.05, 0.05, 0.003), M.koyu, [x, y, 0.024])
  ekle('kablo', xs(0.013, PW / 2, KX, 1.12, BZ, M.boru), mesh(new THREE.SphereGeometry(0.016, 12, 10), M.boru, [KX, 1.12, BZ]), ys(0.013, 1.12, HY, KX, BZ, M.boru), mesh(yb(0.13, 0.13, 0.06, 0.008), M.boru, [KX, HY, 0.03]), mesh(yb(0.115, 0.115, 0.006, 0.003), M.kutu, [KX, HY, 0.062]),
    ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => zs(0.005, 0.062, 0.068, KX + a * 0.045, HY + b * 0.045, M.cinko, 8)), xs(0.013, DX[0], KX, HY, BZ, M.boru), xs(0.013, KX, SX, HY, BZ, M.boru), mesh(new THREE.SphereGeometry(0.016, 12, 10), M.boru, [SX, HY, BZ]), ys(0.013, SY + 0.12, HY, SX, BZ, M.boru), ys(0.013, 1.54, HY, 0, BZ, M.boru),
    kelepce(KX, 1.38, true), kelepce(-0.3, HY), kelepce(0.2, HY), kelepce(0.58, HY))

  // ---- Işıklı uyarı levhası ----
  const levha = tuvalDoku(640, 200, (c, w, h) => { c.fillStyle = '#fff8f8'; c.fillRect(0, 0, w, h); c.fillStyle = '#c62828'; c.textAlign = 'center'; c.font = '800 70px Segoe UI, Arial'; c.fillText('GAZ BOŞALDI', w / 2, 86, w - 40); c.fillText('GİRMEYİNİZ', w / 2, 166, w - 40) })
  ekle('uyari_levhasi', mesh(yb(0.58, 0.2, 0.07, 0.008), M.kutu, [0, 1.45, 0.035]), duzlem(0.55, 0.172, levha, [0, 1.45, 0.0712], { emissive: '#5a4a48', emissiveIntensity: 0.4 }))

  // ---- Siren ve flaşör: kırmızı gövde, ses yarıkları, üstte saydam kırmızı flaşör ----
  const siren = [mesh(yb(0.18, 0.22, 0.06, 0.012), M.kirmizi, [SX, SY + 0.04, 0.03]), zs(0.06, 0.06, 0.085, SX, SY + 0.005, M.kirmizi, 32)]
  for (let i = -2; i <= 2; i++) siren.push(mesh(yb(0.08, 0.007, 0.004, 0.001), M.siyah, [SX, SY + 0.005 + i * 0.015, 0.0862]))
  siren.push(mesh(yb(0.15, 0.062, 0.012, 0.004), M.beyaz, [SX, SY + 0.108, 0.062]), mesh(new THREE.CapsuleGeometry(0.024, 0.075, 6, 20).rotateZ(Math.PI / 2), M.flasor, [SX, SY + 0.108, 0.074]))
  ekle('siren_flasor', ...siren)

  // ---- Dedektörler (çapraz iki bölge): duvardan çıkan tavan kolunun altında ----
  for (const x of DX) {
    ekle(null, mesh(yb(0.03, 0.02, DZ + 0.03, 0.004), M.koyu, [x, HY + 0.025, (DZ + 0.03) / 2]), mesh(yb(0.06, 0.1, 0.01, 0.003), M.koyu, [x, HY + 0.02, 0.005]))
    ekle('dedektor', ys(0.056, HY - 0.008, HY + 0.015, x, DZ, M.beyaz, 32), mesh(new THREE.CylinderGeometry(0.052, 0.038, 0.032, 32), M.beyaz, [x, HY - 0.024, DZ]), ys(0.03, HY - 0.052, HY - 0.04, x, DZ, M.koyu, 24), ys(0.032, HY - 0.064, HY - 0.052, x, DZ, M.beyaz, 24),
      mesh(new THREE.SphereGeometry(0.006, 10, 8), M.kirmizi, [x, HY - 0.012, DZ + 0.053]))
  }

  // ---- Şebeke beslemesi: sigorta kutusu (saydam pencere, iki otomat) ve panele giden boru ----
  ekle('besleme', mesh(yb(0.2, 0.28, 0.08, 0.01), M.kutu, [BX, BY, 0.04]), mesh(yb(0.14, 0.12, 0.004, 0.002), M.koyu, [BX, BY + 0.01, 0.081]), ...[-0.03, 0.03].flatMap(d => [mesh(yb(0.045, 0.09, 0.016, 0.003), M.beyaz, [BX + d, BY + 0.01, 0.09]), mesh(yb(0.02, 0.025, 0.016, 0.003), M.siyah, [BX + d, BY + 0.022, 0.102])]),
    duzlem(0.16, 0.04, tuvalDoku(320, 80, (c, w, h) => { c.fillStyle = '#f2b200'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.font = '800 38px Segoe UI, Arial'; c.fillText('230 V ŞEBEKE', w / 2, 54, w - 20) }), [BX, BY - 0.095, 0.0815]),
    xs(0.013, BX + 0.1, -PW / 2, BY, BZ, M.boru), ys(0.013, 0, BY - 0.14, BX, BZ, M.boru), kelepce(BX, 0.5, true), kelepce(BX, 0.15, true))

  // ---- Topraklama: panel altından sarı-yeşil iletken, duvarda bakır bara ----
  const sy = tuvalDoku(64, 8, c => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#2e9d3a' : '#f2d000'; c.fillRect(i * 16, 0, 16, 8) } })
  sy.wrapS = THREE.RepeatWrapping; sy.repeat.set(10, 1)
  ekle('topraklama', ys(0.01, PY - PH / 2 - 0.02, PY - PH / 2, -0.24, 0.05, M.cinko, 6), new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.24, PY - PH / 2 - 0.015, 0.05), V(-0.28, 0.5, 0.04), V(-0.42, 0.46, 0.03), V(-0.46, 0.36, 0.035), V(-0.46, 0.3, 0.036)]), 32, 0.007, 8), dokulu(sy)),
    mesh(yb(0.2, 0.03, 0.012, 0.003), M.bakir, [-0.5, 0.3, 0.026]), ...[-0.58, -0.42].map(x => zs(0.009, 0, 0.02, x, 0.3, M.siyah, 10)), ...[-0.54, -0.5, -0.46].map(x => zs(0.008, 0.03, 0.042, x, 0.3, M.cinko, 6)))

  // ---- Kullanım talimatı levhası ----
  const talimat = tuvalDoku(480, 620, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1565c0'; c.fillRect(0, 0, w, 104); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '800 44px Segoe UI, Arial'; c.fillText('KULLANIM TALİMATI', w / 2, 68, w - 40)
    c.textAlign = 'left'; [['1', 'Alarm duyulunca', 'mahalli boşaltın.'], ['2', 'İçeride kimse', 'kalmadığını görün.'], ['3', 'Kapıyı kapatın,', 'BOŞALTMA’ya basın.'], ['4', 'Yanlış alarmda', 'DURDURMA’yı tutun.']].forEach(([n, a, b], i) => {
      const y = 172 + i * 116; c.fillStyle = '#1565c0'; c.beginPath(); c.arc(62, y, 32, 0, Math.PI * 2); c.fill(); c.fillStyle = '#ffffff'; c.font = '800 38px Segoe UI, Arial'; c.fillText(n, 51, y + 13)
      c.fillStyle = '#1f2328'; c.font = '600 34px Segoe UI, Arial'; c.fillText(a, 114, y - 6, w - 134); c.fillText(b, 114, y + 36, w - 134)
    })
  })
  ekle('talimat_levhasi', mesh(yb(0.38, 0.49, 0.008, 0.003), M.koyu, [TX, TY, 0.005]), duzlem(0.372, 0.48, talimat, [TX, TY, 0.0098]))
}

export default {
  ADLAR: MODEL_PARCALARI['sondurme-kontrol-paneli'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2, platform: { r: [1.2, 1.24], olcek: 1, z: true },
  arkada: (s, cam) => cam.position.z < 0 || yuzArkasi(s, cam)
}
