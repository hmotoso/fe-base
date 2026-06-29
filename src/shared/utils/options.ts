export function toCodeOptions(
  items: Array<{ id: string; code: string; description: string }>,
) {
  return items.map((i) => ({
    value: i.id,
    label: `${i.code} - ${i.description}`,
  }))
}
