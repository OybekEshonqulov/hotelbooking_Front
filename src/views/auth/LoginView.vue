<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import { useUiStore } from '@/stores/ui'
import { getErrorMessage } from '@/utils/format'
import LanguageThemeControls from '@/components/ui/LanguageThemeControls.vue'
import heroDark from '@/assets/redesign/hero-dark.jpg'
import heroLight from '@/assets/redesign/hero-light.jpg'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const toast = useToastStore()
const ui = useUiStore()

const email = ref('')
const password = ref('')
const loading = ref(false)
const showPassword = ref(false)
const sideImage = computed(() => (ui.theme === 'dark' ? heroDark : heroLight))

async function submit() {
  if (!email.value || !password.value) {
    toast.warning(ui.t('auth.fillCredentials'))
    return
  }
  loading.value = true
  try {
    await auth.login({ email: email.value, password: password.value })
    toast.success(ui.t('auth.welcome'))
    const redirect = (route.query.redirect as string) || '/admin/dashboard'
    router.push(redirect)
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8">
    <div class="absolute right-4 top-4 z-10"><LanguageThemeControls /></div>

    <div class="grid w-full max-w-6xl overflow-hidden rounded-[36px] border border-brand-100/70 bg-white/65 shadow-luxury backdrop-blur-xl dark:border-brand-300/12 dark:bg-night-950/72 lg:grid-cols-[1.05fr_0.95fr]">
      <div class="relative hidden min-h-[720px] overflow-hidden lg:block">
        <img :src="sideImage" alt="Hotel room" class="absolute inset-0 h-full w-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-r from-[#06101b]/88 via-[#0b1524]/70 to-[#0d1726]/28 dark:from-[#06101b]/90 dark:via-[#0d1726]/78 dark:to-[#07101b]/42" />
        <div class="relative flex h-full flex-col justify-between p-10 text-white">
          <div>
            <div class="inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-1 text-xs uppercase tracking-[0.34em] text-brand-100">Premium admin access</div>
            <h1 class="font-display mt-6 max-w-xl text-5xl leading-tight">A richer control room for your hotel and hostel platform.</h1>
            <p class="mt-5 max-w-xl text-sm leading-7 text-white/75">Public storefront, refined booking flow, tenant management, and a premium analytics dashboard in one visual system.</p>
          </div>

          <div class="space-y-4">
            <div class="rounded-[26px] border border-white/12 bg-white/8 p-5 backdrop-blur">
              <div class="text-xs uppercase tracking-[0.28em] text-brand-100">Experience highlights</div>
              <div class="mt-4 grid gap-3 text-sm text-white/80">
                <div>• Premium booking storefront</div>
                <div>• Responsive admin panels</div>
                <div>• Elegant light and dark modes</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-center p-6 sm:p-10">
        <div class="w-full max-w-md">
          <div class="mb-8 text-center">
            <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-brand-300/60 bg-gradient-to-br from-brand-100 to-brand-300 text-xl font-bold text-brand-800 shadow-soft dark:border-brand-300/15 dark:from-brand-400/10 dark:to-brand-500/20 dark:text-brand-200">HB</div>
            <div class="section-kicker mt-5">{{ ui.t('auth.subtitle') }}</div>
            <h1 class="font-display mt-2 text-4xl text-slate-900 dark:text-slate-50">{{ ui.t('auth.adminLogin') }}</h1>
            <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">Elegant access for reservations, properties, payments, and reports.</p>
          </div>

          <div class="card p-6 sm:p-8">
            <form class="space-y-5" @submit.prevent="submit">
              <div>
                <label class="label">{{ ui.t('auth.email') }}</label>
                <input v-model="email" type="email" autocomplete="email" class="input" placeholder="admin@hotel.com" required />
              </div>
              <div>
                <label class="label">{{ ui.t('auth.password') }}</label>
                <div class="relative">
                  <input
                    v-model="password"
                    :type="showPassword ? 'text' : 'password'"
                    autocomplete="current-password"
                    class="input pr-10"
                    placeholder="••••••••"
                    required
                  />
                  <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition hover:bg-brand-50 hover:text-slate-700 dark:hover:bg-white/5 dark:hover:text-slate-200" @click="showPassword = !showPassword">
                    {{ showPassword ? '🙈' : '👁' }}
                  </button>
                </div>
              </div>
              <button type="submit" class="btn-primary w-full py-3" :disabled="loading">
                <span v-if="loading">{{ ui.t('common.loading') }}</span>
                <span v-else>{{ ui.t('auth.signIn') }}</span>
              </button>
            </form>
          </div>

          <p class="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
            <router-link :to="{ name: 'home' }" class="hover:text-brand-600">{{ ui.t('auth.backHome') }}</router-link>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
