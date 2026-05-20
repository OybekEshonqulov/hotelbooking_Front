<script setup lang="ts">
import { useUiStore, type UiLanguage } from '@/stores/ui'

const ui = useUiStore()

const languages: Array<{ value: UiLanguage; label: string }> = [
  { value: 'uz', label: 'UZ' },
  { value: 'en', label: 'EN' },
  { value: 'ru', label: 'RU' },
]
</script>

<template>
  <div class="flex items-center gap-2">
    <label class="sr-only">{{ ui.t('common.language') }}</label>
    <div class="relative">
      <select
        :value="ui.language"
        class="input !w-[78px] !rounded-full !py-2 !pl-3 !pr-8 text-xs font-semibold !text-slate-800 dark:!text-slate-100"
        @change="ui.setLanguage(($event.target as HTMLSelectElement).value as UiLanguage)"
      >
        <option v-for="item in languages" :key="item.value" :value="item.value">{{ item.label }}</option>
      </select>
    </div>

    <button type="button" class="btn-secondary !px-3 !py-2 text-xs" @click="ui.toggleTheme()">
      <span>{{ ui.theme === 'dark' ? '☀' : '☾' }}</span>
      <span>{{ ui.theme === 'dark' ? ui.t('common.light') : ui.t('common.dark') }}</span>
    </button>
  </div>
</template>
