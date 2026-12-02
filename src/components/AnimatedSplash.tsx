import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font } from '../theme';
import { Coily } from './Coily';

// Calm, minimal palette: Coily is the only colour on screen.
const PALETTE = {
  light: { bg: '#FFFFFF', ink: '#16213E', muted: '#8A93AB', soft: '#B4BBCC' },
  dark: { bg: '#16213E', ink: '#F6F8FC', muted: '#8E98B5', soft: '#5B6787' },
};
const WORD = ['P', 'y', 'P', 'a', 't', 'h'];
const LINE_PROMPT = '>>> ';
const LINE_CODE = 'print("Hello, World!")';
const COILY = 160; // matches the native splash image width, so the hand-off doesn't jump
const LIFT = 56; // Coily starts centred, then rises to make room for the wordmark

/**
 * Launch intro: Coily hops, the wordmark pops in letter by letter, and the first line every
 * Python learner writes types itself out. Tap anywhere to skip.
 */
export function AnimatedSplash({ onReady, onDone }: { onReady: () => void; onDone: () => void }) {
  const insets = useSafeAreaInsets();
  const c = PALETTE[useColorScheme() === 'dark' ? 'dark' : 'light'];
  const [hop] = useState(() => new Animated.Value(0));
  const [squash] = useState(() => new Animated.Value(1));
  const [lift] = useState(() => new Animated.Value(LIFT));
  const [letters] = useState(() => WORD.map(() => new Animated.Value(0)));
  const [lineIn] = useState(() => new Animated.Value(0));
  const [credit] = useState(() => new Animated.Value(0));
  const [exit] = useState(() => new Animated.Value(0));
  const [typed, setTyped] = useState(0);
  const [cursorOn, setCursorOn] = useState(true);
  const [mood, setMood] = useState<'idle' | 'happy'>('idle');
  const leaving = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const leave = () => {
    if (leaving.current) return;
    leaving.current = true;
    Animated.timing(exit, { toValue: 1, duration: 380, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(() => onDone());
  };

  useEffect(() => {
    let cancelled = false;
    const pending = timers.current;
    const later = (ms: number, fn: () => void) => pending.push(setTimeout(() => !cancelled && fn(), ms));
    const blink = setInterval(() => setCursorOn((c) => !c), 420);

    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (cancelled) return;
        if (reduce) {
          lift.setValue(0);
          letters.forEach((l) => l.setValue(1));
          lineIn.setValue(1);
          credit.setValue(1);
          setTyped(LINE_CODE.length);
          setMood('happy');
          later(900, leave);
          return;
        }
        Animated.timing(credit, { toValue: 1, duration: 500, delay: 150, useNativeDriver: true }).start();
        // hop with squash and stretch, then rise
        Animated.sequence([
          Animated.delay(120),
          Animated.parallel([
            Animated.timing(hop, { toValue: -34, duration: 260, easing: Easing.out(Easing.quad), useNativeDriver: true }),
            Animated.timing(squash, { toValue: 1.06, duration: 260, useNativeDriver: true }),
          ]),
          Animated.parallel([
            Animated.timing(hop, { toValue: 0, duration: 220, easing: Easing.in(Easing.quad), useNativeDriver: true }),
            Animated.timing(squash, { toValue: 0.9, duration: 220, useNativeDriver: true }),
          ]),
          Animated.spring(squash, { toValue: 1, friction: 4, tension: 160, useNativeDriver: true }),
        ]).start();
        later(380, () => setMood('happy'));
        Animated.spring(lift, { toValue: 0, delay: 520, friction: 8, tension: 50, useNativeDriver: true }).start();
        // letters pop in once Coily lands
        later(560, () =>
          Animated.stagger(
            70,
            letters.map((l) => Animated.spring(l, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true })),
          ).start(),
        );
        later(1250, () => {
          Animated.timing(lineIn, { toValue: 1, duration: 220, useNativeDriver: true }).start();
          let n = 0;
          const tick = () => {
            n += 1;
            setTyped(n);
            if (n < LINE_CODE.length) later(38, tick);
            else later(520, leave);
          };
          later(160, tick);
        });
      });

    return () => {
      cancelled = true;
      clearInterval(blink);
      pending.forEach(clearTimeout);
    };
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const opacity = exit.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  const zoom = exit.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });
  const code = LINE_CODE.slice(0, typed);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.root, { backgroundColor: c.bg, opacity }]} onLayout={onReady} accessibilityLabel="PyPath, powered by TTMCHANGE">
      <Pressable style={StyleSheet.absoluteFill} onPress={leave} accessibilityRole="button" accessibilityHint="Skips the intro" />
      <Animated.View pointerEvents="none" style={[styles.group, { transform: [{ translateY: lift }, { scale: zoom }] }]}>
        <Animated.View style={{ transform: [{ translateY: hop }, { scaleY: squash }, { scaleX: Animated.divide(1, squash) }] }}>
          <Coily mood={mood} size={COILY} />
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
                  transform: [
                    { translateY: letters[i].interpolate({ inputRange: [0, 1], outputRange: [26, 0] }) },
                    { scale: letters[i].interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
                  ],
                },
              ]}
            >
              {ch}
            </Animated.Text>
          ))}
        </View>

        <Animated.View style={[styles.line, { opacity: lineIn }]}>
          <Text style={styles.mono}>
            <Text style={{ color: c.soft }}>{LINE_PROMPT}</Text>
            <Text style={{ color: c.muted }}>{code}</Text>
            <Text style={{ color: cursorOn ? c.muted : 'transparent' }}>▍</Text>
          </Text>
        </Animated.View>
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
  word: { flexDirection: 'row', marginTop: 6 },
  letter: { fontFamily: font.black, fontSize: 44, letterSpacing: -1.2 },
  line: { marginTop: 10, minWidth: 250, alignItems: 'center' },
  mono: { fontFamily: font.mono, fontSize: 14 },
  credit: { position: 'absolute', alignItems: 'center', gap: 2 },
  powered: { fontFamily: font.regular, fontSize: 12 },
  brand: { fontFamily: font.black, fontSize: 15, letterSpacing: 2.5 },
});
