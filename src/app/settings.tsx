import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFeedback } from '../audio/feedback';
import { playSound } from '../audio/sounds';
import { Button3D } from '../components/Button3D';
import { Coily } from '../components/Coily';
import { Back, Moon, Phone, Sun } from '../components/Icons';
import { RestartSheet } from '../components/RestartSheet';
import { lessonOrder } from '../content';
import { visibleStreak } from '../engine/progress';
import { useProgress } from '../store/progress';
import { font, useTheme } from '../theme';

const GOALS = [10, 20, 30];
const THEMES = [
  { key: 'system', label: 'System', Icon: Phone },
  { key: 'light', label: 'Light', Icon: Sun },
  { key: 'dark', label: 'Dark', Icon: Moon },
] as const;

export default function Settings() {
  const t = useTheme();
  const p = useProgress();
  const cue = useFeedback();
  const [name, setName] = useState(p.nickname);
  const [askRestart, setAskRestart] = useState(false);
  const [now] = useState(() => new Date());
  const done = p.completedLessons.filter((id) => lessonOrder.includes(id)).length;

  const saveName = () => {
    const clean = name.trim();
    if (clean && clean !== p.nickname) p.setNickname(clean, p.dailyGoal);
    else setName(p.nickname);
  };

  const restart = () => {
    setAskRestart(false);
    p.restart();
    cue('tap');
    router.dismissTo('/');
  };

  const eraseAll = () =>
    Alert.alert('Delete all data?', 'This removes your name, settings and all progress from this phone, then starts setup again.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { p.reset(); router.replace('/onboarding'); } },
    ]);

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: t.bg }]}>
      <View style={[styles.top, { borderBottomColor: t.line }]}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel="Back">
          <Back size={26} color={t.muted} />
        </Pressable>
        <Text style={[styles.title, { color: t.ink }]}>Settings</Text>
        <View style={{ width: 26 }} />
      </View>

      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <Text style={[styles.h2, { color: t.ink }]}>Appearance</Text>
          <View style={[styles.card, styles.themeRow, { backgroundColor: t.surface, borderColor: t.line }]} accessibilityRole="radiogroup">
            {THEMES.map(({ key, label, Icon }) => {
              const sel = p.theme === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => { cue('tap'); p.setTheme(key); }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: sel }}
                  accessibilityLabel={`${label} theme`}
                  style={[styles.themeOpt, { borderColor: sel ? t.primary : t.line, backgroundColor: sel ? t.primarySoft : t.bg }]}
                >
                  <Icon size={24} color={sel ? t.primary : t.muted} />
                  <Text style={[styles.goalTxt, { color: sel ? t.primary : t.muted, fontSize: 14 }]}>{label}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.h2, { color: t.ink }]}>Sound</Text>
          <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line, paddingVertical: 4 }]}>
            <Toggle label="Sound effects" value={p.sfx} onChange={(v) => p.setSetting('sfx', v)} />
            <Toggle label="Lesson music" value={p.music} onChange={(v) => p.setSetting('music', v)} />
            <Toggle label="Vibration" value={p.haptics} onChange={(v) => p.setSetting('haptics', v)} last />
          </View>
          <Button3D label="Test sound" variant="ghost" compact onPress={() => playSound('correct', true)} />
          <Text style={[styles.hint, { color: t.muted }]}>{"Sounds use your phone's media volume."}</Text>

          <Text style={[styles.h2, { color: t.ink }]}>You</Text>
          <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line }]}>
            <Text style={[styles.label, { color: t.ink }]}>Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              onEndEditing={saveName}
              onSubmitEditing={saveName}
              maxLength={24}
              autoCapitalize="words"
              returnKeyType="done"
              style={[styles.input, { color: t.ink, backgroundColor: t.bg, borderColor: t.line }]}
              accessibilityLabel="Your name"
            />
            <Text style={[styles.label, { color: t.ink }]}>Daily goal</Text>
            <View style={styles.goals}>
              {GOALS.map((g) => {
                const sel = p.dailyGoal === g;
                return (
                  <Pressable
                    key={g}
                    onPress={() => { cue('tap'); p.setNickname(p.nickname, g); }}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: sel }}
                    style={[styles.goal, { borderColor: sel ? t.primary : t.line, backgroundColor: sel ? t.primarySoft : t.bg }]}
                  >
                    <Text style={[styles.goalTxt, { color: sel ? t.primary : t.muted }]}>{g} XP</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Text style={[styles.h2, { color: t.ink }]}>Start over</Text>
          <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line }]}>
            <View style={styles.restartRow}>
              <Coily mood="idle" size={64} />
              <Text style={[styles.muted, { color: t.muted }]}>Restart the course from lesson 1. Your name and settings stay.</Text>
            </View>
            <Button3D label="Restart course" variant="danger" onPress={() => { cue('tap'); setAskRestart(true); }} />
            <Button3D label="Delete all data" variant="ghost" compact onPress={eraseAll} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <RestartSheet
        visible={askRestart}
        xp={p.xp}
        lessons={done}
        streak={visibleStreak(p, now)}
        onCancel={() => setAskRestart(false)}
        onConfirm={restart}
      />
    </SafeAreaView>
  );
}

function Toggle({ label, value, onChange, last }: { label: string; value: boolean; onChange: (v: boolean) => void; last?: boolean }) {
  const t = useTheme();
  return (
    <View style={[styles.toggle, !last && { borderBottomWidth: 2, borderBottomColor: t.line }]}>
      <Text style={[styles.label, { color: t.ink }]}>{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: t.primary, false: t.line }} thumbColor="#fff" accessibilityLabel={label} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 2 },
  title: { fontFamily: font.black, fontSize: 20 },
  body: { padding: 16, gap: 12, paddingBottom: 40 },
  h2: { fontFamily: font.black, fontSize: 19, marginTop: 6 },
  card: { borderWidth: 2, borderRadius: 18, padding: 14, gap: 10 },
  toggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 },
  label: { fontFamily: font.bold, fontSize: 16 },
  muted: { flex: 1, fontFamily: font.regular, fontSize: 15, lineHeight: 21 },
  input: { borderWidth: 2, borderRadius: 14, paddingHorizontal: 14, height: 50, fontFamily: font.bold, fontSize: 16 },
  goals: { flexDirection: 'row', gap: 10 },
  goal: { flex: 1, borderWidth: 2, borderBottomWidth: 4, borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  goalTxt: { fontFamily: font.black, fontSize: 16 },
  hint: { fontFamily: font.regular, fontSize: 13, textAlign: 'center' },
  themeRow: { flexDirection: 'row', gap: 10 },
  themeOpt: { flex: 1, alignItems: 'center', gap: 6, borderWidth: 2, borderBottomWidth: 4, borderRadius: 14, paddingVertical: 12 },
  restartRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
