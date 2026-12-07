<script setup>
import { computed, ref } from 'vue'
import BaseBadge from '../../components/BaseBadge.vue'
import BaseButton from '../../components/BaseButton.vue'
import BaseCard from '../../components/BaseCard.vue'
import BaseInput from '../../components/BaseInput.vue'
import BaseModal from '../../components/BaseModal.vue'
import { useAuthStore } from '../../stores/auth.js'
import { useBookingStore } from '../../stores/bookings.js'
import { useNotificationStore } from '../../stores/notifications.js'
import { useUserStore } from '../../stores/users.js'
import { formatPrice } from '../../utils/adminPackages.js'
import { buildUserRows, filterUsers, userActionBlocker } from '../../utils/adminUsers.js'

const users = useUserStore()
const bookings = useBookingStore()
const auth = useAuthStore()
const notify = useNotificationStore()

const query = ref('')
const role = ref('all')
const state = ref('all')

const allRows = computed(() => buildUserRows(users.users, bookings.bookings))
const rows = computed(() =>
  filterUsers(allRows.value, { query: query.value, role: role.value, state: state.value }),
)
const hasFilters = computed(
  () => query.value.trim() !== '' || role.value !== 'all' || state.value !== 'all',
)

// One confirmation dialog for the four actions.
const pending = ref(null)
const ACTIONS = {
  deactivate: {
    title: 'Deactivate account',
    text: (r) => `${r.name} will no longer be able to sign in. Existing bookings are kept.`,
    label: 'Deactivate',
    variant: 'danger',
    patch: { active: false },
    done: (r) => `${r.name} has been deactivated.`,
  },
  activate: {
    title: 'Reactivate account',
    text: (r) => `${r.name} will be able to sign in again.`,
    label: 'Reactivate',
    variant: 'primary',
    patch: { active: true },
    done: (r) => `${r.name} has been reactivated.`,
  },
  promote: {
    title: 'Grant admin role',
    text: (r) => `${r.name} will get full access to the admin portal.`,
    label: 'Make admin',
    variant: 'primary',
    patch: { role: 'admin' },
    done: (r) => `${r.name} is now an administrator.`,
  },
  demote: {
    title: 'Remove admin role',
    text: (r) => `${r.name} will become a customer and lose access to the admin portal.`,
    label: 'Remove admin role',
    variant: 'danger',
    patch: { role: 'customer' },
    done: (r) => `${r.name} is now a customer.`,
  },
}
const dialogOpen = computed({
  get: () => pending.value !== null,
  set: (open) => {
    if (!open) pending.value = null
  },
})

const blocker = (row, action) =>
  userActionBlocker(users.getById(row.id), action, auth.currentUser?.id, users.users)

function ask(row, action) {
  const reason = blocker(row, action)
  if (reason) return notify.error(reason)
  pending.value = { row, action }
}

function confirm() {
  const { row, action } = pending.value
  const reason = blocker(row, action)
  try {
    if (reason) throw new Error(reason)
    users.update(row.id, ACTIONS[action].patch)
    notify.success(ACTIONS[action].done(row))
  } catch (error) {
    notify.error(error.message)
  }
  pending.value = null
}

function resetFilters() {
  query.value = ''
  role.value = 'all'
  state.value = 'all'
}
</script>

<template>
  <section>
    <h1 class="admin-title">Users</h1>
    <BaseCard>
      <div class="toolbar">
        <BaseInput
          id="user-search"
          v-model="query"
          type="search"
          label="Search"
          placeholder="Name, email or phone"
        />
        <div class="ui-field">
          <label for="user-role">Role</label>
          <select id="user-role" v-model="role">
            <option value="all">All roles</option>
            <option value="customer">Customers</option>
            <option value="admin">Administrators</option>
          </select>
        </div>
        <div class="ui-field">
          <label for="user-state">Account</label>
          <select id="user-state" v-model="state">
            <option value="all">All accounts</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>
      <p class="ui-muted count" role="status">
        {{ rows.length }} of {{ allRows.length }} user{{ allRows.length === 1 ? '' : 's' }}
      </p>

      <div v-if="!rows.length" class="empty">
        <p class="ui-muted">No user matches these filters.</p>
        <BaseButton v-if="hasFilters" size="small" @click="resetFilters">Reset filters</BaseButton>
      </div>
      <div v-else class="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">User</th>
              <th scope="col">Role</th>
              <th scope="col">Account</th>
              <th scope="col" class="num">Bookings</th>
              <th scope="col" class="num">Spent</th>
              <th scope="col">Member since</th>
              <th scope="col"><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.id">
              <td>
                {{ row.name }}
                <small v-if="row.id === auth.currentUser?.id" class="you">(you)</small>
                <small class="ui-muted sub">{{ row.email }}</small>
                <small v-if="row.phone" class="ui-muted sub">{{ row.phone }}</small>
              </td>
              <td>{{ row.role === 'admin' ? 'Admin' : 'Customer' }}</td>
              <td><BaseBadge :status="row.active ? 'active' : 'inactive'" /></td>
              <td class="num">{{ row.bookings }}</td>
              <td class="num nw">{{ formatPrice(row.spent) }}</td>
              <td class="nw">{{ row.createdAt || '—' }}</td>
              <td>
                <div class="actions">
                  <BaseButton
                    size="small"
                    :variant="row.active ? 'danger' : 'secondary'"
                    :disabled="row.active && !!blocker(row, 'deactivate')"
                    :title="row.active ? blocker(row, 'deactivate') : ''"
                    @click="ask(row, row.active ? 'deactivate' : 'activate')"
                  >
                    {{ row.active ? 'Deactivate' : 'Reactivate' }}
                  </BaseButton>
                  <BaseButton
                    size="small"
                    :disabled="row.role === 'admin' && !!blocker(row, 'demote')"
                    :title="row.role === 'admin' ? blocker(row, 'demote') : ''"
                    @click="ask(row, row.role === 'admin' ? 'demote' : 'promote')"
                  >
                    {{ row.role === 'admin' ? 'Remove admin' : 'Make admin' }}
                  </BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="ui-muted note">
        A deactivated user cannot sign in; their bookings stay in the history. You cannot deactivate
        yourself, and at least one active administrator is always kept.
      </p>
    </BaseCard>

    <BaseModal
      v-model="dialogOpen"
      :title="pending ? ACTIONS[pending.action].title : ''"
      title-id="user-action-title"
    >
      <p v-if="pending">{{ ACTIONS[pending.action].text(pending.row) }}</p>
      <template #footer>
        <BaseButton @click="pending = null">Cancel</BaseButton>
        <BaseButton v-if="pending" :variant="ACTIONS[pending.action].variant" @click="confirm">
          {{ ACTIONS[pending.action].label }}
        </BaseButton>
      </template>
    </BaseModal>
  </section>
</template>

<style scoped>
.toolbar {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 180px) minmax(0, 180px);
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
  /* relative: keeps the absolute .sr-only header text inside the scroll area on phones */
  position: relative;
  overflow-x: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  min-width: 900px;
}
th,
td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid var(--border);
  vertical-align: middle;
}
th {
  font-size: 13px;
  color: var(--muted);
  white-space: nowrap;
}
.num {
  text-align: right;
}
.nw {
  white-space: nowrap;
}
.sub {
  display: block;
  font-size: 12px;
}
.you {
  font-size: 12px;
  color: var(--primary);
  font-weight: 700;
}
.actions {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
  white-space: nowrap;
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
@media (max-width: 760px) {
  .toolbar {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
