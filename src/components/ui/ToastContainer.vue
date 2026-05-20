<script setup lang="ts">
import { useToastStore } from '@/stores/toast'

const toasts = useToastStore()

const icons: Record<string, string> = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
  warning: '⚠',
}

const colors: Record<string, string> = {
  success: 'border-emerald-200/70 bg-white/95 text-emerald-900 dark:border-emerald-400/15 dark:bg-night-900/92 dark:text-emerald-200',
  error: 'border-rose-200/70 bg-white/95 text-rose-900 dark:border-rose-400/15 dark:bg-night-900/92 dark:text-rose-200',
  info: 'border-brand-200/70 bg-white/95 text-slate-900 dark:border-brand-300/15 dark:bg-night-900/92 dark:text-slate-100',
  warning: 'border-amber-200/70 bg-white/95 text-amber-900 dark:border-amber-400/15 dark:bg-night-900/92 dark:text-amber-200',
}
</script>

<template>
  <div class="pointer-events-none fixed right-4 top-4 z-[9999] flex w-full max-w-sm flex-col gap-2">
    <transition-group name="toast" tag="div" class="flex flex-col gap-2">
      <div
        v-for="t in toasts.toasts"
        :key="t.id"
        class="pointer-events-auto flex items-start gap-3 rounded-[22px] border px-4 py-3 text-sm shadow-luxury backdrop-blur"
        :class="colors[t.type]"
      >
        <span class="mt-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">{{ icons[t.type] }}</span>
        <span class="flex-1">{{ t.message }}</span>
        <button class="text-xs opacity-60 transition hover:opacity-100" @click="toasts.dismiss(t.id)">✕</button>
      </div>
    </transition-group>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.25s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(30px);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
