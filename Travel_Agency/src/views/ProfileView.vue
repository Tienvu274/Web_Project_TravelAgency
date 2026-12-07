<template>
  <main class="page-container">
    <div class="page-intro"><h1>My profile</h1></div>
    <p class="ui-muted">
      Customer since {{ memberSince }} · {{ stats.bookings }} booking{{
        stats.bookings === 1 ? '' : 's'
      }}
    </p>

    <div class="layout">
      <div class="forms">
        <BaseCard title="Personal information">
          <form class="fields" novalidate @submit.prevent="saveProfile">
            <div class="row">
              <BaseInput
                id="profile-first-name"
                v-model="form.firstName"
                label="First name"
                autocomplete="given-name"
                maxlength="100"
                :error="errors.firstName"
                required
              />
              <BaseInput
                id="profile-last-name"
                v-model="form.lastName"
                label="Last name"
                autocomplete="family-name"
                maxlength="100"
                :error="errors.lastName"
                required
              />
            </div>
            <div class="row">
              <BaseInput
                id="profile-email"
                v-model="form.email"
                label="Email"
                type="email"
                autocomplete="email"
                :error="errors.email"
                required
              />
              <BaseInput
                id="profile-phone"
                v-model="form.phone"
                label="Phone"
                type="tel"
                autocomplete="tel"
                placeholder="+33 6 12 34 56 78"
                :error="errors.phone"
              />
            </div>
            <div class="ui-actions end">
              <BaseButton type="button" :disabled="!profileChanged" @click="resetProfile"
                >Cancel</BaseButton
              >
              <BaseButton type="submit" variant="primary" :disabled="!profileChanged"
                >Save changes</BaseButton
              >
            </div>
          </form>
        </BaseCard>

        <BaseCard title="Change password">
          <form class="fields" novalidate @submit.prevent="savePassword">
            <BaseInput
              id="profile-current-password"
              v-model="password.current"
              label="Current password"
              type="password"
              autocomplete="current-password"
              :error="passwordErrors.current"
              required
            />
            <div class="row">
              <BaseInput
                id="profile-new-password"
                v-model="password.next"
                label="New password (8 characters min.)"
                type="password"
                autocomplete="new-password"
                :error="passwordErrors.next"
                required
              />
              <BaseInput
                id="profile-confirm-password"
                v-model="password.confirm"
                label="Confirm the new password"
                type="password"
                autocomplete="new-password"
                :error="passwordErrors.confirm"
                required
              />
            </div>
            <div class="ui-actions end">
              <BaseButton type="submit" variant="primary" :disabled="savingPassword">{{
                savingPassword ? 'Saving...' : 'Change password'
              }}</BaseButton>
            </div>
          </form>
        </BaseCard>
      </div>

      <BaseCard title="Summary">
        <dl class="stats">
          <dt>Upcoming trips</dt>
          <dd>{{ stats.upcoming }}</dd>
          <dt>Total booked <small>(excl. cancelled)</small></dt>
          <dd>{{ euro(stats.total) }}</dd>
          <dt>Wishlist</dt>
          <dd>{{ stats.wishlist }} package{{ stats.wishlist === 1 ? '' : 's' }}</dd>
        </dl>
        <RouterLink :to="{ name: 'my-bookings' }">See my bookings</RouterLink>
        <p class="ui-muted note">Data stored locally in this browser (localStorage).</p>
      </BaseCard>
    </div>
  </main>
</template>

<script>
import { mapStores } from 'pinia'
import BaseButton from '../components/BaseButton.vue'
import BaseCard from '../components/BaseCard.vue'
import BaseInput from '../components/BaseInput.vue'
import { changePassword, updateProfile } from '../services/profile.js'
import { useAuthStore } from '../stores/auth.js'
import { useBookingStore } from '../stores/bookings.js'
import { useNotificationStore } from '../stores/notifications.js'
import { usePackageStore } from '../stores/packages.js'
import { displayStatus } from '../utils/adminBookings.js'
import { todayISO } from '../utils/adminPackages.js'
import { CANCELLABLE_STATUSES } from '../utils/bookingRecords.js'
import { formatEuro, round2 } from '../utils/pricing.js'

const emptyPassword = () => ({ current: '', next: '', confirm: '' })

export default {
  name: 'ProfileView',
  components: { BaseButton, BaseCard, BaseInput },
  data() {
    return {
      form: this.profileForm(),
      errors: {},
      password: emptyPassword(),
      passwordErrors: {},
      savingPassword: false,
    }
  },
  computed: {
    ...mapStores(useAuthStore, useBookingStore, useNotificationStore, usePackageStore),
    user() {
      return this.authStore.currentUser
    },
    profileChanged() {
      const saved = this.profileForm()
      return Object.keys(saved).some((key) => String(this.form[key]).trim() !== saved[key])
    },
    memberSince() {
      const date = new Date(this.user?.createdAt)
      if (Number.isNaN(date.getTime())) return '—'
      return new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(date)
    },
    stats() {
      const today = todayISO()
      const bookings = this.bookingsStore.myBookings
      const statuses = bookings.map((booking) =>
        displayStatus(booking, this.packagesStore.getById(booking.packageId), today),
      )
      return {
        bookings: bookings.length,
        upcoming: statuses.filter((status) => CANCELLABLE_STATUSES.includes(status)).length,
        total: round2(
          bookings
            .filter((booking, i) => statuses[i] !== 'cancelled')
            .reduce((sum, booking) => sum + (Number(booking.price?.total) || 0), 0),
        ),
        wishlist: Array.isArray(this.user?.wishlist) ? this.user.wishlist.length : 0,
      }
    },
  },
  methods: {
    euro: formatEuro,
    profileForm() {
      const user = useAuthStore().currentUser ?? {}
      return {
        firstName: user.firstName ?? '',
        lastName: user.lastName ?? '',
        email: user.email ?? '',
        phone: user.phone ?? '',
      }
    },
    resetProfile() {
      this.form = this.profileForm()
      this.errors = {}
    },
    saveProfile() {
      try {
        const result = updateProfile(this.user.id, this.form)
        this.errors = result.errors
        if (!result.ok) return
        this.form = this.profileForm()
        this.notificationsStore.success('Profile updated')
      } catch (error) {
        this.notificationsStore.error(error.message)
      }
    },
    async savePassword() {
      if (this.savingPassword) return
      this.savingPassword = true
      try {
        const result = await changePassword(this.user.id, this.password)
        this.passwordErrors = result.errors
        if (!result.ok) return
        this.password = emptyPassword()
        this.notificationsStore.success('Password changed')
      } catch (error) {
        this.notificationsStore.error(error.message)
      } finally {
        this.savingPassword = false
      }
    },
  },
}
</script>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 20px;
  align-items: start;
}
.forms {
  display: grid;
  gap: 20px;
  min-width: 0;
}
.fields {
  display: grid;
  gap: 16px;
}
.row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}
.end {
  justify-content: flex-end;
}
.stats {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px 12px;
  margin: 0 0 16px;
}
.stats dd {
  margin: 0;
  font-weight: 700;
  text-align: right;
}
.stats small {
  color: var(--muted);
}
.note {
  margin: 12px 0 0;
  font-size: 13px;
}
@media (max-width: 860px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 600px) {
  .row {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
