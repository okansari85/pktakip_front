// Engelli kaldırma platformu (dikey, 1,2 m; merdiven yanında, bina girişi önünde) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\engelli-platformu-bulgu-3b.html.
// Model: x = genişlik (solda merdiven, sağda platform + tahrik kolonu + yan duvar), z = derinlik (+z platform girişi, -z bina girişi / üst sahanlık); y yukarı; ölçüler metre.
// Taslaktan farkı: taslakta bulgusu olmayan sekiz parçanın işaret noktası yeni; acil stop noktası butonun tepesine, el tutamağı noktası borunun üstüne alındı (taslakta gövdenin içindeydi;
// el tutamağı yarı saydam panelin arkasından da görünür, taslaktaki gibi ilk açıda soluk kalmasın).
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): üst emniyet kapısı kapalı ve kilitli, acil stop butonu yerinde, korkuluk ve el tutamakları tam,
// rampa kapağı inik (tabla alt seviyede bekliyor), kumanda kutusunun kapağı kilitli.
// Taslaktaki tür ayarları korunur: ilk açı önden-soldan −32°, arka kuralı noktanın yüzüne göre, seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Ölçüler (m): üst seviye 4 × 0,17 m; tabla zeminde (alt seviyede) bekliyor
const UY = 0.68, ZS = -0.35, TX0 = 0.12, TX1 = 1.0, TZ0 = -0.33, TZ1 = 0.9, TY = 0.1, KX = 1.13, KZ = 0.08, KZF = 0.28
const TXM = (TX0 + TX1) / 2, TZM = (TZ0 + TZ1) / 2
const EZ = -0.38 // üst emniyet kapısı düzlemi
const RA = Math.asin(0.088 / 0.2) // rampa kapağının eğimi
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan (acil stop: mantar butonun tepesi; korkuluk: sol el tutamağının üstü).
// Tabla: kaymaz kaplamanın üstü; rampa kapağı: kapağın üst yüzü; kumanda: kutunun iç yüzü (butonların arası); kolon: ön yüzün üst bölümü; kumanda kutusu: sağ duvardaki kutunun kapağı;
// kapı kontağı: şalter kutusunun önü; çağırma butonu: alt seviyedeki buton plakası; P.K. etiketi: etiketin yüzü.
const NOKTA = {
  emniyet_kapisi: [0.93, UY + 0.57, -0.355], acil_stop: [0.902, 0.93, 0.74], alt_emniyet_tablasi: [TXM, 0.024, TZ1 - 0.005], korkuluk: [0.21, 0.917, 0.3],
  acil_indirme: [KX, 0.6, KZF + 0.03], levha: [KX, 1.32, KZF + 0.002],
  tabla: [0.45, TY + 0.001, 0.6], rampa_kapagi: [0.4, 0.0614, 0.9924], kumanda: [0.935, 1.03, 0.74], kolon: [1.07, 1.6, KZF], kumanda_kutusu: [1.17, 0.55, 0.6],
  kapi_kontagi: [0.98, UY + 0.91, EZ + 0.055], cagri_butonu: [1.29, 0.995, 0.962], pk_etiketi: [KX, 0.98, KZF + 0.0015]
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, ön yüz): kamera bu yüzün gerisine geçince nokta arkada. Acil stop taslaktan.
// El tutamağının üstü yukarı bakar (hep görünür); tabla ve rampa kapağı önden ve soldan (yarı saydam korkuluk paneli, alçak basamaklar) görünür, sağda duvar, arkada sahanlık örter;
// kumanda içe (sola) bakar; kumanda kutusu içe bakar, arkadan kolon örter.
const YON = { acil_stop: [-1, 0, 0], korkuluk: [0, 1, 0], tabla: [-0.7, 0, 1], rampa_kapagi: [-0.7, 0, 1], kumanda: [-1, 0, 0], kumanda_kutusu: [-1, 0, 0.3] }

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
// cb: kenarlı kalın çubuk (boru, dikme, kol)
const cb = (x1, y1, x2, y2, k = 8) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#2b2f34" stroke-width="${k}" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#eceef0" stroke-width="${k - 4.4}" stroke-linecap="round"/>`
const mantar = (x, y, r) => `<circle class="cz" cx="${x}" cy="${y}" r="${r}" style="fill:#f5c400"/><circle class="cz" cx="${x}" cy="${y}" r="${r * 0.6}" style="fill:#b71c1c"/>`
const sandalyeSvg = (x, y, s, renk) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${renk}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="40" cy="10" r="8" fill="${renk}" stroke="none"/><path d="M40 24V56H66L76 82M40 40H60"/><path d="M57 49A24 24 0 1 1 17 72"/></g>`
const CIZIM = {
  tabla: `<path class="cz" d="M8 58 L30 38 H92 L70 58Z" style="fill:#3a3e43"/><path class="cz" d="M8 58H70V68H8Z" style="fill:#8d949b"/><path class="cz" d="M70 58 L92 38 V48 L70 68Z" style="fill:#8d949b"/>
    ${[[30, 52], [44, 52], [58, 52], [38, 45], [52, 45], [66, 45], [74, 52], [80, 45]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#9aa0a7"/>`).join('')}<path class="kus" d="M34 76 L42 84 L38 87 L46 94"/>`,
  rampa_kapagi: `<rect class="cz dolu" x="6" y="40" width="52" height="14" rx="2"/><path class="cz ince" d="M2 74H98"/>${cb(60, 47, 92, 70, 7)}<circle class="cz koyu" cx="60" cy="47" r="4"/>
    <path class="kus" d="M74 58 Q86 54 94 60" stroke-dasharray="3 2"/><path class="kus" d="M80 20l10 10M90 20l-10 10"/>`,
  korkuluk: `${cb(14, 20, 14, 84, 6)}${cb(86, 20, 86, 84, 6)}${cb(14, 20, 86, 20, 6)}<rect class="cz" x="18" y="26" width="64" height="52" style="fill:#e7eaec"/>
    ${cb(22, 52, 78, 52, 5)}<path class="cz" d="M30 52V60M70 52V60"/><path class="kus" d="M66 56 l4 8 M74 56 l-4 8"/><path class="kus" d="M60 66 Q70 74 80 66" stroke-dasharray="3 2"/>`,
  emniyet_kapisi: `${cb(12, 10, 12, 90, 6)}${cb(88, 10, 88, 90, 6)}<rect class="cz" x="18" y="16" width="62" height="70" rx="2" style="fill:#e7eaec"/>
    <rect class="cz koyu" x="70" y="44" width="12" height="16" rx="2"/><path class="kus" d="M66 40l20 24M86 40l-20 24"/><path class="kus" d="M80 16 L94 22 V80 L80 86" stroke-dasharray="3 2"/>`,
  kapi_kontagi: `<rect class="cz" x="44" y="22" width="40" height="40" rx="4" style="fill:#f2b200"/><rect class="cz koyu" x="56" y="40" width="16" height="6"/>
    ${cb(8, 43, 50, 43, 7)}<path class="cz ince" d="M64 62V80"/><path class="kus" d="M8 58 L46 54" stroke-dasharray="3 2"/><path class="kus" d="M24 72l10 10M34 72l-10 10"/>`,
  alt_emniyet_tablasi: `<rect class="cz" x="10" y="30" width="80" height="16" rx="2" style="fill:#8d949b"/><rect class="cz koyu" x="12" y="46" width="76" height="8" rx="1"/><path class="cz ince" d="M2 72H98"/>
    <path class="kus" d="M50 70 V58 M44 64 L50 58 L56 64"/><path class="kus" d="M12 54H88" stroke-width="3"/><path class="kus" d="M74 78l10 10M84 78l-10 10"/>`,
  kolon: `<rect class="cz" x="34" y="6" width="32" height="88" rx="3" style="fill:#c9cdd1"/><rect class="cz koyu" x="30" y="4" width="40" height="6" rx="2"/><rect x="46" y="14" width="8" height="74" fill="#2b2f34"/>
    <path d="M46 20 L54 24 L46 28 L54 32 L46 36 L54 40 L46 44 L54 48 L46 52 L54 56 L46 60 L54 64 L46 68 L54 72 L46 76 L54 80" stroke="#dfe3e8" stroke-width="1.6" fill="none"/>
    <rect class="cz koyu" x="14" y="62" width="22" height="16" rx="2"/><path class="kus" d="M72 30 l6 4 -4 3 6 4"/>`,
  kumanda: `<rect class="cz koyu" x="26" y="10" width="48" height="80" rx="6"/><circle class="cz" cx="50" cy="30" r="10" style="fill:#2e7d32"/><path d="M44 33 L50 25 L56 33Z" fill="#fff"/>
    <circle class="cz" cx="50" cy="56" r="10" style="fill:#1c1e21"/><path d="M44 53 L50 61 L56 53Z" fill="#fff"/>${mantar(50, 78, 7)}<path class="kus" d="M62 24 l6 4 -4 3 6 4"/>`,
  acil_stop: `<rect class="cz koyu" x="18" y="66" width="64" height="20" rx="4"/><rect class="cz" x="26" y="58" width="48" height="9" rx="2" style="fill:#f5c400"/><path class="cz" d="M28 58 Q50 26 72 58Z" style="fill:#b71c1c"/>
    <path class="kus" d="M50 8 V20 M44 15 L50 21 L56 15"/><path class="kus" d="M78 14l10 10M88 14l-10 10"/>`,
  cagri_butonu: `<rect class="cz" x="6" y="6" width="22" height="88" style="fill:#e9e4d8"/><rect class="cz dolu" x="34" y="24" width="38" height="52" rx="4"/><circle class="cz" cx="53" cy="50" r="11" style="fill:#2e7d32"/>
    <path d="M47 53 L53 45 L59 53Z" fill="#fff"/><path class="kus" d="M80 36l12 12M92 36l-12 12"/>`,
  acil_indirme: `<rect class="cz dolu" x="10" y="10" width="80" height="80" rx="4"/><circle class="cz koyu" cx="40" cy="40" r="14"/><circle class="cz dolu" cx="40" cy="40" r="5"/>
    ${cb(40, 40, 70, 70, 8)}<circle class="cz" cx="72" cy="72" r="7" style="fill:#b71c1c"/><path class="kus" d="M18 22 A26 26 0 0 1 58 18" stroke-dasharray="3 2"/><path class="kus" d="M62 26l10 10M72 26l-10 10"/>`,
  kumanda_kutusu: `<rect class="cz" x="16" y="12" width="68" height="76" rx="4" style="fill:#8d949b"/><path class="cz ince" d="M50 14V86"/><circle class="cz koyu" cx="72" cy="50" r="4"/>
    <rect class="cz dolu" x="24" y="34" width="20" height="30" rx="2"/><rect class="cz koyu" x="30" y="30" width="8" height="4"/><path class="cz ince" d="M58 26H76M58 30H76M58 34H76"/>
    <path class="kus" d="M24 46 Q34 40 44 46" /><circle class="kus dolu" cx="34" cy="70" r="2.4"/><circle class="kus dolu" cx="40" cy="76" r="2"/>`,
  levha: `<rect class="cz" x="22" y="8" width="56" height="84" rx="3" style="fill:#fff"/><rect x="23" y="9" width="54" height="48" fill="#1565c0"/>${sandalyeSvg(32, 14, 0.42, '#fff')}
    <text class="olcu" x="50" y="74">250 kg</text><path class="kus" d="M26 88 L46 60 M40 90 L62 60 M56 90 L76 62" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (beton merdiven / sahanlık, sıvalı yan duvar, açık gri kolon ve korkuluk, koyu kaymaz tabla) ----
const malzemeler = mat => ({
  beton: mat('#cdc8be', 0, 0.92), betonAcik: mat('#dcd8cf', 0, 0.9), duvar: mat('#e9e4d8', 0, 0.95), kolon: mat('#c9cdd1', 0.35, 0.45),
  gri: mat('#8d949b', 0.4, 0.5), koyu: mat('#3d4248', 0.3, 0.55), siyah: mat('#1c1e21', 0.1, 0.6), celik: mat('#b9bfc6', 0.85, 0.3),
  krom: mat('#dfe3e8', 1, 0.15), dolgu: mat('#dfe3e6', 0.2, 0.4, { transparent: true, opacity: 0.6 }), kirmiziDugme: mat('#b71c1c', 0.1, 0.4),
  sariDugme: mat('#f5c400', 0.1, 0.45), yesil: mat('#2e7d32', 0.1, 0.4), sari: mat('#f2b200', 0.15, 0.45)
})

// Kenarları verilen kutu: [x0, x1], [y0, y1], [z0, z1]
const kt = ([x0, x1], [y0, y1], [z0, z1], m, r = 0.01) => mesh(yb(x1 - x0, y1 - y0, z1 - z0, r), m, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2])
const zEks = (r, h, seg = 14) => new THREE.CylinderGeometry(r, r, h, seg).rotateX(Math.PI / 2) // ekseni z boyunca silindir
const xEks = (r, h, seg = 14) => new THREE.CylinderGeometry(r, r, h, seg).rotateZ(Math.PI / 2) // ekseni x boyunca silindir
const dokuMat = (doku, puruz = 0.6) => new THREE.MeshStandardMaterial({ map: doku, roughness: puruz })
// Tekerlekli sandalye simgesi (tuvalde; s: ölçek, x / y: sol üst)
function sandalye(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = c.fillStyle; c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round'
  c.beginPath(); c.arc(40, 10, 9, 0, Math.PI * 2); c.fill()
  c.beginPath(); c.moveTo(40, 24); c.lineTo(40, 56); c.lineTo(66, 56); c.lineTo(76, 82); c.stroke()
  c.beginPath(); c.moveTo(40, 40); c.lineTo(60, 40); c.stroke()
  c.beginPath(); c.arc(40, 66, 24, -0.25 * Math.PI, 1.05 * Math.PI); c.stroke(); c.restore()
}

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; anahtarlı parçalara siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }

  // ---- Üst sahanlık (bina girişi) ve 3 basamak: beton, basamak burunlarında koyu kaymaz bant ----
  ekle(null, kt([-1.1, 1.23], [0, UY], [-1.0, ZS], M.beton, 0.012), kt([-1.1, 1.23], [UY - 0.012, UY + 0.004], [-1.0, ZS], M.betonAcik, 0.004))
  for (let k = 1; k <= 3; k++) {
    const zf = ZS + (4 - k) * 0.28, y = 0.17 * k
    ekle(null, kt([-1.1, -0.02], [0, y], [ZS, zf], M.beton, 0.012), kt([-1.08, -0.04], [y - 0.002, y + 0.006], [zf - 0.05, zf - 0.005], M.siyah, 0.003))
  }
  // Merdiven küpeştesi (sol kenarda, galvaniz boru)
  ekle(null, cubuk([-1.04, 0.17, 0.42], [-1.04, 1.07, 0.42], 0.018, M.celik), cubuk([-1.04, UY, -0.55], [-1.04, UY + 0.9, -0.55], 0.018, M.celik),
    cubuk([-1.04, 1.07, 0.42], [-1.04, UY + 0.9, -0.55], 0.02, M.celik), cubuk([-1.04, UY + 0.9, -0.55], [-1.04, UY + 0.9, -0.9], 0.02, M.celik),
    cubuk([-1.04, 0.62, 0.42], [-1.04, UY + 0.45, -0.55], 0.014, M.celik))

  // ---- Sağ yan duvar (sıvalı): önde alçak, sahanlık üstünde yüksek ----
  ekle(null, kt([1.23, 1.35], [0, 1.15], [ZS, 0.95], M.duvar, 0.01), kt([1.23, 1.35], [0, 1.78], [-1.0, ZS], M.duvar, 0.01),
    kt([1.22, 1.36], [1.15, 1.18], [ZS, 0.96], M.betonAcik, 0.006), kt([1.22, 1.36], [1.78, 1.81], [-1.01, ZS], M.betonAcik, 0.006))

  // ---- Tabla: gri çerçeve + koyu kaymaz kaplama (kabartmalı) ----
  const kaymazDoku = tuvalDoku(256, 352, (c, w, h) => {
    c.fillStyle = '#33373c'; c.fillRect(0, 0, w, h); c.fillStyle = '#4c5157'
    for (let y = 8; y < h; y += 16) for (let x = (y / 16) % 2 ? 16 : 8; x < w; x += 16) { c.beginPath(); c.arc(x, y, 3.2, 0, Math.PI * 2); c.fill() }
  })
  ekle('tabla', kt([TX0, TX1], [0.04, TY], [TZ0, TZ1], M.gri, 0.008),
    mesh(new THREE.PlaneGeometry(TX1 - TX0 - 0.04, TZ1 - TZ0 - 0.04).rotateX(-Math.PI / 2), dokuMat(kaymazDoku, 0.85), [TXM, TY + 0.001, TZM]))

  // ---- Alt emniyet tablası (duyarlı plaka): tablanın altında, ön kenarında sarı-siyah şerit ----
  const seritDoku = tuvalDoku(512, 32, (c, w, h) => { c.fillStyle = '#f2b200'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c1e21'; for (let x = -32; x < w; x += 32) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 16, 0); c.lineTo(x + 32, 0); c.lineTo(x + 16, h); c.fill() } })
  ekle('alt_emniyet_tablasi', kt([TX0 + 0.01, TX1 - 0.01], [0.008, 0.04], [TZ0 + 0.01, TZ1 - 0.01], M.koyu, 0.005),
    mesh(new THREE.PlaneGeometry(TX1 - TX0 - 0.03, 0.026), dokuMat(seritDoku), [TXM, 0.024, TZ1 - 0.0085]))

  // ---- Rampa kapağı: tablanın ön kenarına menteşeli, zemine eğik iner ----
  ekle('rampa_kapagi', mesh(yb(TX1 - TX0 - 0.02, 0.012, 0.2, 0.004), M.gri, [TXM, TY - 0.044, TZ1 + 0.1 * Math.cos(RA)], [RA, 0, 0]),
    mesh(xEks(0.012, TX1 - TX0 - 0.06, 10), M.celik, [TXM, TY - 0.004, TZ1]))

  // ---- Yan korkuluklar: dikmeler, üst boru, dolgu panel, içte el tutamağı (sol ve sağ) ----
  const ray = []
  for (const [x, ix] of [[TX0 + 0.02, 0.07], [TX1 - 0.02, -0.07]]) {
    for (const z of [-0.28, 0.86]) ray.push(cubuk([x, TY, z], [x, 1.1, z], 0.02, M.kolon))
    ray.push(cubuk([x, 1.1, -0.28], [x, 1.1, 0.86], 0.02, M.kolon), kt([x - 0.005, x + 0.005], [0.16, 1.04], [-0.26, 0.84], M.dolgu, 0.003),
      cubuk([x + ix, 0.9, -0.2], [x + ix, 0.9, 0.6], 0.017, M.celik), ...[-0.12, 0.52].map(z => cubuk([x, 0.9, z], [x + ix, 0.9, z], 0.008, M.celik)))
  }
  ekle('korkuluk', ...ray)

  // ---- Platform kumandası (sağ korkuluğun iç yüzünde): basılı tut ▲ / ▼ butonları ----
  ekle('kumanda', kt([0.935, 0.97], [0.89, 1.11], [0.68, 0.8], M.koyu, 0.008),
    mesh(xEks(0.016, 0.012, 14), M.yesil, [0.929, 1.06, 0.74]), mesh(xEks(0.016, 0.012, 14), M.siyah, [0.929, 1.0, 0.74]))
  // Acil stop: sarı taban + kırmızı mantar buton (kumandanın altında)
  ekle('acil_stop', mesh(xEks(0.03, 0.006, 20), M.sariDugme, [0.931, 0.93, 0.74]), mesh(xEks(0.013, 0.02, 12), M.kirmiziDugme, [0.922, 0.93, 0.74]),
    mesh(new THREE.SphereGeometry(0.022, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1).rotateZ(Math.PI / 2), M.kirmiziDugme, [0.914, 0.93, 0.74]))

  // ---- Tahrik kolonu: vidalı kolon gövdesi, iç yüzde yarık + vida mili, taşıyıcı kol (tablayı taşır), üst başlık ----
  ekle('kolon', kt([1.03, 1.23], [0, 1.72], [-0.12, KZF], M.kolon, 0.012), kt([1.02, 1.24], [1.72, 1.77], [-0.13, KZF + 0.01], M.koyu, 0.01),
    kt([1.024, 1.03], [0.05, 1.65], [KZ - 0.025, KZ + 0.025], M.siyah, 0.002), mesh(new THREE.CylinderGeometry(0.011, 0.011, 1.58, 10), M.krom, [1.022, 0.85, KZ]),
    kt([TX1 - 0.02, 1.03], [0.04, 0.32], [KZ - 0.09, KZ + 0.09], M.koyu, 0.008))

  // ---- Manuel acil indirme kolu (kolonun ön yüzünde): göbek + kol + kırmızı tutamak ----
  ekle('acil_indirme', mesh(zEks(0.04, 0.012, 20), M.koyu, [KX, 0.6, KZF + 0.006]), mesh(zEks(0.018, 0.03, 12), M.celik, [KX, 0.6, KZF + 0.02]),
    cubuk([KX, 0.6, KZF + 0.032], [KX + 0.06, 0.53, KZF + 0.032], 0.01, M.kirmiziDugme), mesh(zEks(0.012, 0.04, 12), M.kirmiziDugme, [KX + 0.06, 0.53, KZF + 0.05]))

  // ---- Akü / kumanda kutusu (sağ duvarın iç yüzünde): kapak çizgisi, kilit, havalandırma ----
  ekle('kumanda_kutusu', kt([1.17, 1.23], [0.3, 0.72], [0.5, 0.84], M.gri, 0.01), kt([1.165, 1.17], [0.32, 0.7], [0.669, 0.671], M.koyu, 0.001),
    mesh(xEks(0.012, 0.012, 12), M.siyah, [1.164, 0.6, 0.78]), ...[0, 1, 2].map(i => kt([1.165, 1.17], [0.38 + i * 0.03, 0.39 + i * 0.03], [0.53, 0.64], M.koyu, 0.002)))

  // ---- Üst emniyet kapısı (sahanlık kenarında, kapalı): dikmeler, kanat, kilit kutusu, menteşeler ----
  ekle('emniyet_kapisi', cubuk([0.15, UY, EZ], [0.15, UY + 1.1, EZ], 0.022, M.kolon), cubuk([0.97, UY, EZ], [0.97, UY + 1.1, EZ], 0.022, M.kolon),
    ...[UY + 0.06, UY + 1.05].map(y => cubuk([0.19, y, EZ], [0.93, y, EZ], 0.015, M.kolon)), ...[0.19, 0.93].map(x => cubuk([x, UY + 0.06, EZ], [x, UY + 1.05, EZ], 0.015, M.kolon)),
    kt([0.2, 0.92], [UY + 0.1, UY + 1.0], [EZ - 0.004, EZ + 0.004], M.dolgu, 0.002), kt([0.89, 0.95], [UY + 0.49, UY + 0.65], [EZ - 0.02, EZ + 0.025], M.koyu, 0.008),
    ...[UY + 0.2, UY + 0.9].map(y => mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.07, 10), M.siyah, [0.17, y, EZ + 0.01])))
  // Kapı kontağı (sağ dikmede, kanadın üst köşesinde): şalter kutusu + kanattaki dil
  ekle('kapi_kontagi', kt([0.95, 1.0], [UY + 0.86, UY + 0.96], [EZ + 0.02, EZ + 0.055], M.sari, 0.006), kt([0.91, 0.96], [UY + 0.9, UY + 0.92], [EZ + 0.025, EZ + 0.045], M.celik, 0.003))

  // ---- Çağırma butonları (duvarda): alt seviye duvar ucunda, üst seviye sahanlık duvarında ----
  ekle('cagri_butonu', kt([1.245, 1.335], [0.88, 1.02], [0.95, 0.962], M.celik, 0.004), mesh(zEks(0.018, 0.012, 14), M.yesil, [1.29, 0.95, 0.966]),
    kt([1.218, 1.23], [UY + 0.87, UY + 1.01], [-0.66, -0.57], M.celik, 0.004), mesh(xEks(0.018, 0.012, 14), M.yesil, [1.213, UY + 0.94, -0.615]))

  // ---- Levha (erişilebilirlik sembolü + kapasite) ve periyodik kontrol etiketi: kolonun ön yüzünde ----
  const levhaDoku = tuvalDoku(240, 330, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1565c0'; c.fillRect(0, 0, w, 190)
    c.fillStyle = '#ffffff'; sandalye(c, 50, 30, 1.6)
    c.strokeStyle = '#22272b'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 54px Segoe UI, Arial'; c.fillText('250 kg', w / 2, 256)
    c.font = '700 24px Segoe UI, Arial'; c.fillText('AZAMİ YÜK', w / 2, 300)
  })
  ekle('levha', mesh(new THREE.PlaneGeometry(0.16, 0.22), dokuMat(levhaDoku), [KX, 1.32, KZF + 0.0015]))
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.05, 28), dokuMat(pkDoku()), [KX, 0.98, KZF + 0.0015]))

  ilkAci(model, -32)
}

// ---- İlk açı (taslaktaki gibi önden-soldan; merdiven, tabla ve kolon görünsün) ----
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
  ADLAR: MODEL_PARCALARI['engelli-platformu'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.6, platform: { r: [1.6, 1.63], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
