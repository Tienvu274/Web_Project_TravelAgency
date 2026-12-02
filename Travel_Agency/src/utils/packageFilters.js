export function filterPackages(packages, query = {}) {
  const search = String(query.q ?? '')
    .trim()
    .toLowerCase()
  const result = packages.filter(
    (p) =>
      (!search ||
        [p.title, p.destination, p.country, p.description]
          .join(' ')
          .toLowerCase()
          .includes(search)) &&
      (!query.category || p.category === query.category) &&
      (!query.maxPrice || p.pricePerAdult <= Number(query.maxPrice)) &&
      (!query.maxDays || p.durationDays <= Number(query.maxDays)),
  )
  const sorters = {
    price: (a, b) => a.pricePerAdult - b.pricePerAdult,
    '-price': (a, b) => b.pricePerAdult - a.pricePerAdult,
    duration: (a, b) => a.durationDays - b.durationDays,
    title: (a, b) => a.title.localeCompare(b.title),
  }
  if (Object.hasOwn(sorters, query.sort)) result.sort(sorters[query.sort])
  return result
}
export function paginate(items, requested, size = 6) {
  const pages = Math.max(1, Math.ceil(items.length / size))
  const page = Math.min(pages, Math.max(1, Math.floor(Number(requested) || 1)))
  return { pages, page, items: items.slice((page - 1) * size, page * size) }
}
