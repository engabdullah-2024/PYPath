import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import type { RunResult } from '../python/harness';
import { font, useTheme } from '../theme';

export function OutputPanel({ result, running }: { result: RunResult | null; running: boolean }) {
  const t = useTheme();
  if (!result && !running) return null;
  const err = result?.error;
  return (
    <View style={[styles.box, { borderColor: err ? t.danger : t.line, backgroundColor: t.surface }]} accessibilityLiveRegion="polite">
      <Text style={[styles.title, { color: t.muted }]}>Output</Text>
      {running ? (
        <ActivityIndicator color={t.primary} />
      ) : (
        <>
          {!!result?.stdout && <Text style={[styles.out, { color: t.ink }]} selectable>{result.stdout.replace(/\n$/, '')}</Text>}
          {!result?.stdout && !err && <Text style={[styles.out, { color: t.muted }]}>(no output)</Text>}
          {err && err.phase === 'code' && (
            <Text style={[styles.out, { color: t.dangerInk }]} selectable>
              {err.type}
              {err.line ? ` (line ${err.line})` : ''}: {err.message}
            </Text>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 2, borderRadius: 14, padding: 12, gap: 4 },
  title: { fontFamily: font.bold, fontSize: 13 },
  out: { fontFamily: font.mono, fontSize: 14, lineHeight: 21 },
});
