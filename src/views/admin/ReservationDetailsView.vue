<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { checkInOutApi, paymentsApi, reservationsApi } from '@/api/admin'
import {
  PaymentMethod,
  ReservationStatus,
  type CreatePaymentRequest,
  type Reservation,
} from '@/types'
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  getErrorMessage,
  paymentMethodLabel,
  reservationSourceLabel,
  reservationStatusColor,
  reservationStatusLabel,
} from '@/utils/format'
import { useToastStore } from '@/stores/toast'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import AppModal from '@/components/ui/AppModal.vue'

const props = defineProps<{ id: string }>()
const toast = useToastStore()

const loading = ref(true)
const reservation = ref<Reservation | null>(null)

const statusOpen = ref(false)
const newStatus = ref<ReservationStatus>(ReservationStatus.Confirmed)
const statusNotes = ref('')

const payOpen = ref(false)
const payForm = ref<CreatePaymentRequest>({
  reservationId: props.id,
  amount: 0,
  method: PaymentMethod.Cash,
  paidAtUtc: new Date().toISOString(),
  notes: '',
})

const dueAmount = computed(() =>
  reservation.value ? reservation.value.totalAmount - reservation.value.paidAmount : 0,
)

async function load() {
  loading.value = true
  try {
    reservation.value = await reservationsApi.getById(props.id)
    payForm.value.amount = reservation.value
      ? reservation.value.totalAmount - reservation.value.paidAmount
      : 0
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    loading.value = false
  }
}

async function changeStatus() {
  try {
    reservation.value = await reservationsApi.changeStatus(props.id, {
      status: newStatus.value,
      notes: statusNotes.value,
    })
    toast.success('Holat o\'zgartirildi')
    statusOpen.value = false
    statusNotes.value = ''
  } catch (err) {
    toast.error(getErrorMessage(err))
  }
}

async function doCheckIn() {
  try {
    await checkInOutApi.checkIn({ reservationId: props.id })
    toast.success('Check-in bajarildi')
    await load()
  } catch (err) {
    toast.error(getErrorMessage(err))
  }
}

async function doCheckOut() {
  try {
    await checkInOutApi.checkOut({ reservationId: props.id })
    toast.success('Check-out bajarildi')
    await load()
  } catch (err) {
    toast.error(getErrorMessage(err))
  }
}

async function addPayment() {
  if (payForm.value.amount <= 0) return toast.warning("Summani kiriting")
  try {
    await paymentsApi.create(payForm.value)
    toast.success("To'lov qo'shildi")
    payOpen.value = false
    await load()
  } catch (err) {
    toast.error(getErrorMessage(err))
  }
}

const statuses = [
  ReservationStatus.Pending,
  ReservationStatus.Confirmed,
  ReservationStatus.CheckedIn,
  ReservationStatus.CheckedOut,
  ReservationStatus.Cancelled,
  ReservationStatus.NoShow,
]
const methods = [PaymentMethod.Cash, PaymentMethod.Card, PaymentMethod.BankTransfer, PaymentMethod.Online]

onMounted(load)
</script>

<template>
  <LoadingSpinner v-if="loading" label="Yuklanmoqda..." />

  <div v-else-if="reservation">
    <router-link :to="{ name: 'admin-reservations' }" class="mb-2 inline-block text-sm text-slate-500 hover:text-brand-600">
      ← Bronlar
    </router-link>

    <div class="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <div class="mb-1 text-xs text-slate-500">Bron raqami</div>
        <h1 class="font-mono text-2xl font-bold text-slate-900">{{ reservation.reservationNumber }}</h1>
        <span class="badge mt-2" :class="reservationStatusColor[reservation.status]">
          {{ reservationStatusLabel[reservation.status] }}
        </span>
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          v-if="reservation.status === ReservationStatus.Confirmed"
          class="btn-primary"
          @click="doCheckIn"
        >
          Check-in
        </button>
        <button
          v-if="reservation.status === ReservationStatus.CheckedIn"
          class="btn-primary"
          @click="doCheckOut"
        >
          Check-out
        </button>
        <button class="btn-secondary" @click="statusOpen = true">Holatni o'zgartirish</button>
        <button class="btn-secondary" @click="payOpen = true">+ To'lov</button>
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-[1fr_380px]">
      <div class="space-y-6">
        <!-- Guest -->
        <section class="card p-6">
          <h2 class="mb-4 text-lg font-semibold">Mehmon</h2>
          <div class="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div class="text-xs text-slate-500">To'liq ism</div>
              <div class="font-medium">{{ reservation.guestFullName }}</div>
            </div>
            <div>
              <div class="text-xs text-slate-500">Mehmonlar soni</div>
              <div class="font-medium">
                {{ reservation.adultsCount }} kattalar, {{ reservation.childrenCount }} bolalar
              </div>
            </div>
          </div>
        </section>

        <!-- Stay -->
        <section class="card p-6">
          <h2 class="mb-4 text-lg font-semibold">Yashash</h2>
          <div class="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div class="text-xs text-slate-500">Obyekt</div>
              <div class="font-medium">{{ reservation.propertyName }}</div>
            </div>
            <div>
              <div class="text-xs text-slate-500">Manba</div>
              <div class="font-medium">{{ reservationSourceLabel[reservation.source] }}</div>
            </div>
            <div>
              <div class="text-xs text-slate-500">Kelish</div>
              <div class="font-medium">{{ formatDate(reservation.checkInDate) }}</div>
            </div>
            <div>
              <div class="text-xs text-slate-500">Ketish</div>
              <div class="font-medium">{{ formatDate(reservation.checkOutDate) }}</div>
            </div>
          </div>
          <div v-if="reservation.notes" class="mt-4 border-t border-slate-100 pt-4">
            <div class="mb-1 text-xs text-slate-500">Izoh</div>
            <p class="text-sm">{{ reservation.notes }}</p>
          </div>
        </section>
      </div>

      <!-- Finance -->
      <aside class="card h-fit p-6">
        <h2 class="mb-4 text-lg font-semibold">Moliya</h2>
        <div class="space-y-3 text-sm">
          <div class="flex justify-between">
            <span class="text-slate-500">Jami summa</span>
            <span class="font-semibold">
              {{ formatCurrency(reservation.totalAmount, reservation.currencyCode) }}
            </span>
          </div>
          <div class="flex justify-between">
            <span class="text-slate-500">To'langan</span>
            <span class="font-semibold text-emerald-700">
              {{ formatCurrency(reservation.paidAmount, reservation.currencyCode) }}
            </span>
          </div>
          <div class="flex justify-between border-t border-slate-200 pt-3">
            <span class="font-semibold">Qolgan</span>
            <span class="text-lg font-bold" :class="dueAmount > 0 ? 'text-rose-700' : 'text-emerald-700'">
              {{ formatCurrency(dueAmount, reservation.currencyCode) }}
            </span>
          </div>
        </div>
      </aside>
    </div>

    <!-- Status modal -->
    <AppModal v-model="statusOpen" title="Holat o'zgartirish">
      <div class="space-y-3">
        <div>
          <label class="label">Yangi holat</label>
          <select v-model.number="newStatus" class="input">
            <option v-for="s in statuses" :key="s" :value="s">{{ reservationStatusLabel[s] }}</option>
          </select>
        </div>
        <div>
          <label class="label">Izoh</label>
          <textarea v-model="statusNotes" class="input" rows="2" />
        </div>
      </div>
      <div class="mt-5 flex justify-end gap-2">
        <button class="btn-secondary" @click="statusOpen = false">Bekor</button>
        <button class="btn-primary" @click="changeStatus">Saqlash</button>
      </div>
    </AppModal>

    <!-- Payment modal -->
    <AppModal v-model="payOpen" title="To'lov qo'shish">
      <div class="space-y-3">
        <div>
          <label class="label">Summa *</label>
          <input v-model.number="payForm.amount" type="number" min="0" class="input" />
        </div>
        <div>
          <label class="label">Usul</label>
          <select v-model.number="payForm.method" class="input">
            <option v-for="m in methods" :key="m" :value="m">{{ paymentMethodLabel[m] }}</option>
          </select>
        </div>
        <div>
          <label class="label">Tranzaksiya ID</label>
          <input v-model="payForm.transactionId" class="input" />
        </div>
        <div>
          <label class="label">Izoh</label>
          <textarea v-model="payForm.notes" class="input" rows="2" />
        </div>
      </div>
      <div class="mt-5 flex justify-end gap-2">
        <button class="btn-secondary" @click="payOpen = false">Bekor</button>
        <button class="btn-primary" @click="addPayment">Saqlash</button>
      </div>
    </AppModal>
  </div>
</template>
