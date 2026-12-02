import { useEffect, useState } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { font, useTheme } from '../theme';
import { Button3D } from './Button3D';
import { Coily } from './Coily';

type Props = {
  visible: boolean;
  xp: number;
  lessons: number;
  streak: number;
  onCancel: () => void;
  onConfirm: () => void;
};

/** Confirmation sheet for starting the course over. */
export function RestartSheet({ visible, xp, lessons, streak, onCancel, onConfirm }: Props) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const [y] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (visible) {
      y.setValue(1);
      Animated.timing(y, { toValue: 0, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    }
  }, [visible, y]);
  const lost = [
    { n: lessons, what: lessons === 1 ? 'finished lesson' : 'finished lessons' },
    { n: xp, what: 'XP' },
    { n: streak, what: 'day streak' },
  ];
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onCancel} accessibilityLabel="Close" />
      <Animated.View
        style={[
          styles.sheet,
          { backgroundColor: t.surface, paddingBottom: 20 + insets.bottom, transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [0, 420] }) }] },
        ]}
        accessibilityViewIsModal
      >
        <View style={[styles.grip, { backgroundColor: t.line }]} />
        <View style={styles.head}>
          <Coily mood="sad" size={84} />
          <View style={styles.flex}>
            <Text style={[styles.title, { color: t.ink }]}>Start the course over?</Text>
            <Text style={[styles.body, { color: t.muted }]}>You go back to lesson 1. Your name and settings stay.</Text>
          </View>
        </View>
        <View style={[styles.lost, { borderColor: t.line, backgroundColor: t.bg }]}>
          {lost.map((l) => (
            <View key={l.what} style={styles.lostItem}>
              <Text style={[styles.lostN, { color: t.danger }]}>{l.n}</Text>
              <Text style={[styles.lostWhat, { color: t.muted }]}>{l.what}</Text>
            </View>
          ))}
        </View>
        <Text style={[styles.body, { color: t.muted }]}>These will be cleared. This cannot be undone.</Text>
        <Button3D label="Restart course" variant="danger" onPress={onConfirm} />
        <Button3D label="Keep my progress" variant="ghost" onPress={onCancel} />
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(11,18,36,0.55)' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 12 },
  grip: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, marginBottom: 4 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontFamily: font.black, fontSize: 22, lineHeight: 27 },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 21 },
  lost: { flexDirection: 'row', borderWidth: 2, borderRadius: 16, paddingVertical: 12 },
  lostItem: { flex: 1, alignItems: 'center' },
  lostN: { fontFamily: font.black, fontSize: 22 },
  lostWhat: { fontFamily: font.bold, fontSize: 12, textAlign: 'center' },
});
