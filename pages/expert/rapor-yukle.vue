<template>
  <div class="rp-page">
    <div class="rp-head">
      <h1>Rapor yükle</h1>
      <p class="lead">{{ step === 'pick' ? 'Periyodik kontrol raporunu yükleyin, yapay zekâ okusun; siz kontrol edip kaydedin.' : flowText }}</p>
    </div>

    <!-- 1) Yükleme: rapor türü ve dosya; sağda kaydedileceği yer, kalan kredi ve ücretler -->
    <template v-if="step === 'pick'">
      <div v-if="!context" class="card rp-empty">
        <span class="rp-empty-icon"><PkIcon class="pi pi-map-marker" /></span>
        <h2>Lokasyon seçilmedi</h2>
        <p>Rapor yüklemek için üstteki Lokasyon kutusundan seçim yapın.</p>
      </div>
      <div v-else class="rp-pick">
        <section class="card">
          <div class="rp-card-head"><h3>Rapor türü</h3></div>
          <div class="rp-kinds">
            <button v-for="item in KINDS" :key="item.value" type="button" class="rp-kind" :class="{ active: kind === item.value }" :aria-pressed="kind === item.value" @click="selectKind(item.value)">
              <span class="rp-kind-icon"><PkIcon :class="item.icon" /></span>
              <span class="rp-cut"><b>{{ item.title }}</b><small>{{ item.text }}</small></span>
            </button>
          </div>
          <!-- Tesisat raporu: Tesisatlar sayfasındaki gibi tesisata (Kontrol ekle) ya da sistemine (sistem satırındaki Rapor yükle) -->
          <div v-if="kind === 'installation'" class="rp-target">
            <b>Hangi tesisat / sistem?</b>
            <p v-if="installationsLoading" class="rp-muted">Tesisatlar yükleniyor…</p>
            <p v-else-if="!installationOptions.length" class="rp-muted">Bu lokasyonda tesisat yok; önce <NuxtLink to="/expert/installations">Tesisatlar</NuxtLink> sayfasından ekleyin.</p>
            <div v-else class="rp-target-row">
              <Select :model-value="installationId" :options="installationOptions" option-label="label" option-value="id" placeholder="Tesisat seçin" fluid @update:model-value="selectInstallation" />
              <Select v-model="targetSystemId" :options="targetOptions" option-label="label" option-value="value" :disabled="!installation" fluid />
            </div>
          </div>
          <div class="rp-drop" :class="{ over: dragOver, off: !canPick }" @dragover.prevent="dragOver = canPick" @dragleave.prevent="dragOver = false" @drop.prevent="onDrop">
            <span class="rp-drop-icon"><PkIcon class="pi pi-upload" /></span>
            <b>{{ kind === 'equipment' ? 'PDF dosyalarını buraya bırakın' : 'PDF dosyasını buraya bırakın' }}</b>
            <span>ya da</span>
            <button class="rp-btn line" type="button" :disabled="!canPick" @click="fileInput?.click()"><PkIcon class="pi pi-folder-open" /> Dosya seç</button>
            <small>{{ ruleText }}</small>
            <p v-if="pickError" class="rp-error">{{ pickError }}</p>
          </div>
          <input ref="fileInput" type="file" accept="application/pdf" :multiple="kind === 'equipment'" hidden @change="onPick" />
        </section>

        <aside class="card rp-side">
          <div class="rp-info"><PkIcon class="pi pi-map-marker" /><div><b>Kaydedileceği yer</b><small>{{ contextLabel }} — üstteki seçiciden</small></div></div>
          <div class="rp-info"><PkIcon class="pi pi-coins" /><div><b>Kalan kredi: {{ creditText }}</b><small>Yalnız başarılı okuma kredi düşer.</small></div></div>
          <!-- Ücretler backend'deki kuraldan (PkBillingService::costOf): metin / OCR 1, görüntü 3, tesisat ve tüp formu 5 -->
          <table class="rp-fee">
            <tbody>
              <tr><td>Metin / taranmış PDF</td><td>1 kredi</td></tr>
              <tr><td>Görüntü PDF</td><td>3 kredi</td></tr>
              <tr><td>Tesisat raporu, tüp formu</td><td>5 kredi</td></tr>
            </tbody>
          </table>
          <div class="rp-info"><PkIcon class="pi pi-pencil" /><div><b>Elle doldurma ücretsiz</b><small>Kredi yetmezse rapor ekipman sayfasından elle doldurulabilir.</small></div></div>
        </aside>
      </div>
    </template>

    <!-- 4) Kaydedildi: kaydın cevabından özet (cevapta olmayan bilgi gösterilmez) -->
    <section v-else-if="step === 'done' && done" class="card rp-done">
      <span class="rp-done-icon"><PkIcon class="pi pi-check" /></span>
      <h2>Rapor kaydedildi</h2>
      <p v-if="done.subtitle" :title="done.subtitle">{{ done.subtitle }}</p>
      <div class="rp-sum">
        <div><small>Kontrol sonucu</small><b :class="done.status || ''">{{ STATUS_TEXT[done.status || ''] || 'Belirtilmemiş' }}</b></div>
        <div v-if="done.findings !== null"><small>Bulgu Takip'e eklendi</small><b>{{ done.findings }} bulgu</b></div>
        <div v-if="done.next"><small>Kontrol Takvimi'ne eklendi</small><b>{{ formatDate(done.next) }}</b></div>
      </div>
      <div class="rp-done-actions">
        <NuxtLink to="/expert/bulgu-takip" class="rp-btn line">Bulgulara git</NuxtLink>
        <button class="rp-btn main" type="button" @click="reset">Yeni rapor yükle <PkIcon class="pi pi-arrow-right" /></button>
      </div>
    </section>

    <!-- 2) Okunuyor, 3) Doğrula: solda dosyalar; sağda okuma ya da mevcut rapor penceresinin formu (sayfanın içinde) -->
    <div v-else class="rp-flow" :class="{ wide }">
      <section v-if="!wide" class="card">
        <div class="rp-card-head"><h3>Dosyalar</h3><small>{{ readCount }} / {{ fileRows.length }} okundu</small></div>
        <div class="rp-files">
          <div v-for="row in fileRows" :key="row.key" class="rp-file" :class="{ active: row.active }">
            <span class="rp-pdf">PDF</span>
            <div class="rp-cut"><b :title="row.name">{{ row.name }}</b><small :title="row.note">{{ row.note }}</small></div>
            <span class="rp-chip" :class="row.tone">{{ row.label }}</span>
          </div>
        </div>
      </section>

      <div class="rp-main">
        <section v-if="reading" class="card rp-reading">
          <div class="rp-sheet" aria-hidden="true"><span class="rp-sheet-tag">PDF</span><i /><i /><i /><i /><i /><i /><i /><div class="rp-scan" /></div>
          <span class="rp-pill"><PkIcon class="pi pi-spin pi-sparkles" /> Okunuyor…</span>
          <p>{{ READING_TEXT[flowKind] }}</p>
          <ProgressBar class="rp-bar" :mode="step === 'bulk' ? 'determinate' : 'indeterminate'" :value="bulkRef?.readPercent ?? 0" :show-value="false" />
          <!-- Durdurma yalnızca çok dosyada: tek rapor tek istek, yarıda kesilemez -->
          <button v-if="step === 'bulk'" class="rp-btn plain small" type="button" :disabled="!bulkRef?.running || bulkRef?.stopRequested" @click="stopReading">
            <PkIcon class="pi pi-pause" /> {{ bulkRef?.stopRequested ? 'Okunan bitince duracak' : 'Okumayı durdur' }}
          </button>
        </section>
        <div v-show="!reading">
          <ExpertEquipmentFromReportModal v-if="step === 'from'" ref="fromRef" embedded :initial-file="flowFiles[0]" :context="flowContext" :catalog="equipmentCategories" :workplaces="flowWorkplaces" :equipment="flowEquipment" @close="onClose" @continue="onContinue" @bulk="onTubeDetected">
            <template #actions><button class="rp-open" type="button" @click="openFile"><PkIcon class="pi pi-external-link" /> Raporu aç</button></template>
          </ExpertEquipmentFromReportModal>
          <ExpertEquipmentReportModal v-else-if="step === 'report' && report" ref="reportRef" embedded :equipment="report.equipment" :preload="report.preload" :draft="report.draft" @close="onClose" @saved="onEquipmentSaved">
            <template #actions><button class="rp-open" type="button" @click="openFile"><PkIcon class="pi pi-external-link" /> Raporu aç</button></template>
          </ExpertEquipmentReportModal>
          <ExpertBulkAnalysisModal v-else-if="step === 'bulk'" ref="bulkRef" embedded :context="flowContext" :catalog="equipmentCategories" :workplaces="flowWorkplaces" :equipment="flowEquipment" @close="onClose" @changed="loadFlowEquipment" />
          <ExpertBulkReportModal v-else-if="step === 'tube'" ref="tubeRef" embedded :initial-file="flowFiles[0]" :context="flowContext" :preload="tubePreload" @close="onClose" @saved="onTubeSaved">
            <template #actions><button class="rp-open" type="button" @click="openFile"><PkIcon class="pi pi-external-link" /> Raporu aç</button></template>
          </ExpertBulkReportModal>
          <ExpertInstallationReportModal v-else-if="step === 'installation'" ref="installationRef" embedded :initial-file="flowFiles[0]" :installation="flowInstallation" :system="flowSystem" :menus="flowMenus" :siblings="flowSiblings" @close="onClose" @saved="onInstallationSaved">
            <template #actions><button class="rp-open" type="button" @click="openFile"><PkIcon class="pi pi-external-link" /> Raporu aç</button></template>
          </ExpertInstallationReportModal>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Rapor yükle: periyodik kontrol raporunu tek sayfadan yükleme (ekipman, tesisat, tüp kontrol formu). Okuma, kredi, eşleştirme
// ve kayıt kuralları mevcut rapor pencerelerinde; burada "embedded" (sayfanın içinde) açılırlar, sayfa yalnızca adımları yönetir:
// 1) yükleme, 2) okunuyor, 3) doğrula (pencerenin kendi formu), 4) kaydedildi.
definePageMeta({ layout: 'expert', middleware: 'expert' })

type Kind = 'equipment' | 'installation' | 'tube'
type Step = 'pick' | 'from' | 'report' | 'bulk' | 'tube' | 'installation' | 'done'
interface Summary { subtitle: string; status: string | null; findings: number | null; next: string | null }
interface FileRow { key: number; name: string; note: string; label: string; tone: string; active: boolean }

const KINDS: { value: Kind; icon: string; title: string; text: string }[] = [
  { value: 'equipment', icon: 'pi pi-wrench', title: 'Ekipman raporu', text: 'Forklift, kompresör, asansör…' },
  { value: 'installation', icon: 'pi pi-sitemap', title: 'Tesisat raporu', text: 'Elektrik, yangın tesisatı…' },
  { value: 'tube', icon: 'pi pi-flame-kindling', title: 'Tüp kontrol formu', text: 'Yangın söndürme cihazları' }
]
const READING_TEXT: Record<Kind, string> = {
  equipment: 'Ekipman türü, kontrol sonucu, bulgular ve sonraki kontrol tarihi çıkarılıyor. Rapor başına 1-3 dakika sürebilir.',
  installation: 'Tesisat türü, sistemler, sonuçlar ve bulgular çıkarılıyor. 1-3 dakika sürebilir.',
  tube: 'Rapor bilgileri, bölümler ve tüp listesi çıkarılıyor. 1-3 dakika sürebilir.'
}
const STATUS_TEXT: Record<string, string> = { uygun: 'Uygun', uygun_degil: 'Uygun değil' }
// Toplu okumada dosya satırı: rozet, rengi, alt yazı (okunamayanda okumanın hata mesajı).
const BULK_ROW: Record<string, [string, string, string]> = {
  checking: ['Sırada', 'g', 'Sırada'], queued: ['Sırada', 'g', 'Sırada'], reading: ['Okunuyor', 's', 'Okunuyor…'],
  read: ['Okundu', 'y', 'Okundu · doğrulama bekliyor'], error: ['Okunamadı', 'k', ''], duplicate: ['Atlandı', 'g', 'Bu rapor daha önce yüklenmiş']
}
// Tesisatlar sayfasındaki sekmeler (aynı liste): yalnızca bu türlerin kayıtlarına rapor yüklenir.
const TAB_SLUGS = ['yangin-tesisati', 'yangin-algilama', 'elektrik-ic-tesisati', 'topraklama', 'havalandirma-klima', 'paratoner', 'akumulator', 'trafo']
const LEAVE_TEXT = 'Okuma sürüyor ya da okunmuş ama kaydedilmemiş rapor var. Çıkarsanız okuma kaybolur. Devam edilsin mi?'

const { context, label: contextLabel } = useWorkplaceContext()
const { groups, load: loadWorkplaces } = useMyWorkplaces()
const { superAdmin } = useAuth()
const { status: billing, load: loadBilling } = useBilling()
const { get, errorMessage } = useExpertApi()
const { setEquipmentArea } = useLocationAreas()
const { setEquipmentUnit } = useOperationalUnits()

const formatDate = (value?: string | null) => value ? new Intl.DateTimeFormat('tr-TR').format(new Date(value)) : '—'
const contextKey = computed(() => context.value ? `${context.value.location_id}-${context.value.workplace_id ?? ''}` : '')

// --- 1) Yükleme ---
const kind = ref<Kind>('equipment')
const fileInput = ref<HTMLInputElement | null>(null)
const dragOver = ref(false)
const pickError = ref('')
const creditText = computed(() => !billing.value ? '—' : billing.value.unlimited ? 'Sınırsız' : String(billing.value.credits ?? 0))
const catalog = ref<any[]>([])
const equipmentCategories = computed(() => catalog.value.filter(category => category.kind === 'equipment'))

// Tesisat raporu: lokasyondaki tesisatlar; seçilen tesisatın genel raporu ya da katalog sistemine bağlı (kart olmayan) bir
// sisteminin raporu — Tesisatlar sayfasında "Kontrol ekle" ve sistem satırındaki "Rapor yükle" ile aynı.
const installations = ref<any[]>([])
const installationsLoading = ref(false)
const installationCatalog = ref<any[]>([])
const installationId = ref<number | null>(null)
const installation = ref<any>(null)
// 0: tesisat raporu; sistem kimliği: o sistemin raporu
const targetSystemId = ref(0)
// Listenin hangi çalışma alanına ait olduğu (üstte seçim değişince yeniden alınır).
let installationsKey: string | null = null
const installationText = (item: any) => [item.type?.name, item.name && item.name !== item.type?.name ? item.name : null, item.workplace?.company_name].filter(Boolean).join(' · ')
const installationOptions = computed(() => installations.value.filter(item => TAB_SLUGS.includes(item.type?.slug)).map(item => ({ id: item.id, label: installationText(item) })))
const reportableSystems = computed<any[]>(() => (installation.value?.systems || []).filter((system: any) => !system.card && system.system_id))
const targetOptions = computed(() => [{ value: 0, label: 'Tesisat raporu' }, ...reportableSystems.value.map(system => ({ value: system.system_id, label: `${system.name} · sistem raporu` }))])
const canPick = computed(() => kind.value !== 'installation' || !!installation.value)
const ruleText = computed(() => {
  if (kind.value === 'equipment') return 'Birden çok tek ekipmanlı rapor seçebilirsiniz; sırayla okunur (yangın ekipmanları hariç).'
  if (kind.value === 'tube') return 'Tek form seçin.'
  return installation.value ? 'Tek rapor seçin.' : 'Önce yukarıdan tesisatı seçin.'
})

const loadInstallations = async () => {
  const key = contextKey.value
  installationsKey = key
  installations.value = []
  installationId.value = null
  installation.value = null
  targetSystemId.value = 0
  if (!context.value) return
  installationsLoading.value = true
  try {
    const [list, catalogData] = await Promise.all([
      get('/pk-installations', { location_id: context.value.location_id, ...(context.value.type === 'workplace' ? { workplace_id: context.value.workplace_id } : {}) }),
      installationCatalog.value.length ? null : get('/pk-installation-catalog')
    ])
    if (key !== contextKey.value) return
    installations.value = list
    if (catalogData) installationCatalog.value = catalogData.types || []
  } catch (e: any) {
    if (key === contextKey.value) { installationsKey = null; pickError.value = errorMessage(e, 'Tesisatlar alınamadı.') }
  } finally { installationsLoading.value = false }
}
const ensureInstallations = () => {
  if (kind.value === 'installation' && step.value === 'pick' && installationsKey !== contextKey.value) loadInstallations()
}
const selectInstallation = async (id: number | null) => {
  installationId.value = id
  installation.value = null
  targetSystemId.value = 0
  if (!id) return
  try {
    const data = await get(`/pk-installations/${id}`)
    if (installationId.value === id) installation.value = data
  } catch (e: any) { pickError.value = errorMessage(e, 'Tesisat alınamadı.') }
}
const selectKind = (value: Kind) => {
  kind.value = value
  pickError.value = ''
  ensureInstallations()
}

const isPdf = (file: File) => file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
const take = (picked: File[]) => {
  pickError.value = ''
  if (!picked.length || !canPick.value || !context.value) return
  const others = picked.filter(file => !isPdf(file)).map(file => file.name)
  if (others.length) { pickError.value = `Yalnız PDF dosyası seçin: ${others.join(', ')}`; return }
  if (kind.value !== 'equipment' && picked.length > 1) { pickError.value = 'Bu rapor türünde tek dosya seçilir.'; return }
  begin(picked)
}
const onPick = (event: Event) => {
  const input = event.target as HTMLInputElement
  const picked = [...(input.files || [])]
  input.value = ''
  take(picked)
}
const onDrop = (event: DragEvent) => {
  dragOver.value = false
  take([...(event.dataTransfer?.files || [])])
}

// --- Akış (2-4): başladığı andaki çalışma alanı ve dosyalarla sürer; üstte seçim değişse de aynı yere kaydedilir ---
const step = ref<Step>('pick')
const flowKind = ref<Kind>('equipment')
const flowContext = ref<any>(null)
const flowFiles = shallowRef<File[]>([])
const flowEquipment = ref<any[]>([])
const flowInstallation = ref<any>(null)
const flowSystem = ref<any>(null)
const flowSiblings = ref<any[]>([])
const flowMenus = ref<any[]>([])
const report = ref<{ equipment: any; preload: { analysisId: string; file: File }; draft: Record<string, any> | null; areaId: number | null; unitId: number | null } | null>(null)
const tubePreload = ref<{ analysis: any; file: File } | null>(null)
const done = ref<Summary | null>(null)
// Okuma kendiliğinden başlarken (süper admin değilse) bileşen açılıp istek gidene kadar da okuma kartı görünür.
const starting = ref(false)

const fromRef = ref<any>(null)
const reportRef = ref<any>(null)
const bulkRef = ref<any>(null)
const tubeRef = ref<any>(null)
const installationRef = ref<any>(null)

const flowWorkplaces = computed(() => (groups.value.find(group => group.location_id === flowContext.value?.location_id)?.items || [])
  .map(item => ({ id: item.id, company_name: item.company_name })))
const flowText = computed(() => [KINDS.find(item => item.value === flowKind.value)?.title, flowContext.value?.location_name, `${flowFiles.value.length} dosya`].filter(Boolean).join(' · '))
// Tek dosyanın güncel hali: ekipman raporunda "Başka rapor seç" ile değişebilir, o zaman pencerenin dosyası esas.
const currentFile = computed<File | undefined>(() => (step.value === 'report' && reportRef.value?.file) || tubePreload.value?.file || flowFiles.value[0])

const reading = computed(() => {
  if (starting.value) return true
  if (step.value === 'from') return !!fromRef.value?.analyzing
  if (step.value === 'tube') return !!tubeRef.value?.analyzing
  if (step.value === 'installation') return !!installationRef.value?.analyzing
  if (step.value === 'bulk') return !!bulkRef.value?.running || (bulkRef.value?.items || []).some((item: any) => item.state === 'checking')
  return false
})
// Tüp formu, tesisat ve toplu okumanın doğrulaması geniş tablolu: tam genişlik; dosya listesi yalnızca okunurken.
const wide = computed(() => !reading.value && ['bulk', 'tube', 'installation'].includes(step.value))

// Tek dosyada satırın durumu: okunuyor, doğrula, daha önce yüklenmiş (kaydedilemez), okunamadı ya da sırada (okuma başlamadı).
const singleRow = (): [string, string, string] => {
  if (reading.value) return ['Okunuyor', 's', 'Okunuyor…']
  const result = step.value === 'from' ? fromRef.value?.result : step.value === 'report' ? (reportRef.value?.analysis ?? {}) : null
  if (result?.duplicate) return ['Atlandı', 'g', 'Bu rapor daha önce yüklenmiş']
  if (result) return ['Doğrula', 's', 'Doğrulama bekliyor']
  const failed = step.value === 'from' ? fromRef.value?.error : step.value === 'tube' ? tubeRef.value?.error : installationRef.value?.error
  return failed ? ['Okunamadı', 'k', failed] : ['Sırada', 'g', 'Sırada']
}
const fileRows = computed<FileRow[]>(() => {
  if (step.value === 'bulk') {
    const items: any[] = bulkRef.value?.items || []
    if (!items.length) return flowFiles.value.map((file, index) => ({ key: index, name: file.name, note: 'Sırada', label: 'Sırada', tone: 'g', active: false }))
    return items.map(item => {
      const [label, tone, note] = BULK_ROW[item.state] || ['Okundu', 'y', '']
      return { key: item.key, name: item.file.name, note: item.state === 'error' ? item.message : note, label, tone, active: item.state === 'reading' }
    })
  }
  const file = currentFile.value
  if (!file) return []
  const [label, tone, note] = singleRow()
  return [{ key: 0, name: file.name, note, label, tone, active: true }]
})
const readCount = computed(() => fileRows.value.filter(row => !['Sırada', 'Okunuyor'].includes(row.label)).length)

// Okunmuş ama kaydedilmemiş rapor (okuma kredisi harcandı): İptal'de ve sayfadan çıkarken sorulur. Toplu okumada pencere kendisi sorar.
const unsaved = computed(() => {
  if (step.value === 'from') return reading.value || (!!fromRef.value?.result && !fromRef.value.result.duplicate)
  if (step.value === 'report') return !reportRef.value?.analysis?.duplicate
  if (step.value === 'tube') return reading.value || (!!tubeRef.value?.analysis && !tubeRef.value.analysis.bulk_duplicate)
  if (step.value === 'installation') return reading.value || (!!installationRef.value?.analysis && !installationRef.value.analysis.duplicate)
  return false
})

// "Başka bir mevcut ekipmana ekle" ve toplu okumadaki "Diğer" seçenekleri: çalışma alanının ekipmanları (Ekipmanlar'daki liste).
const loadFlowEquipment = async () => {
  const ctx = flowContext.value
  if (!ctx) return
  try {
    const list = await get('/pk-equipment', { location_id: ctx.location_id, ...(ctx.type === 'workplace' ? { workplace_id: ctx.workplace_id } : {}) })
    if (flowContext.value === ctx) flowEquipment.value = list
  } catch { if (flowContext.value === ctx) flowEquipment.value = [] }
}

// Okuma kendiliğinden başlar (dosya seçilince; ücret yan kartta yazıyor). Süper admin test verisi seçebilsin diye onda
// pencerenin kendi "Analiz et" düğmesi kalır.
const begin = async (picked: File[]) => {
  flowContext.value = { ...context.value }
  flowFiles.value = picked
  flowKind.value = kind.value
  report.value = null
  tubePreload.value = null
  done.value = null
  starting.value = !superAdmin.value
  if (kind.value === 'equipment') {
    flowEquipment.value = []
    loadFlowEquipment()
    step.value = picked.length > 1 ? 'bulk' : 'from'
  } else if (kind.value === 'tube') {
    step.value = 'tube'
  } else {
    flowInstallation.value = installation.value
    flowSystem.value = targetSystemId.value ? reportableSystems.value.find(system => system.system_id === targetSystemId.value) || null : null
    flowSiblings.value = installations.value.filter(item => item.type?.slug === installation.value?.type?.slug)
    flowMenus.value = TAB_SLUGS.map(slug => installationCatalog.value.find(type => type.slug === slug)).filter(Boolean)
    step.value = 'installation'
  }
  await nextTick()
  try {
    if (step.value === 'bulk') {
      await bulkRef.value?.addFiles(picked)
      if (!superAdmin.value) bulkRef.value?.start()
    } else if (!superAdmin.value) {
      (step.value === 'from' ? fromRef.value : step.value === 'tube' ? tubeRef.value : installationRef.value)?.analyze()
    }
  } finally { starting.value = false }
}

// Ekipman raporu (tek dosya): okunan rapor eşleşen ekipmana ya da yeni ekipmana aynı analizle (yapay zeka tekrar çağrılmadan)
// bağlanır — Ekipmanlar sayfasındaki "Rapor yükle" ile aynı.
const onContinue = async (payload: { equipmentId?: number; draft?: Record<string, any>; type?: any; analysisId: string; file: File; areaId?: number | null; unitId?: number | null }) => {
  try {
    const equipment = payload.draft
      ? { id: null, name: payload.draft.name, code: payload.draft.code, variant: payload.draft.variant, type: payload.type }
      : await get(`/pk-equipment/${payload.equipmentId}`)
    report.value = {
      equipment,
      preload: { analysisId: payload.analysisId, file: payload.file },
      draft: payload.draft || null,
      areaId: payload.draft ? payload.areaId ?? null : null,
      unitId: payload.draft ? payload.unitId ?? null : null
    }
    step.value = 'report'
  } catch (e: any) {
    alert(errorMessage(e, 'Ekipman açılamadı.'))
  }
}
// Rapor tüp kontrol formu çıktı: okunmuş haliyle tüp kontrol formuna geçilir (Ekipmanlar sayfasındakiyle aynı).
const onTubeDetected = (payload: { analysis: any; file: File }) => {
  tubePreload.value = payload
  flowKind.value = 'tube'
  step.value = 'tube'
}
const stopReading = () => { if (bulkRef.value) bulkRef.value.stopRequested = true }

const fileUrls: string[] = []
const openFile = () => {
  const file = currentFile.value
  if (!file) return
  const url = URL.createObjectURL(file)
  fileUrls.push(url)
  window.open(url, '_blank')
}

const finish = (summary: Summary) => {
  done.value = summary
  step.value = 'done'
}
// Ekipman: rapordan yeni ekipmanda seçilen birim / alan yazılır (Ekipmanlar sayfasındakiyle aynı). Yeni kontrol en büyük
// kimlikli olandır (liste kontrol tarihine göre sıralı; eski tarihli rapor da yüklenebilir).
const onEquipmentSaved = async (equipment: any) => {
  const current = report.value
  if (current?.draft && equipment?.id && (current.areaId || current.unitId)) {
    try {
      if (current.unitId) await setEquipmentUnit(equipment.id, current.unitId)
      if (current.areaId) await setEquipmentArea(equipment.id, current.areaId)
    } catch (e: any) { alert(errorMessage(e, 'Ekipman kaydedildi ama birimi / alanı yazılamadı; ekipman sayfasından seçebilirsiniz.')) }
  }
  const inspection = (equipment?.inspections || []).reduce((latest: any, item: any) => !latest || item.id > latest.id ? item : latest, null)
  finish({
    subtitle: [equipment?.name || equipment?.type?.name, equipment?.code && `no ${equipment.code}`, equipment?.workplace?.company_name].filter(Boolean).join(' · '),
    status: inspection?.status ?? null,
    findings: inspection ? (inspection.findings || []).length : null,
    // Takvimdeki tarih bu rapordan geldiyse (eski tarihli rapor ekipmanın tarihini değiştirmez)
    next: inspection?.next_control_date && inspection.next_control_date === equipment?.next_control_date ? inspection.next_control_date : null
  })
}
// Tüp formu: bulguları Bulgu Takip'e eşitlenmez (yalnızca ekipman ve tesisat raporları), o kutu yok; takvim, tüplere kontrol
// yazıldıysa.
const onTubeSaved = (saved: any) => finish({
  subtitle: ['Tüp kontrol formu', saved?.equipment_count ? `${saved.equipment_count} tüp` : null, flowContext.value?.location_name].filter(Boolean).join(' · '),
  status: saved?.status || null,
  findings: null,
  next: saved?.equipment_count ? saved?.next_control_date || null : null
})
// Tesisat: yeni rapor en büyük kimlikli; takvim yalnızca tesisat raporundan (sistem raporu genel tarihi değiştirmez).
const onInstallationSaved = (saved: any) => {
  // Rapor başka bir kayda gitmiş ya da yeni kayıt açılmış olabilir (Tesisatlar sayfasındaki not): liste yeniden alınır.
  installationsKey = null
  const latest = (saved?.reports || []).reduce((top: any, item: any) => !top || item.id > top.id ? item : top, null)
  finish({
    subtitle: [saved?.type?.name, saved?.name && saved.name !== saved.type?.name ? saved.name : null, flowSystem.value?.name, saved?.workplace?.company_name].filter(Boolean).join(' · '),
    status: latest?.status ?? null,
    findings: latest ? (latest.findings || []).length : null,
    next: latest && !latest.scope && latest.next_control_date && latest.next_control_date === saved?.next_control_date ? latest.next_control_date : null
  })
}

const reset = () => {
  step.value = 'pick'
  flowFiles.value = []
  report.value = null
  tubePreload.value = null
  done.value = null
  starting.value = false
  pickError.value = ''
  loadBilling()
  ensureInstallations()
}
// İptal / Kapat: okunmuş ama kaydedilmemiş rapor varsa sorulur.
const onClose = () => {
  if (unsaved.value && !confirm(LEAVE_TEXT)) return
  reset()
}

watch(contextKey, ensureInstallations)
onBeforeRouteLeave(() => !unsaved.value || confirm(LEAVE_TEXT))
const onBeforeUnload = (event: BeforeUnloadEvent) => {
  if (!unsaved.value) return
  event.preventDefault()
  event.returnValue = ''
}
onMounted(async () => {
  window.addEventListener('beforeunload', onBeforeUnload)
  loadBilling()
  loadWorkplaces()
  try { catalog.value = await get('/equipment-catalog') } catch { catalog.value = [] }
})
onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', onBeforeUnload)
  fileUrls.forEach(url => URL.revokeObjectURL(url))
})
</script>

<style scoped>
/* Taslak (tasarim-taslak/index.html › Rapor yükle) birebir; renkler tema değişkenlerinden (koyu tema dahil). */
.rp-page{display:grid;gap:22px;min-width:0}
.rp-head{min-width:0}
h1{margin:0;color:var(--admin-heading);font-size:24px;font-weight:700;line-height:1.2;letter-spacing:-.02em}
.lead{margin:3px 0 0;overflow:hidden;color:var(--admin-muted);font-size:14px;text-overflow:ellipsis;white-space:nowrap}
/* Rapor pencerelerinin kartlarıyla aynı (rd-card): ince çizgi + hafif gölge token'dan */
.card{min-width:0;background:var(--admin-card);border:0;border-radius:var(--pk-radius);box-shadow:var(--pk-card-shadow)}
.rp-card-head{display:flex;align-items:center;gap:10px;min-width:0;padding:18px 20px 12px}
.rp-card-head h3{margin:0;color:var(--admin-heading);font-size:15px;font-weight:600}
.rp-card-head small{color:var(--admin-muted);font-size:12.5px;white-space:nowrap}
.rp-cut{display:block;min-width:0}
.rp-error{margin:4px 0 0;color:var(--admin-danger-text);font-size:13px}
.rp-muted{margin:0;color:var(--admin-muted);font-size:13px}.rp-muted a{color:var(--admin-link);font-weight:600}

/* Düğmeler */
.rp-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 16px;border:1px solid transparent;border-radius:10px;font:inherit;font-size:14px;font-weight:600;white-space:nowrap;text-decoration:none;cursor:pointer}
.rp-btn.main{background:var(--pk-accent);color:var(--pk-on-accent)}.rp-btn.main:hover{background:var(--pk-accent-hover)}
.rp-btn.line{border-color:var(--admin-border);background:var(--admin-card);color:var(--admin-text)}.rp-btn.line:hover{background:var(--admin-hover)}
.rp-btn.plain{padding:0 10px;background:transparent;color:var(--admin-text)}.rp-btn.plain:hover{background:var(--admin-hover)}
.rp-btn.small{height:32px;padding:0 12px;border-radius:8px;font-size:13px}
.rp-btn:disabled{opacity:.55;cursor:not-allowed}
.rp-open{display:inline-flex;align-items:center;gap:4px;margin-left:auto;padding:0;border:0;background:none;color:var(--admin-accent-text);font:inherit;font-size:13px;font-weight:600;white-space:nowrap;cursor:pointer}

/* Lokasyon seçilmedi (Ekipmanlar sayfasındaki gibi) */
.rp-empty{width:100%;max-width:760px;margin:0 auto;padding:40px;text-align:center}
.rp-empty-icon{width:56px;height:56px;display:grid;place-items:center;margin:0 auto 14px;border-radius:16px;background:var(--admin-accent-soft);color:var(--admin-accent-text);font-size:22px}
.rp-empty h2{margin:0;color:var(--admin-heading);font-size:20px;font-weight:700}.rp-empty p{margin:8px 0 0;color:var(--admin-muted);font-size:14px}

/* 1) Yükleme */
.rp-pick{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:20px;align-items:start}
.rp-kinds{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;padding:0 20px 18px}
.rp-kind{display:flex;align-items:flex-start;gap:12px;min-width:0;padding:14px;border:1px solid var(--admin-border);border-radius:12px;background:var(--admin-card);color:inherit;font:inherit;text-align:left;cursor:pointer}
.rp-kind-icon{flex:none;width:34px;height:34px;display:grid;place-items:center;border-radius:9px;background:var(--admin-chip);color:var(--admin-text);font-size:17px}
.rp-kind b{display:block;overflow:hidden;color:var(--admin-heading);font-size:14px;font-weight:600;text-overflow:ellipsis;white-space:nowrap}
.rp-kind small{display:block;margin-top:1px;overflow:hidden;color:var(--admin-muted);font-size:12.5px;text-overflow:ellipsis;white-space:nowrap}
.rp-kind.active{border-color:var(--pk-accent);box-shadow:0 0 0 3px rgba(var(--pk-accent-rgb),.18);background:var(--admin-accent-soft)}
.rp-kind.active .rp-kind-icon{background:var(--pk-accent);color:var(--pk-on-accent)}
.rp-target{display:grid;gap:8px;margin:0 20px 18px}
.rp-target > b{color:var(--admin-heading);font-size:13.5px;font-weight:600}
.rp-target-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.rp-drop{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:300px;margin:0 20px 20px;padding:30px;border:2px dashed color-mix(in srgb,var(--admin-muted) 40%,transparent);border-radius:16px;background:var(--admin-soft);text-align:center}
.rp-drop.over{border-color:var(--pk-accent);background:var(--admin-accent-soft)}
.rp-drop.off{opacity:.6}
.rp-drop-icon{width:64px;height:64px;display:grid;place-items:center;margin-bottom:6px;border-radius:18px;background:var(--admin-accent-soft);color:var(--admin-accent-text);font-size:30px}
.rp-drop > b{color:var(--admin-heading);font-size:17px;font-weight:600}
.rp-drop > span{color:var(--admin-muted);font-size:14px}
.rp-drop > small{max-width:100%;margin-top:6px;color:var(--admin-muted);font-size:12.5px}
.rp-side{display:grid;gap:14px;padding:18px 20px}
.rp-info{display:flex;align-items:flex-start;gap:10px;min-width:0}
.rp-info > i{margin-top:2px;color:var(--admin-muted);font-size:17px}
.rp-info > div{min-width:0}
.rp-info b{display:block;color:var(--admin-heading);font-size:13.5px;font-weight:600}
.rp-info small{display:block;color:var(--admin-muted);font-size:12.5px;overflow-wrap:anywhere}
.rp-fee{width:100%;border-collapse:collapse;font-size:13px}
.rp-fee td{padding:7px 0;border-bottom:1px solid var(--admin-row-border);color:var(--admin-text)}
.rp-fee td:last-child{padding-left:10px;color:var(--admin-heading);font-weight:600;text-align:right;white-space:nowrap}
.rp-fee tr:last-child td{border-bottom:0}

/* 2-3) Dosyalar + okuma / doğrulama */
.rp-flow{display:grid;grid-template-columns:340px minmax(0,1fr);gap:20px;align-items:start}
.rp-flow.wide{grid-template-columns:minmax(0,1fr)}
.rp-main{min-width:0}
.rp-files{display:grid;gap:6px;padding:6px 10px 12px}
.rp-file{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:12px;align-items:center;padding:10px;border:1px solid transparent;border-radius:10px}
.rp-file.active{border-color:rgba(var(--pk-accent-rgb),.45);background:var(--admin-accent-soft)}
.rp-pdf{width:34px;height:40px;display:grid;place-items:center;border:1px solid var(--admin-border);border-radius:7px;background:var(--admin-card);color:var(--admin-danger-text);font-size:9.5px;font-weight:800}
.rp-file b{display:block;overflow:hidden;color:var(--admin-heading);font-size:13.5px;font-weight:600;text-overflow:ellipsis;white-space:nowrap}
.rp-file small{display:block;overflow:hidden;color:var(--admin-muted);font-size:12px;text-overflow:ellipsis;white-space:nowrap}
.rp-chip{display:inline-flex;align-items:center;height:24px;padding:0 9px;border-radius:99px;font-size:12px;font-weight:600;white-space:nowrap}
.rp-chip.y{background:var(--admin-success-bg);color:var(--admin-success-text)}
.rp-chip.s{background:var(--admin-accent-soft);color:var(--admin-accent-text)}
.rp-chip.g{background:var(--admin-chip);color:var(--admin-muted)}
.rp-chip.k{background:var(--admin-danger-bg);color:var(--admin-danger-text)}
.rp-reading{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:44px 20px 40px;text-align:center}
.rp-sheet{position:relative;width:200px;height:256px;margin-bottom:12px;padding:20px 18px;overflow:hidden;border:1px solid var(--admin-border);border-radius:12px;background:var(--admin-card);box-shadow:0 24px 60px -18px var(--admin-shadow);text-align:left}
.rp-sheet-tag{display:inline-block;padding:3px 8px;border-radius:5px;background:var(--admin-danger-text);color:var(--admin-card);font-size:11px;font-weight:800;letter-spacing:.06em}
.rp-sheet i{display:block;height:8px;margin-top:11px;border-radius:5px;background:var(--admin-border)}
.rp-sheet i:nth-of-type(1){width:85%;height:10px;margin-top:16px;background:var(--admin-muted);opacity:.35}
.rp-sheet i:nth-of-type(3){width:70%}.rp-sheet i:nth-of-type(5){width:90%}
.rp-scan{position:absolute;inset:0;background:linear-gradient(180deg,rgba(var(--pk-accent-rgb),.10),rgba(var(--pk-accent-rgb),.02))}
.rp-scan::after{content:"";position:absolute;left:-10%;right:-10%;height:22%;background:linear-gradient(180deg,transparent,rgba(var(--pk-accent-rgb),.25) 70%,rgba(var(--pk-accent-rgb),.95) 98%,transparent);animation:rp-scan 1.6s linear infinite}
@keyframes rp-scan{from{top:-22%}to{top:100%}}
.rp-pill{display:inline-flex;align-items:center;gap:8px;height:34px;padding:0 16px;border-radius:99px;background:linear-gradient(135deg,var(--pk-accent-hover),var(--pk-accent));color:var(--pk-on-accent);font-size:14px;font-weight:700}
.rp-reading p{max-width:420px;margin:0;color:var(--admin-muted);font-size:14px}
.rp-bar{width:min(320px,100%);height:6px}

/* 4) Kaydedildi */
.rp-done{display:flex;flex-direction:column;align-items:center;gap:10px;padding:48px 20px;text-align:center}
.rp-done-icon{width:64px;height:64px;display:grid;place-items:center;border-radius:50%;background:var(--admin-success-bg);color:var(--admin-success-text);font-size:30px}
.rp-done h2{margin:0;color:var(--admin-heading);font-size:20px;font-weight:700}
.rp-done > p{max-width:100%;margin:0;overflow:hidden;color:var(--admin-muted);font-size:14px;text-overflow:ellipsis;white-space:nowrap}
.rp-sum{display:grid;grid-auto-columns:minmax(0,1fr);grid-auto-flow:column;gap:12px;width:100%;max-width:720px;margin:14px 0 8px}
.rp-sum > div{min-width:0;padding:14px;border:1px solid var(--admin-border);border-radius:12px;text-align:left}
.rp-sum small{display:block;overflow:hidden;color:var(--admin-muted);font-size:12.5px;text-overflow:ellipsis;white-space:nowrap}
.rp-sum b{display:block;margin-top:2px;color:var(--admin-heading);font-size:15px}
.rp-sum b.uygun{color:var(--admin-success-text)}.rp-sum b.uygun_degil{color:var(--admin-danger-text)}
.rp-done-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:6px}

@media (prefers-reduced-motion: reduce){.rp-scan::after{animation:none;top:40%}}
@media (max-width:1100px){.rp-pick,.rp-flow{grid-template-columns:minmax(0,1fr)}}
@media (max-width:640px){.rp-target-row,.rp-sum{grid-template-columns:minmax(0,1fr);grid-auto-flow:row}.rp-drop{min-height:220px;padding:22px}}
</style>
