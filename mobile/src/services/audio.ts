import { Audio } from 'expo-av';

let activeSound: Audio.Sound | null = null;

Audio.setAudioModeAsync({
  staysActiveInBackground: true,
  playsInSilentModeIOS: true,
  shouldDuckAndroid: true
}).catch(() => undefined);

export async function playAudioUrl(url?: string | null) {
  if (!url) return false;

  if (activeSound) {
    await activeSound.unloadAsync();
    activeSound = null;
  }

  const { sound } = await Audio.Sound.createAsync({ uri: url }, { shouldPlay: true });
  activeSound = sound;
  return true;
}

export async function stopAudio() {
  if (!activeSound) return;
  await activeSound.unloadAsync();
  activeSound = null;
}

export async function fadeOutAndStopAudio(durationMs = 3000) {
  if (!activeSound) return;

  const steps = 10;
  const delay = durationMs / steps;
  for (let step = steps - 1; step >= 0; step -= 1) {
    await activeSound.setVolumeAsync(step / steps);
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
  await stopAudio();
}
