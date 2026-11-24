import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { load, save, remove, STORAGE_KEYS } from '../services/storage.js'
import { useUserStore } from './users.js'

export const useAuthStore = defineStore('auth', () => {
  const users = useUserStore()
  const session = ref(load(STORAGE_KEYS.session))
  const currentUser = computed(() => {
    const user = users.users.find((item) => item.id === session.value?.userId && item.active)
    if (!user) return null
    const profile = { ...user }
    delete profile.password
    return profile
  })
  const isAdmin = computed(() => currentUser.value?.role === 'admin')
  const isAuthenticated = computed(() => !!currentUser.value)

  // The future auth service calls this after verifying credentials.
  function setSession(userId) {
    if (!users.users.some((user) => user.id === userId && user.active))
      throw new Error('Active user not found')
    save(STORAGE_KEYS.session, { userId })
    session.value = { userId }
  }
  async function login() {
    // TODO (auth owner): implement credential verification.
    throw new Error('Login is not implemented yet')
  }
  function logout() {
    remove(STORAGE_KEYS.session)
    session.value = null
  }
  return { session, currentUser, isAdmin, isAuthenticated, setSession, login, logout }
})
