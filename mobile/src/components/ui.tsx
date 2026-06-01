import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, radius, shadow, space } from '../theme/tokens';

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'sage' | 'ghost';
};

export function Button({ title, onPress, variant = 'primary' }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === 'sage' && styles.buttonSage,
        variant === 'ghost' && styles.buttonGhost,
        pressed && styles.pressed
      ]}
    >
      <Text style={[styles.buttonText, variant === 'ghost' && styles.buttonGhostText]}>{title}</Text>
    </Pressable>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function ProgressBar({ value, night = false }: { value: number; night?: boolean }) {
  return (
    <View style={[styles.progressTrack, night && styles.progressTrackNight]}>
      <View style={[styles.progressFill, { width: `${Math.max(0, Math.min(100, value))}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    paddingHorizontal: space.xl,
    backgroundColor: colors.terracotta500,
    ...shadow.md
  },
  buttonSage: {
    backgroundColor: colors.sage500
  },
  buttonGhost: {
    backgroundColor: colors.sage50,
    shadowOpacity: 0,
    elevation: 0
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '800'
  },
  buttonGhostText: {
    color: colors.sage900
  },
  pressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.86)',
    borderRadius: radius.lg,
    padding: space.xl,
    borderWidth: 1,
    borderColor: 'rgba(212,197,168,0.55)',
    ...shadow.md
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900'
  },
  sectionSubtitle: {
    color: colors.inkSoft,
    fontSize: 16,
    marginTop: 2
  },
  progressTrack: {
    height: 10,
    borderRadius: radius.full,
    backgroundColor: colors.beige500,
    overflow: 'hidden'
  },
  progressTrackNight: {
    backgroundColor: colors.night500
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.full,
    backgroundColor: colors.gold500
  }
});
