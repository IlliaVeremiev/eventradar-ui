<template>
  <div class="tw:flex tw:flex-col tw:items-center tw:m-4">
    <div class="tw:text-4xl tw:font-semibold tw:mb-8 tw:w-full tw:block tw:md:hidden">{{ event.title }}</div>

    <img
      class="tw:rounded-3xl tw:mb-4 tw:h-[180px] tw:w-full tw:object-cover"
      :src="event.image ?? 'https://cdn.quasar.dev/img/parallax1.jpg'" :alt="event.title"
    />

    <q-card class="tw:w-full tw:!rounded-3xl" flat bordered>
      <q-card-section v-if="event.sessions.length > 0" v-ripple @click="openCalendar" class="tw:cursor-pointer">
        <q-item>
          <q-item-section avatar>
            <q-icon :name="mdiCalendar" size="xl" color="primary" />
          </q-item-section>
          <q-item-section v-if="nextSession !== null" class="tw:font-medium">
            {{ nextSession.date.format('dddd, MMM D') }}
            <span v-if="nextSession.startTime !== null">· {{ nextSession.startTime.format('H:mm') }}</span>
          </q-item-section>
          <q-item-section v-else class="tw:font-medium">
            No future sessions
          </q-item-section>
        </q-item>
      </q-card-section>
      <q-separator inset />
      <q-card-section>
        <q-item>
          <q-item-section avatar>
            <q-icon :name="mdiMapMarkerOutline" size="xl" color="primary" />
          </q-item-section>
          <q-item-section>
            <div v-if="event.venueName" class="tw:font-semibold">{{ event.venueName }}</div>
            <div v-if="locationLine" class="text-gray tw:text-sm">{{ locationLine }}</div>
          </q-item-section>
        </q-item>
      </q-card-section>
    </q-card>
  </div>
</template>
<script setup lang="ts">
import { mdiCalendar, mdiMapMarkerOutline } from "@quasar/extras/mdi-v7";
import { EventModel } from "src/domain/event";
import { useQuasar } from "quasar";
import { computed } from "vue";
import dayjs from "dayjs";

const props = defineProps<{
  event: EventModel
}>()

const q = useQuasar();

const sessions = computed(() => props.event.sessions
  .map(session => ({
    ...session,
    expectedStartTime: session.date
      .set('hour', session.startTime?.hour() ?? 20)
      .set('minute', session.startTime?.minute() ?? 0)
  }))
  .sort((a, b) => a.expectedStartTime.diff(b.expectedStartTime)) ?? [])

const nextSession = computed(() => sessions.value.filter(e => e.expectedStartTime.isAfter(dayjs()))[0] ?? null)

async function openCalendar() {
  q.dialog({
    component: (await import('components/CalendarDialog.vue')).default,
    componentProps: {
      sessions: sessions.value,
      event: props.event
    }
  })
}

const locationLine = computed<string | null>(() => {
  if (props.event === null) {
    return null
  }
  const parts = [
    props.event.address,
    props.event.city,
    props.event.state,
    props.event.postalCode,
    props.event.countryCode,
  ].filter(Boolean)
  return parts.join(', ')
})

</script>
<style scoped>

</style>
