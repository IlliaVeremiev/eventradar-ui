import { computed } from 'vue'
import { useAuthStore } from 'src/stores/auth'
import api from 'src/api'

export function useAuth() {
  const authStore = useAuthStore()

  async function signInWithGoogle(credential: string) {
    const tokens = await api.signInWithGoogle(credential)
    authStore.setTokens(tokens.accessToken, tokens.refreshToken)
  }

  function logout() {
    const refreshToken = authStore.refreshToken
    authStore.clearTokens()
    if (refreshToken) {
      api.logout(refreshToken).catch(() => {})
    }
  }

  return {
    isAuthenticated: computed(() => authStore.isAuthenticated),
    signInWithGoogle,
    logout,
  }
}
