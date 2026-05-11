import { computed, type Ref } from 'vue'
import { useInfiniteQuery } from '@tanstack/vue-query'
import api from 'src/api'
import type { Dayjs } from 'dayjs'
import type { EventCollectionEntry } from 'src/domain/event'

const PAGE_SIZE = 20
const STALE_TIME = 10 * 60 * 1000

interface EventFilters {
  place: Ref<string | null>
  query: Ref<string | null>
  date: Ref<Dayjs | null>
  future: Ref<boolean>
}

export function useEvents({ place, query, date, future }: EventFilters) {
  const queryKey = ['events', place, query, date, future]

  const result = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam, signal }) =>
      api.searchEvents(
        {
          page: pageParam,
          size: PAGE_SIZE,
          place: place.value ?? undefined,
          query: query.value ?? undefined,
          date: date.value ?? undefined,
          future: future.value || undefined,
        },
        signal
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _allPages, lastPageParam) => lastPage.hasNext ? lastPageParam + 1 : undefined,
    staleTime: STALE_TIME,
    enabled: false,
  })

  const events = computed<EventCollectionEntry[]>(() => result.data.value?.pages.flatMap((p) => p.content) ?? [])

  return { ...result, events, queryKey }
}
