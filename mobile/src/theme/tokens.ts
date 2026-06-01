import { StyleSheet } from 'react-native';

export const colors = {
  sage50: '#F2F5EE',
  sage100: '#D9E0CF',
  sage500: '#A8B89E',
  sage700: '#7A8770',
  sage900: '#4A5443',
  beige50: '#FAF6EE',
  beige100: '#F5EDE0',
  beige500: '#E8DCC4',
  beige700: '#D4C5A8',
  terracotta300: '#E89B7D',
  terracotta500: '#C97D5D',
  terracotta700: '#9A5C42',
  gold300: '#E8C490',
  gold500: '#D4A574',
  cream: '#F5EDE0',
  rose: '#D4A8A0',
  teal: '#7FA8A3',
  night900: '#131B33',
  night700: '#1E2A4A',
  night500: '#2E3D63',
  violet500: '#5A4E7C',
  starGold: '#F5D785',
  ink: '#3A3530',
  inkSoft: '#857A68',
  white: '#FFFFFF'
};

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  screen: 24,
  section: 32
};

export const radius = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  full: 999
};

export const shadow = StyleSheet.create({
  md: {
    shadowColor: colors.sage900,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3
  },
  lg: {
    shadowColor: colors.sage900,
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5
  }
});
