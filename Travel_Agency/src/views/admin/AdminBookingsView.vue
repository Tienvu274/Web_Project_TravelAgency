<script setup>
import { computed, ref } from 'vue'
import BaseBadge from '../../components/BaseBadge.vue'
import BaseButton from '../../components/BaseButton.vue'
import BaseCard from '../../components/BaseCard.vue'
import BaseInput from '../../components/BaseInput.vue'
import { useBookingStore } from '../../stores/bookings.js'
import { usePackageStore } from '../../stores/packages.js'
import { useUserStore } from '../../stores/users.js'
import { formatPrice, todayISO } from '../../utils/adminPackages.js'
import {
  BOOKING_STATUSES,
  buildBookingRows,
  filterRows,
  sortRows,
} from '../../utils/adminBookings.js'

const bookings = useBookingStore()
const packages = usePackageStore()
const users = useUserStore()

const query = ref('')
const status = ref('all')
const direction = ref('desc')

const allRows = computed(() =>
  buildBookingRows(bookings.bookings, packages.packages, users.users, todayISO()),
)
const rows = computed(() =>
  sortRows(
    filterRows(allRows.value, { query: query.value, status: status.value }),
    direction.value,
  ),
)
const hasFilters = computed(() => query.value.trim() !== '' || status.value !== 'all')

const dateFmt = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
const fmtDate = (iso) => (iso ? dateFmt.format(new Date(`${iso}T00:00:00Z`)) : '—')

function resetFilters() {
  query.value = ''
  status.value = 'all'
}
</script>

<template>
  <section>
    <h1>Bookings</h1>
    <BaseCard>
      <div class="toolbar">
        <BaseInput
          id="booking-search"
          v-model="query"
          type="search"
          label="Search"
          placeholder="Reference, client, email or package"
        />
        <div class="ui-field">
          <label for="booking-status">Status</label>
          <select id="booking-status" v-model="status">
            <option value="all">All statuses</option>
            <option v-for="s in BOOKING_STATUSES" :key="s" :value="s">
              {{ s.charAt(0).toUpperCase() + s.slice(1) }}
            </option>
          </select>
        </div>
      </div>
      <p class="ui-muted count" role="status">
        {{ rows.length }} of {{ allRows.length }} booking{{ allRows.length === 1 ? '' : 's' }}
      </p>

      <p v-if="!allRows.length" class="ui-muted empty">No bookings yet.</p>
      <div v-else-if="!rows.length" class="empty">
        <p class="ui-muted">No booking matches these filters.</p>
        <BaseButton v-if="hasFilters" size="small" @click="resetFilters">Reset filters</BaseButton>
      </div>
      <div v-else class="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Reference</th>
              <th scope="col">Client</th>
              <th scope="col">Package</th>
              <th scope="col" :aria-sort="direction === 'asc' ? 'ascending' : 'descending'">
                <button
                  type="button"
                  class="sort"
                  @click="direction = direction === 'asc' ? 'desc' : 'asc'"
                >
                  Dates <span aria-hidden="true">{{ direction === 'asc' ? '▲' : '▼' }}</span>
                  <span class="sr-only">
                    (sorted by departure, {{ direction === 'asc' ? 'oldest' : 'newest' }} first)
                  </span>
                </button>
              </th>
              <th scope="col">Travelers</th>
              <th scope="col" class="num">Amount</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id || row.reference">
              <td class="mono">{{ row.reference }}</td>
              <td>
                <span :class="{ missing: row.clientMissing }">{{ row.clientName }}</span>
                <small v-if="row.clientEmail" class="ui-muted sub">{{ row.clientEmail }}</small>
                <small v-else-if="row.clientMissing" class="ui-muted sub">{{
                  row.rawId.user || 'no user id'
                }}</small>
              </td>
              <td>
                <span :class="{ missing: row.packageMissing }">{{ row.packageTitle }}</span>
                <small v-if="row.packageMissing" class="ui-muted sub">{{
                  row.rawId.package || 'no package id'
                }}</small>
                <small v-else-if="row.packageInactive" class="ui-muted sub"
                  >Removed from catalogue</small
                >
              </td>
              <td>
                <span class="nw">{{ fmtDate(row.departure) }}</span>
                <template v-if="row.returnDate">
                  → <span class="nw">{{ fmtDate(row.returnDate) }}</span></template
                >
              </td>
              <td>{{ row.travelersLabel }}</td>
              <td class="num">{{ row.total === null ? '—' : formatPrice(row.total) }}</td>
              <td><BaseBadge :status="row.status" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="ui-muted note">
        Read-only. Bookings whose trip has ended are shown as completed. Status management comes
        later (T24).
      </p>
    </BaseCard>
  </section>
</template>

<style scoped>
.toolbar {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 200px);
  gap: 14px;
  margin-bottom: 8px;
}
.ui-field {
  display: grid;
  gap: 5px;
}
label {
  font-size: 13px;
  font-weight: 600;
}
select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  color: var(--text);
}
.count {
  font-size: 13px;
  margin: 0 0 8px;
}
.table-wrap {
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
  vertical-align: top;
}
th {
  font-size: 13px;
  color: var(--muted);
  white-space: nowrap;
}
td.mono,
td.num,
.nw {
  white-space: nowrap;
}
.num {
  text-align: right;
}
.mono {
  font-family: ui-monospace, monospace;
  font-size: 13px;
}
.sub {
  display: block;
  font-size: 12px;
}
.missing {
  font-style: italic;
  color: var(--danger);
}
.sort {
  background: none;
  border: 0;
  padding: 0;
  font: inherit;
  font-weight: 700;
  color: inherit;
}
.sort:hover {
  color: var(--primary);
}
.empty {
  margin: 8px 0 0;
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
@media (max-width: 600px) {
  .toolbar {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
