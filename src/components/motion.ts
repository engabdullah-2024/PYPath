import { useCallback, useState } from 'react';
import { Animated, Easing } from 'react-native';

/** Horizontal shake for a wrong answer. */
export function useShake() {
  const [x] = useState(() => new Animated.Value(0));
  const shake = useCallback(() => {
    x.setValue(0);
    Animated.sequence(
      [12, -10, 8, -6, 3, 0].map((v) => Animated.timing(x, { toValue: v, duration: 55, easing: Easing.linear, useNativeDriver: true })),
    ).start();
  }, [x]);
  return { style: { transform: [{ translateX: x }] }, shake };
}

/** Quick pop (scale up then settle), e.g. a heart being lost. */
export function usePop() {
  const [s] = useState(() => new Animated.Value(1));
  const pop = useCallback(() => {
    s.setValue(1.45);
    Animated.spring(s, { toValue: 1, friction: 3, tension: 140, useNativeDriver: true }).start();
  }, [s]);
  return { style: { transform: [{ scale: s }] }, pop };
}

/** Spring in on mount (used for popovers and result cards). */
export function useEnter(delay = 0) {
  const [v] = useState(() => new Animated.Value(0));
  const start = useCallback(() => {
    Animated.spring(v, { toValue: 1, delay, friction: 6, tension: 90, useNativeDriver: true }).start();
  }, [v, delay]);
  const style = {
    opacity: v.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }),
    transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
  };
  return { style, start };
}
