import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font } from '../theme';
import { CoilyHead } from './Coily';

// Calm, minimal palette: Coily is the only colour on screen.
const PALETTE = {
  light: { bg: '#FFFFFF', ink: '#16213E', muted: '#8A93AB', soft: '#B4BBCC' },
  dark: { bg: '#0F1729', ink: '#F1F4FA', muted: '#8E98B5', soft: '#5B6787' },
};
const WORD = ['P', 'y', 'P', 'a', 't', 'h'];
const LINE = 'print("Hello, World!")';
// Coily's head at the same size as the native splash image (160dp wide, head fills ~89%),
// so the hand-off doesn't jump. CoilyHead draws the 76-unit head in a 104-unit-wide box.
const MARK = Math.round((160 * 0.89 * 104) / 76);
const MARK_H = MARK;
const WORD_H = 58;
const MARK_GAP = -10; // the head's box has empty space below it
const LINE_H = 30;

/**
 * Launch intro, kept short. First launch (~1.5 s): the logo pops, "PyPath" rises letter by
 * letter and `print("Hello, World!")` types out. Returning users (~0.7 s): logo and name only.
 * Tap anywhere to skip.
 */
export function AnimatedSplash({ quick, onReady, onDone }: { quick: boolean; onReady: () => void; onDone: () => void }) {
  const insets = useSafeAreaInsets();
  const c = PALETTE[useColorScheme() === 'dark' ? 'dark' : 'light'];
  const groupH = MARK_H + MARK_GAP + WORD_H + (quick ? 0 : 10 + LINE_H);
  const startLift = (groupH - MARK_H) / 2; // logo starts exactly centred, like the native splash
  const [pop] = useState(() => new Animated.Value(1));
  const [lift] = useState(() => new Animated.Value(startLift));
  const [letters] = useState(() => WORD.map(() => new Animated.Value(0)));
  const [credit] = useState(() => new Animated.Value(0));
  const [exit] = useState(() => new Animated.Value(0));
  const [typed, setTyped] = useState(0);
  const leaving = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const leave = () => {
    if (leaving.current) return;
    leaving.current = true;
    Animated.timing(exit, { toValue: 1, duration: 240, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(() => onDone());
  };

  useEffect(() => {
    let cancelled = false;
    const pending = timers.current;
    const later = (ms: number, fn: () => void) => pending.push(setTimeout(() => !cancelled && fn(), ms));
    const showAll = () => {
      lift.setValue(0);
      letters.forEach((l) => l.setValue(1));
      credit.setValue(1);
      setTyped(LINE.length);
    };

    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (cancelled) return;
        if (reduce) {
          showAll();
          later(quick ? 350 : 700, leave);
          return;
        }
        Animated.timing(credit, { toValue: 1, duration: 300, useNativeDriver: true }).start();
        Animated.sequence([
          Animated.timing(pop, { toValue: 1.08, duration: 140, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.spring(pop, { toValue: 1, friction: 4, tension: 180, useNativeDriver: true }),
        ]).start();
        Animated.spring(lift, { toValue: 0, delay: 120, friction: 9, tension: 90, useNativeDriver: true }).start();
        Animated.stagger(
          quick ? 25 : 40,
          letters.map((l) => Animated.spring(l, { toValue: 1, friction: 6, tension: 160, useNativeDriver: true })),
        ).start();
        if (quick) {
          later(560, leave);
          return;
        }
        let n = 0;
        const tick = () => {
          n += 2;
          setTyped(Math.min(n, LINE.length));
          if (n < LINE.length) later(30, tick);
          else later(260, leave);
        };
        later(480, tick);
      });

    return () => {
      cancelled = true;
      pending.forEach(clearTimeout);
    };
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const opacity = exit.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  const zoom = exit.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, styles.root, { backgroundColor: c.bg, opacity }]}
      onLayout={onReady}
      accessibilityLabel="PyPath, powered by TTMCHANGE"
    >
      <Pressable style={StyleSheet.absoluteFill} onPress={leave} accessibilityRole="button" accessibilityHint="Skips the intro" />
      <Animated.View pointerEvents="none" style={[styles.group, { transform: [{ translateY: lift }, { scale: zoom }] }]}>
        <Animated.View style={{ transform: [{ scale: pop }] }}>
          <CoilyHead size={MARK} />
        </Animated.View>
        <View style={styles.word}>
          {WORD.map((ch, i) => (
            <Animated.Text
              key={i}
              style={[
                styles.letter,
                { color: c.ink },
                {
                  opacity: letters[i],
                  transform: [{ translateY: letters[i].interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }],
                },
              ]}
            >
              {ch}
            </Animated.Text>
          ))}
        </View>
        {!quick && (
          <Text style={styles.mono}>
            <Text style={{ color: c.soft }}>{'>>> '}</Text>
            <Text style={{ color: c.muted }}>{LINE.slice(0, typed)}</Text>
          </Text>
        )}
      </Animated.View>

      <Animated.View pointerEvents="none" style={[styles.credit, { bottom: 28 + insets.bottom, opacity: credit }]}>
        <Text style={[styles.powered, { color: c.muted }]}>Powered by</Text>
        <Text style={[styles.brand, { color: c.ink }]}>TTMCHANGE</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center', zIndex: 100, elevation: 100 },
  group: { alignItems: 'center' },
  word: { flexDirection: 'row', marginTop: MARK_GAP, height: WORD_H, alignItems: 'center' },
  letter: { fontFamily: font.black, fontSize: 44, letterSpacing: -1.2 },
  mono: { marginTop: 10, height: LINE_H, minWidth: 250, textAlign: 'center', fontFamily: font.mono, fontSize: 14 },
  credit: { position: 'absolute', alignItems: 'center', gap: 2 },
  powered: { fontFamily: font.regular, fontSize: 12 },
  brand: { fontFamily: font.black, fontSize: 15, letterSpacing: 2.5 },
});
