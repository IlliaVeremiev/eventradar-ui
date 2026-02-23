import dayjs, { Dayjs } from "dayjs";
import { EventCollectionEntryResponse, EventModelResponse } from "src/api/event-dto";

export interface EventCollectionEntry {
  id: string;
  title: string;
  image: string | null;
  date: Dayjs | null;
  startTime: Dayjs | null;
  timezone: string | null;
}

export function mapEventCollectionEntry(dto: EventCollectionEntryResponse): EventCollectionEntry {
  return {
    ...dto,
    date: dto.date ? dayjs(dto.date) : null,
    startTime: dto.startTime ? dayjs(dto.startTime) : null
  }
}

export interface EventModel {
  id: string;
  title: string;
  description: string | null;
  image: string | null;
  timezone: string | null;
  venueName: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  countryCode: string | null;
  postalCode: string | null;
  sessions: EventSession[];
  sources: EventModelSource[];
}

export interface EventSession {
  date: Dayjs;
  startTime: Dayjs | null;
  endTime: Dayjs | null;
}

export interface EventModelSource {
  url: string;
  domain: string;
}

export function mapEvent(dto: EventModelResponse): EventModel {
  return {
    ...dto,
    sessions: dto.sessions.map(session => ({
      ...session,
      date: dayjs(session.date),
      startTime: session.startTime ? dayjs(session.startTime) : null,
      endTime: session.endTime ? dayjs(session.endTime) : null
    }))
  }
}
