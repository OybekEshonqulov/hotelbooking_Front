<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { reportsApi, tenantsApi } from '@/api/admin'
import type { SystemDashboard, TenantDashboard } from '@/types'
import { formatCurrency, getErrorMessage, tenantTypeLabel } from '@/utils/format'
import { useToastStore } from '@/stores/toast'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const toast = useToastStore()
const auth = useAuthStore()
const ui = useUiStore()
const loading = ref(false)
const tenantDashboard = ref<TenantDashboard | null>(null)
const systemDashboard = ref<SystemDashboard | null>(null)
const tenantName = ref('')

const isSuperAdmin = computed(() => auth.roles.some((r) => r.toLowerCase() === 'superadmin'))

async function load() {
  loading.value = true
  try {
    try {
      const t = await tenantsApi.me()
      tenantName.value = t?.name || ''
    } catch {
      // ignore
    }

    if (auth.hasPermission('reports.view') || auth.isAdmin) {
      if (isSuperAdmin.value) {
        systemDashboard.value = await reportsApi.systemDashboard({})
        tenantDashboard.value = null
      } else {
        tenantDashboard.value = await reportsApi.tenantDashboard({})
        systemDashboard.value = null
      }
    }
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div>
    <section class="hero-surface mb-8 p-6 sm:p-8">
      <div class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div class="section-kicker">Admin dashboard</div>
          <h1 class="font-display mt-3 text-4xl text-slate-900 dark:text-slate-50 sm:text-5xl">
            {{ isSuperAdmin ? ui.t('dashboard.systemTitle') : ui.t('nav.dashboard') }}
          </h1>
          <p class="mt-3 max-w-3xl text-sm leading-7 text-slate-500 dark:text-slate-400">
            <template v-if="isSuperAdmin">{{ ui.t('dashboard.systemSubtitle') }}</template>
            <template v-else>{{ ui.t('dashboard.welcome') }}{{ tenantName ? `, ${tenantName}` : '' }}! {{ ui.t('dashboard.overview') }}</template>
          </p>
        </div>
        <div class="grid gap-3 sm:grid-cols-2">
          <div class="metric-card"><div class="text-xs text-slate-400">Theme</div><div class="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-50">{{ ui.theme === 'dark' ? 'Night mode' : 'Day mode' }}</div></div>
          <div class="metric-card"><div class="text-xs text-slate-400">Role access</div><div class="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-50">{{ auth.roles.join(', ') || '—' }}</div></div>
        </div>
      </div>
    </section>

    <LoadingSpinner v-if="loading" :label="ui.t('common.loading')" />

    <div v-else-if="systemDashboard" class="space-y-8">
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div class="metric-card"><div class="text-xs text-slate-400">{{ ui.t('nav.tenants') }}</div><div class="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-50">{{ systemDashboard.totalTenants }}</div><div class="mt-2 text-sm text-emerald-600 dark:text-emerald-300">{{ systemDashboard.activeTenants }} active</div></div>
        <div class="metric-card"><div class="text-xs text-slate-400">{{ ui.t('dashboard.totalUsers') }}</div><div class="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-50">{{ systemDashboard.totalUsers }}</div><div class="mt-2 text-sm text-slate-500 dark:text-slate-400">{{ systemDashboard.totalProperties }} properties</div></div>
        <div class="metric-card"><div class="text-xs text-slate-400">{{ ui.t('dashboard.reservations') }}</div><div class="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-50">{{ systemDashboard.totalReservations }}</div><div class="mt-2 text-sm text-brand-700 dark:text-brand-300">{{ systemDashboard.checkedInReservations }} checked-in</div></div>
        <div class="metric-card"><div class="text-xs text-slate-400">{{ ui.t('dashboard.revenue') }}</div><div class="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-50">{{ formatCurrency(systemDashboard.totalRevenue) }}</div><div class="mt-2 text-sm text-emerald-600 dark:text-emerald-300">Paid {{ formatCurrency(systemDashboard.totalPaid) }}</div></div>
        <div class="metric-card"><div class="text-xs text-slate-400">{{ ui.t('dashboard.occupancy') }}</div><div class="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-50">{{ systemDashboard.occupancyRate.toFixed(1) }}%</div><div class="mt-4 h-2 overflow-hidden rounded-full bg-brand-50 dark:bg-white/5"><div class="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600" :style="{ width: `${Math.min(100, systemDashboard.occupancyRate)}%` }" /></div></div>
      </div>

      <section class="card overflow-hidden p-0">
        <div class="flex flex-col gap-4 border-b border-brand-100/70 px-6 py-6 dark:border-brand-300/10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div class="section-kicker">Performance overview</div>
            <h2 class="font-display mt-2 text-3xl text-slate-900 dark:text-slate-50">Tenants and portfolio health</h2>
          </div>
          <div class="badge">{{ ui.t('dashboard.inactiveTenants') }}: {{ systemDashboard.inactiveTenants }}</div>
        </div>

        <div class="overflow-x-auto px-4 pb-4 pt-2 sm:px-6 sm:pb-6">
          <table class="w-full min-w-[860px] text-sm">
            <thead class="text-xs uppercase tracking-[0.2em] text-slate-400">
              <tr>
                <th class="px-4 py-3 text-left">{{ ui.t('dashboard.tenant') }}</th>
                <th class="px-4 py-3 text-left">{{ ui.t('dashboard.type') }}</th>
                <th class="px-4 py-3 text-left">{{ ui.t('dashboard.users') }}</th>
                <th class="px-4 py-3 text-left">{{ ui.t('dashboard.properties') }}</th>
                <th class="px-4 py-3 text-left">{{ ui.t('dashboard.rooms') }}</th>
                <th class="px-4 py-3 text-left">{{ ui.t('dashboard.totalBeds') }}</th>
                <th class="px-4 py-3 text-left">{{ ui.t('dashboard.reservations') }}</th>
                <th class="px-4 py-3 text-left">{{ ui.t('dashboard.revenue') }}</th>
                <th class="px-4 py-3 text-left">{{ ui.t('dashboard.occupancyRate') }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-brand-100/60 dark:divide-brand-300/10">
              <tr v-for="tenant in systemDashboard.tenants" :key="tenant.tenantId" class="hover:bg-brand-50/60 dark:hover:bg-white/5">
                <td class="px-4 py-4 font-semibold text-slate-900 dark:text-slate-50">{{ tenant.tenantName }}</td>
                <td class="px-4 py-4">{{ tenantTypeLabel[tenant.tenantType] }}</td>
                <td class="px-4 py-4">{{ tenant.totalUsers }}</td>
                <td class="px-4 py-4">{{ tenant.totalProperties }}</td>
                <td class="px-4 py-4">{{ tenant.totalRooms }}</td>
                <td class="px-4 py-4">{{ tenant.totalBeds }}</td>
                <td class="px-4 py-4">{{ tenant.totalReservations }}</td>
                <td class="px-4 py-4">{{ formatCurrency(tenant.totalRevenue) }}</td>
                <td class="px-4 py-4 font-semibold text-brand-700 dark:text-brand-300">{{ tenant.occupancyRate.toFixed(1) }}%</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>

    <div v-else-if="tenantDashboard" class="space-y-8">
      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div class="metric-card"><div class="text-xs text-slate-400">{{ ui.t('dashboard.properties') }}</div><div class="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-50">{{ tenantDashboard.totalProperties }}</div><div class="mt-2 text-sm text-slate-500 dark:text-slate-400">{{ tenantDashboard.totalRooms }} {{ ui.t('dashboard.rooms') }}</div></div>
        <div class="metric-card"><div class="text-xs text-slate-400">{{ ui.t('dashboard.reservations') }}</div><div class="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-50">{{ tenantDashboard.totalReservations }}</div><div class="mt-2 text-sm text-emerald-600 dark:text-emerald-300">{{ tenantDashboard.checkedInReservations }} {{ ui.t('dashboard.checkedIn') }}</div></div>
        <div class="metric-card"><div class="text-xs text-slate-400">{{ ui.t('dashboard.revenue') }}</div><div class="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-50">{{ formatCurrency(tenantDashboard.totalRevenue) }}</div><div class="mt-2 text-sm text-emerald-600 dark:text-emerald-300">{{ ui.t('dashboard.paid') }}: {{ formatCurrency(tenantDashboard.totalPaid) }}</div></div>
        <div class="metric-card"><div class="text-xs text-slate-400">{{ ui.t('dashboard.occupancy') }}</div><div class="mt-2 text-3xl font-semibold text-slate-900 dark:text-slate-50">{{ tenantDashboard.occupancyRate.toFixed(1) }}%</div><div class="mt-4 h-2 overflow-hidden rounded-full bg-brand-50 dark:bg-white/5"><div class="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600" :style="{ width: `${Math.min(100, tenantDashboard.occupancyRate)}%` }" /></div></div>
      </div>

      <div class="grid gap-6 xl:grid-cols-[1fr_0.85fr]">
        <section class="card p-6 sm:p-7">
          <div class="section-kicker">Reservation mix</div>
          <h2 class="font-display mt-2 text-3xl text-slate-900 dark:text-slate-50">Status overview</h2>
          <div class="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div class="metric-card"><div class="text-xs text-slate-400">{{ ui.t('dashboard.pending') }}</div><div class="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-50">{{ tenantDashboard.pendingReservations }}</div></div>
            <div class="metric-card"><div class="text-xs text-slate-400">{{ ui.t('dashboard.confirmed') }}</div><div class="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-50">{{ tenantDashboard.confirmedReservations }}</div></div>
            <div class="metric-card"><div class="text-xs text-slate-400">{{ ui.t('dashboard.checkedIn') }}</div><div class="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-50">{{ tenantDashboard.checkedInReservations }}</div></div>
            <div class="metric-card"><div class="text-xs text-slate-400">{{ ui.t('dashboard.checkedOut') }}</div><div class="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-50">{{ tenantDashboard.checkedOutReservations }}</div></div>
            <div class="metric-card"><div class="text-xs text-slate-400">{{ ui.t('dashboard.cancelled') }}</div><div class="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-50">{{ tenantDashboard.cancelledReservations }}</div></div>
          </div>
        </section>

        <section class="card p-6 sm:p-7">
          <div class="section-kicker">Finance</div>
          <h2 class="font-display mt-2 text-3xl text-slate-900 dark:text-slate-50">Payment summary</h2>
          <div class="mt-6 space-y-4">
            <div class="metric-card"><div class="text-xs text-slate-400">{{ ui.t('dashboard.revenue') }}</div><div class="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-50">{{ formatCurrency(tenantDashboard.totalRevenue) }}</div></div>
            <div class="metric-card"><div class="text-xs text-slate-400">{{ ui.t('dashboard.paid') }}</div><div class="mt-2 text-2xl font-semibold text-emerald-600 dark:text-emerald-300">{{ formatCurrency(tenantDashboard.totalPaid) }}</div></div>
            <div class="metric-card"><div class="text-xs text-slate-400">{{ ui.t('dashboard.outstanding') }}</div><div class="mt-2 text-2xl font-semibold text-rose-600 dark:text-rose-300">{{ formatCurrency(tenantDashboard.outstandingAmount) }}</div></div>
          </div>
        </section>
      </div>
    </div>

    <div v-else class="card p-8 text-center text-slate-500 dark:text-slate-400">
      {{ ui.t('dashboard.noPermission') }}
    </div>
  </div>
</template>
