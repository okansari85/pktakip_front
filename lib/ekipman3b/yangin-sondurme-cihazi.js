// Yangın söndürme cihazı (duvara asılı, KKT 6 kg) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\yangin-sondurme-cihazi-bulgu-3b.html.
// Model: cihaz ekseni y (x = z = 0), önü +z; duvarın ön yüzü z = DZ; ölçüler metre. Taslaktaki kadraj (uzun ince model) ve arka kuralı korunur (aşağıda).
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, tuvalDoku, yb } from './yardimci'

// Cihaz ölçüleri (m): gövde yarıçapı, gövde dibi, omuz başlangıcı, boyun (valf) başı; duvarın ön yüzü
const R = 0.08, YA = 0.22, YO = 0.58, YB = 0.655, DZ = -0.125
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  manometre: [-0.012, 0.715, 0.038], pim: [0.04, 0.705, 0.031], hortum: [-0.094, 0.55, 0.019], aski: [0.012, 0.66, -0.1], levha: [0, 0.94, DZ + 0.007],
  pk_etiketi: [0.1, 0.625, 0.014], govde: [0.034, 0.26, 0.073], etiket: [0, 0.44, 0.0815], valf: [0, 0.67, 0.0235], tetik: [0.089, 0.749, 0.013],
  muhur: [0.058, 0.709, 0.0295], nozul: [-0.094, 0.29, 0.022]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const yayYol = (r, d1, d2) => { const p = d => [50 + Math.sin(rad(d)) * r, 46 - Math.cos(rad(d)) * r]; const [x1, y1] = p(d1), [x2, y2] = p(d2); return `M${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}` }
const hortumCiz = d => `<path d="${d}" fill="none" stroke="#2b2f34" stroke-width="10" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#7b8189" stroke-width="5.4" stroke-linecap="round"/>`
const CIZIM = {
  govde: `<rect class="cz koyu" x="44" y="6" width="12" height="8"/><path class="cz dolu" d="M34 22Q34 14 44 14H56Q66 14 66 22V86Q66 90 62 90H38Q34 90 34 86Z"/><rect class="cz ince" x="38" y="36" width="24" height="30" fill="#fff"/>
    <path class="kus" d="M36 76Q50 70 64 78" stroke-dasharray="3 2.5"/><circle class="kus dolu" cx="42" cy="82" r="2.4"/><circle class="kus dolu" cx="53" cy="84" r="1.8"/><circle class="kus dolu" cx="60" cy="81" r="2.1"/>`,
  valf: `<path class="cz" d="M30 92Q30 82 40 80H60Q70 82 70 92"/><rect class="cz koyu" x="40" y="64" width="20" height="16"/><rect class="cz dolu" x="30" y="38" width="40" height="26" rx="3"/>
    <rect class="cz dolu" x="14" y="46" width="16" height="9"/><rect class="cz koyu" x="42" y="30" width="16" height="8"/><path class="cz ince" d="M70 44H90M70 56H88"/>
    ${damla(18, 66)}${damla(24, 76)}<path class="kus" d="M46 42 L52 50 L48 54 L55 61"/>`,
  tetik: `<rect class="cz koyu" x="10" y="38" width="22" height="38" rx="3"/><path class="cz dolu" d="M28 46L88 30L90 38L30 54Z"/><path class="cz dolu" d="M28 62H84V70H28Z"/><rect class="cz koyu" x="70" y="60" width="18" height="12" rx="3"/>
    <circle class="cz" cx="30" cy="50" r="3" fill="#fff"/><path class="kus" d="M56 30 L60 40 L56 44 L61 52"/>`,
  pim: `<path class="cz dolu" d="M30 30H62V58H30Z"/><path class="cz dolu" d="M30 70H62V78H30Z"/><path class="cz" d="M20 64H70" stroke-width="3.2"/><circle class="cz" cx="14" cy="64" r="8"/>
    <circle class="kus" cx="78" cy="66" r="8" stroke-dasharray="3 2.5"/><path class="kus" d="M74 62l8 8M82 62l-8 8"/>`,
  muhur: `<circle class="cz ince" cx="30" cy="40" r="13"/><path class="cz" d="M20 40H58" stroke-width="3"/><path class="cz" d="M38 46Q44 60 56 62"/><path class="cz" d="M70 60Q76 50 66 42"/>
    <rect class="cz dolu" x="56" y="66" width="22" height="16" rx="2"/><path class="kus" d="M58 56l6 8M66 52l6 8"/>`,
  manometre: `<circle class="cz" cx="50" cy="46" r="34" fill="#fff"/><path d="${yayYol(25, -135, -45)}" fill="none" stroke="#d32f2f" stroke-width="6" opacity=".35"/>
    <path d="${yayYol(25, -40, 40)}" fill="none" stroke="#1e8e5a" stroke-width="6"/><path d="${yayYol(25, 45, 135)}" fill="none" stroke="#d32f2f" stroke-width="6" opacity=".35"/>
    <rect class="cz koyu" x="45" y="80" width="10" height="12"/><path class="kus" d="M50 46L${50 + Math.sin(rad(-110)) * 27} ${46 - Math.cos(rad(-110)) * 27}" stroke-width="3"/><circle cx="50" cy="46" r="3.4" fill="#d32f2f"/>`,
  hortum: `${hortumCiz('M22 8Q22 28 40 34Q60 40 62 60L62 92')}<path class="kus" d="M45 28 L50 36 L46 40 L53 46"/>`,
  nozul: `${hortumCiz('M50 4V30')}<rect class="cz koyu" x="41" y="28" width="18" height="12" rx="2"/><path class="cz dolu" d="M44 40H56L62 86H38Z"/>
    <path class="kus" d="M42 78 L48 72 L52 78 L58 72"/><circle class="kus dolu" cx="50" cy="92" r="2.4"/>`,
  etiket: `<rect class="cz" x="24" y="10" width="52" height="80" rx="3" fill="#fff"/><path class="cz koyu" d="M24 10H76V24H24Z"/><text class="olcu" x="50" y="40">KKT 6 kg</text>
    <rect class="cz ince" x="31" y="47" width="10" height="10"/><rect class="cz ince" x="45" y="47" width="10" height="10"/><rect class="cz ince" x="59" y="47" width="10" height="10"/>
    <path class="cz ince" d="M30 66H70M30 73H64M30 80H68"/><path class="kus" d="M28 86 L46 60 M44 88 L66 56 M62 86 L74 68" stroke-dasharray="3 2.5"/>`,
  aski: `<path class="cz koyu" d="M12 4H20V96H12Z"/><rect class="cz koyu" x="20" y="22" width="7" height="34"/><path class="cz ince" d="M20 92H94"/>
    <path class="kus" d="M27 30H54Q64 30 64 40V46" stroke-dasharray="3 2.5"/><path class="kus" d="M38 40l10 10M48 40l-10 10"/>
    <rect class="cz dolu" x="50" y="76" width="40" height="15" rx="6"/><rect class="cz koyu" x="40" y="80" width="10" height="7"/>`,
  levha: `<path class="cz koyu" d="M8 4H92V10H8Z"/><rect class="kus" x="24" y="16" width="52" height="40" rx="3" stroke-dasharray="4 3"/><path class="kus" d="M42 28l16 16M58 28l-16 16"/>
    <rect class="cz koyu" x="46" y="62" width="8" height="6"/><rect class="cz dolu" x="42" y="68" width="16" height="26" rx="5"/>`,
  pk_etiketi: `<path class="cz ince" d="M50 4V22"/><path class="cz" d="M30 18H70V90H30Z" fill="#fff"/><circle class="cz ince" cx="50" cy="25" r="3"/><rect x="30" y="32" width="40" height="11" fill="#1e8e5a"/>
    <text x="50" y="60" text-anchor="middle" font-size="12" font-weight="800" fill="#1e8e5a" font-family="Segoe UI, Arial">P.K.</text><text x="50" y="74" text-anchor="middle" font-size="10" font-weight="700" fill="#1e8e5a" font-family="Segoe UI, Arial">2027</text>
    <path class="kus" d="M24 86 L76 26"/>`
}

// ---- Malzemeler (kırmızı boyalı gövde, pirinç valf, krom kollar, siyah hortum) ----
const malzemeler = mat => ({
  boya: mat('#c62828', 0.3, 0.35), pirinc: mat('#c99a35', 1, 0.28), krom: mat('#dfe3e8', 1, 0.15), siyah: mat('#1c1e21', 0.05, 0.7),
  kaucuk: mat('#26292d', 0, 0.85), cinko: mat('#b9bfc6', 0.9, 0.3), cam: mat('#ffffff', 0, 0.05, { transparent: true, opacity: 0.18 }),
  muhur: mat('#f2c200', 0, 0.5), duvar: mat('#e9e6df', 0, 0.92), levhaArka: mat('#f4f4f4', 0, 0.6), beyaz: mat('#fafafa', 0, 0.6)
})

// Tuval dokusu taslaktaki gibi eğik bakışta da keskin (küçük yazılar); doku malzemesi
const doku = (w, h, ciz) => Object.assign(tuvalDoku(w, h, ciz), { anisotropy: 4 })
const dokuMat = (map, ek = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.55, ...ek })

function modelKur(model, sahneEkle, M) {
  // Gövde kırmızı: seçilince rengi pek değişmez, hafif ışıma da verilsin (hidrantla aynı). sahne.js ışımayı yalnız ışığı olan malzemede
  // değiştirdiği için anahtarlı parçalara görünmeyecek kadar küçük bir ışık verilir; seçilince vurgu.isik olur.
  const ekle = (ad, ...nesneler) => {
    if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && !m.material.emissive.getHex()) m.material.emissive.set('#010000') })
    sahneEkle(ad, ...nesneler)
  }
  // ---- Gövde: Lathe (yuvarlatılmış taban kenarı, bombeli omuz, boyun) ----
  const prof = [new THREE.Vector2(0, YA), new THREE.Vector2(R - 0.012, YA), new THREE.Vector2(R - 0.003, YA + 0.004), new THREE.Vector2(R, YA + 0.014)]
  for (let i = 0; i <= 14; i++) { const t = i / 14 * Math.PI / 2; prof.push(new THREE.Vector2(0.024 + (R - 0.024) * Math.cos(t), YO + (YB - YO) * Math.sin(t))) }
  prof.push(new THREE.Vector2(0, YB))
  ekle('govde', new THREE.Mesh(new THREE.LatheGeometry(prof, 48), M.boya))
  ekle(null, mesh(new THREE.TorusGeometry(R - 0.004, 0.006, 6, 48).rotateX(Math.PI / 2), M.kaucuk, [0, YA + 0.006, 0])) // taban koruma halkası

  // ---- Etiket / talimat bandı: gövdeyi önden saran tuval ----
  const etiketDoku = doku(300, 420, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h)
    c.fillStyle = '#c62828'; c.fillRect(0, 0, w, 64)
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '800 25px Segoe UI, Arial'; c.fillText('YANGIN SÖNDÜRME', w / 2, 29); c.fillText('CİHAZI', w / 2, 56)
    c.fillStyle = '#22272b'; c.font = '800 58px Segoe UI, Arial'; c.fillText('KKT 6 kg', w / 2, 128)
    c.font = '600 17px Segoe UI, Arial'; c.fillText('Kuru kimyevi tozlu', w / 2, 154)
    const sinif = [['A', '#1e8e5a'], ['B', '#c62828'], ['C', '#1565c0']]
    sinif.forEach(([s, r], i) => { const x = w / 2 - 78 + i * 78; c.fillStyle = r; c.fillRect(x - 30, 172, 60, 60); c.fillStyle = '#fff'; c.font = '800 44px Segoe UI, Arial'; c.fillText(s, x, 218) })
    c.fillStyle = '#22272b'; c.font = '700 18px Segoe UI, Arial'; c.textAlign = 'left'
    ;['1  Pimi çekin', '2  Hortumu ateşe yöneltin', '3  Tetiğe basın'].forEach((t, i) => c.fillText(t, 28, 272 + i * 28))
    c.fillStyle = '#c9ccd1'; for (let i = 0; i < 4; i++) c.fillRect(28, 354 + i * 14, w - 56 - (i % 2) * 60, 6)
  })
  ekle('etiket', mesh(new THREE.CylinderGeometry(R + 0.0015, R + 0.0015, 0.2, 32, 1, true, -0.95, 1.9), dokuMat(etiketDoku, { roughness: 0.45 }), [0, 0.4, 0]))

  // ---- Valf gövdesi (pirinç): boyun, gövde, üst kapak, hortum çıkışı ----
  ekle('valf', mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.035, 20), M.pirinc, [0, YB + 0.015, 0]),
    mesh(yb(0.06, 0.045, 0.042, 0.008), M.pirinc, [0, 0.71, 0]),
    mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.012, 16), M.pirinc, [0, 0.738, 0]),
    mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.016, 10), M.pirinc, [-0.036, 0.705, 0], [0, 0, Math.PI / 2]),
    mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 8), M.krom, [0.02, 0.728, 0], [Math.PI / 2, 0, 0])) // kol mafsal pimi

  // ---- Tetik (üst kol, hafif yukarı açılı) ve taşıma kolu (alt kol, siyah tutamaklı) ----
  const tetik = new THREE.Group(); tetik.position.set(0.02, 0.74, 0); tetik.rotation.z = 0.13
  tetik.add(mesh(yb(0.12, 0.008, 0.026, 0.003), M.krom, [0.05, 0, 0]))
  ekle('tetik', tetik)
  ekle(null, mesh(yb(0.115, 0.008, 0.026, 0.003), M.krom, [0.068, 0.7, 0]), mesh(yb(0.045, 0.016, 0.03, 0.006), M.siyah, [0.105, 0.698, 0]))

  // ---- Emniyet pimi + halka, plastik mühür ----
  ekle('pim', mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.05, 8), M.krom, [0.04, 0.721, 0.004], [Math.PI / 2, 0, 0]),
    mesh(new THREE.TorusGeometry(0.011, 0.0018, 6, 24), M.krom, [0.04, 0.71, 0.03]))
  ekle('muhur', mesh(new THREE.TorusGeometry(0.005, 0.0014, 6, 16), M.muhur, [0.052, 0.72, 0.027], [0, 0.6, 0]),
    mesh(yb(0.012, 0.009, 0.003, 0.001), M.muhur, [0.058, 0.709, 0.028]))

  // ---- Manometre: valf önünde küçük kadran (yeşil bölge + ibre, tuval) ----
  const kadran = doku(160, 160, (c, w) => {
    const m = w / 2, a = d => rad(d - 90)
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m, m, 78, 0, Math.PI * 2); c.fill()
    const yay = (d1, d2, renk) => { c.strokeStyle = renk; c.lineWidth = 16; c.beginPath(); c.arc(m, m, 56, a(d1), a(d2)); c.stroke() }
    yay(-135, -45, '#d32f2f'); yay(-40, 40, '#1e8e5a'); yay(45, 135, '#d32f2f')
    c.strokeStyle = '#1f2328'; c.lineWidth = 3
    for (let d = -135; d <= 135; d += 27) { c.beginPath(); c.moveTo(m + Math.cos(a(d)) * 66, m + Math.sin(a(d)) * 66); c.lineTo(m + Math.cos(a(d)) * 74, m + Math.sin(a(d)) * 74); c.stroke() }
    c.fillStyle = '#1f2328'; c.font = '700 16px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('bar', m, m + 40)
    const n = a(8); c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(m - Math.cos(n) * 10, m - Math.sin(n) * 10); c.lineTo(m + Math.cos(n) * 62, m + Math.sin(n) * 62); c.stroke()
    c.beginPath(); c.arc(m, m, 8, 0, Math.PI * 2); c.fill()
  })
  const MG = [-0.012, 0.715, 0.03]
  ekle('manometre', mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 24).rotateX(Math.PI / 2), M.siyah, MG),
    mesh(new THREE.TorusGeometry(0.0175, 0.0025, 6, 28), M.krom, [MG[0], MG[1], MG[2] + 0.006]),
    mesh(new THREE.CircleGeometry(0.0165, 28), dokuMat(kadran, { roughness: 0.4 }), [MG[0], MG[1], MG[2] + 0.0062]))
  ekle(null, mesh(new THREE.CircleGeometry(0.0165, 28), M.cam, [MG[0], MG[1], MG[2] + 0.0075]))

  // ---- Hortum (valf yanından gövde boyunca iner, klipsle tutturulmuş) + nozul ----
  const hortumYol = new THREE.CatmullRomCurve3([V(-0.042, 0.705, 0), V(-0.07, 0.692, 0.004), V(-0.091, 0.645, 0.008), V(-0.094, 0.53, 0.01), V(-0.094, 0.365, 0.01)])
  ekle('hortum', new THREE.Mesh(new THREE.TubeGeometry(hortumYol, 40, 0.008, 10), M.kaucuk))
  ekle(null, mesh(yb(0.022, 0.012, 0.028, 0.004), M.siyah, [-0.088, 0.5, 0.01]), mesh(yb(0.022, 0.016, 0.03, 0.004), M.siyah, [-0.088, 0.31, 0.01])) // hortum klipsi, nozul tutucu
  ekle('nozul', mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.016, 14), M.krom, [-0.094, 0.358, 0.01]),
    mesh(new THREE.CylinderGeometry(0.009, 0.013, 0.07, 14), M.siyah, [-0.094, 0.315, 0.01]))

  // ---- Periyodik kontrol (dolum / bakım) kartı: taşıma kolundan ipe asılı ----
  const pkDoku = doku(180, 272, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h)
    c.fillStyle = '#1e8e5a'; c.fillRect(0, 40, w, 46)
    c.fillStyle = '#9aa0a7'; c.beginPath(); c.arc(w / 2, 20, 9, 0, Math.PI * 2); c.fill()
    c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = '800 21px Segoe UI, Arial'; c.fillText('DOLUM / BAKIM', w / 2, 71)
    c.fillStyle = '#1e8e5a'; c.font = '800 46px Segoe UI, Arial'; c.fillText('P.K.', w / 2, 140); c.font = '800 40px Segoe UI, Arial'; c.fillText('2027', w / 2, 186)
    c.fillStyle = '#c9ccd1'; for (let i = 0; i < 3; i++) c.fillRect(22, 212 + i * 16, w - 44, 6)
  })
  ekle(null, cubuk([0.1, 0.696, 0.004], [0.1, 0.656, 0.011], 0.0009, M.siyah))
  ekle('pk_etiketi', mesh(yb(0.046, 0.069, 0.002, 0.0008), M.beyaz, [0.1, 0.625, 0.01]), mesh(new THREE.PlaneGeometry(0.045, 0.068), dokuMat(pkDoku), [0.1, 0.625, 0.0112]))

  // ---- Duvar parçası + askı aparatı (duvar plakası, boyun çatalı, alt tampon) ----
  ekle(null, mesh(yb(0.42, 1.07, 0.03, 0.006), M.duvar, [0, 0.535, DZ - 0.015]))
  ekle('aski', mesh(yb(0.05, 0.13, 0.008, 0.003), M.cinko, [0, 0.62, DZ + 0.004]),
    mesh(yb(0.016, 0.01, 0.094, 0.003), M.cinko, [0, 0.66, (DZ - 0.027) / 2 + 0.002]),
    mesh(new THREE.TorusGeometry(0.027, 0.004, 6, 20, Math.PI).rotateX(-Math.PI / 2), M.cinko, [0, 0.66, 0]),
    mesh(yb(0.03, 0.03, 0.045, 0.006), M.kaucuk, [0, 0.3, DZ + 0.022]))

  // ---- Yönlendirme levhası (duvarda cihazın üstünde, kırmızı-beyaz) ----
  const levhaDoku = doku(300, 390, (c, w, h) => {
    c.fillStyle = '#c62828'; c.fillRect(0, 0, w, h)
    c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.strokeRect(14, 14, w - 28, h - 28)
    c.fillStyle = '#ffffff' // söndürücü simgesi: gövde, valf, kol, hortum
    c.beginPath(); c.roundRect(118, 92, 64, 150, 18); c.fill()
    c.fillRect(138, 70, 24, 24); c.fillRect(150, 62, 52, 10); c.fillRect(150, 80, 46, 8)
    c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(136, 78); c.quadraticCurveTo(92, 82, 96, 150); c.lineTo(98, 214); c.stroke()
    c.textAlign = 'center'; c.font = '800 33px Segoe UI, Arial'; c.fillText('YANGIN', w / 2, 290); c.font = '800 28px Segoe UI, Arial'; c.fillText('SÖNDÜRME CİHAZI', w / 2, 328)
  })
  ekle('levha', mesh(yb(0.17, 0.221, 0.006, 0.003), M.levhaArka, [0, 0.925, DZ + 0.003]), mesh(new THREE.PlaneGeometry(0.162, 0.21), dokuMat(levhaDoku, { roughness: 0.4 }), [0, 0.925, DZ + 0.0062]))

  kadrajaBagla(model)
}

// ---- Kadraj (taslaktan): model uzun ve ince; kamera uzaklığı yatayda eksene en uzak köşeye, dikeyde yarı yüksekliğe göre (sınır küresine göre değil) ----
// sahne.js uzaklığı sınır küresinden verir: L = max(r / F, 1,15 r / tan v), F = f · tan h (f: kartlardan kalan genişlik payı); küre bu modelde kadrajı boşa harcar.
// Kamera ilk çizimde ele geçer (scene.onBeforeRender) ve uzaklık ataması (position.setLength) taslaktaki hesaba bağlanır. F, L'den geri bulunur
// (dikeyde sınırlıyken küçük çıkar; o zaman taslakta da dikey terim büyüktür). shortcut: sahne.js'in uzaklık formülüne dayanır; sahne.js'e kadraj seçeneği gelirse oraya taşınmalı.
function kadrajaBagla(model) {
  const sahne = model.parent
  if (!sahne) return
  const sinir = new THREE.Box3().setFromObject(model), kure = sinir.getBoundingSphere(new THREE.Sphere()), c = kure.center
  const rYatay = Math.max(...[sinir.min.x, sinir.max.x].flatMap(x => [sinir.min.z, sinir.max.z].map(z => Math.hypot(x - c.x, z - c.z))))
  const rDikey = (sinir.max.y - sinir.min.y) / 2
  const onceki = sahne.onBeforeRender
  sahne.onBeforeRender = function (renderer, s, cam, ...a) {
    sahne.onBeforeRender = onceki
    const tv = Math.tan(rad(cam.fov) / 2), uzat = cam.position.setLength
    // + rYatay / 2: kameraya en yakın köşe merkezden daha yakında, perspektifte büyür
    cam.position.setLength = function (L) { return uzat.call(this, Math.max(rYatay * L / kure.radius, (rDikey + rYatay * 0.5) / tv) + rYatay * 0.5) }
    const L = cam.position.distanceTo(c)
    cam.position.sub(c).setLength(L).add(c) // ilk kare de bu kadrajla
    cam.updateMatrixWorld()
    onceki.call(this, renderer, s, cam, ...a)
  }
}

export default {
  ADLAR: MODEL_PARCALARI['yangin-sondurme-cihazi'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 1.2, platform: { r: [0.34, 0.355], olcek: 0.8, z: true }, vurgu: { isik: '#6a0f0f' }, // olcek 0.8: platformun ön kenarı kadraja sığar
  // Duvardaki noktalar (levha, askı) duvarın önünden bakınca görünür; cihazdakiler cihazın eksenine (x = z = 0) göre (taslaktaki kural)
  arkada: (s, cam) => s.p.z < -0.05 ? cam.position.z < DZ : s.p.x * cam.position.x + s.p.z * cam.position.z < -0.002
}
