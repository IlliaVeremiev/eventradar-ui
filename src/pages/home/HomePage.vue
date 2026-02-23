<template>
  <q-page padding>
    <div class="tw:grid tw:grid-cols-1 tw:sm:grid-cols-2 tw:md:grid-cols-3 tw:lg:grid-cols-4 tw:gap-8">
      <event-card
        v-for="event in events" :key="event.id"
        :event="event"
      />
    </div>
  </q-page>
</template>
<script setup lang="ts">
import { shallowRef } from "vue";
import api from "src/api";
import { EventCollectionEntry } from "src/domain/event";
import EventCard from "pages/home/EventCard.vue";

const events = shallowRef<EventCollectionEntry[]>([])

async function loadEvents() {
  events.value = await api.searchEvents();
}

loadEvents();

</script>
<style scoped>

</style>
