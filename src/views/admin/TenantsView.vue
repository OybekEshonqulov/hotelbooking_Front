<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { tenantsApi } from '@/api/admin'
import {
  TenantType,
  type CreateTenantWithOwnerRequest,
  type Tenant,
} from '@/types'
import { getErrorMessage, tenantTypeLabel } from '@/utils/format'
import { useToastStore } from '@/stores/toast'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppModal from '@/components/ui/AppModal.vue'

const toast = useToastStore()
const loading = ref(false)
const items = ref<Tenant[]>([])

const openCreate = ref(false)
const form = ref<CreateTenantWithOwnerRequest>({
  name: '',
  type: TenantType.Hotel,
  subdomain: '',
  phoneNumber: '',
  email: '',
  address: '',
  currencyCode: 'UZS',
  timeZone: 'Asia/Tashkent',
  ownerFirstName: '',
  ownerLastName: '',
  ownerEmail: '',
  ownerPassword: '',
})

async function load() {
  loading.value = true
  try {
    items.value = await tenantsApi.getAll()
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    loading.value = false
  }
}

async function create() {
  if (!form.value.name || !form.value.ownerEmail || !form.value.ownerPassword) {
    return toast.warning("Majburiy maydonlarni to'ldiring")
  }
  try {
    await tenantsApi.createWithOwner(form.value)
    toast.success('Tenant yaratildi')
    openCreate.value = false
    await load()
  } catch (err) {
    toast.error(getErrorMessage(err))
  }
}

onMounted(load)
</script>

<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Tenantlar</h1>
        <p class="text-sm text-slate-500">Mehmonxona va hostel tashkilotlari</p>
      </div>
      <button class="btn-primary" @click="openCreate = true">+ Yangi tenant</button>
    </div>

    <LoadingSpinner v-if="loading" label="Yuklanmoqda..." />
    <EmptyState v-else-if="!items.length" icon="🏢" title="Tenantlar mavjud emas" />

    <div v-else class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <div v-for="t in items" :key="t.id" class="card p-5">
        <div class="mb-2 flex items-start justify-between">
          <h3 class="font-semibold">{{ t.name }}</h3>
          <span class="badge bg-brand-50 text-brand-700">{{ tenantTypeLabel[t.type] }}</span>
        </div>
        <div class="space-y-1 text-xs text-slate-500">
          <div v-if="t.subdomain">🔗 {{ t.subdomain }}</div>
          <div v-if="t.email">✉ {{ t.email }}</div>
          <div v-if="t.phoneNumber">📞 {{ t.phoneNumber }}</div>
          <div v-if="t.address">📍 {{ t.address }}</div>
        </div>
        <div class="mt-3 flex justify-between border-t border-slate-100 pt-3 text-xs">
          <span>{{ t.currencyCode }}</span>
          <span>{{ t.timeZone }}</span>
        </div>
      </div>
    </div>

    <AppModal v-model="openCreate" title="Yangi tenant + egasi" size="xl">
      <div class="space-y-5">
        <div>
          <h4 class="mb-3 text-sm font-semibold text-slate-700">Tashkilot ma'lumotlari</h4>
          <div class="grid gap-3 md:grid-cols-2">
            <div class="md:col-span-2">
              <label class="label">Nomi *</label>
              <input v-model="form.name" class="input" />
            </div>
            <div>
              <label class="label">Turi</label>
              <select v-model.number="form.type" class="input">
                <option :value="TenantType.Hotel">Mehmonxona</option>
                <option :value="TenantType.Hostel">Hostel</option>
              </select>
            </div>
            <div>
              <label class="label">Subdomain</label>
              <input v-model="form.subdomain" class="input" placeholder="mytenant" />
            </div>
            <div>
              <label class="label">Email</label>
              <input v-model="form.email" type="email" class="input" />
            </div>
            <div>
              <label class="label">Telefon</label>
              <input v-model="form.phoneNumber" class="input" />
            </div>
            <div class="md:col-span-2">
              <label class="label">Manzil</label>
              <input v-model="form.address" class="input" />
            </div>
          </div>
        </div>

        <div class="border-t border-slate-100 pt-5">
          <h4 class="mb-3 text-sm font-semibold text-slate-700">Egasi</h4>
          <div class="grid gap-3 md:grid-cols-2">
            <div>
              <label class="label">Ism *</label>
              <input v-model="form.ownerFirstName" class="input" />
            </div>
            <div>
              <label class="label">Familiya *</label>
              <input v-model="form.ownerLastName" class="input" />
            </div>
            <div>
              <label class="label">Email *</label>
              <input v-model="form.ownerEmail" type="email" class="input" />
            </div>
            <div>
              <label class="label">Parol *</label>
              <input v-model="form.ownerPassword" type="password" class="input" />
            </div>
          </div>
        </div>
      </div>

      <div class="mt-5 flex justify-end gap-2">
        <button class="btn-secondary" @click="openCreate = false">Bekor</button>
        <button class="btn-primary" @click="create">Yaratish</button>
      </div>
    </AppModal>
  </div>
</template>
