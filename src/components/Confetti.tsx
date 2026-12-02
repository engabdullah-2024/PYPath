import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Dimensions, Easing, StyleSheet, View } from 'react-native';

const COLORS = ['#2F6FDB', '#FFD43B', '#22C55E', '#FF9F1C', '#FF4D5E', '#7FB0FF'];
const COUNT = 46;

type Piece = { x: number; drift: number; delay: number; size: number; color: string; round: boolean; spin: number; fall: number };

function makePieces(width: number): Piece[] {
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: COUNT }, (_, i) => ({
    x: rnd() * width,
    drift: (rnd() - 0.5) * 160,
    delay: rnd() * 260,
    size: 7 + rnd() * 7,
    color: COLORS[i % COLORS.length],
    round: rnd() > 0.65,
    spin: (rnd() > 0.5 ? 1 : -1) * (360 + rnd() * 540),
    fall: 0.75 + rnd() * 0.35,
  }));
}

/** One burst of brand-coloured confetti falling from the top. Plays once. */
export function Confetti() {
  const { width, height } = Dimensions.get('window');
  const [pieces] = useState(() => makePieces(width));
  const [t] = useState(() => new Animated.Value(0));
  const [show, setShow] = useState(true);

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (!alive) return;
        if (reduce) return setShow(false);
        Animated.timing(t, { toValue: 1, duration: 2600, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(() => alive && setShow(false));
      });
    return () => {
      alive = false;
    };
  }, [t]);

  if (!show) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((p, i) => {
        const start = p.delay / 2600;
        const local = t.interpolate({ inputRange: [0, start, 1], outputRange: [0, 0, 1], extrapolate: 'clamp' });
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              left: p.x,
              top: -20,
              width: p.size,
              height: p.round ? p.size : p.size * 1.6,
              borderRadius: p.round ? p.size / 2 : 2,
              backgroundColor: p.color,
              opacity: local.interpolate({ inputRange: [0, 0.01, 0.8, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                { translateY: local.interpolate({ inputRange: [0, 1], outputRange: [0, height * p.fall] }) },
                { translateX: local.interpolate({ inputRange: [0, 1], outputRange: [0, p.drift] }) },
                { rotate: local.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${p.spin}deg`] }) },
              ],
            }}
          />
        );
      })}
    </View>
  );
}
