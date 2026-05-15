export interface StudyGroupInput {
  name: string;
  description?: string;
  location: string;
  schedule_slots?: string[];
  max_students?: number | null;
  is_open?: boolean;
}

export const parseScheduleSlots = (value?: string | null): string[] => {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
};

export const stringifyScheduleSlots = (slots: string[]): string | null =>
  slots.length > 0 ? JSON.stringify(slots) : null;
