<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BaseBadge from '../../components/BaseBadge.vue'
import BaseButton from '../../components/BaseButton.vue'
import BaseCard from '../../components/BaseCard.vue'
import BaseModal from '../../components/BaseModal.vue'
import { useBookingStore } from '../../stores/bookings.js'
import { usePackageStore } from '../../stores/packages.js'
import {
  activeBookingsFor,
  formatPrice,
  todayISO,
  upcomingSeatsLeft,
} from '../../utils/adminPackages.js'

const packages = usePackageStore()
const bookings = useBookingStore()
const route = useRoute()
const router = useRouter()

const flash = ref(
  { created: 'Package created.', updated: 'Package updated.' }[route.query.saved] || '',
)
if (route.query.saved) router.replace({ query: {} })

const rows = computed(() => {
  const today = todayISO()
  return packages.packages.map((pkg) => ({
    id: pkg.id,
    title: pkg.title || '(untitled)',
    destination: [pkg.destination, pkg.country].filter(Boolean).join(', ') || '—',
    price: formatPrice(pkg.pricePerAdult),
    duration: Number.isFinite(Number(pkg.durationDays)) ? `${pkg.durationDays} days` : '—',
    seats: upcomingSeatsLeft(pkg, bookings.bookings, today),
    active: pkg.active !== false,
  }))
})

// Deleting = deactivating (DATA_MODEL: admin "delete" hides the package from customers
// but keeps it so existing bookings still reference a valid package).
const target = ref(null)
const modalOpen = computed({
  get: () => Boolean(target.value),
  set: (open) => {
    if (!open) target.value = null
  },
})
const blockingBookings = computed(() =>
  target.value ? activeBookingsFor(target.value.id, bookings.bookings, todayISO()) : [],
)
const actionError = ref('')

function askDelete(row) {
  actionError.value = ''
  target.value = row
}
function confirmDelete() {
  if (!target.value || blockingBookings.value.length) return
  try {
    packages.remove(target.value.id)
    flash.value = `"${target.value.title}" was removed from the catalogue.`
    target.value = null
  } catch (reason) {
    actionError.value = reason.message
  }
}
function restore(row) {
  try {
    packages.update(row.id, { active: true })
    flash.value = `"${row.title}" is visible in the catalogue again.`
  } catch (reason) {
    flash.value = ''
    actionError.value = reason.message
  }
}
</script>

<template>
  <section>
    <div class="heading">
      <h1 class="admin-title">Packages</h1>
      <BaseButton variant="primary" @click="router.push({ name: 'admin-package-new' })">
        + New package
      </BaseButton>
    </div>
    <p v-if="flash" class="flash" role="status">{{ flash }}</p>
    <p v-if="actionError && !target" class="action-error" role="alert">{{ actionError }}</p>
    <BaseCard>
      <p v-if="!rows.length" class="ui-muted empty">No packages yet.</p>
      <div v-else class="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Title</th>
              <th scope="col">Destination</th>
              <th scope="col" class="num">Price / adult</th>
              <th scope="col" class="num">Duration</th>
              <th scope="col" class="num">Seats left</th>
              <th scope="col">Status</th>
              <th scope="col"><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id">
              <td>{{ row.title }}</td>
              <td>{{ row.destination }}</td>
              <td class="num">{{ row.price }}</td>
              <td class="num">{{ row.duration }}</td>
              <td class="num">{{ row.seats }}</td>
              <td><BaseBadge :status="row.active ? 'active' : 'inactive'" /></td>
              <td class="ui-actions actions">
                <RouterLink :to="{ name: 'admin-package-edit', params: { id: row.id } }"
                  >Edit</RouterLink
                >
                <BaseButton v-if="row.active" size="small" variant="danger" @click="askDelete(row)">
                  Delete
                </BaseButton>
                <BaseButton v-else size="small" @click="restore(row)">Restore</BaseButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="ui-muted note">Seats left = upcoming departures, minus non-cancelled bookings.</p>
    </BaseCard>

    <BaseModal v-model="modalOpen" title="Delete package" title-id="delete-package-title">
      <template v-if="target">
        <p v-if="blockingBookings.length" class="blocked" role="alert">
          <strong>{{ target.title }}</strong> has {{ blockingBookings.length }} active booking(s)
          (pending or confirmed, upcoming). It cannot be deleted until they are cancelled or
          completed.
        </p>
        <p v-else>
          Remove <strong>{{ target.title }}</strong> from the catalogue? Customers will no longer
          see it. Past bookings are kept and you can restore it later.
        </p>
        <p v-if="actionError" class="action-error" role="alert">{{ actionError }}</p>
      </template>
      <template #footer>
        <BaseButton @click="modalOpen = false">Cancel</BaseButton>
        <BaseButton variant="danger" :disabled="blockingBookings.length > 0" @click="confirmDelete">
          Delete
        </BaseButton>
      </template>
    </BaseModal>
  </section>
</template>

<style scoped>
.heading {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}
.heading h1 {
  margin: 0;
}
.flash {
  color: var(--ok);
  font-weight: 600;
}
.action-error,
.blocked {
  color: var(--danger);
}
.table-wrap {
  /* relative: keeps the absolute .sr-only header text inside the scroll area on phones */
  position: relative;
  overflow-x: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  min-width: 760px;
}
th,
td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}
th {
  font-size: 13px;
  color: var(--muted);
}
.num {
  text-align: right;
}
.actions {
  justify-content: flex-end;
  flex-wrap: nowrap;
}
.empty {
  margin: 0;
}
.note {
  margin: 12px 0 0;
  font-size: 12px;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
</style>
