<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { paymentsApi } from '@/api/admin'
import type { Payment, PaymentFilterRequest } from '@/types'
import {
  formatCurrency,
  formatDateTime,
  getErrorMessage,
  paymentMethodLabel,
} from '@/utils/format'
import { useToastStore } from '@/stores/toast'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Pagination from '@/components/ui/Pagination.vue'

const toast = useToastStore()
const loading = ref(false)
const items = ref<Payment[]>([])
const totalPages = ref(1)
const totalCount = ref(0)
const filter = ref<PaymentFilterRequest>({ page: 1, pageSize: 20 })

async function load() {
  loading.value = true
  try {
    const res = await paymentsApi.search(filter.value)
    items.value = res.items
    totalPages.value = res.totalPages
    totalCount.value = res.totalCount
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    loading.value = false
  }
}

function apply() {
  filter.value.page = 1
  load()
}

watch(() => filter.value.page, load)
onMounted(load)
</script>

<template>
  <div>
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-slate-900">To'lovlar</h1>
      <p class="text-sm text-slate-500">Jami: {{ totalCount }} ta</p>
    </div>

    <div class="card mb-6 p-4">
      <div class="grid gap-3 md:grid-cols-3">
        <div>
          <label class="label">Qidiruv</label>
          <input v-model="filter.search" class="input" placeholder="Bron raqami..." />
        </div>
        <div>
          <label class="label">Sanadan</label>
          <input v-model="filter.paidFrom" type="date" class="input" />
        </div>
        <div>
          <label class="label">Sanagacha</label>
          <input v-model="filter.paidTo" type="date" class="input" />
        </div>
      </div>
      <div class="mt-3 flex justify-end">
        <button class="btn-primary" @click="apply">Qo'llash</button>
      </div>
    </div>

    <LoadingSpinner v-if="loading" label="Yuklanmoqda..." />
    <EmptyState v-else-if="!items.length" icon="💳" title="To'lovlar topilmadi" />

    <div v-else class="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200/60">
      <table class="w-full text-sm">
        <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th class="px-4 py-3 text-left">Bron</th>
            <th class="px-4 py-3 text-left">Mehmon</th>
            <th class="px-4 py-3 text-left">Usul</th>
            <th class="px-4 py-3 text-left">Sana</th>
            <th class="px-4 py-3 text-right">Summa</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="p in items" :key="p.id" class="hover:bg-slate-50">
            <td class="px-4 py-3 font-mono text-xs">{{ p.reservationNumber }}</td>
            <td class="px-4 py-3 font-medium">{{ p.guestFullName }}</td>
            <td class="px-4 py-3">
              <span class="badge bg-slate-100 text-slate-700">
                {{ paymentMethodLabel[p.method] }}
              </span>
            </td>
            <td class="px-4 py-3 text-xs">{{ formatDateTime(p.paidAtUtc) }}</td>
            <td class="px-4 py-3 text-right font-bold text-emerald-700">
              {{ formatCurrency(p.amount) }}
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
