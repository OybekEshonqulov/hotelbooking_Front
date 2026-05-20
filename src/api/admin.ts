import { http } from './http'
import type {
  Property,
  CreatePropertyRequest,
  RoomType,
  CreateRoomTypeRequest,
  Room,
  CreateRoomRequest,
  Bed,
  CreateBedRequest,
  AvailabilitySearchRequest,
  AvailableRoom,
  AvailableBed,
  Reservation,
  CreateReservationRequest,
  ReservationFilterRequest,
  ChangeReservationStatusRequest,
  Payment,
  CreatePaymentRequest,
  PaymentFilterRequest,
  Tenant,
  CreateTenantRequest,
  CreateTenantWithOwnerRequest,
  User,
  CreateUserRequest,
  UpdateUserRequest,
  UserFilterRequest,
  Role,
  Permission,
  CreateRoleRequest,
  PagedResult,
  TenantDashboardRequest,
  TenantDashboard,
  SystemDashboardRequest,
  SystemDashboard,
  CheckInRequest,
  CheckOutRequest,
  ReservationStatusResult,
  RoomStatusDto,
  BedStatusDto,
  UpdateRoomStatusRequest,
  UpdateBedStatusRequest,
  Image,
} from '@/types'

// ============ PROPERTIES ============
export const propertiesApi = {
  getAccessible: (tenantId?: string) =>
    http
      .get<Property[]>('/api/Properties', { params: tenantId ? { tenantId } : {} })
      .then((r) => r.data),
  create: (req: CreatePropertyRequest) =>
    http.post<Property>('/api/Properties', req).then((r) => r.data),
  publish: (id: string, isPublished: boolean) =>
    http.put<Property>(`/api/Properties/${id}/publish`, { isPublished }).then((r) => r.data),
}

// ============ ROOM TYPES ============
export const roomTypesApi = {
  getByProperty: (propertyId: string) =>
    http.get<RoomType[]>(`/api/RoomTypes/${propertyId}`).then((r) => r.data),
  create: (req: CreateRoomTypeRequest) =>
    http.post<RoomType>('/api/RoomTypes', req).then((r) => r.data),
  publish: (id: string, isPublished: boolean) =>
    http.put<RoomType>(`/api/RoomTypes/${id}/publish`, { isPublished }).then((r) => r.data),
}

// ============ ROOMS ============
export const roomsApi = {
  getByProperty: (propertyId: string) =>
    http.get<Room[]>(`/api/Rooms/${propertyId}`).then((r) => r.data),
  create: (req: CreateRoomRequest) => http.post<Room>('/api/Rooms', req).then((r) => r.data),
  publish: (id: string, isPublished: boolean) =>
    http.put<Room>(`/api/Rooms/${id}/publish`, { isPublished }).then((r) => r.data),
}

// ============ BEDS ============
export const bedsApi = {
  getByRoom: (roomId: string) => http.get<Bed[]>(`/api/Beds/${roomId}`).then((r) => r.data),
  create: (req: CreateBedRequest) => http.post<Bed>('/api/Beds', req).then((r) => r.data),
  publish: (id: string, isPublished: boolean) =>
    http.put<Bed>(`/api/Beds/${id}/publish`, { isPublished }).then((r) => r.data),
}

// ============ AVAILABILITY ============
export const availabilityApi = {
  rooms: (req: AvailabilitySearchRequest) =>
    http.post<AvailableRoom[]>('/api/Availability/rooms', req).then((r) => r.data),
  beds: (req: AvailabilitySearchRequest) =>
    http.post<AvailableBed[]>('/api/Availability/beds', req).then((r) => r.data),
}

// ============ RESERVATIONS ============
export const reservationsApi = {
  search: (req: ReservationFilterRequest) =>
    http.post<PagedResult<Reservation>>('/api/Reservations/search', req).then((r) => r.data),
  getById: (id: string) => http.get<Reservation>(`/api/Reservations/${id}`).then((r) => r.data),
  create: (req: CreateReservationRequest) =>
    http.post<Reservation>('/api/Reservations', req).then((r) => r.data),
  changeStatus: (id: string, req: ChangeReservationStatusRequest) =>
    http.put<Reservation>(`/api/Reservations/${id}/status`, req).then((r) => r.data),
}

// ============ PAYMENTS ============
export const paymentsApi = {
  search: (req: PaymentFilterRequest) =>
    http.post<PagedResult<Payment>>('/api/Payments/search', req).then((r) => r.data),
  create: (req: CreatePaymentRequest) =>
    http.post<Payment>('/api/Payments', req).then((r) => r.data),
}

// ============ TENANTS ============
export const tenantsApi = {
  getAll: () => http.get<Tenant[]>('/api/Tenants').then((r) => r.data),
  me: () => http.get<Tenant>('/api/Tenants/me').then((r) => r.data),
  create: (req: CreateTenantRequest) => http.post<Tenant>('/api/Tenants', req).then((r) => r.data),
  createWithOwner: (req: CreateTenantWithOwnerRequest) =>
    http.post('/api/Tenants/create-with-owner', req).then((r) => r.data),
}

// ============ USERS ============
export const usersApi = {
  search: (req: UserFilterRequest) =>
    http.post<PagedResult<User>>('/api/Users/search', req).then((r) => r.data),
  getById: (id: string) => http.get<User>(`/api/Users/${id}`).then((r) => r.data),
  create: (req: CreateUserRequest) => http.post<User>('/api/Users', req).then((r) => r.data),
  update: (id: string, req: UpdateUserRequest) =>
    http.put<User>(`/api/Users/${id}`, req).then((r) => r.data),
  updateStatus: (id: string, isActive: boolean) =>
    http.put<User>(`/api/Users/${id}/status`, { isActive }).then((r) => r.data),
  assignRoles: (userId: string, roleIds: string[]) =>
    http.post('/api/Users/assign-roles', { userId, roleIds }).then((r) => r.data),
}

// ============ ROLES ============
export const rolesApi = {
  getAll: (tenantId?: string) =>
    http.get<Role[]>('/api/Roles', { params: tenantId ? { tenantId } : {} }).then((r) => r.data),
  getById: (id: string) => http.get<Role>(`/api/Roles/${id}`).then((r) => r.data),
  permissions: () => http.get<Permission[]>('/api/Roles/permissions').then((r) => r.data),
  create: (req: CreateRoleRequest) => http.post<Role>('/api/Roles', req).then((r) => r.data),
  update: (id: string, req: CreateRoleRequest) =>
    http.put<Role>(`/api/Roles/${id}`, req).then((r) => r.data),
  delete: (id: string) => http.delete(`/api/Roles/${id}`).then((r) => r.data),
}

// ============ REPORTS ============
export const reportsApi = {
  tenantDashboard: (req: TenantDashboardRequest) =>
    http.post<TenantDashboard>('/api/Reports/tenant-dashboard', req).then((r) => r.data),
  systemDashboard: (req: SystemDashboardRequest) =>
    http.post<SystemDashboard>('/api/Reports/system-dashboard', req).then((r) => r.data),
}

// ============ CHECK IN/OUT ============
export const checkInOutApi = {
  checkIn: (req: CheckInRequest) =>
    http.post<ReservationStatusResult>('/api/CheckInOut/check-in', req).then((r) => r.data),
  checkOut: (req: CheckOutRequest) =>
    http.post<ReservationStatusResult>('/api/CheckInOut/check-out', req).then((r) => r.data),
}

// ============ HOUSEKEEPING ============
export const housekeepingApi = {
  getRooms: (propertyId: string, tenantId?: string) =>
    http
      .get<RoomStatusDto[]>(`/api/Housekeeping/rooms/${propertyId}`, {
        params: tenantId ? { tenantId } : {},
      })
      .then((r) => r.data),

  getBeds: (roomId: string, tenantId?: string) =>
    http
      .get<BedStatusDto[]>(`/api/Housekeeping/beds/${roomId}`, {
        params: tenantId ? { tenantId } : {},
      })
      .then((r) => r.data),

  updateRoomStatus: (req: UpdateRoomStatusRequest) =>
    http.post<RoomStatusDto>('/api/Housekeeping/room-status', req).then((r) => r.data),

  updateBedStatus: (req: UpdateBedStatusRequest) =>
    http.post<BedStatusDto>('/api/Housekeeping/bed-status', req).then((r) => r.data),
}

// ============ MEDIA ============
export const mediaApi = {
  uploadPropertyImage: (propertyId: string, file: File, isMain: boolean) => {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('isMain', String(isMain))
    return http
      .post<Image>(`/api/Media/property/${propertyId}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data)
  },
  uploadRoomImage: (roomId: string, file: File, isMain: boolean) => {
    const fd = new FormData()
    fd.append('file', file)
    fd.append('isMain', String(isMain))
    return http
      .post<Image>(`/api/Media/room/${roomId}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data)
  },
  getPropertyImages: (propertyId: string) =>
    http.get<Image[]>(`/api/Media/property/${propertyId}`).then((r) => r.data),
  getRoomImages: (roomId: string) =>
    http.get<Image[]>(`/api/Media/room/${roomId}`).then((r) => r.data),
}
