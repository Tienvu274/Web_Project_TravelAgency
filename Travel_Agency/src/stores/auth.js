import { computed, reactive, ref } from 'vue'
import { load, save, remove, STORAGE_KEYS } from '../services/storage.js'
import { collection } from './data.js'

let store
export function useAuthStore() {
  if (store) return store
  const users = collection('users')
  const session = ref(load(STORAGE_KEYS.session))
  const currentUser = computed(() => {
    const user = users.items.value.find(item => item.id === session.value?.userId && item.active)
    if (!user) return null
    const { password, ...profile } = user
    return profile
  })
  store = reactive({
    currentUser,
    isAdmin: computed(() => currentUser.value?.role === 'admin'),
    isAuthenticated: computed(() => !!currentUser.value),
    setSession(userId) {
      if (!users.items.value.some(user => user.id === userId && user.active)) throw new Error('Active user not found')
      save(STORAGE_KEYS.session, { userId })
      session.value = { userId }
    },
    async login() {
      throw new Error('Login is not implemented yet')
    },
    logout() {
      remove(STORAGE_KEYS.session)
      session.value = null
    },
  })
  return store
}
