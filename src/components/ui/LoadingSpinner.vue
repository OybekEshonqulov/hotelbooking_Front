<script setup lang="ts">
defineProps<{ size?: 'sm' | 'md' | 'lg'; label?: string }>()
</script>

<template>
  <div class="flex items-center justify-center gap-3 py-6 text-slate-500 dark:text-slate-400">
    <svg
      class="animate-spin text-brand-600 dark:text-brand-300"
      :class="{
        'h-4 w-4': size === 'sm',
        'h-6 w-6': !size || size === 'md',
        'h-10 w-10': size === 'lg',
      }"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle class="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
      <path class="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
    <span v-if="label" class="text-sm">{{ label }}</span>
  </div>
</template>
