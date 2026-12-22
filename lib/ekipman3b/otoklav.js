// Otoklav (yatay, buharlı, kapak önden açılır) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\otoklav-bulgu-3b.html.
// Model: gövde ekseni x boyunca (y = YC), kapak +x ucunda; kumanda panosu önde (+z), buhar hattı ve kondenstop arkada (-z); y yukarı; ölçüler metre.
// Kapak taslaktaki gibi açık (yükleme konumu; ekran "KAPAK AÇIK", 0,0 bar): conta ve iç raylar ancak böyle görünür.
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): basınçsız haznede manometre 0 bar gösterir (taslakta 0,4 bar).
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// Otoklav ölçüleri (m): gövde yarıçapı, eksen yüksekliği, arka bombe / ön kapak flanşı, gövde tepesi
const R = 0.5, YC = 0.85, XA = -1.15, XO = 0.65, TOP = YC + R
const KZ = R + 0.16, KA = 100 // kapak menteşesinin eksenden uzaklığı (arkada), kapağın açılma açısı (derece)
const EX = XO - 0.2 // kapak emniyet kilidi
const BX = -0.35, BY = TOP + 0.27, VZ = -0.42 // buhar hattı: dikey boru x'i, yatay kol yüksekliği, vana z'si
const GY = TOP + 0.3, MX = 0.3, TX = 0.1 // kadran merkezi yüksekliği; manometre ve termometre x'i
const DX = -0.55, PX = 0.2, PZ = 0.8, IX = -0.35 // tahliye hattı x'i, kumanda panosu, isim plakası x'i
const rad = THREE.MathUtils.degToRad
const XE = [0, 0, Math.PI / 2], ZE = [Math.PI / 2, 0, 0] // y eksenli silindiri x / z eksenine çevirir
const XL = [0, 0, -Math.PI / 2] // döndürme (lathe) gövdesinin y eksenini +x'e çevirir
// Açık kapağın yerel noktası (menteşe pimine göre; x kapak ekseni boyunca dışa, z menteşeden kapak merkezine) → dünya
const kapakta = (x, y, z) => { const t = rad(KA); return [XO + 0.04 + x * Math.cos(t) + z * Math.sin(t), YC + y, -KZ - x * Math.sin(t) + z * Math.cos(t)] }

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). Taslaktaki altı nokta parçanın yüzüne alındı.
// Kapak: açık kapağın iç yüzü; iç ray: araba üstündeki öndeki kasanın kapak ağzına bakan yüzü; buhar hattı: vananın el çarkı.
const NOKTA = {
  emniyet_kilidi: [EX + 0.02, YC - 0.02, R + 0.125], conta: [XO + 0.016, YC + 0.348, 0.348], emniyet_ventili: [-0.65, TOP + 0.25, 0.033], manometre: [MX + 0.03, GY + 0.03, 0.0235],
  kondenstop: [0, 0.265, -0.3], acil_stop: [PX + 0.14, 0.95, PZ + 0.156],
  govde: [-0.7, YC + R * 0.5, R * Math.cos(rad(30))], kapak: kapakta(-0.026, 0.2, KZ), kapak_kilidi: [XO - 0.04, YC + 0.12, Math.sqrt((R + 0.12) ** 2 - 0.12 ** 2)],
  termometre: [TX + 0.03, GY + 0.03, 0.0235], buhar_hatti: [BX, BY + 0.188, VZ + 0.06], tahliye_hatti: [DX, 0.1, 0.722], kumanda_panosu: [PX - 0.1, 0.45, PZ + 0.103],
  ic_ray: [0.67, YC - 0.02, 0.1], isim_plakasi: [IX + 0.05, YC + 0.03, R + 0.0265], pk_etiketi: [-0.8, YC + 0.03, R + 0.004]
}
// Noktanın baktığı yön (yüzey normali; taslaktaki gibi her noktada): kamera bu yüzün gerisine geçince nokta arkada.
const YON = {
  emniyet_kilidi: [0, 0, 1], conta: [1, 0, 0], emniyet_ventili: [0, 1, 0], manometre: [0, 0, 1], kondenstop: [0, 0, -1], acil_stop: [0, 0, 1],
  govde: [0, 0.5, 0.866], kapak: [-Math.cos(rad(KA)), 0, Math.sin(rad(KA))], kapak_kilidi: [0, 0.19, 0.98], termometre: [0, 0, 1], buhar_hatti: [0, 1, 0],
  tahliye_hatti: [0, 0, 1], kumanda_panosu: [0, 0, 1], ic_ray: [1, 0, 0], isim_plakasi: [0, 0, 1], pk_etiketi: [0, 0, 1]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const cember = (cx, cy, r, n, w, h, sinif = 'cz koyu', ofs = 0) => Array.from({ length: n }, (_, i) => { const a = ofs + i / n * 360, x = cx + r * Math.cos(rad(a)), y = cy + r * Math.sin(rad(a)); return `<rect class="${sinif}" x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" transform="rotate(${a + 90} ${x} ${y})"/>` }).join('')
const ibre = (cx, cy, r, oran) => { const a = rad(-135 + oran * 270); return `<path class="cz" d="M${cx} ${cy}L${cx + Math.sin(a) * r} ${cy - Math.cos(a) * r}" stroke-width="2.6"/><circle cx="${cx}" cy="${cy}" r="3" fill="#2b2f34"/>` }
const olcek = (cx, cy, r, n) => Array.from({ length: n + 1 }, (_, i) => { const a = rad(-135 + i / n * 270), s = Math.sin(a), c = Math.cos(a); return `<path class="cz ince" d="M${cx + s * (r - 5)} ${cy - c * (r - 5)}L${cx + s * r} ${cy - c * r}"/>` }).join('')
const CIZIM = {
  govde: `<path class="cz koyu" d="M12 82h76v6H12Z"/><rect class="cz koyu" x="22" y="64" width="12" height="18"/><rect class="cz koyu" x="62" y="64" width="12" height="18"/>
    <path class="cz dolu" d="M22 30H80V68H22Q8 68 8 49Q8 30 22 30Z"/><rect class="cz koyu" x="80" y="26" width="8" height="46"/><path class="cz ince" d="M36 30V68M52 30V68M66 30V68"/>
    <path class="kus" d="M42 36 L47 42 L43 46 L49 54"/><circle class="kus dolu" cx="58" cy="58" r="2.2"/><circle class="kus dolu" cx="62" cy="53" r="1.6"/>`,
  kapak: `<rect class="cz koyu" x="4" y="42" width="10" height="16"/><path class="cz" d="M14 50H40" stroke-width="5"/><circle class="cz dolu" cx="56" cy="50" r="32"/>${cember(56, 50, 35, 8, 9, 5)}
    <circle class="cz ince" cx="56" cy="50" r="22"/><path class="cz" d="M84 40V60" stroke-width="4"/><path class="kus" d="M58 24 L64 32 L60 36 L66 44"/>`,
  kapak_kilidi: `<circle class="cz koyu" cx="46" cy="54" r="36"/><circle cx="46" cy="54" r="27" fill="#fffdf5" stroke="#2b2f34" stroke-width="2.2"/>${cember(46, 54, 27, 8, 9, 6, 'cz koyu', 22.5)}
    <path d="M70 28L88 10" stroke="#f2b200" stroke-width="6" stroke-linecap="round"/><circle cx="89" cy="9" r="4" fill="#1c1e21"/>
    <circle class="kus" cx="${46 + 27 * Math.cos(rad(112.5))}" cy="${54 + 27 * Math.sin(rad(112.5))}" r="8" stroke-dasharray="3 2"/><path class="kus" d="M28 70l6 4"/>`,
  emniyet_kilidi: `<rect class="cz koyu" x="78" y="10" width="12" height="80"/><rect class="cz dolu" x="16" y="32" width="42" height="34" rx="4"/><rect class="cz koyu" x="16" y="26" width="42" height="8" rx="2"/>
    <rect class="cz" x="58" y="45" width="20" height="8" style="fill:#f2b200"/><circle class="cz" cx="30" cy="50" r="6" style="fill:#f2b200"/><path class="cz ince" d="M40 66V86H6"/>
    <path class="kus" d="M60 36l14 24M74 36l-14 24"/>`,
  conta: `<circle class="cz" cx="50" cy="50" r="42" style="fill:#e3e6e9"/><circle class="cz" cx="50" cy="50" r="26" fill="#fffdf5"/>
    <circle cx="50" cy="50" r="31" fill="none" stroke="#26292d" stroke-width="6"/><path class="kus" d="M70 22l-3 6l5 2l-4 6"/><circle class="kus" cx="70" cy="28" r="11" stroke-dasharray="3 2.5"/>`,
  emniyet_ventili: `<rect class="cz koyu" x="36" y="82" width="20" height="10"/><rect class="cz dolu" x="32" y="58" width="28" height="24" rx="3"/><rect class="cz dolu" x="60" y="64" width="14" height="10"/>
    <path class="cz dolu" d="M74 74V30H84V74Z"/><path class="cz dolu" d="M36 58L40 32H52L56 58Z"/><rect class="cz koyu" x="40" y="24" width="12" height="8"/><path class="cz" d="M46 28L16 22"/>
    <circle class="kus" cx="24" cy="42" r="8" stroke-dasharray="3 2.5"/><path class="kus" d="M20 38l8 8M28 38l-8 8"/>`,
  manometre: `<circle class="cz" cx="50" cy="46" r="34" fill="#fff"/>${olcek(50, 46, 31, 6)}${ibre(50, 46, 24, 0.4 / 6)}<rect class="cz koyu" x="45" y="80" width="10" height="12"/>
    <circle class="kus dolu" cx="${50 + Math.sin(rad(-135)) * 28}" cy="${46 - Math.cos(rad(-135)) * 28}" r="2.6"/><text class="olcu k" x="22" y="90">0,4</text>`,
  termometre: `<circle class="cz" cx="50" cy="40" r="30" fill="#fff"/>${olcek(50, 40, 27, 4)}${ibre(50, 40, 20, 0.12)}<text class="olcu" x="50" y="58">°C</text>
    <rect class="cz koyu" x="45" y="70" width="10" height="8"/><path class="cz" d="M50 78V96" stroke-width="4"/><path class="kus" d="M64 16 L58 26 L66 30 L60 40"/>`,
  buhar_hatti: `<path class="cz dolu" d="M4 54H84V96H74V64H4Z"/><rect class="cz koyu" x="28" y="48" width="5" height="22"/><rect class="cz koyu" x="57" y="48" width="5" height="22"/>
    <ellipse class="cz dolu" cx="45" cy="59" rx="12" ry="10"/><path class="cz dolu" d="M40 49L42 34H48L50 49Z"/><path class="cz" d="M45 34V22"/><path class="cz" d="M27 20H63" stroke-width="5"/>
    ${damla(60, 76)}${damla(64, 85)}<path class="kus" d="M62 67q5 1 5 5"/>`,
  tahliye_hatti: `<path class="cz dolu" d="M14 4H24V52H86V96H76V62H14Z"/><rect class="cz koyu" x="40" y="46" width="22" height="22" rx="3"/><circle class="cz dolu" cx="51" cy="57" r="7"/>
    <path class="cz" d="M51 46V38"/><rect class="cz" x="51" y="33" width="28" height="6" rx="2" style="fill:#f2b200"/><path class="kus" d="M44 74 Q51 80 58 74" stroke-dasharray="3 2"/>${damla(51, 88)}`,
  kondenstop: `<rect class="cz dolu" x="4" y="58" width="92" height="10"/><rect class="cz koyu" x="16" y="53" width="10" height="20"/><rect class="cz koyu" x="74" y="53" width="10" height="20"/>
    <rect class="cz dolu" x="32" y="46" width="36" height="32" rx="5"/><path class="cz koyu" d="M38 46V36H62V46Z"/>
    <path class="kus" d="M44 30q-5-4 0-8q5-4 0-8"/><path class="kus" d="M56 30q-5-4 0-8q5-4 0-8"/>`,
  kumanda_panosu: `<rect class="cz dolu" x="22" y="8" width="56" height="84" rx="3"/><path class="cz ince" d="M26 12H74V88H26Z"/><rect class="cz koyu" x="30" y="18" width="26" height="18"/>
    <circle class="cz" cx="66" cy="27" r="6" style="fill:#f2b200"/><circle class="cz" cx="34" cy="46" r="3.5" style="fill:#2e9e5b"/><circle class="cz" cx="44" cy="46" r="3.5" style="fill:#fff"/>
    <path class="cz ince" d="M32 72H68M32 77H68M32 82H68"/><path class="kus" d="M50 52l14 14M64 52l-14 14"/>`,
  acil_stop: `<circle class="cz" cx="46" cy="54" r="34" style="fill:#f2b200"/><circle class="cz koyu" cx="46" cy="54" r="20"/><circle class="cz ince" cx="46" cy="54" r="12"/>
    <path class="kus" d="M74 12l14 14M88 12l-14 14"/>`,
  ic_ray: `<path class="cz ince" d="M4 18H74M4 88H74"/><path class="cz koyu" d="M74 14V24M74 82V92" stroke-width="4"/><rect class="cz dolu" x="26" y="34" width="48" height="36"/>
    <path class="cz ince" d="M26 52H74"/><rect class="cz koyu" x="32" y="40" width="16" height="10"/><rect class="cz koyu" x="52" y="40" width="16" height="10"/>
    <circle class="cz koyu" cx="34" cy="75" r="5"/><circle class="cz koyu" cx="66" cy="75" r="5"/><path class="cz" d="M4 80H80" stroke-width="3"/><path class="kus" d="M80 80 L88 85 L96 79"/>`,
  isim_plakasi: `<rect class="cz" x="14" y="24" width="72" height="52" rx="3" fill="#dfe3e7"/>${[[20, 30], [80, 30], [20, 70], [80, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#7b8189"/>`).join('')}
    <path class="cz ince" d="M26 36H74"/><text class="olcu" x="50" y="52">PS 4 bar</text><path class="cz ince" d="M26 60H74M30 67H70"/><path class="kus" d="M24 72 L40 30 M38 74 L56 28 M54 74 L72 28 M70 72 L78 52" stroke-dasharray="3 2.5"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (paslanmaz gövde ve kapak, koyu kaide, dökme vanalar, gri pano) ----
const malzemeler = mat => ({
  paslanmaz: mat('#d3d8dc', 0.85, 0.3, { side: THREE.DoubleSide }), ic: mat('#9aa1a8', 0.7, 0.45, { side: THREE.BackSide }), icDip: mat('#7d848b', 0.6, 0.5),
  flans: mat('#bfc5cb', 0.9, 0.3, { side: THREE.DoubleSide }), ayak: mat('#3a3f45', 0.4, 0.55), dokum: mat('#5a6470', 0.5, 0.5), boru: mat('#a7aeb5', 0.85, 0.35),
  nikel: mat('#d5d9de', 1, 0.2), pirinc: mat('#c99a35', 1, 0.28), kol: mat('#f2b200', 0.1, 0.45), siyah: mat('#1c1e21', 0.1, 0.6), krom: mat('#dfe3e8', 1, 0.15),
  cam: mat('#ffffff', 0, 0.05, { transparent: true, opacity: 0.18 }), pano: mat('#d9dcd6', 0.1, 0.55), conta: mat('#26292d', 0, 0.85), presostat: mat('#8a9097', 0.2, 0.5),
  yesil: mat('#2e9e5b', 0.1, 0.35), beyaz: mat('#f1f3f5', 0.1, 0.35), kirmizi: mat('#c62828', 0.1, 0.4), tel: mat('#b9c0c6', 0.8, 0.35), kasa: mat('#aab2ba', 0.75, 0.35)
})

function modelKur(model, ekleSahne, M) {
  // Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (acil stop ve kapak kolu zaten renkli, fark edilsin). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; hepsine siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }
  const sil = (r, h, s = 16, r2 = r) => new THREE.CylinderGeometry(r, r2, h, s)
  const dirsek = (p, r = 0.021, m = M.boru) => mesh(new THREE.SphereGeometry(r, 12, 10), m, p)
  // Küresel vana: gövde orijinde, akış ekseni z; kol üstte, boruya paralel (açık)
  function vana(x = 0, y = 0, z = 0) {
    const g = new THREE.Group(); g.position.set(x, y, z)
    g.add(mesh(new THREE.SphereGeometry(0.032, 16, 12), M.nikel))
    for (const z of [-0.036, 0.036]) g.add(mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.024, 6).rotateX(Math.PI / 2), M.nikel, [0, 0, z]))
    g.add(mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.03, 8), M.krom, [0, 0.04, 0]))
    g.add(mesh(yb(0.018, 0.01, 0.12, 0.004), M.kol, [0, 0.056, 0.045]))
    return g
  }
  // Üst ağız (nozul): gövdeden çıkan kısa boru + flanş; flanş üstü = TOP + h + 0.009
  const nozul = (x, z, r, h) => [mesh(sil(r, h + 0.06), M.boru, [x, TOP + h / 2 - 0.03, z]), mesh(sil(r * 1.7, 0.018, 20), M.boru, [x, TOP + h, z])]
  // Halka kesitli döndürme gövdesi (flanş, kilit halkası): [yarıçap, eksen boyu] noktaları
  const halka = noktalar => new THREE.LatheGeometry(noktalar.map(([a, b]) => new THREE.Vector2(a, b)), 64)
  // Daire çevresinde dişler (kama): r yarıçapında n adet kutu; d = eksen boyu, h = radyal, w = teğet
  const disler = (r, n, x, d, h, w, m, ofs = 0, cy = YC, cz = 0) => Array.from({ length: n }, (_, k) => { const t = ofs + k / n * Math.PI * 2; return mesh(yb(d, h, w, 0.006), m, [x, cy + r * Math.sin(t), cz + r * Math.cos(t)], [Math.PI / 2 - t, 0, 0]) })

  // ---- Gövde: paslanmaz silindir (önü açık) + bombeli arka uç, takviye halkaları, iç yüzey, ön flanş ----
  const L = XO - XA, XM = (XA + XO) / 2
  const bombe = Array.from({ length: 13 }, (_, i) => { const t = i / 12 * Math.PI / 2; return [R * Math.cos(t), -0.2 * Math.sin(t)] })
  ekle('govde', mesh(new THREE.CylinderGeometry(R, R, L, 56, 1, true), M.paslanmaz, [XM, YC, 0], XE), mesh(halka(bombe), M.paslanmaz, [XA, YC, 0], XL),
    mesh(halka([[R - 0.03, 0], [R + 0.08, 0], [R + 0.08, 0.1], [R - 0.03, 0.1], [R - 0.03, 0]]), M.flans, [XO - 0.1, YC, 0], XL))
  for (const x of [-0.95, -0.55, -0.15, 0.25]) ekle(null, mesh(new THREE.TorusGeometry(R + 0.004, 0.016, 6, 64), M.flans, [x, YC, 0], [0, Math.PI / 2, 0]))
  ekle(null, mesh(new THREE.CylinderGeometry(R - 0.012, R - 0.012, L, 56, 1, true), M.ic, [XM, YC, 0], XE),
    mesh(new THREE.CircleGeometry(R - 0.012, 48), M.icDip, [XA + 0.01, YC, 0], [0, Math.PI / 2, 0]))

  // ---- Kaide: iki boyuna kiriş + iki semer (gövdeyi saran yay kesitli) ----
  for (const z of [-0.36, 0.36]) ekle(null, mesh(yb(1.5, 0.06, 0.08, 0.01), M.ayak, [-0.28, 0.03, z]))
  const SR = R + 0.005, SW = 0.42, SY = Math.sqrt(SR * SR - SW * SW)
  const semer = new THREE.Shape().moveTo(-SW, 0.06).lineTo(SW, 0.06).lineTo(SW, YC - SY)
  semer.absarc(0, YC, SR, Math.atan2(-SY, SW), Math.atan2(-SY, -SW), true); semer.lineTo(-SW, 0.06)
  const semerGeo = new THREE.ExtrudeGeometry(semer, { depth: 0.12, bevelEnabled: false })
  for (const x of [-0.85, 0.3]) ekle(null, mesh(semerGeo, M.ayak, [x - 0.06, 0, 0], [0, Math.PI / 2, 0]))

  // ---- Kapak contası: ön flanş yüzündeki siyah conta ----
  ekle('conta', mesh(new THREE.TorusGeometry(R - 0.008, 0.012, 8, 64), M.conta, [XO + 0.004, YC, 0], [0, Math.PI / 2, 0]))

  // ---- Kapak kilit halkası: flanşı saran döner halka, iç kama dişleri, sarı çevirme kolu ----
  const kt = rad(50), kr = r => [XO - 0.04, YC + r * Math.sin(kt), r * Math.cos(kt)]
  ekle('kapak_kilidi', mesh(halka([[R + 0.08, 0], [R + 0.12, 0], [R + 0.12, 0.16], [R + 0.04, 0.16], [R + 0.04, 0.12], [R + 0.08, 0.12], [R + 0.08, 0]]), M.flans, [XO - 0.12, YC, 0], XL),
    ...disler(R + 0.035, 8, XO + 0.02, 0.04, 0.05, 0.09, M.flans, Math.PI / 8),
    cubuk(kr(R + 0.12), kr(R + 0.34), 0.014, M.kol), mesh(new THREE.SphereGeometry(0.026, 12, 10), M.siyah, kr(R + 0.35)))

  // ---- Kapak emniyet kilidi (basınç varken açılmaz): gövdeye braketli kutu, kilit halkasına giren pim, basınç hattı, gösterge ----
  ekle(null, mesh(yb(0.1, 0.05, 0.06, 0.006), M.ayak, [EX, YC, R + 0.02]))
  ekle('emniyet_kilidi', mesh(yb(0.12, 0.14, 0.09, 0.012), M.presostat, [EX, YC, R + 0.08]), mesh(yb(0.124, 0.03, 0.094, 0.008), M.siyah, [EX, YC + 0.075, R + 0.08]),
    cubuk([EX + 0.06, YC, R + 0.1], [XO - 0.115, YC, R + 0.1], 0.012, M.krom), mesh(sil(0.018, 0.02, 12), M.kol, [EX + 0.065, YC, R + 0.1], XE),
    mesh(sil(0.016, 0.01, 16), M.kol, [EX - 0.02, YC + 0.02, R + 0.127], ZE), cubuk([EX - 0.04, YC - 0.07, R + 0.06], [EX - 0.04, YC - 0.12, R + 0.06], 0.006, M.boru),
    cubuk([EX - 0.04, YC - 0.12, R + 0.06], [EX - 0.04, YC - 0.12, R - 0.02], 0.006, M.boru))

  // ---- Kapak (açık): menteşe pimi etrafında açılmış bombeli kapak, kenar dişleri, menteşe kolu, tutamak; gövdede menteşe braketleri ----
  const kapak = new THREE.Group()
  kapak.position.set(XO + 0.04, YC, -KZ)
  kapak.add(mesh(sil(R + 0.04, 0.05, 64), M.flans, [0, 0, KZ], XE),
    mesh(new THREE.SphereGeometry(R, 40, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.3, 1), M.paslanmaz, [0.025, 0, KZ], XL),
    mesh(new THREE.CircleGeometry(R - 0.03, 40), M.icDip, [-0.026, 0, KZ], [0, -Math.PI / 2, 0]),
    ...disler(R + 0.06, 8, 0, 0.05, 0.04, 0.09, M.flans, 0, 0, KZ),
    cubuk([0.02, 0, 0.02], [0.16, 0, KZ], 0.03, M.flans, true), mesh(sil(0.03, 0.62, 16), M.flans), mesh(sil(0.04, 0.03, 16), M.flans, [0, 0.31, 0]),
    ...[-0.13, 0.13].map(y => cubuk([0.12, y, KZ + 0.36], [0.18, y, KZ + 0.36], 0.01, M.krom)), cubuk([0.18, -0.14, KZ + 0.36], [0.18, 0.14, KZ + 0.36], 0.014, M.siyah))
  kapak.rotation.y = rad(KA)
  ekle('kapak', kapak, ...[-0.22, 0.22].map(dy => mesh(yb(0.12, 0.07, 0.12, 0.01), M.flans, [XO - 0.02, YC + dy, -(R + 0.12)])))

  // ---- İç ray ve araba: hazne tabanında iki ray (dayanaklı), raylarda tekerlekli tel araba + sterilizasyon kasaları (kapak ağzından kısmen dışarıda) ----
  const RY = YC - 0.36
  ekle('ic_ray', ...[-0.2, 0.2].flatMap(z => [mesh(yb(L + 0.08, 0.035, 0.03, 0.006), M.flans, [XM + 0.04, RY, z]), ...[-0.9, -0.4, 0.1, 0.5].map(x => mesh(yb(0.03, 0.09, 0.03, 0.005), M.flans, [x, RY - 0.06, z])),
    ...[0.2, 0.62].map(x => mesh(sil(0.03, 0.025, 14), M.siyah, [x, RY + 0.048, z], ZE))]),
    mesh(yb(0.62, 0.025, 0.5, 0.006), M.tel, [0.42, RY + 0.09, 0]),
    ...[0.13, 0.71].flatMap(x => [-0.24, 0.24].map(z => cubuk([x, RY + 0.1, z], [x, YC + 0.12, z], 0.01, M.tel))),
    ...[YC - 0.08, YC + 0.12].map(y => mesh(yb(0.6, 0.012, 0.48, 0.004), M.tel, [0.42, y, 0])),
    ...[[0.27, RY + 0.155], [0.56, RY + 0.155], [0.27, YC - 0.02], [0.56, YC - 0.02]].map(([x, y]) => mesh(yb(0.22, 0.1, 0.36, 0.012), M.kasa, [x, y, 0])),
    cubuk([0.74, YC - 0.05, -0.18], [0.74, YC - 0.05, 0.18], 0.01, M.siyah))

  // ---- Emniyet ventilleri (2 adet, yaylı): nozul, gövde, yan çıkış, kapak konisi, şapka, kaldırma kolu + kısa boşaltma borusu ----
  const ventil = x => [mesh(sil(0.06, 0.016, 20), M.dokum, [x, TOP + 0.075, 0]), mesh(sil(0.048, 0.1, 20), M.dokum, [x, TOP + 0.13, 0]),
    mesh(sil(0.035, 0.07, 16), M.dokum, [x, TOP + 0.13, -0.065], ZE), mesh(sil(0.06, 0.016, 20), M.dokum, [x, TOP + 0.13, -0.105], ZE),
    mesh(sil(0.028, 0.1, 18, 0.045), M.dokum, [x, TOP + 0.23, 0]), mesh(sil(0.022, 0.04, 12), M.dokum, [x, TOP + 0.3, 0]),
    mesh(yb(0.17, 0.014, 0.022, 0.005), M.dokum, [x + 0.06, TOP + 0.285, 0], [0, 0, -0.12]),
    cubuk([x, TOP + 0.13, -0.113], [x, TOP + 0.13, -0.16], 0.032, M.boru), dirsek([x, TOP + 0.13, -0.16], 0.036), cubuk([x, TOP + 0.13, -0.16], [x, TOP + 0.4, -0.16], 0.032, M.boru)]
  ekle(null, ...nozul(-0.9, 0, 0.035, 0.06), ...nozul(-0.65, 0, 0.035, 0.06))
  ekle('emniyet_ventili', ...ventil(-0.9), ...ventil(-0.65))

  // ---- Buhar giriş hattı: üst nozuldan çıkan boru, yatay kol, flanşlı buhar vanası (el çarkı), zemine inen besleme borusu ----
  const BZ = -0.75
  ekle(null, ...nozul(BX, 0, 0.03, 0.06))
  ekle('buhar_hatti', cubuk([BX, TOP + 0.07, 0], [BX, BY, 0], 0.03, M.boru), dirsek([BX, BY, 0], 0.034), cubuk([BX, BY, 0], [BX, BY, BZ], 0.03, M.boru), dirsek([BX, BY, BZ], 0.034),
    cubuk([BX, BY, BZ], [BX, 0.03, BZ], 0.03, M.boru), mesh(sil(0.06, 0.014, 16), M.boru, [BX, 0.007, BZ]),
    mesh(new THREE.SphereGeometry(0.055, 18, 12).scale(1, 0.85, 1), M.dokum, [BX, BY, VZ]), ...[-0.06, 0.06].map(d => mesh(sil(0.065, 0.016, 20), M.dokum, [BX, BY, VZ + d], ZE)),
    mesh(sil(0.025, 0.08, 16, 0.04), M.dokum, [BX, BY + 0.08, VZ]), mesh(sil(0.008, 0.08, 8), M.krom, [BX, BY + 0.15, VZ]),
    mesh(new THREE.TorusGeometry(0.06, 0.008, 8, 28), M.kol, [BX, BY + 0.18, VZ], [Math.PI / 2, 0, 0]), mesh(yb(0.12, 0.01, 0.012, 0.004), M.kol, [BX, BY + 0.18, VZ]),
    mesh(yb(0.012, 0.01, 0.12, 0.004), M.kol, [BX, BY + 0.18, VZ]))

  // ---- Manometre + termometre: üstte nozul, (manometrede sifon + musluk), kadranlar tuval dokulu ----
  function kadranDoku(ust, adim, birim, kirmizi, ibre) {
    return tuvalDoku(256, 256, (c, w) => {
      const m = w / 2, aci = v => rad(-135 + v / ust * 270)
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m, m, 126, 0, Math.PI * 2); c.fill()
      c.strokeStyle = '#1f2328'; c.lineCap = 'round'
      for (let k = 0; k <= ust / adim * 2; k++) {
        const v = k * adim / 2, a = aci(v), b = k % 2 === 0 ? 92 : 102
        c.lineWidth = k % 2 === 0 ? 5 : 2.5; c.beginPath(); c.moveTo(m + Math.sin(a) * b, m - Math.cos(a) * b); c.lineTo(m + Math.sin(a) * 114, m - Math.cos(a) * 114); c.stroke()
      }
      c.fillStyle = '#1f2328'; c.font = '700 22px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'
      for (let v = 0; v <= ust; v += adim) { const a = aci(v); c.fillText(v, m + Math.sin(a) * 70, m - Math.cos(a) * 70) }
      c.font = '600 20px Segoe UI, Arial'; c.fillText(birim, m, m + 52)
      if (kirmizi != null) { const k = aci(kirmizi); c.strokeStyle = '#d32f2f'; c.lineWidth = 9; c.beginPath(); c.moveTo(m + Math.sin(k) * 88, m - Math.cos(k) * 88); c.lineTo(m + Math.sin(k) * 122, m - Math.cos(k) * 122); c.stroke() }
      const n = aci(ibre); c.strokeStyle = '#1f2328'; c.lineWidth = 6; c.beginPath(); c.moveTo(m - Math.sin(n) * 16, m + Math.cos(n) * 16); c.lineTo(m + Math.sin(n) * 98, m - Math.cos(n) * 98); c.stroke()
      c.beginPath(); c.arc(m, m, 11, 0, Math.PI * 2); c.fill()
    })
  }
  const kadran = (x, doku) => [mesh(sil(0.014, 0.02, 6), M.pirinc, [x, TOP + 0.205, 0]), mesh(sil(0.085, 0.045, 32), M.siyah, [x, GY, 0], ZE),
    mesh(new THREE.TorusGeometry(0.083, 0.007, 8, 40), M.krom, [x, GY, 0.0235]), mesh(new THREE.CircleGeometry(0.078, 40), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.4 }), [x, GY, 0.0232])]
  ekle(null, ...nozul(MX, 0, 0.022, 0.04), mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 24), M.boru, [MX, TOP + 0.086, 0]), cubuk([MX, TOP + 0.116, 0], [MX, TOP + 0.2, 0], 0.008, M.boru),
    mesh(yb(0.03, 0.03, 0.03, 0.006), M.pirinc, [MX, TOP + 0.16, 0]), mesh(yb(0.05, 0.008, 0.01, 0.003), M.siyah, [MX + 0.03, TOP + 0.175, 0]),
    ...nozul(TX, 0, 0.022, 0.04), cubuk([TX, TOP + 0.05, 0], [TX, TOP + 0.2, 0], 0.009, M.krom),
    ...[MX, TX].map(x => mesh(new THREE.CircleGeometry(0.078, 40), M.cam, [x, GY, 0.026])))
  ekle('manometre', ...kadran(MX, kadranDoku(6, 1, 'bar', 4, 0)))
  ekle('termometre', ...kadran(TX, kadranDoku(200, 50, '°C', null, 24)))

  // ---- Vakum / tahliye hattı: gövde altından inen boru, yatay kol, küresel vana, zemine iniş ----
  ekle('tahliye_hatti', mesh(sil(0.04, 0.014, 16), M.boru, [DX, YC - R - 0.004, 0]), cubuk([DX, YC - R, 0], [DX, 0.18, 0], 0.022, M.boru), dirsek([DX, 0.18, 0], 0.026),
    cubuk([DX, 0.18, 0], [DX, 0.18, 0.7], 0.022, M.boru), dirsek([DX, 0.18, 0.7], 0.026), cubuk([DX, 0.18, 0.7], [DX, 0.03, 0.7], 0.022, M.boru),
    mesh(sil(0.045, 0.012, 16), M.boru, [DX, 0.006, 0.7]), vana(DX, 0.18, 0.42))

  // ---- Kondens tahliye: gövde altından inen boru, küresel vana, kondenstop (termodinamik, rakorlu), zemine iniş ----
  const KX = 0
  ekle(null, cubuk([KX, YC - R, 0], [KX, 0.2, 0], 0.016, M.boru), dirsek([KX, 0.2, 0], 0.02), cubuk([KX, 0.2, 0], [KX, 0.2, -0.6], 0.016, M.boru), dirsek([KX, 0.2, -0.6], 0.02),
    cubuk([KX, 0.2, -0.6], [KX, 0.03, -0.6], 0.016, M.boru), mesh(sil(0.04, 0.012, 16), M.boru, [KX, 0.006, -0.6]), vana(KX, 0.2, -0.14))
  ekle('kondenstop', ...[-0.37, -0.23].map(z => mesh(sil(0.026, 0.03, 6), M.dokum, [KX, 0.2, z], ZE)), mesh(sil(0.03, 0.12, 16), M.dokum, [KX, 0.2, -0.3], ZE),
    mesh(sil(0.044, 0.07, 20), M.dokum, [KX, 0.2, -0.3]), mesh(sil(0.036, 0.03, 6), M.dokum, [KX, 0.25, -0.3]))

  // ---- Kumanda panosu (zemine oturan dolap): kapı çizgisi, dokunmatik ekran, sinyal lambaları, anahtarlı seçici, kol ----
  const ekranDoku = tuvalDoku(256, 176, (c, w, h) => {
    c.fillStyle = '#1d2a33'; c.fillRect(0, 0, w, h)
    c.fillStyle = '#2c5d7c'; c.fillRect(0, 0, w, 30); c.fillStyle = '#ffffff'; c.font = '700 17px Segoe UI, Arial'; c.textAlign = 'left'; c.fillText('OTOKLAV OT-1', 10, 21)
    c.fillStyle = '#ffc107'; c.font = '800 24px Segoe UI, Arial'; c.fillText('KAPAK AÇIK', 10, 66)
    c.fillStyle = '#e8eef2'; c.font = '700 30px Segoe UI, Arial'; c.fillText('0,0 bar', 10, 110); c.fillText('24 °C', 140, 110)
    c.fillStyle = '#9fb3c1'; c.font = '600 16px Segoe UI, Arial'; c.fillText('Program: —   Hazır değil', 10, 150)
  })
  ekle('kumanda_panosu', mesh(yb(0.5, 0.06, 0.24, 0.01), M.ayak, [PX, 0.03, PZ]), mesh(yb(0.46, 1.0, 0.2, 0.015), M.pano, [PX, 0.56, PZ]),
    mesh(yb(0.42, 0.96, 0.004, 0.002), M.pano, [PX, 0.56, PZ + 0.101]), mesh(yb(0.24, 0.17, 0.01, 0.004), M.siyah, [PX - 0.07, 0.92, PZ + 0.104]),
    mesh(new THREE.PlaneGeometry(0.22, 0.152), new THREE.MeshStandardMaterial({ map: ekranDoku, roughness: 0.3 }), [PX - 0.07, 0.92, PZ + 0.11]),
    ...[[-0.15, M.yesil], [-0.09, M.beyaz], [-0.03, M.kol]].map(([dx, m]) => mesh(sil(0.016, 0.014, 16), m, [PX + dx, 0.76, PZ + 0.107], ZE)),
    mesh(sil(0.02, 0.016, 16), M.krom, [PX + 0.08, 0.76, PZ + 0.107], ZE), mesh(yb(0.03, 0.008, 0.01, 0.003), M.siyah, [PX + 0.08, 0.76, PZ + 0.117]),
    mesh(yb(0.015, 0.09, 0.02, 0.005), M.siyah, [PX + 0.19, 0.6, PZ + 0.11]), ...[0.2, 0.24, 0.28].map(y => mesh(yb(0.2, 0.012, 0.004, 0.002), M.ayak, [PX, y, PZ + 0.103])))

  // ---- Acil stop: panonun sağ üstünde sarı plaka üzerinde kırmızı mantar buton ----
  ekle('acil_stop', mesh(sil(0.045, 0.006, 28), M.kol, [PX + 0.14, 0.95, PZ + 0.105], ZE), mesh(sil(0.022, 0.025, 16), M.siyah, [PX + 0.14, 0.95, PZ + 0.12], ZE),
    mesh(sil(0.034, 0.012, 24), M.kirmizi, [PX + 0.14, 0.95, PZ + 0.135], ZE),
    mesh(new THREE.SphereGeometry(0.034, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.45, 1), M.kirmizi, [PX + 0.14, 0.95, PZ + 0.141], [Math.PI / 2, 0, 0]))

  // ---- İsim plakası (gövde sağ yanında braketli metal plaka, tuval) ----
  const plakaDoku = tuvalDoku(320, 200, (c, w, h) => {
    c.fillStyle = '#cdd2d7'; c.fillRect(0, 0, w, h); c.strokeStyle = '#4a4f55'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
    for (const [x, y] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { c.fillStyle = '#7b8189'; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill() }
    c.fillStyle = '#22272b'; c.textAlign = 'center'; c.font = '800 24px Segoe UI, Arial'; c.fillText('OTOKLAV', w / 2, 44)
    c.fillRect(30, 56, w - 60, 2)
    c.font = '800 32px Segoe UI, Arial'; c.fillText('PS 4 bar · TS 150 °C', w / 2, 100)
    c.font = '600 19px Segoe UI, Arial'; c.fillText('V 2,4 m³ · Ø 1000 mm', w / 2, 138); c.fillText('Seri no OT-2020-0118 · 2020', w / 2, 168)
  })
  ekle(null, mesh(yb(0.02, 0.14, 0.03, 0.004), M.flans, [IX - 0.08, YC, R + 0.005]), mesh(yb(0.02, 0.14, 0.03, 0.004), M.flans, [IX + 0.08, YC, R + 0.005]))
  ekle('isim_plakasi', mesh(yb(0.22, 0.14, 0.006, 0.003), M.krom, [IX, YC, R + 0.023]),
    mesh(new THREE.PlaneGeometry(0.212, 0.132), new THREE.MeshStandardMaterial({ map: plakaDoku, roughness: 0.45, metalness: 0.4 }), [IX, YC, R + 0.0265]))

  // ---- Periyodik kontrol etiketi: gövde sağ yanında yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.055, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [-0.8, YC, R + 0.004]))
}

export default {
  ADLAR: MODEL_PARCALARI.otoklav, NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.6, platform: { r: [1.95, 1.98], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
