<template>
  <div class="tw:hover:scale-99 tw:transition">
    <router-link :to="{ name: 'event', params: { id: event.id } }">
      <img
        class="tw:rounded-3xl tw:mb-2 tw:h-[180px] tw:sm:h-[160px] tw:md:h-[140px] tw:lg:h-[120px] tw:w-full tw:object-cover"
        :src="event.image ?? 'https://cdn.quasar.dev/img/parallax1.jpg'" :alt="event.title"
      />
      <div>
        <div class="tw:font-bold">{{ event.title }}</div>
        <div v-if="event.date !== null" class="text-gray">
          {{ event.date.format('ddd, MMM D') }}
          <span v-if="event.startTime !== null">· {{ event.startTime.format('H:mm') }}</span>
        </div>
      </div>
    </router-link>
  </div>
</template>
<script setup lang="ts">
import { EventCollectionEntry } from "src/domain/event";

defineProps<{
  event: EventCollectionEntry
}>()

</script>
<style scoped>

</style>
