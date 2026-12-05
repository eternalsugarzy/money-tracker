import { getDatabase } from './db';
import { scheduleDailyReminders } from '../services/notificationService';

export interface ReminderSettings {
  enabled: boolean;
  times: string[]; // "HH:MM" entries, 1-3 per day
}

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  enabled: true,
  times: ['20:00'],
};

const KEY_ENABLED = 'reminder_enabled';
const KEY_TIMES = 'reminder_times';

async function getSetting(key: string): Promise<string | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM app_settings WHERE key = ?',
    [key]
  );
  return row?.value ?? null;
}

async function setSetting(key: string, value: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO app_settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    [key, value]
  );
}

export async function getReminderSettings(): Promise<ReminderSettings> {
  try {
    const [enabledRaw, timesRaw] = await Promise.all([
      getSetting(KEY_ENABLED),
      getSetting(KEY_TIMES),
    ]);
    let times = DEFAULT_REMINDER_SETTINGS.times;
    if (timesRaw) {
      const parsed = JSON.parse(timesRaw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        times = parsed.filter((x) => typeof x === 'string').slice(0, 3);
      }
    }
    return {
      enabled: enabledRaw === null ? DEFAULT_REMINDER_SETTINGS.enabled : enabledRaw === '1',
      times: times.length > 0 ? times : DEFAULT_REMINDER_SETTINGS.times,
    };
  } catch (err) {
    return DEFAULT_REMINDER_SETTINGS;
  }
}

// Persist the settings and (re)schedule the notifications to match.
export async function saveReminderSettings(settings: ReminderSettings): Promise<void> {
  await setSetting(KEY_ENABLED, settings.enabled ? '1' : '0');
  await setSetting(KEY_TIMES, JSON.stringify(settings.times.slice(0, 3)));
  await applyReminderSettings(settings);
}

// (Re)schedule notifications from settings without persisting them.
export async function applyReminderSettings(settings: ReminderSettings): Promise<void> {
  await scheduleDailyReminders(settings.times, settings.enabled);
}
