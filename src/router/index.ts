import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes: RouteRecordRaw[] = [
  // Public (mehmonlar uchun)
  {
    path: '/',
    component: () => import('@/layouts/PublicLayout.vue'),
    children: [
      { path: '', name: 'home', component: () => import('@/views/public/HomeView.vue') },
      {
        path: 'properties',
        name: 'public-properties',
        component: () => import('@/views/public/PropertiesView.vue'),
      },
      {
        path: 'properties/:id',
        name: 'public-property-details',
        component: () => import('@/views/public/PropertyDetailsView.vue'),
        props: true,
      },
      {
        path: 'booking-success',
        name: 'booking-success',
        component: () => import('@/views/public/BookingSuccessView.vue'),
      },
    ],
  },
  // Auth
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/auth/LoginView.vue'),
  },
  // Admin panel
  {
    path: '/admin',
    component: () => import('@/layouts/AdminLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: { name: 'admin-dashboard' },
      },
      {
        path: 'dashboard',
        name: 'admin-dashboard',
        component: () => import('@/views/admin/DashboardView.vue'),
      },
      {
        path: 'properties',
        name: 'admin-properties',
        component: () => import('@/views/admin/PropertiesView.vue'),
      },
      {
        path: 'properties/:id',
        name: 'admin-property-details',
        component: () => import('@/views/admin/PropertyDetailsView.vue'),
        props: true,
      },
      {
        path: 'reservations',
        name: 'admin-reservations',
        component: () => import('@/views/admin/ReservationsView.vue'),
      },
      {
        path: 'reservations/:id',
        name: 'admin-reservation-details',
        component: () => import('@/views/admin/ReservationDetailsView.vue'),
        props: true,
      },
      {
        path: 'payments',
        name: 'admin-payments',
        component: () => import('@/views/admin/PaymentsView.vue'),
      },
      {
        path: 'housekeeping',
        name: 'admin-housekeeping',
        component: () => import('@/views/admin/HousekeepingView.vue'),
      },
      {
        path: 'users',
        name: 'admin-users',
        component: () => import('@/views/admin/UsersView.vue'),
      },
      {
        path: 'roles',
        name: 'admin-roles',
        component: () => import('@/views/admin/RolesView.vue'),
      },
      {
        path: 'tenants',
        name: 'admin-tenants',
        component: () => import('@/views/admin/TenantsView.vue'),
      },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.name === 'login' && auth.isAuthenticated) {
    return { name: 'admin-dashboard' }
  }
})

export default router
