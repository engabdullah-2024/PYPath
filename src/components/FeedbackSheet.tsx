import { useEffect, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font, useTheme } from '../theme';
import { Button3D } from './Button3D';
import { Check, Cross } from './Icons';
import { RichText } from './RichText';

const PRAISE = ['Nice!', 'Great job!', 'Correct!', 'You got it!', 'Well done!'];

type Props = {
  correct: boolean;
  explanation: string;
  expected?: string;
  expectedIsCode?: boolean;
  reason?: string | null;
  seed: number;
  onContinue: () => void;
};

export function FeedbackSheet({ correct, explanation, expected, expectedIsCode, reason, seed, onContinue }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [y] = useState(() => new Animated.Value(300));
  useEffect(() => {
    Animated.spring(y, { toValue: 0, useNativeDriver: true, friction: 9, tension: 80 }).start();
  }, [y]);
  const ink = correct ? t.successInk : t.dangerInk;
  const title = correct ? PRAISE[seed % PRAISE.length] : 'Not quite';
  return (
    <Animated.View
      style={[styles.sheet, { backgroundColor: correct ? t.successSoft : t.dangerSoft, paddingBottom: 16 + insets.bottom, transform: [{ translateY: y }] }]}
      accessibilityLiveRegion="assertive"
    >
      <View style={styles.head}>
        <View style={[styles.badge, { backgroundColor: correct ? t.success : t.danger }]}>
          {correct ? <Check size={20} color="#fff" /> : <Cross size={18} color="#fff" />}
        </View>
        <Text style={[styles.title, { color: correct ? t.successShadow : t.dangerShadow }]}>{title}</Text>
      </View>
      <ScrollView style={styles.body} contentContainerStyle={{ gap: 8 }}>
        {!correct && !!reason && <Text style={[styles.mono, { color: ink }]}>{reason}</Text>}
        {!correct && expected !== undefined && (
          <View style={{ gap: 4 }}>
            <Text style={[styles.label, { color: ink }]}>{expectedIsCode ? 'One correct solution:' : 'Correct answer:'}</Text>
            <Text style={[styles.mono, { color: ink }]}>{expected}</Text>
          </View>
        )}
        <RichText style={[styles.expl, { color: ink }]}>{explanation}</RichText>
      </ScrollView>
      <Button3D label={correct ? 'Continue' : 'Got it'} variant={correct ? 'success' : 'danger'} onPress={onContinue} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 18, paddingHorizontal: 18, gap: 12, borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: font.black, fontSize: 22 },
  body: { maxHeight: 220 },
  label: { fontFamily: font.black, fontSize: 15 },
  mono: { fontFamily: font.mono, fontSize: 14, lineHeight: 20 },
  expl: { fontFamily: font.bold, fontSize: 15, lineHeight: 21 },
});
