import { Pressable, StyleSheet, Text, View } from 'react-native';
import { font, useTheme } from '../theme';

type Props = {
  choices: readonly string[];
  selected: number | null;
  onSelect: (i: number) => void;
  mono?: boolean;
  disabled?: boolean;
  /** after checking: highlight right/wrong */
  reveal?: { correct: number } | null;
};

export function Choices({ choices, selected, onSelect, mono, disabled, reveal }: Props) {
  const t = useTheme();
  return (
    <View style={styles.list}>
      {choices.map((c, i) => {
        const isSel = selected === i;
        const isRight = !!reveal && i === reveal.correct;
        let border = t.line;
        let bg = t.surface;
        let ink = t.ink;
        if (isSel) {
          border = t.primary;
          bg = t.dark ? '#22386B' : '#E5EEFC';
          ink = t.primary;
        }
        if (reveal) {
          if (i === reveal.correct) { border = t.success; bg = t.successSoft; ink = t.successInk; }
          else if (isSel) { border = t.danger; bg = t.dangerSoft; ink = t.dangerInk; }
        }
        return (
          <Pressable
            key={i}
            disabled={disabled}
            onPress={() => onSelect(i)}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSel, disabled: !!disabled }}
            style={({ pressed }) => [
              styles.card,
              { borderColor: border, backgroundColor: bg, borderBottomWidth: pressed && !disabled ? 2 : 4, marginTop: pressed && !disabled ? 2 : 0 },
            ]}
          >
            <View style={[styles.key, { borderColor: isSel || isRight ? border : t.line }]}>
              <Text style={[styles.keyTxt, { color: isSel || isRight ? ink : t.muted }]}>{i + 1}</Text>
            </View>
            <Text style={[mono ? styles.mono : styles.txt, { color: ink }]}>{c}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 2, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 14, minHeight: 56 },
  key: { width: 28, height: 28, borderRadius: 8, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  keyTxt: { fontFamily: font.black, fontSize: 13 },
  txt: { flex: 1, fontFamily: font.bold, fontSize: 16 },
  mono: { flex: 1, fontFamily: font.mono, fontSize: 15, lineHeight: 22 },
});
