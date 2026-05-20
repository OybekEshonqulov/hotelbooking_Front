<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useUiStore } from '@/stores/ui'

const route = useRoute()
const ui = useUiStore()
</script>

<template>
  <div class="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="hero-surface p-6 sm:p-10">
      <div class="mx-auto max-w-2xl text-center">
        <div class="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-brand-300/60 bg-gradient-to-br from-brand-100 to-brand-300 text-4xl text-brand-800 dark:border-brand-300/20 dark:from-brand-400/15 dark:to-brand-500/20 dark:text-brand-200">✓</div>
        <div class="section-kicker mt-6">Reservation complete</div>
        <h1 class="font-display mt-3 text-4xl text-slate-900 dark:text-slate-50">{{ ui.t('public.successTitle') }}</h1>
        <p class="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-600 dark:text-slate-300">{{ ui.t('public.successSubtitle') }}</p>
      </div>

      <div class="mx-auto mt-8 grid max-w-2xl gap-4 rounded-[28px] border border-brand-100/70 bg-white/65 p-5 text-left dark:border-brand-300/10 dark:bg-white/5 sm:grid-cols-2">
        <div>
          <div class="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Reservation</div>
          <div class="mt-1 font-mono text-lg font-semibold text-slate-900 dark:text-slate-50">{{ route.query.number || '—' }}</div>
        </div>
        <div>
          <div class="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">ID</div>
          <div class="mt-1 break-all text-sm font-medium text-slate-700 dark:text-slate-200">{{ route.query.id || '—' }}</div>
        </div>
      </div>

      <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <router-link :to="{ name: 'home' }" class="btn-primary">{{ ui.t('public.returnHome') }}</router-link>
        <router-link :to="{ name: 'public-properties' }" class="btn-secondary">{{ ui.t('public.browseMore') }}</router-link>
      </div>
    </div>
  </div>
</template>
