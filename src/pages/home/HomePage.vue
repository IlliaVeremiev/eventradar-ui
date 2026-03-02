<template>
  <q-page padding class="column">
    <div class="tw:mb-6 tw:flex tw:flex-col tw:gap-3">
      <div class="tw:flex tw:flex-col tw:sm:flex-row tw:flex-wrap tw:gap-2 tw:items-center">
        <q-input
          v-model="queryInput"
          dense outlined clearable
          placeholder="Search"
          class="tw:w-full tw:sm:w-56 tw:grow"
          debounce="400"
          @update:model-value="v => updateQuery({ q: v ? String(v).trim() : null })"
        >
          <template #prepend>
            <q-icon :name="mdiMagnify" size="18px" />
          </template>
        </q-input>

        <q-input
          v-model="placeInput"
          dense outlined clearable
          placeholder="Location"
          class="tw:w-full tw:sm:w-56 tw:grow"
          debounce="400"
          @update:model-value="v => updateQuery({ place: v ? String(v).trim().toLowerCase() : null })"
        >
          <template #prepend>
            <q-icon :name="mdiMapMarkerOutline" size="18px" />
          </template>
        </q-input>

        <q-input
          :model-value="date?.format('D MMM YYYY') ?? ''"
          dense outlined clearable readonly
          placeholder="Date"
          class="tw:w-full tw:sm:w-40 tw:grow"
          @clear="updateQuery({ date: null })"
        >
          <template #prepend>
            <q-icon :name="mdiCalendarOutline" size="18px" />
          </template>
          <q-popup-proxy cover transition-show="scale" transition-hide="scale">
            <q-date
              :model-value="date?.format('YYYY-MM-DD') ?? null"
              mask="YYYY-MM-DD"
              @update:model-value="v => updateQuery({ date: v ?? null })"
            />
          </q-popup-proxy>
        </q-input>

        <q-btn-group flat spread class="tw:grow tw:sm:w-64 tw:self-stretch">
          <q-btn
            v-for="quick in quickDates" :key="quick.label"
            :outline="!quick.active"
            :unelevated="quick.active"
            :color="quick.active ? 'primary' : 'gray'"
            dense no-caps
            :label="quick.label"
            class="tw:!px-3"
            @click="quick.active ? updateQuery({ date: null }) : updateQuery({ date: quick.value.format('YYYY-MM-DD') })"
          />
          <q-btn
            :outline="!future || !!date"
            :unelevated="future && !date"
            :color="future && !date ? 'primary' : 'gray'"
            dense no-caps
            label="Upcoming"
            class="tw:!px-3"
            @click="onUpcomingClick"
          />
        </q-btn-group>
      </div>

      <transition-group name="chip" tag="div" class="tw:flex tw:flex-wrap tw:gap-2 tw:items-center">
        <q-chip
          v-for="chip in activeChips" :key="chip.key"
          dense removable color="primary" text-color="white"
          :label="chip.label"
          @remove="chip.clear()"
        />
        <q-btn
          v-if="activeChips.length > 1"
          key="clear-all"
          flat dense no-caps
          label="Clear all"
          color="gray"
          @click="clearAll"
        />
      </transition-group>
    </div>

    <div
      v-if="!isFetching && !hasNextPage && events.length === 0"
      class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:py-20 tw:text-center text-gray tw:grow tw:mb-32"
    >
      <q-icon :name="mdiCalendarRemoveOutline" size="64px" class="tw:mb-4" />
      <div class="tw:text-xl tw:mb-2">No events found</div>
      <div class="text-body2">
        <template v-if="activeChips.length">
          <div>No results match your filters</div>
          <q-btn flat dense no-caps color="primary" label="Clear filters" @click="clearAll" />
        </template>
        <template v-else>
          Looks like there are no events available right now. Please check back later.
        </template>
      </div>
    </div>

    <q-infinite-scroll
      ref="infiniteScroll"
      :offset="800"
      @load="onLoad"
    >
      <template #default>
        <div class="tw:grid tw:grid-cols-1 tw:sm:grid-cols-2 tw:md:grid-cols-3 tw:lg:grid-cols-4 tw:gap-8">
          <event-card
            v-for="event in events" :key="event.id"
            :event="event"
          />
        </div>
      </template>

      <template #loading>
        <div class="tw:flex tw:justify-center tw:py-8">
          <q-spinner-dots size="40px" color="primary" />
        </div>
      </template>
    </q-infinite-scroll>

    <div v-if="!hasNextPage && events.length > 0" class="tw:text-center tw:py-10 text-gray">
      Nothing more to show — time to pick one!
      <q-icon :name="mdiEmoticonHappyOutline" size="24px" />
    </div>

    <q-page-sticky v-if="isError" position="bottom" :offset="[0, 18]">
      <div class="tw:w-dvw tw:px-4">
        <q-banner
          class="bg-warning text-white"
          rounded
          inline-actions
        >
          <template #default>
            Failed to load events
          </template>
          <template #action>
            <q-btn
              outline no-caps
              label="Retry"
              @click="refetch()"
            />
          </template>
        </q-banner>
      </div>
    </q-page-sticky>
  </q-page>
</template>

<script setup lang="ts">
import EventCard from 'pages/home/EventCard.vue'
import { mdiCalendarOutline, mdiCalendarRemoveOutline, mdiEmoticonHappyOutline, mdiMagnify, mdiMapMarkerOutline } from "@quasar/extras/mdi-v7";
import { useInfiniteQuery, useQueryClient } from "@tanstack/vue-query";
import api from "src/api";
import { computed, ref, useTemplateRef, watch } from "vue";
import { EventCollectionEntry } from "src/domain/event";
import dayjs, { Dayjs } from "dayjs";
import { useRoute, useRouter } from "vue-router";
import { QInfiniteScroll } from "quasar";

const PAGE_SIZE = 20
const STALE_TIME = 10 * 60 * 1000

interface QueryParams {
  place?: string | null;
  q?: string | null;
  date?: string | null;
  future?: boolean | null;
}

const route = useRoute()
const router = useRouter()
const queryClient = useQueryClient()

const infiniteScroll = useTemplateRef<QInfiniteScroll>('infiniteScroll')

const place = computed<string | null>(() => (route.query.place as string) || null)
const query = computed<string | null>(() => (route.query.q as string) || null)
const date = computed<Dayjs | null>(() => route.query.date ? dayjs(route.query.date as string) : null)
const future = computed<boolean>(() => route.query.future !== 'false')

const placeInput = ref<string>(place.value ?? '')
const queryInput = ref<string>(query.value ?? '')

watch(place, v => placeInput.value = v ?? '')
watch(query, v => queryInput.value = v ?? '')

const today = dayjs().startOf('day');
const tomorrow = today.add(1, 'day');

const quickDates = computed(() => [
  { label: 'Today', value: today, active: date.value?.isSame(today, 'day') ?? false },
  { label: 'Tomorrow', value: tomorrow, active: date.value?.isSame(tomorrow, 'day') ?? false },
])

const queryKey = ['events', place, query, date, future];

const activeChips = computed(() => {
  const chips = []
  if (query.value)
    chips.push({
      key: 'query', label: query.value, clear: () => {
        updateQuery({ q: null });
        queryInput.value = ''
      }
    })
  if (place.value)
    chips.push({
      key: 'place', label: place.value, clear: () => {
        updateQuery({ place: null });
        placeInput.value = ''
      }
    })
  if (date.value)
    chips.push({ key: 'date', label: date.value.format('D MMM YYYY'), clear: () => updateQuery({ date: null }) })
  if (!future.value && !date.value)
    chips.push({ key: 'future', label: 'All events', clear: () => updateQuery({ future: true }) })
  return chips
})

const { data, isError, isFetching, hasNextPage, fetchNextPage, refetch } = useInfiniteQuery({
  queryKey,
  queryFn: ({ pageParam, signal }) => api.searchEvents({
    page: pageParam,
    size: PAGE_SIZE,
    place: place.value ?? undefined,
    query: query.value ?? undefined,
    date: date.value ?? undefined,
    future: future.value || undefined,
  }, signal),
  initialPageParam: 1,
  getNextPageParam: (lastPage, _allPages, lastPageParam) => lastPage.hasNext ? lastPageParam + 1 : undefined,
  staleTime: STALE_TIME,
  enabled: false // Disabled to allow only manual triggering
})

const events = computed<EventCollectionEntry[]>(() => data.value?.pages.flatMap(p => p.content) ?? [])

/**
 * Cancelling pending queries and resetting infinite scroll when the query parameters change.
 */
watch([place, query, date, future], async () => {
  if (!infiniteScroll.value) {
    console.error('Infinite scroll component not found')
    return
  }
  await queryClient.cancelQueries({ queryKey })
  infiniteScroll.value.reset()
  infiniteScroll.value.resume()
  infiniteScroll.value.trigger()
})

async function onLoad(_index: number, done: (stop?: boolean) => void) {
  await fetchNextPage()
  done(!hasNextPage.value)
}

function updateQuery(params: QueryParams) {
  router.replace({
    query: {
      place: 'place' in params ? (params.place || undefined) : route.query.place,
      q: 'q' in params ? (params.q || undefined) : route.query.q,
      date: 'date' in params ? (params.date || undefined) : route.query.date,
      future: 'future' in params ? (params.future ? undefined : 'false') : route.query.future,
    }
  })
}

function onUpcomingClick() {
  if (future.value && !date.value) {
    updateQuery({ future: false })
  } else {
    updateQuery({ future: true, date: null })
  }
}

function clearAll() {
  placeInput.value = ''
  queryInput.value = ''
  router.replace({ query: { future: 'true' } })
}

</script>
<style scoped>
</style>
