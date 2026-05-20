import { http } from './http'
import type { AuthResponse, LoginRequest, MeResponse } from '@/types'

export const authApi = {
  login: (data: LoginRequest) =>
    http.post<AuthResponse>('/api/Auth/login', data).then((r) => r.data),

  refresh: (refreshToken: string) =>
    http.post<AuthResponse>('/api/Auth/refresh', { refreshToken }).then((r) => r.data),

  logout: (refreshToken: string) =>
    http.post('/api/Auth/logout', { refreshToken }).then((r) => r.data),

  me: () => http.get<MeResponse>('/api/Me').then((r) => r.data),
}
