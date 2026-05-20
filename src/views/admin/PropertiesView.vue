<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { propertiesApi } from '@/api/admin'
import type { CreatePropertyRequest, Property } from '@/types'
import { getErrorMessage } from '@/utils/format'
import { buildGoogleMapsDirectionUrl, buildMapEmbedUrl, buildYandexMapsDirectionUrl, hasValidCoordinates } from '@/utils/map'
import { useToastStore } from '@/stores/toast'
import { useAuthStore } from '@/stores/auth'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppModal from '@/components/ui/AppModal.vue'

const router = useRouter()
const toast = useToastStore()
const auth = useAuthStore()

const loading = ref(false)
const items = ref<Property[]>([])
const openCreate = ref(false)
const submitting = ref(false)
const locating = ref(false)

const form = ref<CreatePropertyRequest>({
  name: '',
  description: '',
  address: '',
  city: '',
  country: '',
  latitude: undefined,
  longitude: undefined,
})

const hasLocation = computed(() => hasValidCoordinates(form.value.latitude, form.value.longitude))
const mapEmbedUrl = computed(() =>
  hasLocation.value ? buildMapEmbedUrl(form.value.latitude!, form.value.longitude!) : '',
)
const googleRouteUrl = computed(() =>
  hasLocation.value ? buildGoogleMapsDirectionUrl(form.value.latitude!, form.value.longitude!) : '',
)
const yandexRouteUrl = computed(() =>
  hasLocation.value ? buildYandexMapsDirectionUrl(form.value.latitude!, form.value.longitude!) : '',
)

function resetForm() {
  form.value = {
    name: '',
    description: '',
    address: '',
    city: '',
    country: '',
    latitude: undefined,
    longitude: undefined,
  }
}

async function load() {
  loading.value = true
  try {
    items.value = await propertiesApi.getAccessible()
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    loading.value = false
  }
}

async function create() {
  if (!form.value.name) return toast.warning('Nomini kiriting')
  submitting.value = true
  try {
    await propertiesApi.create(form.value)
    toast.success('Obyekt yaratildi')
    openCreate.value = false
    resetForm()
    await load()
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    submitting.value = false
  }
}

async function togglePublish(p: Property) {
  try {
    await propertiesApi.publish(p.id, !p.isPublished)
    p.isPublished = !p.isPublished
    toast.success(p.isPublished ? 'Nashr etildi' : 'Nashrdan olindi')
  } catch (err) {
    toast.error(getErrorMessage(err))
  }
}

function useCurrentLocation() {
  if (!navigator.geolocation) {
    toast.error('Brauzer geolokatsiyani qo‘llab-quvvatlamaydi')
    return
  }

  locating.value = true
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      form.value.latitude = Number(pos.coords.latitude.toFixed(6))
      form.value.longitude = Number(pos.coords.longitude.toFixed(6))
      locating.value = false
      toast.success('Lokatsiya olindi')
    },
    () => {
      locating.value = false
      toast.error('Lokatsiyani olib bo‘lmadi. Brauzer ruxsatini tekshiring.')
    },
    { enableHighAccuracy: true, timeout: 12000 },
  )
}

function clearLocation() {
  form.value.latitude = undefined
  form.value.longitude = undefined
}

onMounted(load)
</script>

<template>
  <div>
    <div class="mb-8 overflow-hidden rounded-[28px] bg-gradient-to-r from-brand-700 via-brand-600 to-sky-500 p-6 text-white shadow-soft">
      <div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div class="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-white/90">
            Property studio
          </div>
          <h1 class="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Obyektlar boshqaruvi</h1>
          <p class="mt-2 max-w-2xl text-sm text-white/80 sm:text-base">
            Mehmonxona va hostellarni premium ko‘rinishda joylashtiring, lokatsiyani belgilang va nashr holatini boshqaring.
          </p>
        </div>
        <div class="grid grid-cols-2 gap-3 sm:min-w-[320px]">
          <div class="rounded-2xl bg-white/10 p-4 backdrop-blur">
            <div class="text-xs uppercase tracking-[0.25em] text-white/70">Jami</div>
            <div class="mt-2 text-3xl font-black">{{ items.length }}</div>
            <div class="mt-1 text-sm text-white/75">obyekt</div>
          </div>
          <div class="rounded-2xl bg-white/10 p-4 backdrop-blur">
            <div class="text-xs uppercase tracking-[0.25em] text-white/70">Nashr</div>
            <div class="mt-2 text-3xl font-black">{{ items.filter((x) => x.isPublished).length }}</div>
            <div class="mt-1 text-sm text-white/75">faol listing</div>
          </div>
        </div>
      </div>
    </div>

    <div class="mb-6 flex items-center justify-between">
      <div>
        <h2 class="text-xl font-bold text-slate-900 dark:text-slate-50">Mening obyektlarim</h2>
        <p class="text-sm text-slate-500 dark:text-slate-400">Kartani bosib ichki boshqaruv sahifasiga o‘ting</p>
      </div>
      <button
        v-if="auth.hasPermission('properties.create') || auth.isAdmin"
        class="btn-primary"
        @click="openCreate = true"
      >
        + Yangi obyekt
      </button>
    </div>

    <LoadingSpinner v-if="loading" label="Yuklanmoqda..." />
    <EmptyState v-else-if="!items.length" icon="🏨" title="Obyektlar mavjud emas" description="Birinchi mehmonxona yoki hostelni yaratib, public qismda nashr qiling." />

    <div v-else class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      <div
        v-for="p in items"
        :key="p.id"
        class="group relative cursor-pointer overflow-hidden rounded-[26px] border border-slate-200/70 bg-white p-5 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        @click="router.push({ name: 'admin-property-details', params: { id: p.id } })"
      >
        <div class="absolute inset-x-6 top-0 h-24 rounded-b-[22px] bg-gradient-to-br from-brand-100 via-transparent to-sky-100 opacity-70 blur-2xl dark:from-brand-500/20 dark:to-sky-500/20" />
        <div class="relative">
          <div class="mb-4 flex items-start justify-between gap-2">
            <div>
              <div class="mb-2 inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                <span>Property</span>
                <span v-if="p.latitude && p.longitude">• Geo</span>
              </div>
              <h3 class="text-xl font-bold text-slate-900 dark:text-slate-50">{{ p.name }}</h3>
            </div>
            <span
              class="badge"
              :class="p.isPublished ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'"
            >
              {{ p.isPublished ? 'Nashr etilgan' : 'Qoralama' }}
            </span>
          </div>

          <p class="mb-3 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <span class="text-base">📍</span>
            <span>{{ p.address || 'Manzil kiritilmagan' }}</span>
          </p>
          <p class="mb-5 text-sm text-slate-500 dark:text-slate-400">
            {{ p.city || 'Shahar yo‘q' }}<span v-if="p.country">, {{ p.country }}</span>
          </p>

          <p v-if="p.description" class="mb-5 line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {{ p.description }}
          </p>

          <div class="flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button class="btn-ghost text-xs" @click.stop="togglePublish(p)">
              {{ p.isPublished ? 'Nashrdan olish' : 'Nashr etish' }}
            </button>
            <div class="text-xs font-semibold uppercase tracking-[0.22em] text-brand-600 dark:text-brand-300">
              Batafsil →
            </div>
          </div>
        </div>
      </div>
    </div>

    <AppModal v-model="openCreate" title="Yangi obyekt" size="lg">
      <div class="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div class="grid gap-4 md:grid-cols-2">
          <div class="md:col-span-2">
            <label class="label">Nomi *</label>
            <input v-model="form.name" class="input" required />
          </div>
          <div class="md:col-span-2">
            <label class="label">Tavsif</label>
            <textarea v-model="form.description" class="input min-h-[110px]" rows="4" />
          </div>
          <div class="md:col-span-2">
            <label class="label">Manzil</label>
            <input v-model="form.address" class="input" placeholder="Ko‘cha, uy, mo‘ljal" />
          </div>
          <div>
            <label class="label">Shahar</label>
            <input v-model="form.city" class="input" placeholder="Masalan, Toshkent" />
          </div>
          <div>
            <label class="label">Mamlakat</label>
            <input v-model="form.country" class="input" placeholder="Uzbekistan" />
          </div>
          <div>
            <label class="label">Latitude</label>
            <input v-model.number="form.latitude" type="number" step="0.000001" class="input" />
          </div>
          <div>
            <label class="label">Longitude</label>
            <input v-model.number="form.longitude" type="number" step="0.000001" class="input" />
          </div>
        </div>

        <div class="rounded-[24px] border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/50">
          <div class="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 class="text-base font-semibold text-slate-900 dark:text-slate-50">Lokatsiya preview</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400">Koordinata kiriting yoki joriy joylashuvni oling</p>
            </div>
            <button class="btn-secondary text-xs" :disabled="locating" @click="useCurrentLocation">
              {{ locating ? 'Aniqlanmoqda...' : 'Mening joylashuvim' }}
            </button>
          </div>

          <div v-if="hasLocation" class="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
            <iframe
              :src="mapEmbedUrl"
              class="h-[240px] w-full border-0"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
            />
          </div>
          <div v-else class="flex h-[240px] items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            Lokatsiya ko‘rinishi uchun latitude va longitude kiriting.
          </div>

          <div class="mt-4 grid gap-3 sm:grid-cols-2">
            <a
              :href="googleRouteUrl || undefined"
              target="_blank"
              rel="noreferrer"
              class="btn-secondary justify-center"
              :class="!hasLocation ? 'pointer-events-none opacity-50' : ''"
            >
              Google Maps
            </a>
            <a
              :href="yandexRouteUrl || undefined"
              target="_blank"
              rel="noreferrer"
              class="btn-secondary justify-center"
              :class="!hasLocation ? 'pointer-events-none opacity-50' : ''"
            >
              Yandex Maps
            </a>
          </div>

          <button class="btn-ghost mt-3 w-full justify-center text-xs" @click="clearLocation">
            Lokatsiyani tozalash
          </button>
        </div>
      </div>
      <div class="mt-5 flex justify-end gap-2">
        <button class="btn-secondary" @click="openCreate = false">Bekor</button>
        <button class="btn-primary" :disabled="submitting" @click="create">
          {{ submitting ? 'Saqlanmoqda...' : 'Yaratish' }}
        </button>
      </div>
    </AppModal>
  </div>
</template>
