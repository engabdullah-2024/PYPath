import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import type { LessonStatus } from '../engine/progress';
import { font, useTheme } from '../theme';
import { Check, Lock, Star } from './Icons';

const SIZE = 72;

export function PathNode({ status, onPress, label, color }: { status: LessonStatus; onPress: () => void; label: string; color: { bg: string; shadow: string } }) {
  const t = useTheme();
  const [bob] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (status !== 'current') return;
    let anim: Animated.CompositeAnimation | null = null;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (reduce) return;
      anim = Animated.loop(
        Animated.sequence([
          Animated.timing(bob, { toValue: -6, duration: 800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(bob, { toValue: 0, duration: 800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ]),
      );
      anim.start();
    }).catch(() => {});
    return () => anim?.stop();
  }, [status, bob]);

  const bg = status === 'done' ? t.accent : status === 'current' ? color.bg : t.line;
  const edge = status === 'done' ? t.accentShadow : status === 'current' ? color.shadow : t.lineShadow;
  return (
    <Animated.View style={{ transform: [{ translateY: bob }], alignItems: 'center' }}>
      {status === 'current' && (
        <View style={[styles.tip, { backgroundColor: t.surface, borderColor: t.line }]}>
          <Text style={[styles.tipTxt, { color: color.bg }]}>START</Text>
          <View style={[styles.tipArrow, { borderTopColor: t.line }]} />
        </View>
      )}
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${status === 'done' ? 'completed' : status === 'current' ? 'next lesson' : 'locked'}`}
        style={({ pressed }) => [
          styles.node,
          { backgroundColor: bg, borderBottomColor: edge, borderBottomWidth: pressed ? 0 : 7, marginTop: pressed ? 7 : 0 },
        ]}
      >
        {status === 'done' ? <Check size={34} color="#16213E" weight={4} /> : status === 'current' ? <Star size={34} color="#fff" /> : <Lock size={28} color={t.muted} />}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  node: { width: SIZE, height: SIZE - 6, borderRadius: SIZE / 2, alignItems: 'center', justifyContent: 'center' },
  tip: { position: 'absolute', top: -40, borderWidth: 2, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4, zIndex: 2 },
  tipTxt: { fontFamily: font.black, fontSize: 14, letterSpacing: 0.6 },
  tipArrow: { position: 'absolute', bottom: -8, left: '50%', marginLeft: -6, borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 8, borderLeftColor: 'transparent', borderRightColor: 'transparent' },
});
