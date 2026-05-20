<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { bedsApi, mediaApi, propertiesApi, roomTypesApi, roomsApi } from '@/api/admin'
import type {
  Bed,
  CreateBedRequest,
  CreateRoomRequest,
  CreateRoomTypeRequest,
  Image,
  Property,
  Room,
  RoomType,
} from '@/types'
import { formatCurrency, getErrorMessage, resolveMediaUrl } from '@/utils/format'
import { buildGoogleMapsDirectionUrl, buildMapEmbedUrl, buildYandexMapsDirectionUrl, hasValidCoordinates } from '@/utils/map'
import { useToastStore } from '@/stores/toast'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import AppModal from '@/components/ui/AppModal.vue'

const props = defineProps<{ id: string }>()
const toast = useToastStore()

const loading = ref(true)
const property = ref<Property | null>(null)
const roomTypes = ref<RoomType[]>([])
const rooms = ref<Room[]>([])
const beds = ref<Bed[]>([])
const images = ref<Image[]>([])
const selectedRoomId = ref<string | null>(null)
const activeTab = ref<'types' | 'rooms' | 'beds' | 'images'>('types')

// Modals
const openRoomType = ref(false)
const openRoom = ref(false)
const openBed = ref(false)
const uploadOpen = ref(false)

const rtForm = ref<CreateRoomTypeRequest>({ propertyId: props.id, name: '', capacity: 2, basePrice: 0 })
const roomForm = ref<CreateRoomRequest>({
  propertyId: props.id,
  roomTypeId: '',
  number: '',
  floor: 1,
})
const bedForm = ref<CreateBedRequest>({ roomId: '', bedCode: '', bedPrice: undefined })
const fileToUpload = ref<File | null>(null)
const isMainImage = ref(false)


const hasCoordinates = computed(() => hasValidCoordinates(property.value?.latitude, property.value?.longitude))
const mapEmbedUrl = computed(() =>
  hasCoordinates.value ? buildMapEmbedUrl(property.value!.latitude!, property.value!.longitude!) : '',
)
const googleRouteUrl = computed(() =>
  hasCoordinates.value ? buildGoogleMapsDirectionUrl(property.value!.latitude!, property.value!.longitude!) : '',
)
const yandexRouteUrl = computed(() =>
  hasCoordinates.value ? buildYandexMapsDirectionUrl(property.value!.latitude!, property.value!.longitude!) : '',
)

async function loadAll() {
  loading.value = true
  try {
    const [all, rts, rms, imgs] = await Promise.all([
      propertiesApi.getAccessible(),
      roomTypesApi.getByProperty(props.id),
      roomsApi.getByProperty(props.id),
      mediaApi.getPropertyImages(props.id),
    ])
    property.value = all.find((p) => p.id === props.id) ?? null
    roomTypes.value = rts
    rooms.value = rms
    images.value = imgs
    if (rms.length) {
      selectedRoomId.value = rms[0].id
      await loadBeds()
    }
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    loading.value = false
  }
}

async function loadBeds() {
  if (!selectedRoomId.value) return
  try {
    beds.value = await bedsApi.getByRoom(selectedRoomId.value)
  } catch (err) {
    toast.error(getErrorMessage(err))
  }
}

async function createRoomType() {
  if (!rtForm.value.name) return toast.warning('Nomini kiriting')
  try {
    await roomTypesApi.create(rtForm.value)
    toast.success('Xona turi yaratildi')
    openRoomType.value = false
    rtForm.value = { propertyId: props.id, name: '', capacity: 2, basePrice: 0 }
    roomTypes.value = await roomTypesApi.getByProperty(props.id)
  } catch (err) {
    toast.error(getErrorMessage(err))
  }
}

async function createRoom() {
  if (!roomForm.value.number || !roomForm.value.roomTypeId) return toast.warning("Barcha maydonlarni to'ldiring")
  try {
    await roomsApi.create(roomForm.value)
    toast.success('Xona yaratildi')
    openRoom.value = false
    roomForm.value = { propertyId: props.id, roomTypeId: '', number: '', floor: 1 }
    rooms.value = await roomsApi.getByProperty(props.id)
  } catch (err) {
    toast.error(getErrorMessage(err))
  }
}

async function createBed() {
  if (!bedForm.value.roomId || !bedForm.value.bedCode) return toast.warning("Maydonlarni to'ldiring")
  try {
    await bedsApi.create(bedForm.value)
    toast.success('Joy yaratildi')
    openBed.value = false
    bedForm.value = { roomId: '', bedCode: '', bedPrice: undefined }
    await loadBeds()
  } catch (err) {
    toast.error(getErrorMessage(err))
  }
}

async function uploadImage() {
  if (!fileToUpload.value) return toast.warning('Faylni tanlang')
  try {
    await mediaApi.uploadPropertyImage(props.id, fileToUpload.value, isMainImage.value)
    toast.success('Rasm yuklandi')
    uploadOpen.value = false
    fileToUpload.value = null
    isMainImage.value = false
    images.value = await mediaApi.getPropertyImages(props.id)
  } catch (err) {
    toast.error(getErrorMessage(err))
  }
}

async function togglePublishRt(rt: RoomType) {
  try {
    await roomTypesApi.publish(rt.id, !rt.isPublished)
    rt.isPublished = !rt.isPublished
  } catch (err) {
    toast.error(getErrorMessage(err))
  }
}
async function togglePublishRoom(r: Room) {
  try {
    await roomsApi.publish(r.id, !r.isPublished)
    r.isPublished = !r.isPublished
  } catch (err) {
    toast.error(getErrorMessage(err))
  }
}
async function togglePublishBed(b: Bed) {
  try {
    await bedsApi.publish(b.id, !b.isPublished)
    b.isPublished = !b.isPublished
  } catch (err) {
    toast.error(getErrorMessage(err))
  }
}

function onFile(e: Event) {
  const target = e.target as HTMLInputElement
  fileToUpload.value = target.files?.[0] || null
}

onMounted(loadAll)
</script>

<template>
  <LoadingSpinner v-if="loading" label="Yuklanmoqda..." />

  <div v-else-if="property">
    <div class="mb-6 overflow-hidden rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
      <router-link :to="{ name: 'admin-properties' }" class="mb-3 inline-block text-sm text-slate-500 hover:text-brand-600">
        ← Orqaga
      </router-link>
      <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div class="mb-2 inline-flex rounded-full bg-brand-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">Property studio</div>
          <h1 class="text-3xl font-black text-slate-900 dark:text-slate-50">{{ property.name }}</h1>
          <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">📍 {{ property.address }}, {{ property.city }}</p>
        </div>
        <div v-if="hasCoordinates" class="flex flex-wrap gap-2">
          <a :href="googleRouteUrl" target="_blank" rel="noreferrer" class="btn-secondary">Google Maps</a>
          <a :href="yandexRouteUrl" target="_blank" rel="noreferrer" class="btn-secondary">Yandex Maps</a>
        </div>
      </div>
      <div v-if="hasCoordinates" class="mt-5 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
        <iframe :src="mapEmbedUrl" class="h-[220px] w-full border-0" loading="lazy" referrerpolicy="no-referrer-when-downgrade" />
      </div>
    </div>

    <!-- Tabs -->
    <div class="mb-6 border-b border-slate-200">
      <nav class="flex gap-1">
        <button
          v-for="tab in [
            { id: 'types', label: `Xona turlari (${roomTypes.length})` },
            { id: 'rooms', label: `Xonalar (${rooms.length})` },
            { id: 'beds', label: 'Joylar' },
            { id: 'images', label: `Rasmlar (${images.length})` },
          ]"
          :key="tab.id"
          class="border-b-2 px-4 py-3 text-sm font-medium transition"
          :class="
            activeTab === tab.id
              ? 'border-brand-600 text-brand-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          "
          @click="activeTab = tab.id as 'types' | 'rooms' | 'beds' | 'images'"
        >
          {{ tab.label }}
        </button>
      </nav>
    </div>

    <!-- Room types -->
    <section v-if="activeTab === 'types'">
      <div class="mb-4 flex justify-end">
        <button class="btn-primary" @click="openRoomType = true">+ Yangi tur</button>
      </div>
      <div v-if="!roomTypes.length" class="card p-8 text-center text-slate-500">Xona turi yo'q</div>
      <div v-else class="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <div v-for="rt in roomTypes" :key="rt.id" class="card p-4">
          <div class="mb-1 flex items-center justify-between">
            <h4 class="font-semibold">{{ rt.name }}</h4>
            <span class="badge" :class="rt.isPublished ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'">
              {{ rt.isPublished ? 'Faol' : 'Nofaol' }}
            </span>
          </div>
          <div class="text-xs text-slate-500">Sig'im: {{ rt.capacity }} kishi</div>
          <div class="mt-1 font-bold text-brand-700">{{ formatCurrency(rt.basePrice) }}/kecha</div>
          <button class="btn-ghost mt-2 text-xs" @click="togglePublishRt(rt)">
            {{ rt.isPublished ? 'Nofaol qilish' : 'Faollashtirish' }}
          </button>
        </div>
      </div>
    </section>

    <!-- Rooms -->
    <section v-if="activeTab === 'rooms'">
      <div class="mb-4 flex justify-end">
        <button class="btn-primary" :disabled="!roomTypes.length" @click="openRoom = true">+ Yangi xona</button>
      </div>
      <div v-if="!rooms.length" class="card p-8 text-center text-slate-500">
        Xonalar yo'q. Avval xona turini yarating.
      </div>
      <div v-else class="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200/60">
        <table class="w-full text-sm">
          <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th class="px-4 py-3 text-left">№</th>
              <th class="px-4 py-3 text-left">Qavat</th>
              <th class="px-4 py-3 text-left">Turi</th>
              <th class="px-4 py-3 text-left">Holati</th>
              <th class="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="r in rooms" :key="r.id" class="hover:bg-slate-50">
              <td class="px-4 py-3 font-semibold">№{{ r.number }}</td>
              <td class="px-4 py-3">{{ r.floor }}</td>
              <td class="px-4 py-3">
                {{ roomTypes.find((rt) => rt.id === r.roomTypeId)?.name || '—' }}
              </td>
              <td class="px-4 py-3">
                <span class="badge" :class="r.isPublished ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'">
                  {{ r.isPublished ? 'Faol' : 'Nofaol' }}
                </span>
              </td>
              <td class="px-4 py-3 text-right">
                <button class="btn-ghost text-xs" @click="togglePublishRoom(r)">
                  {{ r.isPublished ? 'Nofaol' : 'Faol' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Beds -->
    <section v-if="activeTab === 'beds'">
      <div class="mb-4 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <label class="text-sm text-slate-500">Xona:</label>
          <select v-model="selectedRoomId" class="input w-auto" @change="loadBeds">
            <option v-for="r in rooms" :key="r.id" :value="r.id">№{{ r.number }}</option>
          </select>
        </div>
        <button
          class="btn-primary"
          :disabled="!selectedRoomId"
          @click="() => { bedForm.roomId = selectedRoomId!; openBed = true }"
        >
          + Yangi joy
        </button>
      </div>
      <div v-if="!beds.length" class="card p-8 text-center text-slate-500">Bu xonada joylar yo'q</div>
      <div v-else class="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <div v-for="b in beds" :key="b.id" class="card p-4">
          <div class="mb-1 flex items-center justify-between">
            <h4 class="font-mono font-semibold">{{ b.bedCode }}</h4>
            <span class="badge" :class="b.isPublished ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'">
              {{ b.isPublished ? 'Faol' : 'Nofaol' }}
            </span>
          </div>
          <div v-if="b.bedPrice" class="mt-1 text-sm font-bold text-brand-700">
            {{ formatCurrency(b.bedPrice) }}/kecha
          </div>
          <button class="btn-ghost mt-2 text-xs" @click="togglePublishBed(b)">
            {{ b.isPublished ? 'Nofaol' : 'Faol' }}
          </button>
        </div>
      </div>
    </section>

    <!-- Images -->
    <section v-if="activeTab === 'images'">
      <div class="mb-4 flex justify-end">
        <button class="btn-primary" @click="uploadOpen = true">+ Rasm yuklash</button>
      </div>
      <div v-if="!images.length" class="card p-8 text-center text-slate-500">Rasmlar yo'q</div>
      <div v-else class="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        <div v-for="img in images" :key="img.id" class="relative">
<img :src="resolveMediaUrl(img.filePath)" :alt="img.fileName" class="aspect-square w-full rounded-xl object-cover" />
          <span v-if="img.isMain" class="absolute left-2 top-2 badge bg-brand-600 text-white">Asosiy</span>
        </div>
      </div>
    </section>

    <!-- Modals -->
    <AppModal v-model="openRoomType" title="Yangi xona turi">
      <div class="space-y-3">
        <div><label class="label">Nomi *</label><input v-model="rtForm.name" class="input" /></div>
        <div>
          <label class="label">Sig'imi (kishi)</label>
          <input v-model.number="rtForm.capacity" type="number" min="1" class="input" />
        </div>
        <div>
          <label class="label">Narx (UZS)</label>
          <input v-model.number="rtForm.basePrice" type="number" min="0" class="input" />
        </div>
      </div>
      <div class="mt-5 flex justify-end gap-2">
        <button class="btn-secondary" @click="openRoomType = false">Bekor</button>
        <button class="btn-primary" @click="createRoomType">Yaratish</button>
      </div>
    </AppModal>

    <AppModal v-model="openRoom" title="Yangi xona">
      <div class="space-y-3">
        <div>
          <label class="label">Xona turi *</label>
          <select v-model="roomForm.roomTypeId" class="input">
            <option value="">Tanlang</option>
            <option v-for="rt in roomTypes" :key="rt.id" :value="rt.id">{{ rt.name }}</option>
          </select>
        </div>
        <div><label class="label">Raqam *</label><input v-model="roomForm.number" class="input" /></div>
        <div><label class="label">Qavat</label><input v-model.number="roomForm.floor" type="number" class="input" /></div>
      </div>
      <div class="mt-5 flex justify-end gap-2">
        <button class="btn-secondary" @click="openRoom = false">Bekor</button>
        <button class="btn-primary" @click="createRoom">Yaratish</button>
      </div>
    </AppModal>

    <AppModal v-model="openBed" title="Yangi joy">
      <div class="space-y-3">
        <div><label class="label">Kod *</label><input v-model="bedForm.bedCode" class="input" placeholder="B1, B2..." /></div>
        <div>
          <label class="label">Narx (UZS)</label>
          <input v-model.number="bedForm.bedPrice" type="number" min="0" class="input" />
        </div>
      </div>
      <div class="mt-5 flex justify-end gap-2">
        <button class="btn-secondary" @click="openBed = false">Bekor</button>
        <button class="btn-primary" @click="createBed">Yaratish</button>
      </div>
    </AppModal>

    <AppModal v-model="uploadOpen" title="Rasm yuklash">
      <div class="space-y-3">
        <input type="file" accept="image/*" class="input" @change="onFile" />
        <label class="flex items-center gap-2 text-sm">
          <input v-model="isMainImage" type="checkbox" />
          Asosiy rasm sifatida
        </label>
      </div>
      <div class="mt-5 flex justify-end gap-2">
        <button class="btn-secondary" @click="uploadOpen = false">Bekor</button>
        <button class="btn-primary" @click="uploadImage">Yuklash</button>
      </div>
    </AppModal>
  </div>
</template>
