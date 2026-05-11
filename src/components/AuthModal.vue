<template>
  <q-dialog ref="dialogRef" @hide="onDialogHide" @show="onDialogShow">
    <q-card class="tw:w-90 tw:rounded-3xl! tw:p-2">
      <q-card-section class="tw:text-center tw:pb-2">
        <div class="tw:text-xl tw:font-semibold tw:mb-1">Sign in to EventRadar</div>
        <div class="tw:text-sm tw:text-gray-500">Sign in to get notified about events you like</div>
      </q-card-section>

      <q-card-section class="tw:flex tw:justify-center tw:py-4">
        <div ref="googleButtonRef">
          <q-skeleton
            type="QBtn"
            animation="wave"
            width="280px"
          />
        </div>
      </q-card-section>

      <q-card-section v-if="error" class="tw:text-center tw:pt-0">
        <div class="tw:text-sm tw:text-red-500">{{ error }}</div>
      </q-card-section>
    </q-card>
  </q-dialog>
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { useDialogPluginComponent } from 'quasar'
import { useAuth } from 'src/composables/useAuth'
import { CredentialResponse } from "google-one-tap";

defineEmits([
  ...useDialogPluginComponent.emits
])

const { dialogRef, onDialogHide, onDialogOK } = useDialogPluginComponent()

const { signInWithGoogle } = useAuth()
const googleButtonRef = useTemplateRef<HTMLDivElement>('googleButtonRef')
const error = ref<string | null>(null)

const scriptLoadPromise = loadGoogleScript()

function loadGoogleScript(): Promise<void> {
  if (window.google) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Google Sign-In'))
    document.head.appendChild(script)
  })
}

async function onDialogShow() {
  try {
    await scriptLoadPromise
  } catch {
    error.value = 'Could not load Google Sign-In. Please try again.'
    return
  }

  if (!googleButtonRef.value) return

  async function handleCredential(response: CredentialResponse) {
    try {
      error.value = null
      await signInWithGoogle(response.credential)
      onDialogOK()
    } catch {
      error.value = 'Sign in failed. Please try again.'
    }
  }

  window.google.accounts.id.initialize({
    client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
    callback: (response: CredentialResponse) => { handleCredential(response) },
  })

  window.google.accounts.id.renderButton(
    googleButtonRef.value,
    { type: 'standard', theme: 'outline', size: 'large', width: 280 }
  )
}
</script>
