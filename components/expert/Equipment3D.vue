<template>
  <!-- 3B bulgu görünümü: model, işaret kartları ve çizgiler lib/ekipman3b'deki türün sahne koduyla bu kutuya kurulur -->
  <div ref="kutu" class="sahne" />
</template>

<script setup lang="ts">
type SahneBulgu = { no: number, parts: string[] }
type Sahne = { vurgula: (i: number | null) => void, guncelle: (bulgular: SahneBulgu[]) => void, yokEt: () => void }

const props = defineProps<{ slug: string, bulgular: SahneBulgu[], vurgu: number | null }>()
const emit = defineEmits<{ sec: [index: number | null], yuklenemedi: [] }>()

// Ortak sahne (sahne.js) ve türün model kodu (three ile) ayrı parçalar: yalnız 3B gösterilen sayfada, yalnız o tür indirilir.
// Anahtar: ekipman türünün slug'ı; parça adları parcalar.ts'te.
const SAHNELER: Record<string, () => Promise<{ default: object }>> = {
  forklift: () => import('~/lib/ekipman3b/forklift.js'),
  'endustriyel-kapi': () => import('~/lib/ekipman3b/endustriyel-kapi.js'),
  'basincli-hava-tanki': () => import('~/lib/ekipman3b/basincli-hava-tanki.js'),
  transpalet: () => import('~/lib/ekipman3b/transpalet.js'),
  jenerator: () => import('~/lib/ekipman3b/jenerator.js'),
  'yangin-dolabi': () => import('~/lib/ekipman3b/yangin-dolabi.js'),
  'istif-makinesi': () => import('~/lib/ekipman3b/istif-makinesi.js'),
  'kopru-vinc': () => import('~/lib/ekipman3b/kopru-vinc.js'),
  'depolama-rafi': () => import('~/lib/ekipman3b/depolama-rafi.js'),
  'buhar-kazani': () => import('~/lib/ekipman3b/buhar-kazani.js'),
  'arac-kaldirma-lifti': () => import('~/lib/ekipman3b/arac-kaldirma-lifti.js'),
  'kalorifer-kazani': () => import('~/lib/ekipman3b/kalorifer-kazani.js'),
  hidrofor: () => import('~/lib/ekipman3b/hidrofor.js'),
  'lpg-tanki': () => import('~/lib/ekipman3b/lpg-tanki.js'),
  konveyor: () => import('~/lib/ekipman3b/konveyor.js'),
  'yuk-asansoru': () => import('~/lib/ekipman3b/yuk-asansoru.js'),
  'yangin-sondurme-cihazi': () => import('~/lib/ekipman3b/yangin-sondurme-cihazi.js'),
  hidrant: () => import('~/lib/ekipman3b/hidrant.js'),
  'yangin-pompasi': () => import('~/lib/ekipman3b/yangin-pompasi.js'),
  'makasli-platform': () => import('~/lib/ekipman3b/makasli-platform.js'),
  'insan-asansoru': () => import('~/lib/ekipman3b/insan-asansoru.js'),
  'genlesme-tanki': () => import('~/lib/ekipman3b/genlesme-tanki.js'),
  boyler: () => import('~/lib/ekipman3b/boyler.js'),
  otoklav: () => import('~/lib/ekipman3b/otoklav.js'),
  'lpg-tupu': () => import('~/lib/ekipman3b/lpg-tupu.js'),
  'tasinabilir-gaz-tupu': () => import('~/lib/ekipman3b/tasinabilir-gaz-tupu.js'),
  'asetilen-tupu': () => import('~/lib/ekipman3b/asetilen-tupu.js'),
  'manifoldlu-tup-demeti': () => import('~/lib/ekipman3b/manifoldlu-tup-demeti.js'),
  'kriyojenik-tank': () => import('~/lib/ekipman3b/kriyojenik-tank.js'),
  'tehlikeli-sivi-tanki': () => import('~/lib/ekipman3b/tehlikeli-sivi-tanki.js'),
  'portal-vinc': () => import('~/lib/ekipman3b/portal-vinc.js'),
  'kule-vinc': () => import('~/lib/ekipman3b/kule-vinc.js'),
  'mobil-vinc': () => import('~/lib/ekipman3b/mobil-vinc.js'),
  caraskal: () => import('~/lib/ekipman3b/caraskal.js'),
  'sepetli-platform': () => import('~/lib/ekipman3b/sepetli-platform.js'),
  'yuruyen-merdiven': () => import('~/lib/ekipman3b/yuruyen-merdiven.js'),
  'kaldirma-aksesuari': () => import('~/lib/ekipman3b/kaldirma-aksesuari.js'),
  torna: () => import('~/lib/ekipman3b/torna.js'),
  freze: () => import('~/lib/ekipman3b/freze.js'),
  cnc: () => import('~/lib/ekipman3b/cnc.js'),
  taslama: () => import('~/lib/ekipman3b/taslama.js'),
  matkap: () => import('~/lib/ekipman3b/matkap.js'),
  akumulator: () => import('~/lib/ekipman3b/akumulator.js'),
  'yukleme-rampasi': () => import('~/lib/ekipman3b/yukleme-rampasi.js'),
  'mekanik-pres': () => import('~/lib/ekipman3b/mekanik-pres.js'),
  'hidrolik-pres': () => import('~/lib/ekipman3b/hidrolik-pres.js'),
  'abkant-pres': () => import('~/lib/ekipman3b/abkant-pres.js'),
  'yapi-iskelesi': () => import('~/lib/ekipman3b/yapi-iskelesi.js'),
  'cephe-iskelesi': () => import('~/lib/ekipman3b/cephe-iskelesi.js'),
  'yuk-asansoru-insan-tasimali': () => import('~/lib/ekipman3b/yuk-asansoru-insan-tasimali.js'),
  'engelli-platformu': () => import('~/lib/ekipman3b/engelli-platformu.js'),
  trafo: () => import('~/lib/ekipman3b/trafo.js'),
  dozer: () => import('~/lib/ekipman3b/dozer.js'),
  greyder: () => import('~/lib/ekipman3b/greyder.js'),
  silindir: () => import('~/lib/ekipman3b/silindir.js'),
  'damperli-kamyon': () => import('~/lib/ekipman3b/damperli-kamyon.js'),
  loder: () => import('~/lib/ekipman3b/loder.js'),
  'beko-loder': () => import('~/lib/ekipman3b/beko-loder.js'),
  ekskavator: () => import('~/lib/ekipman3b/ekskavator.js'),
  'agac-isleme': () => import('~/lib/ekipman3b/agac-isleme.js'),
  'giyotin-makas': () => import('~/lib/ekipman3b/giyotin-makas.js'),
  'pompa-kontrol-panosu': () => import('~/lib/ekipman3b/pompa-kontrol-panosu.js'),
  'basinc-tanki': () => import('~/lib/ekipman3b/basinc-tanki.js'),
  'su-deposu': () => import('~/lib/ekipman3b/su-deposu.js'),
  'hidrant-kabini': () => import('~/lib/ekipman3b/hidrant-kabini.js'),
  'sprinkler-vana-istasyonu': () => import('~/lib/ekipman3b/sprinkler-vana-istasyonu.js'),
  'zon-kontrol-vanasi': () => import('~/lib/ekipman3b/zon-kontrol-vanasi.js'),
  'itfaiye-su-verme-agzi': () => import('~/lib/ekipman3b/itfaiye-su-verme-agzi.js'),
  'yangin-kolonu': () => import('~/lib/ekipman3b/yangin-kolonu.js'),
  'kopuk-konsantre-tanki': () => import('~/lib/ekipman3b/kopuk-konsantre-tanki.js'),
  'kopuk-oranlayici': () => import('~/lib/ekipman3b/kopuk-oranlayici.js'),
  'gazli-sondurme-tupu': () => import('~/lib/ekipman3b/gazli-sondurme-tupu.js'),
  'sondurme-kontrol-paneli': () => import('~/lib/ekipman3b/sondurme-kontrol-paneli.js'),
  'davlumbaz-sondurme-unitesi': () => import('~/lib/ekipman3b/davlumbaz-sondurme-unitesi.js'),
  'duman-egzoz-fani': () => import('~/lib/ekipman3b/duman-egzoz-fani.js'),
  'basinclandirma-fani': () => import('~/lib/ekipman3b/basinclandirma-fani.js'),
  'duman-damperi': () => import('~/lib/ekipman3b/duman-damperi.js')
}

const kutu = ref<HTMLElement | null>(null)
let sahne: Sahne | null = null
let kapandi = false

onMounted(async () => {
  try {
    const [{ kur }, { default: tur }] = await Promise.all([import('~/lib/ekipman3b/sahne.js'), SAHNELER[props.slug]!()])
    if (kapandi || !kutu.value) return
    sahne = kur(kutu.value, { bulgular: props.bulgular, onSec: (i: number | null) => emit('sec', i) }, tur) as Sahne
    sahne.vurgula(props.vurgu)
  }
  catch (e) {
    // WebGL kapalı / desteklenmiyor ya da parça indirilemedi: 3B alanı gizlenir, bulgu satırları kalır
    console.error('3B görünüm kurulamadı', e)
    if (!kapandi) emit('yuklenemedi')
  }
})
// Kartlar yalnız bulgular gerçekten değişince yeniden kurulur (ekipman başka bir nedenle yenilendiğinde değil).
watch(() => JSON.stringify(props.bulgular), () => sahne?.guncelle(props.bulgular))
watch(() => props.vurgu, i => sahne?.vurgula(i))
onBeforeUnmount(() => {
  kapandi = true
  sahne?.yokEt()
  sahne = null
})
</script>

<style scoped>
/* Taslaktaki gömülü sahne: zemin kartın kendisi; kartlar ve çizgiler sahne kodunun eklediği öğeler (:deep) */
.sahne { position: relative; height: 440px; overflow: hidden; --cizgi: #3d4248; }
:global(.dark-theme) .sahne { --cizgi: #cbd5e1; }
.sahne :deep(canvas) { position: absolute; inset: 0; cursor: grab; }
.sahne :deep(svg.cizgiler) { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.sahne :deep(.bag) { stroke: var(--cizgi); stroke-width: 1.4; transition: stroke .2s, opacity .3s; }
.sahne :deep(.nokta) { fill: var(--pk-accent); stroke: var(--cizgi); stroke-width: 1.4; transition: fill .2s, opacity .3s; }
.sahne :deep(.bag.sec) { stroke: #d32f2f; stroke-width: 2; }
.sahne :deep(.nokta.sec) { fill: #d32f2f; stroke: #fff; }
.sahne :deep(.bag.sonuk), .sahne :deep(.nokta.sonuk) { opacity: .3; }
.sahne :deep(.bag.arka), .sahne :deep(.nokta.arka) { opacity: .18; }
.sahne :deep(.bag.arka) { stroke-dasharray: 4 3; }
.sahne :deep(.bag.gizli), .sahne :deep(.nokta.gizli) { opacity: 0; }
/* Hap biçimli işaret kartı: solda yuvarlak içinde sabit teknik çizim + numara, sağda parça adı */
.sahne :deep(.cagri) {
  position: absolute; left: 0; top: 0; width: 196px; display: flex; align-items: center; gap: 10px; padding: 5px 14px 5px 5px;
  background: #fff; border: 1px solid #eee9d8; border-radius: 999px; box-shadow: 0 6px 18px rgba(40, 35, 10, .10);
  cursor: pointer; opacity: 0; transition: opacity .45s, border-color .2s, box-shadow .2s; will-change: transform;
}
.sahne :deep(.cagri.on) { opacity: 1; }
.sahne :deep(.cagri.sonuk) { opacity: .45; }
.sahne :deep(.cagri.sec) { border-color: #d32f2f; box-shadow: 0 6px 20px rgba(211, 47, 47, .18); }
.sahne :deep(.yuva) { position: relative; flex: none; width: 58px; height: 58px; border-radius: 50%; background: #fffdf5; border: 1px solid #f1e6c2; }
.sahne :deep(.yuva svg) { display: block; width: 100%; height: 100%; }
.sahne :deep(.no) {
  position: absolute; top: -5px; left: -5px; width: 22px; height: 22px; display: grid; place-items: center; border: 2px solid #fff; border-radius: 50%;
  background: var(--pk-accent); color: #22272b; font-size: 12px; font-weight: 800;
}
.sahne :deep(.cagri.sec .no) { background: #d32f2f; color: #fff; }
.sahne :deep(.yazi) { min-width: 0; color: #22272b; font-size: 13px; font-weight: 600; line-height: 1.25; }
.sahne :deep(.yazi small) { display: block; margin-top: 2px; color: #6b7280; font-size: 11.5px; font-weight: 500; }
/* Teknik çizim: gri çizgi / dolgu, kusur kırmızı */
.sahne :deep(.cz) { fill: none; stroke: #2b2f34; stroke-width: 2.2; stroke-linejoin: round; stroke-linecap: round; }
.sahne :deep(.cz.dolu) { fill: #eceef0; }
.sahne :deep(.cz.koyu) { fill: #cfd3d8; }
.sahne :deep(.cz.ak) { fill: #fff; }
.sahne :deep(.cz.ince) { stroke-width: 1.3; stroke: #7b8189; }
.sahne :deep(.cz.kesik) { stroke-dasharray: 3 2; stroke: #9aa0a7; }
.sahne :deep(.kus) { fill: none; stroke: #d32f2f; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }
.sahne :deep(.kus.dolu) { fill: #d32f2f; stroke: none; }
.sahne :deep(.olcu) { font: 700 9.5px 'Segoe UI', system-ui, sans-serif; fill: #2b2f34; text-anchor: middle; }
.sahne :deep(.olcu.k) { fill: #d32f2f; }
/* Dar sahne (telefon): kart yalnız yuvarlak çizim + numara; parça adı aşağıdaki satırda */
.sahne.dar :deep(.cagri) { width: 52px; gap: 0; padding: 3px; }
.sahne.dar :deep(.yuva) { width: 44px; height: 44px; }
.sahne.dar :deep(.yazi) { display: none; }
@media (max-width: 640px) { .sahne { height: 380px; } }
</style>
