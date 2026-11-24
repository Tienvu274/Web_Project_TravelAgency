import { readonly, ref } from 'vue'
import { load, save, STORAGE_KEYS } from '../services/storage.js'

const collections = new Map()
export const id = prefix => `${prefix}_${crypto.randomUUID()}`
export const timestamp = () => new Date().toISOString()

export function collection(name, keyField = 'id') {
  if (!collections.has(name)) {
    const key = STORAGE_KEYS[name]
    if (!key || name === 'session') throw new Error(`Unknown collection: ${name}`)
    const state = ref(load(key) ?? [])
    function commit(next) {
      const snapshot = JSON.parse(JSON.stringify(next))
      save(key, snapshot)
      state.value = snapshot
    }
    const getById = value => state.value.find(item => item[keyField] === value) ?? null
    collections.set(name, {
      items: readonly(state),
      commit,
      getById: value => readonly(state).value.find(item => item[keyField] === value) ?? null,
      create(record) {
        const value = record[keyField]
        if (typeof value !== 'string' || !value) throw new Error(`${keyField} is required`)
        if (getById(value)) throw new Error(`Duplicate ${keyField}: ${value}`)
        commit([...state.value, record])
        return readonly(state).value.find(item => item[keyField] === value)
      },
      update(value, patch) {
        const current = getById(value)
        if (!current) throw new Error('Record not found')
        commit(state.value.map(item => item[keyField] === value ? { ...item, ...patch, [keyField]: value } : item))
        return readonly(state).value.find(item => item[keyField] === value)
      },
    })
  }
  return collections.get(name)
}
