<template>
  <q-page padding>
    <q-infinite-scroll
      :offset="800"
      @load="onLoad"
    >
      <div class="tw:grid tw:grid-cols-1 tw:sm:grid-cols-2 tw:md:grid-cols-3 tw:lg:grid-cols-4 tw:gap-8">
        <event-card
          v-for="event in events" :key="event.id"
          :event="event"
        />
      </div>
    </q-infinite-scroll>
  </q-page>
</template>
<script setup lang="ts">
import { shallowRef } from "vue";
import api from "src/api";
import { EventCollectionEntry } from "src/domain/event";
import EventCard from "pages/home/EventCard.vue";

const events = shallowRef<EventCollectionEntry[]>([])

async function onLoad(index: number, done: (stop?: boolean) => void): Promise<void> {
  const page = await api.searchEvents({ page: index, size: 20 });
  events.value = [...events.value, ...page.content];
  done(!page.hasNext)
}

</script>
<style scoped>

</style>
