// 3B bulgu görünümünün türden bağımsız sahnesi (ışık, platform, kamera, işaret kartları, vurgu, döngü).
//   kur(kutu, { bulgular, onSec }, tur) → { vurgula(i), guncelle(bulgular), yokEt() }
//   bulgular: [{ no, parts }] — parts: parcalar.ts anahtarları; dizideki sıra (i) sayfadaki bulgu sırasıdır. Boşsa model işaretsiz döner.
//   vurgula(i): i. bulgunun parçaları kırmızı (null: hiçbiri). onSec(i): 3B'de karta tıklanınca (seçili karta yeniden tıklanınca null).
// Parça başına bir kart: bir bulgu birden çok parçadaysa her parçada aynı numarayla işaret; aynı parçadaki bulgular tek kartta "N bulgu".
// tur: türün modülü (forklift.js, endustriyel-kapi.js ...; varsayılan dışa aktarım). Yeni tür = aynı biçimde yeni modül:
//   ADLAR (parcalar.ts'deki adlar), NOKTA (parça → işaret noktası, m), CIZIM (parça → kart çizimi, 0-100 SVG),
//   malzemeler(mat) → M, modelKur(model, ekle, M): ekle(parça anahtarı | null, ...nesneler); anahtarlı parçalar vurgulanır.
//   İsteğe bağlı (verilmezse forklift değerleri): golgeKutusu (gölge kamerasının yarı genişliği, m), platform { r: [üst, alt], olcek, z },
//   herAcidan (her açıdan görünen parçalar, arkada sayılmaz) ya da arkada(kart, cam, eksen), vurgu { renk, isik }.
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { enAzYukseklik, yanlaraDiz } from './yerlesim'
import { V, mat } from './yardimci'

const NS = 'http://www.w3.org/2000/svg'
// Varsayılan arka kuralı: nokta modelin dikey ekseninin kameraya göre öbür yanındaysa arkada (soluk, kesikli çizgi)
const eksenArkasi = (p, cam, e) => (p.x - e.x) * (cam.position.x - e.x) + (p.z - e.z) * (cam.position.z - e.z) < -0.02

export function kur(kutu, { bulgular = [], onSec } = {}, tur) {
  const { ADLAR, NOKTA, CIZIM, golgeKutusu: G = 3, platform: P = {}, herAcidan, vurgu = {} } = tur
  const arkadaMi = tur.arkada || ((s, cam, e) => !herAcidan?.has(s.anahtar) && eksenArkasi(s.p, cam, e))
  const KIRMIZI = new THREE.Color(vurgu.renk || '#d32f2f')
  const KIRMIZI_ISIK = new THREE.Color(vurgu.isik || '#7f0000')

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  renderer.toneMapping = THREE.NeutralToneMapping // sarı solmasın
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false // model kıpırdamıyor: gölge bir kez hesaplanır
  renderer.shadowMap.type = THREE.PCFShadowMap
  const cizgiler = document.createElementNS(NS, 'svg')
  cizgiler.setAttribute('class', 'cizgiler')
  kutu.append(renderer.domElement, cizgiler)

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer), oda = new RoomEnvironment()
  const ortam = pmrem.fromScene(oda, 0.04)
  scene.environment = ortam.texture
  scene.environmentIntensity = 0.9
  oda.dispose(); pmrem.dispose()
  const gunes = new THREE.DirectionalLight('#ffffff', 2.0)
  gunes.position.set(2.5, 6, 3.5)
  gunes.castShadow = true
  gunes.shadow.mapSize.set(1024, 1024)
  Object.assign(gunes.shadow.camera, { left: -G, right: G, top: G, bottom: -G, near: 0.5, far: 15 })
  gunes.shadow.radius = 5
  scene.add(gunes)
  // Yuvarlak platform + gölge
  const [r1, r2] = P.r || [2.25, 2.3]
  const platform = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, 0.04, 72), new THREE.MeshStandardMaterial({ color: '#f4f3ee', roughness: 0.9 }))
  platform.position.y = -0.02
  platform.receiveShadow = true
  const golge = new THREE.Mesh(new THREE.CircleGeometry(r1, 72).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.22 }))
  golge.position.y = 0.002
  golge.receiveShadow = true
  scene.add(platform, golge)

  const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60)
  const controls = new OrbitControls(cam, renderer.domElement)
  Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: true,
    minPolarAngle: THREE.MathUtils.degToRad(55), maxPolarAngle: THREE.MathUtils.degToRad(82), autoRotate: true, autoRotateSpeed: 1 }) // 360° tam tur (~60 sn)
  renderer.domElement.style.touchAction = 'pan-y' // telefonda sayfa yine dikey kayar; yatay sürükleme modeli çevirir

  // ---- Model: anahtarlı parçaların malzemesi kendine ait (vurgu yalnız o parçayı boyar) ----
  const model = new THREE.Group()
  scene.add(model)
  const parcalar = {} // anahtar → nesneler
  function ekle(ad, ...nesneler) {
    for (const n of nesneler) {
      n.traverse(m => {
        if (!m.isMesh) return
        m.castShadow = !m.material.transparent // cam gölge düşürmez
        m.receiveShadow = true
        if (!ad) return
        m.material = m.material.clone()
        const u = m.material.userData
        u.renk = m.material.color.clone()
        if (m.material.emissive?.getHex()) u.isik = m.material.emissive.clone()
        if (m.material.transparent) u.saydam = m.material.opacity
      })
      model.add(n)
      if (ad) (parcalar[ad] ||= []).push(n)
    }
  }
  tur.modelKur(model, ekle, tur.malzemeler(mat))

  // Dönüş merkezi = modelin sınır küresinin merkezi; kamera uzaklığı küreye göre: her açıda kadraja sığar
  const kure = new THREE.Box3().setFromObject(model).getBoundingSphere(new THREE.Sphere())
  controls.target.copy(kure.center)
  platform.position.x = golge.position.x = kure.center.x
  if (P.z) platform.position.z = golge.position.z = kure.center.z
  const olcek = typeof P.olcek === 'function' ? P.olcek(kure) : P.olcek ?? 0.8
  platform.scale.setScalar(olcek); golge.scale.setScalar(olcek)
  cam.position.setFromSphericalCoords(8, THREE.MathUtils.degToRad(70), THREE.MathUtils.degToRad(36)).add(controls.target)
  controls.update()
  renderer.shadowMap.needsUpdate = true

  // ---- İşaret kartları: parça başına bir kart; vurgu ----
  const UST = 14, ALT = 34, KENAR = 16 // kartların sahne kenarlarına payı (px)
  let W = 1, H = 1, KW = 196, KH = 70, ARA = 18 // dar sahnede (telefon) kart yalnız yuvarlak çizim: 52 px
  let liste = [], kartlar = [], disVurgu = null, ustteKart = null, bitti = false
  const zamanlayicilar = []

  function kartlariKur(yeni) {
    liste = yeni || []
    zamanlayicilar.splice(0).forEach(clearTimeout)
    for (const s of kartlar) { s.el.remove(); s.bag.remove(); s.nokta.remove() }
    const gruplar = new Map() // parça → bu parçadaki bulguların sırası
    liste.forEach((b, i) => { for (const p of new Set(b.parts || [])) if (NOKTA[p]) (gruplar.get(p) || gruplar.set(p, []).get(p)).push(i) })
    kartlar = [...gruplar].map(([anahtar, sira], k) => {
      const el = document.createElement('div')
      el.className = 'cagri'
      el.innerHTML = `<div class="yuva"><svg viewBox="0 0 100 100" aria-hidden="true">${CIZIM[anahtar]}</svg><span class="no">${liste[sira[0]].no}</span></div>`
        + `<div class="yazi">${ADLAR[anahtar]}${sira.length > 1 ? `<small>${sira.length} bulgu</small>` : ''}</div>`
      kutu.append(el)
      const bag = document.createElementNS(NS, 'line'), nokta = document.createElementNS(NS, 'circle')
      bag.setAttribute('class', 'bag gizli'); nokta.setAttribute('class', 'nokta gizli'); nokta.setAttribute('r', 5)
      cizgiler.append(bag, nokta)
      const kart = { anahtar, sira, el, bag, nokta, p: V(...NOKTA[anahtar]), x: 0, y: 0, px: 0, py: 0, gx: null, gy: null, sag: false, h: 0 }
      el.addEventListener('mouseenter', () => { ustteKart = kart; boya() })
      el.addEventListener('mouseleave', () => { ustteKart = null; boya() })
      el.addEventListener('click', () => onSec?.(sira.includes(disVurgu) ? null : sira[0]))
      zamanlayicilar.push(setTimeout(() => { el.classList.add('on'); bag.classList.remove('gizli'); nokta.classList.remove('gizli') }, 700 + k * 250))
      return kart
    })
    ustteKart = null
    boya()
  }

  // Parçalar normalde kendi renginde; vurgulanan bulgunun (ya da üzerine gelinen kartın) parçası kırmızı, öteki kartlar soluk.
  // Yalnız seçilince görünen nesne (userData.secince, örn. dolap önü alanı) kendi renginde belirir.
  function boya() {
    const etkin = new Set(ustteKart ? [ustteKart.anahtar] : disVurgu != null ? liste[disVurgu]?.parts || [] : [])
    for (const [ad, nesneler] of Object.entries(parcalar)) {
      const kirmizi = etkin.has(ad)
      for (const n of nesneler) n.traverse(m => {
        if (m.userData.secince) { m.visible = kirmizi; return }
        const u = m.material?.userData
        if (!u?.renk) return
        m.material.color.copy(kirmizi ? KIRMIZI : u.renk)
        if (u.isik) m.material.emissive.copy(kirmizi ? KIRMIZI_ISIK : u.isik)
        if (u.saydam != null) m.material.opacity = kirmizi ? 0.6 : u.saydam
      })
    }
    for (const s of kartlar) {
      const sec = etkin.has(s.anahtar), sonuk = etkin.size > 0 && !sec
      for (const e of [s.el, s.bag, s.nokta]) { e.classList.toggle('sec', sec); e.classList.toggle('sonuk', sonuk) }
    }
  }

  // Kart çoksa sahne uzar: bir yana düşen kartlar (yarısı) alt alta sığar, üst üste binmez
  function yukseklikAyarla() {
    if (bitti) return
    for (const s of kartlar) s.h = s.el.offsetHeight
    const enAz = enAzYukseklik(kartlar, { KH, ARA, UST, ALT })
    kutu.style.minHeight = enAz ? `${enAz}px` : ''
  }

  // ---- Yerleşim: model ortada; kartlar iki yanda sabit (noktası soldakiler sola, sağdakiler sağa) ----
  const pv = new THREE.Vector3()
  const ekrana = v => { pv.copy(v).project(cam); return [(pv.x + 1) / 2 * W, (1 - pv.y) / 2 * H] }
  const boy = s => s.h || KH
  // Dikeyde %15 pay: platformun ön kenarı ve modelin tepesi kutuya değmesin
  function yerlestir() {
    if (W < 2) return // kutu ölçülmeden yerleştirme yok
    const f = Math.max(0.3, (W - 2 * (KW + KENAR + 24)) / W), v = THREE.MathUtils.degToRad(cam.fov) / 2, h = Math.atan(Math.tan(v) * cam.aspect)
    cam.position.sub(controls.target).setLength(Math.max(kure.radius / (f * Math.tan(h)), kure.radius * 1.15 / Math.tan(v))).add(controls.target)
    cam.updateMatrixWorld()
    for (const s of kartlar) [s.px, s.py] = ekrana(s.p)
    yanlaraDiz(kartlar, { W, H, mx: ekrana(controls.target)[0], KW, KH, ARA, UST, ALT, KENAR })
    for (const s of kartlar) if (s.gx == null) { s.gx = s.x; s.gy = s.y }
  }

  const boyut = new ResizeObserver(() => {
    W = kutu.clientWidth; H = kutu.clientHeight
    if (W < 2 || H < 2) return
    const dar = W < 640
    if (dar !== kutu.classList.contains('dar')) {
      kutu.classList.toggle('dar', dar)
      ;[KW, KH, ARA] = dar ? [52, 52, 12] : [196, 70, 18]
      requestAnimationFrame(yukseklikAyarla) // kart boyu değişti: yeniden ölçülür
    }
    renderer.setSize(W, H)
    cam.aspect = W / H
    cam.updateProjectionMatrix()
    yerlestir()
  })
  boyut.observe(kutu)

  // Çizgi: kartın modele bakan kenarından bulgunun noktasına; nokta model döndükçe parçayı izler. Arkada kalan nokta soluk ve kesikli.
  const saat = new THREE.Clock()
  const EKSEN = kure.center
  function dongu() {
    controls.update(Math.min(saat.getDelta(), 0.1))
    yerlestir() // model döndükçe kartlar noktalarının olduğu yana kayar
    renderer.render(scene, cam)
    for (const s of kartlar) {
      if (s.gx == null) continue
      s.gx += (s.x - s.gx) * 0.045; s.gy += (s.y - s.gy) * 0.06 // yumuşak kayma
      s.el.style.transform = `translate(${s.gx}px, ${s.gy - boy(s) / 2}px)`
      const arkada = arkadaMi(s, cam, EKSEN)
      s.bag.classList.toggle('arka', arkada); s.nokta.classList.toggle('arka', arkada)
      const [x, y] = ekrana(s.p), bx = s.sag ? s.gx + 4 : s.gx + KW - 4
      s.bag.setAttribute('x1', bx); s.bag.setAttribute('y1', s.gy); s.bag.setAttribute('x2', x); s.bag.setAttribute('y2', y)
      s.nokta.setAttribute('cx', x); s.nokta.setAttribute('cy', y)
    }
  }
  // Sahne ekranda değilken (sayfa aşağı kaydırılınca) çizim durur
  const gorunum = new IntersectionObserver(g => renderer.setAnimationLoop(g[g.length - 1].isIntersecting ? dongu : null))
  gorunum.observe(kutu)

  kartlariKur(bulgular)
  yukseklikAyarla()

  function yokEt() {
    bitti = true
    renderer.setAnimationLoop(null)
    boyut.disconnect(); gorunum.disconnect()
    zamanlayicilar.forEach(clearTimeout)
    controls.dispose()
    scene.traverse(n => {
      if (!n.isMesh) return
      n.geometry.dispose()
      if (n.isInstancedMesh) n.dispose()
      for (const m of [].concat(n.material)) { m.map?.dispose(); m.dispose() }
    })
    gunes.shadow.dispose()
    ortam.dispose()
    renderer.dispose()
    renderer.forceContextLoss() // WebGL bağlamı hemen bırakılır (ekipmanlar arasında gezinince birikmesin)
    renderer.domElement.remove(); cizgiler.remove()
    for (const s of kartlar) s.el.remove()
  }

  return {
    vurgula(i) { disVurgu = i ?? null; boya() },
    guncelle(yeni) { kartlariKur(yeni); yukseklikAyarla() },
    yokEt
  }
}
