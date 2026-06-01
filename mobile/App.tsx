import React, { useEffect, useMemo, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppScreen, ChildProfile, ParentAccount, ScreenName } from './src/types';
import { AppShell } from './src/screens/AppShell';
import { storage } from './src/services/storage';
import { flushProgressQueue } from './src/services/progressSync';

const avatarAliases: Partial<Record<ChildProfile['avatar'], ChildProfile['avatar']>> = {
  moon: 'camel',
  tree: 'lion',
  boat: 'turtle',
  star: 'rabbit'
};

function normalizeProfile(profile: ChildProfile): ChildProfile {
  return { ...profile, avatar: avatarAliases[profile.avatar] ?? profile.avatar };
}

export default function App() {
  const [screen, setScreen] = useState<ScreenName>('onboarding');
  const [selectedProphetId, setSelectedProphetId] = useState<string | number>('nuh');
  const [hasPremium, setHasPremium] = useState(false);
  const [parent, setParent] = useState<ParentAccount | null>(null);
  const [parentToken, setParentToken] = useState<string | null>(null);
  const [themeMode, setThemeMode] = useState<'garden' | 'night'>('garden');
  const [profile, setProfile] = useState<ChildProfile>({
    name: 'Yusuf',
    avatar: 'camel',
    storyTime: '20:30',
    stars: 24,
    level: 'Apprenti sage'
  });

  useEffect(() => {
    storage.loadProfile().then((saved) => saved && setProfile(normalizeProfile(saved))).catch(() => undefined);
    storage.loadTheme().then((saved) => saved && setThemeMode(saved)).catch(() => undefined);
    storage.hasPremium().then(setHasPremium).catch(() => undefined);
    storage.loadParent().then(setParent).catch(() => undefined);
    storage.loadParentToken().then(setParentToken).catch(() => undefined);
    storage.hasCompletedOnboarding().then((done) => done && setScreen('home')).catch(() => undefined);
  }, []);

  useEffect(() => {
    storage.saveProfile(profile).catch(() => undefined);
  }, [profile]);

  useEffect(() => {
    storage.saveTheme(themeMode).catch(() => undefined);
  }, [themeMode]);

  useEffect(() => {
    storage.savePremium(hasPremium).catch(() => undefined);
  }, [hasPremium]);

  useEffect(() => {
    storage.saveParent(parent).catch(() => undefined);
  }, [parent]);

  useEffect(() => {
    storage.saveParentToken(parentToken).catch(() => undefined);
  }, [parentToken]);

  useEffect(() => {
    flushProgressQueue().catch(() => undefined);
  }, [profile.id, parentToken]);

  const app: AppScreen = useMemo(
    () => ({
      screen,
      setScreen,
      selectedProphetId,
      setSelectedProphetId,
      hasPremium,
      setHasPremium,
      themeMode,
      setThemeMode,
      profile,
      setProfile,
      parent,
      setParent,
      parentToken,
      setParentToken
    }),
    [screen, selectedProphetId, hasPremium, themeMode, profile, parent, parentToken]
  );

  return (
    <SafeAreaProvider>
      <StatusBar style={themeMode === 'night' ? 'light' : 'dark'} />
      <AppShell app={app} />
    </SafeAreaProvider>
  );
}
