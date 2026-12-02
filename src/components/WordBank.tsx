import { Pressable, StyleSheet, Text, View } from 'react-native';
import { font, useTheme } from '../theme';

/** Chips to fill code blanks. `used[i]` hides chip i (kept as a grey placeholder). */
export function WordBank({ chips, used, onPick, disabled }: { chips: readonly string[]; used: boolean[]; onPick: (i: number) => void; disabled?: boolean }) {
  const t = useTheme();
  return (
    <View style={styles.bank}>
      {chips.map((c, i) =>
        used[i] ? (
          <View key={i} style={[styles.chip, { backgroundColor: t.line, borderColor: t.line }]}>
            <Text style={[styles.txt, { color: 'transparent' }]}>{c}</Text>
          </View>
        ) : (
          <Pressable
            key={i}
            disabled={disabled}
            onPress={() => onPick(i)}
            accessibilityRole="button"
            accessibilityLabel={`Word ${c}`}
            style={({ pressed }) => [
              styles.chip,
              { backgroundColor: t.surface, borderColor: t.line, borderBottomWidth: pressed ? 2 : 4, marginTop: pressed ? 2 : 0 },
            ]}
          >
            <Text style={[styles.txt, { color: t.ink }]}>{c}</Text>
          </Pressable>
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bank: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  chip: { borderWidth: 2, borderBottomWidth: 4, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 14, minHeight: 44, justifyContent: 'center' },
  txt: { fontFamily: font.monoBold, fontSize: 15 },
});
