import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'

export const routes = [
  {
    path: '/wishlist',
    name: 'wishlist',
    component: () => import('../views/WishlistView.vue'),
    meta: { title: 'Wishlist' },
  },
  {
    path: '/',
    name: 'home',
    component: () => import('../views/HomeView.vue'),
    meta: { title: 'Home' },
  },
  {
    path: '/packages',
    name: 'packages',
    component: () => import('../views/PackagesView.vue'),
    meta: { title: 'Packages' },
  },
  {
    path: '/packages/:id',
    name: 'package-detail',
    component: () => import('../views/PackageDetailView.vue'),
    meta: { title: 'Package details' },
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue'),
    meta: { title: 'Login', guestOnly: true },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('../views/RegisterView.vue'),
    meta: { title: 'Register', guestOnly: true },
  },
  {
    path: '/book/:packageId',
    name: 'book',
    component: () => import('../views/BookingView.vue'),
    props: true,
    meta: { title: 'Book a trip', requiresAuth: true },
  },
  {
    path: '/booking/:id/confirmation',
    name: 'booking-confirmation',
    component: () => import('../views/BookingConfirmationView.vue'),
    props: true,
    meta: { title: 'Booking confirmation', requiresAuth: true },
  },
  {
    path: '/my-bookings',
    name: 'my-bookings',
    component: () => import('../views/MyBookingsView.vue'),
    meta: { title: 'My bookings', requiresAuth: true },
  },
  {
    path: '/my-bookings/:id',
    name: 'booking-detail',
    component: () => import('../views/BookingDetailView.vue'),
    props: true,
    meta: { title: 'Booking details', requiresAuth: true },
  },
  {
    path: '/my-bookings/:id/invoice',
    name: 'booking-invoice',
    component: () => import('../views/InvoiceView.vue'),
    props: true,
    meta: { title: 'Invoice', requiresAuth: true },
  },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('../views/ProfileView.vue'),
    meta: { title: 'Profile', requiresAuth: true },
  },
  {
    path: '/admin',
    component: () => import('../layouts/AdminLayout.vue'),
    meta: { requiresAuth: true, requiresAdmin: true },
    children: [
      ['', 'admin', 'Admin', () => import('../views/admin/AdminDashboardView.vue')],
      [
        'packages',
        'admin-packages',
        'Manage packages',
        () => import('../views/admin/AdminPackagesView.vue'),
      ],
      [
        'packages/new',
        'admin-package-new',
        'New package',
        () => import('../views/admin/AdminPackageFormView.vue'),
      ],
      [
        'packages/:id/edit',
        'admin-package-edit',
        'Edit package',
        () => import('../views/admin/AdminPackageFormView.vue'),
      ],
      [
        'bookings',
        'admin-bookings',
        'Manage bookings',
        () => import('../views/admin/AdminBookingsView.vue'),
      ],
      ['users', 'admin-users', 'Manage users', () => import('../views/admin/AdminUsersView.vue')],
    ].map(([path, name, title, component]) => ({
      path,
      name,
      component,
      props: path.includes(':id'),
      meta: { title, requiresAuth: true, requiresAdmin: true },
    })),
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../views/NotFoundView.vue'),
    meta: { title: 'Page not found' },
  },
]

export function getRedirectPath(value) {
  return typeof value === 'string' &&
    value.startsWith('/') &&
    !value.startsWith('//') &&
    !value.includes('\\')
    ? value
    : '/'
}

/** Browser tab title: "<page> · Travel Agency", or "Travel Agency" for the home page. */
export function pageTitle(route) {
  const title = route?.meta?.title
  return title && title !== 'Home' ? `${title} · Travel Agency` : 'Travel Agency'
}

export function createAppRouter(history = createWebHistory(import.meta.env.BASE_URL)) {
  const router = createRouter({ history, routes, scrollBehavior: () => ({ top: 0 }) })
  router.afterEach((to) => {
    if (typeof document !== 'undefined') document.title = pageTitle(to)
  })
  router.beforeEach((to) => {
    const auth = useAuthStore()
    if (to.meta.guestOnly && auth.isAuthenticated) return { name: 'home' }
    if ((to.meta.requiresAuth || to.meta.requiresAdmin) && !auth.isAuthenticated) {
      return { name: 'login', query: { redirect: to.fullPath } }
    }
    if (to.meta.requiresAdmin && !auth.isAdmin) return { name: 'home' }
  })
  return router
}
