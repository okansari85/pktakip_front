<template>
  <aside class="admin-sidebar" :class="{ collapsed }">
    <div class="sidebar-brand">
      <span class="brand-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7" /></svg></span>
      <div v-if="!collapsed">
        <strong><span>PK</span>Takip</strong>
        <small>Periyodik Kontrol Takip</small>
      </div>
    </div>

    <button class="collapse-button" type="button" :aria-label="collapsed ? 'Menüyü aç' : 'Menüyü daralt'" @click="emit('toggle')">
      <PkIcon :class="collapsed ? 'pi pi-angle-right' : 'pi pi-angle-left'" />
      <span v-if="!collapsed">Menüyü daralt</span>
    </button>

    <div v-if="!collapsed" class="sidebar-label">YÖNETİM</div>
    <nav class="sidebar-nav">
      <NuxtLink to="/customers" class="sidebar-link" :title="collapsed ? 'Müşteriler' : undefined">
        <PkIcon class="pi pi-users" />
        <span v-if="!collapsed">Müşteriler</span>
      </NuxtLink>
      <NuxtLink to="/packages" class="sidebar-link" :title="collapsed ? 'Paketler' : undefined">
        <PkIcon class="pi pi-box" />
        <span v-if="!collapsed">Paketler</span>
      </NuxtLink>
      <!-- Yapay zeka ayarı bütün uygulama için tek; yalnız süper admin -->
      <NuxtLink to="/ai-settings" class="sidebar-link" :title="collapsed ? 'Yapay zeka' : undefined">
        <PkIcon class="pi pi-sparkles" />
        <span v-if="!collapsed">Yapay zeka</span>
      </NuxtLink>
    </nav>

    <div class="sidebar-bottom">
      <div v-if="!collapsed" class="admin-badge"><PkIcon class="pi pi-shield" /><span>Süper Admin</span></div>
      <button class="logout-link" type="button" :title="collapsed ? 'Çıkış Yap' : undefined" @click="logout">
        <PkIcon class="pi pi-sign-out" />
        <span v-if="!collapsed">Çıkış Yap</span>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ collapsed?: boolean }>(), { collapsed: false })
const emit = defineEmits<{ toggle: [] }>()
const { logout } = useAuth()
</script>

<style scoped>
.admin-sidebar { width: 250px; min-height: 100vh; padding: 22px 14px; display: flex; flex-direction: column; flex-shrink: 0; background: var(--admin-sidebar); color: var(--admin-sidebar-text); border-right: 1px solid var(--admin-sidebar-border); transition: width .2s ease, padding .2s ease; }
.admin-sidebar.collapsed { width: 76px; padding-left: 10px; padding-right: 10px; }
.sidebar-brand { display: flex; align-items: center; justify-content: flex-start; gap: 11px; padding: 4px 10px 20px; }
.brand-icon { width: 42px; height: 42px; flex: 0 0 42px; display: grid; place-items: center; background: var(--pk-logo); mask: var(--pk-logo-shape) center / contain no-repeat; color: var(--pk-on-accent); font-size: 22px; font-weight: 800; }
.brand-icon svg { width: 50%; height: 50%; fill: none; stroke: currentColor; stroke-width: 3.2; stroke-linecap: round; stroke-linejoin: round; }
.sidebar-brand strong { display: block; font-size: 20px; letter-spacing: -.5px; color: var(--admin-sidebar-strong); }
.sidebar-brand strong span { color: inherit; }
.sidebar-brand small { display: block; margin-top: 2px; color: var(--admin-sidebar-muted); font-size: 10px; }
.collapse-button { width: 100%; min-height: 38px; display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 16px; border: 1px solid var(--admin-sidebar-border); border-radius: 8px; background: transparent; color: var(--admin-sidebar-muted); cursor: pointer; font-size: 11px; }
.collapse-button:hover { color: var(--admin-sidebar-strong); background: var(--admin-sidebar-hover); }
.sidebar-label { padding: 0 12px 8px; color: var(--admin-sidebar-muted); font-size: 10px; font-weight: 700; letter-spacing: .12em; }
.sidebar-nav { display: grid; gap: 5px; }
.sidebar-link { display: flex; align-items: center; justify-content: flex-start; gap: 11px; min-height: 44px; padding: 0 13px; border-radius: 9px; color: var(--admin-sidebar-text); transition: .15s ease; }
.collapsed .sidebar-link { justify-content: center; padding: 0; }
.sidebar-link:hover { background: var(--admin-sidebar-hover); color: var(--admin-sidebar-strong); }
.sidebar-link.router-link-active { background: var(--pk-yellow); color: var(--pk-on-accent); font-weight: 700; }
.sidebar-bottom { margin-top: auto; display: grid; gap: 8px; padding: 14px 8px 4px; border-top: 1px solid var(--admin-sidebar-border); }
.admin-badge, .logout-link { display: flex; align-items: center; gap: 10px; min-height: 40px; padding: 0 10px; color: var(--admin-sidebar-muted); font-size: 12px; }
.logout-link { width: 100%; border: 0; background: transparent; cursor: pointer; text-align: left; border-radius: 8px; }
.collapsed .logout-link { justify-content: center; padding: 0; }
.logout-link:hover { background: var(--admin-sidebar-hover); color: var(--admin-sidebar-strong); }
@media (max-width: 800px) { .admin-sidebar { width: 100%; min-height: auto; } .admin-sidebar.collapsed { width: 100%; } }
</style>
