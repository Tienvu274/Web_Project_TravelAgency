<script setup>
import { reactive, ref } from 'vue'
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
const form = reactive({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' })
const loading = ref(false)

async function submit() {
  if (loading.value) return
  if (form.password !== form.confirmPassword) {
    notifications.error('Passwords do not match')
    return
  }
  loading.value = true
  try {
    await auth.register(form)
    await router.replace({
      name: 'login',
      query: route.query.redirect ? { redirect: getRedirectPath(route.query.redirect) } : {},
    })
    notifications.success('Account created successfully. Please login.')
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
      <BaseCard title="Create an account">
        <form class="fields" novalidate @submit.prevent="submit">
          <BaseInput
            id="register-first-name"
            v-model="form.firstName"
            label="First name"
            autocomplete="given-name"
            maxlength="100"
            required
          />
          <BaseInput
            id="register-last-name"
            v-model="form.lastName"
            label="Last name"
            autocomplete="family-name"
            maxlength="100"
            required
          />
          <BaseInput
            id="register-email"
            v-model="form.email"
            label="Email"
            type="email"
            autocomplete="username"
            maxlength="254"
            required
          />
          <BaseInput
            id="register-password"
            v-model="form.password"
            label="Password"
            type="password"
            autocomplete="new-password"
            minlength="8"
            required
          />
          <BaseInput
            id="register-confirm-password"
            v-model="form.confirmPassword"
            label="Confirm password"
            type="password"
            autocomplete="new-password"
            minlength="8"
            required
          />
          <p class="ui-muted">Use at least 8 characters for your password.</p>
          <BaseButton type="submit" variant="primary" :disabled="loading" full>{{
            loading ? 'Creating account...' : 'Register'
          }}</BaseButton>
          <RouterLink :to="{ name: 'login', query: route.query }"
            >Already have an account? Login</RouterLink
          >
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
