<template>
  <q-page padding class="column">
    <div
      v-if="!isLoading && !hasNextPage && events.length === 0"
      class="tw:flex tw:flex-col tw:items-center tw:justify-center tw:py-20 tw:text-center text-gray tw:grow tw:mb-32"
    >
      <q-icon :name="mdiCalendarRemoveOutline" size="64px" class="tw:mb-4" />
      <div class="tw:textxl tw:mb-2">
        No events found
      </div>
      <div class="text-body2">
        Looks like there are no events available right now.
        Please check back later.
      </div>
    </div>

    <q-infinite-scroll
      v-else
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
import { mdiCalendarRemoveOutline, mdiEmoticonHappyOutline } from "@quasar/extras/mdi-v7";
import { useInfiniteQuery } from "@tanstack/vue-query";
import api from "src/api";
import { computed } from "vue";
import { EventCollectionEntry } from "src/domain/event";

const PAGE_SIZE = 20
const STALE_TIME = 10 * 60 * 1000

const {
  data,
  isError,
  isLoading,
  hasNextPage,
  fetchNextPage,
  refetch
} = useInfiniteQuery({
  queryKey: ['events'],
  queryFn: ({ pageParam }) => api.searchEvents({ page: pageParam, size: PAGE_SIZE }),
  initialPageParam: 1,
  getNextPageParam: (lastPage, _allPages, lastPageParam) => lastPage.hasNext ? lastPageParam + 1 : undefined,
  staleTime: STALE_TIME,
})

const events = computed<EventCollectionEntry[]>(() => data.value?.pages.flatMap(p => p.content) ?? [])

async function onLoad(_index: number, done: (stop?: boolean) => void) {
  await fetchNextPage()
  done(!hasNextPage.value)
}

</script>
