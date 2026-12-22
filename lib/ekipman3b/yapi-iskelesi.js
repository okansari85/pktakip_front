// Yapı iskelesi (cephe önü, 3 açıklık × 3 kat, borulu çerçeve) 3B bulgu görünümü (sahne: sahne.js). Onaylı taslak: D:\PROJELER\PKTAKIP\taslaklar\yapi-iskelesi-bulgu-3b.html.
// Model: iskele x boyunca (çerçeveler x = BX), dış yüz +z (çapraz bağ, korkuluk, topuk levhası, emniyet ağı), arkada pencereli bina duvarı; y yukarı; ölçüler metre (yarı ölçek).
// Taslaktan farkı: bir anahtar parçanın bütün örneklerini kapsar (taslakta yalnız bulgulu örnek: bir taban ayağı, bir çapraz bağ, bir döşeme, bir geçiş kapağı,
// bir topuk levhası, bir ankraj); uçlardaki topuk levhaları da topuk_levhasi. Taslakta bulgusu olmayan dokuz parçanın işaret noktası yeni; ankrajın noktası borunun üst yüzüne alındı.
// Model kusursuz (Uygun ekipmanda da görünür; kusur yalnız kart çiziminde): bütün çapraz bağlar, kelepçeler, döşeme kancaları, korkuluklar ve topuk levhaları yerinde; kontrol kartı "KULLANILABİLİR".
// Taslaktaki tür ayarları korunur: dikdörtgen beton zemin (modelin parçası: kadraja dahil, her açıda sığar), ilk açı önden-soldan −36°, arka kuralı noktanın yüzüne göre, seçilen parça hafif ışır.
import * as THREE from 'three'
import { MODEL_PARCALARI } from './parcalar'
import { cubuk, mesh, pkDoku, pkEtiketi, tuvalDoku, yb, yonArkasi } from './yardimci'

// İskele ölçüleri (m, yarı ölçek): çerçeve x konumları (3 açıklık), dış / iç dikme z, kuşak seviyeleri (taban + 3 kat), duvar ön yüzü
const BX = [-1.875, -0.625, 0.625, 1.875], ZF = 0.18, ZI = -0.18, YL = [0.3, 1.0, 2.0, 3.0], LV = YL.slice(1), WZ = -0.3
const Y0 = 0.13, YT = 3.52 // dikme alt / üst ucu
const CZ = ZF + 0.035, DL = 1.25 - 0.05 // çapraz bağ ekseni z; döşeme paneli boyu
const rad = THREE.MathUtils.degToRad

// Bulgunun modeldeki işaret noktası (parça başına; parçanın görünür yüzünde). Çapraz bağ, topuk levhası, döşeme, taban ayağı, geçiş kapağı taslaktan.
// Altlık: 3. çerçevenin altlığının üstü; dikme: 3. çerçevenin dış dikmesi; yatay: 2. açıklığın 1. kat dış kuşağı; merdiven: zeminden 1. kata çıkan merdivenin ön
// korkuluğu; korkuluk ve ara korkuluk: 1. kat dış yüz; emniyet ağı: ağın ortası; kontrol kartı ve P.K. etiketi: levhaların yüzü.
const NOKTA = {
  capraz: [0.56, 1.894, ZF + 0.05], topuk_levhasi: [1.25, LV[1] + 0.085, 0.172], doseme: [0.2, LV[2] + 0.048, 0.08],
  taban_ayagi: [1.875, 0.085, ZF + 0.018], cephe_ankraji: [-0.625, 2.516, -0.24], gecis_kapagi: [1.15, LV[1] + 0.06, -0.08],
  altlik: [BX[2], 0.025, 0.255], dikme: [BX[2], 1.65, ZF + 0.024], yatay: [-0.2, LV[0], ZF + 0.022], merdiven: [1.325, 0.515, -0.008],
  korkuluk: [0.3, LV[0] + 0.5, ZF + 0.02], ara_korkuluk: [1.2, LV[0] + 0.25, ZF + 0.02], emniyet_agi: [-1.25, 2.0, ZF + 0.065],
  kontrol_karti: [BX[3], 0.82, ZF + 0.03], pk_etiketi: [BX[2], 0.7, ZF + 0.026]
}
// Noktanın baktığı yön (yüzey normali; verilmeyen +z, iskelenin dış yüzü): kamera bu yüzün gerisine (duvarın arkasına) geçince nokta arkada. Taslaktaki gibi.
// Döşeme ve geçiş kapağı: üst yüz (yukarıdan her açıdan görünür); taban ayağı: sağ uçtaki ayak (önden ve sağdan).
const YON = { doseme: [0, 1, 0.3], taban_ayagi: [1, 0, 1], gecis_kapagi: [0, 1, 0.3] }

// ---- Kartlardaki sabit teknik çizimler (0-100 kutusu, daire içinde; kusur kırmızı). Hepsi taslaktan. ----
const CIZIM = {
  dikme: `<rect class="cz dolu" x="44" y="6" width="12" height="88"/><rect class="cz koyu" x="36" y="24" width="28" height="5"/><rect class="cz koyu" x="36" y="70" width="28" height="5"/>
    <path class="kus" d="M56 38Q64 48 56 58M44 38Q52 48 44 58"/><path class="kus" d="M84 48H70M75 42L69 48L75 54"/>`,
  yatay: `<rect class="cz dolu" x="10" y="8" width="10" height="84"/><rect class="cz dolu" x="80" y="8" width="10" height="84"/><rect class="cz dolu" x="20" y="45" width="60" height="9"/>
    <path class="cz koyu" d="M20 40h7v19h-7M80 40h-7v19h7"/><path class="kus" d="M76 22v14M72 28l4 -6 4 6"/><path class="kus" d="M73 40v19" stroke-dasharray="3 2"/>`,
  capraz: `<rect class="cz dolu" x="12" y="6" width="9" height="88"/><rect class="cz dolu" x="79" y="6" width="9" height="88"/><path class="cz dolu" d="M21 82L79 22L79 32L21 92Z"/>
    <circle class="kus" cx="71" cy="30" r="9"/><path class="kus" d="M56 14a16 16 0 0 1 24 0M80 9l1 6 -6 0"/>`,
  taban_ayagi: `<rect class="cz dolu" x="42" y="4" width="16" height="26"/><rect class="cz koyu" x="35" y="30" width="30" height="8" rx="2"/><rect class="cz dolu" x="46" y="38" width="8" height="42"/>
    ${[44, 50, 56, 62, 68, 74].map(y => `<path class="cz ince" d="M46 ${y}l8 3"/>`).join('')}<rect class="cz koyu" x="26" y="80" width="48" height="6"/><path class="cz ince" d="M8 90H92"/>
    <path class="kus" d="M70 38V80M66 43l4 -5 4 5M66 75l4 5 4 -5"/><text class="olcu k" x="27" y="62">aşırı</text>`,
  altlik: `<rect class="cz dolu" x="44" y="8" width="12" height="46"/><rect class="cz koyu" x="32" y="54" width="36" height="6"/><rect class="cz" x="10" y="60" width="80" height="16" fill="#c9a676"/>
    <path class="cz ince" d="M16 66h20M48 71h30"/><path class="cz ince" d="M6 76H94"/><path class="kus" d="M62 60l4 6-3 4 4 6"/>`,
  doseme: `<circle class="cz dolu" cx="14" cy="58" r="6"/><circle class="cz dolu" cx="86" cy="58" r="6"/><rect class="cz dolu" x="16" y="44" width="68" height="8"/>
    ${[26, 38, 50, 62, 74].map(x => `<rect x="${x - 2}" y="46.5" width="4" height="3" rx="1.5" fill="#7b8189"/>`).join('')}
    <path class="cz" d="M20 44H12Q6 44 6 52"/><path class="kus" d="M80 38H88Q94 38 94 46"/><path class="kus" d="M86 20v10M82 24l4 -5 4 5"/>`,
  korkuluk: `<rect class="cz dolu" x="14" y="8" width="10" height="84"/><rect class="cz dolu" x="76" y="8" width="10" height="84"/><rect class="cz dolu" x="24" y="22" width="52" height="8"/>
    <path class="cz ince" d="M6 92H94"/><path class="cz ince" d="M50 30V46M50 62V92" stroke-dasharray="2 2"/><text class="olcu" x="50" y="57">1 m</text><circle class="kus" cx="70" cy="26" r="8"/>`,
  ara_korkuluk: `<rect class="cz dolu" x="14" y="8" width="10" height="84"/><rect class="cz dolu" x="76" y="8" width="10" height="84"/><rect class="cz dolu" x="24" y="20" width="52" height="7"/>
    <rect class="kus" x="24" y="50" width="52" height="7" stroke-dasharray="3 2"/><path class="cz ince" d="M6 92H94"/><text class="olcu k" x="50" y="74">0,5 m</text>`,
  topuk_levhasi: `<rect class="cz dolu" x="8" y="66" width="84" height="8"/><path class="cz" d="M10 66V46H46L50 56L46 66Z" fill="#f2b600"/><path class="cz" d="M58 66L62 58L56 52L60 46H90V66Z" fill="#f2b600"/>
    <path class="kus" d="M46 46L50 56L46 66M60 46L56 52L62 58L58 66"/><path class="cz ince" d="M6 74H94"/><path class="kus" d="M74 40l8 -14M78 24l4 2 -1 5"/>`,
  merdiven: `<path class="cz" d="M26 92L46 8M50 92L70 8"/>${[0.12, 0.3, 0.68, 0.86].map(t => `<path class="cz" d="M${26 + 20 * t} ${92 - 84 * t}H${50 + 20 * t}"/>`).join('')}
    <path class="kus" d="M36 50Q48 60 60 50"/>`,
  gecis_kapagi: `<rect class="cz dolu" x="10" y="20" width="80" height="60"/><rect class="cz" x="28" y="32" width="44" height="36" fill="#c29a5e"/>
    <rect class="kus dolu" x="25" y="36" width="6" height="28" rx="2"/><path class="kus" d="M74 34Q88 50 74 66M72 60l2 7 6 -3"/>`,
  cephe_ankraji: `<rect class="cz koyu" x="6" y="10" width="18" height="80"/>${[0, 1, 2, 3, 4, 5].map(k => `<path class="cz ince" d="M6 ${22 + k * 13}l18 -10"/>`).join('')}
    <rect class="cz dolu" x="76" y="8" width="10" height="84"/><rect class="cz dolu" x="34" y="46" width="42" height="8"/><circle class="cz" cx="29" cy="50" r="5"/>
    <path class="kus" d="M8 50h16" stroke-dasharray="3 2"/><path class="kus" d="M40 34h16M50 29l6 5 -6 5"/>`,
  emniyet_agi: `<rect class="cz" x="12" y="12" width="76" height="76" fill="#eef6ef"/>${[1, 2, 3, 4, 5, 6].map(k => `<path class="cz ince" d="M${12 + k * 10.9} 12V88M12 ${12 + k * 10.9}H88" stroke="#2f8a46"/>`).join('')}
    <path class="kus" d="M52 38L58 48L50 56L60 66"/><path class="kus" d="M46 44L54 52L46 60" stroke-dasharray="2.5 2"/>`,
  kontrol_karti: `<rect class="cz" x="26" y="10" width="48" height="80" rx="3" fill="#fff"/><circle class="cz" cx="50" cy="17" r="2.5"/><rect x="31" y="26" width="38" height="16" fill="#1e8e5a"/>
    <path d="M42 34l5 5 10 -10" stroke="#fff" stroke-width="3" fill="none"/><path class="cz ince" d="M33 52H67M33 62H67"/><path class="kus" d="M33 76H67" stroke-dasharray="3 2"/>`,
  pk_etiketi: pkEtiketi()
}

// Tekrarlı tuval dokusu (delikli sac, ağ gözü)
const tekrarli = (doku, rx, ry) => { doku.wrapS = doku.wrapT = THREE.RepeatWrapping; doku.repeat.set(rx, ry); return doku }

// ---- Malzemeler (galvaniz boru, delikli çelik döşeme, ahşap altlık, sarı topuk levhası, sıva duvar, beton zemin) ----
function malzemeler(mat) {
  // Çelik döşeme: beyaz zemin üstünde koyu kaymaz delikler (renk malzemeden; vurguda kırmızı olur)
  const delikli = tekrarli(tuvalDoku(32, 32, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 32, 32); c.fillStyle = '#4a5057'; c.beginPath(); c.ellipse(16, 16, 7, 4, 0, 0, Math.PI * 2); c.fill() }), 30, 4)
  // Emniyet ağı gözü: saydam zemin üstünde çizgiler
  const goz = tekrarli(tuvalDoku(32, 32, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, 3); c.fillRect(0, 0, 3, h) }), 28, 56)
  return {
    galv: mat('#b9c0c6', 0.85, 0.32), kelepce: mat('#7f868d', 0.8, 0.38), plaka: mat('#5d646b', 0.5, 0.5), vida: mat('#9aa1a8', 0.9, 0.3),
    doseme: mat('#aeb4b9', 0.7, 0.45, { map: delikli }), kanca: mat('#8d949a', 0.8, 0.4), kapak: mat('#c29a5e', 0, 0.8), mentese: mat('#4a5057', 0.7, 0.4),
    ahsap: mat('#b98a52', 0, 0.85), sari: mat('#f2b600', 0.1, 0.5), alu: mat('#c9ced3', 0.8, 0.35),
    ag: mat('#2f8a46', 0.1, 0.7, { map: goz, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }),
    duvar: mat('#e4dfd3', 0, 0.95), supurgelik: mat('#a9a69e', 0, 0.9), cam: mat('#5d7d96', 0.3, 0.2), cerceve: mat('#f4f4f2', 0.1, 0.5),
    zemin: mat('#d6d4cd', 0, 0.95)
  }
}

const kt = (w, h, d) => new THREE.BoxGeometry(w, h, d)
const grup = (...n) => { const g = new THREE.Group(); g.add(...n); return g }

function modelKur(model, ekleSahne, M) {
  // Seçilen parça hafif ışır (taslaktaki gibi). sahne.js seçimde ışığı yalnız userData.isik'i olan malzemede değiştirir; anahtarlı parçalara siyah ışık verilir.
  const ekle = (ad, ...n) => { ekleSahne(ad, ...n); if (ad) for (const x of n) x.traverse(m => { if (m.isMesh && m.material.emissive) m.material.userData.isik ||= new THREE.Color(0) }) }

  // ---- Beton zemin (taslaktaki dikdörtgen platform) + gölge; modelin parçası, sınır küresine girer ----
  ekle(null, mesh(yb(4.9, 0.05, 1.4, 0.02), M.zemin, [0, -0.025, 0]),
    mesh(new THREE.PlaneGeometry(4.9, 1.4).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.22 }), [0, 0.002, 0]))

  // ---- Bina duvarı (iskelenin arkasında, pencereli) ----
  ekle(null, mesh(kt(4.5, 3.8, 0.16), M.duvar, [0, 1.9, WZ - 0.08]), mesh(kt(4.52, 0.25, 0.18), M.supurgelik, [0, 0.125, WZ - 0.08]))
  for (const x of [-1.25, 0, 1.25]) for (const y of [1.45, 2.45])
    ekle(null, mesh(kt(0.66, 0.61, 0.008), M.cerceve, [x, y, WZ + 0.002]), mesh(kt(0.58, 0.53, 0.01), M.cam, [x, y, WZ + 0.005]), mesh(kt(0.03, 0.53, 0.012), M.cerceve, [x, y, WZ + 0.006]))

  // ---- Ahşap altlıklar (takoz) + ayarlı taban ayakları (taban plakası + vidalı mil + somun) ----
  for (const x of BX) {
    ekle('altlik', mesh(yb(0.14, 0.025, 0.56, 0.005), M.ahsap, [x, 0.0125, 0]))
    for (const z of [ZF, ZI])
      ekle('taban_ayagi', grup(mesh(kt(0.1, 0.008, 0.1), M.plaka, [x, 0.029, z]), mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.12, 10), M.vida, [x, 0.09, z]),
        mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.022, 6), M.kelepce, [x, 0.12, z])))
  }

  // ---- Dikmeler (galvaniz boru) + düğüm rozetleri ----
  for (const x of BX) for (const z of [ZF, ZI])
    ekle('dikme', mesh(new THREE.CylinderGeometry(0.024, 0.024, YT - Y0, 10), M.galv, [x, (Y0 + YT) / 2, z]),
      ...YL.map(y => mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.012, 10), M.kelepce, [x, y, z])))

  // ---- Yatay bağlantılar: boyuna kuşaklar (dış / iç) + enine kuşaklar (her çerçevede) ----
  for (const y of YL) {
    for (let b = 0; b < 3; b++) for (const z of [ZF, ZI]) ekle('yatay', cubuk([BX[b] + 0.024, y, z], [BX[b + 1] - 0.024, y, z], 0.022, M.galv))
    for (const x of BX) ekle('yatay', cubuk([x, y, ZI + 0.024], [x, y, ZF - 0.024], 0.022, M.galv))
  }

  // ---- Çapraz bağlar (dış yüzde, her açıklık ve katta zikzak) + uç kelepçeleri ----
  for (let b = 0; b < 3; b++) for (let k = 0; k < 3; k++) {
    const y1 = YL[k] + 0.06, y2 = YL[k + 1] - 0.06, [xa, xb] = (b + k) % 2 ? [BX[b + 1], BX[b]] : [BX[b], BX[b + 1]]
    ekle('capraz', cubuk([xa, y1, CZ], [xb, y2, CZ], 0.02, M.galv),
      mesh(kt(0.05, 0.05, 0.04), M.kelepce, [xa, y1, ZF + 0.018]), mesh(kt(0.05, 0.05, 0.04), M.kelepce, [xb, y2, ZF + 0.018]))
  }

  // ---- Platform döşemeleri (her katta, açıklık başına 2 delikli çelik panel, uçlarında kanca) ----
  for (let b = 0; b < 3; b++) for (const y of LV) for (const z of [0.08, -0.08]) {
    const xo = BX[b] + 0.625
    ekle('doseme', mesh(kt(DL, 0.02, 0.15), M.doseme, [xo, y + 0.036, z]), mesh(kt(0.03, 0.04, 0.13), M.kanca, [xo - DL / 2, y + 0.03, z]), mesh(kt(0.03, 0.04, 0.13), M.kanca, [xo + DL / 2, y + 0.03, z]))
  }

  // ---- Merdiven geçiş kapakları (3. açıklık iç panelde, her katta, menteşeli; kapalı) ----
  for (const y of LV)
    ekle('gecis_kapagi', mesh(kt(0.6, 0.012, 0.14), M.kapak, [1.15, y + 0.052, -0.08]), mesh(kt(0.62, 0.008, 0.15), M.mentese, [1.15, y + 0.047, -0.08]),
      mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 8).rotateX(Math.PI / 2), M.mentese, [0.85, y + 0.058, -0.08]))

  // ---- İç merdiven (3. açıklıkta, zeminden her kata eğik alüminyum merdiven) ----
  for (const [n, yt] of LV.entries()) {
    const yb0 = n ? LV[n - 1] + 0.046 : 0.01, A = [1.7, yb0], B = [0.95, yt + 0.02], ogeler = []
    for (const z of [-0.14, -0.02]) ogeler.push(cubuk([A[0], A[1], z], [B[0], B[1], z], 0.012, M.alu))
    const basamak = Math.round((B[1] - A[1]) / 0.14)
    for (let k = 1; k < basamak; k++) { const t = k / basamak; ogeler.push(mesh(kt(0.05, 0.012, 0.12), M.alu, [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, -0.08])) }
    ekle('merdiven', ...ogeler)
  }

  // ---- Korkuluk (üst, +1 m) ve ara korkuluk (+0,5 m): dış yüz + uçlarda kenar korkulukları ----
  for (const y of LV) {
    for (let b = 0; b < 3; b++) {
      ekle('korkuluk', cubuk([BX[b] + 0.024, y + 0.5, ZF], [BX[b + 1] - 0.024, y + 0.5, ZF], 0.02, M.galv))
      ekle('ara_korkuluk', cubuk([BX[b] + 0.024, y + 0.25, ZF], [BX[b + 1] - 0.024, y + 0.25, ZF], 0.02, M.galv))
    }
    for (const x of [BX[0], BX[3]]) {
      ekle('korkuluk', cubuk([x, y + 0.5, ZI + 0.024], [x, y + 0.5, ZF - 0.024], 0.02, M.galv))
      ekle('ara_korkuluk', cubuk([x, y + 0.25, ZI + 0.024], [x, y + 0.25, ZF - 0.024], 0.02, M.galv))
    }
  }

  // ---- Topuk levhaları (sarı, döşeme kenarında: dış yüz + uçlar) ----
  for (const y of LV) {
    for (let b = 0; b < 3; b++) ekle('topuk_levhasi', mesh(kt(DL, 0.075, 0.01), M.sari, [BX[b] + 0.625, y + 0.084, 0.165]))
    for (const x of [BX[0] + 0.03, BX[3] - 0.03]) ekle('topuk_levhasi', mesh(kt(0.01, 0.075, 0.31), M.sari, [x, y + 0.084, 0]))
  }

  // ---- Cephe ankrajları (iç dikmeden duvardaki halkalı dübele boru + kelepçe + duvar plakası) ----
  for (const [x, y] of [[-0.625, 1.5], [0.625, 1.5], [-0.625, 2.5], [0.625, 2.5], [BX[0], 2.5], [BX[3], 2.5]])
    ekle('cephe_ankraji', cubuk([x, y, ZI], [x, y, WZ + 0.012], 0.016, M.galv),
      mesh(kt(0.05, 0.05, 0.04), M.kelepce, [x, y, ZI - 0.005]), mesh(kt(0.07, 0.07, 0.01), M.plaka, [x, y, WZ + 0.005]),
      mesh(new THREE.TorusGeometry(0.018, 0.005, 6, 12), M.vida, [x, y, WZ + 0.02]))

  // ---- Emniyet ağı (1. açıklık dış yüzü, 1. kattan yukarı) ----
  ekle('emniyet_agi', mesh(new THREE.PlaneGeometry(1.2, 2.5), M.ag, [-1.25, 2.25, ZF + 0.065]))

  // ---- İskele kontrol kartı (girişte, sağ uç çerçevenin dış dikmesinde) ----
  const kartDoku = tuvalDoku(260, 360, (c, w, h) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1e8e5a'; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12)
    c.fillStyle = '#22272b'; c.beginPath(); c.arc(w / 2, 30, 9, 0, Math.PI * 2); c.fill()
    c.textAlign = 'center'; c.font = '800 24px Segoe UI, Arial'; c.fillText('İSKELE', w / 2, 76); c.fillText('KONTROL KARTI', w / 2, 104)
    c.fillStyle = '#1e8e5a'; c.fillRect(18, 128, w - 36, 74)
    c.fillStyle = '#fff'; c.font = '800 27px Segoe UI, Arial'; c.fillText('KULLANILABİLİR', w / 2, 176)
    c.fillStyle = '#22272b'; c.textAlign = 'left'; c.font = '600 19px Segoe UI, Arial'
    c.fillText('İskele: İS-2', 26, 244); c.fillText('Kontrol: 05.12.2026', 26, 278); c.fillText('İmza: ..................', 26, 312)
  })
  ekle('kontrol_karti', mesh(new THREE.PlaneGeometry(0.1, 0.138), new THREE.MeshStandardMaterial({ map: kartDoku, roughness: 0.6 }), [BX[3], 0.82, ZF + 0.03]))

  // ---- Periyodik kontrol etiketi (3. çerçevenin dış dikmesinde) ----
  ekle('pk_etiketi', mesh(new THREE.CircleGeometry(0.03, 24), new THREE.MeshStandardMaterial({ map: pkDoku(), roughness: 0.6 }), [BX[2], 0.7, ZF + 0.026]))

  ilkAci(model, -36)
}

// ---- İlk açı (taslaktaki gibi önden-soldan; kontrol kartı ve ankrajlar görünsün) ----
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
  ADLAR: MODEL_PARCALARI['yapi-iskelesi'], NOKTA, CIZIM, malzemeler, modelKur,
  golgeKutusu: 3.6, platform: { olcek: 0 }, vurgu: { isik: '#6a0f0f' }, arkada: yonArkasi(YON)
}
