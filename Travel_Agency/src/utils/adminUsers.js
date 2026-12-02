// Admin user management (T24). Pure helpers: no store access, safe on hand-edited data.

const normalize = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()

export function buildUserRows(users, bookings) {
  const counts = new Map()
  for (const b of bookings ?? []) {
    if (!b?.userId) continue
    const c = counts.get(b.userId) ?? { bookings: 0, spent: 0 }
    c.bookings += 1
    if (b.status !== 'cancelled') c.spent += Number(b.price?.total) || 0
    counts.set(b.userId, c)
  }
  return (users ?? [])
    .filter((u) => u && typeof u === 'object' && u.id)
    .map((u) => ({
      id: u.id,
      name: [u.firstName, u.lastName].filter(Boolean).join(' ') || u.email || u.id,
      email: u.email ?? '',
      phone: u.phone ?? '',
      role: u.role === 'admin' ? 'admin' : 'customer',
      active: u.active !== false,
      createdAt: typeof u.createdAt === 'string' ? u.createdAt.slice(0, 10) : '',
      bookings: counts.get(u.id)?.bookings ?? 0,
      spent: Math.round((counts.get(u.id)?.spent ?? 0) * 100) / 100,
    }))
}

export function filterUsers(rows, { query = '', role = 'all', state = 'all' } = {}) {
  const q = normalize(query)
  return rows.filter((row) => {
    if (role !== 'all' && row.role !== role) return false
    if (state === 'active' && !row.active) return false
    if (state === 'inactive' && row.active) return false
    return !q || [row.name, row.email, row.phone].some((field) => normalize(field).includes(q))
  })
}

const activeAdmins = (users) =>
  (users ?? []).filter((u) => u?.role === 'admin' && u.active !== false).length

/**
 * Why an admin action is refused ('' when allowed). The admin can never lock himself out,
 * and the portal always keeps at least one active administrator.
 */
export function userActionBlocker(user, action, currentUserId, users) {
  if (!user) return 'User not found.'
  const isLastAdmin = user.role === 'admin' && user.active !== false && activeAdmins(users) <= 1
  if (action === 'deactivate') {
    if (user.id === currentUserId) return 'You cannot deactivate your own account.'
    if (isLastAdmin) return 'At least one active administrator is required.'
  }
  if (action === 'demote') {
    if (user.id === currentUserId) return 'You cannot remove your own admin role.'
    if (isLastAdmin) return 'At least one active administrator is required.'
  }
  return ''
}
