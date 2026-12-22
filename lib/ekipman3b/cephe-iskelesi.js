// Cephe iskelesi (asılı, motorlu; çatıdaki iki asma koluna halatla asılı platform) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\cephe-iskelesi-bulgu-3b.html.
// Model: bina cephesi z = 0 düzleminde (bina arkada, -z), platform cephenin önünde (+z); asma kolları, karşı ağırlıklar ve ankrajlar çatıda; y yukarı; ölçüler metre (şematik, küçültülmüş).
// Taslaktan farkı: taslakta bulgusu olmayan on parçanın işaret noktası yeni; cephe önündeki noktalar yandan bakınca (bina örtmezken) soluk değil.
// Taslağın kadrajı (dönüş eksenini saran silindire göre) ve ışıkları sahne.js'te ortak olduğundan burada yok: kadraj sınır küresine göre (model ve platform her açıda sığar).
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): halatlar sağlam ve gergi ağırlıklı, karşı ağırlık blokları tam, korkuluk ve topuk levhaları
// dört yanda tam, acil stop butonu yerinde, yaşam halatları ankraja bağlı ve lanyard platforma takılı.
// Taslaktaki tür ayarları korunur: ilk açı önden-soldan −30°, arka kuralı cepheye göre (bina örterse; çatıdakiler her açıdan görünür), seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, tuvalDoku, yb } from './yardimci'

// Ölçüler (m, şematik, küçültülmüş): bina cephesi z = 0 düzleminde; çatı, asma kolu, platform tabanı
const BG = 2.4, BD = 0.9, BY = 3.0 // bina parçası genişlik / derinlik / çatı seviyesi
const KY = 3.34, OX = 0.91 // asma kolu kiriş ekseni yüksekliği, kolların x'i (±)
const PY = 1.2, PZ = 0.26 // platform tabanı üstü, platform ortası z (cepheden uzaklık)
const XC = 0.86, XE = 0.96 // çalışma halatı / emniyet halatı x'i (±)
const XY = 0.45, ZY = 0.05 // yaşam halatları x'i (±) ve cepheden uzaklığı
const XEKSEN = [0, 0, Math.PI / 2], ZEKSEN = [Math.PI / 2, 0, 0]
const IKI = [-1, 1] // sol / sağ
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
// Asma kolu: sol kolun kirişinin üstü (cephe kenarının önünde); emniyet halatı: sağ halat, platformun üstünde; platform: taban döşemesinin üstü;
// korkuluk: ön küpeştenin ön yüzü; topuk levhası: ön levha; motor: sol dişli kutusunun ön yüzü; kumanda: kutunun ön yüzü (butonların arası);
// ankraj: sağ mapa halkasının tepesi; yük levhası ve P.K. etiketi: levhaların yüzü.
const NOKTA = {
  emniyet_kilidi: [XE, PY + 0.52, PZ + 0.04], calisma_halati: [-XC, 2.5, PZ + 0.006], karsi_agirlik: [OX, BY + 0.225, -0.72],
  acil_stop: [-0.5, PY + 0.365, 0.475], yasam_halati: [-XY, PY + 0.66, ZY + 0.02], limit_salteri: [XC, PY + 0.8, 0.22],
  asma_kolu: [-OX, KY + 0.03, 0.1], emniyet_halati: [XE, 2.6, PZ + 0.006], platform: [-0.15, PY, 0.3], korkuluk: [-0.2, PY + 0.44, 0.402],
  topuk_levhasi: [-0.75, PY + 0.03, 0.4], motor: [-XC, PY + 0.3, PZ + 0.065], kumanda: [-0.5, PY + 0.3, 0.453], ankraj: [XY, BY + 0.3, -0.04],
  yuk_levhasi: [0.165, PY + 0.335, 0.404], pk_etiketi: [0.5, PY + 0.335, 0.404]
}
// Cephenin önündeki parçalar arkada sayılır, bina örterse: noktadan kameraya giden doğru cephe düzlemini (z = 0) bina cephesinin içinden geçiyorsa.
// Taslakta kamera z < 0 olunca arkadaydı; yandan bakınca (90°, 270°) cephe önündeki parçalar görünür olduğundan cephe sınırı eklendi.
// Çatıdakiler (asma kolu, karşı ağırlık, ankraj) her açıdan görünür (taslaktaki gibi).
const CEPHE_ONU = new Set(['emniyet_kilidi', 'calisma_halati', 'acil_stop', 'yasam_halati', 'limit_salteri', 'emniyet_halati', 'platform', 'korkuluk',
  'topuk_levhasi', 'motor', 'kumanda', 'yuk_levhasi', 'pk_etiketi'])
function binaArkasi(s, cam) {
  const c = cam.position, p = s.p
  if (!CEPHE_ONU.has(s.anahtar) || c.z >= 0) return false
  const t = p.z / (p.z - c.z) // noktaların hepsi cephenin önünde (p.z > 0)
  return Math.abs(p.x + t * (c.x - p.x)) < BG / 2 && p.y + t * (c.y - p.y) < BY + 0.22
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan (P.K. etiketi taslaktaki dikdörtgen etiket). ----
const CIZIM = {
  asma_kolu: `<path class="cz" d="M4 82H68"/><rect class="cz koyu" x="60" y="64" width="8" height="18"/>
    <rect class="cz dolu" x="8" y="36" width="86" height="7"/><path class="cz" d="M20 43V82M50 43V82M50 36V18M50 18L92 36M50 18L10 36"/>
    <rect class="cz koyu" x="11" y="62" width="18" height="20"/><path class="cz ince" d="M88 43V96"/>
    <circle class="kus" cx="50" cy="48" r="8" stroke-dasharray="3 2"/><path class="kus" d="M46 52l4-4l-2-3l4-4"/>`,
  karsi_agirlik: `<path class="cz" d="M10 94H90"/><rect class="cz koyu" x="46" y="8" width="8" height="42"/>
    ${[0, 1, 2, 3].map(k => `<rect class="cz dolu" x="20" y="${83 - k * 11}" width="60" height="11"/><text class="olcu" x="50" y="${91.6 - k * 11}">${k + 1}</text>`).join('')}
    <rect class="kus" x="30" y="47" width="60" height="11" stroke-dasharray="3 2"/><path class="kus" d="M66 40H86M81 35l5 5l-5 5"/>`,
  calisma_halati: `<path d="M10 90L90 10" stroke="#2b2f34" stroke-width="22" stroke-linecap="round"/><path d="M10 90L90 10" stroke="#aeb4ba" stroke-width="16" stroke-linecap="round"/>
    <path d="M10 78L22 90M20 68L32 80M30 58L42 70M58 30L70 42M68 20L80 32M78 10L90 22" stroke="#2b2f34" stroke-width="1.4"/>
    <path class="kus" d="M44 50l-12-12M48 46l-6-16M54 52l16-4M50 56l14 8"/><ellipse class="kus" cx="50" cy="50" rx="14" ry="8" transform="rotate(-45 50 50)" stroke-dasharray="3 2"/>`,
  emniyet_halati: `<path d="M34 4V96" stroke="#aeb4ba" stroke-width="6"/><path d="M62 4V40Q62 48 70 50Q60 54 62 62V96" stroke="#2b2f34" stroke-width="6" fill="none"/>
    <rect class="cz" x="51" y="68" width="22" height="18" rx="3" fill="#ffc107"/>
    <path class="kus" d="M62 40Q62 48 70 50Q60 54 62 62"/><circle class="kus" cx="64" cy="51" r="14" stroke-dasharray="3 2"/>`,
  motor: `<path d="M68 4V96" stroke="#2b2f34" stroke-width="4"/><rect class="cz" x="54" y="26" width="28" height="48" rx="4" fill="#5b8fb4"/>
    <rect class="cz" x="16" y="38" width="38" height="24" rx="3" fill="#5b8fb4"/><path class="cz ince" d="M24 41V59M32 41V59M40 41V59" stroke="#2b2f34"/>
    <rect class="cz koyu" x="7" y="41" width="9" height="18"/><rect class="kus" x="3" y="36" width="16" height="28" stroke-dasharray="3 2"/>${damla(11, 76)}${damla(18, 86)}`,
  emniyet_kilidi: `<path d="M50 4V96" stroke="#2b2f34" stroke-width="5"/><rect class="cz" x="28" y="28" width="44" height="44" rx="4" fill="#ffc107"/>
    <path class="cz koyu" d="M40 36H46V64H40Z"/><path class="cz koyu" d="M60 36H54V64H60Z"/><path class="cz" d="M72 44L88 30"/><circle class="cz" cx="90" cy="28" r="4" fill="#c62828"/>
    <path class="kus" d="M43 38L45 62M57 38L55 62" stroke-dasharray="3 2"/><path class="kus" d="M14 80l12 12M26 80l-12 12"/>`,
  platform: `<path class="cz dolu" d="M8 70L70 86L94 74L32 60Z"/><path class="cz ince" d="M20 66L82 82M14 68L76 84"/>
    <path class="cz" d="M8 70V30M32 60V22M8 30L32 22M70 86V46M94 74V36M70 46L94 36"/>
    <path class="kus" d="M40 70l6-4l4 5l6-4l4 4"/>`,
  korkuluk: `<path class="cz" d="M8 20H92M8 50H38M64 50H92M12 20V86M38 20V86M64 20V86M88 20V86"/><rect class="cz koyu" x="8" y="78" width="84" height="8"/>
    <path class="kus" d="M38 50Q51 66 64 50"/><circle class="kus dolu" cx="38" cy="50" r="2.4"/><circle class="kus dolu" cx="64" cy="50" r="2.4"/>`,
  topuk_levhasi: `<rect class="cz dolu" x="6" y="70" width="88" height="8"/><path class="cz" d="M12 70V18M88 70V18M8 22H92M8 44H92"/>
    <rect class="cz koyu" x="8" y="54" width="38" height="16"/><rect class="kus" x="54" y="54" width="36" height="16" stroke-dasharray="3 2"/><path class="kus" d="M60 50l6 -8M76 50l6 -8"/>`,
  kumanda: `<rect class="cz dolu" x="26" y="10" width="48" height="74" rx="5"/><circle class="cz" cx="50" cy="28" r="10" fill="#ffc107"/><circle class="cz" cx="50" cy="28" r="6" fill="#c62828"/>
    <circle class="cz" cx="40" cy="54" r="6" fill="#2e9d5b"/><circle class="cz" cx="60" cy="54" r="6" fill="#fff"/><path class="cz ince" d="M37 56L40 51L43 56M57 52L60 57L63 52" stroke="#2b2f34"/>
    <path class="cz" d="M50 84V96"/><path class="kus" d="M30 74L42 68L50 77L68 69"/>`,
  acil_stop: `<circle class="cz" cx="50" cy="52" r="34" fill="#ffc107"/><circle class="cz" cx="50" cy="52" r="21" fill="#e53935"/><circle class="cz ince" cx="50" cy="52" r="14" stroke="#2b2f34"/>
    <circle class="kus" cx="50" cy="52" r="27.5" stroke-dasharray="3 2.5"/><path class="kus" d="M78 10l12 12M90 10l-12 12"/>`,
  limit_salteri: `<path d="M76 4V96" stroke="#2b2f34" stroke-width="4"/><rect class="cz" x="69" y="14" width="14" height="12" rx="2" fill="#ffc107"/>
    <rect class="cz dolu" x="18" y="56" width="32" height="36" rx="3"/><path class="cz" d="M34 56L62 34"/><circle class="cz koyu" cx="65" cy="32" r="5"/>
    <path class="kus" d="M42 38l10 10M52 38l-10 10"/>`,
  yasam_halati: `<path d="M40 4V96" stroke="#d9822b" stroke-width="5"/><rect class="cz koyu" x="32" y="30" width="16" height="22" rx="3"/><path class="cz" d="M48 42Q60 44 60 52"/>
    <rect class="cz" x="53" y="52" width="14" height="24" rx="3" fill="#ffc107"/><path d="M60 76Q62 90 84 92" stroke="#d9822b" stroke-width="3.5" fill="none"/>
    <circle class="kus" cx="40" cy="41" r="15" stroke-dasharray="3 2"/><path class="kus" d="M22 62V78M18 74l4 4l4-4"/>`,
  ankraj: `<rect class="cz koyu" x="8" y="76" width="84" height="18"/><rect class="cz dolu" x="26" y="68" width="48" height="8"/>
    <path class="cz" d="M50 68V54"/><circle class="cz" cx="50" cy="40" r="14"/><path d="M50 26V4" stroke="#d9822b" stroke-width="4"/>
    <path class="kus" d="M28 72l6-3l4 4l6-3M58 72l6-3l4 3l6-3"/>`,
  yuk_levhasi: `<rect class="cz" x="10" y="24" width="80" height="52" rx="3" fill="#f3f1ea"/>
    <text x="50" y="47" text-anchor="middle" font-size="17" font-weight="900" fill="#2b2f34" font-family="Segoe UI, Arial">240 kg</text><text x="50" y="66" text-anchor="middle" font-size="11" font-weight="800" fill="#2b2f34" font-family="Segoe UI, Arial">2 KİŞİ</text>
    <path class="kus" d="M16 58Q32 48 48 60T86 54" stroke-dasharray="3 2"/>`,
  pk_etiketi: `<rect class="cz" x="26" y="14" width="48" height="72" rx="3" fill="#fff"/><path d="M26 34V17Q26 14 29 14H71Q74 14 74 17V34Z" fill="#1e8e5a"/>
    <text x="50" y="28" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" font-family="Segoe UI, Arial">P.K.</text>
    <text x="50" y="56" text-anchor="middle" font-size="11" font-weight="800" fill="#1e8e5a" font-family="Segoe UI, Arial">YEŞİL</text><text x="50" y="74" text-anchor="middle" font-size="10" font-weight="700" fill="#1e8e5a" font-family="Segoe UI, Arial">2027</text>
    <path class="kus" d="M20 88L80 12"/>`
}

// ---- Malzemeler (sıvalı bina, alüminyum platform, çelik halat, boyalı motor) ----
const malzemeler = mat => ({
  bina: mat('#e3ddd0', 0, 0.9), cati: mat('#8f949a', 0, 0.85), harpusta: mat('#a4abb2', 0.5, 0.45),
  alu: mat('#c3c9cf', 0.7, 0.35), taban: mat('#aeb5bc', 0.7, 0.4), topuk: mat('#9aa2aa', 0.6, 0.45),
  celik: mat('#4a5058', 0.5, 0.5), halat: mat('#5d636a', 0.6, 0.45), galvaniz: mat('#b4bac1', 0.8, 0.3), agirlik: mat('#8d949b', 0.1, 0.75),
  sari: mat('#f2b200', 0.1, 0.45), motor: mat('#3e6a8a', 0.3, 0.45), siyah: mat('#1c1e21', 0.1, 0.6), pano: mat('#d6dade', 0.2, 0.5),
  yesil: mat('#2e9d5b', 0.1, 0.4), kirmizi: mat('#c62828', 0.1, 0.45), turuncu: mat('#d9822b', 0, 0.7)
})

const kt = (w, h, d, p, m) => mesh(new THREE.BoxGeometry(w, h, d), m, p)
const levha = (w, h, doku, p, don) => mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.6 }), p, don)
const boru = (noktalar, r, m, parca = 12) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(noktalar.map(p => V(...p))), parca, r, 6), m)

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; anahtarlı parçalara siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }

  // ---- Bina parçası: gövde, pencereli cephe, çatı kaplaması, dört yanda parapet + harpuşta ----
  const cepheDoku = tuvalDoku(480, 600, (c, w, h) => {
    c.fillStyle = '#e7e1d3'; c.fillRect(0, 0, w, h)
    c.fillStyle = '#dcd4c3'; for (let k = 1; k < 4; k++) c.fillRect(0, k * 150 - 3, w, 6)
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) {
      const x = 48 + k * 150, y = 30 + r * 150
      c.fillStyle = '#6f7782'; c.fillRect(x - 6, y - 6, 96, 98)
      const g = c.createLinearGradient(x, y, x + 84, y + 86); g?.addColorStop(0, '#9fb3c3'); g?.addColorStop(1, '#d6e1e9') // ?.: Node testindeki sahte tuval degrade döndürmez
      c.fillStyle = g; c.fillRect(x, y, 84, 86); c.fillStyle = '#6f7782'; c.fillRect(x + 39, y, 6, 86)
      c.fillStyle = '#cfc6b3'; c.fillRect(x - 10, y + 92, 104, 8)
    }
  })
  ekle(null, kt(BG, BY, BD, [0, BY / 2, -BD / 2], M.bina), levha(BG, BY, cepheDoku, [0, BY / 2, 0.002]),
    mesh(new THREE.PlaneGeometry(BG - 0.18, BD - 0.18), M.cati, [0, BY + 0.002, -BD / 2], [-Math.PI / 2, 0, 0]),
    kt(BG, 0.2, 0.09, [0, BY + 0.1, -0.045], M.bina), kt(BG, 0.2, 0.09, [0, BY + 0.1, -BD + 0.045], M.bina),
    ...IKI.map(s => kt(0.09, 0.2, BD, [s * (BG / 2 - 0.045), BY + 0.1, -BD / 2], M.bina)),
    kt(BG + 0.04, 0.02, 0.12, [0, BY + 0.21, -0.04], M.harpusta), kt(BG + 0.04, 0.02, 0.12, [0, BY + 0.21, -BD + 0.04], M.harpusta),
    ...IKI.map(s => kt(0.12, 0.02, BD, [s * (BG / 2 - 0.04), BY + 0.21, -BD / 2], M.harpusta)))

  // ---- Asma kolları (çatıda, iki adet): ön ve arka ayak, parapet üstünden geçen kiriş, gergi direği + gergi çubukları, uçta halat askı plakası ----
  for (const s of IKI) {
    const x = s * OX
    ekle('asma_kolu', kt(0.06, 0.06, 1.08, [x, KY, -0.24], M.celik),
      ...[-0.25, -0.72].flatMap(z => [kt(0.05, 0.31, 0.05, [x, BY + 0.155, z], M.celik), kt(0.14, 0.015, 0.14, [x, BY + 0.008, z], M.celik)]),
      kt(0.04, 0.19, 0.04, [x, KY + 0.125, -0.25], M.celik), cubuk([x, KY + 0.22, -0.25], [x, KY + 0.03, 0.28], 0.006, M.celik), cubuk([x, KY + 0.22, -0.25], [x, KY + 0.03, -0.76], 0.006, M.celik),
      kt(0.15, 0.02, 0.06, [s * 0.91, KY - 0.04, PZ], M.celik), ...[XC, XE].map(a => mesh(new THREE.TorusGeometry(0.012, 0.004, 6, 12), M.galvaniz, [s * a, KY - 0.062, PZ])))
  }

  // ---- Karşı ağırlıklar: arka ayak çevresinde tabla + 4 numaralı blok (ön ve arka yüzde numara) ----
  const agirlikDoku = n => tuvalDoku(144, 36, (c, w, h) => {
    c.fillStyle = '#8d949b'; c.fillRect(0, 0, w, h); c.fillStyle = '#f7f7f5'; c.textAlign = 'center'; c.font = '800 26px Segoe UI, Arial'; c.fillText(`${n} · 25 kg`, w / 2, 27)
  })
  for (const s of IKI) {
    const x = s * OX
    ekle('karsi_agirlik', kt(0.2, 0.02, 0.18, [x, BY + 0.01, -0.72], M.celik),
      ...[0, 1, 2, 3].flatMap(k => {
        const y = BY + 0.0445 + k * 0.05, d = agirlikDoku(k + 1)
        return [mesh(yb(0.18, 0.045, 0.16, 0.006), M.agirlik, [x, y, -0.72]), levha(0.15, 0.0375, d, [x, y, -0.638]), levha(0.15, 0.0375, d, [x, y, -0.802], [0, Math.PI, 0])]
      }))
  }

  // ---- Halatlar: her kolda çalışma halatı (motordan geçer) + ayrı emniyet halatı (kilitten geçer); uçları yere kadar sarkar, alt ucunda gergi ağırlığı ----
  for (const s of IKI) {
    ekle('calisma_halati', cubuk([s * XC, KY - 0.07, PZ], [s * XC, 0.1, PZ], 0.006, M.halat), mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 12), M.celik, [s * XC, 0.08, PZ]))
    ekle('emniyet_halati', cubuk([s * XE, KY - 0.07, PZ], [s * XE, 0.1, PZ], 0.006, M.halat), mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 12), M.celik, [s * XE, 0.08, PZ]))
  }

  // ---- Platform: alüminyum taban (alt nervürlü), iki uçta üzengi çerçevesi ----
  ekle('platform', kt(2.0, 0.035, 0.28, [0, PY - 0.0175, PZ], M.taban), ...[-0.66, -0.33, 0, 0.33, 0.66].map(x => kt(0.03, 0.03, 0.26, [x, PY - 0.05, PZ], M.alu)),
    kt(2.0, 0.03, 0.03, [0, PY - 0.05, 0.135], M.alu), kt(2.0, 0.03, 0.03, [0, PY - 0.05, 0.385], M.alu),
    ...IKI.flatMap(s => [kt(0.03, 0.78, 0.03, [s * 1.0, PY + 0.39, 0.14], M.alu), kt(0.03, 0.78, 0.03, [s * 1.0, PY + 0.39, 0.38], M.alu), kt(0.03, 0.03, 0.27, [s * 1.0, PY + 0.765, PZ], M.alu),
      kt(0.15, 0.05, 0.03, [s * 0.925, PY + 0.23, 0.34], M.alu), kt(0.025, 0.025, 0.09, [s * 0.985, PY + 0.52, 0.335], M.alu)]))
  // Korkuluk: önde (dış) yüksek, cephe tarafında alçak; dikme, küpeşte, ara kayıt
  ekle('korkuluk', ...[-0.66, -0.33, 0, 0.33, 0.66].flatMap(x => [cubuk([x, PY, 0.39], [x, PY + 0.44, 0.39], 0.011, M.alu), cubuk([x, PY, 0.13], [x, PY + 0.3, 0.13], 0.011, M.alu)]),
    ...[[PY + 0.44, 0.39], [PY + 0.23, 0.39], [PY + 0.3, 0.13], [PY + 0.16, 0.13]].map(([y, z]) => cubuk([-1.0, y, z], [1.0, y, z], 0.012, M.alu)))
  // Topuk levhası: taban çevresinde dört yanda
  ekle('topuk_levhasi', kt(2.0, 0.06, 0.008, [0, PY + 0.03, 0.396], M.topuk), kt(2.0, 0.06, 0.008, [0, PY + 0.03, 0.124], M.topuk),
    ...IKI.map(s => kt(0.008, 0.06, 0.27, [s * 0.996, PY + 0.03, PZ], M.topuk)))

  // ---- Halat kaldırma motorları (tırmanıcı vinç): çalışma halatı üstünde dişli kutusu, içe bakan elektrik motoru + fren kapağı ----
  for (const s of IKI) ekle('motor', mesh(yb(0.1, 0.2, 0.13, 0.012), M.motor, [s * XC, PY + 0.23, PZ]),
    mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 18), M.motor, [s * 0.74, PY + 0.25, PZ], XEKSEN), mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.025, 18), M.siyah, [s * 0.658, PY + 0.25, PZ], XEKSEN),
    ...[0.07, 0.14, 0.21].map(dz => kt(0.12, 0.004, 0.004, [s * 0.74, PY + 0.25 + 0.046, PZ - 0.07 + dz], M.celik)))

  // ---- Emniyet kilidi (aşırı hız / eğim düşme durdurucu): emniyet halatı üstünde sarı gövde + kurma kolu ----
  for (const s of IKI) ekle('emniyet_kilidi', mesh(yb(0.06, 0.09, 0.07, 0.008), M.sari, [s * XE, PY + 0.52, PZ]),
    cubuk([s * XE, PY + 0.54, PZ + 0.035], [s * XE, PY + 0.6, PZ + 0.075], 0.005, M.siyah), mesh(new THREE.SphereGeometry(0.011, 10, 8), M.kirmizi, [s * XE, PY + 0.6, PZ + 0.075]))

  // ---- Üst limit şalteri: üzengi tepesinde kollu şalter; çalışma halatında üstte durdurucu ----
  for (const s of IKI) ekle('limit_salteri', kt(0.14, 0.02, 0.02, [s * 0.93, PY + 0.765, 0.2], M.alu), mesh(yb(0.04, 0.06, 0.04, 0.005), M.pano, [s * XC, PY + 0.8, 0.2]),
    cubuk([s * XC, PY + 0.83, 0.2], [s * XC, PY + 0.88, 0.24], 0.004, M.siyah), mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.012, 12), M.siyah, [s * XC, PY + 0.88, 0.244], XEKSEN),
    mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.035, 12), M.sari, [s * XC, KY - 0.22, PZ]))

  // ---- Kumanda kutusu (ön korkulukta) + acil stop (sarı zemin üstünde kırmızı mantar) ----
  ekle('kumanda', mesh(yb(0.1, 0.13, 0.05, 0.008), M.pano, [-0.5, PY + 0.33, 0.428]),
    mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.01, 14), M.yesil, [-0.522, PY + 0.3, 0.455], ZEKSEN), mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.01, 14), M.siyah, [-0.478, PY + 0.3, 0.455], ZEKSEN),
    cubuk([-0.5, PY + 0.395, 0.428], [-0.5, PY + 0.44, 0.4], 0.004, M.celik), boru([[-0.5, PY + 0.265, 0.428], [-0.5, PY + 0.15, 0.43], [-0.46, PY + 0.04, 0.41]], 0.006, M.siyah))
  ekle('acil_stop', mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.006, 18), M.sari, [-0.5, PY + 0.365, 0.456], ZEKSEN), mesh(new THREE.CylinderGeometry(0.017, 0.014, 0.016, 18), M.kirmizi, [-0.5, PY + 0.365, 0.466], ZEKSEN))

  // ---- Ankraj noktaları: parapet harpuştası üstünde taban plakası + mapa halkası (her çalışana bir) ----
  for (const s of IKI) ekle('ankraj', kt(0.08, 0.008, 0.07, [s * XY, BY + 0.224, -0.04], M.galvaniz), cubuk([s * XY, BY + 0.228, -0.04], [s * XY, BY + 0.255, -0.04], 0.007, M.galvaniz),
    mesh(new THREE.TorusGeometry(0.02, 0.005, 8, 18), M.galvaniz, [s * XY, BY + 0.275, -0.04]))

  // ---- Yaşam halatları: ankrajdan harpuşta kenar koruyucusu üstünden cephe boyunca yere; halat tutucu + şok emici + lanyard (platforma bağlı) ----
  for (const s of IKI) {
    const x = s * XY
    ekle('yasam_halati', boru([[x, BY + 0.258, -0.04], [x, BY + 0.245, 0.02], [x, BY + 0.2, ZY], [x, BY - 0.2, ZY], [x, 0.06, ZY]], 0.006, M.turuncu, 48), kt(0.05, 0.025, 0.05, [x, BY + 0.225, 0.02], M.siyah),
      mesh(yb(0.03, 0.07, 0.035, 0.005), M.celik, [x, PY + 0.66, ZY]), mesh(yb(0.035, 0.07, 0.022, 0.005), M.sari, [x + s * 0.03, PY + 0.57, ZY + 0.025]),
      cubuk([x, PY + 0.64, ZY + 0.015], [x + s * 0.03, PY + 0.605, ZY + 0.025], 0.003, M.celik),
      boru([[x + s * 0.03, PY + 0.535, ZY + 0.025], [x + s * 0.04, PY + 0.42, 0.09], [x + s * 0.06, PY + 0.3, 0.13]], 0.005, M.turuncu))
  }

  // ---- Levhalar: ön korkulukta yük levhası ("240 kg / 2 kişi") ve periyodik kontrol etiketi (taslaktaki dikdörtgen etiket) ----
  const yukDoku = tuvalDoku(272, 160, (c, w, h) => {
    c.fillStyle = '#f3f1ea'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1c1e21'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    c.textAlign = 'center'; c.fillStyle = '#1c1e21'; c.font = '900 60px Segoe UI, Arial'; c.fillText('240 kg', w / 2, 72); c.font = '800 42px Segoe UI, Arial'; c.fillText('2 KİŞİ', w / 2, 132)
  })
  ekle('yuk_levhasi', kt(0.18, 0.11, 0.006, [0.165, PY + 0.335, 0.4], M.celik), levha(0.17, 0.1, yukDoku, [0.165, PY + 0.335, 0.404]))
  const pkDoku = tuvalDoku(150, 200, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1e8e5a'; c.fillRect(0, 0, w, 56); c.strokeStyle = '#1e8e5a'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.font = '800 34px Segoe UI, Arial'; c.fillText('P.K.', w / 2, 41)
    c.fillStyle = '#1e8e5a'; c.font = '800 32px Segoe UI, Arial'; c.fillText('YEŞİL', w / 2, 112); c.font = '700 30px Segoe UI, Arial'; c.fillText('2027', w / 2, 162)
  })
  ekle('pk_etiketi', kt(0.085, 0.11, 0.006, [0.5, PY + 0.335, 0.4], M.celik), levha(0.075, 0.1, pkDoku, [0.5, PY + 0.335, 0.404]))

  ilkAci(model, -30)
}

// ---- İlk açı (taslaktaki gibi önden-soldan; cephe ve platform görünsün) ----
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
  ADLAR: MODEL_PARCALARI['cephe-iskelesi'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 3.2, platform: { r: [1.55, 1.58], olcek: 0.9, z: true }, vurgu: { isik: '#6a0f0f' },
  arkada: binaArkasi
}
