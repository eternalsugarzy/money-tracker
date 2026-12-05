import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configure notification behavior
try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
} catch (e) {
  // Graceful fallback
}

export async function requestNotificationPermissions(): Promise<boolean> {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return false;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FFE600',
      });
    }

    return true;
  } catch (err) {
    // In Expo Go or restricted dev environment, return false quietly
    return false;
  }
}

const REMINDER_ID_PREFIX = 'daily_expense_reminder';
const MAX_REMINDERS = 3;

async function cancelAllDailyReminders(): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(REMINDER_ID_PREFIX);
  } catch (err) {}
  for (let i = 0; i < MAX_REMINDERS; i++) {
    try {
      await Notifications.cancelScheduledNotificationAsync(`${REMINDER_ID_PREFIX}_${i}`);
    } catch (err) {}
  }
}

// Schedule one repeating daily reminder per configured time ("HH:MM").
// The user can configure 1-3 reminder times per day in Settings.
export async function scheduleDailyReminders(
  times: string[],
  enabled: boolean = true
): Promise<void> {
  try {
    await cancelAllDailyReminders();

    if (!enabled || times.length === 0) return;

    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) return;

    for (let i = 0; i < Math.min(times.length, MAX_REMINDERS); i++) {
      const [h, m] = times[i].split(':').map((x) => parseInt(x, 10));
      if (isNaN(h) || isNaN(m)) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: `${REMINDER_ID_PREFIX}_${i}`,
        content: {
          title: '💰 Jangan lupa catat keuanganmu!',
          body: 'Sudah ada pengeluaran atau pemasukan hari ini? Yuk luangkan 1 menit untuk mencatat di SuFiKer+.',
          sound: true,
          data: { screen: 'AddModal' },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
          hour: h,
          minute: m,
          repeats: true,
        } as any,
      });
    }
  } catch (err) {
    // Non-blocking silent fallback for notification scheduling
  }
}

export async function scheduleDailyExpenseReminder(
  hour: number = 20,
  minute: number = 0,
  enabled: boolean = true
): Promise<void> {
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  await scheduleDailyReminders([`${hh}:${mm}`], enabled);
}

export async function cancelDailyExpenseReminder(): Promise<void> {
  await cancelAllDailyReminders();
}

export async function sendRecurringDueNotification(
  itemName: string,
  amount: number,
  type: string
): Promise<void> {
  try {
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) return;

    const formattedAmount = `Rp ${Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `⏰ Pengingat Transaksi Berulang`,
        body: `Waktunya mencatat ${type === 'income' ? 'pemasukan' : 'pengeluaran'} "${itemName}" sebesar ${formattedAmount}. Buka SuFiKer+ untuk konfirmasi.`,
        sound: true,
      },
      trigger: null, // send immediately
    });
  } catch (err) {
    // Non-blocking silent fallback
  }
}
