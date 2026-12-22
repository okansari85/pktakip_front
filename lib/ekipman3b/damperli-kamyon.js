// Damperli kamyon (8×4, 20 m³, damper hafif kalkık) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\damperli-kamyon-bulgu-3b.html.
// Model: araç x boyunca, kabin +x'te; sürücü solda (-z); y yukarı; ölçüler metre (sahne ölçeği küçültülmüş).
// Taslaktaki gibi: asfalt zemin ve park çizgileri modelin parçası (kadraja girer); yuvarlak platform gizli (platform.olcek 0).
// Taslaktan farkı: lastik anahtarı sekiz lastiği kapsar (taslakta yalnız sol 3. aks); işaret noktaları bütün parçalarda (altısı taslaktan; kaldırma silindiri,
// emniyet desteği, arka kapak kilidi ve aynanın noktaları parçanın içinden görünen yüzüne alındı); dikey kadraj payı sahne.js'teki gibi %15.
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): emniyet desteğinin pimi ve arka kapağın iki kilidi takılı, aynalar sağlam.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

const rad = THREE.MathUtils.degToRad
// Aks yerleri (2 ön yönlü + 2 arka çekici aks), teker yarıçapı / ekseni / iz yarısı
const AKS = [0.86, 0.6, -0.5, -0.76], TR = 0.105, TY = 0.105, TZ = 0.22
// Damper: arka menteşe noktası, kalkış açısı; BP(s, k, z) = damper tabanı boyunca s (öne), tabana dik k (yukarı)
const PX = -0.93, PY = 0.29, DA = rad(13), CD = Math.cos(DA), SD = Math.sin(DA)
const BP = (s, k = 0, z = 0) => [PX + s * CD - k * SD, PY + s * SD + k * CD, z]
// Kaldırma silindiri: şasideki alt bağlantı, damper ön yüzündeki üst bağlantı
const CA = [0.66, 0.25, 0], CB = BP(1.58, 0.16)
const ara = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
// Kabin ortası
const KX = 0.9, KY = 0.455

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  kaldirma_silindiri: [...ara(CA, CB, 0.55).slice(0, 2), 0.036], emniyet_destegi: [0.249, 0.4, 0.116], arka_kapak_kilidi: BP(-0.0675, 0.06, 0.235), lastik: [AKS[2], 0.16, -TZ - 0.04],
  geri_vites_ikazi: [-0.97, 0.155, 0.06], ayna: [1.098, 0.47, 0.335],
  kabin: [0.95, 0.42, 0.25], sasi: [0.1, 0.23, 0.1225], damper: BP(0.61, 0.2, 0.26), arka_kapak: BP(-0.0375, 0.155, -0.1), hortum: [0.52, 0.309, -0.13],
  yan_koruma: [-0.1, 0.2, 0.278], arka_bariyer: [-1.01, 0.095, 0.1], camurluk: [AKS[2], TY + 0.125, TZ], far: [KX + 0.1795, 0.3, 0.18], stop_lambasi: [-0.99, 0.2, 0.19],
  ikaz_lambasi: [KX - 0.06, 0.757, 0], teker_takozu: [0.12, 0.145, 0.322], yangin_sondurucu: [KX - 0.195, 0.36, 0.192], reflektif_serit: BP(0.585, 0.035, 0.2705),
  pk_etiketi: [KX + 0.04, 0.37, -0.2512]
}
// Noktanın baktığı yön (yüzey normali): kamera bu yüzün gerisindeyse nokta arkada. Kamyon uzun: eksene göre değil, noktanın yüzüne göre (taslaktaki kural).
// Yönü olmayan nokta (iki yandan da görünen hortum) her açıdan görünür. Aynanın noktası geniş açı aynasının arka (cam) yüzünde.
// Yönler ışın taramasıyla ayarlandı (kamera yörüngesinden noktaya: gerçekten görünüyor mu): aşağı eğik yön (y < 0) görünür açı aralığını daraltır,
// çünkü kamera hep yukarıdan bakar (ör. iki parça arasında yalnız yandan görünen nokta).
const YON = {
  kaldirma_silindiri: [0, -0.6, 0.5], emniyet_destegi: [0.3, -0.6, 1], arka_kapak_kilidi: [-1, -0.3, 0], lastik: [0, 0, -1], geri_vites_ikazi: [-1, -0.6, 0], ayna: [-0.7, -1, 0.7],
  kabin: [0, 0, 1], sasi: [0, 0, 1], damper: [0, 0, 1], arka_kapak: [-1, -0.2, 0], yan_koruma: [0, 0, 1], arka_bariyer: [-1, 0, 0],
  camurluk: [0, -0.3, 1], far: [1, 0, 0], stop_lambasi: [-1, 0, 0], ikaz_lambasi: [0.3, 1, 0], teker_takozu: [0, 0, 1], yangin_sondurucu: [-0.3, -0.6, 1], reflektif_serit: [0, 0, 1],
  pk_etiketi: [0, 0, -1]
}
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı; dolgular style ile). Hepsi taslaktan. ----
const DG = 'style="fill:#9aa0a6"', SR = 'style="fill:#f2b705"', LS = 'style="fill:#2b2f34"'
const CIZIM = {
  kabin: `<path class="cz" style="fill:#eceae4" d="M14 84V22Q14 12 24 12H70Q80 12 82 22L88 84Z"/><path class="cz" style="fill:#cfe3ef" d="M22 20H70Q75 20 76 26L79 44H22Z"/>
    <path class="cz ince" d="M50 44V82"/><rect class="cz koyu" x="56" y="54" width="10" height="4" rx="1"/><path class="cz" d="M4 88H96"/><path class="kus" d="M32 22L40 31L36 35L48 42"/>`,
  sasi: `<rect class="cz dolu" x="4" y="34" width="92" height="12" rx="1"/><rect class="cz dolu" x="4" y="56" width="92" height="12" rx="1"/>
    <path class="cz" d="M20 46V56M44 46V56M68 46V56M88 46V56" style="stroke-width:4"/><path class="kus" d="M54 32L58 40L52 44L57 50"/>`,
  lastik: `<circle class="cz" cx="50" cy="50" r="40" ${LS}/><circle class="cz dolu" cx="50" cy="50" r="22"/><circle class="cz koyu" cx="50" cy="50" r="7"/>
    ${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => `<path class="cz ince" style="stroke:#7b8189" d="M${50 + 32 * Math.cos(a * Math.PI / 180)} ${50 + 32 * Math.sin(a * Math.PI / 180)}L${50 + 39 * Math.cos(a * Math.PI / 180)} ${50 + 39 * Math.sin(a * Math.PI / 180)}"/>`).join('')}
    <path class="kus" d="M22 22A40 40 0 0 1 50 10" style="stroke-width:3.4"/><path class="kus" d="M74 66L82 72L78 76L86 80"/>`,
  damper: `<path class="cz" ${DG} d="M8 64L84 30L90 44L14 78Z"/><path class="cz ince" d="M28 56L32 70M48 47L52 61M68 38L72 52"/><path class="cz" d="M6 86H94"/>
    <rect class="cz koyu" x="8" y="78" width="80" height="6"/><path class="kus" d="M40 50Q46 58 54 50"/><path class="kus" d="M58 42L62 48L58 52"/>`,
  arka_kapak: `<rect class="cz" ${DG} x="20" y="22" width="60" height="62" rx="2"/><path class="cz ince" d="M22 42H78M22 64H78"/><path class="cz" d="M14 18H86" style="stroke-width:4"/>
    <circle class="cz koyu" cx="20" cy="18" r="4"/><circle class="cz koyu" cx="80" cy="18" r="4"/><path class="kus" d="M78 84L88 74M70 86L84 90"/><path class="kus" d="M80 62L86 70L80 76"/>`,
  arka_kapak_kilidi: `<rect class="cz" ${DG} x="8" y="8" width="44" height="62" rx="2"/><path class="cz dolu" d="M52 52H76V66Q76 82 60 82H52Z"/><circle class="cz koyu" cx="62" cy="66" r="5"/>
    <path class="cz" d="M30 20L30 50" style="stroke:#f2b705;stroke-width:5"/><path class="kus" d="M54 82Q66 84 74 72" style="stroke-width:3.4"/><path class="kus" d="M80 76l8 4M78 84l8 6"/>`,
  kaldirma_silindiri: `<rect class="cz koyu" x="38" y="56" width="24" height="32" rx="2"/><rect class="cz" style="fill:#dfe3e8" x="41" y="34" width="18" height="22"/>
    <rect class="cz" style="fill:#dfe3e8" x="44" y="14" width="12" height="20"/><circle class="cz dolu" cx="50" cy="10" r="5"/><circle class="cz dolu" cx="50" cy="92" r="5"/>
    <path class="cz ince" d="M38 56H62M41 34H59"/>${damla(66, 40)}${damla(70, 54)}${damla(64, 70)}`,
  hortum: `<path class="cz" d="M10 80Q30 80 40 56T86 20" style="stroke-width:7"/><rect class="cz dolu" x="4" y="74" width="12" height="12" rx="2"/>
    <rect class="cz dolu" x="80" y="12" width="12" height="12" rx="2" transform="rotate(-30 86 18)"/><path class="kus" d="M46 46L52 52M50 42L56 48"/>${damla(56, 60)}${damla(60, 72)}`,
  emniyet_destegi: `<path class="cz" ${DG} d="M4 22L96 8V18L4 32Z"/><rect class="cz koyu" x="4" y="82" width="92" height="10"/>
    <rect class="cz" ${SR} x="44" y="28" width="12" height="54"/><path class="cz" style="fill:#2b2f34" d="M44 44H56V50H44ZM44 62H56V68H44Z"/>
    <circle class="kus" cx="50" cy="76" r="4" stroke-dasharray="2 2"/><path class="kus" d="M62 70l10 10M72 70l-10 10"/>`,
  yan_koruma: `<path class="cz" d="M6 36H94" style="stroke-width:6"/><path class="cz" d="M6 62H40Q50 72 60 62H94" style="stroke-width:6;stroke:#2b2f34"/>
    <path class="cz ince" d="M24 30V68M76 30V68"/><path class="kus" d="M40 62Q50 74 60 62" style="stroke-width:3.4"/><circle class="kus" cx="76" cy="62" r="4" stroke-dasharray="2 2"/>`,
  arka_bariyer: `<rect class="cz koyu" x="28" y="10" width="10" height="44"/><rect class="cz koyu" x="62" y="10" width="10" height="44"/>
    <path class="cz" style="fill:#8a9097" d="M6 54H94V68H60L50 74L40 68H6Z"/><path class="kus" d="M40 68L50 74L60 68"/><path class="kus" d="M66 50L70 56L66 60"/>`,
  camurluk: `<path class="cz" d="M10 56A40 40 0 0 1 90 56" style="stroke-width:6"/><circle class="cz" cx="50" cy="66" r="30" ${LS}/><circle class="cz dolu" cx="50" cy="66" r="12"/>
    <rect class="cz" ${LS} x="88" y="40" width="8" height="40"/><path class="kus" d="M88 62L92 68L88 74L94 80"/>`,
  ayna: `<path class="cz" d="M8 30H40V86" style="stroke-width:3"/><rect class="cz" style="fill:#2b2f34" x="40" y="10" width="40" height="46" rx="4"/><rect class="cz" style="fill:#cfe3ef" x="44" y="14" width="32" height="38" rx="2"/>
    <rect class="cz" style="fill:#2b2f34" x="40" y="60" width="40" height="26" rx="4"/><rect class="cz" style="fill:#cfe3ef" x="44" y="64" width="32" height="18" rx="2"/>
    <path class="kus" d="M60 73L48 65M60 73L74 66M60 73L52 82M60 73L72 81"/>`,
  far: `<rect class="cz koyu" x="10" y="28" width="80" height="44" rx="8"/><rect class="cz" style="fill:#f5f7fa" x="16" y="34" width="68" height="32" rx="5"/>
    <circle class="cz dolu" cx="34" cy="50" r="10"/><circle class="cz dolu" cx="64" cy="50" r="10"/><path class="kus" d="M50 34L56 46L48 52L58 66M56 46L70 40"/>`,
  stop_lambasi: `<rect class="cz koyu" x="10" y="30" width="80" height="40" rx="5"/><rect class="cz dolu" x="16" y="36" width="44" height="28" rx="3"/><rect class="cz" style="fill:#ffb74d" x="64" y="36" width="20" height="28" rx="3"/>
    <path class="kus" d="M24 42l20 16M44 42l-20 16"/>`,
  ikaz_lambasi: `<rect class="cz koyu" x="30" y="70" width="40" height="12" rx="2"/><path class="cz" style="fill:#ffb74d" d="M34 70V44Q34 28 50 28Q66 28 66 44V70Z"/><path class="cz ince" d="M34 52H66"/>
    <path class="kus" d="M76 14l12 12M88 14l-12 12"/>`,
  geri_vites_ikazi: `<rect class="cz" style="fill:#2b2f34" x="12" y="30" width="36" height="40" rx="5"/><circle class="cz dolu" cx="30" cy="50" r="12"/>
    <path class="cz kesik" d="M58 38Q66 50 58 62M68 30Q80 50 68 70"/><path class="kus" d="M74 40l16 20M90 40l-16 20"/>`,
  teker_takozu: `<circle class="cz" cx="34" cy="50" r="32" ${LS}/><circle class="cz dolu" cx="34" cy="50" r="12"/><path class="cz" ${SR} d="M62 82V74Q66 60 76 52H92V82Z"/>
    <path class="cz" d="M4 82H96"/><path class="kus" d="M80 54L78 64L84 70L80 80"/>`,
  yangin_sondurucu: `<rect class="cz dolu" x="34" y="30" width="32" height="62" rx="10"/><path class="cz koyu" d="M42 30V20H58V30Z"/><path class="cz" d="M58 22H74L80 30" style="stroke-width:3"/>
    <circle class="cz" style="fill:#fff" cx="50" cy="52" r="11"/><path d="M42 49A9 9 0 0 1 58 49" style="fill:none;stroke:#2e7d32;stroke-width:3"/><path class="kus" d="M50 52L41 58"/>`,
  reflektif_serit: `<rect class="cz" ${DG} x="6" y="20" width="88" height="48" rx="2"/><path class="cz ince" d="M30 20V68M54 20V68M78 20V68"/>
    <rect x="8" y="72" width="16" height="8" style="fill:#ffd54f;stroke:#2b2f34;stroke-width:1.2"/><rect x="30" y="72" width="16" height="8" style="fill:#ffd54f;stroke:#2b2f34;stroke-width:1.2"/>
    <rect class="kus" x="52" y="72" width="16" height="8" stroke-dasharray="2.5 2"/><rect class="kus" x="74" y="72" width="16" height="8" stroke-dasharray="2.5 2"/>`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (beyaz kabin, gri damper, koyu şasi, siyah lastik, asfalt) ----
const malzemeler = mat => ({
  beyaz: mat('#eceae4', 0.15, 0.45), damper: mat('#9aa0a6', 0.45, 0.5), ic: mat('#7e848a', 0.4, 0.7), celik: mat('#3d4248', 0.45, 0.5), gri: mat('#8a9097', 0.3, 0.5),
  lastik: mat('#18191b', 0, 0.88), jant: mat('#a7aeb5', 0.7, 0.35), krom: mat('#dfe3e8', 1, 0.15), siyah: mat('#1c1e21', 0.1, 0.6), hortum: mat('#111214', 0, 0.7),
  sari: mat('#f2b705', 0.2, 0.45), turuncu: mat('#ff9800', 0.1, 0.3), stop: mat('#c62828', 0.1, 0.3), lamba: mat('#f5f7fa', 0.3, 0.15), refsari: mat('#ffd54f', 0.1, 0.3), refbeyaz: mat('#ffffff', 0.1, 0.3),
  sondurucu: mat('#c62828', 0.2, 0.4), asfalt: mat('#5c5f63', 0, 0.95), cizgi: mat('#e8e6df', 0, 0.8), cam: mat('#8fb6cc', 0.3, 0.1, { transparent: true, opacity: 0.6 })
})

const kt = (w, h, d) => new THREE.BoxGeometry(w, h, d)
const silZ = (r1, r2, h, s = 20, ...ek) => new THREE.CylinderGeometry(r1, r2, h, s, 1, ...ek).rotateX(Math.PI / 2)
// Damper ekseninde duran parça grubu (yerel x = taban boyunca s, yerel y = tabana dik k)
function damperGrubu(...nesneler) { const g = new THREE.Group(); g.position.set(PX, PY, 0); g.rotation.z = DA; g.add(...nesneler); return g }
const doku = d => new THREE.MeshStandardMaterial({ map: d, roughness: 0.5 })
// Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (vurgu.isik; stop lambası ve söndürücü zaten kırmızı, ikaz lambası turuncu: fark edilsin).
// sahne.js yalnız ışığı (emissive) olan malzemeyi ışıttığı için anahtarlı parçaların ışıksız malzemelerine gözle görülmeyen bir ışık (#000001) verilir.
const isikli = ekle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && m.material.emissive && !m.material.emissive.getHex()) m.material.emissive.setHex(1) })
  ekle(ad, ...nesneler)
}

function modelKur(model, ekleAsil, M) {
  const ekle = isikli(ekleAsil)

  // ---- Asfalt zemin + park çizgileri (modelin parçası: kadraj hesabına girer) ----
  ekle(null, mesh(yb(2.3, 0.04, 0.95, 0.012), M.asfalt, [0.05, -0.02, 0]))
  for (const z of [-0.42, 0.42]) ekle(null, mesh(kt(2.2, 0.002, 0.018), M.cizgi, [0.05, 0.001, z]))

  // ---- Şasi: iki boyuna kiriş, traversler, damper alt şasisi, arka menteşe kulakları ----
  const sasi = []
  for (const z of [-0.1, 0.1]) sasi.push(mesh(kt(1.98, 0.08, 0.045), M.celik, [0.03, 0.21, z]), mesh(kt(1.44, 0.03, 0.05), M.celik, [-0.2, 0.265, z]),
    mesh(kt(0.05, 0.05, 0.035), M.celik, [PX, 0.27, z * 1.25]))
  for (const x of [0.95, 0.66, 0.2, -0.3, -0.63, -0.93]) sasi.push(mesh(kt(0.03, 0.05, 0.2), M.celik, [x, 0.21, 0]))
  sasi.push(mesh(silZ(0.012, 0.012, 0.3, 10), M.krom, [PX, 0.285, 0]))
  ekle('sasi', ...sasi)

  // ---- Akslar ve tekerler: 4 aks, 8 teker (lastik, jant, poyra); arka akslarda diferansiyel ve makas ----
  AKS.forEach((x, i) => {
    ekle(null, mesh(silZ(0.02, 0.02, 2 * TZ, 12), M.celik, [x, TY, 0]))
    if (i > 1) ekle(null, mesh(new THREE.SphereGeometry(0.045, 16, 12), M.celik, [x, TY, 0]))
    for (const z of [-0.1, 0.1]) ekle(null, mesh(kt(0.2, 0.025, 0.04), M.celik, [x, 0.155, z]))
    for (const sz of [-1, 1]) {
      const z = sz * TZ
      ekle('lastik', mesh(silZ(TR, TR, 0.075, 28), M.lastik, [x, TY, z]), mesh(silZ(0.062, 0.062, 0.078, 24), M.jant, [x, TY, z]),
        mesh(silZ(0.022, 0.022, 0.084, 12), M.celik, [x, TY, z]))
    }
  })

  // ---- Kabin: beyaz gövde, ön ve yan camlar, ızgara, tampon, basamaklar, kapı çizgisi; içeride gösterge paneli, direksiyon ve takograf ----
  const takoDoku = tuvalDoku(128, 48, (c, w, h) => { c.fillStyle = '#16191c'; c.fillRect(0, 0, w, h); c.fillStyle = '#7cd67c'; c.font = '700 20px Segoe UI, Arial'; c.fillText('12:48  86', 10, 31) })
  const kabin = [mesh(yb(0.34, 0.43, 0.5, 0.035), M.beyaz, [KX, KY, 0]), mesh(yb(0.3, 0.03, 0.46, 0.012), M.beyaz, [KX - 0.01, 0.68, 0]),
    mesh(new THREE.PlaneGeometry(0.44, 0.17), M.cam, [KX + 0.1705, 0.55, 0], [0, Math.PI / 2, 0]),
    mesh(kt(0.006, 0.11, 0.34), M.siyah, [KX + 0.17, 0.36, 0]), mesh(yb(0.05, 0.06, 0.52, 0.01), M.gri, [KX + 0.185, 0.245, 0]),
    mesh(yb(0.07, 0.04, 0.44, 0.01), M.siyah, [KX + 0.12, 0.465, 0]), mesh(new THREE.TorusGeometry(0.035, 0.006, 8, 20), M.siyah, [KX + 0.09, 0.5, -0.12], [0, Math.PI / 2 - 0.5, 0]),
    mesh(kt(0.03, 0.022, 0.06), M.siyah, [KX + 0.13, 0.49, 0.06]), mesh(new THREE.PlaneGeometry(0.05, 0.018), doku(takoDoku), [KX + 0.1455, 0.49, 0.06], [0, Math.PI / 2, 0])]
  for (const sz of [-1, 1]) kabin.push(mesh(new THREE.PlaneGeometry(0.16, 0.14), M.cam, [KX + 0.04, 0.55, sz * 0.2505], [0, sz < 0 ? Math.PI : 0, 0]),
    mesh(kt(0.004, 0.2, 0.003), M.siyah, [KX - 0.06, 0.4, sz * 0.2505]), mesh(yb(0.08, 0.015, 0.05, 0.004), M.siyah, [KX + 0.02, 0.26, sz * 0.255]),
    mesh(kt(0.03, 0.008, 0.004), M.siyah, [KX - 0.03, 0.44, sz * 0.2515]))
  ekle('kabin', ...kabin)

  // ---- Damper kasası: taban, yan duvarlar (üst kuşak, dikey nervürler, alt kuşak), ön duvar, kabin koruma dili, silindir bağlantı kulağı ----
  const dmp = [mesh(yb(1.52, 0.035, 0.52, 0.008), M.damper, [0.75, 0.0175, 0]), mesh(kt(1.46, 0.002, 0.48), M.ic, [0.76, 0.036, 0]),
    mesh(yb(0.035, 0.33, 0.54, 0.008), M.damper, [1.5, 0.18, 0]), mesh(yb(0.09, 0.02, 0.54, 0.006), M.damper, [1.55, 0.345, 0]), mesh(kt(0.08, 0.06, 0.08), M.celik, [1.555, 0.16, 0])]
  for (const z of [-0.1, 0.1]) dmp.push(mesh(kt(1.5, 0.02, 0.04), M.celik, [0.75, -0.01, z]), mesh(kt(0.05, 0.03, 0.03), M.celik, [0, -0.015, z * 1.25]))
  for (const sz of [-1, 1]) {
    dmp.push(mesh(yb(1.52, 0.3, 0.02, 0.006), M.damper, [0.75, 0.185, sz * 0.25]), mesh(yb(1.54, 0.03, 0.035, 0.008), M.damper, [0.75, 0.335, sz * 0.25]),
      mesh(kt(1.52, 0.03, 0.03), M.damper, [0.75, 0.035, sz * 0.255]))
    for (let s = 0.2; s < 1.45; s += 0.275) dmp.push(mesh(kt(0.025, 0.26, 0.012), M.damper, [s, 0.19, sz * 0.264]))
  }
  ekle('damper', damperGrubu(...dmp))

  // ---- Arka kapak: üstten menteşeli levha, yatay takviyeler, menteşe mili ve kolları ----
  ekle('arka_kapak', damperGrubu(mesh(yb(0.025, 0.3, 0.5, 0.006), M.damper, [-0.025, 0.185, 0]), mesh(kt(0.01, 0.02, 0.48), M.damper, [-0.041, 0.12, 0]),
    mesh(kt(0.01, 0.02, 0.48), M.damper, [-0.041, 0.26, 0]), mesh(silZ(0.012, 0.012, 0.56, 12), M.krom, [-0.02, 0.35, 0]),
    mesh(kt(0.05, 0.022, 0.02), M.celik, [0.0, 0.35, -0.272]), mesh(kt(0.05, 0.022, 0.02), M.celik, [0.0, 0.35, 0.272])))

  // ---- Arka kapak kilidi: alt köşelerde kilit kancası + kilit kolu ----
  const kilit = []
  for (const sz of [-1, 1]) kilit.push(mesh(kt(0.035, 0.04, 0.028), M.celik, [-0.05, 0.06, sz * 0.235]), mesh(silZ(0.008, 0.008, 0.04, 10), M.krom, [-0.05, 0.06, sz * 0.235]),
    cubuk([-0.05, 0.075, sz * 0.25], [-0.05, 0.16, sz * 0.272], 0.006, M.sari))
  ekle('arka_kapak_kilidi', damperGrubu(...kilit))

  // ---- Reflektif şeritler: yan alt kuşakta sarı, arka kapakta kırmızı-beyaz kontur işareti ----
  const ref = []
  for (const sz of [-1, 1]) for (let s = 0.06; s < 1.44; s += 0.12) ref.push(mesh(new THREE.PlaneGeometry(0.09, 0.018), M.refsari, [s + 0.045, 0.035, sz * 0.2705], [0, sz < 0 ? Math.PI : 0, 0]))
  for (let i = 0; i < 8; i++) ref.push(mesh(new THREE.PlaneGeometry(0.06, 0.02), i % 2 ? M.refbeyaz : M.stop, [-0.0465, 0.19, -0.21 + i * 0.06], [0, -Math.PI / 2, 0]))
  ekle('reflektif_serit', damperGrubu(...ref))

  // ---- Damper kaldırma silindiri: önde, 3 kademeli teleskopik (gövde + iki krom kademe), alt mafsal kulağı ----
  ekle('kaldirma_silindiri', cubuk(CA, ara(CA, CB, 0.45), 0.045, M.celik), cubuk(ara(CA, CB, 0.43), ara(CA, CB, 0.75), 0.036, M.krom), cubuk(ara(CA, CB, 0.73), CB, 0.027, M.krom),
    mesh(kt(0.03, 0.012, 0.11), M.celik, ara(CA, CB, 0.45)), mesh(silZ(0.025, 0.025, 0.1, 14), M.celik, CA), mesh(silZ(0.02, 0.02, 0.1, 14), M.celik, CB))

  // ---- PTO / hidrolik tank (sol şasi yanında) + kaldırma silindiri besleme hortumu ----
  ekle(null, mesh(yb(0.18, 0.12, 0.09, 0.012), M.celik, [0.35, 0.26, -0.185]), mesh(silZ(0.012, 0.012, 0.02, 10), M.siyah, [0.3, 0.325, -0.185]),
    mesh(kt(0.06, 0.05, 0.05), M.celik, [0.56, 0.16, -0.05]))
  const V = (x, y, z) => new THREE.Vector3(x, y, z)
  const hYol = new THREE.CatmullRomCurve3([V(0.42, 0.29, -0.16), V(0.52, 0.3, -0.13), V(0.6, 0.27, -0.07), V(0.645, 0.25, -0.03)])
  const hYol2 = new THREE.CatmullRomCurve3([V(0.56, 0.18, -0.05), V(0.5, 0.2, -0.12), V(0.44, 0.25, -0.17)])
  ekle('hortum', mesh(new THREE.TubeGeometry(hYol, 20, 0.009, 8), M.hortum), mesh(new THREE.TubeGeometry(hYol2, 16, 0.008, 8), M.hortum),
    mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.02, 10), M.krom, [0.42, 0.29, -0.16], [0, 0, Math.PI / 2]))

  // ---- Damper emniyet desteği: sağ alt şasi üstünde menteşeli, kalkık damper tabanına dayanan sarı-siyah çubuk ----
  const ED0 = [0.24, 0.28, 0.1], ED1 = [0.26, BP((0.26 - PX) / CD, -0.02)[1], 0.1]
  ekle('emniyet_destegi', cubuk(ED0, ED1, 0.016, M.sari, true), cubuk(ara(ED0, ED1, 0.3), ara(ED0, ED1, 0.38), 0.0175, M.siyah, true),
    cubuk(ara(ED0, ED1, 0.6), ara(ED0, ED1, 0.68), 0.0175, M.siyah, true), mesh(kt(0.05, 0.02, 0.05), M.celik, ED0), mesh(kt(0.045, 0.015, 0.05), M.celik, ED1, [0, 0, DA]),
    mesh(silZ(0.006, 0.006, 0.05, 8), M.krom, [ED0[0], ED0[1] + 0.012, 0.1]))

  // ---- Yan koruma (bisiklet bariyeri): iki yanda iki yatay boru, şasiye bağlantı kolları ----
  const yk = []
  for (const sz of [-1, 1]) {
    for (const y of [0.115, 0.2]) yk.push(mesh(yb(0.84, 0.025, 0.012, 0.004), M.gri, [0.05, y, sz * 0.272]))
    for (const x of [0.4, 0.02, -0.3]) yk.push(mesh(kt(0.02, 0.11, 0.012), M.celik, [x, 0.16, sz * 0.265]), mesh(kt(0.02, 0.02, 0.16), M.celik, [x, 0.215, sz * 0.19]))
  }
  ekle('yan_koruma', ...yk)

  // ---- Arka alt çarpma koruması (bariyer): yatay kiriş, iki dikme ----
  ekle('arka_bariyer', mesh(yb(0.05, 0.05, 0.48, 0.006), M.gri, [-0.985, 0.095, 0]), cubuk([-0.95, 0.19, -0.13], [-0.98, 0.1, -0.13], 0.012, M.celik, true),
    cubuk([-0.95, 0.19, 0.13], [-0.98, 0.1, 0.13], 0.012, M.celik, true))
  for (let i = 0; i < 6; i++) ekle(null, mesh(new THREE.PlaneGeometry(0.07, 0.02), i % 2 ? M.refbeyaz : M.stop, [-1.0105, 0.095, -0.2 + i * 0.08], [0, -Math.PI / 2, 0]))

  // ---- Arka lamba kirişi: stop lambaları (kırmızı) + sinyal (turuncu) ----
  ekle(null, mesh(kt(0.03, 0.05, 0.5), M.celik, [-0.96, 0.2, 0]))
  const stop = []
  for (const sz of [-1, 1]) stop.push(mesh(yb(0.02, 0.04, 0.09, 0.005), M.stop, [-0.98, 0.2, sz * 0.19]), mesh(yb(0.021, 0.04, 0.03, 0.005), M.turuncu, [-0.98, 0.2, sz * 0.12]))
  ekle('stop_lambasi', ...stop)

  // ---- Sesli geri ikaz: arka traverste siyah hoparlör kutusu ----
  ekle('geri_vites_ikazi', mesh(yb(0.03, 0.035, 0.05, 0.006), M.siyah, [-0.96, 0.155, 0.06]), mesh(new THREE.CircleGeometry(0.012, 16), M.gri, [-0.9755, 0.155, 0.06], [0, -Math.PI / 2, 0]))

  // ---- Çamurluklar: ikinci ön aks ve iki arka aksta yarım çember çamurluk, son aksın arkasında çamurluk lastikleri ----
  const cam_ = []
  for (const x of AKS.slice(1)) for (const sz of [-1, 1]) cam_.push(mesh(silZ(0.125, 0.125, 0.09, 20, true, Math.PI / 2, Math.PI), M.siyah, [x, TY, sz * TZ]))
  for (const sz of [-1, 1]) cam_.push(mesh(kt(0.008, 0.12, 0.09), M.siyah, [-0.885, 0.1, sz * TZ]), cubuk([-0.885, 0.165, sz * TZ], [-0.885, 0.2, sz * 0.12], 0.005, M.celik))
  ekle('camurluk', ...cam_)

  // ---- Aynalar: iki yanda kol + ana ayna + geniş açı aynası; sağ kapı camı üstünde bordür aynası ----
  const ay = []
  for (const sz of [-1, 1]) ay.push(cubuk([KX + 0.15, 0.56, sz * 0.25], [KX + 0.2, 0.56, sz * 0.33], 0.005, M.siyah), cubuk([KX + 0.2, 0.43, sz * 0.33], [KX + 0.2, 0.6, sz * 0.33], 0.005, M.siyah),
    mesh(yb(0.014, 0.08, 0.045, 0.004), M.siyah, [KX + 0.205, 0.54, sz * 0.335]), mesh(yb(0.014, 0.035, 0.045, 0.004), M.siyah, [KX + 0.205, 0.47, sz * 0.335]))
  ay.push(cubuk([KX + 0.16, 0.64, 0.25], [KX + 0.2, 0.66, 0.28], 0.004, M.siyah), mesh(yb(0.03, 0.025, 0.03, 0.004), M.siyah, [KX + 0.21, 0.645, 0.285]))
  ekle('ayna', ...ay)

  // ---- Farlar: ön yüzde iki yanda ----
  ekle('far', ...[-1, 1].flatMap(sz => [mesh(yb(0.012, 0.045, 0.09, 0.006), M.siyah, [KX + 0.173, 0.3, sz * 0.18]), mesh(new THREE.PlaneGeometry(0.08, 0.036), M.lamba, [KX + 0.1795, 0.3, sz * 0.18], [0, Math.PI / 2, 0])]))

  // ---- Döner ikaz lambası: kabin tavanında turuncu tepe lambası ----
  ekle('ikaz_lambasi', mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.014, 20), M.siyah, [KX - 0.06, 0.702, 0]), mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 20), M.turuncu, [KX - 0.06, 0.724, 0]),
    mesh(new THREE.SphereGeometry(0.018, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.turuncu, [KX - 0.06, 0.739, 0]))

  // ---- Teker takozu: sağ yan korumaya asılı askıda sarı takoz ----
  const tk = new THREE.Shape(); tk.moveTo(0, 0); tk.lineTo(0.08, 0); tk.lineTo(0.08, 0.012); tk.quadraticCurveTo(0.03, 0.02, 0.006, 0.055); tk.lineTo(0, 0.055); tk.lineTo(0, 0)
  ekle('teker_takozu', mesh(new THREE.ExtrudeGeometry(tk, { depth: 0.04, bevelEnabled: false }), M.sari, [0.1, 0.125, 0.282]), mesh(kt(0.1, 0.012, 0.05), M.celik, [0.14, 0.12, 0.3]),
    mesh(kt(0.008, 0.07, 0.012), M.celik, [0.19, 0.15, 0.284]))

  // ---- Kabin yangın söndürücüsü: kabin arka duvarında kelepçeli ----
  ekle('yangin_sondurucu', mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.09, 18), M.sondurucu, [KX - 0.195, 0.36, 0.17]), mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.02, 10), M.siyah, [KX - 0.195, 0.415, 0.17]),
    mesh(kt(0.012, 0.012, 0.03), M.siyah, [KX - 0.195, 0.43, 0.165]), mesh(kt(0.006, 0.012, 0.05), M.gri, [KX - 0.172, 0.34, 0.17]), mesh(kt(0.006, 0.012, 0.05), M.gri, [KX - 0.172, 0.38, 0.17]))

  // ---- Periyodik kontrol etiketi: sürücü kapısında yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.03, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [KX + 0.04, 0.37, -0.2512], [0, Math.PI, 0]))
}

export default {
  ADLAR: MODEL_PARCALARI['damperli-kamyon'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.4, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
