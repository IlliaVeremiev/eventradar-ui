<template>
  <div class="tw:flex tw:flex-col tw:items-center tw:m-4">
    <div class="tw:text-4xl tw:font-semibold tw:mb-8 tw:w-full tw:block tw:md:hidden">{{ event.title }}</div>

    <img
      class="tw:rounded-3xl tw:mb-4 tw:h-45 tw:w-full tw:object-cover"
      :src="event.image ?? 'https://cdn.quasar.dev/img/parallax1.jpg'" :alt="event.title"
    />

    <q-card class="tw:w-full tw:rounded-3xl!" flat bordered>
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

    <div class="tw:my-4 tw:w-full">
      <q-skeleton
        v-if="isFollowing === null"
        type="QBtn"
        animation="wave"
        width="100%"
        class="tw:rounded-3xl!"
      />
      <q-btn
        v-else-if="isFollowing === false"
        label="Notify Me"
        :icon="mdiBellOutline"
        color="primary"
        :loading="followLoading"
        unelevated rounded no-caps
        class="full-width tw:mt-4"
        @click="loginAndFollow"
      />
      <q-btn
        v-else-if="isAuthenticated"
        label="Following"
        :icon="mdiBellCheck"
        color="primary"
        :loading="followLoading"
        unelevated rounded no-caps
        class="full-width tw:mt-4"
        @click="unfollow"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { mdiBellCheck, mdiBellOutline, mdiCalendar, mdiMapMarkerOutline } from '@quasar/extras/mdi-v7'
import { EventModel } from 'src/domain/event'
import { useQuasar } from 'quasar'
import { computed, onBeforeMount, ref } from 'vue'
import dayjs from 'dayjs'
import { useAuth } from 'src/composables/useAuth'
import AuthModal from "components/AuthModal.vue";
import api from "src/api";

const props = defineProps<{
  event: EventModel
}>()

const q = useQuasar()
const { isAuthenticated } = useAuth()

const isFollowing = ref<boolean | null>(null)
const followLoading = ref(false)

onBeforeMount(async () => {
  if (isAuthenticated.value) {
    await loadStatus()
  } else {
    isFollowing.value = false
  }
})

async function loadStatus() {
  try {
    isFollowing.value = await api.getFollowStatus(props.event.id)
  } catch (e) {
    console.error(e)
    isFollowing.value = false
  }
}

async function loginAndFollow() {
  if (!isAuthenticated.value) {
    q.dialog({
      component: AuthModal
    }).onOk(() => {
      follow()
    })
    return
  }
  await follow()
}

async function follow() {
  try {
    followLoading.value = true
    await api.followEvent(props.event.id)
    isFollowing.value = true
  } catch (e) {
    q.notify({ type: 'negative', message: 'Something went wrong. Please try again.' })
  } finally {
    followLoading.value = false
  }
}

async function unfollow() {
  try {
    followLoading.value = true
    await api.unfollowEvent(props.event.id)
    isFollowing.value = false
  } catch (e) {
    q.notify({ type: 'negative', message: 'Something went wrong. Please try again.' })
  } finally {
    followLoading.value = false
  }
}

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
