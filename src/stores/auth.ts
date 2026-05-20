import { defineStore } from 'pinia'
import { authApi } from '@/api/auth'
import type { AuthResponse, LoginRequest } from '@/types'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  userId: string | null
  tenantId: string | null
  email: string | null
  fullName: string | null
  roles: string[]
  permissions: string[]
  expiresAtUtc: string | null
}

const STORAGE_KEY = 'hbs_auth'

function loadFromStorage(): Partial<AuthState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => {
    const saved = loadFromStorage()
    return {
      accessToken: saved.accessToken ?? null,
      refreshToken: saved.refreshToken ?? null,
      userId: saved.userId ?? null,
      tenantId: saved.tenantId ?? null,
      email: saved.email ?? null,
      fullName: saved.fullName ?? null,
      roles: saved.roles ?? [],
      permissions: saved.permissions ?? [],
      expiresAtUtc: saved.expiresAtUtc ?? null,
    }
  },

  getters: {
    isAuthenticated: (s) => !!s.accessToken,
    hasPermission: (s) => (code: string) => s.permissions.includes(code),
    hasAnyPermission: (s) => (codes: string[]) => codes.some((c) => s.permissions.includes(c)),
    isAdmin: (s) =>
      s.roles.some((r) => ['SuperAdmin', 'Admin', 'Owner', 'TenantOwner'].includes(r)),
  },

  actions: {
    persist() {
      const data: Partial<AuthState> = {
        accessToken: this.accessToken,
        refreshToken: this.refreshToken,
        userId: this.userId,
        tenantId: this.tenantId,
        email: this.email,
        fullName: this.fullName,
        roles: this.roles,
        permissions: this.permissions,
        expiresAtUtc: this.expiresAtUtc,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    },

    setSession(res: AuthResponse) {
      this.accessToken = res.accessToken
      this.refreshToken = res.refreshToken
      this.userId = res.userId
      this.tenantId = res.tenantId
      this.email = res.email
      this.fullName = res.fullName
      this.roles = res.roles ?? []
      this.permissions = res.permissions ?? []
      this.expiresAtUtc = res.expiresAtUtc
      this.persist()
    },

    clearSession() {
      this.accessToken = null
      this.refreshToken = null
      this.userId = null
      this.tenantId = null
      this.email = null
      this.fullName = null
      this.roles = []
      this.permissions = []
      this.expiresAtUtc = null
      localStorage.removeItem(STORAGE_KEY)
    },

    async login(credentials: LoginRequest) {
      const res = await authApi.login(credentials)
      this.setSession(res)
      return res
    },

    async refresh(): Promise<string> {
      if (!this.refreshToken) throw new Error('No refresh token')
      const res = await authApi.refresh(this.refreshToken)
      this.setSession(res)
      return res.accessToken
    },

    async logout() {
      try {
        if (this.refreshToken) await authApi.logout(this.refreshToken)
      } catch {
        // ignore
      } finally {
        this.clearSession()
      }
    },

    async fetchMe() {
      const me = await authApi.me()
      this.roles = me.roles ?? []
      this.permissions = me.permissions ?? []
      this.persist()
      return me
    },
  },
})
