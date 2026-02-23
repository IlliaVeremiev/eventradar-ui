<template>
  <q-page class="tw:flex tw:flex-col tw:justify-items-center tw:h-full">
    <div class="tw:max-w-5xl tw:w-full">
      <div class="tw:flex tw:flex-col-reverse tw:md:grid tw:grid-cols-[60%_1fr] tw:md:gap-2">
        <div class="tw:relative tw:m-4 tw:mb-8">
          <event-content-column v-if="event !== null" :event="event" />
        </div>
        <div class="tw:relative tw:md:sticky tw:md:top-[1rem] 1tw:md:h-[calc(100vh-1rem)] tw:md:overflow-y-auto tw:mt-[1rem]">
          <event-info-column v-if="event !== null" :event="event" />
        </div>
      </div>
    </div>
  </q-page>
</template>
<script setup lang="ts">
import { computed, onBeforeMount, shallowRef } from "vue";
import { useRoute } from "vue-router";
import { EventModel } from "src/domain/event";
import api from "src/api";
import EventInfoColumn from "pages/event/EventInfoColumn.vue";
import EventContentColumn from "pages/event/EventContentColumn.vue";

const route = useRoute()

const eventId = computed(() => route.params.id as string)
const event = shallowRef<EventModel | null>(null)

async function loadEvent() {
  event.value = await api.getEvent(eventId.value)
}

onBeforeMount(() => {
  loadEvent();
})

</script>
<style scoped>

</style>
