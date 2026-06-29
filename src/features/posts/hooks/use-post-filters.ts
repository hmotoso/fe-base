import {
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  useQueryStates,
} from 'nuqs'

export const postFilterParsers = {
  page: parseAsInteger.withDefault(1),
  limit: parseAsInteger.withDefault(10),
  q: parseAsString.withDefault(''),
  userId: parseAsString.withDefault(''),
  tags: parseAsArrayOf(parseAsString).withDefault([]),
}

export const EMPTY_POST_FILTERS = {
  q: postFilterParsers.q.defaultValue,
  userId: postFilterParsers.userId.defaultValue,
  tags: postFilterParsers.tags.defaultValue,
}

export function usePostFilters() {
  const [filters, setFilters] = useQueryStates(postFilterParsers)

  function applyFilters(next: Partial<typeof filters>) {
    void setFilters({ ...next, page: 1 })
  }

  function clearFilters() {
    void setFilters({ ...EMPTY_POST_FILTERS, page: 1 })
  }

  function setPage(page: number) {
    void setFilters({ page })
  }

  function setPageSize(limit: number) {
    void setFilters({ limit, page: 1 })
  }

  return { filters, applyFilters, clearFilters, setPage, setPageSize }
}
