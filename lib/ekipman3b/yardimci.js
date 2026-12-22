// 3B modellerin ortak yardımcıları (three ile): her türün model kodu ve kart çizimleri bunları kullanır.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export const V = (x, y, z) => new THREE.Vector3(x, y, z)
export const s1 = n => +n.toFixed(1)
export const mat = (renk, metal = 0.1, puruz = 0.6, ek = {}) => new THREE.MeshStandardMaterial({ color: renk, metalness: metal, roughness: puruz, ...ek })

export function mesh(geo, m, [x, y, z] = [0, 0, 0], don) { const n = new THREE.Mesh(geo, m); n.position.set(x, y, z); if (don) n.rotation.set(...don); return n }
export const yb = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, r)
export function cubuk(a, b, r, m, koseli = false) {
  const A = V(...a), B = V(...b), L = A.distanceTo(B)
  const n = new THREE.Mesh(koseli ? yb(r * 2, L, r * 2, r * 0.35) : new THREE.CylinderGeometry(r, r, L, 10), m)
  n.position.copy(A).add(B).multiplyScalar(0.5)
  n.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())
  return n
}
// Yandan profil (x-y) çizip enine (z) kalınlaştırma; kenarlar yuvarlatılır
export function profil(sekil, genislik, m, z = 0, pah = 0.025) {
  const d = genislik - 2 * pah
  return new THREE.Mesh(new THREE.ExtrudeGeometry(sekil, { depth: d, bevelEnabled: true, bevelThickness: pah, bevelSize: pah, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, z - d / 2), m)
}
// Yuvarlatılmış köşeli düz kesit (köşe yarıçapı r)
export function yuvarlakKesit(nok, r) {
  const s = new THREE.Shape(), n = nok.length
  nok.forEach((p, i) => {
    const a = V(...nok[(i + n - 1) % n], 0), b = V(...p, 0), c = V(...nok[(i + 1) % n], 0)
    const g = b.clone().add(a.clone().sub(b).setLength(r)), c2 = b.clone().add(c.clone().sub(b).setLength(r))
    i ? s.lineTo(g.x, g.y) : s.moveTo(g.x, g.y)
    s.quadraticCurveTo(b.x, b.y, c2.x, c2.y)
  })
  s.closePath()
  return s
}
// Tuvale çizilen doku (etiket, kadran, plaka)
export function tuvalDoku(w, h, ciz) { const t = Object.assign(document.createElement('canvas'), { width: w, height: h }); ciz(t.getContext('2d'), w, h); const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.SRGBColorSpace; return d }

// Yüzey yönüne göre arka kuralı: kamera, noktanın baktığı yönün (yüzey normali YON[parça]; yoksa +z) gerisindeyse nokta arkada
export function yonArkasi(YON, varsayilan = [0, 0, 1]) {
  const b = new THREE.Vector3(), n = new THREE.Vector3()
  return (s, cam) => b.copy(cam.position).sub(s.p).dot(n.set(...(YON[s.anahtar] || varsayilan))) < 0
}

// Ortak etiketler: yük (kapasite) diyagramı plakası ve yuvarlak yeşil periyodik kontrol etiketi (modeldeki doku + karttaki çizim)
export const yukDiyagramiDoku = () => tuvalDoku(256, 180, (c, w, h) => {
  c.fillStyle = '#e9ecef'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3d4248'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6)
  c.fillStyle = '#3d4248'; c.font = '700 24px Segoe UI, Arial'; c.fillText('YÜK DİYAGRAMI', 22, 36)
  c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(30, 60 + i * 22); c.lineTo(226, 60 + i * 22); c.stroke() }
  c.lineWidth = 5; c.beginPath(); c.moveTo(34, 64); c.quadraticCurveTo(110, 70, 222, 150); c.stroke()
})
export const pkDoku = (yil = '2027') => tuvalDoku(160, 160, c => {
  c.fillStyle = '#ffffff'; c.beginPath(); c.arc(80, 80, 78, 0, Math.PI * 2); c.fill()
  c.strokeStyle = '#1e8e5a'; c.lineWidth = 14; c.beginPath(); c.arc(80, 80, 68, 0, Math.PI * 2); c.stroke()
  c.fillStyle = '#1e8e5a'; c.font = '800 34px Segoe UI, Arial'; c.textAlign = 'center'; c.fillText('P.K.', 80, 76); c.font = '700 26px Segoe UI, Arial'; c.fillText(yil, 80, 108)
})
export const YUK_DIYAGRAMI = `<rect class="cz" x="16" y="22" width="68" height="56" rx="4" fill="#e9ecef"/><path class="cz ince" d="M22 34h30"/>${[44, 52, 60, 68].map(y => `<path class="cz ince" d="M22 ${y}H78"/>`).join('')}
  <path class="cz" d="M24 44 Q48 46 76 72"/><path class="kus" d="M30 40 L44 74 M46 38 L60 74 M62 38 L74 64" stroke-dasharray="3 2.5"/>`
export const pkEtiketi = (yil = '2027') => `<circle class="cz" cx="50" cy="50" r="34" fill="#fff"/><circle cx="50" cy="50" r="28" fill="none" stroke="#1e8e5a" stroke-width="5"/>
  <text x="50" y="49" text-anchor="middle" font-size="13" font-weight="800" fill="#1e8e5a" font-family="Segoe UI, Arial">P.K.</text><text x="50" y="63" text-anchor="middle" font-size="10" font-weight="700" fill="#1e8e5a" font-family="Segoe UI, Arial">${yil}</text>
  <path class="kus" d="M24 76 L76 24"/>`
// Damla (sızıntı) işareti
export const damla = (x, y) => `<path class="kus dolu" d="M${x} ${y - 5} Q${x + 3.6} ${y} ${x} ${y + 2.4} Q${x - 3.6} ${y} ${x} ${y - 5}Z"/>`
