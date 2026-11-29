<script setup>
import { computed } from 'vue'
import BaseCard from '../../components/BaseCard.vue'
import { useBookingStore } from '../../stores/bookings.js'
import { usePackageStore } from '../../stores/packages.js'
import { useUserStore } from '../../stores/users.js'
import { isActiveBooking, todayISO } from '../../utils/adminPackages.js'

const packages = usePackageStore()
const bookings = useBookingStore()
const users = useUserStore()

const stats = computed(() => {
  const today = todayISO()
  return [
    { label: 'Active packages', value: packages.activePackages.length },
    { label: 'Total bookings', value: bookings.bookings.length },
    {
      label: 'Upcoming bookings',
      value: bookings.bookings.filter((b) => isActiveBooking(b, today)).length,
    },
    { label: 'Customers', value: users.users.filter((u) => u.role === 'customer').length },
  ]
})
</script>

<template>
  <section>
    <h1>Dashboard</h1>
    <div class="ui-grid">
      <BaseCard v-for="stat in stats" :key="stat.label">
        <p class="ui-muted label">{{ stat.label }}</p>
        <p class="value">{{ stat.value }}</p>
      </BaseCard>
    </div>
  </section>
</template>

<style scoped>
.label {
  margin: 0;
  font-size: 13px;
}
.value {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
}
</style>
