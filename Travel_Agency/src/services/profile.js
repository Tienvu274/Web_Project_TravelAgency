// User profile (T27 - Simo): personal information and password change.
// Returns { ok, errors } so the form can show one message per field.
import { useUserStore } from '../stores/users.js'
import { hashPassword, verifyPassword } from './password.js'
import { validatePasswordChange, validateProfile } from '../utils/validators.js'

const normalizeEmail = (email) =>
  String(email ?? '')
    .trim()
    .toLowerCase()

export function updateProfile(userId, form) {
  const users = useUserStore()
  if (!users.getById(userId)) throw new Error('Account not found')
  const errors = validateProfile(form)
  const email = normalizeEmail(form.email)
  if (
    !errors.email &&
    users.users.some((user) => user.id !== userId && normalizeEmail(user.email) === email)
  )
    errors.email = 'This email is already used by another account.'
  if (Object.keys(errors).length) return { ok: false, errors }
  users.update(userId, {
    firstName: String(form.firstName).trim(),
    lastName: String(form.lastName).trim(),
    email,
    phone: String(form.phone ?? '').trim(),
  })
  return { ok: true, errors: {} }
}

export async function changePassword(userId, form) {
  const users = useUserStore()
  const user = users.getById(userId)
  if (!user) throw new Error('Account not found')
  const errors = validatePasswordChange(form)
  if (Object.keys(errors).length) return { ok: false, errors }
  if (!(await verifyPassword(form.current, user.password)))
    return { ok: false, errors: { current: 'Current password is incorrect.' } }
  users.update(userId, { password: await hashPassword(form.next) })
  return { ok: true, errors: {} }
}
