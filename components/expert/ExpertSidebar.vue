<template>
  <aside class="expert-sidebar" :class="{ collapsed }">
    <div class="sidebar-brand">
      <!-- Logo: sarı altıgen, içinde koyu ✓ (taslaktaki SVG) -->
      <span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg></span>
      <div v-if="!collapsed">
        <strong><span>PK</span>Takip</strong>
        <small>{{ edition || 'Periyodik Kontrol Takip' }}</small>
      </div>
    </div>

    <!-- Bireysel uzmanda ve OSGB / kurumsal / kamu hesabında ayrı Ayarlar menüsü yok: Ayarlar sayfalarında da aynı tek menü görünür
         (OSGB / kurumsal / kamuda Kullanıcılar ve Analiz geçmişi ana menüde; süper admin hesaba girdiğinde de müşterinin gördüğü menü). -->
    <template v-if="mode === 'settings' && !individual && !multiUser">
      <NuxtLink to="/expert/workplaces" class="back-link" :title="collapsed ? 'Panele dön' : undefined">
        <PkIcon class="pi pi-arrow-left" />
        <span v-if="!collapsed">Panele dön</span>
      </NuxtLink>
      <div v-if="!collapsed" class="sidebar-label">AYARLAR · TANIMLAR</div>
      <nav class="sidebar-nav">
        <!-- Müşteriler / Organizasyon / Lokasyonlar / Firmalar menüde yok: yapı Firmalarım'daki ağaçtan yönetilir (sayfalar silinmedi, adresleri çalışır). -->
        <NuxtLink v-if="isManager" to="/expert/settings/users" class="sidebar-link" :title="collapsed ? 'Kullanıcılar' : undefined">
          <PkIcon class="pi pi-id-card" />
          <span v-if="!collapsed">Kullanıcılar</span>
        </NuxtLink>
        <NuxtLink to="/expert/settings/catalog-requests" class="sidebar-link" :title="collapsed ? 'Katalog talepleri' : undefined">
          <PkIcon class="pi pi-inbox" />
          <span v-if="!collapsed">Katalog talepleri</span>
        </NuxtLink>
        <NuxtLink to="/expert/settings/analyses" class="sidebar-link" :title="collapsed ? 'Analiz geçmişi' : undefined">
          <PkIcon class="pi pi-history" />
          <span v-if="!collapsed">Analiz geçmişi</span>
        </NuxtLink>
        <!-- Yalnızca süper admin: test sayfası (test verisi üretme). Yapay zeka ayarı sistem admini menüsünde (AdminSidebar). -->
        <NuxtLink v-if="superAdmin" to="/expert/test" class="sidebar-link" :title="collapsed ? 'Test' : undefined">
          <PkIcon class="pi pi-code" />
          <span v-if="!collapsed">Test</span>
        </NuxtLink>
      </nav>
      <div class="sidebar-spacer" />
    </template>

    <template v-else>
      <!-- Akışa göre ana menü (sarı-beyaz tasarım): Genel Bakış · Rapor yükle · Bulgu Takip · Kontrol Takvimi · Ekipmanlar · Tesisatlar -->
      <nav class="sidebar-nav">
        <NuxtLink to="/expert" class="sidebar-link" active-class="" exact-active-class="router-link-active" :title="collapsed ? 'Genel Bakış' : undefined">
          <PkIcon class="pi pi-th-large" />
          <span v-if="!collapsed">Genel Bakış</span>
        </NuxtLink>
        <NuxtLink to="/expert/rapor-yukle" class="sidebar-link" :title="collapsed ? 'Rapor yükle' : undefined">
          <PkIcon class="pi pi-file-arrow-up" />
          <span v-if="!collapsed">Rapor yükle</span>
        </NuxtLink>
        <NuxtLink to="/expert/bulgu-takip" class="sidebar-link" :title="collapsed ? 'Bulgu Takip' : undefined">
          <PkIcon class="pi pi-list-check" />
          <span v-if="!collapsed">Bulgu Takip</span>
          <b v-if="findingCount" class="count-badge" :class="{ dot: collapsed }">{{ collapsed ? '' : findingCount }}</b>
        </NuxtLink>
        <NuxtLink to="/expert/calendar" class="sidebar-link" :title="collapsed ? 'Kontrol Takvimi' : undefined">
          <PkIcon class="pi pi-calendar" />
          <span v-if="!collapsed">Kontrol Takvimi</span>
        </NuxtLink>
        <NuxtLink to="/expert/equipment" class="sidebar-link" :title="collapsed ? 'Ekipmanlar' : undefined">
          <PkIcon class="pi pi-wrench" />
          <span v-if="!collapsed">Ekipmanlar</span>
        </NuxtLink>
        <NuxtLink to="/expert/installations" class="sidebar-link" :title="collapsed ? 'Tesisatlar' : undefined">
          <PkIcon class="pi pi-sitemap" />
          <span v-if="!collapsed">Tesisatlar</span>
        </NuxtLink>
      </nav>

      <div class="sidebar-divider" />
      <nav class="sidebar-nav">
        <NuxtLink to="/expert/workplaces" class="sidebar-link" :title="collapsed ? (kamu ? 'İşyerlerim' : 'Firmalarım') : undefined">
          <PkIcon class="pi pi-briefcase" />
          <span v-if="!collapsed">{{ kamu ? 'İşyerlerim' : 'Firmalarım' }}</span>
        </NuxtLink>
        <!-- OSGB / kurumsal / kamu: Ayarlar yerine Kullanıcılar (yönetici) ve Analiz geçmişi; Katalog talepleri gösterilmez -->
        <template v-if="multiUser">
          <NuxtLink v-if="isManager" to="/expert/settings/users" class="sidebar-link" :title="collapsed ? 'Kullanıcılar' : undefined">
            <PkIcon class="pi pi-users" />
            <span v-if="!collapsed">Kullanıcılar</span>
          </NuxtLink>
          <NuxtLink to="/expert/settings/analyses" class="sidebar-link" :title="collapsed ? 'Analiz geçmişi' : undefined">
            <PkIcon class="pi pi-history" />
            <span v-if="!collapsed">Analiz geçmişi</span>
          </NuxtLink>
        </template>
        <template v-if="individual">
          <template v-if="collapsed">
            <NuxtLink v-for="item in individualSettings" :key="item.to" :to="item.to" class="sidebar-link" :title="item.label"><PkIcon :class="item.icon" /></NuxtLink>
          </template>
          <div v-else class="sidebar-group" :class="{ open: settingsOpen, active: settingsActive }">
            <button class="sidebar-link group-toggle" type="button" :aria-expanded="settingsOpen" @click="settingsOpen = !settingsOpen">
              <PkIcon class="pi pi-cog" />
              <span>Ayarlar</span>
              <PkIcon class="pi pi-chevron-down chevron" />
            </button>
            <div v-show="settingsOpen" class="sidebar-children">
              <NuxtLink v-for="item in individualSettings" :key="item.to" :to="item.to" class="sidebar-link child">
                <PkIcon :class="item.icon" />
                <span>{{ item.label }}</span>
              </NuxtLink>
            </div>
          </div>
        </template>
        <NuxtLink v-else-if="!multiUser" :to="settingsHome" class="sidebar-link" :title="collapsed ? 'Ayarlar' : undefined">
          <PkIcon class="pi pi-cog" />
          <span v-if="!collapsed">Ayarlar</span>
        </NuxtLink>
        <!-- Tüm hesap türlerinde: Hesabım (profil, fatura, Paketim, ödemeler; satın alma yalnız ödeme yapabilende) -->
        <NuxtLink to="/expert/hesabim" class="sidebar-link" :title="collapsed ? 'Hesabım' : undefined">
          <PkIcon class="pi pi-user" />
          <span v-if="!collapsed">Hesabım</span>
        </NuxtLink>
        <!-- Yeni ana menüde yeri olmayan sayfalar (Durum Raporu; bireysel uzmanda Ana Sayfa): silinmedi, "Diğer" grubunda -->
        <template v-if="collapsed">
          <NuxtLink v-for="item in OTHER" :key="item.to" :to="item.to" class="sidebar-link" :title="item.label"><PkIcon :class="item.icon" /></NuxtLink>
        </template>
        <div v-else class="sidebar-group" :class="{ open: otherOpen, active: otherActive }">
          <button class="sidebar-link group-toggle" type="button" :aria-expanded="otherOpen" @click="otherOpen = !otherOpen">
            <PkIcon class="pi pi-ellipsis-h" />
            <span>Diğer</span>
            <PkIcon class="pi pi-chevron-down chevron" />
          </button>
          <div v-show="otherOpen" class="sidebar-children">
            <NuxtLink v-for="item in OTHER" :key="item.to" :to="item.to" class="sidebar-link child">
              <PkIcon :class="item.icon" />
              <span>{{ item.label }}</span>
            </NuxtLink>
          </div>
        </div>
      </nav>
      <div class="sidebar-spacer" />
    </template>

    <div class="sidebar-bottom">
      <!-- Kalan kredi ve işyeri doluluğu; tıklayınca Hesabım → Paketim (kredi hareketleri oradan) -->
      <NuxtLink v-if="!collapsed" to="/expert/hesabim?tab=package" class="credit-link" title="Paketim"><ExpertCreditSummary compact /></NuxtLink>
      <button class="logout-link" type="button" :title="collapsed ? 'Çıkış Yap' : undefined" @click="logout">
        <PkIcon class="pi pi-sign-out" />
        <span v-if="!collapsed">Çıkış Yap</span>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
// collapsed: dar menü (yalnız simge); geniş / dar / kapalı düğmesi üst çubukta (useSidebarMode).
withDefaults(defineProps<{ collapsed?: boolean; mode?: 'panel' | 'settings' }>(), { collapsed: false, mode: 'panel' })
const { logout, superAdmin } = useAuth()
// Hesap türü (OSGB / kurumsal): logonun altı ve rol; bireysel uzmanda bugünkü yazılar.
// Ayarlar menüsü role göre (OSGB / kurumsal): uzman yapı sayfalarını (Lokasyonlar, Firmalar…) görmez; ilk sayfa settingsHome.
const { account, multiUser, kamu, isManager, edition, settingsHome, load: loadAccount } = useAccount()
onMounted(loadAccount)
// Bulgu Takip rozeti: kullanıcının lokasyonlarındaki kapanmamış bulgular.
const { open: findingCount, refresh: refreshFindingCount } = useFindingCount()
onMounted(refreshFindingCount)

const route = useRoute()
// Bireysel uzman: tek katlı menü. Hesap bilgisi gelmeden false kalır; OSGB / kurumsal / kamu bugünkü iki menüyü görür.
const individual = computed(() => !!account.value && !multiUser.value)
// Diğer: yeni ana menüde yeri olmayan sayfalar (Ana Sayfa yalnız bireysel uzmanda). Grup açık gelir; kapatılabilir.
const OTHER = computed(() => [
  ...(individual.value ? [{ to: '/expert/anasayfa', label: 'Ana Sayfa', icon: 'pi pi-home' }] : []),
  { to: '/expert/reports', label: 'Durum Raporu', icon: 'pi pi-chart-bar' }
])
const otherActive = computed(() => OTHER.value.some(item => route.path.startsWith(item.to)))
const otherOpen = ref(true)
watch(otherActive, active => { if (active) otherOpen.value = true })

// Organizasyon Yönetimi, Lokasyonlar ve Firmalar bireysel menüde yok (kullanıcı 1 Kasım 2026); firma işleri Firmalarım'da toplanır.
// Sayfalar silinmedi, adresleri çalışır. DİKKAT: yeni Firma Ekle akışı bitmeden bu dal canlıya çıkmaz.
const individualSettings = computed(() => [
  { to: '/expert/settings/catalog-requests', label: 'Katalog talepleri', icon: 'pi pi-inbox' },
  { to: '/expert/settings/analyses', label: 'Analiz geçmişi', icon: 'pi pi-history' },
  ...(superAdmin.value ? [
    { to: '/expert/test', label: 'Test', icon: 'pi pi-code' }
  ] : [])
])
const settingsActive = computed(() => individualSettings.value.some(item => route.path.startsWith(item.to)))
// Ayarlar kapalı gelir (menü kısa kalsın); içindeki bir sayfadayken açık olur.
const settingsOpen = ref(settingsActive.value)
watch(settingsActive, active => { if (active) settingsOpen.value = true })
</script>

<style scoped>
/* Sayfa uzasa da menü ekran boyunda sabit kalır (yapışık); menü ekrana sığmazsa kendi içinde kayar.
   Gece laciverti menü: koyu zemin, açık yazı, sağda çizgi yok; seçili satır yarı saydam sarı zemin + beyaz yazı, simgesi sarı.
   Menü koyu olduğundan ortak renkler (seçili satır, rozet, ayırıcı, soluk yazı) burada koyu zemine göre verilir; kredi kutusu da bunları kullanır.
   color-scheme: menü kendi içinde kayınca kaydırma çubuğu da koyu olsun. */
.expert-sidebar {
  --admin-sidebar: #0f172a; --admin-sidebar-text: #c3cad5; --admin-sidebar-muted: #7c8799;
  --admin-sidebar-hover: rgba(255, 255, 255, .06); --admin-sidebar-border: rgba(255, 255, 255, .1); --admin-sidebar-strong: #fff;
  --admin-accent-soft: rgba(255, 193, 7, .15); --admin-accent-text: var(--pk-accent); --admin-danger-bg: rgba(240, 68, 56, .18); --admin-danger-text: #ffb4ab;
  --admin-row-border: rgba(255, 255, 255, .08); --admin-muted: #94a3b8;
  color-scheme: dark;
  position: sticky; top: 0; align-self: flex-start; width: 256px; height: 100vh; margin: 0; overflow-y: auto; padding: 20px 14px 14px; display: flex; flex-direction: column; flex-shrink: 0;
  background: var(--admin-sidebar); color: var(--admin-sidebar-text); border-right: 1px solid transparent; transition: width .2s ease, padding .2s ease;
}
/* Koyu temada bugünkü koyu menü zemini (kartlarla aynı) ve sağdaki ince çizgi kalır. */
.dark-theme .expert-sidebar { --admin-sidebar: var(--admin-surface); border-right-color: var(--admin-border); }
.expert-sidebar.collapsed { width: 76px; padding-left: 12px; padding-right: 12px; }
.sidebar-brand { display: flex; align-items: center; gap: 11px; padding: 2px 8px 22px; }
.brand-icon { width: 38px; height: 38px; flex: 0 0 38px; display: grid; place-items: center; background: var(--pk-logo); mask: var(--pk-logo-shape) center / contain no-repeat; color: var(--pk-on-accent); }
.brand-icon svg { width: 50%; height: 50%; fill: none; stroke: currentColor; stroke-width: 3.2; stroke-linecap: round; stroke-linejoin: round; }
.sidebar-brand strong { display: block; font-size: 19px; font-weight: 800; letter-spacing: -.03em; color: var(--admin-sidebar-strong); }
.collapsed .sidebar-brand { justify-content: center; padding-left: 0; padding-right: 0; }
.sidebar-brand strong span { color: var(--pk-accent); }
.sidebar-brand small { display: block; margin-top: 1px; color: var(--admin-sidebar-muted); font-size: 11px; }
.sidebar-label { padding: 0 12px 6px; color: var(--admin-sidebar-muted); font-size: 11px; font-weight: 600; letter-spacing: .06em; }
.sidebar-nav { display: grid; gap: 2px; }
.sidebar-link { position: relative; display: flex; align-items: center; gap: 12px; min-height: 42px; padding: 0 12px; border-radius: 10px; color: var(--admin-sidebar-text); font-size: 14px; font-weight: 500; transition: background .15s ease, color .15s ease; }
.collapsed .sidebar-link { justify-content: center; padding: 0; }
.sidebar-link:hover { background: var(--admin-sidebar-hover); color: var(--admin-sidebar-strong); }
.sidebar-link.router-link-active { background: var(--admin-accent-soft); color: var(--admin-sidebar-strong); font-weight: 600; }
.sidebar-link.router-link-active > i { color: var(--admin-accent-text); }
.sidebar-link > i { font-size: 17px; }
/* Uzun adlar tek satır kalsın. */
.sidebar-link > span { white-space: nowrap; }
.count-badge { margin-left: auto; min-width: 22px; height: 20px; padding: 0 7px; display: grid; place-items: center; border-radius: 999px; background: var(--admin-danger-bg); color: var(--admin-danger-text); font-size: 11.5px; font-weight: 700; }
/* Dar menüde rozet kırmızı nokta */
.count-badge.dot { position: absolute; top: 7px; right: 10px; min-width: 8px; width: 8px; height: 8px; padding: 0; background: #dc2626; }
.sidebar-divider { height: 1px; margin: 14px 6px; background: var(--admin-row-border); }
.group-toggle { width: 100%; border: 0; background: transparent; font-family: inherit; text-align: left; cursor: pointer; }
.group-toggle .chevron { margin-left: auto; font-size: 11px; transition: transform .15s ease; }
.sidebar-group:not(.open) .chevron { transform: rotate(-90deg); }
.sidebar-group.active > .group-toggle { color: var(--admin-sidebar-strong); font-weight: 600; }
.sidebar-children { display: grid; gap: 2px; margin-top: 2px; padding-left: 14px; }
.sidebar-link.child { min-height: 36px; font-size: 13px; }
.back-link { display: flex; align-items: center; gap: 10px; min-height: 40px; margin-bottom: 14px; padding: 0 13px; border-radius: 9px; color: var(--admin-sidebar-muted); font-size: 12px; font-weight: 600; }
.collapsed .back-link { justify-content: center; padding: 0; }
.back-link:hover { background: var(--admin-sidebar-hover); color: var(--admin-sidebar-strong); }
.sidebar-spacer { flex: 1; }
.credit-link { display: block; text-decoration: none; }
.credit-link:hover :deep(.credit-summary) { border-color: var(--pk-yellow); }
.sidebar-bottom { margin-top: 12px; display: grid; gap: 8px; }
.logout-link { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 42px; padding: 0 12px; border: 0; border-radius: 10px; background: transparent; color: var(--admin-muted); font-family: inherit; font-size: 14px; font-weight: 500; cursor: pointer; text-align: left; }
.logout-link > i { font-size: 17px; }
.collapsed .logout-link { justify-content: center; padding: 0; }
.logout-link:hover { background: var(--admin-sidebar-hover); color: var(--admin-sidebar-strong); }
@media (max-width: 800px) { .expert-sidebar { position: static; width: auto; height: auto; overflow: visible; border-right: 0; border-bottom: 1px solid var(--admin-sidebar-border); } .expert-sidebar.collapsed { width: auto; } }
</style>
