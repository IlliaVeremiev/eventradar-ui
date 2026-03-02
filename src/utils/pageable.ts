export interface Page<T> {
  content: T[],
  page: number,
  size: number,
  totalPages: number,
  totalElements: number,
  hasNext: boolean,
  hasPrevious: boolean
}

export function mapPage<T, R>(page: Page<T>, mapper: (v: T) => R): Page<R> {
  return {
    ...page,
    content: page.content.map(mapper)
  }
}

export interface Pageable {
  page?: number,
  size?: number
}
