import { computed } from 'vue'
import { defineStore } from 'pinia'
import { collection, id, timestamp } from './data.js'

export const usePackageStore = defineStore('packages', () => {
  const data = collection('packages')
  return {
    packages: data.items,
    activePackages: computed(() => data.items.value.filter((pkg) => pkg.active)),
    getById: data.getById,
    create(input) {
      return data.create({
        ...input,
        id: id('pkg'),
        createdAt: timestamp(),
        active: input.active ?? true,
        featured: input.featured ?? false,
      })
    },
    update: data.update,
    remove: (packageId) => data.update(packageId, { active: false }),
  }
})
