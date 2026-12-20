<template>
  <div class="findings-page" :class="{ reloading: loading && !!result }">
    <div class="page-head">
      <h1>Bulgu Takip</h1>
      <p>Raporlardaki bulgular, sorumlusu ve termini<template v-if="SHOW_SCOPE_LABEL"> {{ scopeLabel }}</template></p>
    </div>

    <div v-if="!groups.length && loaded" class="card state">{{ multiUser ? 'Henüz size atanmış bir işyeri yok.' : 'Henüz işyeriniz yok.' }}</div>
    <template v-else>
      <!-- Süresi geçen / yaklaşan sayı kartları: katalogda yok, gizli; ileride açılabilir (durum süzgecinde seçilebilir) -->
      <div v-if="SHOW_DUE_KPIS" class="kpis">
        <button v-for="kpi in KPIS" :key="kpi.key" type="button" class="kpi" :class="[kpi.tone, { active: filters.status === kpi.key }]" @click="toggleStatus(kpi.key)">
          <span class="kpi-icon"><PkIcon :class="kpi.icon" /></span>
          <span class="kpi-text"><small>{{ kpi.label }}</small><strong>{{ result?.counts?.[kpi.key] ?? '—' }}</strong></span>
        </button>
      </div>

      <!-- Durum hapları sayılarıyla: seçili hap listeyi o duruma süzer. Sağda Sorumlu ve Rapor tarihi süzgeçleri. -->
      <div class="toolbar">
        <div class="status-tabs" role="tablist" aria-label="Durum">
          <button v-for="tab in STATUS_TABS" :key="tab.key" type="button" role="tab" class="status-tab" :class="{ active: filters.status === tab.key }" :aria-selected="filters.status === tab.key" @click="filters.status = tab.key">
            {{ tab.label }}<b v-if="result?.counts">{{ result.counts[tab.key] ?? 0 }}</b>
          </button>
        </div>
        <span class="filter">
          <select v-model="filters.responsible_user_id" aria-label="Sorumlu">
            <option :value="null">Sorumlu</option>
            <option v-for="person in responsibles" :key="person.id" :value="person.id">{{ person.name }}</option>
          </select>
          <PkIcon class="pi pi-chevron-down" aria-hidden="true" />
        </span>
        <span class="filter">
          <DatePicker v-model="reportRange" selection-mode="range" date-format="dd.mm.y" placeholder="Rapor tarihi" show-icon icon-display="input" :manual-input="false" show-button-bar aria-label="Rapor tarihi">
            <template #inputicon><PkIcon class="pi pi-calendar" aria-hidden="true" /></template>
          </DatePicker>
          <PkIcon class="pi pi-chevron-down" aria-hidden="true" />
        </span>
        <button v-if="SHOW_CLEAR_FILTERS" class="secondary-button" type="button" :disabled="!filtered" @click="clearFilters"><PkIcon class="pi pi-filter-slash" /> Temizle</button>
      </div>

      <p v-if="actionError" class="action-error error-text">{{ actionError }}</p>
      <div v-if="loading && !result" class="card state"><PkIcon class="pi pi-spin pi-spinner" /> Bulgular yükleniyor...</div>
      <div v-else-if="error" class="card state error-text">{{ error }}</div>
      <div v-else-if="!result?.data?.length" class="card state">{{ hasFindings ? 'Seçimlere uyan bulgu yok.' : 'Bu kapsamda bulgu yok. Rapor kaydedildikçe bulgular burada listelenir.' }}</div>
      <section v-else class="card table-card">
        <div class="table-wrap">
          <PkTable class="findings-table">
            <colgroup><col><col class="col-subject"><col class="col-person"><col class="col-due"><col class="col-status"><col class="col-more"></colgroup>
            <thead>
              <tr><th>Bulgu</th><th>Ekipman / tesisat</th><th>Sorumlu</th><th>Termin</th><th>Durum</th><th aria-label="İşlemler" /></tr>
            </thead>
            <tbody>
              <template v-for="row in result.data" :key="row.id">
                <!-- Satıra tıklayınca sağda bulgu detayı açılır; boş Sorumlu / Termin hücresinden doğrudan atanır -->
                <tr class="finding-row" :class="{ selected: openId === row.id }" tabindex="0" @click="openId = row.id" @keydown.enter.self="openId = row.id">
                  <td>
                    <span class="line-main" :title="row.text">{{ row.text }}</span>
                    <span class="line-sub">Rapor {{ findingDay(row.last_seen_date) }}</span>
                  </td>
                  <td>
                    <span class="line-main" :title="subjectTitle(row)">{{ subjectTitle(row) || '—' }}</span>
                    <span class="line-sub">{{ placeText(row) }}</span>
                  </td>
                  <td>
                    <span v-if="row.responsible" class="line-text">{{ row.responsible.name }}</span>
                    <span v-else-if="row.status === 'kapandi'" class="muted">—</span>
                    <span v-else class="cell-pick" @click.stop>
                      <Select :model-value="null" :options="responsibles" option-label="name" option-value="id" empty-message="Listede kişi yok" :overlay-style="{ width: '240px' }" aria-label="Sorumlu ata" @change="saveAssign(row, { responsible_user_id: $event.value })">
                        <template #value><PkIcon class="pi pi-user-plus" aria-hidden="true" /> Ata</template>
                        <template #option="{ option }"><span class="avatar">{{ initials(option.name) }}</span>{{ option.name }}</template>
                      </Select>
                    </span>
                  </td>
                  <td class="due" :class="dueTone(row)">
                    <template v-if="row.due_date">{{ findingDay(row.due_date) }}<small v-if="dueText(row)">{{ dueText(row) }}</small></template>
                    <span v-else-if="row.status === 'kapandi'" class="muted">—</span>
                    <span v-else class="cell-pick" @click.stop>
                      <DatePicker :model-value="null" date-format="dd.mm.yy" placeholder="Termin" show-icon icon-display="input" :manual-input="false" aria-label="Termin seç" @date-select="saveAssign(row, { due_date: agendaDateKey($event) })">
                        <template #inputicon><PkIcon class="pi pi-calendar-plus" aria-hidden="true" /></template>
                      </DatePicker>
                    </span>
                  </td>
                  <td><span class="status-pill" :class="FINDING_STATUS[row.status]?.tone">{{ FINDING_STATUS[row.status]?.label }}</span></td>
                  <td class="more"><button class="more-button" type="button" aria-label="İşlemler" aria-haspopup="true" @click.stop="openRowMenu($event, row)"><PkIcon class="pi pi-ellipsis-h" /></button></td>
                </tr>
                <!-- Yeni uygun rapor bu bulguyu içermiyor: kapatma önerisi -->
                <tr v-if="row.close_suggestion && row.status !== 'kapandi'" class="suggestion-row">
                  <td colspan="6">
                    <div class="suggestion">
                      <span class="suggestion-icon"><PkIcon class="pi pi-file-check" aria-hidden="true" /></span>
                      <span class="suggestion-text"><b>Yeni uygun rapor geldi ({{ findingDay(row.close_suggestion.date) }}).</b> Bu bulgu son raporda geçmiyor — kapatılsın mı?</span>
                      <button class="secondary-button small" type="button" :disabled="busyId === row.id" @click="rowAction(row, 'reject-suggestion')">Açık kalsın</button>
                      <button class="primary-button small" type="button" :disabled="busyId === row.id" @click="rowAction(row, 'close')">Kapat</button>
                    </div>
                  </td>
                </tr>
              </template>
            </tbody>
          </PkTable>
        </div>
        <div class="table-foot">
          <span>Gösterilen {{ result.data.length }} / {{ result.total }} bulgu · satıra tıklayınca detay açılır</span>
          <Paginator v-if="result.last_page > 1" :rows="filters.per_page" :total-records="result.total" :first="(filters.page - 1) * filters.per_page" template="PrevPageLink CurrentPageReport NextPageLink" current-page-report-template="Sayfa {currentPage} / {totalPages}" @page="onPage" />
        </div>
      </section>
    </template>

    <!-- Bulgu detayı: liste yerinde kalır, panel sağdan açılır (yalnız X / Vazgeç kapatır) -->
    <ExpertFindingPanel v-if="openId" :finding-id="openId" :responsibles="responsibles" :can-invite="isManager" @close="openId = null" @changed="onChanged" @responsibles-changed="loadResponsibles" />
    <Menu ref="rowMenu" :model="rowMenuItems" popup :pt="{ root: { style: MENU_VARS } }"><template #itemicon="{ item }"><PkIcon :class="item.icon" class="p-menu-item-icon" /></template></Menu>
  </div>
</template>

<script setup lang="ts">
import { agendaDateKey } from '~/composables/controlAgenda'

// Bulgu Takip (2026-11-12; yeni tasarım 2026-12-20): raporlardaki bulgular düz tabloda. Kapsam üstteki lokasyon / firma menüsünden
// ("Tüm lokasyonlar" da seçilebilir, dashboardScope); durum hapları (varsayılan Açık), sorumlu ve rapor tarihi süzgeçleri.
// Satıra tıklayınca sağda bulgu detayı; boş Sorumlu / Termin hücresinden doğrudan atama; ⋯ menüsünde Düzenle, Kapat / Yeniden aç.
definePageMeta({ layout: 'expert', middleware: 'expert', dashboardScope: true })

const { get, post, patch, errorMessage } = useExpertApi()
const { groups, load, query, scopeLabel } = useDashboardScope()
const { loaded } = useMyWorkplaces()
const { multiUser, isManager, load: loadAccount } = useAccount()
const { refresh: refreshCount } = useFindingCount()

// Katalogda yok, gizli; ileride açılabilir.
const SHOW_SCOPE_LABEL = false // başlık altındaki kapsam yazısı
const SHOW_DUE_KPIS = false // Süresi geçen / Yaklaşan sayı kartları
const SHOW_CLEAR_FILTERS = false // Temizle düğmesi (süzgeçler kendi içinde temizlenir)

// Durum hapları: Açık, Devam ediyor, Tekrar kontrol bekliyor, Kapandı ve Termini geçen (sayılar sunucudan, her durum ayrı).
const STATUS_TABS = [...Object.entries(FINDING_STATUS).map(([key, item]) => ({ key, label: item.label })), { key: 'suresi_gecen', label: 'Termini geçen' }]
const KPIS = [
  { key: 'acik', label: 'Açık', icon: 'pi pi-times-circle', tone: 'bad' },
  { key: 'tekrar_kontrol', label: 'Tekrar kontrol bekliyor', icon: 'pi pi-replay', tone: 'warn' },
  { key: 'kapandi', label: 'Kapandı', icon: 'pi pi-check-circle', tone: 'ok' },
  { key: 'suresi_gecen', label: 'Süresi geçen', icon: 'pi pi-exclamation-triangle', tone: 'bad' },
  { key: 'yaklasan', label: 'Yaklaşan (10 gün)', icon: 'pi pi-calendar', tone: 'warn' }
]

// Sayfa başına 50 bulgu; açılışta "Açık" bulgular.
const filters = reactive<{ status: string; responsible_user_id: number | null; date_from: string; date_to: string; page: number; per_page: number }>({
  status: 'acik', responsible_user_id: null, date_from: '', date_to: '', page: 1, per_page: 50
})
const filtered = computed(() => !!(filters.status !== 'acik' || filters.responsible_user_id || filters.date_from || filters.date_to))
const clearFilters = () => { Object.assign(filters, { status: 'acik', responsible_user_id: null, date_from: '', date_to: '', page: 1 }); reportRange.value = null }
const toggleStatus = (key: string) => { filters.status = filters.status === key ? '' : key }
const onPage = (event: { page: number; rows: number }) => { filters.page = event.page + 1; filters.per_page = event.rows }
// Rapor tarihi: aralığın iki ucu seçilince (ya da temizlenince) süzülür.
const reportRange = ref<(Date | null)[] | null>(null)
watch(reportRange, (range) => {
  if (!range?.[0]) Object.assign(filters, { date_from: '', date_to: '' })
  else if (range[1]) Object.assign(filters, { date_from: agendaDateKey(range[0]), date_to: agendaDateKey(range[1]) })
})
// Süzgeç değişince ilk sayfa.
watch(() => [filters.status, filters.responsible_user_id, filters.date_from, filters.date_to], () => { filters.page = 1 })

const result = ref<any>(null)
const loading = ref(false)
const error = ref('')
// Sayılar kapsamın bütün bulgularını sayar: hepsi sıfırsa bu kapsamda hiç bulgu yok.
const hasFindings = computed(() => Object.values(result.value?.counts || {}).some(Boolean))
const openId = ref<number | null>(null)
// Bildirim zilinden ?bulgu=ID ile gelinirse o bulgunun detay paneli açılır; adres temizlenir (aynı bildirim yeniden açılabilsin).
const route = useRoute()
const router = useRouter()
watch(() => route.query.bulgu, (value) => {
  if (!Number(value)) return
  openId.value = Number(value)
  router.replace({ query: { ...route.query, bulgu: undefined } })
}, { immediate: true })
const responsibles = ref<{ id: number; name: string }[]>([])

// Bekleyen istek varken yenisi gelirse eskisinin sonucu yazılmaz.
let requestNo = 0
const loadData = async () => {
  if (!groups.value.length) { result.value = null; return }
  const no = ++requestNo
  loading.value = true
  error.value = ''
  try {
    const params: Record<string, any> = { ...query.value, page: filters.page, per_page: filters.per_page }
    if (filters.status) params.status = filters.status
    if (filters.responsible_user_id) params.responsible_user_id = filters.responsible_user_id
    if (filters.date_from) params.date_from = filters.date_from
    if (filters.date_to) params.date_to = filters.date_to
    const data = await get('/pk-findings', params)
    if (no === requestNo) result.value = data
  } catch (e: any) {
    if (no === requestNo) error.value = errorMessage(e, 'Bulgular alınamadı.')
  } finally { if (no === requestNo) loading.value = false }
}
const loadResponsibles = async () => {
  try {
    const list = await get<{ id: number; name: string; email?: string }[]>('/pk-findings/responsibles')
    // Aynı adlı iki kişi varsa e-postasıyla ayırt edilir.
    responsibles.value = list.map(person => ({ id: person.id, name: list.filter(other => other.name === person.name).length > 1 && person.email ? `${person.name} (${person.email})` : person.name }))
  } catch { responsibles.value = [] }
}
const onChanged = () => { loadData(); refreshCount() }

const dueTone = (row: any) => row.status === 'kapandi' || row.days_left === null ? '' : row.days_left < 0 ? 'overdue' : row.days_left <= 10 ? 'soon' : ''
const dueText = (row: any) => row.status === 'kapandi' || row.days_left === null ? '' : row.days_left < 0 ? `${-row.days_left} gün geçti` : row.days_left === 0 ? 'bugün' : row.days_left <= 10 ? `${row.days_left} gün kaldı` : ''

// "Kompresör · no KP-04" / "Elektrik Tesisatı · Ana bina"; altında "firma · lokasyon".
const subjectTitle = (row: any) => [row.subject?.name, row.subject?.code && `no ${row.subject.code}`, row.subject?.detail].filter(Boolean).join(' · ')
const placeText = (row: any) => [row.workplace?.company_name, row.location?.name].filter(Boolean).join(' · ')
const initials = (name: string) => name.split(' ').filter(Boolean).slice(0, 2).map(part => part[0]).join('').toLocaleUpperCase('tr-TR')

// Satırda atama: boş Sorumlu / Termin hücresinden seçilen değer yalnız o alanla kaydedilir (Bulgu detayı ile aynı kayıt).
// Seçim hemen satırda görünür; kaydedilemezse liste yeniden yüklenince eski hâline döner.
const actionError = ref('')
const saveAssign = async (row: any, data: { responsible_user_id?: number; due_date?: string }) => {
  actionError.value = ''
  Object.assign(row, data.due_date ? { due_date: data.due_date } : { responsible: responsibles.value.find(person => person.id === data.responsible_user_id) })
  try { await patch(`/pk-findings/${row.id}`, data) }
  catch (e: any) { actionError.value = errorMessage(e, 'İş atanamadı.') }
  onChanged()
}

// Satırdan kapatma, yeniden açma, kapatma önerisini reddetme (Bulgu detayındaki uçlar); liste ve rozet yenilenir.
const ROW_ACTION_ERRORS = { close: 'Bulgu kapatılamadı.', reopen: 'Bulgu açılamadı.', 'reject-suggestion': 'Öneri reddedilemedi.' }
const busyId = ref<number | null>(null)
const rowAction = async (row: any, action: keyof typeof ROW_ACTION_ERRORS) => {
  if (busyId.value) return
  busyId.value = row.id
  actionError.value = ''
  try {
    await post(`/pk-findings/${row.id}/${action}`, {})
    onChanged()
  } catch (e: any) { actionError.value = errorMessage(e, ROW_ACTION_ERRORS[action]) }
  finally { busyId.value = null }
}

// ⋯ menüsü: yalnız sunucuda olan işlemler (Düzenle = detay paneli; Kapat ya da Yeniden aç).
const MENU_VARS = '--p-menu-background:var(--admin-surface);--p-menu-border-color:var(--admin-border);--p-menu-color:var(--admin-text);--p-menu-item-color:var(--admin-text);--p-menu-item-icon-color:var(--admin-muted);--p-menu-item-focus-background:var(--admin-hover);--p-menu-item-focus-color:var(--admin-heading);--p-menu-item-icon-focus-color:var(--admin-heading)'
const rowMenu = ref<any>(null)
const rowMenuItems = ref<any[]>([])
const openRowMenu = (event: Event, row: any) => {
  rowMenuItems.value = [
    { label: 'Düzenle', icon: 'pi pi-pen-to-square', command: () => { openId.value = row.id } },
    row.status === 'kapandi'
      ? { label: 'Yeniden aç', icon: 'pi pi-replay', command: () => rowAction(row, 'reopen') }
      : { label: 'Kapat', icon: 'pi pi-check-circle', command: () => rowAction(row, 'close') }
  ]
  rowMenu.value?.toggle(event)
}

watch(query, loadData, { deep: true })
watch(() => [filters.status, filters.responsible_user_id, filters.date_from, filters.date_to, filters.page, filters.per_page], loadData)
onMounted(async () => {
  loadAccount()
  await load()
  loadData()
  loadResponsibles()
})
</script>

<style scoped>
.findings-page{--dash:color-mix(in srgb,var(--admin-muted) 40%,transparent);margin:0 auto;display:grid;gap:16px}
.page-head{margin-bottom:6px}
.page-head h1{margin:0;color:var(--admin-heading);font-size:24px;font-weight:700;line-height:1.2;letter-spacing:-.01em}
.page-head p{margin:4px 0 0;color:var(--admin-muted);font-size:14px}
.card{background:var(--admin-card);border:0;border-radius:var(--pk-radius);box-shadow:var(--pk-card-shadow);min-width:0}
.state{display:flex;align-items:center;justify-content:center;gap:8px;padding:50px 20px;color:var(--admin-muted);font-size:13px;text-align:center}
.error-text{color:var(--admin-danger-text)}
.muted{color:var(--admin-muted)}
.action-error{margin:-4px 0 0;font-size:13px}
.reloading .table-card{opacity:.6;transition:opacity .15s}
.kpis{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
.kpi{display:flex;align-items:center;gap:12px;padding:16px;border:0;border-radius:var(--pk-radius);background:var(--admin-card);box-shadow:var(--pk-card-shadow);cursor:pointer;text-align:left;font:inherit;transition:border-color .15s,box-shadow .15s}
.kpi.active{box-shadow:var(--pk-card-shadow),0 0 0 3px var(--pk-focus-ring)}
.kpi-icon{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:10px;font-size:18px}
.kpi.bad .kpi-icon{background:var(--admin-danger-bg);color:var(--admin-danger-text)}.kpi.warn .kpi-icon{background:var(--admin-warning-bg);color:var(--admin-warning-text)}.kpi.ok .kpi-icon{background:var(--admin-success-bg);color:var(--admin-success-text)}
.kpi-text{display:grid;gap:2px;min-width:0}.kpi-text small{color:var(--admin-muted);font-size:12px}.kpi-text strong{color:var(--admin-heading);font-size:24px;line-height:1.1}
/* Durum hapları (seçili: koyu dolgu) ve süzgeçler */
.toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:10px 12px}
.status-tabs{display:flex;flex-wrap:wrap;gap:8px}
/* Süzgeçler sağda; sığmazsa alt satırda yine sağa yaslı */
.status-tabs + .filter{margin-left:auto}
.status-tab{display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 13px;border:1px solid var(--admin-border);border-radius:999px;background:var(--admin-card);color:var(--admin-text);font:inherit;font-size:13.5px;font-weight:500;white-space:nowrap;cursor:pointer}
.status-tab b{color:var(--admin-heading);font-weight:700}
.status-tab:hover{border-color:var(--dash)}
.status-tab:focus-visible{outline:0;box-shadow:0 0 0 3px var(--pk-focus-ring)}
.status-tab.active{border-color:var(--admin-heading);background:var(--admin-heading);color:var(--admin-card)}
.status-tab.active b{color:inherit}
.filter{position:relative;display:inline-flex;align-items:center;min-width:0}
.filter > .pi-chevron-down{position:absolute;right:11px;color:var(--admin-muted);font-size:14px;pointer-events:none}
.filter select{width:140px;height:36px;padding:0 30px 0 12px;border:1px solid var(--admin-border);border-radius:10px;background:var(--admin-card);color:var(--admin-text);font:inherit;font-size:13.5px;text-overflow:ellipsis;appearance:none;cursor:pointer;outline:0}
.filter select:focus{border-color:var(--pk-accent);box-shadow:0 0 0 3px var(--pk-focus-ring)}
.filter :deep(.p-datepicker .p-datepicker-input){width:192px;height:36px;padding:0 28px 0 32px;border:1px solid var(--admin-border);border-radius:10px;background:var(--admin-card);color:var(--admin-text);font:inherit;font-size:13.5px;box-shadow:none;cursor:pointer}
.filter :deep(.p-datepicker-input::placeholder){color:var(--admin-text);opacity:1}
.filter :deep(.p-datepicker .p-datepicker-input:focus){border-color:var(--pk-accent);box-shadow:0 0 0 3px var(--pk-focus-ring)}
.filter :deep(.p-datepicker-input-icon-container){inset-inline-start:12px;inset-inline-end:auto;color:var(--admin-muted);font-size:15px;pointer-events:none}
/* Tablo: küçük sütunlar sabit, Bulgu ve Ekipman esnek; uzun metin … ile */
.table-wrap{overflow-x:auto}
.findings-table{width:100%;min-width:880px;border-collapse:collapse;table-layout:fixed;font-size:14px}
.col-subject{width:21%}.col-person{width:150px}.col-due{width:128px}.col-status{width:200px}.col-more{width:52px}
.findings-table th{padding:10px 12px;border-bottom:1px solid var(--admin-border);background:var(--admin-soft);color:var(--admin-muted);font-size:12px;font-weight:600;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.findings-table td{padding:12px;border-bottom:1px solid var(--admin-row-border);color:var(--admin-text);vertical-align:middle;overflow:hidden}
.findings-table tbody tr:last-child td{border-bottom:0}
.finding-row{cursor:pointer}
.finding-row:hover,.finding-row.selected{background:var(--admin-hover)}
.finding-row:focus-visible{outline:2px solid var(--pk-accent);outline-offset:-2px}
.line-main,.line-sub,.line-text{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.line-main{color:var(--admin-heading);font-weight:600}
.line-sub{margin-top:1px;color:var(--admin-muted);font-size:12.5px}
.due{white-space:nowrap}
.due small{display:block;margin-top:1px;font-size:12px;font-weight:600}
.due.overdue,.due.overdue small{color:var(--admin-danger-text)}
.due.soon small{color:var(--admin-warning-text)}
td.more{padding:0 8px;text-align:right}
.more-button{width:32px;height:32px;display:inline-grid;place-items:center;border:0;border-radius:8px;background:transparent;color:var(--admin-muted);font-size:17px;cursor:pointer}
.more-button:hover,.more-button:focus-visible{background:var(--admin-hover);color:var(--admin-heading)}
/* Durum hapı: noktalı, durum rengi */
.status-pill{display:inline-block;max-width:100%;height:24px;padding:0 9px;border-radius:999px;font-size:12px;font-weight:600;line-height:24px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;vertical-align:middle}
.status-pill::before{content:"";display:inline-block;width:6px;height:6px;margin-right:5px;border-radius:50%;background:currentColor;vertical-align:1px}
.status-pill.bad{background:var(--admin-danger-bg);color:var(--admin-danger-text)}
.status-pill.info{background:var(--admin-info-bg,color-mix(in srgb,var(--pk-info) 12%,transparent));color:var(--admin-info-text,var(--pk-info-dark))}
.status-pill.warn{background:var(--admin-warning-bg);color:var(--admin-warning-text)}
.status-pill.ok{background:var(--admin-success-bg);color:var(--admin-success-text)}
/* Boş Sorumlu / Termin hücresi: kesik çizgili düğme gibi duran seçim; açılınca sarı çerçeve */
.cell-pick{display:inline-flex;max-width:100%}
.cell-pick :deep(.p-select),.cell-pick :deep(.p-select:not(.p-disabled):hover){max-width:100%;height:30px;border:1px dashed var(--dash);border-radius:8px;background:transparent;box-shadow:none}
.cell-pick :deep(.p-select:not(.p-disabled).p-focus),.cell-pick :deep(.p-select.p-select-open){border-style:solid;border-color:var(--pk-accent);box-shadow:0 0 0 3px var(--pk-focus-ring)}
.cell-pick :deep(.p-select-label){display:inline-flex;align-items:center;gap:6px;width:auto;padding:0 10px;color:var(--admin-muted);font-size:13px;font-weight:500;line-height:28px}
.cell-pick :deep(.p-select-dropdown){display:none}
.cell-pick :deep(.p-datepicker .p-datepicker-input){width:104px;height:30px;padding:0 8px 0 29px;border:1px dashed var(--dash);border-radius:8px;background:transparent;color:var(--admin-text);font:inherit;font-size:13px;box-shadow:none;cursor:pointer}
.cell-pick :deep(.p-datepicker-input::placeholder){color:var(--admin-muted);font-weight:500;opacity:1}
.cell-pick :deep(.p-datepicker .p-datepicker-input:focus){border-style:solid;border-color:var(--pk-accent);box-shadow:0 0 0 3px var(--pk-focus-ring)}
.cell-pick :deep(.p-datepicker-input-icon-container){inset-inline-start:10px;inset-inline-end:auto;color:var(--admin-muted);font-size:14px;pointer-events:none}
.avatar{flex:none;width:26px;height:26px;display:inline-grid;place-items:center;margin-right:10px;border-radius:50%;background:var(--admin-accent-soft);color:var(--admin-accent-text);font-size:11px;font-weight:700}
/* Kapatma önerisi satırı */
.suggestion-row td{padding:10px 12px;background:var(--admin-accent-soft)}
.suggestion{display:flex;align-items:center;gap:12px}
.suggestion-icon{flex:none;width:30px;height:30px;display:grid;place-items:center;border-radius:8px;background:var(--pk-accent);color:var(--pk-on-accent);font-size:16px}
.suggestion-text{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--admin-heading);font-size:13.5px}
.suggestion-text b{font-weight:600}
.primary-button,.secondary-button{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 16px;border-radius:10px;font:inherit;font-size:14px;font-weight:600;white-space:nowrap;cursor:pointer}
.primary-button{border:0;background:var(--pk-accent);color:var(--pk-on-accent)}
.primary-button:hover:not(:disabled),.primary-button:focus-visible{background:var(--pk-accent-hover)}
.secondary-button{border:1px solid var(--admin-border);background:var(--admin-card);color:var(--admin-text)}
.secondary-button:hover:not(:disabled){background:var(--admin-hover)}
.primary-button:disabled,.secondary-button:disabled{opacity:.55;cursor:not-allowed}
.small{height:32px;padding:0 12px;border-radius:8px;font-size:13px}
/* Alt satır: gösterilen sayısı, sayfalar */
.table-foot{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px 16px;min-height:46px;padding:8px 16px;border-top:1px solid var(--admin-row-border);color:var(--admin-muted);font-size:13px}
.table-foot :deep(.p-paginator){padding:0;background:transparent;color:var(--admin-muted)}
.table-foot :deep(.p-paginator-current){height:32px;color:var(--admin-muted);font-size:13px}
.table-foot :deep(.p-paginator-prev),.table-foot :deep(.p-paginator-next){min-width:32px;width:32px;height:32px}
@media (max-width:800px){
  .page-head h1{font-size:22px}
  .kpis{grid-template-columns:1fr 1fr}
}
@media (max-width:760px){
  .suggestion{flex-wrap:wrap}
  .suggestion-text{flex:1 1 calc(100% - 42px);white-space:normal}
}
@media (max-width:560px){
  .filter{flex:1 1 100%}
  .filter select,.filter :deep(.p-datepicker),.filter :deep(.p-datepicker .p-datepicker-input){width:100%;max-width:none}
}
</style>
