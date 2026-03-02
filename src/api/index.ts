import axios from "axios";
import { EventCollectionEntryResponse, EventModelResponse, EventsSearchParams } from "src/api/event-dto";
import { EventCollectionEntry, EventModel, mapEvent, mapEventCollectionEntry } from "src/domain/event";
import { mapPage, Page } from "src/utils/pageable";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL
})

export default {
  searchEvents: async (params: EventsSearchParams, signal?: AbortSignal): Promise<Page<EventCollectionEntry>> => {
    const response = await api.get<Page<EventCollectionEntryResponse>>("/events", {
      params: {
        ...params,
        date: params.date?.format('YYYY-MM-DD'),
      },
      ...(signal && { signal })
    })
    return mapPage(response.data, mapEventCollectionEntry)
  },
  getEvent: async (id: string): Promise<EventModel> => {
    const response = await api.get<EventModelResponse>(`/events/${id}`)
    return mapEvent(response.data)
  }
};
