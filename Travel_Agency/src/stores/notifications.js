import { onScopeDispose, ref } from 'vue'
import { defineStore } from 'pinia'

export const useNotificationStore = defineStore('notifications', () => {
  const notification = ref(null)
  let timer

  function dismiss() {
    clearTimeout(timer)
    notification.value = null
  }

  function show(message, type = 'success') {
    clearTimeout(timer)
    notification.value = { message, type }
    timer = setTimeout(dismiss, 5000)
  }

  function success(message) {
    show(message, 'success')
  }

  function error(message) {
    show(message, 'error')
  }

  onScopeDispose(() => clearTimeout(timer))
  return { notification, show, success, error, dismiss }
})
