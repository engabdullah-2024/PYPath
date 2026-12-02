import { useColorScheme } from 'react-native';

const light = {
  primary: '#2F6FDB',
  primaryShadow: '#1F4FA8',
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
  success: '#34D399',
  successShadow: '#0F9F6E',
  successSoft: '#123B2E',
  successInk: '#9AF0C9',
  danger: '#FF6B78',
  dangerShadow: '#B83444',
  dangerSoft: '#40202A',
  dangerInk: '#FFC2C8',
  streak: '#FFB347',
  bg: '#16213E',
  surface: '#1F2B4D',
  ink: '#F6F8FC',
  muted: '#A3ACC7',
  line: '#2E3C63',
  lineShadow: '#24304F',
  code: '#0B1224',
  dark: true,
};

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
