<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import { useUiStore } from '@/stores/ui'
import LanguageThemeControls from '@/components/ui/LanguageThemeControls.vue'

const auth = useAuthStore()
const toast = useToastStore()
const router = useRouter()
const route = useRoute()
const ui = useUiStore()
const sidebarOpen = ref(false)

const nav = computed(() => {
  const items = [
    { name: 'admin-dashboard', label: ui.t('nav.dashboard'), icon: '◆', perm: null },
    { name: 'admin-properties', label: ui.t('nav.properties'), icon: '⌂', perm: 'properties.view' },
    { name: 'admin-reservations', label: ui.t('nav.reservations'), icon: '▣', perm: 'reservations.view' },
    { name: 'admin-payments', label: ui.t('nav.payments'), icon: '◌', perm: 'payments.view' },
    { name: 'admin-housekeeping', label: ui.t('nav.housekeeping'), icon: '✦', perm: null },
    { name: 'admin-users', label: ui.t('nav.users'), icon: '◍', perm: 'users.view' },
    { name: 'admin-roles', label: ui.t('nav.roles'), icon: '◈', perm: 'roles.view' },
    { name: 'admin-tenants', label: ui.t('nav.tenants'), icon: '▤', perm: 'tenants.view' },
  ]
  return items.filter((i) => !i.perm || auth.hasPermission(i.perm) || auth.isAdmin)
})

const pageTitle = computed(() => {
  const current = nav.value.find((item) => route.name === item.name)
  return current?.label || ui.t('nav.dashboard')
})

async function logout() {
  await auth.logout()
  toast.success(ui.t('nav.logout'))
  router.push({ name: 'login' })
}

onMounted(async () => {
  if (auth.isAuthenticated) {
    try {
      await auth.fetchMe()
    } catch {
      // ignored
    }
  }
})
</script>

<template>
  <div class="min-h-screen bg-transparent">
    <div v-if="sidebarOpen" class="fixed inset-0 z-30 bg-slate-950/70 lg:hidden" @click="sidebarOpen = false" />

    <aside class="fixed inset-y-0 left-0 z-40 w-72 transform border-r border-brand-200/65 bg-[#fbf7ee]/96 shadow-[12px_0_40px_-30px_rgba(15,23,42,0.22)] backdrop-blur-xl transition-transform dark:border-brand-300/12 dark:bg-night-950/92 lg:translate-x-0" :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full'">
      <div class="flex h-20 items-center gap-3 border-b border-brand-200/60 px-6 dark:border-brand-300/10">
        <div class="flex h-12 w-12 items-center justify-center rounded-full border border-brand-300/25 bg-gradient-to-br from-brand-300/15 to-brand-500/25 text-sm font-bold text-brand-200">HB</div>
        <div>
          <div class="font-display text-2xl leading-none text-slate-950 dark:text-white">{{ ui.t('brand.shortName') }}</div>
          <div class="text-[11px] uppercase tracking-[0.3em] text-brand-700 dark:text-brand-300">Admin suite</div>
        </div>
      </div>

      <div class="p-4">
        <div class="rounded-[28px] border border-brand-200/70 bg-white/80 p-4 text-sm text-slate-700 dark:border-brand-300/10 dark:bg-white/5 dark:text-slate-300">
          <div class="text-[11px] uppercase tracking-[0.28em] text-brand-700 dark:text-brand-300">Operations</div>
          <div class="mt-2 leading-7">Luxury dashboard shell for properties, reservations, payments, and system controls.</div>
        </div>
      </div>

      <nav class="flex flex-col gap-1 px-3 pb-4">
        <RouterLink
          v-for="item in nav"
          :key="item.name"
          :to="{ name: item.name }"
          class="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-white/85 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
          active-class="!bg-gradient-to-r !from-brand-100 !to-brand-200/80 !text-brand-800 dark:!from-brand-300/15 dark:!to-brand-500/18 dark:!text-brand-200"
          @click="sidebarOpen = false"
        >
          <span class="flex h-8 w-8 items-center justify-center rounded-full border border-brand-200/70 bg-white/85 text-xs text-brand-700 dark:border-brand-300/12 dark:bg-white/5 dark:text-slate-200">{{ item.icon }}</span>
          {{ item.label }}
        </RouterLink>
      </nav>
    </aside>

    <div class="lg:ml-72">
      <header class="sticky top-0 z-20 border-b border-brand-200/70 bg-white/92 px-4 py-4 shadow-[0_12px_40px_-30px_rgba(15,23,42,0.28)] backdrop-blur-xl dark:border-brand-300/10 dark:bg-night-950/82 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <button class="btn-secondary !px-3 lg:hidden" @click="sidebarOpen = true">☰</button>
            <div>
              <div class="text-[11px] uppercase tracking-[0.28em] text-brand-600 dark:text-brand-300">Control center</div>
              <div class="font-display text-3xl text-slate-900 dark:text-slate-50">{{ pageTitle }}</div>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <LanguageThemeControls />
            <div class="hidden text-right sm:block">
              <div class="text-sm font-semibold text-slate-800 dark:text-slate-100">{{ auth.fullName || auth.email }}</div>
              <div class="text-xs text-slate-500 dark:text-slate-400">{{ auth.roles.join(', ') || '—' }}</div>
            </div>
            <div class="flex h-11 w-11 items-center justify-center rounded-full border border-brand-200/70 bg-white/80 font-semibold text-brand-700 shadow-soft dark:border-brand-300/15 dark:bg-white/5 dark:text-brand-200">
              {{ (auth.fullName || auth.email || '?').charAt(0).toUpperCase() }}
            </div>
            <button class="btn-ghost text-sm" @click="logout">{{ ui.t('nav.logout') }}</button>
          </div>
        </div>
      </header>

      <main class="p-4 sm:p-6 lg:p-8">
        <RouterView />
      </main>
    </div>
  </div>
</template>
