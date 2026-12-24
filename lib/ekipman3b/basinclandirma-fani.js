// Merdiven basınçlandırma fanı (hücreli santrifüj taze hava fanı; TS EN 12101-6) 3B bulgu görünümü (sahne: sahne.js).
// Model: solda fan hücresi (emiş panjuru -x yüzünde, ön kapağı saydam), sağda merdiven yuvası duvarı: kanal ve menfez, tahliye damperi,
// fark basınç sensörü, kumanda panosu. x = sağa, y yukarı, z öne; ölçüler metre.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const X0 = -1.2, X1 = -0.05, Y0 = 0.22, Y1 = 1.18, Z = 0.45 // fan hücresi
const SX = -0.55, SY = 0.66 // çark ekseni (z boyunca)
const MX = -0.95, MY = 0.42 // motor ekseni
const KZ = 0.31 // kayış düzlemi
const DZ = -0.3 // duvarın ön yüzü
const TX = 1.42, TY = 1.72 // tahliye damperi
const PX = 1.42, PY = 0.78 // kumanda panosu
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde)
const NOKTA = {
  govde: [-0.75, Y1 + 0.01, 0.2], emis_panjuru: [X0 - 0.05, 0.85, 0.15], duman_dedektoru: [-0.98, Y1 + 0.13, 0.05], fan_carki: [SX + 0.12, SY + 0.12, 0.2], motor: [MX - 0.04, MY + 0.09, 0.1],
  kayis: [-0.74, 0.56, KZ + 0.02], esnek_baglanti: [0.02, 0.9, 0.215], kanal: [0.6, 1.25, 0.18], ufleme_menfezi: [0.6, 1.75, 0.2], fark_basinc_sensoru: [1.08, 1.24, DZ + 0.075],
  tahliye_damperi: [TX, TY, DZ + 0.06], kumanda_panosu: [PX - 0.12, PY + 0.12, DZ + 0.17], hiz_kontrol: [1.83, 0.86, DZ + 0.14], bakim_salteri: [-0.2, 0.92, Z + 0.08], titresim_takozu: [-1.1, 0.08, 0.42],
  topraklama: [-1.32, 0.06, 0.3], kimlik_etiketi: [-0.2, 0.66, Z + 0.012], pk_etiketi: [-0.2, 0.44, Z + 0.012]
}
// Tek yöne bakan parçalar (kamera yüzün gerisindeyse nokta soluk); ötekiler her açıdan görünür
const ON = [0, 0, 1]
const YON = { emis_panjuru: [-1, 0, 0], ufleme_menfezi: ON, fark_basinc_sensoru: ON, tahliye_damperi: ON, kumanda_panosu: ON, hiz_kontrol: ON, bakim_salteri: ON, kimlik_etiketi: ON, pk_etiketi: ON, kayis: ON, fan_carki: ON, motor: ON }
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı) ----
const CIZIM = {
  govde: `<rect class="cz dolu" x="10" y="20" width="80" height="58" rx="3"/><path class="cz" d="M50 20V78"/><rect class="cz koyu" x="42" y="44" width="5" height="14" rx="2"/><rect class="cz koyu" x="53" y="44" width="5" height="14" rx="2"/><path class="cz koyu" d="M16 78h10v8H16ZM74 78h10v8H74Z"/>
    <path class="kus" d="M50 20L58 78" stroke-width="3.4"/><path class="kus" d="M64 34q8-4 14 0M64 44q8-4 14 0"/>`,
  emis_panjuru: `<rect class="cz dolu" x="14" y="12" width="72" height="76" rx="3"/>${[24, 36, 48, 60, 72].map(y => `<path class="cz koyu" d="M20 ${y}L80 ${y - 4}V${y + 2}L20 ${y + 6}Z"/>`).join('')}
    <path class="kus" d="M28 30q8 10 16 2t14 6 14-4M30 62q10 8 20 0t22 2"/><circle class="kus dolu" cx="40" cy="48" r="3"/><circle class="kus dolu" cx="60" cy="52" r="2.4"/>`,
  duman_dedektoru: `<path class="cz dolu" d="M6 60H94V74H6Z"/><rect class="cz koyu" x="40" y="54" width="20" height="8"/><path class="cz dolu" d="M22 54Q22 30 50 30Q78 30 78 54Z"/><path class="cz ince" d="M30 46H70"/><circle cx="50" cy="38" r="3" fill="#d32f2f"/>
    <path class="kus" d="M30 20q6-5 0-12M50 20q6-5 0-12M70 20q6-5 0-12"/><path class="kus" d="M44 78l12 12M56 78l-12 12"/>`,
  fan_carki: `<path class="cz dolu" d="M92 14H48A36 36 0 1 0 84 52V44H92Z"/><circle class="cz ak" cx="48" cy="50" r="22"/>${Array.from({ length: 12 }, (_, i) => `<path class="cz" d="M48 30q4 4 3 9" transform="rotate(${i * 30} 48 50)"/>`).join('')}<circle class="cz koyu" cx="48" cy="50" r="6"/>
    <path class="kus" d="M34 62L40 68M30 56L38 58M42 70L44 64" stroke-width="3.4"/><path class="kus" d="M12 74A44 44 0 0 0 34 90"/>`,
  motor: `<rect class="cz dolu" x="16" y="32" width="54" height="38" rx="5"/><path class="cz ince" d="M22 40H64M22 48H64M22 56H64M22 63H64"/><rect class="cz koyu" x="34" y="20" width="20" height="12" rx="2"/><path class="cz" d="M70 51H92" stroke-width="5"/><path class="cz koyu" d="M22 70h12v10H22ZM52 70h12v10H52Z"/>
    <path class="kus" d="M26 24q4-5 0-10M62 24q4-5 0-10"/><path class="kus" d="M78 40V34M78 68V62M86 42V36M86 66V60"/>`,
  kayis: `<circle class="cz dolu" cx="66" cy="40" r="24"/><circle class="cz koyu" cx="66" cy="40" r="5"/><circle class="cz dolu" cx="22" cy="68" r="12"/><circle class="cz koyu" cx="22" cy="68" r="4"/><path class="cz" d="M15 58L52 20" stroke-width="4"/>
    <path class="kus" d="M27 79Q46 84 50 74T78 61" stroke-width="3.4"/><path class="kus" d="M32 38l8 4M38 32l7 5"/>`,
  esnek_baglanti: `<rect class="cz dolu" x="4" y="22" width="22" height="56"/><rect class="cz dolu" x="74" y="22" width="22" height="56"/><path class="cz koyu" d="M26 20l8 5 8-5 8 5 8-5 8 5 8-5V80l-8-5-8 5-8-5-8 5-8-5-8 5Z"/><path class="kus" d="M42 34L50 42L44 50L56 60L50 68"/><path class="kus" d="M58 36l6 6"/>`,
  kanal: `<path class="cz dolu" d="M6 62H50V8H84V94H6Z"/><path class="cz koyu" d="M44 34H90V41H44ZM24 58H31V98H24Z"/><path class="kus" d="M90 34q8-4 6-12M90 41q8 4 6 12M42 36q-8-2-10-10"/><path class="kus" d="M56 60l8 8-6 6 8 8"/>`,
  ufleme_menfezi: `<rect class="cz dolu" x="10" y="20" width="80" height="60" rx="3"/>${[32, 42, 52, 62].map(y => `<path class="cz" d="M20 ${y}H80" stroke-width="3.4"/>`).join('')}<path class="cz ince" d="M35 26V74M50 26V74M65 26V74"/><path class="kus" d="M26 28H74V70H26Z" stroke-dasharray="4 3"/><path class="kus" d="M36 38L64 62M64 38L36 62"/>`,
  fark_basinc_sensoru: `<rect class="cz dolu" x="22" y="16" width="56" height="44" rx="4"/><rect class="cz ak" x="30" y="24" width="40" height="18" rx="2"/><text class="olcu k" x="50" y="37">0 Pa</text><path class="cz koyu" d="M34 60h8v8h-8ZM58 60h8v8h-8Z"/><path class="cz" d="M38 68Q38 86 16 90" stroke-width="3.4"/>
    <path class="kus" d="M62 72Q62 80 68 84M74 88Q80 92 90 90"/><path class="kus" d="M66 78l10 4"/>`,
  tahliye_damperi: `<rect class="cz dolu" x="12" y="14" width="66" height="72" rx="2"/>${[26, 44, 62].map(y => `<path class="cz koyu" d="M18 ${y}H72L68 ${y + 14}H22Z"/>`).join('')}<path class="cz" d="M78 50H92V66"/><circle class="cz koyu" cx="92" cy="70" r="6"/><path class="kus" d="M22 40L46 34L70 42M34 30l8 8"/><path class="kus" d="M84 34l10 10M94 34l-10 10"/>`,
  kumanda_panosu: `<rect class="cz dolu" x="20" y="8" width="60" height="84" rx="4"/><circle cx="34" cy="26" r="5" fill="#2e7d32"/><circle cx="50" cy="26" r="5" fill="#f2b200"/><circle class="kus dolu" cx="66" cy="26" r="5"/><path class="kus" d="M60 14l-3-5M72 14l3-5M66 13V7"/><circle class="cz koyu" cx="50" cy="52" r="10"/><path class="kus" d="M50 52L42 44" stroke-width="3.4"/>
    <text class="olcu k" x="32" y="46">M</text><text class="olcu" x="68" y="46">O</text><path class="cz ince" d="M32 74H68M32 82H60"/>`,
  hiz_kontrol: `<rect class="cz dolu" x="24" y="10" width="52" height="80" rx="4"/><rect class="cz ak" x="32" y="20" width="36" height="20" rx="2"/><text class="olcu k" x="50" y="34">HATA</text><circle class="cz koyu" cx="50" cy="54" r="7"/><path class="cz ince" d="M32 70H68M32 76H68M32 82H68"/><path class="kus" d="M10 34L20 44L12 50L20 60"/>`,
  bakim_salteri: `<rect class="cz dolu" x="24" y="14" width="52" height="68" rx="5"/><circle class="cz" cx="50" cy="44" r="20" fill="#f2b200"/><rect x="30" y="39" width="40" height="10" rx="4" fill="#b71c1c" stroke="#2b2f34" stroke-width="1.6"/><text class="olcu" x="50" y="76">0 / I</text><path class="kus" d="M80 60v-6a6 6 0 0 1 12 0v6M78 60h16v13H78Z" stroke-dasharray="3 2"/>`,
  titresim_takozu: `<rect class="cz koyu" x="18" y="16" width="64" height="12" rx="2"/><path class="cz dolu" d="M28 28H72Q64 50 72 72H28Q36 50 28 28Z"/><rect class="cz koyu" x="18" y="72" width="64" height="12" rx="2"/><path class="kus" d="M34 40L44 48L38 54L50 62M58 36L64 46"/>`,
  topraklama: `<rect class="cz koyu" x="40" y="8" width="20" height="8"/><path class="cz" d="M50 16V52M30 52H70M36 62H64M43 72H57"/><path class="kus" d="M14 24Q28 44 44 36" stroke-dasharray="4 3"/><path class="kus" d="M68 78l12 12M80 78l-12 12"/>`,
  kimlik_etiketi: `<rect class="cz ak" x="12" y="22" width="76" height="56" rx="4"/><path class="cz koyu" d="M12 26Q12 22 16 22H84Q88 22 88 26V36H12Z"/><path class="cz ince" d="M20 46H60M20 56H76M20 66H50"/><path class="kus" d="M24 42L74 74M30 72L78 44" stroke-dasharray="4 3"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (açık mavi-gri hücre, alüminyum profil, mavi çark gövdesi; egzoz fanından ayrışsın) ----
const malzemeler = mat => ({
  duvar: mat('#e6e3da', 0, 0.9), panel: mat('#b9cbd8', 0.25, 0.5), profil: mat('#dfe3e6', 0.8, 0.3), sac: mat('#c9ced3', 0.65, 0.4), flans: mat('#7d858d', 0.6, 0.42), siyah: mat('#1c1e21', 0.1, 0.6),
  cam: mat('#cfe4f2', 0.1, 0.1, { transparent: true, opacity: 0.16, depthWrite: false }), salyangoz: mat('#2f6f9f', 0.3, 0.42, { side: THREE.DoubleSide }), cark: mat('#d9dde1', 0.8, 0.3), motor: mat('#56606a', 0.35, 0.45),
  kasnak: mat('#8a9097', 0.7, 0.35), kayis: mat('#22252a', 0, 0.75), esnek: mat('#3a3f45', 0, 0.9), cinko: mat('#b9bfc6', 0.9, 0.3), kutu: mat('#e4e7ea', 0.15, 0.5), sari: mat('#f2b200', 0.1, 0.45), lastik: mat('#26292d', 0, 0.9),
  kirmizi: mat('#c62828', 0.1, 0.4, { emissive: '#010000' }), mavi: mat('#1f6fc2', 0.05, 0.45), bakir: mat('#c27a3a', 1, 0.3), bosluk: mat('#33383d', 0, 0.95), yesil: mat('#2e9d3a', 0, 0.3, { emissive: '#1b7a28', emissiveIntensity: 0.6 }), sasi: mat('#39404a', 0.45, 0.5)
})

const ys = (r, y0, y1, x, z, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, y1 - y0, n), m, [x, (y0 + y1) / 2, z])
const zs = (r, z0, z1, x, y, m, n = 20) => mesh(new THREE.CylinderGeometry(r, r, z1 - z0, n).rotateX(Math.PI / 2), m, [x, y, (z0 + z1) / 2])
const kutu = (w, h, d, m, p, don) => mesh(yb(w, h, d, Math.min(0.012, Math.min(w, h, d) * 0.3)), m, p, don)
const hat = (r, m, ...n) => n.slice(1).flatMap((p, i) => [cubuk(n[i], p, r, m), ...(i < n.length - 2 ? [mesh(new THREE.SphereGeometry(r * 1.15, 12, 8), m, p)] : [])])
const egri = (n, r, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n.map(p => V(...p))), 32, r, 8), m)
const levha = (w, h, doku, p) => mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.55 }), p)
// Yazılı yüz: satirlar = [yazı, x, y, yazı tipi, renk]
const yazili = (w, h, zemin, satirlar, ek) => tuvalDoku(w, h, c => {
  c.fillStyle = zemin; c.fillRect(0, 0, w, h); ek?.(c, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'
  for (const [t, x, y, tip, renk = '#1f2328'] of satirlar) { c.fillStyle = renk; c.font = `${tip} Segoe UI, Arial`; c.fillText(t, x, y) }
})

function modelKur(model, ekle, M) {
  const xo = (X0 + X1) / 2, yo = (Y0 + Y1) / 2, w = X1 - X0, h = Y1 - Y0

  // ---- Fan hücresi: alüminyum köşe profilleri, dolu paneller; ön kapağın solu saydam, sağı dolu ----
  const cer = []
  for (const y of [Y0, Y1]) for (const z of [-Z, Z]) cer.push(cubuk([X0, y, z], [X1, y, z], 0.022, M.profil, true))
  for (const x of [X0, X1]) { for (const z of [-Z, Z]) cer.push(cubuk([x, Y0, z], [x, Y1, z], 0.022, M.profil, true)); for (const y of [Y0, Y1]) cer.push(cubuk([x, y, -Z], [x, y, Z], 0.022, M.profil, true)) }
  ekle('govde', ...cer, cubuk([-0.37, Y0, Z], [-0.37, Y1, Z], 0.022, M.profil, true), kutu(w, 0.03, 2 * Z, M.panel, [xo, Y0, 0]), kutu(w, 0.03, 2 * Z, M.panel, [xo, Y1, 0]), kutu(w, h, 0.03, M.panel, [xo, yo, -Z]),
    kutu(0.31, h - 0.03, 0.026, M.panel, [-0.21, yo, Z - 0.005]), mesh(new THREE.PlaneGeometry(0.8, h), M.cam, [-0.785, yo, Z]),
    // sağ yüz: üfleme ağzı çevresinde dört parça
    kutu(0.026, 0.52, 2 * Z, M.panel, [X1, 0.48, 0]), kutu(0.026, 0.13, 2 * Z, M.panel, [X1, 1.115, 0]), ...[-0.335, 0.335].map(z => kutu(0.026, 0.32, 0.23, M.panel, [X1, 0.895, z])),
    ...[0.45, 0.95].map(y => kutu(0.03, 0.09, 0.03, M.siyah, [-0.41, y, Z + 0.02])), ...[0.42, 0.98].map(y => kutu(0.035, 0.07, 0.02, M.siyah, [X0 + 0.03, y, Z + 0.018])))

  // ---- Emiş panjuru: yağmur kanatları ve arkasında kuş teli ----
  const pan = [...[-1, 1].map(s => kutu(0.07, h - 0.05, 0.03, M.profil, [X0 - 0.025, yo, s * (Z - 0.04)])), ...[Y0 + 0.035, Y1 - 0.035].map(y => kutu(0.07, 0.03, 2 * Z - 0.08, M.profil, [X0 - 0.025, y, 0]))]
  for (let y = Y0 + 0.1; y < Y1 - 0.06; y += 0.085) pan.push(kutu(0.085, 0.008, 2 * Z - 0.1, M.profil, [X0 - 0.025, y, 0], [0, 0, rad(40)]))
  for (let i = -6; i <= 6; i++) pan.push(cubuk([X0 + 0.02, Y0 + 0.03, i * 0.063], [X0 + 0.02, Y1 - 0.03, i * 0.063], 0.0025, M.cinko))
  ekle('emis_panjuru', ...pan)

  // ---- Emiş duman dedektörü: hücre tavanında, örnekleme borusu içeri iner ----
  ekle('duman_dedektoru', kutu(0.2, 0.08, 0.14, M.kutu, [-0.98, Y1 + 0.055, 0.05]), mesh(new THREE.CylinderGeometry(0.045, 0.058, 0.035, 28), M.kutu, [-0.98, Y1 + 0.112, 0.05]), ys(0.03, Y1 + 0.13, Y1 + 0.14, -0.98, 0.05, M.siyah, 20),
    mesh(new THREE.SphereGeometry(0.007, 10, 8), M.kirmizi, [-0.92, Y1 + 0.1, 0.1]), ys(0.012, Y0 + 0.3, Y1, -1.1, 0.05, M.cinko, 10), ys(0.012, Y1, Y1 + 0.04, -1.06, 0.05, M.cinko, 10))

  // ---- Santrifüj fan: salyangoz gövde (üfleme sağa), iki yandan emişli öne eğik kanatlı çark ----
  const s = new THREE.Shape(), n = 48, D = 0.2 // D: gövdenin yarı eni (z)
  for (let i = 0; i <= n; i++) { const a = rad(20 - i / n * 290), r = 0.265 + 0.095 * i / n; i ? s.lineTo(r * Math.cos(a), r * Math.sin(a)) : s.moveTo(r * Math.cos(a), r * Math.sin(a)) }
  s.lineTo(X1 - SX, 0.36); s.lineTo(X1 - SX, 0.0906); s.closePath()
  const yan = s.clone(); yan.holes.push(new THREE.Path().absarc(0, 0, 0.2, 0, Math.PI * 2, true))
  const nok = s.getPoints(), govde = []
  for (const z of [-D, D - 0.006]) govde.push(mesh(new THREE.ExtrudeGeometry(yan, { depth: 0.006, bevelEnabled: false, curveSegments: 40 }), M.salyangoz, [SX, SY, z]), mesh(new THREE.TorusGeometry(0.2, 0.012, 8, 48), M.salyangoz, [SX, SY, z + 0.003]))
  for (let i = 0; i <= n; i++) { // sırt sacı: spiral boyunca şeritler + üst düz sac
    const [a, b] = [nok[i], nok[i + 1]], L = Math.hypot(b.x - a.x, b.y - a.y)
    govde.push(mesh(new THREE.BoxGeometry(L + 0.004, 0.006, 2 * D), M.salyangoz, [SX + (a.x + b.x) / 2, SY + (a.y + b.y) / 2, 0], [0, 0, Math.atan2(b.y - a.y, b.x - a.x)]))
  }
  const alt = [nok[0].x, nok[0].y]
  govde.push(kutu(X1 - SX - alt[0], 0.006, 2 * D, M.salyangoz, [SX + (alt[0] + X1 - SX) / 2, SY + alt[1], 0]))
  const cark = [...[-0.17, 0, 0.17].map(z => mesh(new THREE.TorusGeometry(0.19, 0.007, 6, 48), M.cark, [SX, SY, z])), mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.008, 40).rotateX(Math.PI / 2), M.cark, [SX, SY, 0]), zs(0.045, -0.06, 0.06, SX, SY, M.kasnak, 24)]
  for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; cark.push(mesh(new THREE.BoxGeometry(0.032, 0.004, 0.34), M.cark, [SX + 0.178 * Math.cos(a), SY + 0.178 * Math.sin(a), 0], [0, 0, a + 0.6])) }
  ekle('fan_carki', ...govde, ...cark)
  // mil, yataklar ve taşıyıcı ayaklar
  ekle(null, zs(0.016, -0.28, KZ + 0.03, SX, SY, M.cinko, 14))
  for (const z of [-0.25, 0.25]) ekle(null, kutu(0.09, 0.07, 0.035, M.kasnak, [SX, SY, z]), kutu(0.035, 0.03, 0.025, M.sasi, [SX, SY - 0.045, z]), ...[-0.24, 0.24].map(d => cubuk([SX + d * 0.15, SY - 0.05, z], [SX + d, Y0 + 0.05, z], 0.012, M.sasi, true)))
  for (const z of [-0.25, 0.25]) ekle(null, kutu(0.98, 0.04, 0.04, M.sasi, [-0.62, Y0 + 0.035, z]))

  // ---- Motor: gergi kızağı üstünde; iki kasnak ve kayış ----
  const mo = [zs(0.095, -0.13, 0.2, MX, MY, M.motor, 32), zs(0.1, 0.18, 0.21, MX, MY, M.motor, 32), zs(0.09, -0.18, -0.13, MX, MY, M.kasnak, 32), kutu(0.1, 0.05, 0.1, M.motor, [MX, MY + 0.115, 0.03]), ...[-0.06, 0.06].map(d => kutu(0.04, 0.06, 0.24, M.motor, [MX + d, MY - 0.09, 0.03]))]
  for (let i = 0; i < 18; i++) { const a = i * 20; if (a < 220 || a > 320) mo.push(kutu(0.022, 0.007, 0.28, M.motor, [MX + 0.1 * Math.cos(rad(a)), MY + 0.1 * Math.sin(rad(a)), 0.03], [0, 0, rad(a)])) }
  ekle('motor', ...mo)
  ekle(null, zs(0.014, 0.2, KZ + 0.02, MX, MY, M.cinko, 14), kutu(0.24, 0.025, 0.56, M.sasi, [MX, Y0 + 0.067, 0]))
  const dx = SX - MX, dy = SY - MY, L = Math.hypot(dx, dy), t = Math.atan2(dy, dx), R1 = 0.055, R2 = 0.12, fi = Math.acos((R1 - R2) / L)
  const kay = [zs(R2, KZ - 0.016, KZ + 0.016, SX, SY, M.kasnak, 40), zs(0.035, KZ, KZ + 0.026, SX, SY, M.siyah, 24), zs(R1, KZ - 0.016, KZ + 0.016, MX, MY, M.kasnak, 32), zs(0.022, KZ, KZ + 0.026, MX, MY, M.siyah, 20)]
  for (const y of [1, -1]) { // dış teğetler + kasnak üstündeki yaylar
    const a = t + y * fi, p = (x, y2, r) => [x + r * Math.cos(a), y2 + r * Math.sin(a), KZ]
    kay.push(cubuk(p(MX, MY, R1 + 0.004), p(SX, SY, R2 + 0.004), 0.011, M.kayis))
  }
  const yay = (x, y, r, a0, aci) => mesh(new THREE.TorusGeometry(r, 0.011, 8, 40, aci), M.kayis, [x, y, KZ], [0, 0, a0])
  kay.push(yay(SX, SY, R2 + 0.004, t - fi, 2 * fi), yay(MX, MY, R1 + 0.004, t + fi, 2 * Math.PI - 2 * fi))
  ekle('kayis', ...kay)

  // ---- Titreşim takozları: hücre ayaklarının altında lastik ----
  for (const x of [X0 + 0.1, X1 - 0.1]) for (const z of [-0.36, 0.36]) ekle('titresim_takozu', kutu(0.13, 0.014, 0.12, M.cinko, [x, 0.007, z]), mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.1, 24), M.lastik, [x, 0.064, z]), kutu(0.11, 0.014, 0.1, M.cinko, [x, 0.121, z]))
  ekle(null, ...[-0.36, 0.36].map(z => kutu(w, 0.08, 0.05, M.sasi, [xo, 0.168, z])))

  // ---- Esnek bağlantı, yatay kanal, düşey kanal ve üfleme menfezi ----
  const CY = 0.885, CH = 0.29, CW = 0.41, RX = 0.6
  for (let i = 0; i < 5; i++) ekle('esnek_baglanti', kutu(0.03, CH + (i % 2 ? 0 : 0.035), CW + (i % 2 ? 0 : 0.035), M.esnek, [X1 + 0.028 + i * 0.027, CY, 0]))
  ekle('kanal', kutu(0.02, CH + 0.07, CW + 0.07, M.flans, [0.13, CY, 0]), kutu(0.3, CH, CW, M.sac, [0.28, CY, 0]), kutu(0.36, 1.36, CW, M.sac, [RX, 1.42, 0]), ...[1.1, 2.08].map(y => kutu(0.43, 0.02, CW + 0.07, M.flans, [RX, y, 0])),
    ...[0.96, 1.3].map(y => kutu(0.02, 0.02, 0.1, M.flans, [RX + 0.17, y, -0.25])))
  ekle(null, ...[-0.12, 0.12].map(d => cubuk([RX + d, 0.012, 0], [RX + d, 0.75, 0], 0.018, M.sasi, true)), kutu(0.36, 0.012, 0.2, M.sasi, [RX, 0.006, 0]))
  const mz = CW / 2, my = 1.75, men = [kutu(0.34, 0.46, 0.016, M.profil, [RX, my, mz + 0.004]), kutu(0.28, 0.4, 0.004, M.bosluk, [RX, my, mz + 0.012])]
  for (let i = 0; i < 9; i++) men.push(kutu(0.28, 0.006, 0.03, M.profil, [RX, my - 0.176 + i * 0.044, mz + 0.022], [rad(28), 0, 0]))
  men.push(...[-0.07, 0, 0.07].map(d => kutu(0.006, 0.4, 0.012, M.profil, [RX + d, my, mz + 0.018])))
  ekle('ufleme_menfezi', ...men)
  const ok = yazili(320, 130, '#ffffff', [['TAZE HAVA', 160, 26, '800 28px', '#1565c0']], c => { c.fillStyle = '#1565c0'; c.beginPath(); for (const [x, y] of [[30, 70], [210, 70], [210, 48], [292, 86], [210, 124], [210, 102], [30, 102]]) c.lineTo(x, y); c.fill() })
  ekle(null, levha(0.22, 0.09, ok, [0.29, CY, CW / 2 + 0.003]))

  // ---- Merdiven yuvası duvarı: tek yüzlü (arkadan bakınca görünmez), kenarları ince çerçeve ----
  const [D0, D1, DH] = [0.3, 2.02, 2.3]
  ekle(null, mesh(new THREE.PlaneGeometry(D1 - D0, DH), M.duvar, [(D0 + D1) / 2, DH / 2, DZ]), ...[[D0, 0, D0, DH], [D0, DH, D1, DH], [D1, DH, D1, 0], [D0, 0.01, D1, 0.01]].map(([a, b, c, d]) => cubuk([a, b, DZ - 0.02], [c, d, DZ - 0.02], 0.02, M.duvar, true)))
  const kat = yazili(320, 110, '#1b7a3d', [['YANGIN MERDİVENİ', 160, 38, '800 27px', '#ffffff'], ['Basınçlandırılmış alan', 160, 78, '600 24px', '#ffffff']])
  ekle(null, levha(0.38, 0.13, kat, [TX, 2.15, DZ + 0.004]))

  // ---- Basınç tahliye damperi: karşı ağırlıklı, kanatları hafif açık ----
  const DW = 0.56, DHH = 0.48, da = [kutu(DW, DHH, 0.006, M.bosluk, [TX, TY, DZ + 0.004]), ...[-1, 1].map(k => kutu(0.035, DHH + 0.07, 0.07, M.sac, [TX + k * (DW / 2 + 0.01), TY, DZ + 0.035])), ...[-1, 1].map(k => kutu(DW + 0.05, 0.035, 0.07, M.sac, [TX, TY + k * (DHH / 2 + 0.018), DZ + 0.035]))]
  for (let i = 0; i < 4; i++) da.push(kutu(DW - 0.03, 0.115, 0.007, M.cark, [TX, TY + 0.175 - i * 0.118, DZ + 0.052], [rad(-24), 0, 0]))
  da.push(cubuk([TX + 0.3, TY + 0.1, DZ + 0.04], [TX + 0.34, TY + 0.1, DZ + 0.04], 0.01, M.cinko), cubuk([TX + 0.335, TY + 0.1, DZ + 0.04], [TX + 0.335, TY - 0.05, DZ + 0.1], 0.008, M.cinko), zs(0.032, DZ + 0.08, DZ + 0.13, TX + 0.335, TY - 0.06, M.siyah, 24))
  ekle('tahliye_damperi', ...da)

  // ---- Fark basınç sensörü: ekranında 50 Pa; bir hortum duvarın öbür yanına, biri merdiven yuvasına ----
  const FX = 1.08, FY = 1.22
  const ekran = yazili(256, 192, '#e4e7ea', [['FARK BASINÇ', 128, 30, '800 28px'], ['50 Pa', 128, 104, '800 52px', '#0b3d1a']], c => { c.fillStyle = '#b9d7a8'; c.fillRect(34, 60, 188, 88) })
  ekle('fark_basinc_sensoru', kutu(0.18, 0.14, 0.06, M.kutu, [FX, FY, DZ + 0.031]), levha(0.165, 0.124, ekran, [FX, FY, DZ + 0.063]), ...[-0.04, 0.04].map(d => ys(0.009, FY - 0.095, FY - 0.065, FX + d, DZ + 0.035, M.cinko, 10)),
    egri([[FX - 0.04, FY - 0.09, DZ + 0.035], [FX - 0.045, FY - 0.2, DZ + 0.05], [FX - 0.08, FY - 0.27, DZ + 0.035], [FX - 0.1, FY - 0.28, DZ]], 0.007, M.mavi), egri([[FX + 0.04, FY - 0.09, DZ + 0.035], [FX + 0.045, FY - 0.2, DZ + 0.05], [FX + 0.06, FY - 0.3, DZ + 0.03], [FX + 0.06, FY - 0.36, DZ + 0.03]], 0.007, M.kirmizi),
    zs(0.018, DZ, DZ + 0.01, FX - 0.1, FY - 0.28, M.cinko, 16))

  // ---- Kumanda panosu: lambalar, otomatik / manuel anahtarı, acil stop ----
  const pano = yazili(300, 400, '#d5d9dd', [['BASINÇLANDIRMA', 150, 38, '800 25px', '#ffffff'], ['FAN PANOSU', 150, 66, '700 21px', '#ffffff'], ['ENERJİ', 65, 160, '700 17px'], ['ÇALIŞIYOR', 150, 160, '700 17px'], ['ARIZA', 235, 160, '700 17px'], ['MANUEL', 65, 212, '800 17px'], ['OTOMATİK', 236, 212, '800 17px'], ['ACİL STOP', 150, 372, '800 18px', '#b71c1c']],
    (c, w2, h2) => { c.strokeStyle = '#a5abb1'; c.lineWidth = 5; c.strokeRect(6, 6, w2 - 12, h2 - 12); c.fillStyle = '#1b5e8c'; c.fillRect(16, 16, w2 - 32, 70) })
  const P = 0.42 / 300, pz = DZ + 0.158, py = v => PY + (200 - v) * P, px = u => PX + (u - 150) * P
  const pa = [kutu(0.45, 0.59, 0.15, M.kutu, [PX, PY, DZ + 0.076]), levha(0.42, 0.56, pano, [PX, PY, pz - 0.005])]
  for (const [u, m] of [[65, M.kutu], [150, M.yesil], [235, M.kirmizi]]) pa.push(zs(0.022, pz - 0.006, pz + 0.004, px(u), py(124), M.siyah, 20), zs(0.016, pz, pz + 0.014, px(u), py(124), m, 20))
  pa.push(zs(0.03, pz - 0.006, pz + 0.004, PX, py(236), M.siyah, 24), kutu(0.014, 0.054, 0.02, M.kutu, [PX, py(236), pz + 0.012], [0, 0, -Math.PI / 4]), zs(0.045, pz - 0.006, pz, PX, py(318), M.sari, 28), zs(0.018, pz, pz + 0.02, PX, py(318), M.kirmizi, 16), zs(0.032, pz + 0.018, pz + 0.032, PX, py(318), M.kirmizi, 24))
  ekle('kumanda_panosu', ...pa)

  // ---- Hız kontrol cihazı (frekans konvertörü): ekran, ayar düğmesi, soğutma kanalları ----
  const hk = yazili(160, 300, '#3a4149', [['42.0 Hz', 80, 52, '800 27px', '#9ff0b0'], ['HIZ', 80, 178, '800 22px', '#ffffff'], ['KONTROL', 80, 204, '800 22px', '#ffffff']], c => { c.fillStyle = '#10261a'; c.fillRect(16, 24, 128, 56); c.fillStyle = '#23282e'; for (let i = 0; i < 5; i++) c.fillRect(20, 228 + i * 13, 120, 6) })
  ekle('hiz_kontrol', kutu(0.17, 0.32, 0.12, M.sasi, [1.83, PY + 0.02, DZ + 0.061]), levha(0.156, 0.3, hk, [1.83, PY + 0.02, DZ + 0.1225]), zs(0.02, DZ + 0.12, DZ + 0.14, 1.83, PY + 0.045, M.kutu, 20))

  // ---- Kablo boruları: sensör → pano, pano → hız kontrol, hız kontrol → bakım şalteri ----
  ekle(null, ...hat(0.009, M.siyah, [FX + 0.09, FY, DZ + 0.02], [PX - 0.1, FY, DZ + 0.02], [PX - 0.1, PY + 0.29, DZ + 0.02]), ...hat(0.011, M.siyah, [PX + 0.12, PY - 0.29, DZ + 0.03], [PX + 0.12, 0.36, DZ + 0.03], [1.8, 0.36, DZ + 0.03], [1.8, PY - 0.14, DZ + 0.03]),
    ...hat(0.012, M.siyah, [1.86, PY - 0.14, DZ + 0.03], [1.86, 0.1, DZ + 0.03], [0.16, 0.1, DZ + 0.03], [0.16, 0.1, Z + 0.03], [-0.1, 0.1, Z + 0.03], [-0.1, 0.92, Z + 0.03], [-0.13, 0.92, Z + 0.03]))

  // ---- Hücrenin sağ ön panelinde: bakım şalteri, etiket plakası, periyodik kontrol etiketi ----
  const EX = -0.21
  const sal = yazili(160, 190, '#dfe2e5', [['TAMİR-BAKIM', 80, 22, '800 18px'], ['ŞALTERİ', 80, 44, '800 20px'], ['I', 80, 70, '800 20px'], ['0', 142, 116, '800 20px']])
  ekle('bakim_salteri', kutu(0.15, 0.18, 0.07, M.kutu, [EX, 0.93, Z + 0.043]), levha(0.138, 0.165, sal, [EX, 0.93, Z + 0.0795]), zs(0.034, Z + 0.078, Z + 0.088, EX, 0.91, M.sari, 28), kutu(0.02, 0.062, 0.024, M.kirmizi, [EX, 0.91, Z + 0.1]))
  const kim = yazili(320, 230, '#eef0f2', [['BASINÇLANDIRMA FANI', 160, 28, '800 23px', '#ffffff'], ['Debi: 18.000 m³/h', 160, 86, '700 24px'], ['Basınç: 450 Pa', 160, 124, '700 24px'], ['Motor: 7,5 kW', 160, 162, '700 24px'], ['TS EN 12101-6', 160, 202, '600 21px']], (c, w2) => { c.fillStyle = '#1b5e8c'; c.fillRect(0, 0, w2, 56) })
  ekle('kimlik_etiketi', kutu(0.225, 0.165, 0.004, M.kutu, [EX, 0.68, Z + 0.0095]), levha(0.215, 0.155, kim, [EX, 0.68, Z + 0.0125]))
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.06, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [EX, 0.45, Z + 0.0105]))

  // ---- Topraklama: hücre şasisinden sarı-yeşil iletken, zeminde bakır bara ----
  const sy = tuvalDoku(64, 8, c => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#2e9d3a' : '#f2d000'; c.fillRect(i * 16, 0, 16, 8) } })
  sy.wrapS = THREE.RepeatWrapping; sy.repeat.set(10, 1)
  ekle('topraklama', cubuk([X0 - 0.012, 0.17, 0.36], [X0 + 0.004, 0.17, 0.36], 0.013, M.cinko), egri([[X0 - 0.01, 0.17, 0.36], [X0 - 0.06, 0.15, 0.34], [X0 - 0.11, 0.09, 0.31], [X0 - 0.12, 0.075, 0.28]], 0.009, new THREE.MeshStandardMaterial({ map: sy, roughness: 0.5 })),
    kutu(0.035, 0.022, 0.18, M.bakir, [X0 - 0.12, 0.06, 0.26]), ...[0.19, 0.33].map(z => ys(0.011, 0, 0.05, X0 - 0.12, z, M.siyah, 8)), ys(0.01, 0.07, 0.086, X0 - 0.12, 0.27, M.cinko, 6))
}

export default {
  ADLAR: MODEL_PARCALARI['basinclandirma-fani'], NOKTA, CIZIM, malzemeler, modelKur, arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam),
  golgeKutusu: 2.6, platform: { r: [1.8, 1.83], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' }
}
