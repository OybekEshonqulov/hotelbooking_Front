// ==================== ENUMS (backend bilan bir xil) ====================

export enum TenantType {
  Hotel = 1,
  Hostel = 2,
}

export enum ReservationStatus {
  Pending = 1,
  Confirmed = 2,
  CheckedIn = 3,
  CheckedOut = 4,
  Cancelled = 5,
  NoShow = 6,
}

export enum ReservationSource {
  Website = 1,
  AdminPanel = 2,
  CallCenter = 3,
  Offline = 4,
  Ota = 5,
}

export enum PaymentMethod {
  Cash = 1,
  Card = 2,
  BankTransfer = 3,
  Online = 4,
}

export enum RoomStatus {
  Available = 1,
  Occupied = 2,
  Dirty = 3,
  Cleaning = 4,
  Maintenance = 5,
  Blocked = 6,
}

export enum BedStatus {
  Available = 1,
  Occupied = 2,
  Cleaning = 3,
  Maintenance = 4,
  Blocked = 5,
}

// ==================== AUTH ====================

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  expiresAtUtc: string
  userId: string
  tenantId: string
  email: string
  fullName: string
  roles: string[]
  permissions: string[]
}

export interface MeResponse {
  userId: string
  tenantId: string
  email: string
  isAuthenticated: boolean
  roles: string[]
  permissions: string[]
}

// ==================== COMMON ====================

export interface PagedResult<T> {
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  items: T[]
}

export interface PagedRequest {
  page?: number
  pageSize?: number
}

// ==================== TENANT ====================

export interface Tenant {
  id: string
  name: string
  type: TenantType
  subdomain?: string
  phoneNumber?: string
  email?: string
  address?: string
  currencyCode: string
  timeZone: string
}

export interface CreateTenantRequest {
  name: string
  type: TenantType
  subdomain?: string
  phoneNumber?: string
  email?: string
  address?: string
  currencyCode?: string
  timeZone?: string
}

export interface CreateTenantWithOwnerRequest extends CreateTenantRequest {
  ownerFirstName: string
  ownerLastName: string
  ownerEmail: string
  ownerPassword: string
}

// ==================== PROPERTY ====================

export interface Property {
  id: string
  tenantId: string
  name: string
  description?: string
  address?: string
  city?: string
  country?: string
  latitude?: number
  longitude?: number
  isPublished: boolean
}

export interface CreatePropertyRequest {
  tenantId?: string
  name: string
  description?: string
  address?: string
  city?: string
  country?: string
  latitude?: number
  longitude?: number
}

// ==================== ROOM TYPE ====================

export interface RoomType {
  id: string
  tenantId: string
  propertyId: string
  name: string
  capacity: number
  basePrice: number
  isPublished: boolean
}

export interface CreateRoomTypeRequest {
  propertyId: string
  name: string
  capacity: number
  basePrice: number
}

// ==================== ROOM ====================

export interface Room {
  id: string
  tenantId: string
  propertyId: string
  roomTypeId: string
  number: string
  floor?: number
  isPublished: boolean
}

export interface CreateRoomRequest {
  propertyId: string
  roomTypeId: string
  number: string
  floor: number
}

// ==================== BED ====================

export interface Bed {
  id: string
  tenantId: string
  roomId: string
  bedCode: string
  bedPrice?: number
  isPublished: boolean
}

export interface CreateBedRequest {
  roomId: string
  bedCode: string
  bedPrice?: number
}

// ==================== AVAILABILITY ====================

export interface AvailabilitySearchRequest {
  propertyId: string
  checkInDate: string
  checkOutDate: string
}

export interface AvailableRoom {
  roomId: string
  roomNumber: string
  roomTypeId: string
  roomTypeName: string
  capacity: number
  basePrice: number
}

export interface AvailableBed {
  bedId: string
  bedCode: string
  roomId: string
  roomNumber: string
  roomTypeId: string
  roomTypeName: string
  bedPrice?: number
}

// ==================== RESERVATION ====================

export interface Reservation {
  id: string
  tenantId: string
  propertyId: string
  propertyName: string
  guestId: string
  guestFullName: string
  reservationNumber: string
  checkInDate: string
  checkOutDate: string
  status: ReservationStatus
  source: ReservationSource
  adultsCount: number
  childrenCount: number
  totalAmount: number
  paidAmount: number
  currencyCode: string
  notes?: string
  items?: ReservationItem[]
}

export interface ReservationItem {
  id: string
  roomId?: string
  bedId?: string
  unitPrice: number
  nights: number
  totalPrice: number
}

export interface CreateReservationRequest {
  tenantId?: string
  propertyId: string
  guestId: string
  checkInDate: string
  checkOutDate: string
  source: ReservationSource
  adultsCount: number
  childrenCount: number
  totalAmount: number
  currencyCode?: string
  notes?: string
}

export interface ReservationFilterRequest extends PagedRequest {
  tenantId?: string
  propertyId?: string
  guestId?: string
  status?: ReservationStatus
  checkInFrom?: string
  checkInTo?: string
  search?: string
}

export interface ChangeReservationStatusRequest {
  status: ReservationStatus
  notes?: string
}

// ==================== PAYMENT ====================

export interface Payment {
  id: string
  tenantId: string
  reservationId: string
  reservationNumber: string
  guestFullName: string
  amount: number
  method: PaymentMethod
  transactionId?: string
  paidAtUtc: string
  notes?: string
}

export interface CreatePaymentRequest {
  reservationId: string
  amount: number
  method: PaymentMethod
  provider?: string
  transactionId?: string
  paidAtUtc: string
  notes?: string
}

export interface PaymentFilterRequest extends PagedRequest {
  tenantId?: string
  reservationId?: string
  paidFrom?: string
  paidTo?: string
  search?: string
}

// ==================== USER / ROLE ====================

export interface User {
  id: string
  tenantId: string
  firstName: string
  lastName: string
  email: string
  isActive: boolean
  roles: string[]
}

export interface CreateUserRequest {
  tenantId?: string
  firstName: string
  lastName: string
  email: string
  password: string
  roleIds: string[]
}

export interface UpdateUserRequest {
  firstName: string
  lastName: string
  email: string
}

export interface UserFilterRequest extends PagedRequest {
  tenantId?: string
  search?: string
  isActive?: boolean
}

export interface Role {
  id: string
  tenantId: string
  name: string
  description?: string
  permissions: string[]
}

export interface Permission {
  id: string
  code: string
  name: string
}

export interface CreateRoleRequest {
  tenantId?: string
  name: string
  description?: string
  permissionIds: string[]
}

// ==================== PUBLIC ====================

export interface PublicPropertyFilter {
  search?: string
  city?: string
  country?: string
  type?: TenantType
  checkInDate?: string
  checkOutDate?: string
  guestsCount?: number
  page?: number
  pageSize?: number
}

export interface PublicPropertyCard {
  id: string
  tenantId: string
  name: string
  description?: string
  address?: string
  city?: string
  country?: string
  type: TenantType
  mainImageUrl?: string
  minPrice: number
  avgRating?: number
  reviewCount: number
}

export interface PublicPropertyImage {
  id: string
  fileName: string
  filePath: string
  isMain: boolean
}

export interface PublicPropertyReview {
  id: string
  userFullName: string
  rating: number
  comment?: string
  createdAtUtc: string
}

export interface PublicRoomType {
  id: string
  name: string
  capacity: number
  basePrice: number
  roomsCount: number
  bedsCount: number
}

export interface PublicPropertyDetails {
  id: string
  tenantId: string
  name: string
  description?: string
  address?: string
  city?: string
  country?: string
  latitude?: number
  longitude?: number
  type: TenantType
  phoneNumber?: string
  email?: string
  avgRating?: number
  reviewCount: number
  images: PublicPropertyImage[]
  reviews: PublicPropertyReview[]
  roomTypes: PublicRoomType[]
}

export interface PublicAvailabilitySearchRequest {
  propertyId: string
  checkInDate: string
  checkOutDate: string
}

export interface PublicCreateReservationItem {
  roomId?: string
  bedId?: string
}

export interface PublicCreateReservationRequest {
  propertyId: string
  guestFirstName: string
  guestLastName: string
  guestPhoneNumber?: string
  guestEmail?: string
  passportNumber?: string
  nationality?: string
  checkInDate: string
  checkOutDate: string
  adultsCount: number
  childrenCount: number
  notes?: string
  items: PublicCreateReservationItem[]
}

export interface PublicReservationResult {
  reservationId: string
  reservationNumber: string
  status: ReservationStatus
  totalAmount: number
  currencyCode: string
  checkInDate: string
  checkOutDate: string
  guestFullName: string
}

// ==================== REPORTS ====================

export interface TenantDashboardRequest {
  tenantId?: string
  fromUtc?: string
  toUtc?: string
}

export interface SystemDashboardRequest {
  fromUtc?: string
  toUtc?: string
}

export interface TenantDashboard {
  tenantId: string
  tenantName: string
  totalProperties: number
  totalRooms: number
  totalBeds: number
  totalReservations: number
  pendingReservations: number
  confirmedReservations: number
  checkedInReservations: number
  checkedOutReservations: number
  cancelledReservations: number
  totalRevenue: number
  totalPaid: number
  outstandingAmount: number
  occupancyRate: number
}

export interface SystemTenantSummary extends TenantDashboard {
  tenantId: string
  tenantName: string
  tenantType: TenantType
  status: number
  totalUsers: number
}

export interface SystemDashboard {
  totalTenants: number
  activeTenants: number
  inactiveTenants: number
  totalUsers: number
  totalProperties: number
  totalRooms: number
  totalBeds: number
  totalReservations: number
  pendingReservations: number
  confirmedReservations: number
  checkedInReservations: number
  checkedOutReservations: number
  cancelledReservations: number
  totalRevenue: number
  totalPaid: number
  outstandingAmount: number
  occupancyRate: number
  tenants: SystemTenantSummary[]
}

// ==================== CHECK IN/OUT ====================

export interface CheckInRequest {
  reservationId: string
  notes?: string
}

export interface CheckOutRequest {
  reservationId: string
  notes?: string
}

export interface ReservationStatusResult {
  reservationId: string
  reservationNumber: string
  status: ReservationStatus
  totalAmount: number
  paidAmount: number
  dueAmount: number
}

// ==================== HOUSEKEEPING ====================

export interface RoomStatusDto {
  roomId: string
  roomNumber: string
  status: RoomStatus
}

export interface BedStatusDto {
  bedId: string
  bedCode: string
  status: BedStatus
}

export interface UpdateRoomStatusRequest {
  roomId: string
  status: RoomStatus
  tenantId?: string
}

export interface UpdateBedStatusRequest {
  bedId: string
  status: BedStatus
  tenantId?: string
}

export interface UpdateBedStatusRequest {
  bedId: string
  status: BedStatus
  tenantId?: string
}
// ==================== MEDIA ====================

export interface Image {
  id: string
  fileName: string
  filePath: string
  isMain: boolean
}
