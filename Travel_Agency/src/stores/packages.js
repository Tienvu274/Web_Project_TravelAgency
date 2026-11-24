import { computed, reactive } from 'vue'
import { collection, id, timestamp } from './data.js'

let store
export function usePackageStore() {
  if (store) return store
  const data = collection('packages')
  store = reactive({
    packages: data.items,
    activePackages: computed(() => data.items.value.filter(pkg => pkg.active)),
    getById: data.getById,
    create(input) {
      return data.create({ ...input, id: id('pkg'), createdAt: timestamp(), active: input.active ?? true, featured: input.featured ?? false })
    },
    update: data.update,
    remove: packageId => data.update(packageId, { active: false }),
  })
  return store
}
