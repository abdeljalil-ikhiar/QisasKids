import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChildProfile, ParentAccount, ThemeMode } from '../types';

const keys = {
  profile: 'qisas.v4.profile',
  theme: 'qisas.v4.theme',
  onboardingDone: 'qisas.v4.onboardingDone',
  premium: 'qisas.v4.premium',
  parent: 'qisas.v4.parent',
  parentToken: 'qisas.v4.parentToken',
  parentPin: 'qisas.v4.parentPin'
};

export const storage = {
  async loadProfile(): Promise<ChildProfile | null> {
    const raw = await AsyncStorage.getItem(keys.profile);
    return raw ? (JSON.parse(raw) as ChildProfile) : null;
  },
  saveProfile(profile: ChildProfile) {
    return AsyncStorage.setItem(keys.profile, JSON.stringify(profile));
  },
  async loadTheme(): Promise<ThemeMode | null> {
    const raw = await AsyncStorage.getItem(keys.theme);
    return raw === 'garden' || raw === 'night' ? raw : null;
  },
  saveTheme(theme: ThemeMode) {
    return AsyncStorage.setItem(keys.theme, theme);
  },
  async hasCompletedOnboarding(): Promise<boolean> {
    return (await AsyncStorage.getItem(keys.onboardingDone)) === 'yes';
  },
  completeOnboarding() {
    return AsyncStorage.setItem(keys.onboardingDone, 'yes');
  },
  async hasPremium(): Promise<boolean> {
    return (await AsyncStorage.getItem(keys.premium)) === 'yes';
  },
  savePremium(enabled: boolean) {
    return AsyncStorage.setItem(keys.premium, enabled ? 'yes' : 'no');
  },
  async loadParent(): Promise<ParentAccount | null> {
    const raw = await AsyncStorage.getItem(keys.parent);
    return raw ? (JSON.parse(raw) as ParentAccount) : null;
  },
  saveParent(parent: ParentAccount | null) {
    return parent ? AsyncStorage.setItem(keys.parent, JSON.stringify(parent)) : AsyncStorage.removeItem(keys.parent);
  },
  loadParentToken() {
    return AsyncStorage.getItem(keys.parentToken);
  },
  saveParentToken(token: string | null) {
    return token ? AsyncStorage.setItem(keys.parentToken, token) : AsyncStorage.removeItem(keys.parentToken);
  },
  async loadParentPin(): Promise<string | null> {
    return AsyncStorage.getItem(keys.parentPin);
  },
  saveParentPin(pin: string) {
    return AsyncStorage.setItem(keys.parentPin, pin);
  }
};
