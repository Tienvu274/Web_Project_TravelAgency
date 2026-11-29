<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.js'
import { useNotificationStore } from '../stores/notifications.js'
import { getRedirectPath } from '../router/index.js'
import BaseInput from '../components/BaseInput.vue'
import BaseButton from '../components/BaseButton.vue'
import BaseCard from '../components/BaseCard.vue'

const auth = useAuthStore()
const notifications = useNotificationStore()
const route = useRoute()
const router = useRouter()
const email = ref('')
const password = ref('')
const loading = ref(false)

async function submit() {
  if (loading.value) return
  loading.value = true
  try {
    await auth.login(email.value, password.value)
    await router.replace(getRedirectPath(route.query.redirect))
    notifications.success('Login successful')
  } catch (reason) {
    notifications.error(reason.message)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="page-container">
    <div class="auth-form">
      <BaseCard title="Login">
        <form class="fields" novalidate @submit.prevent="submit">
          <BaseInput
            id="login-email"
            v-model="email"
            label="Email"
            type="email"
            autocomplete="username"
            required
          />
          <BaseInput
            id="login-password"
            v-model="password"
            label="Password"
            type="password"
            autocomplete="current-password"
            required
          />
          <BaseButton type="submit" variant="primary" :disabled="loading" full>{{
            loading ? 'Signing in...' : 'Login'
          }}</BaseButton>
          <RouterLink :to="{ name: 'register', query: route.query }">Create an account</RouterLink>
        </form>
      </BaseCard>
    </div>
  </main>
</template>

<style scoped>
.auth-form {
  max-width: 440px;
  margin: 0 auto;
}
.fields {
  display: grid;
  gap: 16px;
}
</style>
