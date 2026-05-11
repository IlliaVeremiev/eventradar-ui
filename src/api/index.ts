import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

import { EventCollectionEntryResponse, EventModelResponse, EventsSearchParams } from 'src/api/event-dto'
import { EventCollectionEntry, EventModel, mapEvent, mapEventCollectionEntry } from 'src/domain/event'
import { mapPage, Page } from 'src/utils/pageable'

type TokensRefreshedCallback = (tokens: { accessToken: string; refreshToken: string }) => void
type AuthExpiredCallback = () => void

let onTokensRefreshed: TokensRefreshedCallback | null = null
let onAuthExpired: AuthExpiredCallback | null = null

export function registerAuthCallbacks(callbacks: {
  onTokensRefreshed: TokensRefreshedCallback
  onAuthExpired: AuthExpiredCallback
}) {
  onTokensRefreshed = callbacks.onTokensRefreshed
  onAuthExpired = callbacks.onAuthExpired
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use((response) => response, async (error: AxiosError) => {
  const original = error.config!
  const refreshToken = localStorage.getItem('refresh_token')

  const retryable = original as RetryableConfig
  if (error.response?.status === 401 && refreshToken && !retryable._retry) {
    retryable._retry = true
    try {
      const { data } = await api.post<{ accessToken: string; refreshToken: string }>('/auth/refresh', { refreshToken })
      onTokensRefreshed?.(data)
      original.headers.Authorization = `Bearer ${data.accessToken}`
      return api(original)
    } catch {
      onAuthExpired?.()
    }
  }

  return Promise.reject(error)
})

export default {
  searchEvents: async (params: EventsSearchParams, signal?: AbortSignal): Promise<Page<EventCollectionEntry>> => {
    const response = await api.get<Page<EventCollectionEntryResponse>>('/events', {
      params: {
        ...params,
        date: params.date?.format('YYYY-MM-DD'),
      },
      ...(signal && { signal }),
    })
    return mapPage(response.data, mapEventCollectionEntry)
  },

  getEvent: async (id: string): Promise<EventModel> => {
    const response = await api.get<EventModelResponse>(`/events/${id}`)
    return mapEvent(response.data)
  },

  signInWithGoogle: async (credential: string): Promise<{ accessToken: string; refreshToken: string; }> => {
    const response = await api.post<{ accessToken: string; refreshToken: string; }>('/auth/google', {
      credential,
    })
    return response.data
  },

  logout: async (refreshToken: string): Promise<void> => {
    await api.post('/auth/logout', { refreshToken })
  },

  getFollowStatus: async (eventId: string): Promise<boolean> => {
    const response = await api.get<{ following: boolean }>(`/events/${eventId}/follow`)
    return response.data.following
  },

  followEvent: async (eventId: string): Promise<void> => {
    await api.post(`/events/${eventId}/follow`)
  },

  unfollowEvent: async (eventId: string): Promise<void> => {
    await api.delete(`/events/${eventId}/follow`)
  },
}
