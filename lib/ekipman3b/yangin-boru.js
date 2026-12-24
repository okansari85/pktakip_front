// Sprinkler / itfaiye hattı modellerinin ortak boru elemanları (sprinkler-vana-istasyonu, zon-kontrol-vanasi, itfaiye-su-verme-agzi, yangin-kolonu).
// yonlu() içindeki elemanlar yerel +y ekseninde çizilir (borunun ekseni ya da dışarı bakan yön), sonra istenen yöne çevrilir.
import * as THREE from 'three'
import { V, mesh, pkDoku, tuvalDoku, yb } from './yardimci'

export const rad = THREE.MathUtils.degToRad

export const malzemeler = mat => ({
  boru: mat('#b3231f', 0.3, 0.4, { side: THREE.DoubleSide }), dokum: mat('#a3191a', 0.3, 0.45), celik: mat('#3d4248', 0.45, 0.5), cinko: mat('#b9bfc6', 0.9, 0.3),
  krom: mat('#dfe3e8', 1, 0.15), pirinc: mat('#c99a35', 1, 0.28), alu: mat('#c9ced4', 0.9, 0.3), siyah: mat('#1c1e21', 0.1, 0.6), gri: mat('#8a9097', 0.2, 0.5),
  sari: mat('#f2b200', 0.1, 0.45), mavi: mat('#2f6fa8', 0.1, 0.45), beton: mat('#c2beb5', 0, 0.95), duvar: mat('#d9d5cb', 0, 0.95), beyaz: mat('#f3f3f0', 0.05, 0.6),
  galvaniz: mat('#aab0b6', 0.75, 0.42, { side: THREE.DoubleSide }), cam: mat('#dff1f7', 0, 0.05, { transparent: true, opacity: 0.35 })
})

// Kırmızı boyalı parça seçilince de fark edilsin: sahne.js ışımayı yalnız ışığı olan malzemede değiştirir, bu yüzden görünmeyecek kadar küçük ışık verilir
export const isikliEkle = sahneEkle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && !m.material.emissive.getHex()) m.material.emissive.set('#010000') })
  sahneEkle(ad, ...nesneler)
}

export function yonlu(p, yon, ...nesneler) {
  const g = new THREE.Group()
  g.position.set(...p)
  g.quaternion.setFromUnitVectors(V(0, 1, 0), V(...yon).normalize())
  g.add(...nesneler)
  return g
}
// Yerel y boyunca silindir; r = [alt, üst] verilirse koni
export function sil(r, y0, y1, m, n = 28) { const [a, b = a] = [].concat(r); return mesh(new THREE.CylinderGeometry(b, a, y1 - y0, n), m, [0, (y0 + y1) / 2, 0]) }
// İki nokta arasında boru
export const boru = (a, b, r, m, n = 28) => yonlu(a, b.map((v, i) => v - a[i]), sil(r, 0, V(...a).distanceTo(V(...b)), m, n))
// Noktalardan geçen, köşeleri kavis yarıçapıyla dönen boru (dirsekler dahil)
export function hat(noktalar, r, m, kavis = r * 1.8) {
  const n = noktalar.map(p => V(...p)), yol = new THREE.CurvePath()
  let bas = n[0]
  for (let i = 1; i < n.length - 1; i++) {
    const g = n[i].clone().add(n[i - 1].clone().sub(n[i]).setLength(kavis)), c = n[i].clone().add(n[i + 1].clone().sub(n[i]).setLength(kavis))
    yol.add(new THREE.LineCurve3(bas, g)); yol.add(new THREE.QuadraticBezierCurve3(g, n[i], c)); bas = c
  }
  yol.add(new THREE.LineCurve3(bas, n[n.length - 1]))
  return new THREE.Mesh(new THREE.TubeGeometry(yol, 24 * n.length, r, r > 0.03 ? 24 : 10), m)
}
// Cıvatalı flanş çifti (ortası p'de)
export function flans(p, yon, r, M, m = M.boru, kal = 0.036, adet = 8) {
  const g = [sil(r, -kal / 2, -0.0015, m, 36), sil(r - 0.006, -0.0015, 0.0015, M.siyah, 36), sil(r, 0.0015, kal / 2, m, 36)]
  for (let i = 0; i < adet; i++) {
    const a = (i + 0.5) / adet * Math.PI * 2
    g.push(mesh(new THREE.CylinderGeometry(0.0075, 0.0075, kal + 0.018, 6), M.cinko, [Math.cos(a) * (r - 0.016), 0, Math.sin(a) * (r - 0.016)]))
  }
  return yonlu(p, yon, ...g)
}
// Oluklu boru kaplini: iki yarım bilezik, iki yanda cıvatalı kulak
export const kaplin = (p, yon, r, M) => yonlu(p, yon, sil(r + 0.012, -0.024, 0.024, M.dokum), sil(r + 0.017, -0.012, 0.012, M.dokum),
  ...[-1, 1].flatMap(s => [mesh(yb(0.03, 0.034, 0.044, 0.005), M.dokum, [s * (r + 0.02), 0, 0]), mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.07, 6).rotateX(Math.PI / 2), M.cinko, [s * (r + 0.024), 0, 0])]))
// El çarkı (mili yerel y)
export function cark(r, m, kol = 4) {
  const g = [mesh(new THREE.TorusGeometry(r, r * 0.1, 8, 36).rotateX(Math.PI / 2), m), sil(r * 0.24, -0.008, 0.012, m, 16)]
  for (let i = 0; i < kol; i++) { const a = i / kol * Math.PI * 2; g.push(mesh(new THREE.CylinderGeometry(r * 0.075, r * 0.075, r, 8).rotateZ(Math.PI / 2), m, [Math.cos(a) * r / 2, 0, -Math.sin(a) * r / 2], [0, a, 0])) }
  return g
}
// Küresel vana: boru yerel y boyunca, kol yerel z'ye bakar (açıkken boruya paralel)
export function kuresel(p, yon, r, M, { acik = true, kol = M.sari } = {}) {
  const g = [sil(r * 1.55, -r * 1.5, r * 1.5, M.pirinc, 20), sil(r * 1.75, -r * 2.4, -r * 1.4, M.pirinc, 6), sil(r * 1.75, r * 1.4, r * 2.4, M.pirinc, 6),
    mesh(new THREE.CylinderGeometry(r * 0.5, r * 0.5, r * 1.4, 10).rotateX(Math.PI / 2), M.pirinc, [0, 0, r * 2])]
  const l = r * 6
  g.push(acik ? mesh(yb(r * 0.9, l, r * 0.35, r * 0.15), kol, [0, l / 2 - r * 0.6, r * 2.7]) : mesh(yb(l, r * 0.9, r * 0.35, r * 0.15), kol, [l / 2 - r * 0.6, 0, r * 2.7]))
  return yonlu(p, yon, ...g)
}
// Storz rakor ve kör kapağı (yerel y dışarı doğru)
const tirnak = (r, y, m) => [-1, 1].map(s => mesh(yb(0.02, 0.024, 0.022, 0.004), m, [s * (r + 0.004), y, 0]))
export const storz = (r, M) => [sil(r, 0, 0.032, M.alu, 32), sil(r * 0.86, 0.03, 0.04, M.siyah, 32), ...tirnak(r, 0.018, M.alu)]
export const korKapak = (r, M) => [sil(r * 0.98, 0.036, 0.058, M.alu, 32), sil([r * 0.9, r * 0.7], 0.058, 0.066, M.alu, 32), mesh(yb(r * 1.5, 0.018, 0.016, 0.005), M.alu, [0, 0.074, 0]), ...tirnak(r, 0.047, M.alu)]
// a → b arasında sarkan zincir
export function zincir(a, b, sarkma, M, adet = 14, r = 0.0075) {
  const A = V(...a), B = V(...b), O = A.clone().add(B).multiplyScalar(0.5); O.y -= sarkma * 2
  const egri = new THREE.QuadraticBezierCurve3(A, O, B)
  return Array.from({ length: adet + 1 }, (_, i) => {
    const t = egri.getTangentAt(i / adet), p = egri.getPointAt(i / adet)
    return yonlu([p.x, p.y, p.z], [t.x, t.y, t.z], mesh(new THREE.TorusGeometry(r, r * 0.27, 6, 12).scale(0.7, 1.25, 1), M.cinko, [0, 0, 0], [0, i % 2 ? Math.PI / 2 : 0, 0]))
  })
}
// Manometre: kadran merkezi p, yüzü +z'ye bakar; bağlantısı alttan
export function manometre(p, M, { r = 0.05, deger = 8, maks = 16 } = {}) {
  const kadran = tuvalDoku(256, 256, (c, w) => {
    const m = w / 2, uc = (v, k) => { const a = rad(-135 + v / maks * 270); return [m + Math.sin(a) * k, m - Math.cos(a) * k] }
    const cizgi = (v, k0, k1, kal, renk) => { c.strokeStyle = renk; c.lineWidth = kal; c.beginPath(); c.moveTo(...uc(v, k0)); c.lineTo(...uc(v, k1)); c.stroke() }
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(m, m, 127, 0, Math.PI * 2); c.fill(); c.lineCap = 'round'
    for (let v = 0; v <= maks; v++) cizgi(v, v % 4 ? 102 : 92, 114, v % 4 ? 3 : 6, '#1f2328')
    c.fillStyle = '#1f2328'; c.font = '700 26px Segoe UI, Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'
    for (let v = 0; v <= maks; v += 4) c.fillText(v, ...uc(v, 70))
    c.font = '600 22px Segoe UI, Arial'; c.fillText('bar', m, m + 56)
    cizgi(maks * 0.75, 90, 122, 10, '#d32f2f'); cizgi(deger, -16, 98, 7, '#1f2328')
    c.beginPath(); c.arc(m, m, 12, 0, Math.PI * 2); c.fill()
  })
  const g = new THREE.Group(); g.position.set(...p)
  g.add(mesh(new THREE.CylinderGeometry(r, r, 0.032, 36).rotateX(Math.PI / 2), M.siyah), mesh(new THREE.TorusGeometry(r * 0.97, r * 0.09, 8, 40), M.krom, [0, 0, 0.016]),
    mesh(new THREE.CircleGeometry(r * 0.92, 40), new THREE.MeshStandardMaterial({ map: kadran, roughness: 0.4 }), [0, 0, 0.0175]), mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.026, 6), M.pirinc, [0, -r - 0.01, 0]))
  return g
}
// Yazılı levha (yüzü +z); satirlar: [yazı, boy oranı]. Yazı levhaya sığmazsa küçülür
export function levha(w, h, satirlar, { zemin = '#c62828', yazi = '#ffffff' } = {}) {
  const doku = tuvalDoku(512, Math.round(512 * h / w), (c, W, H) => {
    c.fillStyle = zemin; c.fillRect(0, 0, W, H); c.strokeStyle = yazi; c.lineWidth = 7; c.strokeRect(12, 12, W - 24, H - 24)
    c.fillStyle = yazi; c.textAlign = 'center'; c.textBaseline = 'middle'
    const pay = (H - 60) / satirlar.reduce((t, [, b]) => t + b, 0); let y = 30
    for (const [t, b] of satirlar) {
      let px = pay * b * 0.76
      const f = () => { c.font = `800 ${px}px Segoe UI, Arial` }
      f(); px *= Math.min(1, (W - 64) / c.measureText(t).width); f()
      c.fillText(t, W / 2, y + pay * b / 2 + px * 0.04); y += pay * b
    }
  })
  doku.anisotropy = 4
  const g = new THREE.Group()
  g.add(mesh(yb(w, h, 0.008, 0.003), new THREE.MeshStandardMaterial({ color: zemin, roughness: 0.5 })), mesh(new THREE.PlaneGeometry(w - 0.006, h - 0.006), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.5 }), [0, 0, 0.0046]))
  return g
}
// Dikey borunun önüne (+z) sarılan yuvarlak periyodik kontrol etiketi
export const pkBoru = (p, r, boy = 0.085) => mesh(new THREE.CylinderGeometry(r + 0.0015, r + 0.0015, boy, 20, 1, true, -boy / r / 2, boy / r), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6, alphaTest: 0.5 }), p)

// ---- Ortak kart çizimleri (0-100) ----
const ibre = (d, k) => `${s2(50 + Math.sin(rad(-135 + d)) * k)} ${s2(46 - Math.cos(rad(-135 + d)) * k)}`
const s2 = n => +n.toFixed(2)
export const kartManometre = kusur => `<circle class="cz ak" cx="50" cy="46" r="34"/>${Array.from({ length: 9 }, (_, i) => `<path class="cz ince" d="M${ibre(i * 33.75, 26)}L${ibre(i * 33.75, 31)}"/>`).join('')}
    <path class="cz" d="M50 46L${ibre(0, 24)}"/><circle cx="50" cy="46" r="3" fill="#2b2f34"/><rect class="cz koyu" x="45" y="80" width="10" height="12"/>${kusur}`
export const CATLAK = '<path class="kus" d="M62 16L57 30L65 38L59 52M57 30L46 27"/>'
export const kartLevha = (yazi, boy = 13) => `<path class="cz ince" d="M26 14V28M74 14V28"/><rect class="cz dolu" x="8" y="28" width="84" height="44" rx="3"/><text class="olcu" x="50" y="54" style="font-size:${boy}px">${yazi}</text>
    <path class="kus" d="M14 66L30 34M34 66L50 34M54 66L70 34M74 66L88 38" stroke-dasharray="3 2.5"/>`
export const kartKapak = `<rect class="cz dolu" x="6" y="36" width="26" height="28"/><rect class="cz koyu" x="32" y="26" width="14" height="48" rx="2"/><rect class="cz koyu" x="46" y="20" width="7" height="12"/><rect class="cz koyu" x="46" y="68" width="7" height="12"/>
    <rect class="kus" x="60" y="26" width="13" height="48" rx="3" stroke-dasharray="3 2.5"/><path class="kus" d="M80 42l12 12M92 42l-12 12"/><path class="cz ince" d="M22 64Q26 90 44 88Q60 86 64 76" stroke-dasharray="4 2.5"/>`
