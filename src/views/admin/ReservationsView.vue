<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { reservationsApi } from '@/api/admin'
import {
  ReservationStatus,
  type Reservation,
  type ReservationFilterRequest,
} from '@/types'
import {
  formatCurrency,
  formatDate,
  getErrorMessage,
  reservationStatusColor,
  reservationStatusLabel,
} from '@/utils/format'
import { useToastStore } from '@/stores/toast'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Pagination from '@/components/ui/Pagination.vue'

const router = useRouter()
const toast = useToastStore()

const loading = ref(false)
const items = ref<Reservation[]>([])
const totalPages = ref(1)
const totalCount = ref(0)

const filter = ref<ReservationFilterRequest>({ page: 1, pageSize: 20 })

async function load() {
  loading.value = true
  try {
    const res = await reservationsApi.search(filter.value)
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

watch(() => filter.value.page, load)
onMounted(load)

const statuses = [
  ReservationStatus.Pending,
  ReservationStatus.Confirmed,
  ReservationStatus.CheckedIn,
  ReservationStatus.CheckedOut,
  ReservationStatus.Cancelled,
  ReservationStatus.NoShow,
]
</script>

<template>
  <div>
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-slate-900">Bronlar</h1>
      <p class="text-sm text-slate-500">Jami: {{ totalCount }} ta</p>
    </div>

    <!-- Filters -->
    <div class="card mb-6 p-4">
      <div class="grid gap-3 md:grid-cols-4">
        <div>
          <label class="label">Qidiruv</label>
          <input v-model="filter.search" class="input" placeholder="Bron raqami yoki mehmon..." />
        </div>
        <div>
          <label class="label">Holati</label>
          <select v-model="filter.status" class="input">
            <option :value="undefined">Barchasi</option>
            <option v-for="s in statuses" :key="s" :value="s">
              {{ reservationStatusLabel[s] }}
            </option>
          </select>
        </div>
        <div>
          <label class="label">Sanadan</label>
          <input v-model="filter.checkInFrom" type="date" class="input" />
        </div>
        <div>
          <label class="label">Sanagacha</label>
          <input v-model="filter.checkInTo" type="date" class="input" />
        </div>
      </div>
      <div class="mt-3 flex justify-end">
        <button class="btn-primary" @click="applyFilter">Qo'llash</button>
      </div>
    </div>

    <LoadingSpinner v-if="loading" label="Yuklanmoqda..." />
    <EmptyState v-else-if="!items.length" icon="📅" title="Bronlar topilmadi" />

    <div v-else class="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200/60">
      <table class="w-full text-sm">
        <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th class="px-4 py-3 text-left">Raqam</th>
            <th class="px-4 py-3 text-left">Mehmon</th>
            <th class="px-4 py-3 text-left">Obyekt</th>
            <th class="px-4 py-3 text-left">Sanalar</th>
            <th class="px-4 py-3 text-left">Holati</th>
            <th class="px-4 py-3 text-right">Jami</th>
            <th class="px-4 py-3 text-right">To'langan</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr
            v-for="r in items"
            :key="r.id"
            class="cursor-pointer hover:bg-slate-50"
            @click="router.push({ name: 'admin-reservation-details', params: { id: r.id } })"
          >
            <td class="px-4 py-3 font-mono text-xs">{{ r.reservationNumber }}</td>
            <td class="px-4 py-3 font-medium">{{ r.guestFullName }}</td>
            <td class="px-4 py-3">{{ r.propertyName }}</td>
            <td class="px-4 py-3 text-xs">
              {{ formatDate(r.checkInDate) }} → {{ formatDate(r.checkOutDate) }}
            </td>
            <td class="px-4 py-3">
              <span class="badge" :class="reservationStatusColor[r.status]">
                {{ reservationStatusLabel[r.status] }}
              </span>
            </td>
            <td class="px-4 py-3 text-right font-semibold">
              {{ formatCurrency(r.totalAmount, r.currencyCode) }}
            </td>
            <td class="px-4 py-3 text-right text-emerald-700">
              {{ formatCurrency(r.paidAmount, r.currencyCode) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="totalPages > 1" class="mt-6">
      <Pagination v-model:page="filter.page!" :total-pages="totalPages" />
    </div>
  </div>
</template>
