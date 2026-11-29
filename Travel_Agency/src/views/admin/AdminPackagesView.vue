<script setup>
import { computed } from 'vue'
import BaseBadge from '../../components/BaseBadge.vue'
import BaseCard from '../../components/BaseCard.vue'
import { useBookingStore } from '../../stores/bookings.js'
import { usePackageStore } from '../../stores/packages.js'
import { formatPrice, todayISO, upcomingSeatsLeft } from '../../utils/adminPackages.js'

const packages = usePackageStore()
const bookings = useBookingStore()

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
</script>

<template>
  <section>
    <h1>Packages</h1>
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
            </tr>
          </tbody>
        </table>
      </div>
      <p class="ui-muted note">Seats left = upcoming departures, minus non-cancelled bookings.</p>
    </BaseCard>
  </section>
</template>

<style scoped>
.table-wrap {
  overflow-x: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  min-width: 640px;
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
.empty {
  margin: 0;
}
.note {
  margin: 12px 0 0;
  font-size: 12px;
}
</style>
