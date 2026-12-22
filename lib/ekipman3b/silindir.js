// Toprak silindiri (tek tamburlu, 12 t, belden kırma) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\silindir-bulgu-3b.html.
// Model: makine x boyunca, tambur önde (+x), motor arkada (-x); sağ taraf +z; y yukarı; ölçüler metre (sahne ölçeği küçültülmüş).
// Taslaktaki gibi: toprak zemin, sıkıştırılmış şerit ve kesekler modelin parçası (kadraja girer); yuvarlak platform gizli (platform.olcek 0).
// Taslaktan farkı: sıyırıcı anahtarı ön ve arka sıyırıcıyı, lastik, ayna ve hortum anahtarı iki yandakileri kapsar (taslakta yalnız biri);
// işaret noktaları bütün parçalarda (altısı taslaktan; aynanınki ayna gövdesinin içinden camına alındı); dikey kadraj payı sahne.js'teki gibi %15.
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): mafsal kilidinin iki pimi takılı, sıyırıcılar ve aynalar sağlam.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, damla, mesh, pkDoku, pkEtiketi, yb, yonArkasi } from './yardimci'

// Tambur merkezi / yarıçapı / genişliği; arka lastik x'i, yarıçapı, z'si, genişliği
const DX = 0.62, DR = 0.25, DW = 0.7, LX = -0.66, LR = 0.24, LZ = 0.29, LW = 0.19
// Kabin ortası (x), kabin taban ve tavan yüksekliği; döner ikaz lambası tabanı
const CX = -0.17, CY0 = 0.52, CY1 = 1.0, LY = 1.0375

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). İlk altısı taslaktan.
const NOKTA = {
  mafsal_kilidi: [-0.12, 0.38, 0.2], siyirici: [0.87, 0.16, -0.18], hortum: [0.28, 0.55, 0.26], emniyet_kemeri: [-0.22, 0.73, 0], geri_vites_ikazi: [-1.18, 0.36, 0.18],
  ayna: [0.068, 0.91, 0.365],
  tambur: [DX, 2 * DR, 0.15], tambur_cercevesi: [0.8, 0.42, 0.4025], mafsal: [-0.0416, 0.32, 0.2067], arka_sasi: [-0.3, 0.28, 0.17], lastik: [LX + 0.13, LR + 0.13, -LZ - LW / 2],
  kaput: [-0.8, 0.66, 0.36], kabin: [-0.25, 0.85, 0.255], rops: [-0.37, 0.75, 0.268], basamak_tutamak: [-0.16, 0.337, -0.37], far: [0.0655, 1.035, 0.17],
  ikaz_lambasi: [CX, LY + 0.062, 0], yangin_sondurucu: [-0.35, 0.57, -0.356], pk_etiketi: [-0.56, 0.68, -0.3615]
}
// Noktanın baktığı yön (yüzey normali): kamera bu yüzün gerisindeyse nokta arkada. Silindir geniş: eksene göre değil, noktanın yüzüne göre (taslaktaki kural).
// Yönü olmayan nokta (kabin içi, tepe, iki yandan da görünen tambur ve hortum) her açıdan görünür. Aynanın noktası camında (geriye bakar).
// Yönler ışın taramasıyla ayarlandı (kamera yörüngesinden noktaya: gerçekten görünüyor mu): aşağı eğik yön (y < 0) görünür açı aralığını daraltır,
// çünkü kamera hep yukarıdan bakar (ör. iki parça arasında yalnız yandan görünen nokta).
const YON = {
  mafsal_kilidi: [0, -1, 0.5], siyirici: [0.7, -1, 0], geri_vites_ikazi: [-1, 0, 0], ayna: [-0.7, -1, 0.7],
  tambur_cercevesi: [0, 0, 1], mafsal: [0, -1, 1], arka_sasi: [0, -1, 1], lastik: [0, 0, -1], kaput: [0, 0, 1], kabin: [0, 0, 1], rops: [0, 0, 1],
  basamak_tutamak: [0, 0, -1], far: [1, 0.3, 0], yangin_sondurucu: [0, 0, -1], pk_etiketi: [0, 0, -1]
}
const yuzArkasi = yonArkasi(YON)

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı; dolgular style ile). Hepsi taslaktan. ----
const CIZIM = {
  tambur: `<circle class="cz" cx="50" cy="50" r="36" style="fill:#c9ced4"/><circle class="cz" cx="50" cy="50" r="24" style="fill:#aeb4bb"/><circle class="cz koyu" cx="50" cy="50" r="8"/>
    <path class="cz" d="M6 88H94"/><path class="kus" d="M74 22L68 30L74 34L66 42"/>`,
  tambur_cercevesi: `<circle class="cz" cx="50" cy="50" r="30" style="fill:#c9ced4"/><rect class="cz" x="14" y="28" width="72" height="36" rx="4" style="fill:#f2b705"/>
    <circle class="cz koyu" cx="50" cy="50" r="10"/><circle class="cz dolu" cx="22" cy="36" r="2.4"/><circle class="cz dolu" cx="78" cy="36" r="2.4"/><circle class="cz dolu" cx="22" cy="56" r="2.4"/>
    <path class="cz" d="M6 84H94"/><path class="kus" d="M70 28L66 36L72 40L68 48"/>`,
  siyirici: `<circle class="cz" cx="30" cy="66" r="28" style="fill:#c9ced4"/><circle class="cz koyu" cx="30" cy="66" r="7"/><rect class="cz koyu" x="74" y="8" width="14" height="14" rx="2"/>
    <path class="cz" d="M74 16L86 22L68 44L60 38Z" style="fill:#3a3f45"/><circle class="cz dolu" cx="80" cy="19" r="2.6"/>
    <path class="kus" d="M60 38L55 43L62 48L68 44" stroke-dasharray="3 2.5"/><circle class="kus" cx="72" cy="27" r="3" stroke-dasharray="2 1.6"/>`,
  mafsal: `<rect class="cz" x="6" y="32" width="32" height="36" rx="3" style="fill:#f2b705"/><rect class="cz" x="62" y="32" width="32" height="36" rx="3" style="fill:#f2b705"/>
    <rect class="cz koyu" x="36" y="42" width="28" height="16" rx="2"/><circle class="cz dolu" cx="50" cy="50" r="6"/>
    <rect class="cz koyu" x="18" y="18" width="24" height="8" rx="2"/><rect class="cz" x="42" y="20" width="24" height="4" style="fill:#dfe3e8"/>
    <rect class="cz koyu" x="18" y="74" width="24" height="8" rx="2"/><rect class="cz" x="42" y="76" width="24" height="4" style="fill:#dfe3e8"/>${damla(44, 90)}`,
  mafsal_kilidi: `<rect class="cz dolu" x="6" y="32" width="32" height="36" rx="3"/><rect class="cz dolu" x="62" y="32" width="32" height="36" rx="3"/>
    <rect class="cz" x="16" y="44" width="68" height="12" rx="6" style="fill:#e57373"/><circle class="cz" cx="24" cy="50" r="3.5" style="fill:#fff"/>
    <circle class="kus" cx="76" cy="50" r="5.5" stroke-dasharray="2.5 2"/><path class="kus" d="M70 72l12 12M82 72l-12 12"/>`,
  arka_sasi: `<rect class="cz" x="6" y="30" width="88" height="24" rx="3" style="fill:#f2b705"/><rect class="cz koyu" x="74" y="36" width="16" height="12" rx="2"/>
    <circle class="cz" cx="54" cy="66" r="20" style="fill:#2b2f34"/><circle class="cz" cx="54" cy="66" r="10" style="fill:#f2b705"/><path class="cz" d="M4 88H96"/>
    <path class="kus" d="M26 30L30 38L24 42L29 52"/>`,
  lastik: `<circle class="cz koyu" cx="50" cy="50" r="40"/>${Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return `<path class="cz ince" d="M${50 + c * 36} ${50 + s * 36}L${50 + c * 40} ${50 + s * 40}"/>` }).join('')}
    <circle class="cz" cx="50" cy="50" r="20" style="fill:#f2b705"/><circle class="cz dolu" cx="50" cy="50" r="6"/><path class="kus" d="M22 28L30 33L25 39L33 44"/>`,
  kaput: `<path class="cz" d="M8 80V36Q8 28 16 28H84Q92 28 92 36V80Z" style="fill:#f2b705"/><rect class="cz koyu" x="22" y="10" width="7" height="18"/>
    <rect class="cz" x="56" y="42" width="28" height="28" rx="2" style="fill:#2b2f34"/><path class="cz ince" d="M60 48H80M60 54H80M60 60H80M60 66H80"/>
    <path class="cz" d="M4 84H96"/><path class="kus" d="M36 28L40 36L35 40L40 48"/>`,
  kabin: `<path class="cz" d="M16 88V22Q16 14 24 14H76Q84 14 84 22V88Z" style="fill:#f2b705"/><rect class="cz" x="24" y="22" width="52" height="42" style="fill:#3d4f5c"/>
    <rect class="cz koyu" x="24" y="70" width="20" height="10" rx="2"/><path class="cz" d="M6 88H94"/><path class="kus" d="M34 26L44 36L40 42L54 46L60 58"/>`,
  rops: `<path class="cz" d="M20 86V18H80V86" style="stroke-width:7"/><path class="cz" d="M20 86V18H80V86" style="stroke-width:2.5;stroke:#7b8189"/>
    <rect class="cz dolu" x="10" y="84" width="20" height="6"/><rect class="cz dolu" x="70" y="84" width="20" height="6"/><circle class="cz koyu" cx="14" cy="87" r="2"/>
    <circle class="cz koyu" cx="26" cy="87" r="2"/><circle class="cz koyu" cx="74" cy="87" r="2"/><circle class="kus" cx="86" cy="87" r="3.4" stroke-dasharray="2 1.6"/>`,
  basamak_tutamak: `<path class="cz" d="M24 36V92M60 36V92" style="stroke-width:3"/><rect class="cz" x="24" y="52" width="36" height="7" style="fill:#3a3f45"/>
    <path class="cz" d="M80 8V64" style="stroke-width:6"/><path class="cz" d="M80 8V64" style="stroke-width:3;stroke:#f2b705"/><path class="cz" d="M80 14H66M80 58H66"/>
    <path class="kus" d="M24 78Q42 92 60 78" style="stroke-width:5"/>`,
  ayna: `<path class="cz" d="M8 32L46 46" style="stroke-width:4"/><rect class="cz" x="44" y="16" width="36" height="62" rx="6" style="fill:#2b2f34"/>
    <rect class="cz" x="49" y="21" width="26" height="52" rx="4" style="fill:#cfe3ef"/><path class="kus" d="M52 28L60 42L56 48L66 56L62 68M60 42L72 36"/>`,
  far: `<rect class="cz" x="22" y="24" width="52" height="46" rx="6" style="fill:#2b2f34"/><circle class="cz" cx="48" cy="47" r="16" style="fill:#fff6d0"/>
    <path class="cz" d="M48 70V84M34 84H62"/><path class="kus" d="M38 38L46 47L42 52L55 58M46 47L56 38"/>`,
  ikaz_lambasi: `<rect class="cz koyu" x="30" y="70" width="40" height="12" rx="2"/><path class="cz" d="M34 70V44Q34 28 50 28Q66 28 66 44V70Z" style="fill:#ffb74d"/><path class="cz ince" d="M34 52H66"/>
    <path class="kus" d="M76 14l12 12M88 14l-12 12"/><path class="kus" d="M22 40L12 36M20 54H10" stroke-dasharray="2.5 2"/>`,
  geri_vites_ikazi: `<rect class="cz" x="14" y="30" width="38" height="40" rx="4" style="fill:#2b2f34"/><path class="cz ince" d="M20 40H46M20 48H46M20 56H46M20 64H46"/>
    <path class="cz kesik" d="M60 38Q68 50 60 62M70 30Q82 50 70 70"/><path class="kus" d="M74 12l14 14M88 12l-14 14"/>`,
  emniyet_kemeri: `<path class="cz" d="M20 10L52 58" style="stroke-width:9;stroke:#ff8f00"/><path class="cz" d="M8 68H44" style="stroke-width:9;stroke:#ff8f00"/>
    <rect class="cz" x="44" y="58" width="22" height="20" rx="3" style="fill:#8a9097"/><rect class="cz koyu" x="66" y="63" width="20" height="10" rx="2"/>
    <path class="kus" d="M50 60L56 67L52 71L60 77"/><path class="kus" d="M74 36l10 10M84 36l-10 10"/>`,
  yangin_sondurucu: `<rect class="cz" x="30" y="30" width="30" height="62" rx="12" style="fill:#e57373"/><rect class="cz koyu" x="38" y="18" width="14" height="12"/>
    <path class="cz" d="M52 22H66L72 30"/><circle class="cz" cx="74" cy="52" r="13" style="fill:#fff"/>
    <path d="M65 48A10 10 0 0 1 83 48" style="fill:none;stroke:#2e7d32;stroke-width:3"/><path class="kus" d="M74 52L65 58"/>`,
  hortum: `<rect class="cz koyu" x="6" y="40" width="16" height="16" rx="2"/><path class="cz" d="M22 48Q50 48 56 68Q60 84 80 84" style="stroke-width:8"/>
    <path class="cz" d="M22 48Q50 48 56 68Q60 84 80 84" style="stroke-width:4;stroke:#3a3f45"/><rect class="cz koyu" x="80" y="78" width="14" height="12" rx="2"/>
    <path class="kus" d="M42 44L46 50L42 54"/>${damla(50, 64)}${damla(44, 78)}`,
  pk_etiketi: pkEtiketi()
}

// ---- Malzemeler (sarı gövde, çelik tambur, siyah lastik, koyu kabin camı, toprak) ----
const malzemeler = mat => ({
  sari: mat('#f2b705', 0.2, 0.45), beyaz: mat('#eceae4', 0.15, 0.45), celik: mat('#4b5157', 0.45, 0.5), krom: mat('#dfe3e8', 1, 0.15), gri: mat('#8a9097', 0.3, 0.5),
  tambur: mat('#9aa1a8', 0.8, 0.32), lastik: mat('#18191b', 0, 0.88), siyah: mat('#1c1e21', 0.1, 0.6), turuncu: mat('#ff9800', 0.1, 0.3), kirmizi: mat('#c62828', 0.15, 0.4),
  kemer: mat('#ff8f00', 0, 0.7), koltuk: mat('#2a2d31', 0, 0.8), lamba: mat('#fff6d0', 0, 0.2), ayna: mat('#cfe3ef', 0.9, 0.1),
  cam: mat('#2e3d48', 0.3, 0.1, { transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
  toprak: mat('#8b6b4a', 0, 0.98), sikisik: mat('#76593c', 0, 0.9), kesek: mat('#9c7a55', 0, 0.95)
})

const kt = (w, h, d) => new THREE.BoxGeometry(w, h, d)
// Ekseni z olan silindir
const silZ = (r1, r2, h, s = 20) => new THREE.CylinderGeometry(r1, r2, h, s).rotateX(Math.PI / 2)
// Seçilen parça taslaktaki gibi kırmızıyla birlikte hafifçe ışır (vurgu.isik; mafsal kilidi ve söndürücü zaten kırmızı, ikaz lambası ve kemer turuncu: fark edilsin).
// sahne.js yalnız ışığı (emissive) olan malzemeyi ışıttığı için anahtarlı parçaların ışıksız malzemelerine gözle görülmeyen bir ışık (#000001) verilir.
const isikli = ekle => (ad, ...nesneler) => {
  if (ad) for (const n of nesneler) n.traverse(m => { if (m.isMesh && m.material.emissive && !m.material.emissive.getHex()) m.material.emissive.setHex(1) })
  ekle(ad, ...nesneler)
}

function modelKur(model, ekleAsil, M) {
  const ekle = isikli(ekleAsil)
  // Noktalardan geçen hortum
  const hortum = (noktalar, r = 0.009) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(noktalar.map(p => new THREE.Vector3(...p))), 40, r, 6), M.siyah)

  // ---- Toprak zemin: sıkıştırılmış şerit + birkaç kesek (modelin parçası: kadraj hesabına girer) ----
  ekle(null, mesh(yb(2.36, 0.04, 1.16, 0.012), M.toprak, [-0.11, -0.02, 0]), mesh(kt(2.26, 0.002, 0.8), M.sikisik, [-0.11, 0.001, 0]))
  for (const [x, z, s] of [[0.95, 0.48, 1], [1.0, -0.47, 0.8], [-1.18, 0.49, 0.9], [-1.15, -0.48, 1.1], [0.22, 0.5, 0.7], [-0.6, -0.5, 0.9], [0.55, -0.5, 1.2], [-0.32, 0.5, 0.8]])
    ekle(null, mesh(new THREE.DodecahedronGeometry(0.03 * s, 0).scale(1, 0.45, 1), M.kesek, [x, 0.006, z]))

  // ---- Tambur: düz çelik tambur, iki yanda koyu alın diski ----
  ekle('tambur', mesh(silZ(DR, DR, DW, 40), M.tambur, [DX, DR, 0]), mesh(silZ(0.2, 0.2, DW + 0.006, 32), M.celik, [DX, DR, 0]))

  // ---- Tambur çerçevesi: iki yan plaka, ön ve arka kiriş, mafsala giden boyun, yanlarda tahrik / titreşim göbekleri ----
  ekle('tambur_cercevesi', mesh(yb(0.64, 0.38, 0.035, 0.012), M.sari, [DX, 0.33, -0.385]), mesh(yb(0.64, 0.38, 0.035, 0.012), M.sari, [DX, 0.33, 0.385]),
    mesh(yb(0.08, 0.08, 0.81, 0.012), M.sari, [0.93, 0.48, 0]), mesh(yb(0.1, 0.14, 0.81, 0.012), M.sari, [0.32, 0.45, 0]), mesh(yb(0.2, 0.14, 0.26, 0.012), M.sari, [0.2, 0.4, 0]),
    mesh(silZ(0.1, 0.1, 0.04, 24), M.gri, [DX, DR, -0.42]), mesh(silZ(0.1, 0.1, 0.04, 24), M.gri, [DX, DR, 0.42]),
    mesh(silZ(0.055, 0.055, 0.05, 18), M.celik, [DX, DR, -0.46]), mesh(silZ(0.055, 0.055, 0.05, 18), M.celik, [DX, DR, 0.46]))

  // ---- Sıyırıcılar: tambur önünde ve arkasında taşıyıcı çubuk + eğik bıçak ----
  ekle('siyirici', mesh(kt(0.025, 0.025, 0.735), M.celik, [0.9, 0.2, 0]), mesh(kt(0.01, 0.075, 0.68), M.siyah, [0.865, 0.15, 0], [0, 0, -0.5]),
    mesh(kt(0.025, 0.025, 0.735), M.celik, [0.34, 0.2, 0]), mesh(kt(0.01, 0.075, 0.68), M.siyah, [0.375, 0.15, 0], [0, 0, 0.5]))

  // ---- Belden kırma mafsal: dikey pim yuvası, üst/alt mafsal kulakları, iki yanda direksiyon silindiri (gövde + krom mil) ----
  const maf = [mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 16), M.celik, [0.06, 0.4, 0]), mesh(yb(0.12, 0.025, 0.14, 0.006), M.gri, [0.06, 0.52, 0]),
    mesh(yb(0.12, 0.025, 0.14, 0.006), M.gri, [0.06, 0.28, 0])]
  for (const sz of [-1, 1]) maf.push(cubuk([-0.14, 0.31, sz * 0.2], [0.05, 0.33, sz * 0.17], 0.022, M.celik), cubuk([0.05, 0.33, sz * 0.17], [0.22, 0.35, sz * 0.14], 0.012, M.krom))
  ekle('mafsal', ...maf)

  // ---- Mafsal kilidi: sağ yanda arka şasiye pimli park konumundaki kırmızı kol ----
  ekle('mafsal_kilidi', cubuk([-0.24, 0.38, 0.185], [0, 0.38, 0.185], 0.014, M.kirmizi, true), mesh(silZ(0.012, 0.012, 0.035, 10), M.krom, [-0.22, 0.38, 0.19]),
    mesh(silZ(0.012, 0.012, 0.035, 10), M.krom, [-0.02, 0.38, 0.19]))

  // ---- Arka şasi: lastikler arasında kutu şasi, arka tampon, kabin platformu ve altındaki taşıyıcı ----
  ekle('arka_sasi', mesh(yb(1.18, 0.18, 0.34, 0.012), M.sari, [-0.57, 0.32, 0]), mesh(yb(0.26, 0.2, 0.66, 0.015), M.sari, [-1.03, 0.36, 0]),
    mesh(yb(0.4, 0.08, 0.34, 0.01), M.celik, [CX, 0.44, 0]), mesh(yb(0.5, 0.04, 0.8, 0.008), M.celik, [CX, 0.5, 0]))

  // ---- Arka lastikler (lastik, sarı jant, göbek) ----
  for (const sz of [-1, 1]) ekle('lastik', mesh(silZ(LR, LR, LW, 28), M.lastik, [LX, LR, sz * LZ]), mesh(silZ(0.13, 0.13, LW + 0.004, 24), M.sari, [LX, LR, sz * LZ]),
    mesh(silZ(0.04, 0.04, LW + 0.01, 12), M.celik, [LX, LR, sz * LZ]))

  // ---- Motor kaputu: sarı kaput, arka yüzde radyatör ızgarası, egzoz borusu ----
  const kap = [mesh(yb(0.74, 0.3, 0.72, 0.04), M.sari, [-0.79, 0.66, 0]), mesh(new THREE.PlaneGeometry(0.5, 0.2), M.siyah, [-1.1615, 0.66, 0], [0, -Math.PI / 2, 0]),
    mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.13, 12), M.siyah, [-0.52, 0.86, 0.24]), mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.02, 12), M.siyah, [-0.52, 0.93, 0.24])]
  for (let y = 0.58; y < 0.75; y += 0.032) kap.push(mesh(kt(0.006, 0.008, 0.5), M.gri, [-1.164, y, 0]))
  ekle('kaput', ...kap)
  // Küçük su püskürtme deposu (kaput üstünde)
  ekle(null, mesh(yb(0.18, 0.08, 0.26, 0.02), M.beyaz, [-1.0, 0.85, -0.16]), mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.015, 12), M.siyah, [-1.0, 0.897, -0.16]))

  // ---- Kabin: alt sarı panel, koyu camlar, beyaz tavan, kapı çizgisi; içinde koltuk, direksiyon, titreşim kumanda konsolu ----
  ekle('kabin', mesh(yb(0.42, 0.08, 0.52, 0.01), M.sari, [CX, 0.56, 0]), mesh(yb(0.48, 0.035, 0.58, 0.01), M.beyaz, [CX, 1.02, 0]),
    mesh(new THREE.PlaneGeometry(0.5, 0.38), M.cam, [0.035, 0.79, 0], [0, Math.PI / 2, 0]), mesh(new THREE.PlaneGeometry(0.5, 0.38), M.cam, [-0.375, 0.79, 0], [0, Math.PI / 2, 0]),
    mesh(new THREE.PlaneGeometry(0.4, 0.38), M.cam, [CX, 0.79, -0.255]), mesh(new THREE.PlaneGeometry(0.4, 0.38), M.cam, [CX, 0.79, 0.255]),
    mesh(kt(0.006, 0.38, 0.004), M.siyah, [-0.12, 0.79, -0.257]), mesh(kt(0.03, 0.008, 0.006), M.siyah, [-0.14, 0.72, -0.26]),
    mesh(yb(0.14, 0.045, 0.16, 0.012), M.koltuk, [-0.22, 0.64, 0]), mesh(yb(0.035, 0.17, 0.16, 0.012), M.koltuk, [-0.29, 0.74, 0]),
    cubuk([0.0, 0.6, 0], [-0.08, 0.74, 0], 0.01, M.siyah), mesh(new THREE.TorusGeometry(0.045, 0.007, 6, 20).rotateY(Math.PI / 2).rotateZ(0.6), M.siyah, [-0.085, 0.75, 0]),
    mesh(yb(0.05, 0.1, 0.06, 0.006), M.siyah, [-0.14, 0.65, 0.13]), mesh(new THREE.SphereGeometry(0.012, 10, 8), M.turuncu, [-0.14, 0.71, 0.13]))

  // ---- ROPS/FOPS: dört köşe dikmesi + tavan çerçevesi (siyah) ----
  const rp = [], RX = [-0.37, 0.03], RZ = 0.25
  for (const x of RX) for (const z of [-RZ, RZ]) rp.push(cubuk([x, CY0, z], [x, CY1, z], 0.018, M.siyah, true))
  for (const z of [-RZ, RZ]) rp.push(cubuk([RX[0], CY1, z], [RX[1], CY1, z], 0.018, M.siyah, true))
  for (const x of RX) rp.push(cubuk([x, CY1, -RZ], [x, CY1, RZ], 0.018, M.siyah, true))
  ekle('rops', ...rp)

  // ---- Emniyet kemeri: koltukta turuncu omuz ve kucak kayışı, kilit ----
  ekle('emniyet_kemeri', cubuk([-0.275, 0.82, 0.06], [-0.2, 0.672, -0.06], 0.006, M.kemer, true), mesh(kt(0.012, 0.01, 0.15), M.kemer, [-0.2, 0.67, 0]),
    mesh(kt(0.02, 0.016, 0.022), M.gri, [-0.2, 0.672, -0.075]))

  // ---- Basamaklar + tutamak: solda iki basamak (yan askılı), kabin ön sol dikmesine paralel sarı tutamak ----
  ekle('basamak_tutamak', mesh(yb(0.18, 0.014, 0.09, 0.004), M.siyah, [-0.16, 0.18, -0.37]), mesh(yb(0.18, 0.014, 0.09, 0.004), M.siyah, [-0.16, 0.33, -0.37]),
    mesh(kt(0.012, 0.36, 0.012), M.siyah, [-0.25, 0.3, -0.41]), mesh(kt(0.012, 0.36, 0.012), M.siyah, [-0.07, 0.3, -0.41]),
    cubuk([0.0, 0.58, -0.3], [0.0, 0.95, -0.3], 0.008, M.sari), cubuk([0.0, 0.6, -0.3], [0.03, 0.6, -0.26], 0.006, M.sari), cubuk([0.0, 0.93, -0.3], [0.03, 0.93, -0.26], 0.006, M.sari))

  // ---- Dikiz aynaları: kabin ön köşelerinden kollu ----
  for (const sz of [-1, 1]) ekle('ayna', cubuk([0.03, 0.94, sz * 0.25], [0.07, 0.94, sz * 0.35], 0.005, M.siyah), mesh(yb(0.012, 0.075, 0.045, 0.004), M.siyah, [0.075, 0.91, sz * 0.36]),
    mesh(new THREE.PlaneGeometry(0.035, 0.065), M.ayna, [0.068, 0.91, sz * 0.36], [0, -Math.PI / 2, 0]))

  // ---- Farlar: kabin tavanında önde iki, kaput arkasında iki çalışma lambası ----
  const fr = []
  for (const sz of [-1, 1]) {
    fr.push(mesh(yb(0.03, 0.03, 0.04, 0.006), M.siyah, [0.05, 1.035, sz * 0.17]), mesh(new THREE.CircleGeometry(0.012, 14), M.lamba, [0.0655, 1.035, sz * 0.17], [0, Math.PI / 2, 0]))
    fr.push(mesh(yb(0.03, 0.03, 0.04, 0.006), M.siyah, [-1.17, 0.78, sz * 0.28]), mesh(new THREE.CircleGeometry(0.012, 14), M.lamba, [-1.1855, 0.78, sz * 0.28], [0, -Math.PI / 2, 0]))
  }
  ekle('far', ...fr)

  // ---- Döner ikaz lambası: kabin tavanının ortasında turuncu ----
  ekle('ikaz_lambasi', mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.014, 20), M.siyah, [CX, LY + 0.007, 0]), mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 20), M.turuncu, [CX, LY + 0.029, 0]),
    mesh(new THREE.SphereGeometry(0.018, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.turuncu, [CX, LY + 0.044, 0]))

  // ---- Sesli geri ikaz: arka tamponda siyah korna kutusu ----
  ekle('geri_vites_ikazi', mesh(yb(0.02, 0.035, 0.05, 0.004), M.siyah, [-1.17, 0.36, 0.18]), mesh(kt(0.002, 0.02, 0.036), M.gri, [-1.1805, 0.36, 0.18]))

  // ---- Yangın söndürücü: platformda kabin sol arkasında, kelepçeli ----
  ekle('yangin_sondurucu', mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.12, 16), M.kirmizi, [-0.35, 0.59, -0.33]), mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.025, 10), M.siyah, [-0.35, 0.662, -0.33]),
    mesh(kt(0.03, 0.006, 0.012), M.siyah, [-0.34, 0.675, -0.33]), mesh(new THREE.TorusGeometry(0.028, 0.004, 6, 18).rotateX(Math.PI / 2), M.gri, [-0.35, 0.6, -0.33]))

  // ---- Hidrolik hortumlar: mafsaldan tambur tahrik göbeğine iki yanda ----
  for (const sz of [-1, 1]) ekle('hortum', hortum([[0.1, 0.44, sz * 0.1], [0.18, 0.52, sz * 0.14], [0.28, 0.55, sz * 0.26], [0.34, 0.55, sz * 0.41], [0.46, 0.42, sz * 0.425], [0.55, 0.32, sz * 0.43]]))

  // ---- Periyodik kontrol etiketi: kaputun sol yanında yuvarlak yeşil etiket ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.032, 28), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [-0.56, 0.68, -0.3615], [0, Math.PI, 0]))
}

export default {
  ADLAR: MODEL_PARCALARI.silindir, NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 2.4, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
