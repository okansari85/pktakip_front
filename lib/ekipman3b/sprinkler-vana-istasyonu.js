// Islak alarm vana istasyonu (TS EN 12845) 3B bulgu görünümü (sahne: sahne.js).
// Model: ana kolon x = z = 0'da dikey (DN100); alarm düzeneği solda, drenaj sağda, taşıyıcı çerçeve arkada (z = FZ). Önü +z; ölçüler metre.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { CATLAK, boru, cark, flans, hat, isikliEkle, kartLevha, kartManometre, kuresel, levha, malzemeler, manometre, pkBoru, sil, yonlu } from './yangin-boru'
import { damla, mesh, pkEtiketi, yb, yonArkasi } from './yardimci'

const R = 0.057, FR = 0.11 // boru ve flanş yarıçapı
const FZ = -0.24, FX = 0.46, FY = 1.78 // çerçeve düzlemi, dikme x'i, boyu
const HX = -0.25 // geciktirme hücresi ekseni
const Y = [0, 1, 0]

const NOKTA = {
  kesme_vanasi: [0.02, 0.37, 0.098], vana_kilidi: [0.2, 0.278, 0.182], alarm_vanasi: [0, 0.71, 0.148], geciktirme_hucresi: [HX, 0.93, 0.05], basinc_salteri: [HX, 1.265, 0.036],
  gong: [-0.3, 1.56, -0.055], manometre_alt: [0.17, 0.56, 0.128], manometre_ust: [0.17, 1.12, 0.128], test_vanasi: [-0.17, 0.56, 0.04], drenaj_vanasi: [0.24, 0.72, 0.13],
  drenaj_hatti: [0.32, 0.3, 0.03], sistem_borusu: [0, 1.62, R], boru_destegi: [0.36, 1.27, FZ + 0.025], istasyon_levhasi: [0.3, 1.62, FZ + 0.025], yedek_basliklar: [0.31, 1.35, FZ + 0.12], pk_etiketi: [0, 1.4, R + 0.002]
}
const YON = Object.fromEntries(['manometre_alt', 'manometre_ust', 'istasyon_levhasi', 'yedek_basliklar', 'pk_etiketi', 'vana_kilidi', 'gong'].map(k => [k, [0, 0, 1]]))
const yuzArkasi = yonArkasi(YON)

const CIZIM = {
  kesme_vanasi: `<rect class="cz dolu" x="6" y="42" width="24" height="26"/><rect class="cz dolu" x="70" y="42" width="24" height="26"/><rect class="cz koyu" x="30" y="34" width="7" height="42"/><rect class="cz koyu" x="63" y="34" width="7" height="42"/>
    <rect class="cz dolu" x="37" y="38" width="26" height="34"/><rect class="cz koyu" x="46" y="22" width="8" height="16"/><rect class="cz koyu" x="26" y="14" width="48" height="8" rx="4"/><path class="kus" d="M50 42V68M44 48l6-6 6 6"/>${damla(42, 84)}${damla(56, 88)}`,
  vana_kilidi: `<circle class="cz" cx="50" cy="36" r="26"/><path class="cz" d="M50 10V62M24 36H76"/><circle class="cz koyu" cx="50" cy="36" r="6"/><rect class="kus" x="38" y="66" width="24" height="20" rx="3" stroke-dasharray="3 2"/><path class="kus" d="M43 66v-5a7 7 0 0 1 14 0v5" stroke-dasharray="3 2"/>`,
  alarm_vanasi: `<path class="cz dolu" d="M36 14H64V24Q80 34 80 50Q80 66 64 76V86H36V76Q20 66 20 50Q20 34 36 24Z"/><rect class="cz koyu" x="26" y="8" width="48" height="7"/><rect class="cz koyu" x="26" y="86" width="48" height="7"/>
    <path class="cz" d="M32 58H68"/><path class="cz koyu" d="M34 54L62 40L65 45L37 58Z"/><path class="kus" d="M50 80V64M44 70l6-6 6 6"/><path class="kus" d="M60 58q6 4 10 0"/>`,
  geciktirme_hucresi: `<path class="cz dolu" d="M34 32Q34 20 50 20Q66 20 66 32V68Q66 80 50 80Q34 80 34 68Z"/><rect class="cz koyu" x="46" y="6" width="8" height="14"/><rect class="cz koyu" x="46" y="80" width="8" height="12"/>
    <path class="kus" d="M36 58Q43 54 50 58T64 58" /><circle class="kus dolu" cx="44" cy="68" r="2.4"/><circle class="kus dolu" cx="54" cy="71" r="2"/><circle class="kus dolu" cx="59" cy="65" r="1.8"/>`,
  basinc_salteri: `<rect class="cz dolu" x="28" y="24" width="44" height="42" rx="4"/><rect class="cz koyu" x="24" y="16" width="52" height="10" rx="3"/><rect class="cz koyu" x="44" y="66" width="12" height="22"/><path class="cz" d="M72 44H88"/>
    <path class="kus" d="M36 50H46L58 38M58 50H66"/><path class="kus" d="M82 36l10 14M92 36l-10 14"/>`,
  gong: `<circle class="cz dolu" cx="50" cy="48" r="36"/><circle class="cz ince" cx="50" cy="48" r="27"/><circle class="cz koyu" cx="50" cy="48" r="7"/><path class="kus" d="M22 78L78 18"/><path class="kus" d="M10 30q-6 18 0 36M90 30q6 18 0 36" stroke-dasharray="3 3"/>`,
  manometre_alt: kartManometre(CATLAK),
  manometre_ust: kartManometre('<text class="olcu k" x="26" y="74">0</text><path class="kus" d="M50 46L76 34" stroke-dasharray="3 2.5"/>'),
  test_vanasi: `<rect class="cz dolu" x="40" y="6" width="20" height="24"/><rect class="cz dolu" x="40" y="70" width="20" height="24"/><path class="cz koyu" d="M34 30H66V70H34Z"/><circle class="cz dolu" cx="50" cy="50" r="10"/>
    <path class="kus" d="M50 50H90" stroke-width="5"/><path class="kus" d="M88 42A40 40 0 0 0 62 16M62 16l9 0M62 16l4 8"/>`,
  drenaj_vanasi: `<rect class="cz dolu" x="6" y="44" width="26" height="22"/><path class="cz dolu" d="M32 38H68V92H44V72H32Z"/><rect class="cz koyu" x="46" y="22" width="8" height="16"/><rect class="cz koyu" x="26" y="14" width="48" height="8" rx="4"/>${damla(76, 80)}${damla(82, 90)}<path class="kus" d="M36 30h30"/>`,
  drenaj_hatti: `<path class="cz dolu" d="M8 16H52Q66 16 66 30V72H48V34H8Z"/><path class="cz koyu" d="M36 80H78L70 94H44Z"/><path class="kus" d="M50 48Q56 54 64 48V70H50Z" stroke-dasharray="3 2"/><path class="kus" d="M26 70l12 12M38 70l-12 12"/>`,
  sistem_borusu: `<rect class="cz dolu" x="38" y="6" width="24" height="88"/><rect class="cz koyu" x="28" y="24" width="44" height="7"/><rect class="cz koyu" x="28" y="70" width="44" height="7"/><circle class="kus dolu" cx="46" cy="44" r="2.6"/><circle class="kus dolu" cx="54" cy="50" r="2"/><path class="kus" d="M40 38H60V60H40Z" stroke-dasharray="3 2.5"/>${damla(70, 58)}`,
  boru_destegi: `<rect class="cz dolu" x="36" y="6" width="28" height="88"/><path class="cz koyu" d="M30 44H70V56H30Z"/><rect class="cz koyu" x="8" y="42" width="22" height="16"/><path class="cz" d="M8 14V86"/><circle class="cz koyu" cx="76" cy="50" r="5"/><path class="kus" d="M70 36l12 28M82 36l-12 28"/>`,
  istasyon_levhasi: kartLevha('İSTASYON', 14),
  yedek_basliklar: `<rect class="cz dolu" x="10" y="16" width="80" height="68" rx="3"/><path class="cz ince" d="M16 50H84"/>${[26, 50, 74].map(x => `<path class="${x === 50 ? 'kus' : 'cz'}" d="M${x - 4} 24h8v7h-8ZM${x - 5} 31v9l5 5 5-5v-9M${x - 7} 45h14"/>`).join('')}
    ${[26, 50, 74].map(x => `<path class="${x === 26 ? 'cz' : 'kus'}" d="M${x - 4} 56h8v7h-8ZM${x - 5} 63v9l5 5 5-5v-9M${x - 7} 77h14"/>`).join('')}`,
  pk_etiketi: pkEtiketi()
}

// Sprinkler başlığı (yedek dolabında, dikey): diş, çatal, cam ampul, saptırıcı
const baslik = (x, y, z, M) => yonlu([x, y, z], Y, sil(0.009, 0, 0.018, M.pirinc, 12), sil(0.013, 0.018, 0.025, M.pirinc, 6), mesh(new THREE.TorusGeometry(0.0115, 0.0022, 6, 16).scale(1, 1.35, 1), M.pirinc, [0, 0.04, 0]),
  sil(0.003, 0.026, 0.054, M.ampul, 8), sil(0.016, 0.055, 0.058, M.pirinc, 16))

function modelKur(model, sahneEkle, M) {
  const ekle = isikliEkle(sahneEkle)

  // ---- Taşıyıcı çerçeve (iki dikme, üç yatay ray) ----
  for (const x of [-FX, FX]) ekle(null, mesh(yb(0.042, FY, 0.042, 0.004), M.galvaniz, [x, FY / 2, FZ]), mesh(yb(0.13, 0.01, 0.13, 0.003), M.galvaniz, [x, 0.005, FZ]))
  for (const y of [0.2, 1.27, 1.56]) ekle(null, mesh(yb(2 * FX, 0.042, 0.03, 0.004), M.galvaniz, [0, y, FZ]))
  ekle(null, mesh(yb(2 * FX + 0.042, 0.042, 0.042, 0.004), M.galvaniz, [0, FY - 0.02, FZ]))

  // ---- Besleme girişi ----
  ekle(null, boru([0, 0, 0], [0, 0.33, 0], R, M.boru), flans([0, 0.018, 0], Y, FR, M))

  // ---- Ana kesme vanası (kelebek, dişli kutulu): gövde, iki flanş, el çarkı, konum göstergesi ----
  ekle('kesme_vanasi', flans([0, 0.332, 0], Y, FR, M), flans([0, 0.408, 0], Y, FR, M), yonlu([0, 0.37, 0], Y, sil(0.095, -0.026, 0.026, M.celik, 36)),
    boru([0.08, 0.37, 0], [0.15, 0.37, 0], 0.02, M.celik), mesh(yb(0.09, 0.085, 0.085, 0.012), M.celik, [0.19, 0.37, 0]), boru([0.23, 0.37, 0], [0.242, 0.37, 0], 0.028, M.sari, 20),
    boru([0.2, 0.36, 0.04], [0.2, 0.36, 0.15], 0.009, M.krom, 12), yonlu([0.2, 0.36, 0.15], [0, 0, 1], ...cark(0.078, M.dokum)))
  // Kilit: çarkı dişli kutusuna bağlayan zincir ve asma kilit (vana açık konumda kilitli)
  ekle('vana_kilidi', mesh(new THREE.TorusGeometry(0.015, 0.0035, 8, 20, Math.PI), M.krom, [0.2, 0.284, 0.165]), mesh(yb(0.044, 0.036, 0.018, 0.005), M.pirinc, [0.2, 0.265, 0.165]),
    hat([[0.2, 0.3, 0.16], [0.215, 0.29, 0.1], [0.2, 0.335, 0.035]], 0.004, M.krom, 0.02))

  // ---- Alarm çek vanası: şişkin döküm gövde, önde cıvatalı muayene kapağı ----
  const prof = [[R, 0.5], [0.062, 0.52], [0.1, 0.585], [0.118, 0.65], [0.12, 0.76], [0.1, 0.835], [0.066, 0.885], [R, 0.9]].map(p => new THREE.Vector2(...p))
  const kapak = [sil(0.082, 0.09, 0.128, M.dokum, 36), sil(0.088, 0.128, 0.142, M.dokum, 36), sil([0.05, 0.04], 0.142, 0.149, M.dokum, 28)]
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; kapak.push(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.014, 6), M.cinko, [Math.cos(a) * 0.072, 0.147, Math.sin(a) * 0.072])) }
  ekle(null, boru([0, 0.42, 0], [0, 0.5, 0], R, M.boru))
  ekle('alarm_vanasi', mesh(new THREE.LatheGeometry(prof, 48), M.dokum), flans([0, 0.505, 0], Y, FR, M, M.dokum), flans([0, 0.905, 0], Y, FR, M, M.dokum), yonlu([0, 0.71, 0], [0, 0, 1], ...kapak))

  // ---- Alarm hattı (sol): gövdeden geciktirme hücresine, oradan basınç şalteri ve gonga ----
  ekle(null, hat([[-0.09, 0.71, 0], [HX, 0.71, 0], [HX, 0.84, 0]], 0.012, M.galvaniz), hat([[HX, 1.02, 0], [HX, 1.19, 0]], 0.012, M.galvaniz),
    hat([[HX, 1.12, 0], [-0.36, 1.12, 0], [-0.36, 1.12, -0.17], [-0.36, 1.56, -0.17], [-0.32, 1.56, -0.17]], 0.012, M.galvaniz), yonlu([HX, 1.12, 0], Y, sil(0.019, -0.02, 0.02, M.pirinc, 6)), yonlu([HX, 0.71, 0], Y, sil(0.019, -0.02, 0.02, M.pirinc, 6)))
  ekle('geciktirme_hucresi', yonlu([HX, 0, 0], Y, sil(0.048, 0.87, 0.99, M.dokum), sil([0.02, 0.048], 0.84, 0.87, M.dokum), sil([0.048, 0.02], 0.99, 1.02, M.dokum), sil(0.051, 0.925, 0.935, M.dokum)))
  // Alarm test hattı: klapenin altından alınır, alarm hattına bağlanır
  ekle('test_vanasi', hat([[-0.05, 0.46, 0], [-0.17, 0.46, 0], [-0.17, 0.71, 0]], 0.01, M.galvaniz, 0.02), kuresel([-0.17, 0.57, 0], Y, 0.013, M, { acik: false, kol: M.mavi }))
  ekle('basinc_salteri', yonlu([HX, 0, 0], Y, sil(0.018, 1.185, 1.21, M.pirinc, 6)), mesh(yb(0.085, 0.1, 0.07, 0.01), M.gri, [HX, 1.26, 0]), mesh(yb(0.09, 0.022, 0.075, 0.007), M.dokum, [HX, 1.318, 0]))
  ekle(null, hat([[HX + 0.04, 1.27, 0], [-0.17, 1.27, 0], [-0.17, 1.27, -0.2]], 0.006, M.siyah, 0.025)) // şalter kablosu

  // ---- Su motorlu gong: türbin gövdesi (rayda) + kubbe gong ----
  const kubbe = new THREE.SphereGeometry(0.17, 40, 12, 0, Math.PI * 2, 0, Math.PI / 3).translate(0, -0.085, 0)
  ekle('gong', yonlu([-0.3, 1.56, -0.14], [0, 0, 1], mesh(kubbe, M.boru), sil(0.149, -0.004, 0.004, M.dokum, 40), sil(0.016, 0.07, 0.095, M.krom, 6)),
    yonlu([-0.3, 1.56, -0.225], [0, 0, 1], sil(0.042, 0, 0.07, M.dokum, 24)))
  // Türbin çıkış suyu (gongdan zemine)
  ekle(null, hat([[-0.3, 1.53, -0.19], [-0.3, 1.36, -0.19], [-0.42, 1.36, -0.19], [-0.42, 0.02, -0.19]], 0.011, M.galvaniz))

  // ---- Drenaj (sağ): açılı vana + zemindeki huniye inen boru ----
  ekle('drenaj_vanasi', boru([0.1, 0.65, 0], [0.2, 0.65, 0], 0.028, M.boru), boru([0.185, 0.65, 0], [0.21, 0.65, 0], 0.038, M.pirinc, 8), mesh(new THREE.SphereGeometry(0.047, 24, 16), M.pirinc, [0.24, 0.65, 0]), boru([0.27, 0.65, 0], [0.295, 0.65, 0], 0.038, M.pirinc, 8),
    boru([0.24, 0.65, 0], [0.24, 0.704, 0.054], 0.026, M.pirinc, 6), boru([0.24, 0.69, 0.04], [0.24, 0.732, 0.082], 0.008, M.krom, 10), yonlu([0.24, 0.732, 0.082], [0, 1, 1], ...cark(0.052, M.dokum)))
  ekle('drenaj_hatti', hat([[0.29, 0.65, 0], [0.34, 0.65, 0], [0.34, 0.13, 0]], 0.028, M.boru, 0.045), yonlu([0.34, 0, 0], Y, sil([0.03, 0.06], 0.02, 0.09, M.galvaniz), sil(0.04, 0, 0.02, M.galvaniz)))

  // ---- Manometreler: altta besleme (klape altı), üstte tesisat basıncı; önlerinde küçük vana ----
  for (const [ad, y, g] of [['manometre_alt', 0.455, 0.56], ['manometre_ust', 1.0, 1.12]]) {
    ekle(null, hat([[0.03, y, 0.02], [0.17, y, 0.11], [0.17, g - 0.055, 0.11]], 0.008, M.krom, 0.02))
    ekle(ad, manometre([0.17, g, 0.11], M, { deger: ad === 'manometre_alt' ? 8 : 9 }))
  }

  // ---- Sistem ana kolonu: istasyondan yukarı, üst flanş ----
  ekle('sistem_borusu', boru([0, 0.92, 0], [0, 1.95, 0], R, M.boru), flans([0, 1.95, 0], Y, FR, M))
  // ---- Kelepçeler: kolonu çerçeve raylarına bağlar ----
  const kelepce = y => [yonlu([0, y, 0], Y, sil(R + 0.007, -0.02, 0.02, M.galvaniz)), ...[-1, 1].map(s => mesh(yb(0.03, 0.04, 0.014, 0.003), M.galvaniz, [s * (R + 0.018), y, 0])), mesh(yb(0.04, 0.036, -FZ - R, 0.004), M.galvaniz, [0, y, (FZ - R) / 2]),
    ...[-1, 1].map(s => boru([s * (R + 0.02), y, -0.016], [s * (R + 0.02), y, 0.016], 0.007, M.cinko, 6))]
  ekle('boru_destegi', ...kelepce(1.27), ...kelepce(0.2), ...[-0.36, 0.36].map(x => boru([x, 1.27, FZ + 0.012], [x, 1.27, FZ + 0.024], 0.01, M.cinko, 6)))

  // ---- İstasyon levhası ve yedek sprinkler dolabı (kapağı açık) ----
  const l = levha(0.28, 0.15, [['SPRİNKLER', 1.3], ['ALARM VANA İSTASYONU', 1], ['NO: 1', 1.1]]); l.position.set(0.3, 1.62, FZ + 0.019)
  ekle('istasyon_levhasi', l)
  const DX = 0.31, DY = 1.35, DZ = FZ + 0.054, kutu = [mesh(yb(0.25, 0.2, 0.008, 0.003), M.dokum, [DX, DY, DZ - 0.036]), mesh(yb(0.25, 0.008, 0.08, 0.003), M.dokum, [DX, DY, DZ])]
  for (const s of [-1, 1]) kutu.push(mesh(yb(0.008, 0.2, 0.08, 0.003), M.dokum, [DX + s * 0.121, DY, DZ]), mesh(yb(0.25, 0.008, 0.08, 0.003), M.dokum, [DX, DY + s * 0.096, DZ]))
  const kapi = new THREE.Group(); kapi.position.set(DX + 0.125, DY, DZ + 0.04); kapi.rotation.y = 1.9; kapi.add(mesh(yb(0.25, 0.2, 0.008, 0.003), M.dokum, [-0.125, 0, 0]))
  for (const y of [DY + 0.008, DY - 0.088]) for (let i = 0; i < 4; i++) kutu.push(baslik(DX - 0.084 + i * 0.056, y, DZ + 0.005, M))
  ekle('yedek_basliklar', ...kutu, kapi)

  ekle('pk_etiketi', pkBoru([0, 1.4, 0], R))
}

export default {
  ADLAR: MODEL_PARCALARI['sprinkler-vana-istasyonu'], NOKTA, CIZIM, modelKur, malzemeler: mat => ({ ...malzemeler(mat), ampul: mat('#e53935', 0, 0.2) }),
  golgeKutusu: 1.6, platform: { r: [0.85, 0.87], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
