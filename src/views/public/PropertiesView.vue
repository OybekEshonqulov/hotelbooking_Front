<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { publicApi } from '@/api/public'
import { TenantType, type PublicPropertyCard, type PublicPropertyFilter } from '@/types'
import { formatCurrency, getErrorMessage, tenantTypeLabel, resolveMediaUrl } from '@/utils/format'
import { useToastStore } from '@/stores/toast'
import { useUiStore } from '@/stores/ui'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Pagination from '@/components/ui/Pagination.vue'

const route = useRoute()
const router = useRouter()
const toast = useToastStore()
const ui = useUiStore()

const loading = ref(false)
const items = ref<PublicPropertyCard[]>([])
const totalPages = ref(1)
const totalCount = ref(0)

const filter = ref<PublicPropertyFilter>({
  search: (route.query.search as string) || '',
  city: (route.query.city as string) || '',
  country: (route.query.country as string) || '',
  type: route.query.type ? (Number(route.query.type) as TenantType) : undefined,
  checkInDate: (route.query.checkIn as string) || undefined,
  checkOutDate: (route.query.checkOut as string) || undefined,
  guestsCount: route.query.guests ? Number(route.query.guests) : undefined,
  page: 1,
  pageSize: 12,
})

async function load() {
  loading.value = true
  try {
    const res = await publicApi.searchProperties(filter.value)
    items.value = res.items
    totalPages.value = res.totalPages
    totalCount.value = res.totalCount
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    loading.value = false
  }
}

function applyFilter() {
  filter.value.page = 1
  load()
}

function resetFilter() {
  filter.value = { page: 1, pageSize: 12 }
  load()
}

function openDetails(id: string) {
  router.push({
    name: 'public-property-details',
    params: { id },
    query: {
      checkIn: filter.value.checkInDate,
      checkOut: filter.value.checkOutDate,
    },
  })
}

watch(
  () => filter.value.page,
  () => load(),
)

onMounted(load)
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <section class="hero-surface mb-8 p-6 sm:p-8">
      <div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div class="section-kicker">Curated stays</div>
          <h1 class="font-display mt-3 text-4xl text-slate-900 dark:text-slate-50 sm:text-5xl">Find the right stay with a cleaner filter flow.</h1>
          <p class="mt-3 max-w-2xl text-sm leading-7 text-slate-500 dark:text-slate-400">Luxury-inspired hotel and hostel listing experience with fast filtering, clear cards, and a calmer booking decision path.</p>
        </div>
        <div class="card rounded-full px-5 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
          {{ totalCount }} results available
        </div>
      </div>
    </section>

    <div class="grid gap-6 lg:grid-cols-[320px_1fr]">
      <aside class="card h-fit overflow-hidden p-5 lg:sticky lg:top-24">
        <div class="mb-5 flex items-center justify-between">
          <div>
            <div class="section-kicker">Filters</div>
            <h3 class="font-display mt-2 text-2xl text-slate-900 dark:text-slate-50">Search criteria</h3>
          </div>
          <button class="btn-ghost px-2 text-xs" @click="resetFilter">Reset</button>
        </div>
        <div class="space-y-4">
          <div>
            <label class="label">{{ ui.t('common.search') }}</label>
            <input v-model="filter.search" class="input" :placeholder="ui.t('public.destinationPlaceholder')" />
          </div>
          <div>
            <label class="label">{{ ui.t('public.city') }}</label>
            <input v-model="filter.city" class="input" :placeholder="ui.t('public.cityPlaceholder')" />
          </div>
          <div>
            <label class="label">Country</label>
            <input v-model="filter.country" class="input" placeholder="Uzbekistan" />
          </div>
          <div>
            <label class="label">{{ ui.t('public.propertyType') }}</label>
            <select v-model="filter.type" class="input">
              <option :value="undefined">{{ ui.t('common.all') }}</option>
              <option :value="TenantType.Hotel">{{ ui.t('public.hotel') }}</option>
              <option :value="TenantType.Hostel">{{ ui.t('public.hostel') }}</option>
            </select>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="label">{{ ui.t('public.checkIn') }}</label>
              <input v-model="filter.checkInDate" type="date" class="input text-xs" />
            </div>
            <div>
              <label class="label">{{ ui.t('public.checkOut') }}</label>
              <input v-model="filter.checkOutDate" type="date" class="input text-xs" />
            </div>
          </div>
          <div>
            <label class="label">{{ ui.t('public.guests') }}</label>
            <input v-model.number="filter.guestsCount" type="number" min="1" class="input" />
          </div>
          <button class="btn-primary w-full justify-center" @click="applyFilter">{{ ui.t('common.search') }}</button>
        </div>
      </aside>

      <div>
        <LoadingSpinner v-if="loading" :label="ui.t('common.loading')" />
        <EmptyState v-else-if="!items.length" icon="🏨" :title="ui.t('public.noResults')" :description="ui.t('public.adjustFilters')" />

        <div v-else class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <article
            v-for="p in items"
            :key="p.id"
            class="card group cursor-pointer overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-luxury"
            @click="openDetails(p.id)"
          >
            <div class="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-night-850">
              <img
                v-if="p.mainImageUrl"
                :src="resolveMediaUrl(p.mainImageUrl)"
                :alt="p.name"
                class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div v-else class="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-100 to-brand-300/40 text-5xl text-brand-700 dark:from-brand-500/10 dark:to-brand-300/10 dark:text-brand-200">🏨</div>
              <div class="absolute inset-0 bg-gradient-to-t from-slate-950/72 via-slate-950/10 to-transparent" />
              <div class="absolute left-4 top-4 badge">{{ tenantTypeLabel[p.type] }}</div>
              <div v-if="p.avgRating" class="absolute right-4 top-4 rounded-full bg-black/35 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">★ {{ p.avgRating.toFixed(1) }}</div>
              <div class="absolute inset-x-0 bottom-0 p-4 text-white">
                <div class="font-display text-2xl">{{ p.name }}</div>
                <div class="mt-1 text-sm text-white/80">{{ p.city || '—' }}{{ p.country ? `, ${p.country}` : '' }}</div>
              </div>
            </div>
            <div class="p-5">
              <p v-if="p.description" class="line-clamp-2 text-sm leading-7 text-slate-600 dark:text-slate-300">{{ p.description }}</p>
              <div class="mt-5 flex items-end justify-between border-t border-brand-100/70 pt-4 dark:border-brand-300/10">
                <div>
                  <div class="text-[11px] uppercase tracking-[0.22em] text-slate-400">{{ ui.t('public.perNight') }}</div>
                  <div class="mt-1 text-xl font-semibold text-brand-700 dark:text-brand-300">{{ formatCurrency(p.minPrice) }}</div>
                </div>
                <button class="btn-secondary !px-3 !py-2 text-xs">{{ ui.t('public.details') }}</button>
              </div>
            </div>
          </article>
        </div>

        <div v-if="totalPages > 1" class="mt-8">
          <Pagination v-model:page="filter.page!" :total-pages="totalPages" />
        </div>
      </div>
    </div>
  </div>
</template>
