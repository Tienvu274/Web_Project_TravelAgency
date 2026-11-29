import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { load, save, remove, STORAGE_KEYS } from '../services/storage.js'
import { hashPassword, verifyPassword } from '../services/password.js'
import { useUserStore } from './users.js'

export const useAuthStore = defineStore('auth', () => {
  const users = useUserStore()
  const session = ref(null)
  const normalizeEmail = (email) =>
    String(email ?? '')
      .trim()
      .toLowerCase()
  const findByEmail = (email) =>
    users.users.find((user) => normalizeEmail(user.email) === normalizeEmail(email))
  const currentUser = computed(() => {
    const user = users.users.find((item) => item.id === session.value?.userId && item.active)
    if (!user) return null
    const profile = { ...user }
    delete profile.password
    return profile
  })
  const isAdmin = computed(() => currentUser.value?.role === 'admin')
  const isAuthenticated = computed(() => !!currentUser.value)

  function restoreSession() {
    let stored
    try {
      stored = load(STORAGE_KEYS.session)
    } catch {
      remove(STORAGE_KEYS.session)
      session.value = null
      return
    }
    if (stored && !users.users.some((user) => user.id === stored.userId && user.active)) {
      remove(STORAGE_KEYS.session)
      stored = null
    }
    session.value = stored
  }

  function setSession(userId) {
    if (!users.users.some((user) => user.id === userId && user.active))
      throw new Error('Account unavailable')
    save(STORAGE_KEYS.session, { userId })
    session.value = { userId }
  }

  async function login(email, password) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email)))
      throw new Error('Enter a valid email address')
    if (typeof password !== 'string' || !password) throw new Error('Enter your password')
    const user = findByEmail(email)
    if (!user) throw new Error('Account not found')
    if (!(await verifyPassword(password, user.password))) throw new Error('Incorrect password')
    setSession(user.id)
    return currentUser.value
  }

  async function register(input) {
    const firstName = String(input.firstName ?? '').trim()
    const lastName = String(input.lastName ?? '').trim()
    const email = normalizeEmail(input.email)
    const password = input.password
    if (!firstName || !lastName || firstName.length > 100 || lastName.length > 100)
      throw new Error('Enter your first and last names (maximum 100 characters each)')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
      throw new Error('Enter a valid email address')
    if (typeof password !== 'string' || password.length < 8)
      throw new Error('Password must have at least 8 characters')
    if (input.confirmPassword !== undefined && input.confirmPassword !== password)
      throw new Error('Passwords do not match')
    if (findByEmail(email)) throw new Error('Email is already registered')
    const hashed = await hashPassword(password)
    if (findByEmail(email)) throw new Error('Email is already registered')
    const user = users.create({
      firstName,
      lastName,
      email,
      password: hashed,
      phone: String(input.phone ?? '').trim(),
      role: 'customer',
      active: true,
      wishlist: [],
    })
    const profile = { ...user }
    delete profile.password
    return profile
  }

  function logout() {
    remove(STORAGE_KEYS.session)
    session.value = null
  }

  restoreSession()
  return {
    session,
    currentUser,
    isAdmin,
    isAuthenticated,
    restoreSession,
    setSession,
    login,
    register,
    logout,
  }
})
