// Yük asansörü (hidrolik, yan pistonlu) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\yuk-asansoru-bulgu-3b.html.
// Model: kuyu ortada (x ±0.8, z ±0.7); ön (kat kapısı, butonyer, levhalar) +z; piston, raylar ve hidrolik ünite solda (-x); y yukarı; ölçüler metre.
// Taslaktan farkı: taslakta bulgusu olmayan on bir parçanın işaret noktası yeni. Taslağın kadrajı (dönüş eksenini saran silindire göre), açılış açısı (-55°,
// önden-soldan) ve ışıkları sahne.js'te ortak olduğundan burada yok: kadraj sınır küresine göre, açılış önden-sağdan.
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): iki tampon yerinde, acil stop butonu tam, kapı kapalı, yağ birikintisi yok.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { V, cubuk, damla, mesh, tuvalDoku, yb } from './yardimci'

// Yük asansörü ölçüleri (m, şematik): kuyu dibi zemini, zemin kat (platform tabanı) seviyesi, çelik kuyu üstü
const DIP = 0.03, KAT = 0.5, TAVAN = 3.0
// Platform: x [-0.57, 0.65], z [-0.55, 0.6]; kat kapısı açıklığı x [-0.45, 0.55]
const KX = 0.04, KZ = 0.025, KG = 1.22, KD = 1.15
const XEKSEN = [0, 0, Math.PI / 2], ZEKSEN = [Math.PI / 2, 0, 0]

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan; tampon ve acil stop, model tamamlandığı için yüzeylerine taşındı.
// Kuyu: en üst ön kuşağın ön yüzü; ray: ön rayın bıçağı (platform askısının üstünde); platform: sağ korkuluğun ön dikmesi (saç taban kapı eşiğinin
// ve döşemenin gerisinde kalır); piston: silindirin ön yüzü; hidrolik ünite: yağ tankının ön yüzü; kat kapısı: kapalı kanadın orta kuşağı; butonyer: butonların üstü.
// Arka kuralı taslaktaki gibi dikey eksene göre (sahne.js varsayılanı): ortak parçaların noktası eksenin önünde seçildi.
const NOKTA = {
  kapi_kontagi: [-0.1, 2.53, 0.79], hortum: [-0.77, 0.45, -0.36], acil_stop: [0.7, KAT + 1.12, 0.776], kapasite_levhasi: [0.05, 1.25, -0.52],
  tampon: [0.35, DIP + 0.17, KZ], parasut_fren: [-0.72, 0.33, 0.25],
  kuyu: [-0.3, TAVAN - 0.025, 0.725], ray: [-0.739, 2.75, 0.206], platform: [0.64, KAT + 0.8, 0.604], piston: [-0.68, 1.0, -0.4], hidrolik_unite: [-1.06, KAT + 0.16, -0.15],
  kat_kapisi: [-0.2, KAT + 0.975, 0.78], kapi_kilidi: [0.17, KAT + 2.03, 0.79], butonyer: [0.7, KAT + 1.29, 0.746], limit_salteri: [-0.72, KAT + 0.15, 0.385],
  uyari_levhasi: [-0.65, KAT + 1.45, 0.712], pk_etiketi: [-0.65, KAT + 1.08, 0.712]
}

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan (P.K. etiketi taslaktaki dikdörtgen etiket). ----
const CIZIM = {
  kuyu: `<path class="cz" d="M6 94H94"/><rect class="cz koyu" x="14" y="6" width="8" height="88"/><rect class="cz koyu" x="78" y="6" width="8" height="88"/>
    <path class="cz" d="M22 10H78M22 50H78"/><path class="cz ince" d="M22 50L78 92M22 14H78V46H22Z"/><path class="kus" d="M38 20L60 24L56 38L42 40Z" stroke-dasharray="3 2"/>`,
  platform: `<path class="cz dolu" d="M8 76L54 90L92 72L46 60Z"/><path class="cz ince" d="M20 72L64 62M32 76L76 66M44 80L86 70"/>
    <path class="cz" d="M46 60V28M92 72V40M46 28L92 40M46 44L92 56"/><path class="cz ince" d="M58 31V63M70 34V66M81 37V69"/><rect class="cz koyu" x="6" y="18" width="6" height="60"/>
    <path class="kus" d="M24 78L32 73L36 79L44 74"/>`,
  kat_kapisi: `<rect class="cz koyu" x="10" y="8" width="70" height="6"/><path class="cz" d="M12 14V94M78 14V94"/>
    <rect class="cz dolu" x="16" y="16" width="30" height="76"/><path class="cz ince" d="M26 18V90M36 18V90M16 54H46"/>
    <path class="cz dolu" d="M76 16L94 8V84L76 92Z"/><path class="cz ince" d="M82 14V88M88 11V86"/><path class="kus" d="M50 22V88" stroke-dasharray="3 2"/><path class="kus" d="M56 54H70M64 48l6 6l-6 6"/>`,
  kapi_kilidi: `<rect class="cz dolu" x="12" y="44" width="48" height="28" rx="3"/><circle class="cz koyu" cx="24" cy="58" r="4"/><circle class="cz koyu" cx="48" cy="58" r="4"/>
    <path class="cz" d="M60 52H78V40H86V64H78V58H60"/><path class="cz koyu" d="M68 72V86H84V78"/>
    <path class="kus" d="M24 54Q36 24 48 54"/><circle class="kus dolu" cx="24" cy="54" r="2.6"/><circle class="kus dolu" cx="48" cy="54" r="2.6"/>`,
  kapi_kontagi: `<rect class="cz dolu" x="26" y="34" width="36" height="44" rx="3"/><path class="cz" d="M44 34L60 16"/><circle class="cz koyu" cx="63" cy="13" r="6"/>
    <circle class="cz" cx="36" cy="68" r="4" fill="#fff"/><circle class="cz" cx="52" cy="68" r="4" fill="#fff"/><path class="cz ince" d="M36 78V94M52 78V94"/>
    <path class="kus" d="M36 68Q44 92 52 68"/><circle class="kus dolu" cx="36" cy="68" r="2.4"/><circle class="kus dolu" cx="52" cy="68" r="2.4"/>`,
  butonyer: `<rect class="cz dolu" x="32" y="6" width="36" height="88" rx="4"/><circle class="cz" cx="50" cy="24" r="8" fill="#2e9d5b"/><circle class="cz" cx="50" cy="46" r="8" fill="#fff"/>
    <path class="cz ince" d="M46 26L50 20L54 26M46 44L50 50L54 44"/><circle class="cz" cx="50" cy="74" r="10" fill="#ffc107"/><circle class="cz koyu" cx="50" cy="74" r="4"/>
    <circle class="kus" cx="50" cy="74" r="14" stroke-dasharray="3 2"/>`,
  acil_stop: `<circle class="cz" cx="50" cy="52" r="32" fill="#ffc107"/><circle class="cz ince" cx="50" cy="52" r="26"/><circle class="cz koyu" cx="50" cy="52" r="10"/>
    <circle class="kus" cx="50" cy="52" r="19" stroke-dasharray="3 2.5"/><path class="kus" d="M43 45l14 14M57 45l-14 14"/>`,
  piston: `<rect class="cz koyu" x="28" y="88" width="44" height="7"/><rect class="cz dolu" x="36" y="42" width="28" height="46" rx="3"/><rect class="cz koyu" x="32" y="36" width="36" height="8" rx="2"/>
    <rect class="cz" x="44" y="6" width="12" height="30" fill="#fff"/><path class="kus" d="M46 12l8 6M46 22l8 6"/>${damla(70, 54)}${damla(74, 66)}`,
  hidrolik_unite: `<rect class="cz dolu" x="10" y="46" width="60" height="44" rx="3"/><rect class="cz" x="24" y="18" width="30" height="28" rx="3" fill="#5b8fb4"/>
    <path class="cz ince" d="M30 24V40M38 24V40M46 24V40"/><rect class="cz koyu" x="70" y="56" width="10" height="14"/>
    <circle class="cz" cx="84" cy="40" r="11" fill="#fff"/><path class="cz ince" d="M84 52V56"/><path class="kus" d="M84 40L91 33"/><path class="kus" d="M76 33A11 11 0 0 1 92 33" stroke-dasharray="2.5 2"/>`,
  hortum: `<path d="M12 18Q14 52 46 56T88 88" fill="none" stroke="#2b2f34" stroke-width="8" stroke-linecap="round"/><rect class="cz" x="6" y="8" width="12" height="12" fill="#dfe3e8"/><rect class="cz" x="82" y="82" width="12" height="12" fill="#dfe3e8"/>
    <ellipse class="kus" cx="46" cy="56" rx="14" ry="10" stroke-dasharray="3 2.5"/>${damla(40, 76)}${damla(50, 84)}`,
  ray: `<path class="cz ince" d="M10 4V96"/><rect class="cz koyu" x="40" y="4" width="8" height="92"/><rect class="cz dolu" x="48" y="4" width="20" height="92"/>
    <rect class="cz dolu" x="12" y="24" width="28" height="8"/><rect class="cz koyu" x="34" y="20" width="10" height="16"/>
    <rect class="kus" x="12" y="66" width="28" height="8" stroke-dasharray="3 2"/><path class="kus" d="M20 52l8 8M28 52l-8 8"/>`,
  parasut_fren: `<rect class="cz dolu" x="45" y="4" width="10" height="92"/><rect class="cz" x="20" y="32" width="60" height="38" rx="3" fill="#ffc107"/>
    <path class="cz koyu" d="M34 36H44V66H38Z"/><path class="cz koyu" d="M66 36H56V66H62Z"/><path class="cz" d="M20 51H6M6 44V58"/>
    <path class="kus" d="M40 40L42 62M60 40L58 62" stroke-dasharray="3 2"/><path class="kus" d="M50 74V90M44 84l6 6l6-6"/>`,
  limit_salteri: `<rect class="cz koyu" x="4" y="50" width="14" height="8"/><rect class="cz" x="16" y="34" width="30" height="40" rx="3" fill="#ffc107"/><path class="cz" d="M46 50L64 38"/>
    <circle class="cz koyu" cx="67" cy="36" r="6"/><path class="cz dolu" d="M82 8V92L74 72V28Z"/><path class="kus" d="M52 42l8 8M60 42l-8 8"/>`,
  tampon: `<path class="cz" d="M4 94H96"/><rect class="cz koyu" x="10" y="86" width="34" height="8"/><rect class="cz koyu" x="56" y="86" width="34" height="8"/>
    <path class="cz koyu" d="M16 86V50Q27 44 38 50V86Z"/><circle class="cz" cx="63" cy="90" r="2"/><circle class="cz" cx="83" cy="90" r="2"/>
    <path class="kus" d="M62 86V50Q73 44 84 50V86" stroke-dasharray="3 2.5"/><path class="kus" d="M66 60l14 14M80 60l-14 14"/>`,
  uyari_levhasi: `<rect class="cz" x="10" y="22" width="80" height="58" rx="3" fill="#fff"/><rect x="12" y="24" width="76" height="15" fill="#ffc107"/>
    <text x="50" y="35" text-anchor="middle" font-size="10" font-weight="800" fill="#1c1e21" font-family="Segoe UI, Arial">DİKKAT</text>
    <text x="50" y="54" text-anchor="middle" font-size="11" font-weight="900" fill="#2b2f34" font-family="Segoe UI, Arial">İNSAN</text><text x="50" y="69" text-anchor="middle" font-size="11" font-weight="900" fill="#2b2f34" font-family="Segoe UI, Arial">BİNMEZ</text>
    <path class="kus" d="M70 80L90 60" stroke-dasharray="3 2"/>`,
  kapasite_levhasi: `<rect class="cz" x="10" y="24" width="80" height="52" rx="3" fill="#f3f1ea"/>
    <text x="50" y="40" text-anchor="middle" font-size="9" font-weight="700" fill="#2b2f34" font-family="Segoe UI, Arial">KAPASİTE</text><text x="50" y="64" text-anchor="middle" font-size="18" font-weight="900" fill="#2b2f34" font-family="Segoe UI, Arial">500 kg</text>
    <path class="kus" d="M16 56Q32 46 48 58T86 52" stroke-dasharray="3 2"/>`,
  pk_etiketi: `<rect class="cz" x="26" y="14" width="48" height="72" rx="3" fill="#fff"/><path d="M26 34V17Q26 14 29 14H71Q74 14 74 17V34Z" fill="#1e8e5a"/>
    <text x="50" y="28" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" font-family="Segoe UI, Arial">P.K.</text>
    <text x="50" y="56" text-anchor="middle" font-size="11" font-weight="800" fill="#1e8e5a" font-family="Segoe UI, Arial">YEŞİL</text><text x="50" y="74" text-anchor="middle" font-size="10" font-weight="700" fill="#1e8e5a" font-family="Segoe UI, Arial">2027</text>
    <path class="kus" d="M20 88L80 12"/>`
}

// ---- Malzemeler (boyalı çelik profil, yarı saydam ince panel, çelik saç taban, hidrolik) ----
const malzemeler = mat => ({
  panel: mat('#b9c0c6', 0.3, 0.6, { transparent: true, opacity: 0.18, depthWrite: false }), zemin: mat('#dcd8ce', 0, 0.9), dosem: mat('#e9e5dc', 0, 0.85),
  profil: mat('#5b6670', 0.5, 0.45), sac: mat('#7a8087', 0.7, 0.45), kafes: mat('#58606a', 0.5, 0.5), kapi: mat('#8a939b', 0.6, 0.4),
  celik: mat('#4a5058', 0.5, 0.5), ray: mat('#6b727a', 0.6, 0.4), krom: mat('#dfe3e8', 1, 0.15), siyah: mat('#1c1e21', 0.1, 0.6),
  sari: mat('#f2b200', 0.1, 0.45), kirmizi: mat('#c62828', 0.1, 0.4), motor: mat('#3e6a8a', 0.3, 0.45), tank: mat('#bfc5cc', 0.3, 0.5), lastik: mat('#26282b', 0, 0.8),
  pano: mat('#d6dade', 0.2, 0.5), yesil: mat('#2e9d5b', 0.1, 0.4), beyaz: mat('#f7f7f5', 0, 0.6)
})

function modelKur(model, ekle, M) {
  const kt = (w, h, d, p, m) => mesh(new THREE.BoxGeometry(w, h, d), m, p)
  // İnce yarı saydam panel (kesit görünüm): gölge düşürmez (sahne.js saydamı gölgesiz bırakır), kenarları ince çizgi
  const kenarMat = new THREE.LineBasicMaterial({ color: '#9aa1a8' })
  function panel(w, h, d, p) {
    const g = new THREE.BoxGeometry(w, h, d), e = new THREE.LineSegments(new THREE.EdgesGeometry(g), kenarMat)
    e.position.set(...p); ekle('kuyu', mesh(g, M.panel, p)); ekle(null, e)
  }

  // ---- Kuyu (çelik konstrüksiyon): kuyu dibi, 4 köşe profili, yatay kuşaklar, çapraz, ince paneller (ön yüzde yalnız kapı çevresi) ----
  ekle('kuyu', kt(1.66, DIP, 1.46, [0, DIP / 2, 0], M.zemin),
    ...[[-0.8, -0.7], [0.8, -0.7], [-0.8, 0.7], [0.8, 0.7]].map(([x, z]) => kt(0.06, TAVAN, 0.06, [x, TAVAN / 2, z], M.profil)),
    ...[KAT, KAT + 1.25, TAVAN - 0.025].flatMap(y => [kt(1.6, 0.05, 0.05, [0, y, -0.7], M.profil), kt(0.05, 0.05, 1.4, [-0.8, y, 0], M.profil), kt(0.05, 0.05, 1.4, [0.8, y, 0], M.profil)]),
    kt(1.6, 0.05, 0.05, [0, TAVAN - 0.025, 0.7], M.profil), kt(1.6, 0.05, 0.05, [0, KAT + 2.085, 0.7], M.profil), kt(1.6, 0.05, 0.05, [0, KAT - 0.025, 0.7], M.profil),
    cubuk([0.8, KAT, -0.7], [0.8, KAT + 1.25, 0.7], 0.012, M.profil), cubuk([-0.8, KAT, -0.7], [0.8, KAT + 1.25, -0.7], 0.012, M.profil))
  panel(1.6, TAVAN, 0.01, [0, TAVAN / 2, -0.7]); panel(0.01, TAVAN, 1.4, [-0.8, TAVAN / 2, 0]); panel(0.01, TAVAN, 1.4, [0.8, TAVAN / 2, 0])
  panel(0.3, TAVAN - KAT, 0.01, [-0.65, (TAVAN + KAT) / 2, 0.7]); panel(0.2, TAVAN - KAT, 0.01, [0.7, (TAVAN + KAT) / 2, 0.7])
  panel(1.1, TAVAN - KAT - 2.06, 0.01, [0.05, (TAVAN + KAT + 2.06) / 2, 0.7]); panel(1.6, KAT, 0.01, [0, KAT / 2, 0.7])
  // Zemin kat döşemesi (önde) ve hidrolik ünitenin durduğu yan döşeme (solda)
  ekle(null, kt(1.72, KAT, 0.34, [0, KAT / 2, 0.9], M.dosem), kt(0.45, KAT, 1.0, [-1.06, KAT / 2, -0.2], M.dosem))

  // ---- Kılavuz raylar (T profil): piston tarafında (solda) iki ray ----
  function ray(x, z) {
    const H = TAVAN - DIP, y = DIP + H / 2
    return [kt(0.012, H, 0.08, [x, y, z], M.ray), kt(0.05, H, 0.012, [x + 0.031, y, z], M.ray)]
  }
  ekle('ray', ...ray(-0.77, -0.2), ...ray(-0.77, 0.2))

  // ---- Yük platformu: çelik saç taban + ön etek, arka ve sağda kafes korkuluk, solda askı dikmeleri (kılavuz pabuçlu) ----
  const X0 = -0.54, X1 = 0.64, Z0 = -0.54, Z1 = 0.59, Y1 = KAT + 1.1, YO = KAT + 0.55
  ekle('platform', kt(KG, 0.06, KD, [KX, KAT - 0.03, KZ], M.sac), kt(KG, 0.22, 0.02, [KX, KAT - 0.17, 0.59], M.sac),
    ...[[X0, Z0], [X1, Z0], [X0, Z1], [X1, Z1]].map(([x, z]) => cubuk([x, KAT, z], [x, Y1, z], 0.014, M.kafes)),
    ...[Y1, YO].flatMap(y => [cubuk([X0, y, Z0], [X1, y, Z0], 0.011, M.kafes), cubuk([X1, y, Z0], [X1, y, Z1], 0.011, M.kafes), cubuk([X0, y, Z0], [X0, y, Z1], 0.011, M.kafes)]),
    ...Array.from({ length: 10 }, (_, i) => cubuk([X0 + (i + 1) * 0.107, KAT, Z0], [X0 + (i + 1) * 0.107, Y1, Z0], 0.005, M.kafes)),
    ...Array.from({ length: 10 }, (_, i) => cubuk([X1, KAT, Z0 + (i + 1) * 0.103], [X1, Y1, Z0 + (i + 1) * 0.103], 0.005, M.kafes)),
    kt(X1 - X0, 0.1, 0.008, [(X0 + X1) / 2, KAT + 0.05, Z0], M.kafes), kt(0.008, 0.1, Z1 - Z0, [X1, KAT + 0.05, (Z0 + Z1) / 2], M.kafes),
    kt(0.05, 1.97, 0.08, [-0.6, KAT + 0.865, -0.2], M.celik), kt(0.05, 1.97, 0.08, [-0.6, KAT + 0.865, 0.2], M.celik),
    kt(0.07, 0.07, 0.8, [-0.6, KAT + 1.85, -0.1], M.celik), kt(0.07, 0.06, 0.5, [-0.6, KAT - 0.09, 0], M.celik),
    ...[[KAT + 1.8, -0.2], [KAT + 1.8, 0.2], [KAT - 0.06, -0.2], [KAT - 0.06, 0.2]].map(([y, z]) => kt(0.1, 0.07, 0.06, [-0.675, y, z], M.siyah)))

  // ---- Hidrolik piston (yan direkli): taban plakası, silindir, keçe başlığı, krom mil, platform askısına bağlantı ----
  const PX = -0.68, PZ = -0.45, PU = 1.45, MU = KAT + 1.85
  ekle('piston', kt(0.16, 0.05, 0.16, [PX, DIP + 0.025, PZ], M.celik), mesh(new THREE.CylinderGeometry(0.05, 0.05, PU - 0.055, 20), M.celik, [PX, (PU + 0.055) / 2, PZ]),
    mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.05, 20), M.siyah, [PX, PU, PZ]), mesh(new THREE.CylinderGeometry(0.028, 0.028, MU - PU, 14), M.krom, [PX, (PU + MU) / 2, PZ]),
    kt(0.11, 0.08, 0.1, [-0.645, MU, PZ], M.celik))

  // ---- Hidrolik ünite (yan döşemede, kuyunun solunda): yağ tankı, motor, valf bloğu, manometre ----
  const HX = -1.06, HZ = -0.35
  ekle('hidrolik_unite', mesh(yb(0.3, 0.32, 0.4, 0.015), M.tank, [HX, KAT + 0.16, HZ]), mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.2, 22), M.motor, [HX, KAT + 0.42, HZ - 0.05]),
    mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 22), M.motor, [HX, KAT + 0.535, HZ - 0.05]), kt(0.08, 0.1, 0.12, [-0.87, KAT + 0.24, -0.3], M.celik),
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.015, 18), M.beyaz, [-0.87, KAT + 0.32, -0.26], ZEKSEN), kt(0.1, 0.012, 0.1, [HX + 0.04, KAT + 0.326, HZ + 0.12], M.siyah))

  // ---- Yağ hortumu: valf bloğundan panelden geçip kuyu dibinde pistona ----
  const hortumYolu = new THREE.CatmullRomCurve3([V(-0.84, 0.74, -0.3), V(-0.785, 0.72, -0.32), V(-0.77, 0.45, -0.36), V(-0.765, 0.2, -0.42), V(-0.73, 0.14, -0.45)])
  ekle('hortum', new THREE.Mesh(new THREE.TubeGeometry(hortumYolu, 28, 0.014, 8), M.lastik),
    mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.04, 10), M.krom, [-0.84, 0.74, -0.3], XEKSEN), mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.04, 10), M.krom, [-0.735, 0.14, -0.45], XEKSEN))

  // ---- Kat kapısı (çift kanatlı, menteşeli, kafes): kasa, iki kanat kapalı, eşik ----
  function kanat(L, H) {
    const g = new THREE.Group()
    g.add(kt(0.03, H, 0.03, [-0.015, H / 2, 0], M.kapi), kt(0.03, H, 0.03, [-L + 0.015, H / 2, 0], M.kapi),
      ...[0.015, H / 2, H - 0.015].map(y => kt(L, 0.03, 0.03, [-L / 2, y, 0], M.kapi)), kt(L, 0.2, 0.006, [-L / 2, 0.12, 0], M.kapi),
      ...[1, 2, 3, 4, 5].map(k => cubuk([-L * k / 6, 0.03, 0], [-L * k / 6, H - 0.03, 0], 0.006, M.kapi)),
      ...[0.3, H - 0.3].map(y => mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.08, 10), M.siyah, [0, y, 0])))
    return g
  }
  const solKanat = kanat(0.5, 1.95), sagKanat = kanat(0.5, 1.95)
  solKanat.position.set(-0.45, KAT, 0.765); solKanat.rotation.y = Math.PI
  sagKanat.position.set(0.55, KAT, 0.765)
  ekle('kat_kapisi', solKanat, sagKanat, kt(0.05, 2.06, 0.06, [-0.475, KAT + 1.03, 0.72], M.profil), kt(0.05, 2.06, 0.06, [0.575, KAT + 1.03, 0.72], M.profil),
    kt(1.1, 0.06, 0.06, [0.05, KAT + 2.03, 0.72], M.profil), kt(1.0, 0.012, 0.08, [0.05, KAT + 0.006, 0.74], M.krom))
  // Kapı kilidi (elektromekanik): kasa üstünde kilit kutusu + sarı kanca
  ekle('kapi_kilidi', mesh(yb(0.12, 0.07, 0.04, 0.006), M.siyah, [0.17, KAT + 2.03, 0.77]), kt(0.03, 0.05, 0.02, [0.1, KAT + 1.97, 0.765], M.sari))
  // Kapı kontağı (kapı açıkken çalışmama): kasa üstünde makaralı şalter
  ekle('kapi_kontagi', mesh(yb(0.05, 0.07, 0.035, 0.005), M.pano, [-0.1, KAT + 2.03, 0.768]), cubuk([-0.1, KAT + 2.0, 0.78], [-0.08, KAT + 1.96, 0.785], 0.004, M.siyah),
    mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.012, 12), M.siyah, [-0.08, KAT + 1.96, 0.785], ZEKSEN))

  // ---- Kumanda butonyeri (kapının sağında): çağırma butonları (yukarı / aşağı) + acil stop butonu (sarı halka, kırmızı mantar) ----
  ekle('butonyer', mesh(yb(0.09, 0.22, 0.04, 0.008), M.pano, [0.7, KAT + 1.2, 0.726]),
    mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 16), M.yesil, [0.7, KAT + 1.265, 0.75], ZEKSEN), mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 16), M.siyah, [0.7, KAT + 1.19, 0.75], ZEKSEN))
  ekle('acil_stop', mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.008, 18), M.sari, [0.7, KAT + 1.12, 0.75], ZEKSEN), mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.012, 14), M.kirmizi, [0.7, KAT + 1.12, 0.758], ZEKSEN),
    mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.012, 20), M.kirmizi, [0.7, KAT + 1.12, 0.77], ZEKSEN))

  // ---- Paraşüt fren tertibatı: dikmelerin altında rayı saran kama kutuları + bağlantı mili ----
  ekle('parasut_fren', ...[-0.2, 0.2].map(z => mesh(yb(0.07, 0.09, 0.09, 0.008), M.sari, [-0.72, KAT - 0.17, z])),
    cubuk([-0.68, KAT - 0.17, -0.2], [-0.68, KAT - 0.17, 0.2], 0.008, M.celik), cubuk([-0.68, KAT - 0.17, 0.12], [-0.62, KAT - 0.08, 0.12], 0.006, M.celik))

  // ---- Alt son konum şalteri: soldaki ön raya braketle bağlı makaralı şalter ----
  ekle('limit_salteri', kt(0.02, 0.03, 0.14, [-0.76, KAT + 0.15, 0.3], M.celik), mesh(yb(0.05, 0.09, 0.05, 0.006), M.sari, [-0.72, KAT + 0.15, 0.36]),
    cubuk([-0.72, KAT + 0.2, 0.36], [-0.69, KAT + 0.25, 0.36], 0.004, M.siyah), mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 12), M.siyah, [-0.69, KAT + 0.25, 0.36], ZEKSEN))

  // ---- Tamponlar (kuyu dibi, platformun altında): bağlantı plakası üstünde iki poliüretan tampon ----
  ekle('tampon', ...[-0.15, 0.35].flatMap(x => [kt(0.14, 0.02, 0.14, [x, DIP + 0.01, KZ], M.celik), mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.15, 18), M.lastik, [x, DIP + 0.095, KZ])]))

  // ---- Levhalar: "İNSAN BİNMEZ" uyarısı ve periyodik kontrol etiketi (kapının solunda), kapasite levhası (platform arka kafesinde) ----
  const uyariDoku = tuvalDoku(300, 210, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffc107'; c.fillRect(0, 0, w, 58); c.strokeStyle = '#c62828'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10)
    c.textAlign = 'center'; c.fillStyle = '#1c1e21'; c.font = '800 38px Segoe UI, Arial'; c.fillText('DİKKAT', w / 2, 44)
    c.fillStyle = '#c62828'; c.font = '900 46px Segoe UI, Arial'; c.fillText('İNSAN', w / 2, 114); c.fillText('BİNMEZ', w / 2, 168)
  })
  ekle('uyari_levhasi', mesh(new THREE.PlaneGeometry(0.22, 0.154), new THREE.MeshStandardMaterial({ map: uyariDoku, roughness: 0.6 }), [-0.65, KAT + 1.45, 0.712]))
  // Taslaktaki dikdörtgen P.K. etiketi (yardimci.js'teki yuvarlak etiket değil)
  const pkDoku = tuvalDoku(150, 200, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1e8e5a'; c.fillRect(0, 0, w, 56); c.strokeStyle = '#1e8e5a'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.font = '800 34px Segoe UI, Arial'; c.fillText('P.K.', w / 2, 41)
    c.fillStyle = '#1e8e5a'; c.font = '800 32px Segoe UI, Arial'; c.fillText('YEŞİL', w / 2, 112); c.font = '700 30px Segoe UI, Arial'; c.fillText('2027', w / 2, 162)
  })
  ekle('pk_etiketi', mesh(new THREE.PlaneGeometry(0.1, 0.133), new THREE.MeshStandardMaterial({ map: pkDoku, roughness: 0.6 }), [-0.65, KAT + 1.08, 0.712]))
  const kapasiteDoku = tuvalDoku(260, 160, (c, w, h) => {
    c.fillStyle = '#f3f1ea'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1c1e21'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8)
    c.textAlign = 'center'; c.fillStyle = '#1c1e21'; c.font = '700 26px Segoe UI, Arial'; c.fillText('KAPASİTE', w / 2, 44); c.font = '900 64px Segoe UI, Arial'; c.fillText('500 kg', w / 2, 120)
  })
  ekle('kapasite_levhasi', kt(0.22, 0.14, 0.006, [0.05, KAT + 0.75, -0.535], M.celik), mesh(new THREE.PlaneGeometry(0.2, 0.123), new THREE.MeshStandardMaterial({ map: kapasiteDoku, roughness: 0.6 }), [0.05, KAT + 0.75, -0.53]))
}

export default {
  ADLAR: MODEL_PARCALARI['yuk-asansoru'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 3.2, platform: { r: [1.5, 1.53], olcek: 1, z: true }
}
