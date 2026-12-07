<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import BaseCard from '../../components/BaseCard.vue'
import PackageForm from '../../components/admin/PackageForm.vue'
import { useBookingStore } from '../../stores/bookings.js'
import { usePackageStore } from '../../stores/packages.js'
import { emptyPackageForm, formFromPackage, packageFromForm } from '../../utils/packageForm.js'

// `id` comes from the route (props: true); absent on /admin/packages/new.
const props = defineProps({ id: { type: String, default: null } })
const router = useRouter()
const packages = usePackageStore()
const bookings = useBookingStore()

const isEdit = computed(() => Boolean(props.id))
const existing = computed(() => (props.id ? packages.getById(props.id) : null))
const initial = computed(() =>
  existing.value ? formFromPackage(existing.value) : emptyPackageForm(),
)
const originalDates = computed(() =>
  (existing.value?.departures ?? []).map((d) => d?.date).filter(Boolean),
)
const saving = ref(false)
const error = ref('')

function backToList(saved) {
  router.push({ name: 'admin-packages', query: saved ? { saved } : {} })
}

function save(form) {
  error.value = ''
  saving.value = true
  try {
    if (isEdit.value) {
      if (!packages.getById(props.id)) throw new Error('This package no longer exists.')
      packages.update(props.id, packageFromForm(form, existing.value))
      backToList('updated')
    } else {
      packages.create(packageFromForm(form))
      backToList('created')
    }
  } catch (reason) {
    error.value = `Could not save the package: ${reason.message}`
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section>
    <h1 class="admin-title">{{ isEdit ? 'Edit package' : 'New package' }}</h1>
    <BaseCard v-if="isEdit && !existing">
      <p>
        Package <code>{{ id }}</code> was not found.
      </p>
      <RouterLink :to="{ name: 'admin-packages' }">Back to packages</RouterLink>
    </BaseCard>
    <BaseCard v-else>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <PackageForm
        :key="id || 'new'"
        :initial="initial"
        :package-id="id"
        :original-dates="originalDates"
        :bookings="bookings.bookings"
        :submit-label="isEdit ? 'Save changes' : 'Create package'"
        :saving="saving"
        @submit="save"
        @cancel="backToList()"
      />
    </BaseCard>
  </section>
</template>

<style scoped>
.error {
  color: var(--danger);
}
</style>
