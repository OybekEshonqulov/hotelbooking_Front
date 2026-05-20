import { http } from './http'
import type {
  PagedResult,
  PublicAvailabilitySearchRequest,
  PublicCreateReservationRequest,
  PublicPropertyCard,
  PublicPropertyDetails,
  PublicPropertyFilter,
  PublicReservationResult,
  AvailableRoom,
  AvailableBed,
} from '@/types'

export const publicApi = {
  searchProperties: (filter: PublicPropertyFilter) =>
    http
      .post<PagedResult<PublicPropertyCard>>('/api/public/properties/search', filter)
      .then((r) => r.data),

  getPropertyById: (id: string) =>
    http.get<PublicPropertyDetails>(`/api/public/properties/${id}`).then((r) => r.data),

  getAvailableRooms: (req: PublicAvailabilitySearchRequest) =>
    http.post<AvailableRoom[]>('/api/public/availability/rooms', req).then((r) => r.data),

  getAvailableBeds: (req: PublicAvailabilitySearchRequest) =>
    http.post<AvailableBed[]>('/api/public/availability/beds', req).then((r) => r.data),

  createReservation: (req: PublicCreateReservationRequest) =>
    http.post<PublicReservationResult>('/api/public/reservations', req).then((r) => r.data),
}
