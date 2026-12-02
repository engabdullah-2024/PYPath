import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputInstance, type TextInputSelectionChangeEvent } from 'react-native';
import { font, syntax, useTheme } from '../theme';

const KEYS = ['Tab', ':', '(', ')', '"', "'", '=', '[', ']', '{', '}', '.', ',', '_', '+', '<', '>'];
const PAIRS: Record<string, string> = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };

type Sel = { start: number; end: number };

/** Monospace code editor with a key row and auto-indent after `:`. */
export function CodeEditor({ value, onChange, editable = true }: { value: string; onChange: (v: string) => void; editable?: boolean }) {
  const t = useTheme();
  const input = useRef<TextInputInstance>(null);
  const [sel, setSel] = useState<Sel>({ start: value.length, end: value.length });
  const [forced, setForced] = useState<Sel | undefined>(undefined);
  const prev = useRef(value);

  const apply = (next: string, caret: number) => {
    prev.current = next;
    onChange(next);
    const s = { start: caret, end: caret };
    setSel(s);
    setForced(s);
  };

  const insert = (text: string, caretOffset = text.length) => {
    const v = prev.current;
    const next = v.slice(0, sel.start) + text + v.slice(sel.end);
    apply(next, sel.start + caretOffset);
    input.current?.focus();
  };

  const onKey = (k: string) => {
    if (k === 'Tab') return insert('    ');
    if (PAIRS[k] && sel.start === sel.end) return insert(k + PAIRS[k], 1);
    insert(k);
  };

  const onChangeText = (next: string) => {
    const old = prev.current;
    // auto-indent: a single newline typed
    if (next.length === old.length + 1 && sel.start === sel.end && next[sel.start] === '\n' && next.slice(0, sel.start) === old.slice(0, sel.start)) {
      const lineStart = old.lastIndexOf('\n', sel.start - 1) + 1;
      const line = old.slice(lineStart, sel.start);
      let indent = line.match(/^ */)?.[0] ?? '';
      if (/:\s*$/.test(line)) indent += '    ';
      if (indent) {
        const withIndent = old.slice(0, sel.start) + '\n' + indent + old.slice(sel.start);
        return apply(withIndent, sel.start + 1 + indent.length);
      }
    }
    prev.current = next;
    setForced(undefined);
    onChange(next);
  };

  const onSelectionChange = (e: TextInputSelectionChangeEvent) => {
    setSel(e.nativeEvent.selection);
    setForced(undefined);
  };

  useEffect(() => {
    prev.current = value; // keep in sync with external resets
  }, [value]);

  const lines = Math.max(6, value.split('\n').length + 1);
  return (
    <View style={[styles.box, { backgroundColor: t.code }]}>
      <View style={styles.editorRow}>
        <View style={styles.gutter}>
          {Array.from({ length: lines }, (_, i) => (
            <Text key={i} style={styles.lineNo}>{i + 1}</Text>
          ))}
        </View>
        <TextInput
          ref={input}
          value={value}
          onChangeText={onChangeText}
          onSelectionChange={onSelectionChange}
          selection={forced}
          editable={editable}
          multiline
          scrollEnabled={false}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          spellCheck={false}
          keyboardType="visible-password"
          textAlignVertical="top"
          underlineColorAndroid="transparent"
          selectionColor="#7FB0FF"
          cursorColor="#FFD43B"
          placeholder="# write your code here"
          placeholderTextColor={syntax.cm}
          style={styles.input}
          accessibilityLabel="Code editor"
        />
      </View>
      {editable && (
        <ScrollView horizontal keyboardShouldPersistTaps="always" showsHorizontalScrollIndicator={false} style={styles.keys} contentContainerStyle={styles.keysInner}>
          {KEYS.map((k) => (
            <Pressable key={k} onPress={() => onKey(k)} style={({ pressed }) => [styles.key, pressed && styles.keyDown]} accessibilityLabel={k === 'Tab' ? 'Insert indent' : `Insert ${k}`}>
              <Text style={styles.keyTxt}>{k === 'Tab' ? '⇥ Tab' : k}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const LINE = 23;
const styles = StyleSheet.create({
  box: { borderRadius: 14, overflow: 'hidden' },
  editorRow: { flexDirection: 'row', paddingTop: 10, paddingBottom: 8 },
  gutter: { width: 34, alignItems: 'flex-end', paddingRight: 8, paddingTop: 2 },
  lineNo: { fontFamily: font.mono, fontSize: 12, lineHeight: LINE, color: '#4B5B80' },
  input: { flex: 1, minHeight: LINE * 6, fontFamily: font.mono, fontSize: 15, lineHeight: LINE, color: syntax.plain, padding: 0, paddingRight: 12 },
  keys: { borderTopWidth: 1, borderTopColor: '#1E2A47', flexGrow: 0 },
  keysInner: { padding: 8, gap: 6 },
  key: { minWidth: 40, height: 38, paddingHorizontal: 10, borderRadius: 10, backgroundColor: '#1E2A47', alignItems: 'center', justifyContent: 'center', borderBottomWidth: 3, borderBottomColor: '#0B1224' },
  keyDown: { borderBottomWidth: 0, marginTop: 3, height: 35 },
  keyTxt: { fontFamily: font.monoBold, fontSize: 15, color: '#E6EDF7' },
});
