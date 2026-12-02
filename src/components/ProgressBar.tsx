import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';

export function ProgressBar({ value, height = 16, color }: { value: number; height?: number; color?: string }) {
  const t = useTheme();
  const [anim] = useState(() => new Animated.Value(value));
  useEffect(() => {
    Animated.spring(anim, { toValue: Math.max(0, Math.min(1, value)), useNativeDriver: false, friction: 8, tension: 60 }).start();
  }, [value, anim]);
  const width = anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return (
    <View
      style={[styles.track, { height, borderRadius: height / 2, backgroundColor: t.line }]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}
    >
      <Animated.View style={[styles.fill, { width, borderRadius: height / 2, backgroundColor: color ?? t.success }]}>
        {value > 0.04 && <View style={[styles.shine, { height: Math.max(3, height / 4), borderRadius: height }]} />}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flex: 1, overflow: 'hidden' },
  fill: { height: '100%' },
  shine: { marginTop: 3, marginHorizontal: 8, backgroundColor: 'rgba(255,255,255,0.35)' },
});
