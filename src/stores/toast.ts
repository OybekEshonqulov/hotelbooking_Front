import { defineStore } from 'pinia'

export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface Toast {
  id: number
  type: ToastType
  message: string
}

export const useToastStore = defineStore('toast', {
  state: () => ({
    toasts: [] as Toast[],
    nextId: 1,
  }),
  actions: {
    show(message: string, type: ToastType = 'info', timeout = 3500) {
      const id = this.nextId++
      this.toasts.push({ id, type, message })
      setTimeout(() => this.dismiss(id), timeout)
    },
    success(m: string) {
      this.show(m, 'success')
    },
    error(m: string) {
      this.show(m, 'error', 5000)
    },
    info(m: string) {
      this.show(m, 'info')
    },
    warning(m: string) {
      this.show(m, 'warning')
    },
    dismiss(id: number) {
      this.toasts = this.toasts.filter((t) => t.id !== id)
    },
  },
})
