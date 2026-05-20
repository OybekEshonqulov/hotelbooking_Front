<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { publicApi } from '@/api/public'
import {
  TenantType,
  type AvailableBed,
  type AvailableRoom,
  type PublicPropertyDetails,
} from '@/types'
import {
  daysBetween,
  formatCurrency,
  formatDate,
  getErrorMessage,
  tenantTypeLabel,
  toIsoDate,
  resolveMediaUrl,
} from '@/utils/format'
import { buildGoogleMapsDirectionUrl, buildMapEmbedUrl, buildYandexMapsDirectionUrl, hasValidCoordinates } from '@/utils/map'
import { useToastStore } from '@/stores/toast'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import AppModal from '@/components/ui/AppModal.vue'

const props = defineProps<{ id: string }>()

const route = useRoute()
const router = useRouter()
const toast = useToastStore()

const loading = ref(true)
const property = ref<PublicPropertyDetails | null>(null)
const selectedImage = ref(0)

const checkIn = ref<string>((route.query.checkIn as string) || toIsoDate(new Date()))
const checkOut = ref<string>((route.query.checkOut as string) || toIsoDate(new Date(Date.now() + 86400000)))
const availableRooms = ref<AvailableRoom[]>([])
const availableBeds = ref<AvailableBed[]>([])
const availLoading = ref(false)

const selectedRoomIds = ref<string[]>([])
const selectedBedIds = ref<string[]>([])

const bookingOpen = ref(false)
const booking = ref({
  guestFirstName: '',
  guestLastName: '',
  guestPhoneNumber: '',
  guestEmail: '',
  passportNumber: '',
  nationality: '',
  adultsCount: 1,
  childrenCount: 0,
  notes: '',
})
const submitting = ref(false)

const nights = computed(() => daysBetween(checkIn.value, checkOut.value))
const hasCoordinates = computed(() => hasValidCoordinates(property.value?.latitude, property.value?.longitude))
const mapEmbedUrl = computed(() => (hasCoordinates.value ? buildMapEmbedUrl(property.value!.latitude!, property.value!.longitude!, 15) : ''))
const googleRouteUrl = computed(() => (hasCoordinates.value ? buildGoogleMapsDirectionUrl(property.value!.latitude!, property.value!.longitude!) : ''))
const yandexRouteUrl = computed(() => (hasCoordinates.value ? buildYandexMapsDirectionUrl(property.value!.latitude!, property.value!.longitude!) : ''))

const totalPrice = computed(() => {
  const roomsTotal = availableRooms.value
    .filter((r) => selectedRoomIds.value.includes(r.roomId))
    .reduce((sum, r) => sum + r.basePrice, 0)
  const bedsTotal = availableBeds.value
    .filter((b) => selectedBedIds.value.includes(b.bedId))
    .reduce((sum, b) => sum + (b.bedPrice ?? 0), 0)
  return (roomsTotal + bedsTotal) * nights.value
})

async function loadProperty() {
  loading.value = true
  try {
    property.value = await publicApi.getPropertyById(props.id)
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    loading.value = false
  }
}

async function checkAvailability() {
  if (!checkIn.value || !checkOut.value) return
  if (new Date(checkOut.value) <= new Date(checkIn.value)) {
    toast.warning("Ketish sanasi kelish sanasidan keyin bo'lishi kerak")
    return
  }
  availLoading.value = true
  selectedRoomIds.value = []
  selectedBedIds.value = []
  try {
    if (property.value?.type === TenantType.Hotel) {
      availableRooms.value = await publicApi.getAvailableRooms({
        propertyId: props.id,
        checkInDate: checkIn.value,
        checkOutDate: checkOut.value,
      })
      availableBeds.value = []
    } else {
      availableBeds.value = await publicApi.getAvailableBeds({
        propertyId: props.id,
        checkInDate: checkIn.value,
        checkOutDate: checkOut.value,
      })
      availableRooms.value = []
    }
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    availLoading.value = false
  }
}

function toggleRoom(id: string) {
  const i = selectedRoomIds.value.indexOf(id)
  if (i > -1) selectedRoomIds.value.splice(i, 1)
  else selectedRoomIds.value.push(id)
}
function toggleBed(id: string) {
  const i = selectedBedIds.value.indexOf(id)
  if (i > -1) selectedBedIds.value.splice(i, 1)
  else selectedBedIds.value.push(id)
}

function openBooking() {
  if (!selectedRoomIds.value.length && !selectedBedIds.value.length) {
    toast.warning('Kamida bitta xona yoki joy tanlang')
    return
  }
  bookingOpen.value = true
}

async function submitBooking() {
  if (!booking.value.guestFirstName || !booking.value.guestLastName) {
    toast.warning("Ism va familiyani to'liq kiriting")
    return
  }
  submitting.value = true
  try {
    const res = await publicApi.createReservation({
      propertyId: props.id,
      guestFirstName: booking.value.guestFirstName,
      guestLastName: booking.value.guestLastName,
      guestPhoneNumber: booking.value.guestPhoneNumber || undefined,
      guestEmail: booking.value.guestEmail || undefined,
      passportNumber: booking.value.passportNumber || undefined,
      nationality: booking.value.nationality || undefined,
      checkInDate: checkIn.value,
      checkOutDate: checkOut.value,
      adultsCount: booking.value.adultsCount,
      childrenCount: booking.value.childrenCount,
      notes: booking.value.notes || undefined,
      items: [
        ...selectedRoomIds.value.map((roomId) => ({ roomId })),
        ...selectedBedIds.value.map((bedId) => ({ bedId })),
      ],
    })
    toast.success('Bron muvaffaqiyatli yaratildi!')
    bookingOpen.value = false
    router.push({
      name: 'booking-success',
      query: { number: res.reservationNumber, id: res.reservationId },
    })
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  await loadProperty()
  await checkAvailability()
})
</script>

<template>
  <LoadingSpinner v-if="loading" label="Yuklanmoqda..." size="lg" />

  <div v-else-if="property" class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    <section class="hero-surface mb-8 p-6 sm:p-8">
      <div class="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
        <div class="max-w-3xl">
          <div class="mb-3 flex flex-wrap items-center gap-2">
            <span class="badge">{{ tenantTypeLabel[property.type] }}</span>
            <span v-if="property.avgRating" class="badge">★ {{ property.avgRating.toFixed(1) }} · {{ property.reviewCount }} reviews</span>
            <span v-if="hasCoordinates" class="badge">Live location</span>
          </div>
          <h1 class="font-display text-4xl text-slate-900 dark:text-slate-50 sm:text-5xl">{{ property.name }}</h1>
          <p class="mt-4 max-w-2xl text-sm leading-7 text-slate-500 dark:text-slate-400">{{ property.description || 'Premium stay with polished presentation and booking flow.' }}</p>
          <p class="mt-3 text-sm text-slate-500 dark:text-slate-400">📍 {{ property.address || '—' }}, {{ property.city }}, {{ property.country }}</p>
        </div>

        <div class="grid gap-3 sm:grid-cols-2 xl:min-w-[320px]">
          <div class="metric-card">
            <div class="text-[11px] uppercase tracking-[0.24em] text-slate-400">Contact</div>
            <div class="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">{{ property.phoneNumber || '—' }}</div>
          </div>
          <div class="metric-card">
            <div class="text-[11px] uppercase tracking-[0.24em] text-slate-400">Email</div>
            <div class="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">{{ property.email || '—' }}</div>
          </div>
        </div>
      </div>
    </section>

    <div class="grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
      <div class="space-y-8">
        <div class="grid gap-3 lg:grid-cols-[1.4fr_0.6fr]">
          <div class="card overflow-hidden p-0">
            <div v-if="property.images?.length" class="relative">
              <img :src="resolveMediaUrl(property.images[selectedImage]?.filePath)" :alt="property.name" class="aspect-[16/10] w-full object-cover" />
              <div class="absolute left-4 top-4 badge">Top rated</div>
            </div>
            <div v-else class="flex aspect-[16/10] items-center justify-center bg-gradient-to-br from-brand-100 to-brand-300/30 text-7xl text-brand-700 dark:from-brand-500/10 dark:to-brand-300/10 dark:text-brand-200">🏨</div>
          </div>

          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
            <button
              v-for="(img, i) in property.images?.slice(0, 4) || []"
              :key="img.id"
              type="button"
              class="card overflow-hidden p-0 transition"
              :class="selectedImage === i ? 'ring-2 ring-brand-300 dark:ring-brand-300/30' : ''"
              @click="selectedImage = i"
            >
              <img :src="resolveMediaUrl(img.filePath)" class="aspect-square w-full object-cover" />
            </button>
            <div v-if="!(property.images?.length)" class="metric-card col-span-2 flex items-center justify-center text-sm text-slate-500 dark:text-slate-400 sm:col-span-4 lg:col-span-2">No gallery images</div>
          </div>
        </div>

        <section class="card p-6 sm:p-7">
          <div class="mb-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div class="section-kicker">Overview</div>
              <h2 class="font-display mt-2 text-3xl text-slate-900 dark:text-slate-50">Property experience</h2>
            </div>
            <div class="flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span class="badge">Overview</span>
              <span class="badge">Rooms</span>
              <span class="badge">Reviews</span>
              <span class="badge">Location</span>
            </div>
          </div>

          <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div class="metric-card">
              <div class="text-[11px] uppercase tracking-[0.24em] text-slate-400">Check-in</div>
              <div class="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-50">2:00 PM</div>
            </div>
            <div class="metric-card">
              <div class="text-[11px] uppercase tracking-[0.24em] text-slate-400">Check-out</div>
              <div class="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-50">12:00 PM</div>
            </div>
            <div class="metric-card">
              <div class="text-[11px] uppercase tracking-[0.24em] text-slate-400">Stay type</div>
              <div class="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-50">{{ tenantTypeLabel[property.type] }}</div>
            </div>
            <div class="metric-card">
              <div class="text-[11px] uppercase tracking-[0.24em] text-slate-400">Availability</div>
              <div class="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-50">{{ property.type === TenantType.Hotel ? availableRooms.length : availableBeds.length }} options</div>
            </div>
          </div>

          <div class="mt-6 text-sm leading-7 text-slate-600 dark:text-slate-300">{{ property.description || 'Tavsif mavjud emas' }}</div>
        </section>

        <section v-if="property.roomTypes?.length" class="card p-6 sm:p-7">
          <div class="section-kicker">Inventory</div>
          <h2 class="font-display mt-2 text-3xl text-slate-900 dark:text-slate-50">Room types</h2>
          <div class="mt-5 grid gap-4 md:grid-cols-2">
            <div v-for="rt in property.roomTypes" :key="rt.id" class="metric-card">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <div class="text-lg font-semibold text-slate-900 dark:text-slate-50">{{ rt.name }}</div>
                  <div class="mt-1 text-xs uppercase tracking-[0.22em] text-slate-400">Room category</div>
                </div>
                <div class="text-right">
                  <div class="text-[11px] uppercase tracking-[0.22em] text-slate-400">From</div>
                  <div class="mt-1 text-lg font-semibold text-brand-700 dark:text-brand-300">{{ formatCurrency(rt.basePrice) }}</div>
                </div>
              </div>
              <div class="mt-4 grid grid-cols-3 gap-3 text-sm">
                <div class="rounded-2xl bg-brand-50/70 p-3 text-center dark:bg-brand-500/10"><div class="text-xs text-slate-400">Capacity</div><div class="mt-1 font-semibold text-slate-900 dark:text-slate-100">{{ rt.capacity }}</div></div>
                <div class="rounded-2xl bg-brand-50/70 p-3 text-center dark:bg-brand-500/10"><div class="text-xs text-slate-400">Rooms</div><div class="mt-1 font-semibold text-slate-900 dark:text-slate-100">{{ rt.roomsCount }}</div></div>
                <div class="rounded-2xl bg-brand-50/70 p-3 text-center dark:bg-brand-500/10"><div class="text-xs text-slate-400">Beds</div><div class="mt-1 font-semibold text-slate-900 dark:text-slate-100">{{ rt.bedsCount }}</div></div>
              </div>
            </div>
          </div>
        </section>

        <section v-if="hasCoordinates" class="card overflow-hidden p-0">
          <div class="flex flex-col gap-4 border-b border-brand-100/70 p-6 dark:border-brand-300/10 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div class="section-kicker">Location</div>
              <h2 class="font-display mt-2 text-3xl text-slate-900 dark:text-slate-50">Location & route</h2>
              <p class="mt-2 text-sm leading-7 text-slate-500 dark:text-slate-400">View the exact property location and open directions in one click.</p>
            </div>
            <div class="flex flex-wrap gap-2">
              <a :href="googleRouteUrl" target="_blank" rel="noreferrer" class="btn-primary">Google Maps</a>
              <a :href="yandexRouteUrl" target="_blank" rel="noreferrer" class="btn-secondary">Yandex Maps</a>
            </div>
          </div>
          <iframe :src="mapEmbedUrl" class="h-[320px] w-full border-0" loading="lazy" referrerpolicy="no-referrer-when-downgrade" />
        </section>

        <section v-if="property.reviews?.length" class="card p-6 sm:p-7">
          <div class="section-kicker">Guest feedback</div>
          <h2 class="font-display mt-2 text-3xl text-slate-900 dark:text-slate-50">Reviews ({{ property.reviews.length }})</h2>
          <div class="mt-5 space-y-4">
            <div v-for="r in property.reviews" :key="r.id" class="metric-card">
              <div class="mb-2 flex items-center justify-between gap-3">
                <span class="font-semibold text-slate-900 dark:text-slate-100">{{ r.userFullName }}</span>
                <span class="badge">★ {{ r.rating }}</span>
              </div>
              <p v-if="r.comment" class="text-sm leading-7 text-slate-700 dark:text-slate-300">{{ r.comment }}</p>
              <div class="mt-2 text-xs text-slate-400">{{ formatDate(r.createdAtUtc) }}</div>
            </div>
          </div>
        </section>
      </div>

      <aside class="space-y-4 xl:sticky xl:top-24 xl:self-start">
        <div class="card overflow-hidden p-0">
          <div class="bg-gradient-to-r from-[#0b1320] via-[#142033] to-[#1d2d47] px-6 py-6 text-white">
            <div class="text-[11px] uppercase tracking-[0.34em] text-brand-200">Booking engine</div>
            <h3 class="font-display mt-3 text-3xl">Reserve your stay</h3>
            <p class="mt-2 text-sm text-white/70">Choose dates and select available rooms or beds without changing the backend flow.</p>
          </div>

          <div class="p-5">
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label class="label">Kelish</label>
                <input v-model="checkIn" type="date" class="input text-xs" />
              </div>
              <div>
                <label class="label">Ketish</label>
                <input v-model="checkOut" type="date" class="input text-xs" />
              </div>
            </div>
            <button class="btn-secondary mt-3 w-full justify-center" :disabled="availLoading" @click="checkAvailability">
              {{ availLoading ? 'Tekshirilmoqda...' : "Bo'sh joylarni ko'rish" }}
            </button>

            <div class="mt-5 rounded-[24px] border border-brand-100/70 bg-brand-50/60 p-4 dark:border-brand-300/12 dark:bg-brand-500/10">
              <div class="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
                <span>{{ formatDate(checkIn) }}</span>
                <span>{{ formatDate(checkOut) }}</span>
              </div>
              <div class="mt-2 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
                <span>{{ nights }} kecha</span>
                <span>{{ property.type === TenantType.Hotel ? availableRooms.length : availableBeds.length }} options</span>
              </div>
            </div>

            <div v-if="property.type === TenantType.Hotel" class="mt-5">
              <div class="mb-3 text-sm font-bold text-slate-900 dark:text-slate-100">Bo'sh xonalar</div>
              <LoadingSpinner v-if="availLoading" size="sm" />
              <div v-else-if="!availableRooms.length" class="rounded-2xl bg-slate-50 px-4 py-3 text-xs text-slate-500 dark:bg-night-850 dark:text-slate-400">Bo'sh xona yo'q</div>
              <div v-else class="max-h-80 space-y-3 overflow-y-auto pr-1">
                <label v-for="r in availableRooms" :key="r.roomId" class="block cursor-pointer rounded-[24px] border p-4 transition" :class="selectedRoomIds.includes(r.roomId) ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-brand-100/70 hover:bg-brand-50/70 dark:border-brand-300/10 dark:hover:bg-white/5'">
                  <div class="flex items-start gap-3">
                    <input type="checkbox" :checked="selectedRoomIds.includes(r.roomId)" class="mt-1" @change="toggleRoom(r.roomId)" />
                    <div class="flex-1">
                      <div class="flex items-start justify-between gap-3">
                        <div>
                          <div class="font-semibold text-slate-900 dark:text-slate-100">№{{ r.roomNumber }} · {{ r.roomTypeName }}</div>
                          <div class="mt-1 text-xs text-slate-500 dark:text-slate-400">{{ r.capacity }} kishi uchun</div>
                        </div>
                        <div class="text-right text-sm font-semibold text-brand-700 dark:text-brand-300">{{ formatCurrency(r.basePrice) }}</div>
                      </div>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <div v-else class="mt-5">
              <div class="mb-3 text-sm font-bold text-slate-900 dark:text-slate-100">Bo'sh joylar</div>
              <LoadingSpinner v-if="availLoading" size="sm" />
              <div v-else-if="!availableBeds.length" class="rounded-2xl bg-slate-50 px-4 py-3 text-xs text-slate-500 dark:bg-night-850 dark:text-slate-400">Bo'sh joy yo'q</div>
              <div v-else class="max-h-80 space-y-3 overflow-y-auto pr-1">
                <label v-for="b in availableBeds" :key="b.bedId" class="block cursor-pointer rounded-[24px] border p-4 transition" :class="selectedBedIds.includes(b.bedId) ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10' : 'border-brand-100/70 hover:bg-brand-50/70 dark:border-brand-300/10 dark:hover:bg-white/5'">
                  <div class="flex items-start gap-3">
                    <input type="checkbox" :checked="selectedBedIds.includes(b.bedId)" class="mt-1" @change="toggleBed(b.bedId)" />
                    <div class="flex-1">
                      <div class="flex items-start justify-between gap-3">
                        <div>
                          <div class="font-semibold text-slate-900 dark:text-slate-100">{{ b.bedCode }}</div>
                          <div class="mt-1 text-xs text-slate-500 dark:text-slate-400">Xona №{{ b.roomNumber }} · {{ b.roomTypeName }}</div>
                        </div>
                        <div class="text-right text-sm font-semibold text-brand-700 dark:text-brand-300">{{ b.bedPrice ? formatCurrency(b.bedPrice) : '—' }}</div>
                      </div>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <div v-if="totalPrice > 0" class="mt-5 rounded-[24px] bg-slate-950 px-5 py-4 text-white dark:bg-black/30">
              <div class="flex items-center justify-between text-sm text-white/70">
                <span>{{ nights }} ta kechasi</span>
                <span>{{ formatDate(checkIn) }} → {{ formatDate(checkOut) }}</span>
              </div>
              <div class="mt-3 flex items-center justify-between text-xl font-semibold">
                <span>Jami</span>
                <span class="text-brand-200">{{ formatCurrency(totalPrice) }}</span>
              </div>
              <button class="btn-primary mt-4 w-full justify-center" @click="openBooking">Bron qilish</button>
            </div>
          </div>
        </div>
      </aside>
    </div>

    <AppModal v-model="bookingOpen" title="Bron rasmiylashtirish" size="lg">
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label class="label">Ism *</label>
          <input v-model="booking.guestFirstName" class="input !text-slate-950" required />
        </div>
        <div>
          <label class="label">Familiya *</label>
          <input v-model="booking.guestLastName" class="input" required />
        </div>
        <div>
          <label class="label">Telefon</label>
          <input v-model="booking.guestPhoneNumber" class="input" placeholder="+998 90 123 45 67" />
        </div>
        <div>
          <label class="label">Email</label>
          <input v-model="booking.guestEmail" type="email" class="input" />
        </div>
        <div>
          <label class="label">Pasport raqami</label>
          <input v-model="booking.passportNumber" class="input" />
        </div>
        <div>
          <label class="label">Millati</label>
          <input v-model="booking.nationality" class="input" />
        </div>
        <div>
          <label class="label">Kattalar soni</label>
          <input v-model.number="booking.adultsCount" type="number" min="1" class="input" />
        </div>
        <div>
          <label class="label">Bolalar soni</label>
          <input v-model.number="booking.childrenCount" type="number" min="0" class="input" />
        </div>
        <div class="md:col-span-2">
          <label class="label">Izoh</label>
          <textarea v-model="booking.notes" class="input min-h-[110px]" rows="2" />
        </div>
      </div>

      <div class="mt-5 rounded-[24px] bg-brand-50/70 p-4 dark:bg-brand-500/10">
        <div class="flex items-center justify-between text-sm">
          <span>Sana:</span>
          <span class="font-medium">{{ formatDate(checkIn) }} → {{ formatDate(checkOut) }}</span>
        </div>
        <div class="mt-1 flex items-center justify-between text-sm">
          <span>Kechasi:</span>
          <span class="font-medium">{{ nights }}</span>
        </div>
        <div class="mt-2 flex items-center justify-between border-t border-brand-200/70 pt-2 text-base dark:border-brand-300/12">
          <span class="font-semibold">Jami:</span>
          <span class="font-semibold text-brand-700 dark:text-brand-300">{{ formatCurrency(totalPrice) }}</span>
        </div>
      </div>

      <div class="mt-5 flex justify-end gap-2">
        <button class="btn-secondary" @click="bookingOpen = false">Bekor qilish</button>
        <button class="btn-primary" :disabled="submitting" @click="submitBooking">{{ submitting ? 'Yuborilmoqda...' : 'Tasdiqlash' }}</button>
      </div>
    </AppModal>
  </div>
</template>
