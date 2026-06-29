export function toCatalogOptions(
  items: Array<{ id: string; description: string }>,
) {
  return items.map((i) => ({ value: i.id, label: i.description }))
}
