<script setup>
import { computed, ref } from 'vue'
import BaseButton from '../../components/BaseButton.vue'
import BaseCard from '../../components/BaseCard.vue'
import BaseModal from '../../components/BaseModal.vue'
import { resetDemoData } from '../../services/demoReset.js'
import { useBookingStore } from '../../stores/bookings.js'
import { useNotificationStore } from '../../stores/notifications.js'
import { usePackageStore } from '../../stores/packages.js'
import { useUserStore } from '../../stores/users.js'
import { formatPrice, todayISO } from '../../utils/adminPackages.js'
import {
  bookingsByStatus,
  bookingsToCsv,
  dashboardKpis,
  revenueByMonth,
  topPackages,
} from '../../utils/adminDashboard.js'

const packages = usePackageStore()
const bookings = useBookingStore()
const users = useUserStore()
const notify = useNotificationStore()

const kpis = computed(() =>
  dashboardKpis({
    packages: packages.packages,
    bookings: bookings.bookings,
    users: users.users,
  }),
)
const cards = computed(() => [
  { label: 'Revenue', value: formatPrice(kpis.value.revenue), hint: 'after refunds' },
  { label: 'Total bookings', value: kpis.value.totalBookings },
  { label: 'Upcoming bookings', value: kpis.value.upcomingBookings },
  { label: 'Pending bookings', value: kpis.value.pendingBookings, hint: 'to confirm' },
  { label: 'Average basket', value: formatPrice(kpis.value.averageBasket) },
  { label: 'Cancellation rate', value: `${kpis.value.cancellationRate} %` },
  { label: 'Active packages', value: kpis.value.activePackages },
  { label: 'Customers', value: kpis.value.customers },
])

const months = computed(() => revenueByMonth(bookings.bookings, 6))
const maxMonth = computed(() => Math.max(1, ...months.value.map((m) => m.revenue)))
const statuses = computed(() => bookingsByStatus(bookings.bookings))
const maxStatus = computed(() => Math.max(1, ...statuses.value.map((s) => s.count)))
const top = computed(() => topPackages(packages.packages, bookings.bookings, 5))
const compactPrice = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'EUR',
  notation: 'compact',
  maximumFractionDigits: 1,
})
const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1)

function exportCsv() {
  const csv = bookingsToCsv(bookings.bookings, packages.packages, users.users)
  const blob = new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `bookings-${todayISO()}.csv`
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
  notify.success(`${bookings.bookings.length} bookings exported.`)
}

const confirmReset = ref(false)
const resetting = ref(false)
async function resetData() {
  resetting.value = true
  try {
    await resetDemoData()
    // The stores read localStorage once: reload so every page shows the fresh demo data.
    window.location.reload()
  } catch (error) {
    resetting.value = false
    confirmReset.value = false
    notify.error(`Reset failed: ${error.message}`)
  }
}
</script>

<template>
  <section>
    <div class="heading">
      <h1 class="admin-title">Dashboard</h1>
      <div class="ui-actions">
        <BaseButton :disabled="!bookings.bookings.length" @click="exportCsv">
          Export bookings (CSV)
        </BaseButton>
        <BaseButton variant="danger" @click="confirmReset = true">Reset demo data</BaseButton>
      </div>
    </div>

    <div class="kpis">
      <BaseCard v-for="card in cards" :key="card.label">
        <p class="ui-muted label">{{ card.label }}</p>
        <p class="value">{{ card.value }}</p>
        <p v-if="card.hint" class="ui-muted hint">{{ card.hint }}</p>
      </BaseCard>
    </div>

    <div class="charts">
      <BaseCard>
        <h2>Revenue per month</h2>
        <p class="ui-muted hint">By booking date, last 6 months</p>
        <ul class="columns" aria-label="Revenue per month">
          <li v-for="m in months" :key="m.key">
            <span class="col-value" :title="formatPrice(m.revenue)">{{
              m.revenue ? compactPrice.format(m.revenue) : '—'
            }}</span>
            <span class="col-track">
              <span
                class="col-bar"
                :style="{ height: `${(m.revenue / maxMonth) * 100}%` }"
                :title="`${m.bookings} booking${m.bookings === 1 ? '' : 's'}`"
              />
            </span>
            <span class="col-label">{{ m.label }}</span>
          </li>
        </ul>
      </BaseCard>

      <BaseCard>
        <h2>Bookings by status</h2>
        <ul class="rows" aria-label="Bookings by status">
          <li v-for="s in statuses" :key="s.status">
            <span class="row-label">{{ capitalize(s.status) }}</span>
            <span class="row-track">
              <span
                class="row-bar"
                :class="s.status"
                :style="{ width: `${(s.count / maxStatus) * 100}%` }"
              />
            </span>
            <span class="row-value">{{ s.count }}</span>
          </li>
        </ul>
      </BaseCard>
    </div>

    <BaseCard>
      <h2>Top packages</h2>
      <p v-if="!top.length" class="ui-muted">No bookings yet.</p>
      <div v-else class="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Package</th>
              <th scope="col" class="num">Bookings</th>
              <th scope="col" class="num">Revenue</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in top" :key="p.id">
              <td>{{ p.title }}</td>
              <td class="num">{{ p.bookings }}</td>
              <td class="num">{{ formatPrice(p.revenue) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>

    <BaseModal v-model="confirmReset" title="Reset demo data" title-id="reset-demo-title">
      <p>
        Packages, users, bookings, reviews and promo codes will be replaced by the original demo
        data. Every change made in this browser will be lost.
      </p>
      <template #footer>
        <BaseButton :disabled="resetting" @click="confirmReset = false">Cancel</BaseButton>
        <BaseButton variant="danger" :disabled="resetting" @click="resetData">
          {{ resetting ? 'Resetting…' : 'Reset data' }}
        </BaseButton>
      </template>
    </BaseModal>
  </section>
</template>

<style scoped>
section {
  display: grid;
  gap: 20px;
}
h1,
h2 {
  margin: 0;
}
h2 {
  font-size: 17px;
}
.heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}
.label {
  margin: 0;
  font-size: 13px;
}
.value {
  margin: 4px 0 0;
  font-size: 26px;
  font-weight: 700;
}
.hint {
  margin: 2px 0 0;
  font-size: 12px;
}
.charts {
  display: grid;
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
  gap: 14px;
  align-items: start;
}
ul {
  list-style: none;
  margin: 16px 0 0;
  padding: 0;
}
.columns {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
  align-items: end;
}
.columns li {
  display: grid;
  gap: 6px;
  justify-items: center;
  text-align: center;
}
.col-value {
  font-size: 11px;
  color: var(--muted);
  white-space: nowrap;
}
.col-track {
  display: flex;
  align-items: flex-end;
  width: 100%;
  height: 160px;
  border-bottom: 1px solid var(--border);
}
.col-bar {
  display: block;
  width: 100%;
  min-height: 2px;
  background: var(--primary);
  border-radius: 4px 4px 0 0;
  transition: height 0.3s ease;
}
.col-label {
  font-size: 12px;
  font-weight: 600;
}
.rows {
  display: grid;
  align-content: start;
  gap: 14px;
}
.rows li {
  display: grid;
  grid-template-columns: 90px minmax(0, 1fr) 32px;
  gap: 10px;
  align-items: center;
}
.row-label {
  font-size: 13px;
  font-weight: 600;
}
.row-track {
  height: 14px;
  background: var(--bg);
  border-radius: 4px;
  overflow: hidden;
}
.row-bar {
  display: block;
  height: 100%;
  border-radius: 4px;
  background: var(--muted);
  transition: width 0.3s ease;
}
.row-bar.confirmed {
  background: var(--ok);
}
.row-bar.pending {
  background: var(--warn);
}
.row-bar.cancelled {
  background: var(--danger);
}
.row-value {
  text-align: right;
  font-weight: 700;
}
.table-wrap {
  overflow-x: auto;
  margin-top: 12px;
}
table {
  width: 100%;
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
}
.num {
  text-align: right;
}
@media (prefers-reduced-motion: reduce) {
  .col-bar,
  .row-bar {
    transition: none;
  }
}
@media (max-width: 1100px) {
  .kpis {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
}
@media (max-width: 900px) {
  .charts {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 480px) {
  .kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  .value {
    font-size: 20px;
  }
}
</style>
