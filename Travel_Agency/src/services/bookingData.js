import { load, STORAGE_KEYS } from './storage.js'
import { usePackageStore } from '../stores/packages.js'
import { usePromoStore } from '../stores/promos.js'

export function getPackage(id) {
  const pkg = usePackageStore().getById(id)
  return pkg?.active ? pkg : null
}

export const getBookings = () => load(STORAGE_KEYS.bookings) ?? []
export const getPromos = () => usePromoStore().promos
export const saveDraft = (packageId, draft) =>
  sessionStorage.setItem('ta_draft_' + packageId, JSON.stringify(draft))

export function loadDraft(packageId) {
  try {
    const saved = JSON.parse(sessionStorage.getItem('ta_draft_' + packageId))
    if (!saved || typeof saved !== 'object') return null
    const raw = saved.draft ?? {}
    const adults =
      Number.isInteger(raw.adults) && raw.adults >= 1 && raw.adults <= 9 ? raw.adults : 1
    const children =
      Number.isInteger(raw.children) && raw.children >= 0 && adults + raw.children <= 9
        ? raw.children
        : 0
    const count = adults + children
    const names = Array.from({ length: count }, (_, index) =>
      typeof raw.names?.[index] === 'string' ? raw.names[index] : '',
    )
    return {
      step: Number.isInteger(saved.step) ? Math.max(0, Math.min(2, saved.step)) : 0,
      draft: {
        date: typeof raw.date === 'string' ? raw.date : '',
        adults,
        children,
        names,
        optionIds: Array.isArray(raw.optionIds)
          ? raw.optionIds.filter((id) => typeof id === 'string')
          : [],
        promoCode: typeof raw.promoCode === 'string' ? raw.promoCode : null,
      },
    }
  } catch {
    return null
  }
}

export const clearDraft = (packageId) => sessionStorage.removeItem('ta_draft_' + packageId)
