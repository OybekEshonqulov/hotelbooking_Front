<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import LanguageThemeControls from '@/components/ui/LanguageThemeControls.vue'

const auth = useAuthStore()
const ui = useUiStore()
const mobileOpen = ref(false)
</script>

<template>
  <div class="min-h-screen">
    <header class="sticky top-0 z-50 border-b border-brand-200/70 bg-white/92 shadow-[0_12px_40px_-28px_rgba(15,23,42,0.28)] backdrop-blur-xl dark:border-brand-300/10 dark:bg-night-950/82">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between gap-4 py-4">
          <RouterLink :to="{ name: 'home' }" class="flex items-center gap-3">
            <div class="flex h-12 w-12 items-center justify-center rounded-full border border-brand-300/60 bg-gradient-to-br from-brand-100 to-brand-300 text-sm font-bold text-brand-800 shadow-soft dark:border-brand-300/25 dark:from-brand-400/15 dark:to-brand-500/20 dark:text-brand-200">
              HB
            </div>
            <div>
              <div class="font-display text-2xl leading-none text-slate-950 dark:text-slate-50">{{ ui.t('brand.shortName') }}</div>
              <div class="text-[11px] uppercase tracking-[0.34em] text-brand-700 dark:text-brand-300">{{ ui.t('brand.slogan') }}</div>
            </div>
          </RouterLink>

          <nav class="hidden items-center gap-2 md:flex">
            <RouterLink
              :to="{ name: 'home' }"
              class="rounded-full px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-brand-50 hover:text-brand-800 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
              active-class="bg-brand-100/90 text-brand-800 shadow-sm dark:bg-brand-500/15 dark:text-brand-200"
            >
              {{ ui.t('nav.home') }}
            </RouterLink>
            <RouterLink
              :to="{ name: 'public-properties' }"
              class="rounded-full px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-brand-50 hover:text-brand-800 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
              active-class="bg-brand-100/90 text-brand-800 shadow-sm dark:bg-brand-500/15 dark:text-brand-200"
            >
              {{ ui.t('nav.properties') }}
            </RouterLink>
          </nav>

          <div class="hidden items-center gap-2 md:flex">
            <LanguageThemeControls />
            <RouterLink v-if="auth.isAuthenticated" :to="{ name: 'admin-dashboard' }" class="btn-secondary">
              {{ ui.t('nav.admin') }}
            </RouterLink>
            <RouterLink v-else :to="{ name: 'login' }" class="btn-primary">
              {{ ui.t('nav.login') }}
            </RouterLink>
          </div>

          <button class="btn-secondary !px-3 md:hidden" @click="mobileOpen = !mobileOpen">☰</button>
        </div>

        <div v-if="mobileOpen" class="border-t border-brand-100/70 py-4 dark:border-brand-300/10 md:hidden">
          <div class="flex flex-col gap-2">
            <RouterLink :to="{ name: 'home' }" class="btn-secondary !justify-start" @click="mobileOpen = false">{{ ui.t('nav.home') }}</RouterLink>
            <RouterLink :to="{ name: 'public-properties' }" class="btn-secondary !justify-start" @click="mobileOpen = false">{{ ui.t('nav.properties') }}</RouterLink>
            <div class="pt-2"><LanguageThemeControls /></div>
            <RouterLink v-if="auth.isAuthenticated" :to="{ name: 'admin-dashboard' }" class="btn-secondary !justify-start" @click="mobileOpen = false">{{ ui.t('nav.admin') }}</RouterLink>
            <RouterLink v-else :to="{ name: 'login' }" class="btn-primary !justify-start" @click="mobileOpen = false">{{ ui.t('nav.login') }}</RouterLink>
          </div>
        </div>
      </div>
    </header>

    <main><RouterView /></main>

    <footer class="mt-20 border-t border-brand-200/70 bg-white/88 py-10 backdrop-blur-xl dark:border-brand-300/10 dark:bg-night-950/76">
      <div class="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1.2fr_0.8fr] lg:px-8">
        <div class="card p-6 sm:p-8">
          <div class="section-kicker">Premium booking experience</div>
          <h2 class="font-display mt-3 text-3xl text-slate-900 dark:text-slate-50">Hotels, hostels, and a cleaner booking journey.</h2>
          <p class="mt-3 max-w-2xl text-sm leading-7 text-slate-500 dark:text-slate-400">
            A refreshed interface for guests and admins, tuned for desktop and mobile, with elegant navigation and faster booking decisions.
          </p>
        </div>

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <div class="card p-6">
            <div class="text-[11px] uppercase tracking-[0.3em] text-brand-600 dark:text-brand-300">Categories</div>
            <div class="mt-4 flex flex-wrap gap-2 text-sm text-slate-600 dark:text-slate-300">
              <span class="badge">{{ ui.t('public.hotel') }}</span>
              <span class="badge">{{ ui.t('public.hostel') }}</span>
              <span class="badge">Admin</span>
              <span class="badge">Responsive</span>
            </div>
          </div>
          <div class="text-sm text-slate-500 dark:text-slate-400 lg:text-right">
            © {{ new Date().getFullYear() }} {{ ui.t('brand.shortName') }}. {{ ui.t('public.footerRights') }}
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>
