import { Fragment } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { font, syntax, useTheme } from '../theme';

const KEYWORDS = new Set([
  'False', 'None', 'True', 'and', 'as', 'assert', 'break', 'class', 'continue', 'def', 'del', 'elif', 'else',
  'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or',
  'pass', 'raise', 'return', 'try', 'while', 'with', 'yield', 'self', 'super',
]);
const TOKEN = /(#.*$)|([rRbBfF]{0,2}"(?:[^"\\\n]|\\.)*"?|[rRbBfF]{0,2}'(?:[^'\\\n]|\\.)*'?)|(\b\d+(?:\.\d+)?\b)|(@?[A-Za-z_]\w*)|(\s+)|(.)/gm;

type Tok = { text: string; color: string };

export function highlight(code: string): Tok[] {
  const out: Tok[] = [];
  let prev = '';
  for (const m of code.matchAll(TOKEN)) {
    const [text, cm, str, num, word] = m;
    let color = syntax.plain;
    if (cm) color = syntax.cm;
    else if (str) color = syntax.str;
    else if (num) color = syntax.num;
    else if (word) {
      const after = code.slice((m.index ?? 0) + text.length);
      if (KEYWORDS.has(word)) color = syntax.kw;
      else if (word.startsWith('@')) color = syntax.fn;
      else if (/^\s*\(/.test(after) || prev === 'def' || prev === 'class') color = syntax.fn;
    }
    if (word) prev = word;
    out.push({ text, color });
  }
  return out;
}

function Highlighted({ code }: { code: string }) {
  return (
    <>
      {highlight(code).map((t, i) => (
        <Text key={i} style={{ color: t.color }}>
          {t.text}
        </Text>
      ))}
    </>
  );
}

type Props = {
  code: string;
  /** fill mode: each `___` becomes a slot showing this value (or empty) */
  slots?: (string | null)[];
  onSlotPress?: (index: number) => void;
  activeSlot?: number;
  size?: number;
};

export function CodeBlock({ code, slots, onSlotPress, activeSlot, size = 15 }: Props) {
  const t = useTheme();
  const parts = slots ? code.split('___') : [code];
  return (
    <View style={[styles.box, { backgroundColor: t.code }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Text style={[styles.code, { fontSize: size, lineHeight: size * 1.65 }]} selectable={!slots}>
          {parts.map((p, i) => (
            <Fragment key={i}>
              <Highlighted code={p} />
              {slots && i < parts.length - 1 && (
                <Text
                  onPress={slots[i] && onSlotPress ? () => onSlotPress(i) : undefined}
                  accessibilityRole="button"
                  accessibilityLabel={slots[i] ? `Blank ${i + 1}: ${slots[i]}. Tap to remove` : `Blank ${i + 1}, empty`}
                  style={[
                    styles.slot,
                    { color: slots[i] ? syntax.kw : activeSlot === i ? '#7FB0FF' : '#4B5B80' },
                  ]}
                >
                  {slots[i] ? ` ${slots[i]} ` : ' ______ '}
                </Text>
              )}
            </Fragment>
          ))}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 14, overflow: 'hidden' },
  scroll: { padding: 14, paddingRight: 20, minWidth: '100%' },
  code: { fontFamily: font.mono, color: syntax.plain },
  slot: { fontFamily: font.monoBold, textDecorationLine: 'underline' },
});
