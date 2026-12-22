// Taşınabilir gaz tüpü (oksijen tüpü, tüp arabasında, duvara zincirle sabitli) 3B bulgu görünümü (sahne: sahne.js).
// Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\tasinabilir-gaz-tupu-bulgu-3b.html.
// Model: tüp ekseni y (x = z = 0), önü +z, duvar arkada (z < DZ); y yukarı; ölçüler metre.
// Taslaktan farkı: model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): manometre camı sağlam,
// sabitleme zinciri tüpe gergin sarılı, omuz damgasındaki test tarihi geçerli (11/26).
// Taslaktaki tür ayarları korunur: ilk açı önden-sağdan 30°, yuvarlak platform, duvarın arkasından bakınca bütün noktalar arkada, seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const rad = THREE.MathUtils.degToRad
const R = 0.115, YA = 0.012, YO = 1.2, YB = 1.3 // tüp: gövde yarıçapı, gövde dibi, omuz başı, boyun başı
const DZ = -0.33 // duvarın ön yüzü
const ZY = 1.0, ZR = R + 0.012 // sabitleme zinciri: yükseklik (duvar braketi hizasında), tüpü saran zincirin yarıçapı (gergin)
const RG = [0.14, 1.385, 0.01] // regülatör gövdesinin merkezi
const PK = rad(-35) // periyodik kontrol etiketi: gövdede önden sola açı
const GA = rad(-15), RA = rad(-30) // gövde ve renk kodu noktalarının açısı (önden sola)
// Omuz profili: t = 0 omuz başı (gövde yarıçapı), t = π/2 boyun
const omuz = t => new THREE.Vector2(0.04 + (R - 0.04) * Math.cos(t), YO + (YB - YO) * Math.sin(t))

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). Omuz damgası, geri tepme taslaktan; zincir gergin çizildiği için yeni yerinde;
// regülatör, manometre, hortum taslaktaki yerlerinin hemen önündeki görünür yüzde.
const NOKTA = {
  omuz_damgasi: [0, omuz(0.4).y, omuz(0.4).x + 0.003], zincir: [0, ZY, ZR + 0.003], regulator: [RG[0], 1.36, 0.0675], manometre: [0.1, 1.465, 0.025],
  geri_tepme: [0.156, 1.3, 0.012], hortum: [0.2, 0.8, 0.129], govde: [R * Math.sin(GA), 0.5, R * Math.cos(GA)],
  renk_kodu: [(omuz(0.85).x + 0.001) * Math.sin(RA), omuz(0.85).y, (omuz(0.85).x + 0.001) * Math.cos(RA)], vana: [0, 1.36, 0.0275], uyari_etiketi: [0, 0.76, R + 0.002],
  pk_etiketi: [(R + 0.003) * Math.sin(PK), 1.1, (R + 0.003) * Math.cos(PK)], araba: [0.09, 0.02, 0.1175], koruma_basligi: [-0.33, 0.05, 0.218]
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada. Damga, geri tepme, hortum taslaktaki gibi.
const YON = {
  omuz_damgasi: [0, 0.4, 1], geri_tepme: [1, 0, 0.3], hortum: [1, 0, 0.6], govde: [Math.sin(GA), 0, Math.cos(GA)],
  renk_kodu: [0.76 * Math.sin(RA), 0.65, 0.76 * Math.cos(RA)], pk_etiketi: [Math.sin(PK), 0, Math.cos(PK)]
}
const yonKurali = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const hortumCiz = d => `<path d="${d}" fill="none" stroke="#2b2f34" stroke-width="10" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#7aa7e8" stroke-width="5.4" stroke-linecap="round"/>`
const kadranCiz = kus => `<circle class="cz" cx="50" cy="46" r="34" fill="#fff"/>${Array.from({ length: 9 }, (_, i) => { const a = rad(-135 + i * 33.75), s = Math.sin(a), c = Math.cos(a); return `<path class="cz ince" d="M${50 + s * 26} ${46 - c * 26}L${50 + s * 31} ${46 - c * 31}"/>` }).join('')}
    <path class="cz" d="M50 46L40 30" stroke-width="2.6"/><circle cx="50" cy="46" r="3" fill="#2b2f34"/><rect class="cz koyu" x="45" y="80" width="10" height="12"/>${kus}`
const CIZIM = {
  govde: `<path class="cz" d="M34 24Q34 12 50 12Q66 12 66 24Z" fill="#fff"/><path class="cz dolu" d="M34 24H66V86Q66 90 62 90H38Q34 90 34 86Z"/><rect class="cz ince" x="38" y="44" width="24" height="16" fill="#fff"/>
    <path class="kus" d="M36 74Q50 68 64 76" stroke-dasharray="3 2.5"/><circle class="kus dolu" cx="42" cy="81" r="2.4"/><circle class="kus dolu" cx="53" cy="84" r="1.8"/><circle class="kus dolu" cx="59" cy="79" r="2.1"/>`,
  omuz_damgasi: `<path class="cz" d="M8 88Q8 34 50 30Q92 34 92 88Z" fill="#fff"/><rect class="cz koyu" x="40" y="14" width="20" height="16"/><path class="cz ince" d="M26 52H74"/>
    <text class="olcu" x="50" y="66">O2 · 40 L</text><text class="olcu k" x="50" y="82">TEST 11/16</text><ellipse class="kus" cx="50" cy="79" rx="25" ry="8" stroke-dasharray="3 2"/>`,
  vana: `<rect class="cz koyu" x="36" y="82" width="28" height="10"/><rect class="cz dolu" x="38" y="42" width="24" height="40" rx="3"/><rect class="cz dolu" x="62" y="54" width="24" height="12"/>
    <rect class="cz koyu" x="26" y="58" width="12" height="9"/><path class="cz" d="M50 42V30"/><rect class="cz koyu" x="26" y="22" width="48" height="9" rx="4"/>${damla(72, 76)}${damla(80, 84)}<path class="kus" d="M44 48 L50 56 L46 60 L53 68"/>`,
  koruma_basligi: `<path class="cz dolu" d="M24 88V50Q24 20 50 18Q76 20 76 50V88Z"/><path class="cz ince" d="M24 78H76M24 83H76"/><ellipse class="cz" cx="50" cy="54" rx="9" ry="11" fill="#2a2d31"/>
    <path class="kus" d="M22 88 L30 80 L38 88 L46 80 L54 88"/><path class="kus" d="M60 30 L66 38 L62 42 L68 48"/>`,
  regulator: `<rect class="cz koyu" x="6" y="44" width="18" height="14"/><circle class="cz dolu" cx="46" cy="51" r="21"/><rect class="cz koyu" x="67" y="44" width="10" height="14"/><rect class="cz" x="77" y="40" width="12" height="22" rx="3" fill="#2b2f34"/>
    <rect class="cz koyu" x="41" y="72" width="10" height="16"/><path class="kus dolu" d="M34 40q8-6 14 0q6 6 0 12q-8 4-14-2q-4-5 0-10Z" opacity=".55"/>${damla(36, 82)}${damla(56, 88)}`,
  manometre: kadranCiz(`<path class="kus" d="M24 26L50 46L80 34M50 46L62 76M50 46L18 58M36 36L28 46"/>`),
  geri_tepme: `<path class="cz" d="M50 4V14"/><rect class="cz koyu" x="40" y="14" width="20" height="10"/><rect class="cz dolu" x="36" y="24" width="28" height="48" rx="4"/><path class="cz ince" d="M50 32V60M44 54L50 62L56 54"/>
    <rect class="cz koyu" x="40" y="72" width="20" height="10"/><path class="cz" d="M50 82V96"/><text class="olcu k" x="82" y="44">2019</text><circle class="kus" cx="82" cy="58" r="9"/><path class="kus" d="M82 52V58L86 61"/>`,
  hortum: `${hortumCiz('M20 10Q24 40 48 50Q72 60 74 92')}<path class="kus" d="M38 38 L44 46 L40 50 L47 56"/><path class="kus" d="M60 60l8-4M62 68l8-3" stroke-dasharray="2.5 2"/>`,
  zincir: `<rect class="cz koyu" x="4" y="14" width="8" height="72"/><circle class="cz dolu" cx="62" cy="40" r="20"/><path class="cz kesik" d="M12 34Q40 22 62 20Q86 22 84 40"/>
    <path class="kus" d="M12 40Q30 80 62 74Q90 68 82 50" stroke-dasharray="5 3"/>${[[24, 60], [36, 70], [50, 75], [64, 74], [76, 66]].map(([x, y]) => `<ellipse class="cz" cx="${x}" cy="${y}" rx="5" ry="3" fill="#fff"/>`).join('')}`,
  araba: `<path class="cz" d="M42 6V84H84" stroke-width="3.4"/><rect class="cz dolu" x="50" y="18" width="28" height="64" rx="9"/><circle class="cz koyu" cx="32" cy="80" r="14"/><circle class="cz dolu" cx="32" cy="80" r="5"/>
    <path class="kus" d="M20 70 L24 76 L19 80 L24 86"/>`,
  uyari_etiketi: `<rect class="cz" x="12" y="24" width="76" height="52" rx="3" fill="#fff"/><rect x="13" y="25" width="74" height="12" fill="#c62828"/><circle cx="30" cy="56" r="10" fill="none" stroke="#c62828" stroke-width="2.6"/>
    <path class="cz ince" d="M46 50H80M46 58H76M46 66H70"/><path class="kus" d="M70 76 L64 62 L72 54 L66 40"/><path class="kus" d="M64 62 L58 76" stroke-dasharray="2.5 2"/>`,
  renk_kodu: `<path class="cz" d="M20 60Q20 26 50 24Q80 26 80 60Z" fill="#fff"/><rect class="cz koyu" x="42" y="12" width="16" height="12"/><path class="cz dolu" d="M20 60H80V94H20Z"/>
    <path class="kus" d="M30 52L42 34M42 56L58 30M56 56L70 38" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (gri gövde + beyaz omuz, pirinç vana / regülatör, mavi hortum, lacivert araba) ----
const malzemeler = mat => ({
  govde: mat('#5d646b', 0.3, 0.42), beyaz: mat('#f3f3ef', 0.15, 0.4), celik: mat('#9aa1a8', 0.85, 0.35), pirinc: mat('#c99a35', 1, 0.28),
  krom: mat('#dfe3e8', 1, 0.15), siyah: mat('#1c1e21', 0.05, 0.6), kaucuk: mat('#26292d', 0, 0.85), hortum: mat('#1e6fd9', 0, 0.55),
  araba: mat('#1f4e79', 0.35, 0.45), cinko: mat('#b9bfc6', 0.9, 0.3), cam: mat('#ffffff', 0, 0.05, { transparent: true, opacity: 0.18 }),
  duvar: mat('#e6e3dc', 0, 0.93), baslik: mat('#7d848b', 0.6, 0.4), delik: mat('#2a2d31', 0.2, 0.8)
})

function modelKur(model, ekleSahne, M) {
  // Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır. sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; hepsine siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }
  const dokuMat = (map, ek = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.55, ...ek })

  // ---- Gövde (gri, yuvarlatılmış taban kenarı) + beyaz omuz (renk kodu) + çelik boyun halkası ----
  ekle('govde', new THREE.Mesh(new THREE.LatheGeometry([[0, YA], [R - 0.016, YA], [R - 0.004, YA + 0.004], [R, YA + 0.018], [R, YO]].map(([x, y]) => new THREE.Vector2(x, y)), 48), M.govde))
  const omuzProf = []
  for (let i = 0; i <= 14; i++) omuzProf.push(omuz(i / 14 * Math.PI / 2))
  ekle('renk_kodu', new THREE.Mesh(new THREE.LatheGeometry(omuzProf, 48), M.beyaz))
  ekle(null, mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.035, 24), M.celik, [0, YB + 0.0125, 0]))

  // ---- Omuz damgası: omzun önünde çıplak metal şerit, damgalı yazılar (son test tarihi geçerli) ----
  const damgaDoku = tuvalDoku(480, 180, (c, w, h) => {
    c.fillStyle = '#d4d7da'; c.fillRect(0, 0, w, h)
    c.fillStyle = '#3a3f44'; c.textAlign = 'center'; c.font = '800 34px Consolas, monospace'
    c.fillText('O2   40 L   WP 150 bar', w / 2, 46); c.fillText('TP 250 bar   06/2008', w / 2, 98); c.fillText('TEST 11/26   58,2 kg', w / 2, 150)
  })
  const damgaProf = []
  for (let i = 0; i <= 6; i++) { const p = omuz(0.1 + i / 6 * 0.55); damgaProf.push(new THREE.Vector2(p.x + 0.0015, p.y)) }
  ekle('omuz_damgasi', new THREE.Mesh(new THREE.LatheGeometry(damgaProf, 16, -0.85, 1.7), dokuMat(damgaDoku, { metalness: 0.5, roughness: 0.5 })))

  // ---- Tüp vanası (pirinç): gövde, sağa çıkış ağzı, solda emniyet diski, mil, siyah el çarkı ----
  ekle('vana', mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.085, 18), M.pirinc, [0, 1.3725, 0]),
    mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.05, 12), M.pirinc, [0.045, 1.385, 0], [0, 0, Math.PI / 2]),
    mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 6), M.pirinc, [-0.034, 1.365, 0], [0, 0, Math.PI / 2]),
    mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.03, 8), M.krom, [0, 1.428, 0]),
    mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 24), M.siyah, [0, 1.447, 0]),
    mesh(new THREE.TorusGeometry(0.035, 0.005, 6, 28).rotateX(Math.PI / 2), M.siyah, [0, 1.447, 0]))

  // ---- Basınç düşürücü (regülatör): giriş somunu, gövde, ön kapak, siyah ayar topuzu, çıkış ----
  ekle('regulator', mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.035, 6), M.pirinc, [0.087, 1.385, 0], [0, 0, Math.PI / 2]),
    mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.055, 24).rotateX(Math.PI / 2), M.pirinc, RG),
    mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.03, 24).rotateX(Math.PI / 2), M.krom, [RG[0], RG[1], RG[2] + 0.042]),
    mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.028, 12).rotateX(Math.PI / 2), M.siyah, [RG[0], RG[1], RG[2] + 0.071]),
    mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.03, 10), M.pirinc, [RG[0], RG[1] - 0.045, RG[2]]))

  // ---- İki manometre (yüksek basınç: içerik 0-315 bar; düşük basınç: çalışma 0-10 bar), camlar sağlam ----
  function kadranDoku(ust, buyuk, deger, sinir) {
    return tuvalDoku(256, 256, (c, w) => {
      const m = w / 2, aci = v => rad(-135 + v / ust * 270)
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m, m, 126, 0, Math.PI * 2); c.fill()
      c.strokeStyle = '#1f2328'; c.lineCap = 'round'
      for (let v = 0; v <= ust + 1e-6; v += buyuk / 2) {
        const a = aci(v), ana = Math.abs(v / buyuk - Math.round(v / buyuk)) < 1e-6, b = ana ? 92 : 104
        c.lineWidth = ana ? 5 : 2.5; c.beginPath(); c.moveTo(m + Math.sin(a) * b, m - Math.cos(a) * b); c.lineTo(m + Math.sin(a) * 114, m - Math.cos(a) * 114); c.stroke()
      }
      c.fillStyle = '#1f2328'; c.font = '700 24px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'
      for (let v = 0; v <= ust + 1e-6; v += buyuk * 2) { const a = aci(v); c.fillText(Math.round(v), m + Math.sin(a) * 70, m - Math.cos(a) * 70) }
      c.font = '600 20px Segoe UI, Arial'; c.fillText('bar', m, m + 52)
      const k = aci(sinir); c.strokeStyle = '#d32f2f'; c.lineWidth = 9; c.beginPath(); c.moveTo(m + Math.sin(k) * 90, m - Math.cos(k) * 90); c.lineTo(m + Math.sin(k) * 122, m - Math.cos(k) * 122); c.stroke()
      const n = aci(deger); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.beginPath(); c.moveTo(m - Math.sin(n) * 16, m + Math.cos(n) * 16); c.lineTo(m + Math.sin(n) * 98, m - Math.cos(n) * 98); c.stroke()
      c.beginPath(); c.arc(m, m, 11, 0, Math.PI * 2); c.fill()
    })
  }
  const gosterge = (x, y, doku) => [mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.022, 28).rotateX(Math.PI / 2), M.siyah, [x, y, 0.012]),
    mesh(new THREE.TorusGeometry(0.031, 0.004, 6, 28), M.krom, [x, y, 0.023]),
    mesh(new THREE.CircleGeometry(0.029, 28), dokuMat(doku, { roughness: 0.4 }), [x, y, 0.0232])]
  ekle(null, cubuk([0.125, 1.415, 0.01], [0.1, 1.44, 0.01], 0.006, M.pirinc), cubuk([0.16, 1.41, 0.01], [0.2, 1.425, 0.01], 0.006, M.pirinc))
  ekle('manometre', ...gosterge(0.1, 1.465, kadranDoku(315, 50, 150, 200)), ...gosterge(0.2, 1.445, kadranDoku(10, 2, 3, 8)))
  ekle(null, mesh(new THREE.CircleGeometry(0.029, 28), M.cam, [0.1, 1.465, 0.0245]), mesh(new THREE.CircleGeometry(0.029, 28), M.cam, [0.2, 1.445, 0.0245]))

  // ---- Alev geri tepme emniyeti: regülatör çıkışında pirinç silindir + hortum rakoru ----
  ekle('geri_tepme', mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 6), M.pirinc, [RG[0], 1.333, RG[2]]),
    mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.06, 16), M.pirinc, [RG[0], 1.298, RG[2]]),
    mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 6), M.pirinc, [RG[0], 1.263, RG[2]]))

  // ---- Mavi oksijen hortumu: geri tepme emniyetinden zemine iner, platformda kıvrılır; çıkışta kelepçe ----
  const hortumYol = new THREE.CatmullRomCurve3([V(0.14, 1.257, 0.01), V(0.15, 1.17, 0.04), V(0.2, 0.8, 0.12), V(0.26, 0.38, 0.17), V(0.33, 0.06, 0.2),
    V(0.42, 0.012, 0.16), V(0.47, 0.012, 0.02), V(0.43, 0.012, -0.12)])
  ekle('hortum', new THREE.Mesh(new THREE.TubeGeometry(hortumYol, 60, 0.009, 8), M.hortum))
  ekle(null, mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 12), M.cinko, [0.141, 1.248, 0.012]))

  // ---- Uyarı etiketi: gövdenin önünü saran "OKSİJEN – YAĞ / GRES TEMASI YASAK" ----
  const uyariDoku = tuvalDoku(400, 240, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h)
    c.fillStyle = '#c62828'; c.fillRect(0, 0, w, 62)
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '800 42px Segoe UI, Arial'; c.fillText('OKSİJEN', w / 2, 46)
    c.strokeStyle = '#c62828'; c.lineWidth = 9; c.beginPath(); c.arc(74, 150, 46, 0, Math.PI * 2); c.stroke() // yağ damlası yasak simgesi
    c.fillStyle = '#22272b'; c.beginPath(); c.moveTo(74, 116); c.quadraticCurveTo(102, 158, 74, 176); c.quadraticCurveTo(46, 158, 74, 116); c.fill()
    c.beginPath(); c.moveTo(42, 118); c.lineTo(106, 182); c.stroke()
    c.fillStyle = '#22272b'; c.textAlign = 'left'; c.font = '800 30px Segoe UI, Arial'; c.fillText('YAĞ / GRES', 140, 134); c.fillText('TEMASI YASAK', 140, 172)
    c.fillStyle = '#c9ccd1'; c.fillRect(140, 192, 220, 8); c.fillRect(140, 210, 170, 8)
  })
  ekle('uyari_etiketi', mesh(new THREE.CylinderGeometry(R + 0.0015, R + 0.0015, 0.17, 32, 1, true, -0.8, 1.6), dokuMat(uyariDoku, { roughness: 0.45 }), [0, 0.74, 0]))

  // ---- Periyodik kontrol etiketi: gövdede sol önde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CylinderGeometry(R + 0.002, R + 0.002, 0.07, 16, 1, true, PK - 0.31, 0.62), dokuMat(pkDoku(), { transparent: true, alphaTest: 0.5 }), [0, 1.1, 0]))

  // ---- Tüp arabası: iki dikme, sırt kavisleri, ayak plakası, tutamak, iki tekerlek ----
  const AX = 0.12, AZ = -0.15
  const araba = []
  for (const s of [-1, 1]) {
    araba.push(cubuk([s * AX, 0.012, AZ], [s * AX, 1.1, AZ], 0.013, M.araba), cubuk([s * AX, 1.1, AZ], [s * AX, 1.2, -0.24], 0.013, M.araba),
      cubuk([s * AX, 0.07, AZ], [s * 0.17, 0.1, -0.21], 0.011, M.araba), mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.07, 12), M.siyah, [s * 0.085, 1.2, -0.24], [0, 0, Math.PI / 2]),
      mesh(new THREE.TorusGeometry(0.075, 0.025, 8, 24), M.kaucuk, [s * 0.2, 0.1, -0.21], [0, Math.PI / 2, 0]),
      mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 16), M.celik, [s * 0.2, 0.1, -0.21], [0, 0, Math.PI / 2]))
    for (const y of [0.32, 0.9]) araba.push(cubuk([s * (R + 0.015), y, 0], [s * AX, y, AZ], 0.009, M.araba))
  }
  for (const y of [0.32, 0.9]) araba.push(mesh(new THREE.TorusGeometry(R + 0.015, 0.009, 6, 20, Math.PI).rotateX(-Math.PI / 2), M.araba, [0, y, 0]))
  araba.push(cubuk([-AX, 1.2, -0.24], [AX, 1.2, -0.24], 0.012, M.araba), cubuk([-0.2, 0.1, -0.21], [0.2, 0.1, -0.21], 0.01, M.celik),
    mesh(yb(0.28, 0.012, 0.27, 0.004), M.araba, [0, 0.006, -0.02]), mesh(yb(0.28, 0.03, 0.01, 0.003), M.araba, [0, 0.015, 0.112]))
  ekle('araba', ...araba)

  // ---- Duvar parçası + zincir braketi (duvar plakası, iki mapa) + sabitleme zinciri ----
  ekle(null, mesh(yb(0.9, 1.7, 0.04, 0.008), M.duvar, [0, 0.85, DZ - 0.02]))
  const zincir = [mesh(yb(0.42, 0.06, 0.008, 0.003), M.cinko, [0, ZY, DZ + 0.004])]
  for (const s of [-1, 1]) zincir.push(cubuk([s * 0.17, ZY, DZ + 0.008], [s * 0.17, ZY, DZ + 0.03], 0.005, M.cinko), mesh(new THREE.TorusGeometry(0.013, 0.004, 6, 16), M.cinko, [s * 0.17, ZY, DZ + 0.04], [0, Math.PI / 2, 0]))
  // Zincir gergin: soldaki mapadan tüpe teğet düz gelir, tüpün önünü sarar, sağdaki mapaya düz gider. aT: sol teğet noktasının açısı (+x'ten +z'ye, ~172°)
  const MZ = DZ + 0.045, aT = Math.atan2(MZ, -0.17) + 2 * Math.PI - Math.acos(ZR / Math.hypot(0.17, MZ))
  const duz = (a, b) => [1, 2].map(k => V(a.x + (b.x - a.x) * k / 3, ZY, a.z + (b.z - a.z) * k / 3)) // düz kolun ara noktaları (eğri bükülmesin)
  const yay = Array.from({ length: 11 }, (_, k) => { const a = aT + (Math.PI - 2 * aT) * k / 10; return V(ZR * Math.cos(a), ZY, ZR * Math.sin(a)) })
  const sol = V(-0.17, ZY, MZ), sag = V(0.17, ZY, MZ)
  const zEgri = new THREE.CatmullRomCurve3([sol, ...duz(sol, yay[0]), ...yay, ...duz(yay[10], sag), sag]), halka = new THREE.TorusGeometry(0.011, 0.0028, 5, 12).scale(1.5, 1, 1)
  const zN = Math.round(zEgri.getLength() / 0.026)
  for (let i = 0; i <= zN; i++) {
    const n = new THREE.Mesh(halka, M.cinko)
    n.position.copy(zEgri.getPointAt(i / zN))
    n.quaternion.setFromUnitVectors(V(1, 0, 0), zEgri.getTangentAt(i / zN))
    if (i % 2) n.rotateX(Math.PI / 2) // ardışık halkalar birbirine dik
    zincir.push(n)
  }
  ekle('zincir', ...zincir)

  // ---- Koruma başlığı (vida dişli kep): tüpün yanında zeminde duruyor; yan pencereler, diş halkaları ----
  const kepProf = [[0.058, 0], [0.058, 0.032], [0.056, 0.07], [0.05, 0.1], [0.032, 0.124], [0, 0.13]].map(([x, y]) => new THREE.Vector2(x, y))
  const kep = new THREE.Group(); kep.position.set(-0.33, 0, 0.16); kep.rotation.y = 0.5
  kep.add(mesh(new THREE.LatheGeometry(kepProf, 28), M.baslik))
  for (const y of [0.008, 0.018]) kep.add(mesh(new THREE.TorusGeometry(0.058, 0.0025, 5, 28).rotateX(Math.PI / 2), M.baslik, [0, y, 0]))
  for (const a of [0, Math.PI]) kep.add(mesh(new THREE.CircleGeometry(0.016, 16), M.delik, [0.0575 * Math.sin(a), 0.07, 0.0575 * Math.cos(a)], [0, a, 0]))
  ekle('koruma_basligi', kep)

  ilkAci(model, 30)
}

// ---- İlk açı (taslaktaki gibi önden-sağdan 30°) ----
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
  ADLAR: MODEL_PARCALARI['tasinabilir-gaz-tupu'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 1.6, platform: { r: [0.64, 0.66], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' },
  // Taslaktaki gibi: duvarın arkasından bakınca bütün noktalar arkada; değilse noktanın yüzüne göre
  arkada: (s, cam) => cam.position.z < DZ || yonKurali(s, cam)
}
