<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { rolesApi, usersApi } from '@/api/admin'
import type {
  CreateUserRequest,
  Role,
  User,
  UserFilterRequest,
} from '@/types'
import { getErrorMessage } from '@/utils/format'
import { useToastStore } from '@/stores/toast'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import Pagination from '@/components/ui/Pagination.vue'
import AppModal from '@/components/ui/AppModal.vue'

const toast = useToastStore()
const loading = ref(false)
const items = ref<User[]>([])
const roles = ref<Role[]>([])
const totalPages = ref(1)
const totalCount = ref(0)
const filter = ref<UserFilterRequest>({ page: 1, pageSize: 20 })

const createOpen = ref(false)
const form = ref<CreateUserRequest>({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  roleIds: [],
})

async function load() {
  loading.value = true
  try {
    const res = await usersApi.search(filter.value)
    items.value = res.items
    totalPages.value = res.totalPages
    totalCount.value = res.totalCount
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    loading.value = false
  }
}

async function loadRoles() {
  try {
    roles.value = await rolesApi.getAll()
  } catch {
    // ignore
  }
}

async function toggleStatus(u: User) {
  try {
    await usersApi.updateStatus(u.id, !u.isActive)
    u.isActive = !u.isActive
    toast.success(u.isActive ? 'Faollashtirildi' : 'Nofaollashtirildi')
  } catch (err) {
    toast.error(getErrorMessage(err))
  }
}

async function create() {
  if (!form.value.firstName || !form.value.email || !form.value.password) {
    return toast.warning("Barcha maydonlarni to'ldiring")
  }
  try {
    await usersApi.create(form.value)
    toast.success('Foydalanuvchi yaratildi')
    createOpen.value = false
    form.value = { firstName: '', lastName: '', email: '', password: '', roleIds: [] }
    await load()
  } catch (err) {
    toast.error(getErrorMessage(err))
  }
}

watch(() => filter.value.page, load)
onMounted(() => {
  load()
  loadRoles()
})
</script>

<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Foydalanuvchilar</h1>
        <p class="text-sm text-slate-500">Jami: {{ totalCount }} ta</p>
      </div>
      <button class="btn-primary" @click="createOpen = true">+ Yangi foydalanuvchi</button>
    </div>

    <div class="card mb-6 p-4">
      <div class="grid gap-3 md:grid-cols-3">
        <div>
          <label class="label">Qidiruv</label>
          <input v-model="filter.search" class="input" placeholder="Ism yoki email..." />
        </div>
        <div>
          <label class="label">Holati</label>
          <select v-model="filter.isActive" class="input">
            <option :value="undefined">Barchasi</option>
            <option :value="true">Faol</option>
            <option :value="false">Nofaol</option>
          </select>
        </div>
        <div class="flex items-end">
          <button class="btn-primary w-full" @click="() => { filter.page = 1; load() }">Qo'llash</button>
        </div>
      </div>
    </div>

    <LoadingSpinner v-if="loading" label="Yuklanmoqda..." />
    <EmptyState v-else-if="!items.length" icon="👥" title="Foydalanuvchilar topilmadi" />

    <div v-else class="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200/60">
      <table class="w-full text-sm">
        <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th class="px-4 py-3 text-left">Ism</th>
            <th class="px-4 py-3 text-left">Email</th>
            <th class="px-4 py-3 text-left">Rollar</th>
            <th class="px-4 py-3 text-left">Holati</th>
            <th class="px-4 py-3 text-right">Amallar</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="u in items" :key="u.id" class="hover:bg-slate-50">
            <td class="px-4 py-3 font-medium">{{ u.firstName }} {{ u.lastName }}</td>
            <td class="px-4 py-3">{{ u.email }}</td>
            <td class="px-4 py-3">
              <div class="flex flex-wrap gap-1">
                <span v-for="r in u.roles" :key="r" class="badge bg-brand-50 text-brand-700">{{ r }}</span>
              </div>
            </td>
            <td class="px-4 py-3">
              <span class="badge" :class="u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'">
                {{ u.isActive ? 'Faol' : 'Nofaol' }}
              </span>
            </td>
            <td class="px-4 py-3 text-right">
              <button class="btn-ghost text-xs" @click="toggleStatus(u)">
                {{ u.isActive ? 'Nofaol qilish' : 'Faollashtirish' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="totalPages > 1" class="mt-6">
      <Pagination v-model:page="filter.page!" :total-pages="totalPages" />
    </div>

    <AppModal v-model="createOpen" title="Yangi foydalanuvchi" size="lg">
      <div class="grid gap-4 md:grid-cols-2">
        <div><label class="label">Ism *</label><input v-model="form.firstName" class="input" /></div>
        <div><label class="label">Familiya *</label><input v-model="form.lastName" class="input" /></div>
        <div class="md:col-span-2">
          <label class="label">Email *</label>
          <input v-model="form.email" type="email" class="input" />
        </div>
        <div class="md:col-span-2">
          <label class="label">Parol *</label>
          <input v-model="form.password" type="password" class="input" />
        </div>
        <div class="md:col-span-2">
          <label class="label">Rollar</label>
          <div class="flex flex-wrap gap-2">
            <label
              v-for="r in roles"
              :key="r.id"
              class="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
              :class="form.roleIds.includes(r.id) ? 'border-brand-500 bg-brand-50' : ''"
            >
              <input
                type="checkbox"
                :checked="form.roleIds.includes(r.id)"
                @change="
                  form.roleIds.includes(r.id)
                    ? (form.roleIds = form.roleIds.filter((id) => id !== r.id))
                    : form.roleIds.push(r.id)
                "
              />
              {{ r.name }}
            </label>
          </div>
        </div>
      </div>
      <div class="mt-5 flex justify-end gap-2">
        <button class="btn-secondary" @click="createOpen = false">Bekor</button>
        <button class="btn-primary" @click="create">Yaratish</button>
      </div>
    </AppModal>
  </div>
</template>
