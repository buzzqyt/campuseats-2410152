export function sortMenuItems(items, sortBy) {
  const sortedItems = [...items]

  if (sortBy === 'price-low') {
    return sortedItems.sort((a, b) => a.price - b.price)
  }
  if (sortBy === 'price-high') {
    return sortedItems.sort((a, b) => b.price - a.price)
  }
  return sortedItems.sort(
    (a, b) => (b.popularity ?? 0) - (a.popularity ?? 0),
  )
}
