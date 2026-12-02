import { Appearance, useColorScheme } from 'react-native';

const light = {
  primary: '#2F6FDB',
  primaryShadow: '#1F4FA8',
  primarySoft: '#E5EEFC',
  accent: '#FFD43B',
  accentShadow: '#D9AE12',
  success: '#22C55E',
  successShadow: '#15803D',
  successSoft: '#D7F7E3',
  successInk: '#166534',
  danger: '#FF4D5E',
  dangerShadow: '#C8283A',
  dangerSoft: '#FFE1E4',
  dangerInk: '#B4182A',
  streak: '#FF9F1C',
  bg: '#F6F8FC',
  surface: '#FFFFFF',
  ink: '#16213E',
  muted: '#6B7590',
  line: '#E3E8F2',
  lineShadow: '#C9D1E0',
  code: '#0F172A',
  codeInk: '#E6EDF7',
  dark: false,
};

export type Theme = typeof light;

const dark: Theme = {
  ...light,
  primary: '#5B8FEA',
  primaryShadow: '#2F5BB0',
  primarySoft: '#1E3260',
  success: '#34D399',
  successShadow: '#0F9F6E',
  successSoft: '#0F3527',
  successInk: '#9AF0C9',
  danger: '#FF6B78',
  dangerShadow: '#B83444',
  dangerSoft: '#3A1C25',
  dangerInk: '#FFC2C8',
  streak: '#FFB347',
  bg: '#0F1729',
  surface: '#18223B',
  ink: '#F1F4FA',
  muted: '#9AA4C0',
  line: '#27334F',
  lineShadow: '#1C2640',
  code: '#0A1020',
  dark: true,
};

/** Apply the learner's Appearance choice to the whole app (keyboard, switches, dialogs too). */
export function applyThemePref(pref: 'system' | 'light' | 'dark') {
  try {
    Appearance.setColorScheme?.(pref === 'system' ? 'unspecified' : pref);
  } catch {
    // not supported on this platform; the system scheme is used
  }
}

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}

/** syntax colours from the brand sheet */
export const syntax = { kw: '#FFD43B', fn: '#7FB0FF', str: '#5EE3A1', cm: '#7C89A8', num: '#FFA9B5', plain: '#E6EDF7' };

export const font = {
  regular: 'Nunito_600SemiBold',
  bold: 'Nunito_800ExtraBold',
  black: 'Nunito_900Black',
  mono: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_700Bold',
};

export const radius = 16;
