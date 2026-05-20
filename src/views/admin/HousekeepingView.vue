<template>
  <div class="hk-root">
    <!-- Header -->
    <div class="hk-header">
      <div class="hk-title-block">
        <div class="hk-icon">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        </div>
        <div>
          <h1 class="hk-title">Housekeeping</h1>
          <p class="hk-sub">Xonalar holati va bronlari</p>
        </div>
      </div>
      <transition name="pills-fade">
        <div v-if="rooms.length" class="hk-pills">
          <div v-for="s in statusSummary" :key="s.key" class="hk-pill" :class="'pill-' + s.key">
            <span class="pill-dot" :class="'dot-' + s.key"></span>
            <span class="pill-count">{{ s.count }}</span>
            <span class="pill-label">{{ s.label }}</span>
          </div>
        </div>
      </transition>
    </div>

    <!-- Property selector -->
    <div class="hk-selector-wrap">
      <label class="sel-label">Obyekt</label>
      <div class="sel-inner">
        <svg class="sel-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
        <select v-model="selectedProperty" class="hk-select">
          <option :value="null">— Tanlang —</option>
          <option v-for="p in properties" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select>
      </div>
    </div>

    <transition name="fade">
      <div v-if="loading" class="hk-loading">
        <div class="hk-spinner"></div>
        <span>Yuklanmoqda...</span>
      </div>
    </transition>

    <transition name="fade">
      <div v-if="!loading && selectedProperty && !rooms.length" class="hk-empty">
        <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" class="hk-empty-icon"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
        <p>Bu obyekt uchun xonalar topilmadi</p>
      </div>
    </transition>

    <transition name="slide-up">
      <div v-if="!loading && rooms.length" class="hk-grid">
        <!-- LEFT: Rooms -->
        <div class="hk-col">
          <div class="col-head"><span>Xonalar</span><span class="col-badge">{{ rooms.length }}</span></div>
          <transition-group name="room-list" tag="div" class="rooms-wrap">
            <div v-for="room in enrichedRooms" :key="room.roomId" class="room-card" :class="{ 'room-card--selected': selectedRoom === room.roomId }">
              <div class="room-stripe" :style="{ background: statusColor(room.effectiveStatus) }"></div>
              <div class="room-body">
                <div class="room-top">
                  <div>
                    <div class="room-num-label">Xona</div>
                    <div class="room-num">{{ room.roomNumber }}</div>
                  </div>
                  <transition name="badge-pop" mode="out-in">
                    <span :key="room.effectiveStatus" class="status-badge" :class="badgeClass(room.effectiveStatus)">{{ statusLabel(room.effectiveStatus) }}</span>
                  </transition>
                </div>

                <!-- Active reservation info banner -->
                <transition name="info-slide">
                  <div v-if="room.activeReservation" class="reservation-info">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    <span class="res-guest">{{ room.activeReservation.guestFullName }}</span>
                    <span class="res-dates">{{ fmtDate(room.activeReservation.checkInDate) }} — {{ fmtDate(room.activeReservation.checkOutDate) }}</span>
                    <span class="res-badge" :class="resBadgeClass(room.activeReservation.status)">{{ resLabel(room.activeReservation.status) }}</span>
                  </div>
                </transition>

                <div class="status-grid">
                  <button v-for="s in roomStatuses" :key="s" class="s-btn" :class="{ 's-btn--active': room.status === s, ['s-btn--' + statusKey(s)]: true }" :disabled="room.status === s || !!updating[room.roomId + s]" @click="updateRoomStatus(room.roomId, s)">
                    <span v-if="updating[room.roomId + s]" class="btn-spin"></span>
                    <span v-else class="s-btn-dot" :class="'dot-' + statusKey(s)"></span>
                    {{ statusLabel(s) }}
                  </button>
                </div>

                <button class="beds-btn" :class="{ 'beds-btn--on': selectedRoom === room.roomId }" @click="toggleBeds(room.roomId)">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5"/><path d="M2 11v9"/><path d="M22 11v9"/><path d="M1 20h22"/><rect x="6" y="11" width="12" height="8" rx="1"/></svg>
                  {{ selectedRoom === room.roomId ? "Joylarni yopish" : "Joylarni ko'rish" }}
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="chevron" :class="{ 'chevron--open': selectedRoom === room.roomId }"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
              </div>
            </div>
          </transition-group>
        </div>

        <!-- RIGHT: Beds -->
        <div class="hk-col hk-col--sticky">
          <div class="col-head"><span>Joylar (o'rinlar)</span><span v-if="beds.length" class="col-badge">{{ beds.length }}</span></div>
          <transition name="fade" mode="out-in">
            <div v-if="!selectedRoom" key="empty-room" class="beds-empty">
              <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5"/><rect x="6" y="11" width="12" height="8" rx="1"/></svg>
              <p>Chap tarafdan xona tanlang</p>
            </div>
            <div v-else-if="bedsLoading" key="beds-loading" class="beds-empty">
              <div class="hk-spinner hk-spinner--sm"></div>
            </div>
            <div v-else-if="!beds.length" key="no-beds" class="beds-empty"><p>Bu xonada joy yo'q</p></div>
            <transition-group v-else name="room-list" tag="div" class="beds-wrap" key="beds">
              <div v-for="bed in beds" :key="bed.bedId" class="bed-card">
                <div class="bed-stripe" :style="{ background: bedStatusColor(bed.status) }"></div>
                <div class="bed-body">
                  <div class="bed-top">
                    <div class="bed-info">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5"/><rect x="6" y="11" width="12" height="8" rx="1"/></svg>
                      <span class="bed-code">{{ bed.bedCode || bed.bedId.slice(0, 8) }}</span>
                    </div>
                    <transition name="badge-pop" mode="out-in">
                      <span :key="bed.status" class="status-badge" :class="bedBadgeClass(bed.status)">{{ bedLabel(bed.status) }}</span>
                    </transition>
                  </div>
                  <div class="status-grid status-grid--sm">
                    <button v-for="s in bedStatuses" :key="s" class="s-btn s-btn--sm" :class="{ 's-btn--active': bed.status === s, ['s-btn--' + bedStatusKey(s)]: true }" :disabled="bed.status === s || !!updatingBed[bed.bedId + s]" @click="updateBedStatus(bed.bedId, s)">
                      <span v-if="updatingBed[bed.bedId + s]" class="btn-spin btn-spin--sm"></span>
                      <span v-else class="s-btn-dot" :class="'dot-' + bedStatusKey(s)"></span>
                      {{ bedLabel(s) }}
                    </button>
                  </div>
                </div>
              </div>
            </transition-group>
          </transition>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { housekeepingApi, propertiesApi, reservationsApi } from '@/api/admin'
import { BedStatus, ReservationStatus, RoomStatus, type BedStatusDto, type Property, type Reservation, type RoomStatusDto } from '@/types'
import { getErrorMessage } from '@/utils/format'
import { useToastStore } from '@/stores/toast'

const toast = useToastStore()
const properties = ref<Property[]>([])
const selectedProperty = ref<string | null>(null)
const rooms = ref<RoomStatusDto[]>([])
const beds = ref<BedStatusDto[]>([])
const activeReservations = ref<Reservation[]>([])
const selectedRoom = ref<string | null>(null)
const loading = ref(false)
const bedsLoading = ref(false)
const updating = reactive<Record<string, boolean>>({})
const updatingBed = reactive<Record<string, boolean>>({})

const selectedPropertyObj = computed(() => properties.value.find((p) => p.id === selectedProperty.value) ?? null)

const roomStatuses = [RoomStatus.Available, RoomStatus.Occupied, RoomStatus.Dirty, RoomStatus.Cleaning, RoomStatus.Maintenance, RoomStatus.Blocked]
const bedStatuses = [BedStatus.Available, BedStatus.Occupied, BedStatus.Cleaning, BedStatus.Maintenance, BedStatus.Blocked]

const ROOM_LABELS: Record<number, string> = { 1: "Bo'sh", 2: 'Band', 3: 'Kir', 4: 'Tozalanmoqda', 5: "Ta'mirot", 6: 'Bloklangan' }
const BED_LABELS: Record<number, string>  = { 1: "Bo'sh", 2: 'Band', 3: 'Tozalanmoqda', 4: "Ta'mirot", 5: 'Bloklangan' }
const RES_LABELS: Record<number, string>  = { 1: 'Kutilmoqda', 2: 'Tasdiqlangan', 3: 'Joylashgan', 4: 'Chiqib ketgan', 5: 'Bekor', 6: 'Kelmagan' }
const STATUS_COLORS: Record<number, string> = { 1: '#22c55e', 2: '#3b82f6', 3: '#ef4444', 4: '#f59e0b', 5: '#8b5cf6', 6: '#f97316' }
const BED_COLORS: Record<number, string>    = { 1: '#22c55e', 2: '#3b82f6', 3: '#f59e0b', 4: '#8b5cf6', 5: '#f97316' }
const STATUS_KEYS: Record<number, string>   = { 1: 'avail', 2: 'occup', 3: 'dirty', 4: 'clean', 5: 'maint', 6: 'block' }
const BED_KEYS: Record<number, string>      = { 1: 'avail', 2: 'occup', 3: 'clean', 4: 'maint', 5: 'block' }

const statusLabel = (s: number) => ROOM_LABELS[s] ?? String(s)
const bedLabel    = (s: number) => BED_LABELS[s] ?? String(s)
const resLabel    = (s: number) => RES_LABELS[s] ?? String(s)
const statusColor    = (s: number) => STATUS_COLORS[s] ?? '#94a3b8'
const bedStatusColor = (s: number) => BED_COLORS[s] ?? '#94a3b8'
const statusKey    = (s: number) => STATUS_KEYS[s] ?? 'block'
const bedStatusKey = (s: number) => BED_KEYS[s] ?? 'block'
const badgeClass    = (s: number) => 'badge--' + (STATUS_KEYS[s] ?? 'block')
const bedBadgeClass = (s: number) => 'badge--' + (BED_KEYS[s] ?? 'block')
const resBadgeClass = (s: ReservationStatus) => ({ [ReservationStatus.Pending]: 'res-pending', [ReservationStatus.Confirmed]: 'res-confirmed', [ReservationStatus.CheckedIn]: 'res-checkedin' }[s] ?? 'res-pending')

// Bron bo'lgan xonalar
const ACTIVE_STATUSES = new Set([ReservationStatus.Pending, ReservationStatus.Confirmed, ReservationStatus.CheckedIn])

const reservationByRoomId = computed(() => {
  const map = new Map<string, Reservation>()
  for (const r of activeReservations.value) {
    if (!ACTIVE_STATUSES.has(r.status) || !r.items) continue
    for (const item of r.items) {
      if (item.roomId) map.set(item.roomId, r)
    }
  }
  return map
})

interface EnrichedRoom extends RoomStatusDto {
  effectiveStatus: RoomStatus
  activeReservation: Reservation | null
}

const enrichedRooms = computed<EnrichedRoom[]>(() =>
  rooms.value.map((room) => {
    const activeRes = reservationByRoomId.value.get(room.roomId) ?? null
    // Agar xona Occupied yoki Dirty bo'lmasa va aktiv bron bo'lsa -> Blocked ko'rsat
    const effectiveStatus =
      activeRes && room.status !== RoomStatus.Occupied && room.status !== RoomStatus.Dirty
        ? RoomStatus.Blocked
        : room.status
    return { ...room, effectiveStatus, activeReservation: activeRes }
  })
)

const statusSummary = computed(() => {
  const counts: Record<string, number> = {}
  for (const r of enrichedRooms.value) {
    const k = STATUS_KEYS[r.effectiveStatus] ?? 'block'
    counts[k] = (counts[k] ?? 0) + 1
  }
  const labelMap: Record<string, string> = { avail: "Bo'sh", occup: 'Band', dirty: 'Kir', clean: 'Tozalanmoqda', maint: "Ta'mirot", block: 'Bloklangan' }
  return Object.entries(counts).filter(([, c]) => c > 0).map(([key, count]) => ({ key, count, label: labelMap[key] ?? key }))
})

function fmtDate(d: string) {
  return new Date(d).toLocaleDateString('uz-UZ', { day: '2-digit', month: 'short' })
}

async function loadProps() {
  try {
    properties.value = await propertiesApi.getAccessible()
    if (properties.value.length) selectedProperty.value = properties.value[0].id
  } catch (err) { toast.error(getErrorMessage(err)) }
}

async function loadRooms() {
  if (!selectedProperty.value) return
  loading.value = true
  try {
    const [roomData, resData] = await Promise.all([
      housekeepingApi.getRooms(selectedProperty.value, selectedPropertyObj.value?.tenantId),
      reservationsApi.search({ propertyId: selectedProperty.value, pageSize: 200, page: 1 }),
    ])
    rooms.value = roomData
    activeReservations.value = resData.items
    selectedRoom.value = null
    beds.value = []
  } catch (err) { toast.error(getErrorMessage(err)) }
  finally { loading.value = false }
}

async function toggleBeds(roomId: string) {
  if (selectedRoom.value === roomId) { selectedRoom.value = null; beds.value = []; return }
  selectedRoom.value = roomId
  bedsLoading.value = true
  try { beds.value = await housekeepingApi.getBeds(roomId, selectedPropertyObj.value?.tenantId) }
  catch (err) { toast.error(getErrorMessage(err)) }
  finally { bedsLoading.value = false }
}

async function updateRoomStatus(roomId: string, status: RoomStatus) {
  const key = roomId + status; updating[key] = true
  try {
    await housekeepingApi.updateRoomStatus({ roomId, status, tenantId: selectedPropertyObj.value?.tenantId })
    const room = rooms.value.find((r) => r.roomId === roomId); if (room) room.status = status
    toast.success('Xona holati yangilandi ✓')
  } catch (err) { toast.error(getErrorMessage(err)) }
  finally { delete updating[key] }
}

async function updateBedStatus(bedId: string, status: BedStatus) {
  const key = bedId + status; updatingBed[key] = true
  try {
    await housekeepingApi.updateBedStatus({ bedId, status, tenantId: selectedPropertyObj.value?.tenantId })
    const bed = beds.value.find((b) => b.bedId === bedId); if (bed) bed.status = status
    toast.success("O'rin holati yangilandi ✓")
  } catch (err) { toast.error(getErrorMessage(err)) }
  finally { delete updatingBed[key] }
}

watch(selectedProperty, loadRooms)
onMounted(async () => { await loadProps(); if (selectedProperty.value) await loadRooms() })
</script>

<style scoped>
.hk-root { padding: 1.5rem; max-width: 1200px; margin: 0 auto; }
.hk-header { display: flex; align-items: flex-start; justify-content: space-between; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem; }
.hk-title-block { display: flex; align-items: center; gap: 14px; }
.hk-icon { width: 44px; height: 44px; border-radius: 12px; background: linear-gradient(135deg, #c89b3c, #916822); display: flex; align-items: center; justify-content: center; color: #fff; flex-shrink: 0; }
.hk-title { font-size: 1.45rem; font-weight: 700; margin: 0; color: #0f172a; letter-spacing: -0.025em; }
.hk-sub { font-size: 0.8rem; color: #64748b; margin: 2px 0 0; }
.hk-pills { display: flex; gap: 8px; flex-wrap: wrap; }
.hk-pill { display: flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 20px; font-size: 12px; border: 1px solid; }
.pill-avail { background: #f0fdf4; border-color: #bbf7d0; color: #15803d; }
.pill-occup { background: #eff6ff; border-color: #bfdbfe; color: #1d4ed8; }
.pill-dirty { background: #fef2f2; border-color: #fecaca; color: #dc2626; }
.pill-clean { background: #fffbeb; border-color: #fde68a; color: #d97706; }
.pill-maint { background: #f5f3ff; border-color: #ddd6fe; color: #7c3aed; }
.pill-block { background: #fff7ed; border-color: #fed7aa; color: #c2410c; }
.pill-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }
.dot-avail { background: #22c55e; }
.dot-occup { background: #3b82f6; }
.dot-dirty { background: #ef4444; }
.dot-clean { background: #f59e0b; }
.dot-maint { background: #8b5cf6; }
.dot-block { background: #f97316; }
.pill-count { font-weight: 700; font-size: 14px; }
.pill-label { opacity: 0.85; font-size: 11px; }
.hk-selector-wrap { margin-bottom: 1.5rem; }
.sel-label { display: block; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: #64748b; margin-bottom: 6px; }
.sel-inner { position: relative; display: inline-block; width: 100%; max-width: 380px; }
.sel-ico { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #c89b3c; pointer-events: none; }
.hk-select { width: 100%; padding: 10px 14px 10px 34px; border: 1.5px solid #e2d5b0; border-radius: 12px; background: #fffdf7; color: #1e293b; font-size: 14px; font-family: inherit; appearance: none; cursor: pointer; transition: border-color .2s, box-shadow .2s; }
.hk-select:focus { outline: none; border-color: #c89b3c; box-shadow: 0 0 0 3px rgba(200,155,60,.15); }
.hk-loading { display: flex; align-items: center; gap: 12px; padding: 3rem; justify-content: center; color: #94a3b8; font-size: 14px; }
.hk-spinner { width: 30px; height: 30px; border: 3px solid #e2d5b0; border-top-color: #c89b3c; border-radius: 50%; animation: hk-spin .65s linear infinite; }
.hk-spinner--sm { width: 22px; height: 22px; margin: 2rem auto; }
@keyframes hk-spin { to { transform: rotate(360deg); } }
.hk-empty { text-align: center; padding: 4rem 2rem; color: #94a3b8; }
.hk-empty-icon { margin: 0 auto; opacity: .3; }
.hk-empty p { font-size: 13px; margin: 10px 0 0; }
.hk-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; align-items: start; }
@media (max-width: 820px) { .hk-grid { grid-template-columns: 1fr; } }
.hk-col--sticky { position: sticky; top: 1rem; }
.col-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #94a3b8; }
.col-badge { background: #f1f5f9; color: #64748b; font-size: 11px; padding: 1px 7px; border-radius: 8px; font-weight: 600; }
.rooms-wrap, .beds-wrap { display: flex; flex-direction: column; gap: 10px; }
.room-card { background: #fff; border: 1.5px solid #e2d5b0; border-radius: 16px; overflow: hidden; transition: border-color .25s, box-shadow .25s, transform .2s; }
.room-card:hover { border-color: #c89b3c; box-shadow: 0 4px 24px -8px rgba(200,155,60,.18); transform: translateY(-1px); }
.room-card--selected { border-color: #c89b3c !important; box-shadow: 0 0 0 3px rgba(200,155,60,.15), 0 4px 24px -8px rgba(200,155,60,.2); }
.room-stripe { height: 4px; transition: background .45s ease; }
.room-body { padding: 14px 16px; }
.room-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.room-num-label { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: .05em; color: #94a3b8; }
.room-num { font-size: 22px; font-weight: 700; color: #0f172a; line-height: 1.1; letter-spacing: -0.02em; }
.status-badge { font-size: 11px; font-weight: 600; padding: 3px 10px; border-radius: 20px; white-space: nowrap; }
.badge--avail { background: #dcfce7; color: #15803d; }
.badge--occup { background: #dbeafe; color: #1d4ed8; }
.badge--dirty { background: #fee2e2; color: #dc2626; }
.badge--clean { background: #fef3c7; color: #d97706; }
.badge--maint { background: #ede9fe; color: #7c3aed; }
.badge--block { background: #ffedd5; color: #c2410c; }
.reservation-info { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; padding: 7px 10px; margin-bottom: 10px; border-radius: 8px; background: #fff7ed; border: 1px solid #fed7aa; font-size: 11px; color: #9a3412; }
.res-guest { font-weight: 600; }
.res-dates { opacity: .75; }
.res-badge { font-size: 10px; font-weight: 600; padding: 1px 7px; border-radius: 10px; }
.res-pending   { background: #fef3c7; color: #d97706; }
.res-confirmed { background: #dbeafe; color: #1d4ed8; }
.res-checkedin { background: #dcfce7; color: #15803d; }
.status-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin-bottom: 10px; }
.status-grid--sm { grid-template-columns: repeat(2, 1fr); }
.s-btn { display: flex; align-items: center; justify-content: center; gap: 5px; padding: 6px 4px; border: 1.5px solid #e2e8f0; border-radius: 8px; background: transparent; color: #64748b; font-size: 11px; font-weight: 500; font-family: inherit; cursor: pointer; transition: all .16s; white-space: nowrap; }
.s-btn:hover:not(:disabled) { background: #f8fafc; border-color: #cbd5e1; color: #1e293b; }
.s-btn:disabled { opacity: .45; cursor: default; }
.s-btn--sm { padding: 5px 3px; font-size: 11px; }
.s-btn--active { cursor: default; font-weight: 700; }
.s-btn--avail.s-btn--active { background: #dcfce7; border-color: #22c55e; color: #15803d; }
.s-btn--occup.s-btn--active { background: #dbeafe; border-color: #3b82f6; color: #1d4ed8; }
.s-btn--dirty.s-btn--active { background: #fee2e2; border-color: #ef4444; color: #dc2626; }
.s-btn--clean.s-btn--active { background: #fef3c7; border-color: #f59e0b; color: #d97706; }
.s-btn--maint.s-btn--active { background: #ede9fe; border-color: #8b5cf6; color: #7c3aed; }
.s-btn--block.s-btn--active { background: #ffedd5; border-color: #f97316; color: #c2410c; }
.s-btn-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
.beds-btn { display: flex; align-items: center; gap: 6px; width: 100%; padding: 8px 12px; background: #fafaf8; border: 1.5px solid #e2d5b0; border-radius: 10px; color: #64748b; font-size: 12px; font-weight: 500; font-family: inherit; cursor: pointer; transition: all .2s; }
.beds-btn:hover { background: #fffdf7; border-color: #c89b3c; color: #916822; }
.beds-btn--on { background: rgba(200,155,60,.08); border-color: #c89b3c; color: #916822; }
.chevron { margin-left: auto; transition: transform .25s; }
.chevron--open { transform: rotate(90deg); }
.beds-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 3rem 2rem; border: 1.5px dashed #e2d5b0; border-radius: 16px; color: #94a3b8; text-align: center; }
.beds-empty p { font-size: 13px; margin: 10px 0 0; }
.bed-card { background: #fff; border: 1.5px solid #e2d5b0; border-radius: 12px; overflow: hidden; }
.bed-stripe { height: 3px; transition: background .45s; }
.bed-body { padding: 11px 13px; }
.bed-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 9px; }
.bed-info { display: flex; align-items: center; gap: 6px; color: #94a3b8; }
.bed-code { font-size: 14px; font-weight: 600; color: #1e293b; }
.btn-spin { width: 11px; height: 11px; border: 2px solid currentColor; border-top-color: transparent; border-radius: 50%; animation: hk-spin .55s linear infinite; }
.btn-spin--sm { width: 9px; height: 9px; }
/* Transitions */
.fade-enter-active, .fade-leave-active { transition: opacity .3s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.pills-fade-enter-active { transition: all .4s cubic-bezier(.34,1.56,.64,1); }
.pills-fade-enter-from { opacity: 0; transform: translateY(-6px); }
.slide-up-enter-active { transition: all .45s cubic-bezier(.34,1.56,.64,1); }
.slide-up-enter-from { opacity: 0; transform: translateY(18px); }
.badge-pop-enter-active, .badge-pop-leave-active { transition: all .22s; }
.badge-pop-enter-from { opacity: 0; transform: scale(.65); }
.badge-pop-leave-to { opacity: 0; transform: scale(1.15); }
.info-slide-enter-active { transition: all .3s ease; }
.info-slide-enter-from { opacity: 0; transform: translateY(-4px); }
.info-slide-leave-active { transition: all .2s ease; }
.info-slide-leave-to { opacity: 0; }
.room-list-enter-active { transition: all .35s cubic-bezier(.34,1.56,.64,1); }
.room-list-enter-from { opacity: 0; transform: translateX(-12px) scale(.97); }
.room-list-leave-active { transition: all .2s ease; }
.room-list-leave-to { opacity: 0; transform: scale(.95); }
.room-list-move { transition: transform .35s ease; }
</style>
