export type EventMode = 'offline' | 'online';

export type EventStatus = 'draft' | 'published' | 'closed' | 'cancelled';

export interface TicketCategoryInput {
  id?: string;
  name: string;
  capacity: number;
}

export interface PageConfig {
  heroTitle?: string;
  heroSubtitle?: string;
  accentColor?: string;
  backgroundColor?: string;
  showSchedule?: boolean;
  showVenue?: boolean;
  showOrganizer?: boolean;
  sectionOrder?: Array<'about' | 'schedule' | 'venue' | 'organizer' | 'tickets'>;
}

export type FormFieldType =
  | 'text'
  | 'email'
  | 'phone'
  | 'number'
  | 'textarea'
  | 'select'
  | 'checkbox';

export interface FormField {
  id: string;
  label: string;
  type: FormFieldType;
  required: boolean;
  placeholder?: string;
  options?: string[];
}

export interface CreateEventPayload {
  title: string;
  description: string;
  category: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: EventMode;
  venue: string;
  organizerDetails: string;
  contactInfo: string;
  bannerUrl?: string | null;
  logoUrl?: string | null;
  status?: EventStatus;
  maxRegistrations: number;
  regStart?: string | null;
  regEnd?: string | null;
  pageConfig?: PageConfig;
  formFields?: FormField[];
  ticketCategories: TicketCategoryInput[];
}

export function parseJsonSafe<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}