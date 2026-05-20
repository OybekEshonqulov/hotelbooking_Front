<script setup lang="ts">
defineProps<{ title?: string; description?: string; icon?: string }>()
</script>

<template>
  <div class="card flex flex-col items-center justify-center px-6 py-16 text-center">
    <div class="mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-brand-200/70 bg-brand-50 text-4xl dark:border-brand-300/15 dark:bg-brand-500/10">
      {{ icon || '📭' }}
    </div>
    <div class="section-kicker">Curated experience</div>
    <h3 class="font-display mt-3 text-2xl text-slate-900 dark:text-slate-50">{{ title || "Ma'lumot topilmadi" }}</h3>
    <p v-if="description" class="mt-2 max-w-md text-sm leading-7 text-slate-500 dark:text-slate-400">{{ description }}</p>
    <div class="mt-5"><slot /></div>
  </div>
</template>
