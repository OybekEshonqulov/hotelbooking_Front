<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { rolesApi } from '@/api/admin'
import type { CreateRoleRequest, Permission, Role } from '@/types'
import { getErrorMessage } from '@/utils/format'
import { useToastStore } from '@/stores/toast'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppModal from '@/components/ui/AppModal.vue'

const toast = useToastStore()
const loading = ref(false)
const items = ref<Role[]>([])
const permissions = ref<Permission[]>([])

const openForm = ref(false)
const editingId = ref<string | null>(null)
const form = ref<CreateRoleRequest>({ name: '', description: '', permissionIds: [] })

async function load() {
  loading.value = true
  try {
    const [rls, perms] = await Promise.all([rolesApi.getAll(), rolesApi.permissions()])
    items.value = rls
    permissions.value = perms
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    loading.value = false
  }
}

function openNew() {
  editingId.value = null
  form.value = { name: '', description: '', permissionIds: [] }
  openForm.value = true
}

function openEdit(role: Role) {
  editingId.value = role.id
  const ids = permissions.value.filter((p) => role.permissions.includes(p.code)).map((p) => p.id)
  form.value = {
    name: role.name,
    description: role.description,
    permissionIds: ids,
  }
  openForm.value = true
}

async function save() {
  if (!form.value.name) return toast.warning('Nomini kiriting')
  try {
    if (editingId.value) {
      await rolesApi.update(editingId.value, form.value)
      toast.success('Rol yangilandi')
    } else {
      await rolesApi.create(form.value)
      toast.success('Rol yaratildi')
    }
    openForm.value = false
    await load()
  } catch (err) {
    toast.error(getErrorMessage(err))
  }
}

async function remove(role: Role) {
  if (!confirm(`"${role.name}" rolini o'chirishni tasdiqlaysizmi?`)) return
  try {
    await rolesApi.delete(role.id)
    toast.success("O'chirildi")
    await load()
  } catch (err) {
    toast.error(getErrorMessage(err))
  }
}

function togglePerm(permId: string) {
  const i = form.value.permissionIds.indexOf(permId)
  if (i > -1) form.value.permissionIds.splice(i, 1)
  else form.value.permissionIds.push(permId)
}

onMounted(load)
</script>

<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Rollar</h1>
        <p class="text-sm text-slate-500">Rollar va ruxsatlarni boshqarish</p>
      </div>
      <button class="btn-primary" @click="openNew">+ Yangi rol</button>
    </div>

    <LoadingSpinner v-if="loading" label="Yuklanmoqda..." />
    <EmptyState v-else-if="!items.length" icon="🔐" title="Rollar mavjud emas" />

    <div v-else class="grid gap-4 md:grid-cols-2">
      <div v-for="r in items" :key="r.id" class="card p-5">
        <div class="mb-2 flex items-start justify-between">
          <div>
            <h3 class="font-semibold">{{ r.name }}</h3>
            <p v-if="r.description" class="text-xs text-slate-500">{{ r.description }}</p>
          </div>
          <div class="flex gap-1">
            <button class="btn-ghost text-xs" @click="openEdit(r)">✎</button>
            <button class="btn-ghost text-xs text-rose-600" @click="remove(r)">🗑</button>
          </div>
        </div>
        <div class="mt-3 flex flex-wrap gap-1">
          <span v-for="p in r.permissions" :key="p" class="badge bg-slate-100 text-slate-700 text-xs">
            {{ p }}
          </span>
          <span v-if="!r.permissions.length" class="text-xs text-slate-400">Ruxsatlar yo'q</span>
        </div>
      </div>
    </div>

    <AppModal v-model="openForm" :title="editingId ? 'Rolni tahrirlash' : 'Yangi rol'" size="xl">
      <div class="space-y-4">
        <div>
          <label class="label">Nomi *</label>
          <input v-model="form.name" class="input" />
        </div>
        <div>
          <label class="label">Tavsif</label>
          <textarea v-model="form.description" class="input" rows="2" />
        </div>
        <div>
          <label class="label">Ruxsatlar ({{ form.permissionIds.length }} tanlangan)</label>
          <div class="max-h-80 overflow-y-auto rounded-xl border border-slate-200 p-3">
            <div class="grid gap-2 sm:grid-cols-2">
              <label
                v-for="p in permissions"
                :key="p.id"
                class="flex cursor-pointer items-center gap-2 rounded-md p-2 text-sm hover:bg-slate-50"
                :class="form.permissionIds.includes(p.id) ? 'bg-brand-50' : ''"
              >
                <input
                  type="checkbox"
                  :checked="form.permissionIds.includes(p.id)"
                  @change="togglePerm(p.id)"
                />
                <div>
                  <div class="font-medium">{{ p.name }}</div>
                  <div class="font-mono text-xs text-slate-500">{{ p.code }}</div>
                </div>
              </label>
            </div>
          </div>
        </div>
      </div>
      <div class="mt-5 flex justify-end gap-2">
        <button class="btn-secondary" @click="openForm = false">Bekor</button>
        <button class="btn-primary" @click="save">Saqlash</button>
      </div>
    </AppModal>
  </div>
</template>
