import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Button3D } from '../../components/Button3D';
import { Bolt, Flame, Gem, Target } from '../../components/Icons';
import { ProgressBar } from '../../components/ProgressBar';
import { RestartSheet } from '../../components/RestartSheet';
import { Coily } from '../../components/Coily';
import { useFeedback } from '../../audio/feedback';
import { unitColors, units } from '../../content';
import { dayKey, visibleStreak } from '../../engine/progress';
import { useProgress } from '../../store/progress';
import { font, useTheme } from '../../theme';

const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Profile() {
  const t = useTheme();
  const p = useProgress();
  const now = new Date();
  const today = p.xpByDay[dayKey(now)] ?? 0;
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i));
    return { label: DAY[d.getDay()], xp: p.xpByDay[dayKey(d)] ?? 0, today: i === 6 };
  });
  const maxXp = Math.max(p.dailyGoal, ...week.map((w) => w.xp));
  const done = new Set(p.completedLessons);
  const totalLessons = units.reduce((n, u) => n + u.lessons.length, 0);

  const cue = useFeedback();
  const [askRestart, setAskRestart] = useState(false);
  const restart = () => {
    setAskRestart(false);
    p.restart();
    cue('tap');
    router.navigate('/');
  };
  const eraseAll = () =>
    Alert.alert('Delete all data?', 'This removes your name, settings and all progress from this phone, then starts setup again.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { p.reset(); router.replace('/onboarding'); } },
    ]);

  return (
    <SafeAreaView edges={['top']} style={[styles.flex, { backgroundColor: t.bg }]}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.head}>
          <View style={[styles.avatar, { backgroundColor: t.primary, borderBottomColor: t.primaryShadow }]}>
            <Text style={styles.avatarTxt}>{(p.nickname[0] ?? '?').toUpperCase()}</Text>
          </View>
          <View style={styles.flex}>
            <Text style={[styles.name, { color: t.ink }]} numberOfLines={1}>{p.nickname}</Text>
            <Text style={[styles.muted, { color: t.muted }]}>{done.size} of {totalLessons} lessons finished</Text>
          </View>
        </View>

        <Text style={[styles.h2, { color: t.ink }]}>Statistics</Text>
        <View style={styles.grid}>
          <Stat icon={<Flame size={26} color={t.streak} />} value={visibleStreak(p, now)} label="Day streak" />
          <Stat icon={<Gem size={26} color={t.primary} />} value={p.xp} label="Total XP" />
          <Stat icon={<Bolt size={26} color={t.accentShadow} />} value={p.longestStreak} label="Longest streak" />
          <Stat icon={<Target size={26} color={t.success} />} value={done.size} label="Lessons done" />
        </View>

        <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line }]}>
          <View style={styles.between}>
            <Text style={[styles.h3, { color: t.ink }]}>Daily goal</Text>
            <Text style={[styles.h3, { color: today >= p.dailyGoal ? t.success : t.muted }]}>{Math.min(today, p.dailyGoal)}/{p.dailyGoal} XP</Text>
          </View>
          <ProgressBar value={today / p.dailyGoal} color={t.accent} />
          <View style={styles.chart} accessibilityLabel="XP earned in the last 7 days">
            {week.map((w, i) => (
              <View key={i} style={styles.col}>
                <Text style={[styles.colVal, { color: w.xp ? t.ink : t.muted }]}>{w.xp}</Text>
                <View style={[styles.colTrack, { backgroundColor: t.line }]}>
                  <View style={{ height: `${(w.xp / maxXp) * 100}%`, backgroundColor: w.today ? t.primary : t.accent, borderRadius: 8 }} />
                </View>
                <Text style={[styles.colLbl, { color: w.today ? t.primary : t.muted }]}>{w.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <Text style={[styles.h2, { color: t.ink }]}>Course</Text>
        <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line, gap: 14 }]}>
          {units.map((u, i) => {
            const n = u.lessons.filter((l) => done.has(l.id)).length;
            return (
              <View key={u.id} style={{ gap: 6 }}>
                <View style={styles.between}>
                  <Text style={[styles.unit, { color: t.ink }]}>{u.number}. {u.title}</Text>
                  <Text style={[styles.muted, { color: t.muted }]}>{n}/{u.lessons.length}</Text>
                </View>
                <ProgressBar value={n / u.lessons.length} height={10} color={unitColors[i % unitColors.length].bg} />
              </View>
            );
          })}
        </View>

        <Text style={[styles.h2, { color: t.ink }]}>Settings</Text>
        <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line, paddingVertical: 6 }]}>
          <Toggle label="Sound effects" value={p.sfx} onChange={(v) => p.setSetting('sfx', v)} />
          <Toggle label="Lesson music" value={p.music} onChange={(v) => p.setSetting('music', v)} />
          <Toggle label="Vibration" value={p.haptics} onChange={(v) => p.setSetting('haptics', v)} last />
        </View>

        <Text style={[styles.h2, { color: t.ink }]}>Start over</Text>
        <View style={[styles.card, { backgroundColor: t.surface, borderColor: t.line }]}>
          <View style={styles.restartRow}>
            <Coily mood="idle" size={64} />
            <Text style={[styles.restartTxt, { color: t.muted }]}>
              Want a fresh start? Restart the course from lesson 1. Your name and settings stay.
            </Text>
          </View>
          <Button3D label="Restart course" variant="danger" onPress={() => { cue('tap'); setAskRestart(true); }} />
          <Button3D label="Delete all data" variant="ghost" compact onPress={eraseAll} />
        </View>
      </ScrollView>
      <RestartSheet
        visible={askRestart}
        xp={p.xp}
        lessons={done.size}
        streak={visibleStreak(p, now)}
        onCancel={() => setAskRestart(false)}
        onConfirm={restart}
      />
    </SafeAreaView>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  const t = useTheme();
  return (
    <View style={[styles.stat, { backgroundColor: t.surface, borderColor: t.line }]}>
      {icon}
      <View style={styles.flex}>
        <Text style={[styles.statVal, { color: t.ink }]}>{value}</Text>
        <Text style={[styles.muted, { color: t.muted }]} numberOfLines={1}>{label}</Text>
      </View>
    </View>
  );
}

function Toggle({ label, value, onChange, last }: { label: string; value: boolean; onChange: (v: boolean) => void; last?: boolean }) {
  const t = useTheme();
  return (
    <View style={[styles.toggle, !last && { borderBottomWidth: 2, borderBottomColor: t.line }]}>
      <Text style={[styles.unit, { color: t.ink }]}>{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: t.primary, false: t.line }} thumbColor="#fff" accessibilityLabel={label} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  body: { padding: 16, gap: 14, paddingBottom: 40 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 6 },
  avatar: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 5 },
  avatarTxt: { fontFamily: font.black, fontSize: 32, color: '#fff' },
  name: { fontFamily: font.black, fontSize: 26, letterSpacing: -0.4 },
  muted: { fontFamily: font.regular, fontSize: 14 },
  h2: { fontFamily: font.black, fontSize: 21, marginTop: 6 },
  h3: { fontFamily: font.black, fontSize: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: { flexBasis: '47%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 2, borderBottomWidth: 4, borderRadius: 16, padding: 12 },
  statVal: { fontFamily: font.black, fontSize: 20 },
  card: { borderWidth: 2, borderRadius: 18, padding: 14, gap: 12 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chart: { flexDirection: 'row', gap: 8, height: 130, marginTop: 4 },
  col: { flex: 1, alignItems: 'center', gap: 4 },
  colVal: { fontFamily: font.bold, fontSize: 12 },
  colTrack: { flex: 1, width: '70%', borderRadius: 8, justifyContent: 'flex-end', overflow: 'hidden' },
  colLbl: { fontFamily: font.bold, fontSize: 12 },
  unit: { fontFamily: font.bold, fontSize: 16, flexShrink: 1 },
  restartRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  restartTxt: { flex: 1, fontFamily: font.regular, fontSize: 15, lineHeight: 21 },
  toggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 },
});
