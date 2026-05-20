<script setup lang="ts">
defineProps<{
  modelValue: boolean
  title?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}>()
defineEmits<{
  (e: 'update:modelValue', v: boolean): void
}>()
</script>

<template>
  <teleport to="body">
    <transition name="modal">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
        @click.self="$emit('update:modelValue', false)"
      >
        <div
          class="w-full overflow-hidden rounded-[30px] border border-brand-200/60 bg-white/96 shadow-luxury dark:border-brand-300/12 dark:bg-night-900/94"
          :class="{
            'max-w-sm': size === 'sm',
            'max-w-md': !size || size === 'md',
            'max-w-2xl': size === 'lg',
            'max-w-4xl': size === 'xl',
          }"
        >
          <div v-if="title" class="flex items-center justify-between border-b border-brand-100/70 px-6 py-4 dark:border-brand-300/12">
            <div>
              <div class="section-kicker">Booking details</div>
              <h3 class="font-display mt-1 text-2xl text-slate-900 dark:text-slate-50">{{ title }}</h3>
            </div>
            <button
              class="rounded-full border border-brand-100/70 p-2 text-slate-400 transition hover:bg-brand-50 hover:text-slate-800 dark:border-brand-300/15 dark:hover:bg-white/5 dark:hover:text-slate-100"
              @click="$emit('update:modelValue', false)"
            >
              ✕
            </button>
          </div>
          <div class="p-6"><slot /></div>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
