import { defineBoot } from '#q-app/wrappers'
import { registerAuthCallbacks } from 'src/api'
import { useAuthStore } from 'src/stores/auth'

export default defineBoot(() => {
  const authStore = useAuthStore()
  registerAuthCallbacks({
    onTokensRefreshed: (tokens) => authStore.setTokens(tokens.accessToken, tokens.refreshToken),
    onAuthExpired: () => authStore.clearTokens(),
  })
})
