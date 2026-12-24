// Yangın kolonu (ıslak) 3B bulgu görünümü (sahne: sahne.js).
// Model: kolon x = z = 0'da dikey (DN100), arkasında beton kolon; ara döşemeden geçer, iki katta itfaiye su alma ağzı vardır. Kat yüksekliği görünürlük için kısaltıldı.
// Önü +z, y = 0 alt kat zemini; ölçüler metre.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { CATLAK, boru, cark, flans, hat, isikliEkle, kaplin, kartKapak, kartLevha, kartManometre, korKapak, kuresel, levha, malzemeler, manometre, pkBoru, sil, storz, yonlu, zincir } from './yangin-boru'
import { damla, mesh, pkEtiketi, yb, yonArkasi } from './yardimci'

const R = 0.057, FR = 0.11, RR = 0.052 // boru, flanş, rakor yarıçapı
const D0 = 1.3, D1 = 1.42, UST = 2.5 // ara döşemenin altı / üstü, kolonun tepesi
const KZ = -0.27 // beton kolonun merkezi
const GY = 0.36, VX = -0.34 // besleme hattı yüksekliği, ana vana x'i
const KAT = [0.88, 2.1] // su alma ağızlarının yüksekliği
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1]

const NOKTA = {
  kolon_borusu: [0, 1.62, R], ana_vana: [VX, GY + 0.02, 0.1], vana_kilidi: [VX + 0.02, GY + 0.09, 0.19], kaplin: [R + 0.01, 1.16, 0.02], kelepce: [-R - 0.02, 1.76, 0.01], doseme_gecisi: [0.06, D1 + 0.012, 0.085], kat_vanasi: [0, KAT[1] + 0.15, 0.17],
  su_alma_agzi: [0.05, KAT[0], 0.29], kapak: [0, KAT[1], 0.36], hava_tahliye: [0, UST + 0.17, 0.02], bosaltma_vanasi: [0.02, 0.15, 0.17], manometre: [0.17, 2.4, 0.118], levha: [0.25, 1.95, -0.1], pk_etiketi: [0, 0.65, R + 0.002]
}
const YON = Object.fromEntries(['manometre', 'levha', 'pk_etiketi', 'su_alma_agzi', 'kapak', 'vana_kilidi', 'bosaltma_vanasi'].map(k => [k, Z]))
const yuzArkasi = yonArkasi(YON)

const CIZIM = {
  kolon_borusu: `<rect class="cz dolu" x="38" y="4" width="24" height="92"/><path class="cz koyu" d="M4 46H34V58H4ZM66 46H96V58H66Z"/><circle class="kus dolu" cx="46" cy="22" r="2.6"/><circle class="kus dolu" cx="54" cy="30" r="2"/><path class="kus" d="M40 14H60V38H40Z" stroke-dasharray="3 2.5"/>${damla(70, 30)}`,
  ana_vana: `<rect class="cz dolu" x="6" y="42" width="24" height="26"/><rect class="cz dolu" x="70" y="42" width="24" height="26"/><rect class="cz koyu" x="30" y="34" width="7" height="42"/><rect class="cz koyu" x="63" y="34" width="7" height="42"/><rect class="cz dolu" x="37" y="38" width="26" height="34"/>
    <rect class="cz koyu" x="46" y="22" width="8" height="16"/><rect class="cz koyu" x="26" y="14" width="48" height="8" rx="4"/><path class="kus" d="M42 46L58 64M58 46L42 64"/>${damla(42, 86)}`,
  vana_kilidi: `<path class="cz" d="M8 24Q30 44 40 40M92 24Q70 44 60 40"/><rect class="kus" x="32" y="50" width="36" height="32" rx="4" stroke-dasharray="4 3"/><path class="kus" d="M39 50V40a11 11 0 0 1 22 0v10" stroke-dasharray="4 3"/><circle class="cz koyu" cx="50" cy="64" r="4"/>`,
  kaplin: `<rect class="cz dolu" x="36" y="4" width="28" height="92"/><rect class="cz koyu" x="26" y="34" width="48" height="32" rx="4"/><rect class="cz koyu" x="74" y="40" width="12" height="20" rx="2"/><path class="kus" d="M90 34V66" stroke-dasharray="3 2"/>${damla(34, 78)}${damla(26, 88)}`,
  kelepce: `<rect class="cz koyu" x="4" y="6" width="16" height="88"/><rect class="cz dolu" x="44" y="6" width="28" height="88"/><path class="cz koyu" d="M20 44H44V56H20Z"/><path class="cz koyu" d="M38 42H78V58H38Z"/><path class="kus" d="M84 40l10 20M94 40l-10 20"/><path class="kus" d="M24 36L32 40L28 46" />`,
  doseme_gecisi: `<path class="cz koyu" d="M4 40H30V66H4ZM70 40H96V66H70Z"/><rect class="cz dolu" x="40" y="4" width="20" height="92"/><path class="kus" d="M30 40H40V66H30ZM60 40H70V66H60Z" stroke-dasharray="3 2"/><path class="kus" d="M35 34q-4-6 0-12q4-6 0-12M65 34q-4-6 0-12q4-6 0-12"/>`,
  kat_vanasi: `<rect class="cz dolu" x="6" y="50" width="26" height="24"/><path class="cz dolu" d="M32 44H68V80H32Z"/><rect class="cz koyu" x="68" y="46" width="12" height="32"/><rect class="cz koyu" x="46" y="28" width="8" height="16"/><rect class="cz koyu" x="24" y="18" width="52" height="9" rx="4"/><path class="kus" d="M24 10l14 26M38 10L24 36"/>${damla(50, 92)}`,
  su_alma_agzi: `<rect class="cz dolu" x="6" y="34" width="34" height="32"/><rect class="cz koyu" x="40" y="22" width="22" height="56" rx="2"/><rect class="cz koyu" x="62" y="16" width="9" height="13"/><rect class="cz koyu" x="62" y="71" width="9" height="13"/><path class="kus" d="M62 34V66" stroke-dasharray="4 3" stroke-width="4"/><path class="kus" d="M46 28L54 38L48 44L57 54"/>`,
  kapak: kartKapak,
  hava_tahliye: `<rect class="cz dolu" x="36" y="70" width="28" height="26"/><rect class="cz koyu" x="44" y="58" width="12" height="12"/><rect class="cz dolu" x="32" y="26" width="36" height="32" rx="4"/><path class="cz koyu" d="M40 26Q40 14 50 14Q60 14 60 26Z"/><circle class="cz ak" cx="50" cy="42" r="8"/>${damla(74, 40)}${damla(80, 52)}<path class="kus" d="M62 18q6-2 10 4"/>`,
  bosaltma_vanasi: `<rect class="cz dolu" x="6" y="8" width="26" height="84"/><rect class="cz koyu" x="32" y="44" width="12" height="20"/><path class="cz dolu" d="M44 40H72V68H44Z"/><path class="cz dolu" d="M72 46H88V88H76V62H72Z"/><path class="cz" d="M58 40V22H84" stroke-width="4"/>${damla(82, 96)}<path class="kus" d="M50 14l14 14M64 14L50 28"/>`,
  manometre: kartManometre(CATLAK),
  levha: kartLevha('KOLON', 17),
  pk_etiketi: pkEtiketi()
}

function modelKur(model, sahneEkle, M) {
  const ekle = isikliEkle(sahneEkle)

  // ---- Bina: zemin parçası, beton kolon, ara döşeme (borunun geçtiği delikli) ----
  ekle(null, mesh(yb(0.34, UST + 0.1, 0.22, 0.006), M.duvar, [0, (UST + 0.1) / 2, KZ]))
  const doseme = new THREE.Shape()
  doseme.moveTo(-0.55, -0.36); doseme.lineTo(0.55, -0.36); doseme.lineTo(0.55, 0.4); doseme.lineTo(-0.55, 0.4); doseme.closePath()
  doseme.holes.push(new THREE.Path().absarc(0, 0, 0.095, 0, Math.PI * 2, true))
  ekle(null, mesh(new THREE.ExtrudeGeometry(doseme, { depth: D1 - D0, bevelEnabled: false, curveSegments: 32 }).rotateX(Math.PI / 2), M.beton, [0, D1, 0]))
  // Yangın durdurucu mastik + kovan
  ekle('doseme_gecisi', yonlu([0, 0, 0], Y, sil(0.094, D0 - 0.006, D1 + 0.01, M.mastik, 40), sil(0.108, D1, D1 + 0.006, M.galvaniz, 40), sil(0.108, D0 - 0.006, D0, M.galvaniz, 40)))

  // ---- Kolon borusu: alttan tepeye, dirsek yok; tepe kapağı ----
  ekle('kolon_borusu', boru([0, 0.1, 0], [0, UST, 0], R, M.boru), yonlu([0, 0, 0], Y, sil([0.045, R + 0.006], 0.08, 0.1, M.dokum), sil([R + 0.006, 0.04], UST, UST + 0.02, M.dokum), sil(R + 0.007, 0.1, 0.125, M.dokum), sil(R + 0.007, UST - 0.04, UST, M.dokum)),
    mesh(yb(0.09, 0.08, 0.09, 0.006), M.celik, [0, 0.04, 0]), yonlu([0, GY, 0], Y, sil(R + 0.009, -0.09, 0.09, M.dokum)))
  ekle('kaplin', kaplin([0, 1.16, 0], Y, R, M), kaplin([0, 1.57, 0], Y, R, M), kaplin([0, 0.52, 0], Y, R, M))
  // Kelepçeler: boruyu beton kolona bağlar
  const kelepce = y => [yonlu([0, y, 0], Y, sil(R + 0.007, -0.02, 0.02, M.galvaniz)), mesh(yb(0.045, 0.036, 0.11, 0.004), M.galvaniz, [0, y, -0.108]), mesh(yb(0.14, 0.09, 0.008, 0.002), M.galvaniz, [0, y, -0.157]),
    ...[-1, 1].flatMap(s => [mesh(yb(0.03, 0.04, 0.03, 0.003), M.galvaniz, [s * (R + 0.018), y, 0]), boru([s * (R + 0.02), y, -0.024], [s * (R + 0.02), y, 0.024], 0.007, M.cinko, 6), boru([s * 0.052, y, -0.155], [s * 0.052, y, -0.143], 0.01, M.cinko, 6)])]
  ekle('kelepce', ...kelepce(1.05), ...kelepce(1.76), ...kelepce(2.3))

  // ---- Besleme hattı ve ana kesme vanası (kelebek; el çarkı öne bakar) ----
  ekle(null, boru([-0.62, GY, 0], [VX - 0.03, GY, 0], R, M.boru), boru([VX + 0.03, GY, 0], [0, GY, 0], R, M.boru), flans([-0.62, GY, 0], X, FR, M),
    mesh(yb(0.045, GY - R, 0.045, 0.004), M.galvaniz, [-0.5, (GY - R) / 2, 0]), mesh(yb(0.13, 0.01, 0.13, 0.003), M.galvaniz, [-0.5, 0.005, 0]), yonlu([-0.5, GY, 0], X, sil(R + 0.006, -0.02, 0.02, M.galvaniz)))
  ekle('ana_vana', flans([VX - 0.043, GY, 0], X, FR, M), flans([VX + 0.043, GY, 0], X, FR, M), yonlu([VX, GY, 0], X, sil(0.098, -0.026, 0.026, M.celik, 36)), boru([VX, GY + 0.09, 0], [VX, GY + 0.16, 0], 0.024, M.celik),
    mesh(yb(0.1, 0.085, 0.1, 0.012), M.celik, [VX, GY + 0.195, 0]), yonlu([VX, GY + 0.237, 0], Y, sil(0.034, 0, 0.012, M.siyah)), mesh(yb(0.06, 0.01, 0.016, 0.004), M.sari, [VX, GY + 0.252, 0]),
    boru([VX + 0.02, GY + 0.19, 0.04], [VX + 0.02, GY + 0.19, 0.19], 0.01, M.krom, 12), yonlu([VX + 0.02, GY + 0.19, 0.19], Z, ...cark(0.082, M.dokum)))
  ekle('vana_kilidi', mesh(new THREE.TorusGeometry(0.015, 0.0035, 8, 20, Math.PI), M.krom, [VX + 0.02, GY + 0.106, 0.196]), mesh(yb(0.044, 0.036, 0.018, 0.005), M.pirinc, [VX + 0.02, GY + 0.088, 0.196]))

  // ---- Alt boşaltma: kolonun dibinden küresel vana, yere inen boru ve süzgeç ----
  ekle('bosaltma_vanasi', boru([0, 0.17, 0.05], [0, 0.17, 0.1], 0.02, M.boru), kuresel([0, 0.17, 0.135], Z, 0.018, M, { acik: false }), hat([[0, 0.17, 0.17], [0, 0.17, 0.24], [0, 0.035, 0.24]], 0.016, M.galvaniz))
  ekle(null, yonlu([0, 0, 0.24], Y, sil(0.06, 0, 0.012, M.celik, 32), sil(0.045, 0.012, 0.014, M.siyah, 32)))

  // ---- Katlardaki su alma ağzı: T, açılı vana (üstte el çarkı), rakor, kör kapak, zincir ----
  for (const y of KAT) {
    ekle(null, yonlu([0, y, 0], Y, sil(R + 0.009, -0.075, 0.075, M.dokum)), boru([0, y, 0.04], [0, y, 0.12], 0.036, M.boru))
    ekle('kat_vanasi', boru([0, y, 0.105], [0, y, 0.13], 0.046, M.pirinc, 8), mesh(new THREE.SphereGeometry(0.052, 28, 18), M.pirinc, [0, y, 0.17]), boru([0, y, 0.205], [0, y, 0.25], 0.04, M.pirinc),
      boru([0, y + 0.04, 0.17], [0, y + 0.075, 0.17], 0.034, M.pirinc, 6), boru([0, y + 0.07, 0.17], [0, y + 0.13, 0.17], 0.009, M.krom, 10), yonlu([0, y + 0.13, 0.17], Y, ...cark(0.06, M.dokum)))
    ekle('su_alma_agzi', yonlu([0, y, 0.25], Z, ...storz(RR, M)))
    ekle('kapak', yonlu([0, y, 0.25], Z, ...korKapak(RR, M)), mesh(yb(0.016, 0.014, 0.016, 0.004), M.alu, [0, y - RR, 0.3]), mesh(yb(0.014, 0.024, 0.014, 0.004), M.pirinc, [0, y - 0.058, 0.17]), ...zincir([0, y - RR - 0.008, 0.3], [0, y - 0.07, 0.17], 0.045, M, 13))
  }

  // ---- Tepe: küresel vana üstünde otomatik hava tahliye valfi ----
  ekle(null, boru([0, UST + 0.01, 0], [0, UST + 0.1, 0], 0.012, M.galvaniz, 14))
  ekle('hava_tahliye', kuresel([0, UST + 0.06, 0], Y, 0.013, M), yonlu([0, UST, 0], Y, sil(0.02, 0.095, 0.115, M.pirinc, 6), sil(0.034, 0.115, 0.19, M.pirinc), sil([0.034, 0.016], 0.19, 0.205, M.pirinc), sil(0.01, 0.205, 0.222, M.siyah, 14)), boru([0.03, UST + 0.175, 0], [0.052, UST + 0.175, 0], 0.007, M.pirinc, 10))

  // ---- Manometre: üst katta kolondan ayrılan ince hatta ----
  ekle(null, hat([[0.03, 2.27, 0.03], [0.17, 2.27, 0.1], [0.17, 2.345, 0.1]], 0.008, M.krom, 0.02))
  ekle('manometre', manometre([0.17, 2.4, 0.1], M, { deger: 7 }))

  // ---- Levhalar: beton kolona konsolla bağlı kolon levhası ve kat levhaları ----
  for (const [y, kat] of [[0.76, 'ZEMİN KAT'], [1.95, '1. KAT']]) {
    const l = levha(0.24, 0.16, [['YANGIN KOLONU', 1.1], ['ISLAK SİSTEM', 0.9], [kat, 1.3]]); l.position.set(0.25, y, -0.12)
    ekle('levha', l)
    ekle(null, mesh(yb(0.2, 0.03, 0.01, 0.002), M.galvaniz, [0.2, y, -0.13]), mesh(yb(0.05, 0.05, 0.03, 0.003), M.galvaniz, [0.13, y, -0.147]))
  }

  ekle('pk_etiketi', pkBoru([0, 0.65, 0], R))
}

export default {
  ADLAR: MODEL_PARCALARI['yangin-kolonu'], NOKTA, CIZIM, modelKur, malzemeler: mat => ({ ...malzemeler(mat), mastik: mat('#c4473a', 0, 0.9) }),
  golgeKutusu: 1.9, platform: { r: [0.8, 0.82], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => s.anahtar in YON && yuzArkasi(s, cam)
}
