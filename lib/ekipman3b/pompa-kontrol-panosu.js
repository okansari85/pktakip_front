// Yangın pompa kontrol panosu (TS EN 12845) 3B bulgu görünümü (sahne: sahne.js).
// Model: iki kapaklı dikili pano; sol kapak açık (şalt malzemesi görünür), sağ kapak kapalı (lambalar, seçici anahtar, acil stop). Önü +z, ölçüler metre.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const W = 1, Y0 = 0.1, Y1 = 1.7, D = 0.4, ZO = D / 2 // pano genişliği, alt / üst kot, derinlik, ön yüz
const KZ = ZO + 0.021 // sağ kapağın dış yüzü
const IZ = -0.145 // şalt malzemesinin bağlandığı montaj sacının ön yüzü
const rad = THREE.MathUtils.degToRad
const kp = (px, py) => [0.01 + px / 1000, Y1 - 0.01 - py / 1000] // sağ kapak dokusunda 1 piksel = 1 mm → x, y
// Sol kapak: menteşe solda, 110° açık. Kapağın yerel (x, z) noktası → sahnedeki x, z
const KA = rad(-110), kapida = (x, y, z) => [-W / 2 + x * Math.cos(KA) + z * Math.sin(KA), y, ZO - x * Math.sin(KA) + z * Math.cos(KA)]

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  govde: [0.5, 0.75, 0.05], kapi_kilidi: [...kp(38, 900), KZ + 0.035], sinyal_lambalari: [...kp(185, 420), KZ + 0.02], secici_anahtar: [...kp(240, 620), KZ + 0.03],
  acil_stop: [...kp(240, 960), KZ + 0.05], olcu_aletleri: [...kp(345, 260), KZ + 0.01], ana_salter: [-0.3, 1.5, IZ + 0.13],
  sigorta: [-0.1, 1.27, IZ + 0.075], kontaktor: [-0.25, 1.05, IZ + 0.1], kontrol_unitesi: [-0.31, 0.83, IZ + 0.07], klemens: [-0.2, 0.52, IZ + 0.05],
  sema: kapida(0.25, 0.75, -0.03), kablo_girisi: [0.54, 0.34, 0], alarm: [0.36, 1.8, 0.06], uyari_levhasi: [...kp(240, 1190), KZ + 0.002],
  topraklama: [-0.33, 0.3, IZ + 0.03], yalitim_paspasi: [0.2, 0.012, 0.75], pk_etiketi: [0.502, 1.25, 0]
}
// Tek yüze bakan parçaların yüzey yönü; listede olmayanlar her açıdan görünür sayılır
const ON = [0, 0, 1], SAG = [1, 0, 0]
const YON = { kapi_kilidi: ON, sinyal_lambalari: ON, secici_anahtar: ON, acil_stop: ON, olcu_aletleri: ON, ana_salter: ON, sigorta: ON, kontaktor: ON,
  kontrol_unitesi: ON, klemens: ON, uyari_levhasi: ON, topraklama: ON, sema: [0.94, 0, 0.34], govde: SAG, kablo_girisi: SAG, pk_etiketi: SAG }
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı) ----
const CIZIM = {
  govde: `<rect class="cz dolu" x="22" y="8" width="56" height="78" rx="3"/><path class="cz" d="M50 8V86"/><rect class="cz koyu" x="22" y="86" width="56" height="6"/><path class="cz ince" d="M56 70H72M56 75H72"/>
    <path class="kus" d="M28 22L38 34L32 40L42 52"/><circle class="kus dolu" cx="32" cy="70" r="3"/><circle class="kus dolu" cx="40" cy="75" r="2.2"/>`,
  kapi_kilidi: `<rect class="cz dolu" x="10" y="10" width="38" height="80"/><rect class="cz dolu" x="52" y="10" width="38" height="80"/><rect class="cz koyu" x="56" y="28" width="12" height="44" rx="4"/><circle class="cz ak" cx="62" cy="60" r="3.5"/>
    <path class="kus" d="M50 14V86" stroke-dasharray="4 3"/><path class="kus" d="M74 40l10 10M84 40l-10 10"/>`,
  sinyal_lambalari: `<rect class="cz dolu" x="8" y="28" width="84" height="46" rx="4"/><circle class="cz" cx="26" cy="46" r="10" style="fill:#fff6d8"/><circle class="cz" cx="50" cy="46" r="10" style="fill:#2e7d32"/><circle class="cz koyu" cx="74" cy="46" r="10"/>
    <path class="cz ince" d="M18 64H34M42 64H58M66 64H82"/><path class="kus" d="M67 39l14 14M81 39l-14 14"/>`,
  secici_anahtar: `<circle class="cz dolu" cx="50" cy="56" r="28"/><circle class="cz koyu" cx="50" cy="56" r="18"/><path class="kus" d="M50 56L36 42" stroke-width="5"/>
    <text class="olcu k" x="29" y="22">MAN</text><text class="olcu" x="50" y="16">0</text><text class="olcu" x="71" y="22">OTO</text>`,
  acil_stop: `<circle class="cz" cx="50" cy="50" r="36" style="fill:#f2b200"/><circle class="cz" cx="50" cy="50" r="21" style="fill:#b71c1c"/><circle cx="44" cy="44" r="5" fill="#e57373"/><path class="kus" d="M18 34L28 43L22 50L33 60"/>`,
  olcu_aletleri: `<rect class="cz ak" x="14" y="14" width="72" height="72" rx="4"/><path class="cz" d="M24 62A32 32 0 0 1 78 62"/>${[-60, -30, 0, 30, 60].map(a => { const s = Math.sin(rad(a)), c = Math.cos(rad(a)); return `<path class="cz ince" d="M${50 + s * 31} ${72 - c * 31}L${50 + s * 37} ${72 - c * 37}"/>` }).join('')}
    <path class="kus" d="M50 72L25 55" stroke-width="3"/><circle cx="50" cy="72" r="4" fill="#2b2f34"/><text class="olcu" x="50" y="58">V</text>`,
  ana_salter: `<rect class="cz koyu" x="24" y="10" width="52" height="80" rx="4"/><rect class="cz ak" x="32" y="34" width="36" height="32" rx="2"/><rect class="cz dolu" x="44" y="38" width="12" height="22" rx="2"/><path class="cz" d="M34 10V4M50 10V4M66 10V4M34 90v6M50 90v6M66 90v6"/>
    <path class="kus" d="M30 16L40 22M44 18l8 5M58 16l10 6"/><path class="kus" d="M28 72Q36 64 34 78Q42 70 42 84"/>`,
  sigorta: `<path class="cz ince" d="M4 50H96"/>${[14, 39, 64].map((x, i) => `<rect class="cz dolu" x="${x}" y="18" width="22" height="64" rx="2"/><rect class="cz koyu" x="${x + 6}" y="${i === 2 ? 50 : 38}" width="10" height="14"/>`).join('')}<path class="kus" d="M75 48V32M69 38l6-6 6 6"/><path class="kus" d="M62 16h26v68H62Z" stroke-dasharray="3 2.5"/>`,
  kontaktor: `<rect class="cz dolu" x="18" y="14" width="64" height="72" rx="4"/><rect class="cz koyu" x="26" y="34" width="48" height="32" rx="2"/>${[30, 50, 70].map(x => `<circle class="cz ak" cx="${x}" cy="24" r="4.5"/><circle class="cz ak" cx="${x}" cy="76" r="4.5"/>`).join('')}
    <path class="kus dolu" d="M63 84q2-10 7-14q7 6 5 14Z"/><path class="kus" d="M36 58L44 48L48 54L58 42"/>`,
  kontrol_unitesi: `<rect class="cz dolu" x="10" y="20" width="80" height="60" rx="4"/><rect class="cz koyu" x="18" y="28" width="44" height="26" rx="2"/><circle class="cz ak" cx="76" cy="34" r="5"/><circle class="cz ak" cx="76" cy="48" r="5"/><path class="cz ince" d="M18 64H82M18 71H82"/>
    <path class="kus" d="M40 32V43M40 48v1" stroke-width="3.4"/>`,
  klemens: `<path class="cz ince" d="M6 50H94"/>${[14, 27, 40, 53, 66, 79].map(x => `<rect class="cz dolu" x="${x}" y="36" width="10" height="28"/><circle class="cz koyu" cx="${x + 5}" cy="50" r="2.5"/>`).join('')}<path class="cz" d="M19 36V14M32 36V14M58 36V14M71 36V14M84 36V14M19 64V86M32 64V86M45 64V86M71 64V86M84 64V86"/>
    <path class="kus" d="M45 30Q45 18 36 12"/><path class="kus" d="M52 70l12 12M64 70l-12 12"/>`,
  sema: `<path class="cz koyu" d="M16 46H84V90H16Z"/><path class="cz ak" d="M24 10H76V46H24Z"/><path class="cz ince" d="M32 18H50V28H68M32 38H44V28M58 28V40"/><path class="kus" d="M22 8H78V46H22Z" stroke-dasharray="4 3"/><path class="kus" d="M42 60l16 16M58 60l-16 16"/>`,
  kablo_girisi: `<rect class="cz dolu" x="10" y="8" width="24" height="84"/><rect class="cz koyu" x="34" y="20" width="14" height="18" rx="2"/><path class="cz" d="M48 29H60Q78 29 78 50V92" stroke-width="7"/><circle class="kus" cx="40" cy="66" r="10" stroke-dasharray="3 2.5"/><path class="kus" d="M36 62l8 8M44 62l-8 8"/>`,
  alarm: `<rect class="cz koyu" x="26" y="76" width="48" height="10" rx="2"/><path class="cz dolu" d="M32 76V48Q32 28 50 28Q68 28 68 48V76Z"/><path class="cz ince" d="M42 70V46M58 70V46"/><path class="kus" d="M18 34Q10 48 18 62M82 34Q90 48 82 62"/><path class="kus" d="M12 18L88 88"/>`,
  uyari_levhasi: `<path class="cz" d="M50 12L90 82H10Z" style="fill:#f2b200"/><path d="M55 30L42 55H51L46 74L62 48H52Z" fill="#1c1e21"/><path class="kus" d="M18 84L40 30M66 84L78 58M50 90L64 60" stroke-dasharray="3 2.5"/>`,
  topraklama: `<rect class="cz koyu" x="14" y="16" width="72" height="12" rx="2"/>${[26, 42, 58, 74].map(x => `<circle class="cz ak" cx="${x}" cy="22" r="3.5"/>`).join('')}<path class="cz" d="M26 28V52M14 52H38M18 60H34M22 68H30"/><path class="kus" d="M74 28Q76 44 66 50" /><path class="kus" d="M60 66Q56 78 66 88" stroke-dasharray="4 3"/><path class="kus" d="M74 58l10 10M84 58l-10 10"/>`,
  yalitim_paspasi: `<path class="cz koyu" d="M22 40H78L92 76H8Z"/><path class="cz ince" d="M34 40L26 76M50 40V76M66 40L74 76" style="stroke:#8a9097"/><path class="kus" d="M60 40L52 52L62 60L54 76"/><path class="kus" d="M8 76Q14 66 22 70"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (açık gri boyalı sac, galvaniz montaj sacı, siyah / gri şalt malzemesi) ----
const malzemeler = mat => ({
  pano: mat('#cfd3d6', 0.25, 0.5), kaide: mat('#2f3439', 0.3, 0.6), montaj: mat('#d9a066', 0.1, 0.6), kanal: mat('#8d959c', 0, 0.7), cinko: mat('#b9bfc6', 0.9, 0.3),
  siyah: mat('#1c1e21', 0.1, 0.55), koyu: mat('#3a4046', 0.15, 0.5), krem: mat('#e6e4dc', 0, 0.5), bakir: mat('#c27a3a', 1, 0.3), krom: mat('#dfe3e8', 1, 0.15),
  sari: mat('#f2b200', 0.1, 0.45), mavi: mat('#2563a8', 0.1, 0.5), kablo: mat('#23272b', 0, 0.6), kirmiziKablo: mat('#b3261e', 0, 0.6), lastik: mat('#33383d', 0, 0.95),
  dugme: mat('#c62828', 0.1, 0.3, { emissive: '#7f0000', emissiveIntensity: 0.3 }), yesil: mat('#2e7d32', 0, 0.3), yesilYanik: mat('#35a24a', 0, 0.25, { emissive: '#1f8a35', emissiveIntensity: 0.7 }),
  beyaz: mat('#fff6d8', 0, 0.2, { emissive: '#ffe9a8', emissiveIntensity: 0.8 }), kirmiziLamba: mat('#8e1b1b', 0, 0.3), amber: mat('#a8740c', 0, 0.3)
})

const zs = (r, z0, z1, x, y, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, z1 - z0, n).rotateX(Math.PI / 2), m, [x, y, (z0 + z1) / 2])
const ys = (r, y0, y1, x, z, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, y1 - y0, n), m, [x, (y0 + y1) / 2, z])
const kutu = (w, h, d, x, y, z, m, r = 0.004) => mesh(yb(w, h, d, r), m, [x, y, z])
const kablo = (nok, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nok.map(p => V(...p))), 24, r, 7), m)
const yazili = (doku, ek = {}) => new THREE.MeshStandardMaterial({ map: doku, roughness: 0.5, ...ek })

function modelKur(model, ekle, M) {
  const YM = (Y0 + Y1) / 2, H = Y1 - Y0, T = 0.02

  // ---- Gövde: kaide, arka / yan / üst / alt saclar, orta dikme, açık sol kapak ve kapalı sağ kapak ----
  ekle(null, kutu(W - 0.03, Y0, D - 0.04, 0, Y0 / 2, 0, M.kaide))
  const kapakH = H - 0.02, sagKapak = kutu(0.485, kapakH, 0.018, 0.25, YM, ZO + 0.011, M.pano)
  const solKapak = new THREE.Group(); solKapak.position.set(-W / 2, YM, ZO); solKapak.rotation.y = KA
  solKapak.add(kutu(0.485, kapakH, 0.018, 0.25, 0, 0.011, M.pano), ...[-0.225, 0.225].map(x => kutu(0.02, kapakH - 0.06, 0.018, 0.25 + x, 0, -0.005, M.pano)),
    ...[-1, 1].map(i => kutu(0.45, 0.02, 0.018, 0.25, i * (kapakH / 2 - 0.03), -0.005, M.pano)))
  for (const y of [-0.6, 0, 0.6]) solKapak.add(ys(0.009, y - 0.04, y + 0.04, 0, 0.01, M.cinko, 10))
  ekle('govde', kutu(W, H, T, 0, YM, -ZO + T / 2, M.pano), kutu(T, H, D, -W / 2 + T / 2, YM, 0, M.pano), kutu(T, H, D, W / 2 - T / 2, YM, 0, M.pano),
    kutu(W, T, D, 0, Y1 - T / 2, 0, M.pano), kutu(W, T, D, 0, Y0 + T / 2, 0, M.pano), kutu(0.03, H, D - 0.02, 0, YM, -0.005, M.pano), sagKapak, solKapak)
  ekle(null, kutu(0.43, H - 0.08, 0.006, -0.247, YM, IZ - 0.003, M.montaj, 0.002))

  // ---- Sağ kapak yüzü: başlık, lamba / anahtar / düğme yazıları, havalandırma panjuru (tuval) ----
  const yuz = tuvalDoku(480, 1576, (c, w, h) => {
    c.fillStyle = '#d5d9dc'; c.fillRect(0, 0, w, h)
    c.fillStyle = '#b71c1c'; c.fillRect(24, 36, w - 48, 116); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'
    c.font = '800 38px Segoe UI, Arial'; c.fillText('YANGIN POMPASI', w / 2, 74); c.font = '700 32px Segoe UI, Arial'; c.fillText('KONTROL PANOSU', w / 2, 118)
    c.fillStyle = '#22272b'; c.font = '700 17px Segoe UI, Arial'
    for (const [x, a, b] of [[75, 'ENERJİ', 'VAR'], [185, 'POMPA', 'ÇALIŞIYOR'], [295, 'DÜŞÜK', 'BASINÇ'], [405, 'POMPA', 'ARIZA']]) { c.fillText(a, x, 466); c.fillText(b, x, 486) }
    c.font = '800 21px Segoe UI, Arial'; c.fillText('MANUEL', 120, 580); c.fillText('0', 240, 556); c.fillText('OTOMATİK', 365, 580)
    c.fillText('BAŞLAT', 165, 846); c.fillText('DURDUR', 315, 846)
    c.fillStyle = '#b71c1c'; c.font = '800 25px Segoe UI, Arial'; c.fillText('ACİL STOP', w / 2, 1048)
    c.fillStyle = '#7d858c'; for (let i = 0; i < 6; i++) c.fillRect(120, 1380 + i * 22, 240, 9)
  })
  ekle(null, mesh(new THREE.PlaneGeometry(0.48, 1.576), yazili(yuz, { metalness: 0.1 }), [0.25, YM + 0.002, KZ]))

  // Voltmetre ve ampermetre (kare çerçeveli, ibreli)
  const olcer = (birim, son, deger) => tuvalDoku(200, 200, (c, w) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, w); c.strokeStyle = '#1f2328'; c.fillStyle = '#1f2328'; c.textAlign = 'center'; c.textBaseline = 'middle'
    const u = (a, r) => [100 + Math.sin(rad(a)) * r, 150 - Math.cos(rad(a)) * r]
    for (let i = 0; i <= 10; i++) { const a = -60 + i * 12; c.lineWidth = i % 5 ? 3 : 6; c.beginPath(); c.moveTo(...u(a, 86)); c.lineTo(...u(a, 104)); c.stroke() }
    c.font = '700 20px Segoe UI, Arial'; for (const i of [0, 5, 10]) c.fillText(son * i / 10, ...u(-54 + i * 10.8, 68))
    c.font = '800 34px Segoe UI, Arial'; c.fillText(birim, 158, 172)
    c.lineWidth = 5; c.beginPath(); c.moveTo(100, 150); c.lineTo(...u(-60 + deger / son * 120, 96)); c.stroke(); c.beginPath(); c.arc(100, 150, 10, 0, 7); c.fill()
  })
  for (const [px, doku] of [[135, olcer('V', 500, 400)], [345, olcer('A', 100, 0)]]) {
    const [x, y] = kp(px, 260)
    ekle('olcu_aletleri', kutu(0.13, 0.13, 0.014, x, y, KZ + 0.005, M.siyah), mesh(new THREE.PlaneGeometry(0.112, 0.112), yazili(doku), [x, y, KZ + 0.0125]))
  }
  // Sinyal lambaları
  for (const [px, m] of [[75, M.beyaz], [185, M.yesil], [295, M.amber], [405, M.kirmiziLamba]]) {
    const [x, y] = kp(px, 420)
    ekle('sinyal_lambalari', zs(0.024, KZ, KZ + 0.008, x, y, M.krom, 24), zs(0.018, KZ + 0.008, KZ + 0.018, x, y, m, 20),
      mesh(new THREE.SphereGeometry(0.018, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.45), m, [x, y, KZ + 0.018]))
  }
  // Seçici anahtar (OTOMATİK konumunda), başlat / durdur düğmeleri, acil stop
  {
    const [x, y] = kp(240, 620)
    ekle('secici_anahtar', zs(0.036, KZ, KZ + 0.009, x, y, M.krom, 28), zs(0.029, KZ + 0.009, KZ + 0.018, x, y, M.siyah, 24), mesh(yb(0.018, 0.066, 0.02, 0.006), M.siyah, [x, y, KZ + 0.026], [0, 0, -Math.PI / 4]),
      mesh(yb(0.005, 0.022, 0.003, 0.001), M.beyaz, [x + 0.015, y + 0.015, KZ + 0.037], [0, 0, -Math.PI / 4]))
    for (const [px, m] of [[165, M.yesilYanik], [315, M.dugme]]) { const [a, b] = kp(px, 790); ekle(null, zs(0.026, KZ, KZ + 0.009, a, b, M.krom, 24), zs(0.019, KZ + 0.009, KZ + 0.02, a, b, m, 20)) }
    const [a, b] = kp(240, 960)
    ekle('acil_stop', zs(0.06, KZ, KZ + 0.005, a, b, M.sari, 32), zs(0.022, KZ + 0.005, KZ + 0.028, a, b, M.dugme),
      mesh(new THREE.SphereGeometry(0.04, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.6), M.dugme, [a, b, KZ + 0.026]))
  }
  // Kapı kilidi: iki kapakta da döner kollu kilit
  {
    const [x, y] = kp(38, 900), kol = (a, b, z) => [kutu(0.03, 0.15, 0.012, a, b, z + 0.005, M.siyah), kutu(0.02, 0.11, 0.014, a, b + 0.008, z + 0.024, M.koyu, 0.006), zs(0.009, z + 0.01, z + 0.02, a, b - 0.056, M.krom, 14)]
    const sol = new THREE.Group(); sol.position.copy(solKapak.position); sol.rotation.copy(solKapak.rotation); sol.add(...kol(0.45, y - YM, 0.02))
    ekle('kapi_kilidi', ...kol(x, y, KZ), sol)
  }
  // Elektrik tehlikesi uyarı levhası
  const uyari = tuvalDoku(300, 200, (c, w, h) => {
    c.fillStyle = '#f2b200'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1c1e21'; c.lineWidth = 7; c.strokeRect(7, 7, w - 14, h - 14)
    c.lineJoin = 'round'; c.beginPath(); c.moveTo(74, 48); c.lineTo(122, 142); c.lineTo(26, 142); c.closePath(); c.stroke()
    c.fillStyle = '#1c1e21'; c.beginPath(); for (const [x, y] of [[80, 72], [62, 108], [73, 108], [66, 134], [90, 98], [77, 98]]) c.lineTo(x, y); c.fill()
    c.textAlign = 'center'; c.font = '800 34px Segoe UI, Arial'; c.fillText('DİKKAT', 208, 72); c.font = '700 24px Segoe UI, Arial'; c.fillText('ELEKTRİK', 208, 112); c.fillText('TEHLİKESİ', 208, 144)
  })
  { const [x, y] = kp(240, 1190); ekle('uyari_levhasi', kutu(0.246, 0.166, 0.003, x, y, KZ + 0.001, M.sari, 0.001), mesh(new THREE.PlaneGeometry(0.24, 0.16), yazili(uyari), [x, y, KZ + 0.003])) }

  // ---- İç şalt: ana şalter, sigortalar, kontaktörler, kontrol ünitesi, klemensler, kablo kanalları ----
  const kn = [1.375, 1.16, 0.93, 0.62] // yatay kablo kanallarının kotu
  for (const y of kn) ekle(null, kutu(0.36, 0.045, 0.055, -0.245, y, IZ + 0.028, M.kanal))
  for (const x of [-0.443, -0.047]) ekle(null, kutu(0.04, 1.02, 0.055, x, 1.0, IZ + 0.028, M.kanal))
  ekle('ana_salter', kutu(0.17, 0.2, 0.1, -0.3, 1.51, IZ + 0.05, M.koyu, 0.008), kutu(0.1, 0.09, 0.012, -0.3, 1.51, IZ + 0.103, M.siyah), kutu(0.03, 0.05, 0.035, -0.3, 1.525, IZ + 0.122, M.dugme, 0.006),
    ...[-0.35, -0.3, -0.25].flatMap(x => [kutu(0.022, 0.035, 0.012, x, 1.625, IZ + 0.05, M.bakir, 0.002), kutu(0.022, 0.03, 0.012, x, 1.402, IZ + 0.05, M.bakir, 0.002)]))
  ekle(null, kutu(0.36, 0.035, 0.008, -0.245, 1.27, IZ + 0.004, M.cinko, 0.002), kutu(0.36, 0.035, 0.008, -0.245, 0.52, IZ + 0.004, M.cinko, 0.002))
  for (let i = 0; i < 6; i++) { const x = -0.39 + i * 0.058; ekle('sigorta', kutu(0.052, 0.1, 0.06, x, 1.27, IZ + 0.036, M.krem), kutu(0.052, 0.046, 0.014, x, 1.27, IZ + 0.07, M.krem), kutu(0.02, 0.026, 0.02, x, 1.278, IZ + 0.08, i < 3 ? M.siyah : M.mavi, 0.003)) }
  for (const x of [-0.37, -0.245, -0.12]) {
    ekle('kontaktor', kutu(0.1, 0.13, 0.075, x, 1.05, IZ + 0.038, M.koyu, 0.006), kutu(0.08, 0.07, 0.025, x, 1.05, IZ + 0.086, M.siyah), kutu(0.028, 0.024, 0.008, x, 1.05, IZ + 0.1, M.mavi, 0.002),
      ...[-0.03, 0, 0.03].flatMap(d => [zs(0.007, IZ + 0.07, IZ + 0.079, x + d, 1.1, M.cinko, 8), zs(0.007, IZ + 0.07, IZ + 0.079, x + d, 1.0, M.cinko, 8)]))
  }
  const ekran = tuvalDoku(256, 176, (c, w, h) => {
    c.fillStyle = '#e6e4dc'; c.fillRect(0, 0, w, h); c.fillStyle = '#10281b'; c.fillRect(16, 16, 160, 88)
    c.fillStyle = '#5be08a'; c.font = '700 26px Consolas, monospace'; c.fillText('8,0 bar', 32, 52); c.fillText('OTOMATİK', 32, 86)
    c.fillStyle = '#4a5157'; for (let i = 0; i < 4; i++) c.fillRect(192, 16 + i * 24, 46, 16); for (let i = 0; i < 9; i++) c.fillRect(18 + i * 25, 134, 16, 22)
  })
  ekle('kontrol_unitesi', kutu(0.2, 0.14, 0.06, -0.31, 0.78, IZ + 0.03, M.krem, 0.006), mesh(new THREE.PlaneGeometry(0.188, 0.129), yazili(ekran), [-0.31, 0.78, IZ + 0.0608]))
  ekle(null, ...[-0.17, -0.12].flatMap(x => [kutu(0.042, 0.1, 0.06, x, 0.78, IZ + 0.03, M.krem), kutu(0.026, 0.03, 0.01, x, 0.79, IZ + 0.063, M.kirmiziLamba, 0.002)])) // yardımcı röleler
  for (let i = 0; i < 14; i++) ekle('klemens', kutu(0.02, 0.065, 0.045, -0.392 + i * 0.0225, 0.52, IZ + 0.03, i > 11 ? M.sari : i > 9 ? M.mavi : M.kanal, 0.002))
  // Kablolar: şalterden sigortaya, sigortadan kontaktöre, kontaktörden kanala, klemensten panonun altına
  for (const [i, x] of [-0.35, -0.3, -0.25].entries()) ekle(null, kablo([[x, 1.395, IZ + 0.055], [x - 0.005, 1.35, IZ + 0.09], [-0.39 + i * 0.058, 1.33, IZ + 0.075], [-0.39 + i * 0.058, 1.31, IZ + 0.05]], 0.0055, [M.kablo, M.kirmiziKablo, M.kablo][i]))
  for (const x of [-0.37, -0.245, -0.12]) for (const d of [-0.03, 0, 0.03]) {
    ekle(null, kablo([[x + d, 1.225, IZ + 0.045], [x + d, 1.17, IZ + 0.075], [x + d, 1.105, IZ + 0.078]], 0.0045, d ? M.kablo : M.kirmiziKablo), kablo([[x + d, 0.995, IZ + 0.078], [x + d, 0.96, IZ + 0.078], [x + d, 0.93, IZ + 0.05]], 0.0045, d ? M.kablo : M.kirmiziKablo))
  }
  for (let i = 0; i < 10; i++) { const x = -0.392 + i * 0.0225; ekle(null, kablo([[x, 0.6, IZ + 0.05], [x, 0.57, IZ + 0.066], [x, 0.545, IZ + 0.05]], 0.0035, M.kablo), kablo([[x, 0.49, IZ + 0.05], [x + 0.004, 0.42, IZ + 0.07], [-0.12 + i * 0.006, 0.25, IZ + 0.09], [-0.09 + i * 0.006, Y0 + T, IZ + 0.09]], 0.0035, M.kablo)) }

  // ---- Topraklama: bakır bara, sarı-yeşil iletkenler, kapak topraklama örgüsü ----
  const sy = tuvalDoku(64, 8, c => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#2e9d3a' : '#f2d000'; c.fillRect(i * 16, 0, 16, 8) } })
  sy.wrapS = THREE.RepeatWrapping; sy.repeat.set(8, 1)
  const syM = yazili(sy)
  ekle('topraklama', kutu(0.26, 0.03, 0.01, -0.33, 0.3, IZ + 0.022, M.bakir, 0.002), ...[-0.43, -0.23].map(x => zs(0.009, IZ, IZ + 0.018, x, 0.3, M.siyah, 10)), ...[-0.4, -0.36, -0.32, -0.28, -0.25].map(x => zs(0.007, IZ + 0.026, IZ + 0.034, x, 0.3, M.cinko, 6)),
    kablo([[-0.36, 0.3, IZ + 0.036], [-0.36, 0.38, IZ + 0.06], [-0.1225, 0.44, IZ + 0.06], [-0.1225, 0.49, IZ + 0.045]], 0.005, syM),
    kablo([[-0.4, 0.3, IZ + 0.036], [-0.42, 0.27, 0.0], [-0.44, 0.24, 0.17], kapida(0.03, 0.22, -0.05), kapida(0.08, 0.26, -0.006)], 0.006, syM), kablo([[-0.32, 0.3, IZ + 0.036], [-0.31, 0.22, IZ + 0.05], [-0.3, Y0 + T, IZ + 0.04]], 0.006, syM))

  // ---- Elektrik şeması: açık kapağın içindeki cepte ----
  const semaDoku = tuvalDoku(260, 200, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 22px Segoe UI, Arial'; c.fillText('ELEKTRİK ŞEMASI', w / 2, 34)
    c.strokeStyle = '#22272b'; c.lineWidth = 3; for (const x of [60, 130, 200]) { c.beginPath(); c.moveTo(x, 50); c.lineTo(x, 90); c.lineTo(x + 14, 112); c.moveTo(x, 114); c.lineTo(x, 190); c.stroke(); c.strokeRect(x - 11, 134, 22, 28) }
  })
  const sema = new THREE.Group(); sema.position.copy(solKapak.position); sema.rotation.copy(solKapak.rotation)
  sema.add(mesh(new THREE.PlaneGeometry(0.26, 0.2).rotateY(Math.PI), yazili(semaDoku), [0.25, 0.86 - YM, -0.012]), kutu(0.3, 0.2, 0.02, 0.25, 0.72 - YM, -0.013, M.koyu))
  ekle('sema', sema)

  // ---- Kablo girişi: sağ yan altta rakorlar, zemindeki kovana inen kablolar ----
  for (const [i, z] of [-0.09, 0, 0.09].entries()) ekle('kablo_girisi', mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.03, 6).rotateZ(Math.PI / 2), M.siyah, [0.513, 0.36, z]), mesh(new THREE.CylinderGeometry(0.017, 0.019, 0.02, 16).rotateZ(-Math.PI / 2), M.koyu, [0.537, 0.36, z]),
    kablo([[0.54, 0.36, z], [0.6, 0.35, z * 0.9], [0.635, 0.25, z * 0.7], [0.64, 0.03, z * 0.55]], i === 1 ? 0.013 : 0.01, M.kablo))
  ekle(null, kutu(0.09, 0.05, 0.17, 0.64, 0.025, 0, M.cinko, 0.006))

  // ---- Sesli / ışıklı alarm: pano üstünde ----
  ekle('alarm', ys(0.05, Y1, Y1 + 0.03, 0.36, 0, M.siyah, 24), ys(0.042, Y1 + 0.03, Y1 + 0.11, 0.36, 0, M.dugme, 24),
    mesh(new THREE.SphereGeometry(0.042, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.dugme, [0.36, Y1 + 0.11, 0]), kutu(0.09, 0.08, 0.06, 0.22, Y1 + 0.04, 0, M.siyah, 0.008),
    mesh(new THREE.CylinderGeometry(0.045, 0.02, 0.06, 24, 1).rotateX(Math.PI / 2), M.kirmiziLamba, [0.22, Y1 + 0.045, 0.055]))

  // ---- Pano önünde yalıtkan paspas ----
  const paspas = [kutu(1, 0.008, 0.72, 0, 0.005, 0.62, M.lastik, 0.003)]
  for (let i = 0; i < 16; i++) paspas.push(kutu(0.96, 0.004, 0.012, 0, 0.0095, 0.29 + i * 0.044, M.koyu, 0.0015))
  ekle('yalitim_paspasi', ...paspas)

  // ---- Periyodik kontrol etiketi: sağ yan yüz ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.06, 28).rotateY(Math.PI / 2), yazili(pkDoku()), [W / 2 + 0.002, 1.25, 0]))
}

export default {
  ADLAR: MODEL_PARCALARI['pompa-kontrol-panosu'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2, platform: { r: [1.15, 1.18], olcek: 1, z: true },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
