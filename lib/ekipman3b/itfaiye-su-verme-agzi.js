// İtfaiye su verme ağzı (ikiz tip) 3B bulgu görünümü (sahne: sahne.js).
// Model: dış duvar z = DZ0..0, önünde (+z) iki rakorlu ağız; duvarın arkasında (-z) çek valf, otomatik boşaltma ve tesisata inen boru. Ölçüler metre.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { boru, flans, hat, isikliEkle, kartKapak, kartLevha, korKapak, levha, malzemeler, sil, storz, yonlu, zincir } from './yangin-boru'
import { V, damla, mesh, pkDoku, pkEtiketi, yb, yonArkasi } from './yardimci'

const R = 0.057, FR = 0.11, AY = 0.85 // boru, flanş yarıçapı; ağız yüksekliği
const DZ0 = -0.16, DW = 1.1, DH = 1.42 // duvarın arka yüzü, eni, boyu
const CZ = -0.46, BZ = -0.74, RR = 0.058 // çek valf merkezi, inen borunun z'si, rakor yarıçapı
const Y = [0, 1, 0], Z = [0, 0, 1]
// İki ağız: çıkış başlangıcı ve yönü (öne, dışa ve hafif aşağı bakar)
const AGIZ = [-1, 1].map(s => ({ p: V(s * 0.05, AY, 0.13), d: V(s * 0.62, -0.18, 1).normalize() }))
const uc = (a, k) => a.p.clone().addScaledVector(a.d, k).toArray()

const NOKTA = {
  govde: [0, AY + 0.075, 0.13], rakor: uc(AGIZ[0], 0.165), kor_kapak: uc(AGIZ[1], 0.24), zincir: [-0.093, 0.71, 0.212], duvar_rozeti: [0.09, AY + 0.09, 0.016], flans: [-FR, AY, CZ + 0.13], cek_valf: [0, AY + 0.15, CZ],
  akis_oku: [0.083, AY, CZ], bosaltma: [0, 0.7, -0.247], tesisat_borusu: [0, 0.4, BZ - R], boru_destegi: [0.2, 0.55, BZ + 0.03], levha: [0, 1.22, 0.012], on_alan: [0, 0.02, 0.62], pk_etiketi: [0.32, AY + 0.02, 0.008]
}
const ON = ['govde', 'rakor', 'kor_kapak', 'zincir', 'duvar_rozeti', 'levha', 'on_alan', 'pk_etiketi']
const yuzArkasi = yonArkasi(Object.fromEntries(ON.map(k => [k, Z])), [0, 0, -1])

const CIZIM = {
  govde: `<path class="cz dolu" d="M38 8H62V34L88 62L70 80L50 60L30 80L12 62L38 34Z"/><path class="cz koyu" d="M8 58L18 50L38 72L28 82ZM92 58L82 50L62 72L72 82Z"/><path class="kus" d="M44 20L52 30L47 36L56 48"/>${damla(50, 82)}${damla(58, 90)}`,
  rakor: `<rect class="cz dolu" x="6" y="34" width="30" height="32"/><rect class="cz koyu" x="36" y="22" width="20" height="56" rx="2"/><rect class="cz koyu" x="56" y="16" width="9" height="13"/><rect class="cz koyu" x="56" y="71" width="9" height="13"/><path class="kus" d="M56 34V66" stroke-dasharray="4 3" stroke-width="4"/><path class="kus" d="M42 26L49 34L44 40L52 48"/>`,
  kor_kapak: kartKapak,
  zincir: `<path class="cz koyu" d="M8 14H30V34H8ZM70 14H92V34H70Z"/>${[[24, 44], [33, 57], [67, 57], [76, 44]].map(([x, y]) => `<ellipse class="cz" cx="${x}" cy="${y}" rx="5" ry="8" transform="rotate(${x < 50 ? -35 : 35} ${x} ${y})"/>`).join('')}<path class="kus" d="M42 66q4 4 7 0M53 72q4 4 7 0" /><path class="kus" d="M44 82l12 12M56 82l-12 12"/>`,
  duvar_rozeti: `<path class="cz koyu" d="M8 6H28V94H8Z"/><path class="cz ince" d="M8 24L28 12M8 44L28 32M8 64L28 52M8 84L28 72"/><rect class="cz dolu" x="28" y="18" width="8" height="64"/><path class="cz dolu" d="M36 36H92V64H36Z"/><path class="kus" d="M40 20Q48 26 42 32M40 68Q48 74 42 82"/>${damla(56, 78)}`,
  flans: `<rect class="cz dolu" x="4" y="34" width="34" height="32"/><rect class="cz dolu" x="62" y="34" width="34" height="32"/><rect class="cz koyu" x="38" y="14" width="11" height="72"/><rect class="cz koyu" x="51" y="14" width="11" height="72"/><rect class="cz dolu" x="32" y="20" width="36" height="7"/><rect class="kus" x="32" y="73" width="36" height="7" stroke-dasharray="3 2"/>${damla(50, 94)}`,
  cek_valf: `<rect class="cz koyu" x="8" y="32" width="8" height="44"/><rect class="cz koyu" x="84" y="32" width="8" height="44"/><path class="cz dolu" d="M16 40H32V26H68V40H84V68H16Z"/><rect class="cz koyu" x="28" y="18" width="44" height="8" rx="2"/><path class="cz" d="M42 40L56 64"/><circle class="cz koyu" cx="42" cy="38" r="4"/><path class="kus" d="M78 86H28M37 80l-9 6 9 6"/><path class="kus" d="M60 48q6 3 4 10"/>`,
  akis_oku: `<rect class="cz dolu" x="6" y="28" width="88" height="44" rx="4"/><path class="cz koyu" d="M20 44H56V34L80 50L56 66V56H20Z"/><path class="kus" d="M16 66L36 32M36 68L56 32M58 68L78 34" stroke-dasharray="3 2.5"/>`,
  bosaltma: `<rect class="cz dolu" x="6" y="8" width="88" height="26"/><path class="cz koyu" d="M38 34H62V44H38Z"/><path class="cz dolu" d="M32 44H68V66L58 76H42L32 66Z"/><circle class="cz ak" cx="50" cy="58" r="8"/><path class="kus" d="M42 74H58" stroke-width="5"/><path class="kus" d="M40 84l-8 10M60 84l8 10" stroke-dasharray="3 2"/>`,
  tesisat_borusu: `<path class="cz dolu" d="M8 14H50Q68 14 68 32V84H42V42H8Z"/><rect class="cz koyu" x="34" y="84" width="42" height="8"/><circle class="kus dolu" cx="52" cy="54" r="2.6"/><circle class="kus dolu" cx="59" cy="62" r="2"/><path class="kus" d="M44 46H66V72H44Z" stroke-dasharray="3 2.5"/>${damla(80, 66)}`,
  boru_destegi: `<rect class="cz dolu" x="36" y="6" width="28" height="88"/><path class="cz koyu" d="M30 42H70V54H30Z"/><rect class="cz koyu" x="70" y="42" width="18" height="12"/><path class="cz" d="M88 12V88"/><circle class="cz koyu" cx="24" cy="48" r="5"/><path class="kus" d="M18 34l12 28M30 34l-12 28"/>`,
  levha: kartLevha('SU VERME', 14),
  on_alan: `<path class="cz ince" d="M4 86H96"/><rect class="cz koyu" x="6" y="12" width="10" height="74"/><path class="cz dolu" d="M16 40H28L34 46V54H16Z"/><rect class="kus" x="38" y="62" width="50" height="22" stroke-dasharray="4 3"/><path class="cz dolu" d="M46 50H80V80H46Z"/><path class="cz" d="M46 60H80M46 70H80"/><path class="kus" d="M54 24l16 16M70 24l-16 16"/>`,
  pk_etiketi: pkEtiketi()
}

function modelKur(model, sahneEkle, M) {
  const ekle = isikliEkle(sahneEkle)

  // ---- Dış duvar ve kaldırım ----
  ekle(null, mesh(yb(DW, DH, -DZ0, 0.006), M.duvar, [0, DH / 2, DZ0 / 2]), mesh(yb(DW + 0.02, 0.05, -DZ0 + 0.04, 0.008), M.beton, [0, DH + 0.02, DZ0 / 2]), mesh(yb(DW, 0.14, 0.012, 0.004), M.beton, [0, 0.07, 0.006]))

  // ---- Duvar rozeti (önde) ve arkada geçiş kovanı ----
  const vida = [0, 1, 2, 3].map(i => { const a = (i + 0.5) * Math.PI / 2; return mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.01, 6), M.cinko, [Math.cos(a) * 0.112, 0.019, Math.sin(a) * 0.112]) })
  ekle('duvar_rozeti', yonlu([0, AY, 0], Z, sil([0.135, 0.128], 0, 0.016, M.krom, 48), ...vida), yonlu([0, AY, DZ0], [0, 0, -1], sil(0.085, 0, 0.012, M.galvaniz, 36)))

  // ---- İkiz gövde: duvardan çıkan boyun, ortak hazne, dışa açılan iki kol ----
  ekle('govde', boru([0, AY, 0], [0, AY, 0.12], R + 0.006, M.dokum), mesh(new THREE.SphereGeometry(0.075, 32, 20).scale(1.35, 1, 0.95), M.dokum, [0, AY, 0.125]),
    ...AGIZ.flatMap(a => [boru(uc(a, 0), uc(a, 0.15), [0.05, 0.046], M.dokum), boru(uc(a, 0.13), uc(a, 0.15), 0.055, M.dokum)]))
  ekle('rakor', ...AGIZ.map(a => yonlu(uc(a, 0.15), a.d.toArray(), ...storz(RR, M))))
  ekle('kor_kapak', ...AGIZ.map(a => yonlu(uc(a, 0.15), a.d.toArray(), ...korKapak(RR, M))))
  // Zincir: kapağın alt kenarından gövde altındaki kulağa
  ekle('zincir', ...AGIZ.flatMap((a, i) => {
    const s = i ? 1 : -1, k = uc(a, 0.205); k[1] -= RR * 0.98
    return [mesh(yb(0.014, 0.03, 0.014, 0.004), M.dokum, [s * 0.03, AY - 0.078, 0.125]), mesh(yb(0.016, 0.014, 0.016, 0.004), M.alu, k), ...zincir([k[0], k[1] - 0.008, k[2]], [s * 0.03, AY - 0.095, 0.125], 0.05, M, 16)]
  }))

  // ---- Duvar arkası: boru, flanşlar, çek valf ----
  const hz = (z0, z1) => boru([0, AY, z0], [0, AY, z1], R, M.boru)
  ekle('tesisat_borusu', hz(DZ0, CZ + 0.12), hat([[0, AY, CZ - 0.12], [0, AY, BZ], [0, 0, BZ]], R, M.boru, 0.11), flans([0, 0.018, BZ], Y, FR, M))
  ekle('flans', flans([0, AY, CZ + 0.13], Z, FR, M), flans([0, AY, CZ - 0.13], Z, FR, M))
  const civata = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2; return mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.014, 6), M.cinko, [Math.cos(a) * 0.062, 0.156, Math.sin(a) * 0.062]) })
  ekle('cek_valf', yonlu([0, AY, CZ], Z, sil([R + 0.004, 0.082], -0.115, -0.05, M.dokum), sil(0.082, -0.05, 0.05, M.dokum), sil([0.082, R + 0.004], 0.05, 0.115, M.dokum)),
    yonlu([0, AY, CZ], Y, sil(0.062, 0, 0.13, M.dokum), sil(0.078, 0.125, 0.15, M.dokum, 36), ...civata))
  // Akış oku: valfin iki yanında, ağızdan tesisata (-z) doğru
  ekle('akis_oku', ...[-1, 1].flatMap(s => [mesh(yb(0.006, 0.016, 0.055, 0.002), M.beyaz, [s * 0.083, AY, CZ + 0.014]), mesh(new THREE.ConeGeometry(0.02, 0.032, 4).rotateX(-Math.PI / 2).scale(0.25, 1, 1), M.beyaz, [s * 0.083, AY, CZ - 0.028])]))

  // ---- Otomatik (bilyalı) boşaltma: duvar ile çek valf arasında borunun altında ----
  ekle('bosaltma', yonlu([0, 0, -0.215], Y, sil(0.018, AY - 0.12, AY - R + 0.004, M.pirinc, 12), sil(0.032, AY - 0.18, AY - 0.12, M.pirinc, 8), sil([0.014, 0.03], AY - 0.205, AY - 0.18, M.pirinc), sil(0.013, 0.1, AY - 0.2, M.galvaniz, 14), sil([0.028, 0.05], 0.02, 0.085, M.galvaniz), sil(0.036, 0, 0.02, M.galvaniz)))

  // ---- Boru desteği: zeminden dikme + konsol + kelepçe ----
  ekle('boru_destegi', mesh(yb(0.042, 0.72, 0.042, 0.004), M.galvaniz, [0.2, 0.36, BZ]), mesh(yb(0.13, 0.01, 0.13, 0.003), M.galvaniz, [0.2, 0.005, BZ]), ...[0.3, 0.58].flatMap(y => [mesh(yb(0.13, 0.036, 0.03, 0.004), M.galvaniz, [0.125, y, BZ]),
    yonlu([0, y, BZ], Y, sil(R + 0.007, -0.02, 0.02, M.galvaniz)), mesh(yb(0.03, 0.04, 0.03, 0.003), M.galvaniz, [-R - 0.018, y, BZ]), boru([-R - 0.02, y, BZ - 0.024], [-R - 0.02, y, BZ + 0.024], 0.007, M.cinko, 6)]))

  // ---- Levha, etiket, ağız önü alanı ----
  const l = levha(0.5, 0.2, [['İTFAİYE', 1.5], ['SU VERME AĞZI', 1.2], ['SPRİNKLER TESİSATI', 0.9]]); l.position.set(0, 1.22, 0.005)
  ekle('levha', l)
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.052, 32), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [0.32, AY + 0.02, 0.002]))
  // Erişim alanı normalde görünmez; seçilince belirir
  const alan = mesh(new THREE.PlaneGeometry(0.9, 0.62).rotateX(-Math.PI / 2), M.alan, [0, 0.006, 0.34])
  ekle('on_alan', alan)
  Object.assign(alan, { visible: false, castShadow: false })
  alan.userData.secince = true
}

export default {
  ADLAR: MODEL_PARCALARI['itfaiye-su-verme-agzi'], NOKTA, CIZIM, modelKur,
  malzemeler: mat => ({ ...malzemeler(mat), alan: mat('#d32f2f', 0, 0.8, { transparent: true, opacity: 0.4 }) }),
  golgeKutusu: 1.5, platform: { r: [0.98, 1.0], olcek: 1, z: true }, vurgu: { isik: '#6a0f0f' },
  arkada: (s, cam) => yuzArkasi(s, cam)
}
