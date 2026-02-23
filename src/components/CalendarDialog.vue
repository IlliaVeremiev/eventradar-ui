<template>
  <q-dialog ref="dialogRef" @hide="onDialogHide">
    <q-card class="q-dialog-plugin">
      <q-card-section>
        <q-list>
          <q-item>
            <div class="tw:text-lg">
              Sessions
            </div>
          </q-item>
          <q-separator/>
          <template v-for="(entrySessions, year) in entries" :key="year">
            <q-item-label header>{{ year }}</q-item-label>
            <q-item v-for="(session, index) in entrySessions" :key="index" :active="session.upcoming" :disable="!session.future">
              <q-item-section avatar>
                <div class="tw:p-2 tw:rounded-xl bg-primary text-white tw:font-semibold tw:w-14 tw:text-center">{{ session.date.format('ddd') }}</div>
              </q-item-section>
              <q-item-section>
                {{ session.date.format('MMMM D') }}
                <span v-if="session.startTime !== null">· {{ session.startTime.format('H:mm') }}</span>
              </q-item-section>
              <q-item-section side>
                <q-badge v-if="event.timezone" color="gray">
                  {{ event.timezone }}
                </q-badge>
              </q-item-section>
            </q-item>
          </template>
        </q-list>

      </q-card-section>
    </q-card>
  </q-dialog>
</template>
<script setup lang="ts">
import { useDialogPluginComponent } from 'quasar'
import { EventModel, EventSession } from "src/domain/event";

import { computed } from "vue";
import dayjs, { Dayjs } from "dayjs";

type SessionEntry = EventSession & { expectedStartTime: Dayjs }
type CalendarEntry = SessionEntry & { future: boolean, upcoming: boolean }

const props = defineProps<{
  sessions: SessionEntry[],
  event: EventModel,
}>()

defineEmits([
  ...useDialogPluginComponent.emits
])

const { dialogRef, onDialogHide } = useDialogPluginComponent()

const groupByYear = (acc: { [key: string]: CalendarEntry[] }, session: CalendarEntry) => {
  const year = session.date.year().toString();
  acc[year] = [...(acc[year] ?? []), session]
  return acc
}

const entries = computed(() => props.sessions
  .map(session => {
    const isFuture = session.expectedStartTime.isAfter(dayjs());
    return {
      ...session,
      future: isFuture,
      upcoming: isFuture && session.expectedStartTime.isBefore(dayjs().add(3, 'day'))
    }
  })
  .reduce(groupByYear, {} as { [key: string]: CalendarEntry[] })
)

</script>
<style scoped>

</style>
