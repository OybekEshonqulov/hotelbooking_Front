<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  page: number
  totalPages: number
}>()
const emit = defineEmits<{ (e: 'update:page', v: number): void }>()

const pages = computed(() => {
  const total = props.totalPages
  const current = props.page
  const result: (number | '...')[] = []
  if (total <= 7) {
    for (let i = 1; i <= total; i++) result.push(i)
    return result
  }
  result.push(1)
  if (current > 3) result.push('...')
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  for (let i = start; i <= end; i++) result.push(i)
  if (current < total - 2) result.push('...')
  result.push(total)
  return result
})

function go(p: number) {
  if (p < 1 || p > props.totalPages || p === props.page) return
  emit('update:page', p)
}
</script>

<template>
  <div v-if="totalPages > 1" class="flex items-center justify-center gap-2">
    <button class="btn-secondary !px-3 !py-2 text-sm" :disabled="page === 1" @click="go(page - 1)">‹</button>
    <template v-for="(p, i) in pages" :key="i">
      <span v-if="p === '...'" class="px-2 text-slate-400">…</span>
      <button
        v-else
        class="min-w-[42px] rounded-full border px-3 py-2 text-sm font-semibold transition"
        :class="
          p === page
            ? 'border-brand-500 bg-gradient-to-r from-brand-400 to-brand-600 text-slate-950 shadow-soft'
            : 'border-brand-100/80 bg-white/80 text-slate-700 hover:border-brand-300 hover:text-slate-900 dark:border-brand-300/15 dark:bg-night-900/75 dark:text-slate-300 dark:hover:bg-night-850 dark:hover:text-white'
        "
        @click="go(p)"
      >
        {{ p }}
      </button>
    </template>
    <button class="btn-secondary !px-3 !py-2 text-sm" :disabled="page === totalPages" @click="go(page + 1)">›</button>
  </div>
</template>
