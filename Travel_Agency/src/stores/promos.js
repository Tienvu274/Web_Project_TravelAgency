import { reactive } from 'vue'
import { collection } from './data.js'

let store
export function usePromoStore() {
  if (store) return store
  const data = collection('promos', 'code')
  const normalize = code => String(code ?? '').trim().toUpperCase()
  store = reactive({
    promos: data.items,
    getByCode: code => data.getById(normalize(code)),
    save(input) {
      const code = normalize(input.code)
      if (!code) throw new Error('Promo code is required')
      const record = { ...input, code }
      return data.getById(code) ? data.update(code, record) : data.create(record)
    },
    remove: code => data.update(normalize(code), { active: false }),
  })
  return store
}
