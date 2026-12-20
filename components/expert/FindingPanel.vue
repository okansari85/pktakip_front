<template>
  <!-- Perdeye tıklamak paneli kapatmaz; yalnız X ve Vazgeç kapatır. -->
  <div class="panel-backdrop">
    <aside class="finding-panel" role="dialog" aria-modal="true" aria-labelledby="finding-title">
      <header class="panel-head">
        <div class="head-text">
          <span v-if="finding" class="status-pill" :class="FINDING_STATUS[finding.status]?.tone">{{ FINDING_STATUS[finding.status]?.label }}</span>
          <h2 id="finding-title">{{ finding?.text || 'Bulgu detayı' }}</h2>
          <!-- Ekipman · yer · firma · son rapor tarihi · son raporun sonucu -->
          <p v-if="finding" class="meta">{{ metaText }}<template v-if="lastSource"> · <b :class="lastSource.status === 'uygun' ? 'ok' : 'bad'">{{ lastSource.status === 'uygun' ? 'Uygun' : 'Uygun değil' }}</b></template></p>
          <!-- Yeni uygun rapor: kapatma önerisi -->
          <div v-if="SHOW_CLOSE_SUGGESTION && finding?.close_suggestion && !closed" class="suggestion">
            <span>Yeni uygun rapor geldi ({{ findingDay(finding.close_suggestion.date) }}). Bu bulgu son raporda geçmiyor — kapatılsın mı?</span>
            <button class="secondary-button small" type="button" :disabled="busy" @click="rejectSuggestion">Açık kalsın</button>
            <button class="primary-button small" type="button" :disabled="busy" @click="close(null)">Kapat</button>
          </div>
        </div>
        <button class="icon-button" type="button" aria-label="Kapat" @click="emit('close')"><PkIcon class="pi pi-times" /></button>
      </header>

      <div class="panel-body">
        <div v-if="loading && !finding" class="state"><PkIcon class="pi pi-spin pi-spinner" /> Bulgu yükleniyor...</div>
        <div v-else-if="loadError" class="state error-text">{{ loadError }}</div>
        <template v-else-if="finding">
          <section class="panel-section" aria-labelledby="work-title">
            <h3 id="work-title"><PkIcon class="pi pi-wrench" aria-hidden="true" /> Düzeltme işi</h3>
            <div class="fields">
              <label class="field wide"><span>Yapılacak iş</span>
                <textarea v-model="form.work" rows="2" :disabled="closed" placeholder="Ör. Etiket yenilenecek ve görünür şekilde takılacak." />
              </label>
              <div class="field">
                <label for="finding-responsible">Sorumlu</label>
                <span class="control select">
                  <PkIcon class="pi pi-user" aria-hidden="true" />
                  <select id="finding-responsible" v-model="form.responsible_user_id" :disabled="closed">
                    <option :value="null">Seçilmedi</option>
                    <option v-for="person in responsibles" :key="person.id" :value="person.id">{{ person.name }}</option>
                  </select>
                  <PkIcon class="pi pi-chevron-down" aria-hidden="true" />
                </span>
                <!-- Kullanıcı ekle: listenin içinde değil, alanın altında ayrı bağlantı (yalnız yönetici) -->
                <button v-if="SHOW_INVITE && canInvite && !closed" class="link-button" type="button" @click="openInvite"><PkIcon class="pi pi-user-plus" /> Listede yok mu? Kullanıcı ekle</button>
              </div>
              <label class="field"><span>Termin</span>
                <span class="control"><PkIcon class="pi pi-calendar" aria-hidden="true" /><input v-model="form.due_date" type="date" :disabled="closed" /></span>
              </label>
              <!-- Durum "Kapandı" seçilip kaydedilince bulgu kapatılır; kapalı bulguda başka durum seçilince yeniden açılır -->
              <label class="field"><span>Durum</span>
                <span class="control select">
                  <span class="dot" :class="FINDING_STATUS[form.status]?.tone" aria-hidden="true" />
                  <select v-model="form.status">
                    <option v-for="(item, key) in FINDING_STATUS" :key="key" :value="key">{{ item.label }}</option>
                  </select>
                  <PkIcon class="pi pi-chevron-down" aria-hidden="true" />
                </span>
              </label>
              <label class="field"><span>Tekrar kontrol tarihi</span>
                <span class="control"><PkIcon class="pi pi-calendar" aria-hidden="true" /><input v-model="form.recheck_date" type="date" :disabled="closed" /></span>
              </label>
            </div>
            <p v-if="SHOW_RECHECK_HINT" class="hint"><PkIcon class="pi pi-info-circle" aria-hidden="true" /> Tekrar kontrol tarihi girilince durum "Tekrar kontrol bekliyor" olur ve tarih Kontrol Takvimi'nde görünür.</p>
          </section>

          <section class="panel-section" aria-labelledby="notes-title">
            <h3 id="notes-title"><PkIcon class="pi pi-paperclip" aria-hidden="true" /> Not ve kanıt</h3>
            <div class="mini-tabs" role="tablist">
              <button type="button" role="tab" :aria-selected="tab === 'notlar'" :class="{ on: tab === 'notlar' }" @click="tab = 'notlar'"><PkIcon class="pi pi-comment" /> Notlar · {{ notes.length }}</button>
              <button type="button" role="tab" :aria-selected="tab === 'dosyalar'" :class="{ on: tab === 'dosyalar' }" @click="tab = 'dosyalar'"><PkIcon class="pi pi-paperclip" /> Dosyalar · {{ files.length }}</button>
            </div>
            <template v-if="tab === 'notlar'">
              <!-- Not ve / ya da dosya: dosya seçiliyse not dosyayla birlikte kaydedilir -->
              <div class="note-input">
                <textarea v-model="note" rows="3" placeholder="Not yazın…" aria-label="Not" />
                <label class="dropzone" :class="{ over: dragOver, has: !!file }" @dragover.prevent="dragOver = true" @dragleave="dragOver = false" @drop.prevent="dropFile">
                  <input ref="fileInput" class="sr-only" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.doc,.docx,.xls,.xlsx" @change="pickFile" />
                  <PkIcon class="pi pi-cloud-upload" aria-hidden="true" />
                  <span>{{ file ? file.name : 'Fotoğraf veya belge ekleyin' }}</span>
                </label>
              </div>
              <div class="note-actions">
                <button class="secondary-button small" type="button" :disabled="busy || (!note.trim() && !file)" @click="file ? upload() : addNote()"><PkIcon class="pi pi-comment" /> Not ekle</button>
              </div>
              <ul v-if="notes.length" class="entries">
                <li v-for="item in notes" :key="item.id">
                  <p>{{ item.note }}</p>
                  <button v-if="item.type === 'dosya'" class="link-button" type="button" @click="openFile(`pk-findings/${finding.id}/files/${item.id}`)"><PkIcon class="pi pi-paperclip" /> {{ item.file_name }}</button>
                  <small>{{ item.user || '' }} · {{ formatTime(item.created_at) }}</small>
                </li>
              </ul>
            </template>
            <template v-else>
              <ul v-if="files.length" class="entries">
                <li v-for="item in files" :key="item.id">
                  <button class="link-button" type="button" @click="openFile(`pk-findings/${finding.id}/files/${item.id}`)"><PkIcon class="pi pi-file" /> {{ item.file_name }}</button>
                  <small>{{ item.user || '' }} · {{ formatTime(item.created_at) }}</small>
                </li>
              </ul>
              <p v-else class="muted">Henüz dosya eklenmedi.</p>
            </template>
          </section>

          <!-- İşlem geçmişi: her olay bir cümle, saat sağda (en yeni üstte) -->
          <section v-if="SHOW_HISTORY" class="panel-section" aria-labelledby="history-title">
            <h3 id="history-title"><PkIcon class="pi pi-history" aria-hidden="true" /> İşlem geçmişi</h3>
            <ul class="history">
              <li v-for="item in history" :key="item.key"><span>{{ item.text }}</span><time>{{ formatTime(item.time) }}</time></li>
            </ul>
          </section>

          <!-- İlgili kayıt (ekipman profili / Tesisatlar, Raporu aç): bugün de vardı, diğer bölümlerle aynı sade görünümde -->
          <section v-if="SHOW_RELATED" class="panel-section" aria-labelledby="related-title">
            <h3 id="related-title"><PkIcon class="pi pi-clone" aria-hidden="true" /> İlgili kayıt</h3>
            <div class="related-row">
              <span class="related-icon"><PkIcon :class="finding.subject?.kind === 'installation' ? 'pi pi-sitemap' : 'pi pi-box'" aria-hidden="true" /></span>
              <span class="related-text"><strong>{{ finding.subject?.name || '—' }}</strong><small>{{ finding.subject?.kind === 'installation' ? 'Tesisat' : 'Ekipman profili' }}</small></span>
              <!-- Tesisatın kendi sayfası yok; Tesisatlar listesine gider -->
              <NuxtLink v-if="finding.subject?.id" class="soft-button" :to="finding.subject.kind === 'installation' ? '/expert/installations' : `/expert/equipment/${finding.subject.id}`">
                <PkIcon class="pi pi-external-link" /> {{ finding.subject.kind === 'installation' ? 'Tesisatlar' : 'Profili aç' }}
              </NuxtLink>
            </div>
            <div class="related-row">
              <span class="related-icon"><PkIcon class="pi pi-file" aria-hidden="true" /></span>
              <span class="related-text"><strong>Periyodik kontrol raporu</strong><small>{{ lastSource ? `Son rapor: ${findingDay(lastSource.control_date)}` : 'Bulgunun geçtiği rapor silinmiş.' }}</small></span>
              <button v-if="lastSource?.file_url" class="soft-button" type="button" @click="openFile(lastSource.file_url)"><PkIcon class="pi pi-external-link" /> Raporu aç</button>
            </div>
          </section>

          <!-- Bulgunun geçtiği bütün raporlar: katalogda yok, gizli; ileride açılabilir -->
          <section v-if="SHOW_SOURCES" class="card block">
            <h3>Raporlar</h3>
            <ul class="sources">
              <li v-for="source in finding.sources" :key="`${source.type}-${source.id}`">
                <span>{{ findingDay(source.control_date) }} raporu<template v-if="source.report_no"> · No {{ source.report_no }}</template></span>
                <span class="source-status" :class="source.status === 'uygun' ? 'ok' : 'bad'">{{ source.status === 'uygun' ? 'Uygun' : 'Uygun değil' }}</span>
                <button v-if="source.file_url" class="link-button" type="button" @click="openFile(source.file_url)"><PkIcon class="pi pi-file-pdf" /> Raporu aç</button>
              </li>
              <li v-if="!finding.sources.length" class="muted">Bulgunun geçtiği rapor silinmiş.</li>
            </ul>
          </section>

          <!-- Bulguyu kapat (kapanış notu, Yeniden aç): katalogda yok, gizli (kapatma Durum'dan); ileride açılabilir -->
          <section v-if="SHOW_CLOSE_SECTION" class="card block">
            <h3>Bulguyu kapat</h3>
            <template v-if="!closed">
              <label>Kapanış notu (isteğe bağlı)
                <textarea v-model="closeNote" rows="2" placeholder="Ör. Etiket yenilendi, fotoğraf eklendi." />
              </label>
              <div class="form-actions">
                <button class="primary-button" type="button" :disabled="busy" @click="close(closeNote)"><PkIcon class="pi pi-check" /> Bulguyu kapat</button>
              </div>
            </template>
            <div v-else class="closed-row">
              <span><PkIcon class="pi pi-check-circle" /> {{ formatTime(finding.closed_at) }} tarihinde kapatıldı.</span>
              <button class="secondary-button" type="button" :disabled="busy" @click="reopen">Yeniden aç</button>
            </div>
          </section>
        </template>
      </div>

      <footer class="panel-foot">
        <p v-if="saveError" class="error-text">{{ saveError }}</p>
        <button class="secondary-button" type="button" @click="emit('close')">Vazgeç</button>
        <button class="primary-button" type="button" :disabled="busy || !dirty" @click="save"><PkIcon class="pi pi-check" /> {{ busy ? 'Kaydediliyor...' : 'Kaydet' }}</button>
      </footer>
    </aside>

    <!-- Kullanıcı ekle (Ayarlar › Kullanıcılar ile aynı davet); eklenen kişi hemen sorumlu olur -->
    <div v-if="inviteOpen" class="modal-backdrop">
      <section class="modal-card">
        <div class="modal-head">
          <div><h2>Kullanıcı Ekle</h2><p>Davet e-postası gider; kullanıcı kendi şifresini belirler.</p></div>
          <button class="close-button" type="button" aria-label="Kapat" @click="inviteOpen = false"><PkIcon class="pi pi-times" /></button>
        </div>
        <label>Ad Soyad <span>*</span><input v-model="inviteForm.name" type="text" placeholder="Örn. Ayşe Demir" /></label>
        <label>E-posta <span>*</span><input v-model="inviteForm.email" type="email" placeholder="ornek@firma.com" /></label>
        <label>Rol <span>*</span>
          <select v-model="inviteForm.role"><option v-for="(label, key) in ACCOUNT_ROLE_LABELS" :key="key" :value="key">{{ label }}</option></select>
        </label>
        <p v-if="inviteError" class="error-text small-text">{{ inviteError }}</p>
        <div class="modal-actions">
          <button class="secondary-button" type="button" @click="inviteOpen = false">İptal</button>
          <button class="primary-button" type="button" :disabled="inviting || !inviteForm.name.trim() || !inviteForm.email.trim()" @click="invite">{{ inviting ? 'Gönderiliyor...' : 'Davet Et ve Sorumlu Yap' }}</button>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
// Bulgu detayı ve iş atama: Bulgu Takip listesinin üstünde sağdan açılan panel (liste yerinde kalır). Düzeltme işi (yapılacak iş /
// sorumlu / termin / durum / tekrar kontrol), not ve kanıt dosyası, işlem geçmişi. Durum "Kapandı" ile kapatma, kapalı bulguda
// başka durumla yeniden açma. Kaydet paneli kapatmaz; X ve Vazgeç kapatır (kaydedilmemiş değişiklik bırakılır).
const props = defineProps<{ findingId: number; responsibles: { id: number; name: string }[]; canInvite: boolean }>()
const emit = defineEmits<{ close: []; changed: []; 'responsibles-changed': [] }>()

// Gizli bölümler: ileride açılabilir (kod ve uç çağrıları yerinde).
const SHOW_CLOSE_SUGGESTION = true // yeni uygun rapor: kapatma önerisi
const SHOW_INVITE = false // Kullanıcı ekle bağlantısı (yalnız canInvite); taslak bunu açmıyor
const SHOW_RECHECK_HINT = true // tekrar kontrol açıklaması
const SHOW_SOURCES = false // bulgunun geçtiği bütün raporlar
const SHOW_CLOSE_SECTION = false // Bulguyu kapat (kapanış notu, Yeniden aç)
const SHOW_HISTORY = true // İşlem geçmişi
const SHOW_RELATED = true // İlgili kayıt (Profili aç, Raporu aç): bulgudan rapora tek yol

const { get, post, postForm, patch, getBlob, errorMessage } = useExpertApi()

const finding = ref<any>(null)
const loading = ref(false)
const loadError = ref('')
const busy = ref(false)
const saveError = ref('')
const form = reactive<{ work: string; responsible_user_id: number | null; due_date: string; status: string; recheck_date: string }>({ work: '', responsible_user_id: null, due_date: '', status: 'acik', recheck_date: '' })
const note = ref('')
const closeNote = ref('')
const file = ref<File | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const tab = ref<'notlar' | 'dosyalar'>('notlar')
const dragOver = ref(false)

const closed = computed(() => finding.value?.status === 'kapandi')
const subjectText = computed(() => {
  const subject = finding.value?.subject
  if (!subject) return ''
  return [subject.name, subject.code && `no ${subject.code}`, subject.detail].filter(Boolean).join(' · ')
})
// Raporlar en yeniden eskiye gelir.
const lastSource = computed(() => finding.value?.sources?.[0] || null)
// "Ekipman · yer · firma · Rapor tarih" (taslaktaki sıra); yer = lokasyon adı.
const metaText = computed(() => [subjectText.value, finding.value?.location?.name, finding.value?.workplace?.company_name, `Rapor ${findingDay(lastSource.value?.control_date || finding.value?.last_seen_date)}`].filter(Boolean).join(' · '))
const files = computed(() => (finding.value?.events || []).filter((event: any) => event.type === 'dosya'))
const notes = computed(() => (finding.value?.events || []).filter((event: any) => event.note && ['not', 'dosya'].includes(event.type)))

const fill = (data: any) => {
  finding.value = data
  Object.assign(form, {
    work: data.work || '', responsible_user_id: data.responsible?.id ?? null, due_date: data.due_date || '',
    status: data.status, recheck_date: data.recheck_date || ''
  })
}
const current = () => ({
  work: finding.value.work || null, responsible_user_id: finding.value.responsible?.id ?? null, due_date: finding.value.due_date || null,
  status: finding.value.status, recheck_date: finding.value.recheck_date || null
})
const payload = () => {
  const data: Record<string, any> = {
    work: form.work.trim() || null, responsible_user_id: form.responsible_user_id, due_date: form.due_date || null,
    status: form.status, recheck_date: form.recheck_date || null
  }
  // Tekrar kontrol tarihi yeni girildiyse durum "Tekrar kontrol bekliyor" (kapatılmıyorsa).
  if (data.recheck_date && data.recheck_date !== finding.value?.recheck_date && !['tekrar_kontrol', 'kapandi'].includes(data.status)) data.status = 'tekrar_kontrol'
  return data
}
const dirty = computed(() => !!finding.value && JSON.stringify(current()) !== JSON.stringify(payload()))

const load = async () => {
  loading.value = true
  loadError.value = ''
  try { fill(await get(`/pk-findings/${props.findingId}`)) }
  catch (e: any) { loadError.value = errorMessage(e, 'Bulgu alınamadı.') }
  finally { loading.value = false }
}

// Her işlem sunucunun döndürdüğü güncel bulguyla paneli yeniler; liste ve rozet de yenilenir.
const run = async (action: () => Promise<any>, fallback: string) => {
  if (busy.value) return
  busy.value = true
  saveError.value = ''
  try {
    fill(await action())
    emit('changed')
    return true
  } catch (e: any) {
    saveError.value = errorMessage(e, fallback)
    return false
  } finally { busy.value = false }
}

const update = (data: Record<string, any>) => run(() => patch(`/pk-findings/${props.findingId}`, data), 'Bulgu kaydedilemedi.')
// Kaydet: Durum "Kapandı" ise önce diğer değişiklikler kaydedilir, sonra bulgu kapatılır. Kapalı bulguda yalnız Durum değişir:
// yeniden açılır (sunucu "Açık" yapar), başka durum seçildiyse o da kaydedilir.
const save = async () => {
  const data = payload()
  if (closed.value) {
    if (data.status !== 'kapandi' && await reopen() && data.status !== 'acik') await update({ status: data.status })
    return
  }
  const closing = data.status === 'kapandi'
  if (closing) data.status = finding.value.status
  if (JSON.stringify(data) !== JSON.stringify(current()) && !(await update(data))) return
  if (closing) await close(null)
}
const addNote = async () => { if (await run(() => post(`/pk-findings/${props.findingId}/notes`, { note: note.value.trim() }), 'Not eklenemedi.')) note.value = '' }
const pickFile = (event: Event) => { file.value = (event.target as HTMLInputElement).files?.[0] || null }
const dropFile = (event: DragEvent) => {
  dragOver.value = false
  file.value = event.dataTransfer?.files?.[0] || file.value
}
// Dosya, yazılmışsa notuyla birlikte yüklenir.
const upload = async () => {
  if (!file.value) return
  const body = new FormData()
  body.append('file', file.value)
  if (note.value.trim()) body.append('note', note.value.trim())
  if (await run(() => postForm(`/pk-findings/${props.findingId}/files`, body), 'Dosya yüklenemedi.')) {
    file.value = null
    note.value = ''
    if (fileInput.value) fileInput.value.value = ''
  }
}
const close = async (text: string | null) => { if (await run(() => post(`/pk-findings/${props.findingId}/close`, { note: text?.trim() || null }), 'Bulgu kapatılamadı.')) closeNote.value = '' }
const reopen = () => run(() => post(`/pk-findings/${props.findingId}/reopen`, {}), 'Bulgu açılamadı.')
const rejectSuggestion = () => run(() => post(`/pk-findings/${props.findingId}/reject-suggestion`, {}), 'Öneri reddedilemedi.')

// Yetki isteyen dosyalar Blob olarak alınıp yeni sekmede açılır.
const openFile = async (path: string) => {
  const newTab = window.open('', '_blank')
  try {
    const blob = await getBlob(`/${path}`)
    const url = URL.createObjectURL(blob)
    if (newTab) newTab.location.href = url
    else window.location.href = url
  } catch (e: any) {
    newTab?.close()
    saveError.value = errorMessage(e, 'Dosya açılamadı.')
  }
}

// Kullanıcı ekle: davet edilir, sorumlu listesi yenilenir, kişi hemen sorumlu olarak kaydedilir.
const inviteOpen = ref(false)
const inviting = ref(false)
const inviteError = ref('')
const inviteForm = reactive({ name: '', email: '', role: 'uzman' })
const openInvite = () => { Object.assign(inviteForm, { name: '', email: '', role: 'uzman' }); inviteError.value = ''; inviteOpen.value = true }
const invite = async () => {
  inviting.value = true
  inviteError.value = ''
  try {
    const response = await post<{ user: { id: number } }>('/pk-account/users', { name: inviteForm.name.trim(), email: inviteForm.email.trim(), role: inviteForm.role })
    emit('responsibles-changed')
    inviteOpen.value = false
    form.responsible_user_id = response.user.id
    await run(() => patch(`/pk-findings/${props.findingId}`, { responsible_user_id: response.user.id }), 'Sorumlu kaydedilemedi.')
  } catch (e: any) { inviteError.value = errorMessage(e, 'Kullanıcı eklenemedi.') }
  finally { inviting.value = false }
}

const formatTime = (value?: string | null) => value ? new Date(value).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'
const fieldValue = (field: string, value: any, names: Record<string, any>, side: 'old' | 'new') => {
  if (value === null || value === undefined || value === '') return '—'
  if (field === 'status') return FINDING_STATUS[value]?.label || value
  if (field === 'responsible_user_id') return names[`${side}_name`] || '—'
  if (field === 'due_date' || field === 'recheck_date') return findingDay(String(value))
  return String(value)
}
// İşlem geçmişi cümleleri: "Ahmet Yılmaz, bu bulgunun terminini 15.01.2027 yaptı." Rapordan gelen olaylar kişisiz
// ("12.11.2026 tarihli raporda bulgu oluştu."); bilinmeyen olay türü etiketiyle yazılır.
const FIELD_PHRASES: Record<string, string> = { status: 'durumunu', responsible_user_id: 'sorumlusunu', due_date: 'terminini', recheck_date: 'tekrar kontrol tarihini', work: 'yapılacak işini' }
const ACTION_PHRASES: Record<string, string> = { not: 'bu bulguya not ekledi', dosya: 'bu bulguya kanıt dosyası ekledi', kapandi: 'bu bulguyu kapattı', yeniden_acildi: 'bu bulguyu yeniden açtı', oneri_reddedildi: 'kapatma önerisini reddetti' }
const eventSentences = (event: any): string[] => {
  const who = event.user || 'Bir kullanıcı'
  const day = event.meta?.control_date ? findingDay(event.meta.control_date) : ''
  if (event.type === 'guncellendi' && event.meta) {
    return Object.entries<any>(event.meta).map(([field, change]) => {
      const value = fieldValue(field, change.new, change, 'new')
      const verb = field === 'work' ? (value === '—' ? 'sildi' : 'güncelledi') : value === '—' ? 'kaldırdı' : `${value} yaptı`
      return `${who}, bu bulgunun ${FIELD_PHRASES[field] || field} ${verb}.`
    })
  }
  if (event.type === 'olusturuldu' && day) return [`${day} tarihli raporda bulgu oluştu.`]
  if (event.type === 'tekrar_goruldu' && day) return [`${day} tarihli raporda bulgu yine görüldü.`]
  if (event.type === 'oneri' && day) return [`${day} tarihli yeni rapor uygun geldi; kapatma önerildi.`]
  if (event.type === 'hatirlatma' && event.note) return [event.note]
  if (ACTION_PHRASES[event.type]) {
    const tail = event.type === 'dosya' && event.file_name ? `: ${event.file_name}` : '.'
    // Kapanış notu (eski kapatma bölümünden) Notlar'da görünmediği için cümlenin sonunda.
    return [`${who}, ${ACTION_PHRASES[event.type]}${tail}${event.type === 'kapandi' && event.note ? ` Not: ${event.note}` : ''}`]
  }
  return [`${FINDING_EVENT_LABELS[event.type] || event.type}.`]
}
const history = computed(() => (finding.value?.events || []).flatMap((event: any) => eventSentences(event).map((text, index) => ({ key: `${event.id}-${index}`, text, time: event.created_at }))))

watch(() => props.findingId, load)
onMounted(load)
</script>

<style scoped>
.panel-backdrop{--dash:color-mix(in srgb,var(--admin-muted) 40%,transparent);position:fixed;inset:0;z-index:100;background:var(--admin-overlay)}
.finding-panel{position:absolute;top:0;right:0;bottom:0;width:min(600px,46vw);display:flex;flex-direction:column;background:var(--admin-card);box-shadow:-24px 0 48px -12px var(--admin-shadow)}
.state{display:flex;align-items:center;justify-content:center;gap:8px;padding:60px 20px;color:var(--admin-muted);font-size:13px}
.muted{margin:0;color:var(--admin-muted);font-size:13px}
.error-text{color:var(--admin-danger-text)}.small-text{margin:0;font-size:12.5px}
/* Üst: durum, bulgu, künye, kapatma önerisi */
.panel-head{display:flex;align-items:flex-start;gap:14px;padding:20px 22px 16px;border-bottom:1px solid var(--admin-border)}
.head-text{flex:1;min-width:0}
.head-text h2{margin:8px 0 0;color:var(--admin-heading);font-size:18px;font-weight:700;line-height:1.3;overflow-wrap:anywhere}
.meta{margin:4px 0 0;color:var(--admin-muted);font-size:13px;line-height:1.5;overflow-wrap:anywhere}
.meta b{font-weight:600}.meta b.bad{color:var(--admin-danger-text)}.meta b.ok{color:var(--admin-success-text)}
.icon-button{flex:none;width:38px;height:38px;display:grid;place-items:center;margin:-4px -6px 0 0;border:0;border-radius:10px;background:transparent;color:var(--admin-muted);font-size:18px;cursor:pointer}
.icon-button:hover,.icon-button:focus-visible{background:var(--admin-hover);color:var(--admin-heading)}
.suggestion{display:flex;flex-wrap:wrap;align-items:center;gap:10px 12px;margin-top:14px;padding:12px 14px;border:1px solid rgba(var(--pk-accent-rgb),.4);border-radius:12px;background:var(--admin-accent-soft)}
.suggestion span{flex:1 1 220px;min-width:0;color:var(--admin-heading);font-size:13.5px}
.status-pill{display:inline-block;max-width:100%;height:24px;padding:0 9px;border-radius:999px;font-size:12px;font-weight:600;line-height:24px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;vertical-align:middle}
.status-pill::before{content:"";display:inline-block;width:6px;height:6px;margin-right:5px;border-radius:50%;background:currentColor;vertical-align:1px}
.status-pill.bad{background:var(--admin-danger-bg);color:var(--admin-danger-text)}
.status-pill.info{background:var(--admin-info-bg,color-mix(in srgb,var(--pk-info) 12%,transparent));color:var(--admin-info-text,var(--pk-info-dark))}
.status-pill.warn{background:var(--admin-warning-bg);color:var(--admin-warning-text)}
.status-pill.ok{background:var(--admin-success-bg);color:var(--admin-success-text)}
/* Gövde (kayar): Düzeltme işi, Not ve kanıt, İşlem geçmişi */
.panel-body{flex:1;min-height:0;overflow-y:auto;padding:4px 22px 22px}
.panel-section{padding:16px 0;border-bottom:1px solid var(--admin-row-border)}
.panel-section:last-child{border-bottom:0}
.panel-section > h3{display:flex;align-items:center;gap:8px;margin:0 0 12px;color:var(--admin-muted);font-size:13px;font-weight:600}
.panel-section > h3 .pi{font-size:16px}
.fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 16px}
.field{display:grid;gap:5px;align-content:start;min-width:0}
.field.wide{grid-column:1 / -1}
.field > span:first-child,.field > label{color:var(--admin-muted);font-size:12.5px}
input,select,textarea{width:100%;min-height:40px;padding:8px 12px;border:1px solid var(--admin-border);border-radius:10px;background:var(--admin-input);color:var(--admin-heading);font:inherit;font-size:14px;font-weight:400;outline:0}
textarea{resize:vertical;line-height:1.5}
input:focus,select:focus,textarea:focus{border-color:var(--pk-accent);box-shadow:0 0 0 3px var(--pk-focus-ring)}
input:disabled,select:disabled,textarea:disabled{opacity:.7}
.control{position:relative;display:flex;align-items:center}
.control > .pi:first-child,.control > .dot{position:absolute;left:12px;pointer-events:none}
.control > .pi:first-child{color:var(--admin-muted);font-size:16px}
.control input,.control select{padding-left:38px}
.control.select select{padding-right:36px;appearance:none;cursor:pointer;text-overflow:ellipsis}
.control.select > .pi-chevron-down{position:absolute;right:12px;color:var(--admin-muted);font-size:14px;pointer-events:none}
.dot{width:8px;height:8px;margin-left:4px;border-radius:50%;background:var(--admin-muted)}
.dot.bad{background:var(--admin-danger-text)}.dot.warn{background:var(--admin-warning-text)}.dot.ok{background:var(--admin-success-text)}.dot.info{background:var(--admin-info-text,var(--pk-info))}
.hint{display:flex;align-items:flex-start;gap:8px;margin:12px 0 0;color:var(--admin-muted);font-size:12.5px;line-height:1.5}
.hint .pi{flex:none;margin-top:2px;font-size:15px}
.link-button{justify-self:start;display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:0;border:0;background:transparent;color:var(--admin-accent-text);font:inherit;font-size:13px;font-weight:600;text-align:left;overflow-wrap:anywhere;cursor:pointer}
.link-button:hover,.link-button:focus-visible{text-decoration:underline}
.mini-tabs{display:flex;gap:4px;width:max-content;max-width:100%;margin-bottom:12px;padding:3px;border-radius:10px;background:var(--admin-chip)}
.mini-tabs button{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--admin-muted);font:inherit;font-size:13px;font-weight:500;white-space:nowrap;cursor:pointer}
.mini-tabs button.on{background:var(--admin-card);color:var(--admin-heading);box-shadow:0 1px 2px rgba(var(--pk-shadow-rgb),.25)}
.note-input{display:grid;grid-template-columns:minmax(0,1fr) 150px;gap:10px}
.note-input textarea{min-height:72px}
.dropzone{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:72px;padding:8px;border:1.5px dashed var(--dash);border-radius:10px;color:var(--admin-muted);font-size:12px;line-height:1.35;text-align:center;overflow-wrap:anywhere;cursor:pointer}
.dropzone .pi{font-size:18px}
.dropzone:hover,.dropzone.over,.dropzone:focus-within{background:var(--admin-accent-soft)}
.dropzone.has{border-style:solid;color:var(--admin-heading);font-weight:600}
.note-actions{display:flex;justify-content:flex-end;margin-top:10px}
.entries{display:grid;gap:10px;margin:12px 0 0;padding:0;list-style:none}
.entries li{display:grid;justify-items:start;gap:4px;min-width:0;padding:12px 14px;border-radius:10px;background:var(--admin-soft)}
.entries p{margin:0;color:var(--admin-heading);font-size:13.5px;line-height:1.5;white-space:pre-line;overflow-wrap:anywhere}
.entries small{color:var(--admin-muted);font-size:12px}
.history{display:grid;margin:0;padding:0;list-style:none}
.history li{display:grid;grid-template-columns:14px minmax(0,1fr) auto;align-items:baseline;gap:12px;padding:8px 0;color:var(--admin-text);font-size:13.5px;line-height:1.45}
.history li::before{content:"";width:8px;height:8px;margin-left:3px;border-radius:50%;background:var(--dash);transform:translateY(-1px)}
.history li:first-child::before{background:var(--pk-accent)}
.history span{overflow-wrap:anywhere}
.history time{color:var(--admin-muted);font-size:12px;white-space:nowrap}
/* Alt: Vazgeç / Kaydet */
.panel-foot{display:flex;align-items:center;justify-content:flex-end;gap:10px;padding:14px 22px;border-top:1px solid var(--admin-border)}
.panel-foot .error-text{flex:1;min-width:0;margin:0;font-size:12.5px}
.primary-button,.secondary-button{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 16px;border-radius:10px;font:inherit;font-size:14px;font-weight:600;white-space:nowrap;cursor:pointer}
.primary-button{border:0;background:var(--pk-accent);color:var(--pk-on-accent)}
.primary-button:hover:not(:disabled),.primary-button:focus-visible{background:var(--pk-accent-hover)}
.secondary-button{border:1px solid var(--admin-border);background:var(--admin-card);color:var(--admin-text)}
.secondary-button:hover:not(:disabled){background:var(--admin-hover)}
.primary-button:disabled,.secondary-button:disabled{opacity:.55;cursor:not-allowed}
.small{height:32px;padding:0 12px;border-radius:8px;font-size:13px}
/* Gizli bölümler (İlgili kayıt, raporlar, kapatma) */
.card{background:var(--admin-card);border:0;border-radius:var(--pk-radius);min-width:0;box-shadow:var(--pk-card-shadow)}
.related-row{display:grid;grid-template-columns:48px minmax(0,1fr) auto;align-items:center;gap:16px;padding:12px 0}
.related-row + .related-row{border-top:1px dashed rgba(145,158,171,.24)}
.related-icon{width:48px;height:48px;display:grid;place-items:center;border-radius:12px;background:var(--pk-primary-lighter);color:var(--pk-primary-dark);font-size:20px}
.related-text{min-width:0;display:flex;flex-direction:column;gap:3px}
.related-text strong{color:var(--admin-heading);font-size:14px;font-weight:600}.related-text small{color:var(--admin-muted);font-size:13px}
.soft-button{display:inline-flex;align-items:center;gap:8px;min-height:36px;padding:0 14px;border:1px solid rgba(145,158,171,.32);border-radius:8px;background:transparent;color:var(--admin-heading);font:inherit;font-size:13px;font-weight:700;white-space:nowrap;cursor:pointer}
.soft-button:hover,.soft-button:focus-visible{background:rgba(145,158,171,.08)}
.block{display:grid;gap:10px;margin-top:16px;padding:16px}
.block h3{margin:0;color:var(--admin-heading);font-size:15px}
.block label{display:grid;gap:6px;color:var(--admin-heading);font-size:12px;font-weight:700}
.form-actions{display:flex;justify-content:flex-end;gap:14px}
.sources{margin:0;padding:0;list-style:none;display:grid;gap:8px}
.sources li{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;font-size:12px;color:var(--admin-text)}
.source-status{padding:2px 8px;border-radius:6px;font-size:12px;font-weight:700}.source-status.ok{background:var(--admin-success-bg);color:var(--admin-success-text)}.source-status.bad{background:var(--admin-danger-bg);color:var(--admin-danger-text)}
.closed-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;color:var(--admin-success-text);font-size:13px}
/* Kullanıcı ekle penceresi */
.close-button{flex:none;width:34px;height:34px;display:grid;place-items:center;border:0;border-radius:7px;background:transparent;color:var(--admin-muted);cursor:pointer}.close-button:hover{background:var(--admin-hover);color:var(--admin-heading)}
.modal-backdrop{position:fixed;inset:0;z-index:110;background:var(--admin-overlay);display:grid;place-items:center;padding:20px}
.modal-card{width:min(460px,100%);display:grid;gap:14px;padding:24px;background:var(--admin-input);border-radius:var(--pk-radius);box-shadow:0 20px 60px var(--admin-shadow)}
.modal-card label{display:grid;gap:6px;color:var(--admin-heading);font-size:12px;font-weight:700}
.modal-head{display:flex;justify-content:space-between;gap:15px}.modal-head h2{margin:0;color:var(--admin-heading);font-size:18px}.modal-head p{margin:5px 0 0;color:var(--admin-muted);font-size:12px}
.modal-card label span{color:var(--admin-danger-text)}
.modal-actions{display:flex;justify-content:flex-end;gap:10px}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
@media (max-width:1100px){
  .finding-panel{width:min(600px,100vw)}
}
@media (max-width:560px){
  .panel-head,.panel-foot{padding-left:16px;padding-right:16px}
  .panel-body{padding:4px 16px 16px}
  .fields,.note-input{grid-template-columns:minmax(0,1fr)}
  .related-row{grid-template-columns:44px minmax(0,1fr)}
  .related-row .soft-button{grid-column:1 / -1;justify-content:center}
}
</style>
