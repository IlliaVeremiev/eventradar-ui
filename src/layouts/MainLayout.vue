<template>
  <q-layout view="hhh lpR fFf" class="bg-root">

    <q-header bordered class="bg-root text-dark">
      <q-toolbar>
        <q-toolbar-title>
          <router-link :to="{ name: 'home' }">
            <q-avatar>
              <q-icon :name="mdiCalendarStarFourPoints" size="lg" />
            </q-avatar>
            <span class="tw:font-bold tw:italic">EVENTRADAR</span>
          </router-link>
        </q-toolbar-title>
      </q-toolbar>
    </q-header>

    <q-page-container>
      <router-view />
    </q-page-container>

  </q-layout>
</template>
<script setup lang="ts">

import { mdiCalendarStarFourPoints } from "@quasar/extras/mdi-v7";
</script>
