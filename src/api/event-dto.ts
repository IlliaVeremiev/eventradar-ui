import { EventModelSource } from "src/domain/event";
import { Dayjs } from "dayjs";
import { Pageable } from "src/utils/pageable";

export interface EventsSearchParams extends Pageable {
  query?: string | null | undefined
  place?: string | null | undefined
  date?: Dayjs | null | undefined
  future?: boolean | undefined
}

export interface EventCollectionEntryResponse {
  id: string;
  title: string;
  image: string | null;
  date: string | null;
  startTime: string | null;
  timezone: string | null;
}

export interface EventModelResponse {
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
  sessions: EventSessionResponse[];
  sources: EventModelSource[];
}

interface EventSessionResponse {
  date: string;
  startTime: string | null;
  endTime: string | null;
}
