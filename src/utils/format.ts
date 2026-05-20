import {
  ReservationStatus,
  PaymentMethod,
  ReservationSource,
  TenantType,
  RoomStatus,
  BedStatus,
} from '@/types'
import { UI_STORAGE_KEY, type UiLanguage } from '@/stores/ui'

function getStoredLanguage(): UiLanguage {
  if (typeof window === 'undefined') return 'uz'
  try {
    const raw = localStorage.getItem(UI_STORAGE_KEY)
    if (!raw) return 'uz'
    const parsed = JSON.parse(raw) as Partial<{ language: UiLanguage }>
    return parsed.language === 'en' || parsed.language === 'ru' ? parsed.language : 'uz'
  } catch {
    return 'uz'
  }
}

function getLocale(): string {
  return {
    uz: 'uz-UZ',
    en: 'en-US',
    ru: 'ru-RU',
  }[getStoredLanguage()]
}

const dictionaries = {
  uz: {
    reservationStatus: {
      [ReservationStatus.Pending]: 'Kutilmoqda',
      [ReservationStatus.Confirmed]: 'Tasdiqlangan',
      [ReservationStatus.CheckedIn]: 'Joylashgan',
      [ReservationStatus.CheckedOut]: 'Chiqib ketgan',
      [ReservationStatus.Cancelled]: 'Bekor qilingan',
      [ReservationStatus.NoShow]: 'Kelmagan',
    },
    paymentMethod: {
      [PaymentMethod.Cash]: 'Naqd',
      [PaymentMethod.Card]: 'Karta',
      [PaymentMethod.BankTransfer]: "Bank o'tkazmasi",
      [PaymentMethod.Online]: 'Onlayn',
    },
    reservationSource: {
      [ReservationSource.Website]: 'Veb-sayt',
      [ReservationSource.AdminPanel]: 'Admin panel',
      [ReservationSource.CallCenter]: 'Call markaz',
      [ReservationSource.Offline]: 'Offlayn',
      [ReservationSource.Ota]: 'OTA',
    },
    tenantType: {
      [TenantType.Hotel]: 'Mehmonxona',
      [TenantType.Hostel]: 'Hostel',
    },
    roomStatus: {
      [RoomStatus.Available]: "Bo'sh",
      [RoomStatus.Occupied]: 'Band',
      [RoomStatus.Dirty]: 'Kir',
      [RoomStatus.Cleaning]: 'Tozalanmoqda',
      [RoomStatus.Maintenance]: 'Texnik ish',
      [RoomStatus.Blocked]: 'Bloklangan',
    },
    bedStatus: {
      [BedStatus.Available]: "Bo'sh",
      [BedStatus.Occupied]: 'Band',
      [BedStatus.Cleaning]: 'Tozalanmoqda',
      [BedStatus.Maintenance]: 'Texnik ish',
      [BedStatus.Blocked]: 'Bloklangan',
    },
    errors: {
      unknown: 'Nomaʼlum xatolik yuz berdi',
      generic: 'Xatolik yuz berdi',
    },
  },
  en: {
    reservationStatus: {
      [ReservationStatus.Pending]: 'Pending',
      [ReservationStatus.Confirmed]: 'Confirmed',
      [ReservationStatus.CheckedIn]: 'Checked in',
      [ReservationStatus.CheckedOut]: 'Checked out',
      [ReservationStatus.Cancelled]: 'Cancelled',
      [ReservationStatus.NoShow]: 'No show',
    },
    paymentMethod: {
      [PaymentMethod.Cash]: 'Cash',
      [PaymentMethod.Card]: 'Card',
      [PaymentMethod.BankTransfer]: 'Bank transfer',
      [PaymentMethod.Online]: 'Online',
    },
    reservationSource: {
      [ReservationSource.Website]: 'Website',
      [ReservationSource.AdminPanel]: 'Admin panel',
      [ReservationSource.CallCenter]: 'Call center',
      [ReservationSource.Offline]: 'Offline',
      [ReservationSource.Ota]: 'OTA',
    },
    tenantType: {
      [TenantType.Hotel]: 'Hotel',
      [TenantType.Hostel]: 'Hostel',
    },
    roomStatus: {
      [RoomStatus.Available]: 'Available',
      [RoomStatus.Occupied]: 'Occupied',
      [RoomStatus.Dirty]: 'Dirty',
      [RoomStatus.Cleaning]: 'Cleaning',
      [RoomStatus.Maintenance]: 'Maintenance',
      [RoomStatus.Blocked]: 'Blocked',
    },
    bedStatus: {
      [BedStatus.Available]: 'Available',
      [BedStatus.Occupied]: 'Occupied',
      [BedStatus.Cleaning]: 'Cleaning',
      [BedStatus.Maintenance]: 'Maintenance',
      [BedStatus.Blocked]: 'Blocked',
    },
    errors: {
      unknown: 'Unknown error occurred',
      generic: 'Something went wrong',
    },
  },
  ru: {
    reservationStatus: {
      [ReservationStatus.Pending]: 'Ожидается',
      [ReservationStatus.Confirmed]: 'Подтверждено',
      [ReservationStatus.CheckedIn]: 'Заселён',
      [ReservationStatus.CheckedOut]: 'Выселен',
      [ReservationStatus.Cancelled]: 'Отменено',
      [ReservationStatus.NoShow]: 'Не заехал',
    },
    paymentMethod: {
      [PaymentMethod.Cash]: 'Наличные',
      [PaymentMethod.Card]: 'Карта',
      [PaymentMethod.BankTransfer]: 'Банковский перевод',
      [PaymentMethod.Online]: 'Онлайн',
    },
    reservationSource: {
      [ReservationSource.Website]: 'Сайт',
      [ReservationSource.AdminPanel]: 'Админ панель',
      [ReservationSource.CallCenter]: 'Колл-центр',
      [ReservationSource.Offline]: 'Офлайн',
      [ReservationSource.Ota]: 'OTA',
    },
    tenantType: {
      [TenantType.Hotel]: 'Отель',
      [TenantType.Hostel]: 'Хостел',
    },
    roomStatus: {
      [RoomStatus.Available]: 'Свободно',
      [RoomStatus.Occupied]: 'Занято',
      [RoomStatus.Dirty]: 'Грязно',
      [RoomStatus.Cleaning]: 'Уборка',
      [RoomStatus.Maintenance]: 'Тех. работа',
      [RoomStatus.Blocked]: 'Заблокировано',
    },
    bedStatus: {
      [BedStatus.Available]: 'Свободно',
      [BedStatus.Occupied]: 'Занято',
      [BedStatus.Cleaning]: 'Уборка',
      [BedStatus.Maintenance]: 'Тех. работа',
      [BedStatus.Blocked]: 'Заблокировано',
    },
    errors: {
      unknown: 'Произошла неизвестная ошибка',
      generic: 'Произошла ошибка',
    },
  },
} as const

const activeDictionary = dictionaries[getStoredLanguage()]

export function formatCurrency(amount: number, currency = 'UZS'): string {
  try {
    return new Intl.NumberFormat(getLocale(), {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount)
  } catch {
    return `${amount.toLocaleString(getLocale())} ${currency}`
  }
}

export function formatDate(d: string | Date): string {
  const date = typeof d === 'string' ? new Date(d) : d
  return date.toLocaleDateString(getLocale(), { year: 'numeric', month: 'short', day: '2-digit' })
}

export function formatDateTime(d: string | Date): string {
  const date = typeof d === 'string' ? new Date(d) : d
  return date.toLocaleString(getLocale(), {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function toIsoDate(d: Date): string {
  return d.toISOString().split('T')[0]
}

export function daysBetween(start: string, end: string): number {
  const s = new Date(start).getTime()
  const e = new Date(end).getTime()
  return Math.max(1, Math.ceil((e - s) / (1000 * 60 * 60 * 24)))
}

export const reservationStatusLabel: Record<ReservationStatus, string> = activeDictionary.reservationStatus
export const paymentMethodLabel: Record<PaymentMethod, string> = activeDictionary.paymentMethod
export const reservationSourceLabel: Record<ReservationSource, string> = activeDictionary.reservationSource
export const tenantTypeLabel: Record<TenantType, string> = activeDictionary.tenantType
export function roomStatusLabel(status: number) {
  switch (status) {
    case 1:
      return 'Available'
    case 2:
      return 'Occupied'
    case 3:
      return 'Dirty'
    case 4:
      return 'Cleaning'
    case 5:
      return 'Maintenance'
    case 6:
      return 'Blocked'
    default:
      return 'Unknown'
  }
}

export function bedStatusLabel(status: number) {
  switch (status) {
    case 1:
      return 'Available'
    case 2:
      return 'Occupied'
    case 3:
      return 'Cleaning'
    case 4:
      return 'Maintenance'
    case 5:
      return 'Blocked'
    default:
      return 'Unknown'
  }
}


export const reservationStatusColor: Record<ReservationStatus, string> = {
  [ReservationStatus.Pending]: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  [ReservationStatus.Confirmed]: 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300',
  [ReservationStatus.CheckedIn]: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  [ReservationStatus.CheckedOut]: 'bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-200',
  [ReservationStatus.Cancelled]: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
  [ReservationStatus.NoShow]: 'bg-gray-100 text-gray-700 dark:bg-gray-500/20 dark:text-gray-200',
}

export const roomStatusColor: Record<RoomStatus, string> = {
  [RoomStatus.Available]: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  [RoomStatus.Occupied]: 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300',
  [RoomStatus.Dirty]: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  [RoomStatus.Cleaning]: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300',
  [RoomStatus.Maintenance]: 'bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300',
  [RoomStatus.Blocked]: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
}

export function getErrorMessage(err: unknown): string {
  const e = err as {
    response?: { data?: { message?: string; title?: string; errors?: Record<string, string[]> } }
  }
  const data = e?.response?.data
  if (!data) return activeDictionary.errors.unknown
  if (data.errors) {
    const first = Object.values(data.errors).flat()[0]
    if (first) return first
  }
  return data.message || data.title || activeDictionary.errors.generic
}
import { API_BASE_URL } from '@/api/http'

export function resolveMediaUrl(path?: string | null) {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  return `${API_BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`
}
