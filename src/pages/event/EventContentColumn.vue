<template>
  <div class="tw:md:block tw:hidden">
    <div class="tw:text-4xl tw:font-semibold tw:mt-4">{{ event.title }}</div>
    <q-separator class="tw:!my-4" />
  </div>

  <div v-if="event.description">
    <div class="tw:text-xs tw:uppercase tw:font-semibold tw:tracking-widest tw:my-2">About</div>
    <div class="tw:text-sm tw:leading-relaxed tw:whitespace-pre-line">
      {{ event.description }}
    </div>
  </div>

  <div v-if="event.sources.length" class="tw:mt-4">
    <div class="tw:text-xs tw:uppercase tw:font-semibold tw:tracking-widest tw:my-2">Sources</div>
    <div class="tw:flex tw:flex-wrap tw:gap-2">
      <a
        v-for="source in event.sources"
        :key="source.url"
        :href="source.url"
        target="_blank"
        class="tw:flex tw:items-center tw:gap-1.5 tw:text-xs tw:px-3 tw:py-1.5 text-info"
      >
        <q-icon name="link" size="12px" />
        {{ source.domain }}
      </a>
    </div>
  </div>
</template>
<script setup lang="ts">
import { EventModel } from "src/domain/event";

defineProps<{
  event: EventModel
}>()

</script>
<style scoped>

</style>
