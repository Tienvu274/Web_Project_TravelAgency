import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { useAuthStore } from './auth.js'
import { useUserStore } from './users.js'
export const useWishlistStore = defineStore('wishlist', () => {
  const auth = useAuthStore(),
    users = useUserStore()
  const guest = ref([])
  try {
    const saved = JSON.parse(localStorage.getItem('ta_guest_wishlist') || '[]')
    if (Array.isArray(saved)) guest.value = saved
  } catch {
    /* use empty list */
  }
  const ids = computed(() => (auth.currentUser ? (auth.currentUser.wishlist ?? []) : guest.value))
  function toggle(id) {
    const next = ids.value.includes(id) ? ids.value.filter((x) => x !== id) : [...ids.value, id]
    if (auth.currentUser) users.update(auth.currentUser.id, { wishlist: next })
    else {
      localStorage.setItem('ta_guest_wishlist', JSON.stringify(next))
      guest.value = next
    }
  }
  return { ids, toggle }
})
