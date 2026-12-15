export function sortMenu(items, sortBy) {
  const sortedItems = [...items]

  if (sortBy === 'price-low') {
    sortedItems.sort((a, b) => a.price - b.price)
  } else if (sortBy === 'price-high') {
    sortedItems.sort((a, b) => b.price - a.price)
  } else if (sortBy === 'popular') {
    sortedItems.sort((a, b) => b.popularity - a.popularity)
  }

  return sortedItems
}