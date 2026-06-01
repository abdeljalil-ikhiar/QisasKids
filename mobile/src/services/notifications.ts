import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

const notificationKeys = {
  story: 'qisas.v4.notification.story',
  sleep: 'qisas.v4.notification.sleep'
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false
  })
});

export async function requestNotificationsPermission() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function scheduleStoryReminder(hour = 20, minute = 30) {
  const granted = await requestNotificationsPermission();
  if (!granted) return null;

  await cancelStoredNotification(notificationKeys.story);

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: "C'est l'heure de ton histoire",
      body: "Un récit doux t'attend dans Qisas Kids."
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute
    }
  });

  await AsyncStorage.setItem(notificationKeys.story, id);
  return id;
}

export async function scheduleSleepReminder(hour = 21, minute = 0) {
  const granted = await requestNotificationsPermission();
  if (!granted) return null;

  await cancelStoredNotification(notificationKeys.sleep);

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: "C'est l'heure de dormir",
      body: 'Le mode Nuit étoilée est prêt pour une lecture douce.'
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute
    }
  });

  await AsyncStorage.setItem(notificationKeys.sleep, id);
  return id;
}

export async function cancelStoryReminder() {
  await cancelStoredNotification(notificationKeys.story);
}

export async function cancelSleepReminder() {
  await cancelStoredNotification(notificationKeys.sleep);
}

export async function applyReminderSettings(settings: { storyReminder?: boolean; sleepReminder?: boolean; storyTime?: string; sleepTime?: string }) {
  const [storyHour = 20, storyMinute = 30] = (settings.storyTime ?? '20:30').split(':').map(Number);
  const [sleepHour = 21, sleepMinute = 0] = (settings.sleepTime ?? '21:00').split(':').map(Number);

  if (settings.storyReminder) await scheduleStoryReminder(storyHour || 20, storyMinute || 30);
  else await cancelStoryReminder();

  if (settings.sleepReminder) await scheduleSleepReminder(sleepHour || 21, sleepMinute || 0);
  else await cancelSleepReminder();
}

export async function notifyBadgeUnlocked(title: string) {
  const granted = await requestNotificationsPermission();
  if (!granted) return null;

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'Nouveau badge débloqué',
      body: title
    },
    trigger: null
  });
}

async function cancelStoredNotification(key: string) {
  const id = await AsyncStorage.getItem(key);
  if (!id) return;

  await Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined);
  await AsyncStorage.removeItem(key);
}
