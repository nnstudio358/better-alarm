export type Recurrence = 'once' | 'daily' | 'weekdays' | 'weekly';

export interface Alarm {
  id: string;
  label: string;
  time: string;
  enabled: boolean;
  recurrence: Recurrence;
  weekday?: number;
}

export interface ReminderItem {
  id: string;
  text: string;
  completed: boolean;
  listId: string;
}

export interface ReminderList {
  id: string;
  name: string;
  color: string;
}

export type TabId = 'alarms' | 'reminders' | 'calendar';

export interface CalendarEvent {
  id: string;
  date: string;
  title: string;
  time?: string;
}
