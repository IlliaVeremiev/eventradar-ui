import axios from "axios";
import { EventCollectionEntryResponse, EventModelResponse } from "src/api/event-dto";
import { EventCollectionEntry, EventModel, mapEvent, mapEventCollectionEntry } from "src/domain/event";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL
})

export default {
  searchEvents: async (): Promise<EventCollectionEntry[]> => {
    const response = await api.get<EventCollectionEntryResponse[]>("/events");
    return response.data.map(mapEventCollectionEntry);
  },
  getEvent: async (id: string): Promise<EventModel> => {
    const response = await api.get<EventModelResponse>(`/events/${id}`);
    return mapEvent(response.data);
  }
};
