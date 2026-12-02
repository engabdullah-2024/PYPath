import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFeedback } from '../audio/feedback';
import { Button3D } from '../components/Button3D';
import { Coily } from '../components/Coily';
import { useProgress } from '../store/progress';
import { font, useTheme } from '../theme';

const GOALS = [
  { xp: 10, name: 'Casual', note: 'About 5 minutes a day' },
  { xp: 20, name: 'Regular', note: 'About 10 minutes a day' },
  { xp: 30, name: 'Serious', note: 'About 15 minutes a day' },
];

export default function Onboarding() {
  const t = useTheme();
  const cue = useFeedback();
  const setNickname = useProgress((s) => s.setNickname);
  const [name, setName] = useState('');
  const [goal, setGoal] = useState(20);
  const valid = name.trim().length > 0;

  const start = () => {
    if (!valid) return;
    cue('correct');
    setNickname(name, goal);
    router.replace('/');
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: t.bg }]}>
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <Coily mood="happy" size={170} />
            <View style={[styles.bubble, { backgroundColor: t.surface, borderColor: t.line }]}>
              <Text style={[styles.bubbleTxt, { color: t.ink }]}>{"Hi, I'm Coily. I'll help you learn Python, from your first line of code to classes and OOP."}</Text>
            </View>
          </View>

          <Text style={[styles.title, { color: t.ink }]}>
            Py<Text style={{ color: t.primary }}>Path</Text>
          </Text>

          <Text style={[styles.label, { color: t.ink }]}>What should we call you?</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor={t.muted}
            maxLength={24}
            autoCapitalize="words"
            returnKeyType="done"
            onSubmitEditing={start}
            style={[styles.input, { color: t.ink, backgroundColor: t.surface, borderColor: valid ? t.primary : t.line }]}
            accessibilityLabel="Your name"
          />

          <Text style={[styles.label, { color: t.ink }]}>Pick a daily goal</Text>
          <View style={{ gap: 10 }}>
            {GOALS.map((g) => {
              const sel = g.xp === goal;
              return (
                <Pressable
                  key={g.xp}
                  onPress={() => { cue('tap'); setGoal(g.xp); }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: sel }}
                  style={[styles.goal, { backgroundColor: sel ? (t.dark ? '#22386B' : '#E5EEFC') : t.surface, borderColor: sel ? t.primary : t.line }]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.goalName, { color: sel ? t.primary : t.ink }]}>{g.name}</Text>
                    <Text style={[styles.goalNote, { color: t.muted }]}>{g.note}</Text>
                  </View>
                  <Text style={[styles.goalXp, { color: sel ? t.primary : t.muted }]}>{g.xp} XP</Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
        <View style={[styles.footer, { borderTopColor: t.line }]}>
          <Button3D label="Start learning" onPress={start} disabled={!valid} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { padding: 20, gap: 14, paddingBottom: 32 },
  hero: { alignItems: 'center', gap: 6 },
  bubble: { borderWidth: 2, borderRadius: 18, padding: 14, maxWidth: 340 },
  bubbleTxt: { fontFamily: font.bold, fontSize: 16, lineHeight: 22, textAlign: 'center' },
  title: { fontFamily: font.black, fontSize: 44, letterSpacing: -1.5, textAlign: 'center', marginVertical: 4 },
  label: { fontFamily: font.black, fontSize: 18, marginTop: 6 },
  input: { borderWidth: 2, borderRadius: 14, paddingHorizontal: 16, height: 54, fontFamily: font.bold, fontSize: 17 },
  goal: { flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderBottomWidth: 4, borderRadius: 16, padding: 14 },
  goalName: { fontFamily: font.black, fontSize: 17 },
  goalNote: { fontFamily: font.regular, fontSize: 14 },
  goalXp: { fontFamily: font.black, fontSize: 16 },
  footer: { padding: 16, borderTopWidth: 2 },
});
