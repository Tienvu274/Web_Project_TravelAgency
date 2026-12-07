<template>
  <main class="page-container">
    <div class="page-intro"><h1>My bookings</h1></div>
    <p class="ui-muted">
      {{ rows.length }} booking{{ rows.length === 1 ? '' : 's' }} · sorted by departure date
    </p>

    <BaseCard v-if="!rows.length">
      <p>You have no bookings yet.</p>
      <RouterLink class="browse" :to="{ name: 'packages' }">Browse our trips</RouterLink>
    </BaseCard>

    <template v-else>
      <fieldset class="tabs">
        <legend class="sr-only">Filter bookings</legend>
        <button
          v-for="t in tabs"
          :key="t.key"
          type="button"
          class="tab"
          :class="{ on: tab === t.key }"
          :aria-pressed="tab === t.key"
          @click="tab = t.key"
        >
          {{ t.label }} ({{ count(t.key) }})
        </button>
      </fieldset>

      <BaseCard>
        <p v-if="!visibleRows.length" class="ui-muted empty">No booking in this category.</p>
        <div v-else class="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Reference</th>
                <th scope="col">Package</th>
                <th scope="col">Departure</th>
                <th scope="col">Travelers</th>
                <th scope="col" class="num">Total</th>
                <th scope="col">Status</th>
                <th scope="col"><span class="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in visibleRows" :key="row.id">
                <td class="mono">
                  <strong>{{ row.reference }}</strong>
                </td>
                <td>{{ row.packageTitle }}</td>
                <td class="nw">{{ formatDay(row.departure) }}</td>
                <td>{{ row.travelers }}</td>
                <td class="num">{{ euro(row.total) }}</td>
                <td><BaseBadge :status="row.status" /></td>
                <td>
                  <RouterLink
                    class="details"
                    :to="{ name: 'booking-detail', params: { id: row.id } }"
                    :aria-label="`Details of booking ${row.reference}`"
                    >Details</RouterLink
                  >
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </BaseCard>
    </template>
  </main>
</template>

<script>
import { mapStores } from 'pinia'
import BaseBadge from '../components/BaseBadge.vue'
import BaseCard from '../components/BaseCard.vue'
import { useBookingStore } from '../stores/bookings.js'
import { usePackageStore } from '../stores/packages.js'
import { displayStatus } from '../utils/adminBookings.js'
import { todayISO, travelerCount } from '../utils/adminPackages.js'
import { bookingGroup, formatDay } from '../utils/bookingRecords.js'
import { formatEuro } from '../utils/pricing.js'

export default {
  name: 'MyBookingsView',
  components: { BaseBadge, BaseCard },
  data() {
    return {
      tab: 'all',
      tabs: [
        { key: 'all', label: 'All' },
        { key: 'upcoming', label: 'Upcoming' },
        { key: 'past', label: 'Past' },
        { key: 'cancelled', label: 'Cancelled' },
      ],
    }
  },
  computed: {
    ...mapStores(useBookingStore, usePackageStore),
    rows() {
      const today = todayISO()
      return this.bookingsStore.myBookings
        .map((booking) => {
          const pkg = this.packagesStore.getById(booking.packageId)
          const status = displayStatus(booking, pkg, today)
          return {
            id: booking.id,
            reference: booking.reference || booking.id,
            packageTitle: pkg ? pkg.title : 'Package no longer available',
            departure: booking.departureDate,
            travelers: travelerCount(booking),
            total: Number(booking.price?.total) || 0,
            status,
            group: bookingGroup(status),
          }
        })
        .sort((a, b) => String(b.departure).localeCompare(String(a.departure)))
    },
    visibleRows() {
      return this.tab === 'all' ? this.rows : this.rows.filter((row) => row.group === this.tab)
    },
  },
  methods: {
    euro: formatEuro,
    formatDay,
    count(key) {
      return key === 'all' ? this.rows.length : this.rows.filter((row) => row.group === key).length
    },
  },
}
</script>

<style scoped>
.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0 0 16px;
  padding: 0;
  border: 0;
  min-width: 0;
}
.tab {
  padding: 7px 14px;
  border: 1px solid var(--border);
  border-radius: 4px;
  background: var(--surface);
  color: var(--text);
  font-weight: 600;
  font-size: 14px;
}
.tab.on {
  background: var(--primary);
  border-color: var(--primary);
  color: var(--on-primary);
}
.table-wrap {
  /* relative: keeps the absolute .sr-only header inside the scroll area on mobile */
  position: relative;
  overflow-x: auto;
}
table {
  width: 100%;
  min-width: 680px;
  border-collapse: collapse;
}
th,
td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid var(--border);
}
th {
  font-size: 13px;
  color: var(--muted);
  white-space: nowrap;
}
.num {
  text-align: right;
  white-space: nowrap;
}
.nw,
.mono {
  white-space: nowrap;
}
.mono {
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}
.details {
  display: inline-block;
  padding: 5px 11px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
}
.details:hover {
  border-color: var(--primary);
  text-decoration: none;
}
.empty {
  margin: 0;
}
/* a real button, not a link told apart by its colour only (WCAG 1.4.1) */
.browse {
  display: inline-flex;
  padding: 11px 20px;
  border-radius: var(--radius);
  background: var(--primary);
  color: var(--on-primary);
  font-weight: 600;
}
.browse:hover {
  background: var(--primary-hover);
  text-decoration: none;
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
