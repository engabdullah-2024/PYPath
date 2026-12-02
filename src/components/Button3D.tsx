import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { font, useTheme } from '../theme';

type Variant = 'primary' | 'success' | 'danger' | 'ghost' | 'accent';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
  accessibilityHint?: string;
};

/** Chunky button with a darker bottom edge that squishes down on press (brand sheet). */
export function Button3D({ label, onPress, variant = 'primary', disabled, icon, style, compact, accessibilityHint }: Props) {
  const t = useTheme();
  const [down, setDown] = useState(false);
  const colors: Record<Variant, { bg: string; edge: string; ink: string; border?: string }> = {
    primary: { bg: t.primary, edge: t.primaryShadow, ink: '#fff' },
    success: { bg: t.success, edge: t.successShadow, ink: '#fff' },
    danger: { bg: t.danger, edge: t.dangerShadow, ink: '#fff' },
    accent: { bg: t.accent, edge: t.accentShadow, ink: '#16213E' },
    ghost: { bg: t.surface, edge: t.line, ink: t.muted, border: t.line },
  };
  const c = disabled ? { bg: t.line, edge: t.lineShadow, ink: t.muted } : colors[variant];
  const pressed = down && !disabled;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => setDown(true)}
      onPressOut={() => setDown(false)}
      style={[styles.wrap, style]}
      hitSlop={4}
    >
      <View
        style={[
          styles.face,
          compact && styles.compact,
          {
            backgroundColor: c.bg,
            borderBottomColor: c.edge,
            borderBottomWidth: pressed ? 0 : 4,
            marginTop: pressed ? 4 : 0,
            borderColor: 'border' in c && c.border ? c.border : c.bg,
            borderWidth: 'border' in c && c.border ? 2 : 0,
          },
        ]}
      >
        {icon}
        <Text style={[styles.label, { color: c.ink }]} numberOfLines={1}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { minHeight: 54 },
  face: { borderRadius: 16, paddingVertical: 14, paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  compact: { paddingVertical: 10, paddingHorizontal: 16 },
  label: { fontFamily: font.black, fontSize: 16, letterSpacing: 0.8, textTransform: 'uppercase' },
});
