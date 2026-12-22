// Asetilen tüpü grubu (oksi-asetilen kaynak seti: asetilen + oksijen tüpü, kaynak arabası) 3B bulgu görünümü (sahne: sahne.js).
// Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\asetilen-tupu-bulgu-3b.html.
// Model: asetilen tüpü solda (kalın-kısa, bordo), oksijen tüpü sağda (ince-uzun, beyaz omuz); önü +z, y yukarı; ölçüler metre.
// Taslaktan farkı: model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): manometre camları sağlam, zincir tüplere gergin sarılı,
// oksijen hortumu şaloma tarafında da kelepçeli, asetilen gövdesinde sürtünme izi / aseton lekesi yok, omuz damgasındaki muayene tarihi geçerli.
// Bir anahtar parçanın bütün örneklerini kapsar (dört manometre; taslakta yalnız asetilen manometreleri işaretliydi).
// Taslaktaki tür ayarları korunur: ilk açı önden-sağdan 25°, yuvarlak platform modelin izdüşümünü kapsar, arka kuralı noktanın yüzüne göre, seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const AX0 = -0.15, RA = 0.135, YOA = 0.86, YBA = 0.965 // asetilen: eksen x, yarıçap, omuz başı, boyun
const OX0 = 0.15, RO = 0.11, YOO = 1.165, YBO = 1.265 // oksijen
const YT = 0.03 // tüp dibi (araba taban sacı üstü)
const rad = THREE.MathUtils.degToRad
// Omuz profili: t = 0 omuz başı (gövde yarıçapı), t = π/2 boyun
const omuzF = (R, YO, YB) => t => new THREE.Vector2(0.045 + (R - 0.045) * Math.cos(t), YO + (YB - YO) * Math.sin(t))
const omuzA = omuzF(RA, YOA, YBA), omuzO = omuzF(RO, YOO, YBO)
const REG = { a: YBA + 0.085, o: YBO + 0.085 } // regülatör yükseklikleri
const SX = 0.44, SZ = -0.04 // şaloma ekseni (sağ dikmedeki askıda asılı)
const DX = 0.31, DZ = -0.18 // araba dikmeleri (x ±DX)
const KX = -0.48, KZ = 0.13 // yangın söndürücü
const ZY = 0.752, ZA = RA + 0.017, ZO = RO + 0.017 // zincir yüksekliği, tüplerin çevresindeki yarıçapı
const PK = rad(20) // periyodik kontrol etiketi: oksijen gövdesinde önden sağa açı

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan (zincir gergin çizildiği için yeni yerinde).
const NOKTA = {
  omuz_damgasi: [AX0, omuzA(0.4).y, omuzA(0.4).x + 0.003], zincir: [OX0, ZY, ZO + 0.012], manometre: [AX0 - 0.1, REG.a + 0.08, 0.026],
  hortum: [SX + 0.0095, 0.536, SZ + 0.011], geri_tepme: [AX0 - 0.14, REG.a - 0.087, 0.026], asetilen_tupu: [AX0, 0.3, RA + 0.002],
  oksijen_tupu: [OX0, 0.5, RO + 0.001], tup_vanasi: [AX0, YBA + 0.07, 0.028], kep_anahtari: [AX0, YBA + 0.155, 0.09], regulator: [AX0 - 0.1655, REG.a, 0.0355],
  saloma: [SX, 0.7, SZ + 0.0155], uyari_etiketi: [AX0, 0.6, RA + 0.0025], pk_etiketi: [OX0 + (RO + 0.003) * Math.sin(PK), 0.95, (RO + 0.003) * Math.cos(PK)],
  araba: [0.25, 0.035, 0.1815], sondurucu: [KX - 0.0534, 0.32, KZ + 0.0534]
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada. Taslaktaki gibi.
const YON = { omuz_damgasi: [0, 0.4, 1], hortum: [0.4, 0, 1], geri_tepme: [-0.3, 0, 1], pk_etiketi: [Math.sin(PK), 0, Math.cos(PK)], regulator: [-0.7, 0, 0.7], sondurucu: [-0.7, 0, 0.7] }

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const hortumCiz = (d, renk) => `<path d="${d}" fill="none" stroke="#2b2f34" stroke-width="10" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${renk}" stroke-width="5.4" stroke-linecap="round"/>`
const kadranCiz = kus => `<circle class="cz" cx="50" cy="46" r="34" fill="#fff"/>${Array.from({ length: 9 }, (_, i) => { const a = rad(-135 + i * 33.75), s = Math.sin(a), c = Math.cos(a); return `<path class="cz ince" d="M${50 + s * 26} ${46 - c * 26}L${50 + s * 31} ${46 - c * 31}"/>` }).join('')}
    <path class="cz" d="M50 46L40 30" stroke-width="2.6"/><circle cx="50" cy="46" r="3" fill="#2b2f34"/><rect class="cz koyu" x="45" y="80" width="10" height="12"/>${kus}`
const CIZIM = {
  asetilen_tupu: `<rect class="cz koyu" x="44" y="6" width="12" height="9"/><path class="cz" d="M28 28Q28 15 50 15Q72 15 72 28Z" fill="#c9a3a8"/><path class="cz" d="M28 28H72V88Q72 92 68 92H32Q28 92 28 88Z" fill="#c9a3a8"/>
    <path class="kus" d="M32 50H66M36 58H70M32 66H62" stroke-dasharray="7 3"/><ellipse class="kus dolu" cx="58" cy="80" rx="7" ry="4.5" opacity=".6"/>`,
  oksijen_tupu: `<rect class="cz koyu" x="44" y="4" width="12" height="9"/><path class="cz" d="M34 26Q34 13 50 13Q66 13 66 26Z" fill="#fff"/><path class="cz dolu" d="M34 26H66V90Q66 94 62 94H38Q34 94 34 90Z"/>
    <path class="kus" d="M42 52Q50 58 58 52"/><path class="kus" d="M44 60Q50 64 56 60" stroke-dasharray="2.5 2"/>`,
  tup_vanasi: `<rect class="cz koyu" x="36" y="82" width="28" height="10"/><rect class="cz dolu" x="38" y="42" width="24" height="40" rx="3"/><rect class="cz dolu" x="14" y="54" width="24" height="12"/>
    <rect class="cz koyu" x="62" y="58" width="12" height="9"/><rect class="cz koyu" x="45" y="28" width="10" height="14"/>${damla(22, 76)}${damla(30, 84)}<path class="kus" d="M44 48 L50 56 L46 60 L53 68"/>`,
  kep_anahtari: `<rect class="cz dolu" x="38" y="56" width="24" height="34" rx="3"/><rect class="cz koyu" x="45" y="44" width="10" height="12"/><rect class="cz koyu" x="40" y="28" width="20" height="16" rx="2"/>
    <path class="cz" d="M10 34H90" stroke-width="5"/><rect class="cz" x="6" y="29" width="12" height="10" rx="3" fill="#2b2f34"/><rect class="cz" x="82" y="29" width="12" height="10" rx="3" fill="#2b2f34"/><path class="kus" d="M42 30l6 6-4 3 6 5"/>`,
  regulator: `<rect class="cz koyu" x="76" y="44" width="18" height="14"/><circle class="cz dolu" cx="54" cy="51" r="21"/><rect class="cz koyu" x="23" y="44" width="10" height="14"/><rect class="cz" x="11" y="40" width="12" height="22" rx="3" fill="#2b2f34"/>
    <rect class="cz koyu" x="49" y="72" width="10" height="16"/><path class="kus" d="M46 38 L52 46 L48 50 L56 60"/>${damla(46, 84)}`,
  manometre: kadranCiz(`<path class="kus" d="M24 26L50 46L80 34M50 46L62 76M50 46L18 58M36 36L28 46"/>`),
  geri_tepme: `<path class="cz" d="M50 4V14"/><rect class="cz koyu" x="40" y="14" width="20" height="10"/><rect class="cz dolu" x="36" y="24" width="28" height="48" rx="4"/><path class="cz ince" d="M50 32V60M44 54L50 62L56 54"/>
    <rect class="cz koyu" x="40" y="72" width="20" height="10"/><path class="cz" d="M50 82V96"/><text class="olcu k" x="82" y="44">2018</text><circle class="kus" cx="82" cy="58" r="9"/><path class="kus" d="M82 52V58L86 61"/>`,
  hortum: `${hortumCiz('M8 30Q30 34 56 46', '#e57373')}${hortumCiz('M8 44Q30 48 56 60', '#7aa7e8')}<rect class="cz koyu" x="56" y="36" width="18" height="30" rx="2"/><rect class="cz dolu" x="74" y="42" width="16" height="18"/>
    <path class="kus" d="M44 48l6 16M49 47l6 16M54 46l6 16"/>`,
  saloma: `<rect class="cz dolu" x="8" y="48" width="44" height="14" rx="6"/><rect class="cz" x="26" y="40" width="7" height="8" fill="#e57373"/><rect class="cz" x="38" y="40" width="7" height="8" fill="#7aa7e8"/>
    <path class="cz" d="M52 55H74Q84 55 86 66" stroke-width="4"/><path class="cz koyu" d="M83 64l8 2-2 14-8-2Z"/><path class="kus" d="M88 84l4 6M84 86l-2 7"/>`,
  zincir: `<rect class="cz koyu" x="4" y="14" width="8" height="72"/><rect class="cz koyu" x="88" y="14" width="8" height="72"/><circle class="cz dolu" cx="34" cy="38" r="17"/><circle class="cz dolu" cx="66" cy="38" r="14"/>
    <path class="kus" d="M12 44Q24 70 40 62Q52 58 60 72Q74 86 88 44" stroke-dasharray="5 3"/>${[[24, 60], [38, 62], [56, 66], [68, 76], [80, 66]].map(([x, y]) => `<ellipse class="cz" cx="${x}" cy="${y}" rx="5" ry="3" fill="#fff"/>`).join('')}`,
  araba: `<path class="cz" d="M42 6V84H88" stroke-width="3.4"/><rect class="cz dolu" x="50" y="18" width="16" height="64" rx="6"/><rect class="cz dolu" x="68" y="34" width="16" height="48" rx="6"/><circle class="cz koyu" cx="32" cy="80" r="14"/><circle class="cz dolu" cx="32" cy="80" r="5"/>
    <path class="kus" d="M20 70 L24 76 L19 80 L24 86"/>`,
  omuz_damgasi: `<path class="cz" d="M8 88Q8 34 50 30Q92 34 92 88Z" fill="#fff"/><rect class="cz koyu" x="40" y="14" width="20" height="16"/><path class="cz ince" d="M26 52H74"/>
    <text class="olcu" x="50" y="66">C2H2 · TP 60</text><text class="olcu k" x="50" y="82">TEST 05/14</text><ellipse class="kus" cx="50" cy="79" rx="25" ry="8" stroke-dasharray="3 2"/>`,
  uyari_etiketi: `<rect class="cz" x="12" y="24" width="76" height="52" rx="3" fill="#fff"/><rect x="13" y="25" width="74" height="12" fill="#c62828"/><path d="M30 44L40 56L30 68L20 56Z" fill="none" stroke="#c62828" stroke-width="2.4"/>
    <path class="cz ince" d="M48 50H80M48 58H76M48 66H70"/><path class="kus" d="M70 76 L64 62 L72 54 L66 40"/><path class="kus" d="M64 62 L58 76" stroke-dasharray="2.5 2"/>`,
  sondurucu: `<path class="cz dolu" d="M34 92V34Q34 24 50 22Q66 24 66 34V92Z"/><rect class="cz koyu" x="44" y="12" width="12" height="10"/><path class="cz" d="M50 12L74 8M44 16L24 22Q16 30 18 60" />
    <circle class="cz" cx="62" cy="40" r="8" fill="#fff"/><path class="kus" d="M62 40L56 45"/><rect class="cz ince" x="38" y="54" width="24" height="18" fill="#fff"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (bordo asetilen, gri gövde + beyaz omuz oksijen, pirinç vana / regülatör, kırmızı-mavi hortum, lacivert araba) ----
const malzemeler = mat => ({
  asetilen: mat('#7a1d2a', 0.25, 0.45), oksijen: mat('#4a5056', 0.3, 0.42), beyaz: mat('#f3f3ef', 0.15, 0.4), celik: mat('#9aa1a8', 0.85, 0.35), pirinc: mat('#c99a35', 1, 0.28),
  krom: mat('#dfe3e8', 1, 0.15), siyah: mat('#1c1e21', 0.05, 0.6), kaucuk: mat('#26292d', 0, 0.85), mavi: mat('#1e6fd9', 0, 0.55), kirmizi: mat('#c62828', 0, 0.55),
  araba: mat('#1f4e79', 0.35, 0.45), cinko: mat('#b9bfc6', 0.9, 0.3), cam: mat('#ffffff', 0, 0.05, { transparent: true, opacity: 0.18 }),
  bakir: mat('#b8693a', 1, 0.3), sondurucu: mat('#c62828', 0.2, 0.4)
})
const dokuMat = (map, ek = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.55, ...ek })

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; anahtarlı parçalara siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }

  // ---- Tüpler: gövde (yuvarlatılmış taban kenarı) + omuz + çelik boyun halkası ----
  function tup(x0, R, YO, YB, govdeM, omuzM, omuz) {
    const govde = new THREE.Mesh(new THREE.LatheGeometry([[0, YT], [R - 0.016, YT], [R - 0.004, YT + 0.004], [R, YT + 0.018], [R, YO]].map(([x, y]) => new THREE.Vector2(x, y)), 48), govdeM)
    const om = new THREE.Mesh(new THREE.LatheGeometry(Array.from({ length: 15 }, (_, i) => omuz(i / 14 * Math.PI / 2)), 48), omuzM)
    const boyun = mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.035, 24), M.celik, [0, YB + 0.0125, 0])
    for (const n of [govde, om, boyun]) n.position.x = x0
    return [govde, om, boyun]
  }
  ekle('asetilen_tupu', ...tup(AX0, RA, YOA, YBA, M.asetilen, M.asetilen, omuzA))
  ekle('oksijen_tupu', ...tup(OX0, RO, YOO, YBO, M.oksijen, M.beyaz, omuzO))

  // ---- Omuz damgası (asetilen): omzun önünde çıplak metal şerit, damgalı yazılar (tuval; son muayene geçerli) ----
  const damgaDoku = tuvalDoku(480, 180, (c, w, h) => {
    c.fillStyle = '#d4d7da'; c.fillRect(0, 0, w, h)
    c.fillStyle = '#3a3f44'; c.textAlign = 'center'; c.font = '800 34px Consolas, monospace'
    c.fillText('C2H2   40 L   TARA 71,5 kg', w / 2, 46); c.fillText('TP 60 bar   09/2004', w / 2, 98); c.fillText('TEST 05/24', w / 2, 150)
  })
  const damgaProf = Array.from({ length: 7 }, (_, i) => { const p = omuzA(0.1 + i / 6 * 0.55); return new THREE.Vector2(p.x + 0.0015, p.y) })
  ekle('omuz_damgasi', mesh(new THREE.LatheGeometry(damgaProf, 16, -0.8, 1.6), dokuMat(damgaDoku, { metalness: 0.5, roughness: 0.5 }), [AX0, 0, 0]))

  // ---- Tüp vanaları (pirinç). Asetilen: kepli, kare milli, çıkış sola. Oksijen: siyah el çarkı, çıkış sağa ----
  const vana = (x0, YB, s) => [mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.085, 18), M.pirinc, [x0, YB + 0.0725, 0]),
    mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.05, 12), M.pirinc, [x0 + s * 0.045, YB + 0.085, 0], [0, 0, Math.PI / 2]),
    mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 6), M.pirinc, [x0 - s * 0.034, YB + 0.065, 0], [0, 0, Math.PI / 2])]
  ekle('tup_vanasi', ...vana(AX0, YBA, -1), mesh(new THREE.BoxGeometry(0.013, 0.03, 0.013), M.krom, [AX0, YBA + 0.128, 0]),
    ...vana(OX0, YBO, 1), mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.03, 8), M.krom, [OX0, YBO + 0.128, 0]),
    mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 24), M.siyah, [OX0, YBO + 0.147, 0]),
    mesh(new THREE.TorusGeometry(0.035, 0.005, 6, 28).rotateX(Math.PI / 2), M.siyah, [OX0, YBO + 0.147, 0]))
  // Kep anahtarı: kare mile takılı lokma + T kolu (önden arkaya)
  ekle('kep_anahtari', mesh(yb(0.026, 0.026, 0.026, 0.004), M.celik, [AX0, YBA + 0.148, 0]), cubuk([AX0, YBA + 0.155, -0.075], [AX0, YBA + 0.155, 0.075], 0.0055, M.celik),
    ...[-1, 1].map(s => mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.03, 10).rotateX(Math.PI / 2), M.siyah, [AX0, YBA + 0.155, s * 0.075])))

  // ---- Basınç düşürücüler (regülatör): giriş somunu, gövde, ön kapak, siyah ayar topuzu, çıkış; s = çıkış yönü ----
  function regulator(x0, y, s) {
    const x = x0 + s * 0.14
    return [mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.035, 6), M.pirinc, [x0 + s * 0.087, y, 0], [0, 0, Math.PI / 2]),
      mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.055, 24).rotateX(Math.PI / 2), M.pirinc, [x, y, 0.01]),
      mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.03, 24).rotateX(Math.PI / 2), M.krom, [x, y, 0.052]),
      mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.028, 12).rotateX(Math.PI / 2), M.siyah, [x, y, 0.081]),
      mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.03, 10), M.pirinc, [x, y - 0.045, 0.01]),
      cubuk([x0 + s * 0.125, y + 0.03, 0.01], [x0 + s * 0.1, y + 0.055, 0.01], 0.006, M.pirinc), cubuk([x0 + s * 0.16, y + 0.025, 0.01], [x0 + s * 0.2, y + 0.04, 0.01], 0.006, M.pirinc)]
  }
  ekle('regulator', ...regulator(AX0, REG.a, -1), ...regulator(OX0, REG.o, 1))

  // ---- Manometreler (her regülatörde içerik + çalışma; camlar sağlam) ----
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
      for (let v = 0; v <= ust + 1e-6; v += buyuk * 2) { const a = aci(v); c.fillText(Math.round(v * 10) / 10, m + Math.sin(a) * 70, m - Math.cos(a) * 70) }
      c.font = '600 20px Segoe UI, Arial'; c.fillText('bar', m, m + 52)
      const k = aci(sinir); c.strokeStyle = '#d32f2f'; c.lineWidth = 9; c.beginPath(); c.moveTo(m + Math.sin(k) * 90, m - Math.cos(k) * 90); c.lineTo(m + Math.sin(k) * 122, m - Math.cos(k) * 122); c.stroke()
      const n = aci(deger); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.beginPath(); c.moveTo(m - Math.sin(n) * 16, m + Math.cos(n) * 16); c.lineTo(m + Math.sin(n) * 98, m - Math.cos(n) * 98); c.stroke()
      c.beginPath(); c.arc(m, m, 11, 0, Math.PI * 2); c.fill()
    })
  }
  const gosterge = (x, y, doku) => [mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.022, 28).rotateX(Math.PI / 2), M.siyah, [x, y, 0.012]),
    mesh(new THREE.TorusGeometry(0.031, 0.004, 6, 28), M.krom, [x, y, 0.023]), mesh(new THREE.CircleGeometry(0.029, 28), dokuMat(doku, { roughness: 0.4 }), [x, y, 0.0232])]
  // [x, y, ölçek üst değeri, ana bölüntü, ibre, kırmızı çizgi]
  const MANO = [[AX0 - 0.1, REG.a + 0.08, 40, 5, 14, 25], [AX0 - 0.2, REG.a + 0.06, 2.5, 0.5, 0.6, 1.5], [OX0 + 0.1, REG.o + 0.08, 315, 50, 150, 200], [OX0 + 0.2, REG.o + 0.06, 10, 2, 3, 8]]
  ekle('manometre', ...MANO.flatMap(([x, y, ...k]) => gosterge(x, y, kadranDoku(...k))))
  ekle(null, ...MANO.map(([x, y]) => mesh(new THREE.CircleGeometry(0.029, 28), M.cam, [x, y, 0.0245])))

  // ---- Alev geri tepme emniyetleri: iki regülatör çıkışında + şaloma girişlerinde ----
  const geriTepme = (x, y) => [mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 6), M.pirinc, [x, y - 0.052, 0.01]),
    mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.06, 16), M.pirinc, [x, y - 0.087, 0.01]), mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 6), M.pirinc, [x, y - 0.122, 0.01])]
  ekle('geri_tepme', ...geriTepme(AX0 - 0.14, REG.a), ...geriTepme(OX0 + 0.14, REG.o),
    ...[-1, 1].map(s => mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.05, 12), M.pirinc, [SX + s * 0.0095, 0.58, SZ])))

  // ---- İkiz hortum: kırmızı asetilen + mavi oksijen; tüplerden inip önde zeminde dolaşır, birlikte şalomaya çıkar; dört ucu kelepçeli ----
  const ortak = [V(0.2, 0.012, 0.34), V(0.33, 0.03, 0.28), V(0.41, 0.2, 0.14), V(SX, 0.42, 0), V(SX, 0.5, SZ + 0.005), V(SX, 0.555, SZ)]
  const kaydir = s => ortak.map((p, i, a) => { const t = a[Math.min(i + 1, a.length - 1)].clone().sub(a[Math.max(i - 1, 0)]), d = V(-t.z, 0, t.x); if (d.lengthSq() < 1e-6) d.set(1, 0, 0); return p.clone().addScaledVector(d.normalize(), s * 0.0095) })
  const kirmiziYol = [V(AX0 - 0.14, REG.a - 0.128, 0.01), V(-0.3, 0.82, 0.05), V(-0.33, 0.45, 0.17), V(-0.3, 0.08, 0.27), V(-0.18, 0.012, 0.32), ...kaydir(-1)]
  const maviYol = [V(OX0 + 0.14, REG.o - 0.128, 0.01), V(0.3, 1.1, 0.07), V(0.31, 0.75, 0.17), V(0.28, 0.35, 0.27), V(0.24, 0.08, 0.33), ...kaydir(1)]
  const hortum = (yol, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(yol), 80, 0.0085, 8), m)
  const kelepce = (x, y, z) => mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 12), M.cinko, [x, y, z])
  ekle('hortum', hortum(kirmiziYol, M.kirmizi), hortum(maviYol, M.mavi), kelepce(AX0 - 0.14, REG.a - 0.137, 0.012), kelepce(OX0 + 0.14, REG.o - 0.137, 0.012),
    kelepce(SX - 0.0095, 0.538, SZ), kelepce(SX + 0.0095, 0.538, SZ))

  // ---- Kaynak şaloması: sap, iki ayar vanası (kırmızı / mavi), karışım borusu, askıdan dönen boyun, bakır meme ----
  ekle('saloma', mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.19, 16), M.krom, [SX, 0.71, SZ]), mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.012, 16), M.pirinc, [SX, 0.611, SZ]),
    mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.022, 10), M.kirmizi, [SX - 0.024, 0.79, SZ], [0, 0, Math.PI / 2]), mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.022, 10), M.mavi, [SX + 0.024, 0.79, SZ], [0, 0, Math.PI / 2]),
    cubuk([SX, 0.8, SZ], [SX, 0.99, SZ], 0.0065, M.pirinc), cubuk([SX, 0.99, SZ], [SX, 1.025, SZ + 0.035], 0.0065, M.pirinc), cubuk([SX, 1.025, SZ + 0.035], [SX, 0.985, SZ + 0.095], 0.0065, M.pirinc),
    mesh(new THREE.CylinderGeometry(0.009, 0.005, 0.03, 10), M.bakir, [SX, 0.975, SZ + 0.11], [rad(-45), 0, 0]))

  // ---- Uyarı etiketi: asetilen gövdesinin önünü saran "ASETİLEN – YANICI GAZ" (tuval) ----
  const uyariDoku = tuvalDoku(400, 240, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h)
    c.fillStyle = '#c62828'; c.fillRect(0, 0, w, 62)
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '800 42px Segoe UI, Arial'; c.fillText('ASETİLEN', w / 2, 46)
    c.save(); c.translate(76, 152); c.rotate(Math.PI / 4); c.fillStyle = '#ffffff'; c.strokeStyle = '#c62828'; c.lineWidth = 8; c.fillRect(-40, -40, 80, 80); c.strokeRect(-40, -40, 80, 80); c.restore() // yanıcı gaz baklavası
    c.fillStyle = '#22272b'; c.beginPath(); c.moveTo(76, 112); c.quadraticCurveTo(104, 150, 90, 178); c.lineTo(62, 178); c.quadraticCurveTo(48, 150, 76, 112); c.fill()
    c.fillStyle = '#22272b'; c.textAlign = 'left'; c.font = '800 34px Segoe UI, Arial'; c.fillText('YANICI', 150, 134); c.fillText('GAZ', 150, 174)
    c.fillStyle = '#c9ccd1'; c.fillRect(150, 194, 210, 8); c.fillRect(150, 212, 160, 8)
  })
  ekle('uyari_etiketi', mesh(new THREE.CylinderGeometry(RA + 0.0015, RA + 0.0015, 0.18, 32, 1, true, -0.8, 1.6), dokuMat(uyariDoku, { roughness: 0.45 }), [AX0, 0.6, 0]))

  // ---- Periyodik kontrol etiketi: oksijen gövdesinde önde yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CylinderGeometry(RO + 0.002, RO + 0.002, 0.07, 16, 1, true, PK - 0.32, 0.64), dokuMat(pkDoku(), { alphaTest: 0.5 }), [OX0, 0.95, 0]))

  // ---- Kaynak arabası: taban sacı, iki dikme, iki sırt çubuğu, tutamak, aks + iki tekerlek, şaloma askısı ----
  const araba = [mesh(yb(0.66, 0.03, 0.38, 0.005), M.araba, [0, 0.015, -0.01]), mesh(yb(0.66, 0.05, 0.012, 0.004), M.araba, [0, 0.025, 0.175])]
  for (const s of [-1, 1]) {
    araba.push(cubuk([s * DX, 0.03, DZ], [s * DX, 1.15, DZ], 0.014, M.araba), cubuk([s * DX, 1.15, DZ], [s * DX, 1.26, -0.27], 0.014, M.araba),
      cubuk([s * DX, 0.06, DZ], [s * 0.38, 0.11, -0.22], 0.012, M.araba), mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.09, 12), M.siyah, [s * 0.2, 1.26, -0.27], [0, 0, Math.PI / 2]),
      mesh(new THREE.TorusGeometry(0.08, 0.028, 8, 24), M.kaucuk, [s * 0.4, 0.11, -0.22], [0, Math.PI / 2, 0]),
      mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.045, 16), M.celik, [s * 0.4, 0.11, -0.22], [0, 0, Math.PI / 2]))
  }
  for (const y of [0.35, 0.95]) araba.push(cubuk([-DX, y, DZ], [DX, y, DZ], 0.011, M.araba))
  araba.push(cubuk([-DX, 1.26, -0.27], [DX, 1.26, -0.27], 0.013, M.araba), cubuk([-0.42, 0.11, -0.22], [0.42, 0.11, -0.22], 0.011, M.celik),
    cubuk([DX, 1.0, DZ], [SX, 1.0, -0.07], 0.007, M.araba), cubuk([SX, 1.0, -0.07], [SX, 1.035, -0.05], 0.007, M.araba))
  ekle('araba', ...araba)

  // ---- Sabitleme zinciri: soldaki dikmedeki mapadan iki tüpün önünü gergin dolaşıp sağdakine (halkalar birbirine dik) ----
  const zincir = [-1, 1].map(s => mesh(new THREE.TorusGeometry(0.013, 0.004, 6, 16), M.cinko, [s * DX, 0.76, DZ + 0.02], [0, Math.PI / 2, 0]))
  const zYol = [V(-DX, 0.76, DZ + 0.03), V(-0.3, 0.755, -0.06)]
  for (const a of [-70, -35, 0, 35, 70]) zYol.push(V(AX0 + ZA * Math.sin(rad(a)), ZY, ZA * Math.cos(rad(a))))
  for (const a of [-70, -35, 0, 35, 70]) zYol.push(V(OX0 + ZO * Math.sin(rad(a)), ZY, ZO * Math.cos(rad(a))))
  zYol.push(V(0.3, 0.755, -0.06), V(DX, 0.76, DZ + 0.03))
  const zEgri = new THREE.CatmullRomCurve3(zYol), halka = new THREE.TorusGeometry(0.011, 0.0028, 5, 12).scale(1.5, 1, 1)
  const zN = Math.round(zEgri.getLength() / 0.026)
  for (let i = 0; i <= zN; i++) {
    const n = new THREE.Mesh(halka, M.cinko)
    n.position.copy(zEgri.getPointAt(i / zN))
    n.quaternion.setFromUnitVectors(V(1, 0, 0), zEgri.getTangentAt(i / zN))
    if (i % 2) n.rotateX(Math.PI / 2)
    zincir.push(n)
  }
  ekle('zincir', ...zincir)

  // ---- KKT yangın söndürücü (6 kg): arabanın solunda zeminde; kırmızı gövde, etiket, vana başlığı, manometre, hortum ----
  const kktDoku = tuvalDoku(256, 200, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#22272b'; c.textAlign = 'center'
    c.font = '800 54px Segoe UI, Arial'; c.fillText('KKT', w / 2, 70); c.font = '700 34px Segoe UI, Arial'; c.fillText('6 kg', w / 2, 116)
    c.fillStyle = '#c9ccd1'; c.fillRect(40, 140, 176, 10); c.fillRect(60, 162, 136, 10)
  })
  const kktProf = [[0, 0], [0.068, 0], [0.075, 0.012], [0.075, 0.34], [0.06, 0.39], [0.022, 0.41], [0, 0.41]].map(([x, y]) => new THREE.Vector2(x, y))
  ekle('sondurucu', mesh(new THREE.LatheGeometry(kktProf, 32), M.sondurucu, [KX, 0, KZ]),
    mesh(new THREE.CylinderGeometry(0.0765, 0.0765, 0.13, 24, 1, true, rad(30) - 0.75, 1.5), dokuMat(kktDoku), [KX, 0.2, KZ]),
    mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.05, 14), M.krom, [KX, 0.43, KZ]), cubuk([KX - 0.01, 0.46, KZ], [KX + 0.07, 0.47, KZ], 0.007, M.siyah),
    cubuk([KX - 0.01, 0.445, KZ], [KX + 0.065, 0.44, KZ], 0.006, M.siyah),
    mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 16).rotateX(Math.PI / 2), M.krom, [KX, 0.44, KZ + 0.026]),
    new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(KX - 0.02, 0.43, KZ), V(KX - 0.07, 0.38, KZ), V(KX - 0.085, 0.25, KZ), V(KX - 0.078, 0.14, KZ + 0.02)]), 20, 0.008, 6), M.siyah))

  ilkAci(model, 25)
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
  ADLAR: MODEL_PARCALARI['asetilen-tupu'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 1.5, platform: { r: [0.66, 0.68], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
