import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Alert, Animated, BackHandler, Easing, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFeedback } from '../../audio/feedback';
import { startMusic, stopMusic } from '../../audio/sounds';
import { Button3D } from '../../components/Button3D';
import { Choices } from '../../components/Choices';
import { CodeBlock } from '../../components/CodeBlock';
import { CodeEditor } from '../../components/CodeEditor';
import { Coily } from '../../components/Coily';
import { Confetti } from '../../components/Confetti';
import { useEnter, usePop, useShake } from '../../components/motion';
import { FeedbackSheet } from '../../components/FeedbackSheet';
import { Bolt, Close, Flame, Heart, Play, Target } from '../../components/Icons';
import { OutputPanel } from '../../components/OutputPanel';
import { ProgressBar } from '../../components/ProgressBar';
import { RichText } from '../../components/RichText';
import { WordBank } from '../../components/WordBank';
import { findLesson, lessonOrder } from '../../content';
import type { Step } from '../../content/schema';
import { codeFailureReason, expectedAnswer, grade, type Answer } from '../../engine/check';
import { msUntilRefill } from '../../engine/progress';
import { currentIndex, progressFraction, sessionReducer, startSession } from '../../engine/session';
import type { RunResult } from '../../python/harness';
import { usePython } from '../../python/PythonProvider';
import { useProgress } from '../../store/progress';
import { font, useTheme } from '../../theme';

export default function LessonScreen() {
  const { id, practice } = useLocalSearchParams<{ id: string; practice?: string }>();
  const found = typeof id === 'string' ? findLesson(id) : null;
  const t = useTheme();
  if (!found) {
    return (
      <SafeAreaView style={[styles.center, { backgroundColor: t.bg }]}>
        <Coily mood="sad" size={140} />
        <Text style={[styles.bigTitle, { color: t.ink }]}>Lesson not found</Text>
        <Button3D label="Back to path" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }
  return <LessonRun key={`${found.lesson.id}-${practice}`} steps={found.lesson.steps} lessonId={found.lesson.id} practice={practice === '1'} />;
}

function LessonRun({ steps, lessonId, practice }: { steps: Step[]; lessonId: string; practice: boolean }) {
  const t = useTheme();
  const cue = useFeedback();
  const music = useProgress((s) => s.music);
  const saveHearts = useProgress((s) => s.saveHearts);
  const finishLesson = useProgress((s) => s.finishLesson);
  const { warmUp } = usePython();
  useEffect(() => warmUp(), [warmUp]);
  const reducer = useMemo(() => sessionReducer(steps), [steps]);
  const [s, dispatch] = useReducer(reducer, undefined, () => startSession(steps, useProgress.getState().hearts, practice));
  const [result, setResult] = useState<{ xp: number; streakUp: boolean } | null>(null);
  const finished = useRef(false);
  const idx = currentIndex(s);
  const step = idx === null ? null : steps[idx];
  const noHeartsAtStart = !practice && s.hearts <= 0 && s.mistakes === 0;

  // lesson music
  useEffect(() => {
    if (s.phase === 'finished' || s.phase === 'outOfHearts' || noHeartsAtStart) stopMusic();
    else startMusic(music);
  }, [music, s.phase, noHeartsAtStart]);
  useEffect(() => () => stopMusic(), []);

  const heartPop = usePop();
  const lastHearts = useRef(s.hearts);
  useEffect(() => {
    if (s.hearts < lastHearts.current) heartPop.pop();
    lastHearts.current = s.hearts;
  }, [s.hearts, heartPop]);

  // keep hearts saved so leaving early still costs them
  useEffect(() => {
    if (!practice) saveHearts(s.hearts);
  }, [s.hearts, practice, saveHearts]);

  useEffect(() => {
    if (s.phase === 'finished' && !finished.current) {
      finished.current = true;
      const r = finishLesson({ lessonId, perfect: s.mistakes === 0, practice, heartsLeft: s.hearts });
      setResult({ xp: r.xpGained, streakUp: r.streakIncreased });
      cue('complete');
      if (r.streakIncreased) setTimeout(() => cue('streak'), 1100);
    }
    if (s.phase === 'outOfHearts') cue('heart');
  }, [s.phase, s.mistakes, s.hearts, lessonId, practice, finishLesson, cue]);

  const quit = useCallback(() => {
    if (s.done.length === 0 || s.phase === 'finished' || s.phase === 'outOfHearts') {
      router.back();
      return;
    }
    Alert.alert('Quit this lesson?', 'Your progress in this lesson will be lost.', [
      { text: 'Keep learning', style: 'cancel' },
      { text: 'Quit', style: 'destructive', onPress: () => router.back() },
    ]);
  }, [s.done.length, s.phase]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      quit();
      return true;
    });
    return () => sub.remove();
  }, [quit]);

  const onAnswer = useCallback(
    (correct: boolean) => {
      cue(correct ? 'correct' : 'wrong');
      dispatch({ type: 'answer', correct });
    },
    [cue],
  );
  const onContinue = useCallback(() => {
    cue('tap');
    dispatch({ type: 'continue' });
  }, [cue]);
  const onSkip = useCallback(() => {
    dispatch({ type: 'answer', correct: true });
    dispatch({ type: 'continue' });
  }, []);

  if (noHeartsAtStart || s.phase === 'outOfHearts') return <OutOfHearts />;
  if (s.phase === 'finished') {
    const graded = steps.filter((x) => x.type !== 'learn').length;
    const accuracy = graded ? Math.round((graded / (graded + s.mistakes)) * 100) : 100;
    return <Complete xp={result?.xp ?? 0} accuracy={accuracy} streakUp={!!result?.streakUp} practice={practice} />;
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: t.bg }]}>
      <View style={styles.bar}>
        <Pressable onPress={quit} hitSlop={12} accessibilityRole="button" accessibilityLabel="Quit lesson">
          <Close size={26} color={t.muted} />
        </Pressable>
        <ProgressBar value={progressFraction(s, steps.length)} />
        {practice ? (
          <Text style={[styles.practice, { color: t.accentShadow }]}>Practice</Text>
        ) : (
          <View style={styles.hearts} accessibilityLabel={`${s.hearts} hearts left`}>
            <Animated.View style={heartPop.style}>
              <Heart size={24} color={t.danger} />
            </Animated.View>
            <Text style={[styles.heartsTxt, { color: t.danger }]}>{s.hearts}</Text>
          </View>
        )}
      </View>
      {step && (
        <StepView
          key={s.pos}
          step={step}
          seed={s.pos}
          retry={s.pos >= steps.length}
          feedback={s.phase === 'feedback'}
          onAnswer={onAnswer}
          onContinue={onContinue}
          onSkip={onSkip}
        />
      )}
    </SafeAreaView>
  );
}

/* ---------- one step ---------- */

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Stable shuffle per step so the right answer is not always in the same place. */
function shuffleOrder(n: number, key: string): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  let seed = hash(key) || 1;
  for (let i = n - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

type StepProps = {
  step: Step;
  seed: number;
  retry: boolean;
  feedback: boolean;
  onAnswer: (correct: boolean) => void;
  onContinue: () => void;
  onSkip: () => void;
};

function StepView({ step, seed, retry, feedback, onAnswer, onContinue, onSkip }: StepProps) {
  const t = useTheme();
  const cue = useFeedback();
  const python = usePython();
  const [choice, setChoice] = useState<number | null>(null);
  const [slots, setSlots] = useState<(number | null)[]>(() => (step.type === 'fill' ? step.answer.map(() => null) : []));
  const [typed, setTyped] = useState('');
  const [code, setCode] = useState(step.type === 'code' ? step.starter : '');
  const [run, setRun] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [graded, setGraded] = useState<{ correct: boolean; expected: string; reason: string | null } | null>(null);
  const busy = useRef(false);
  const { style: shakeStyle, shake } = useShake();
  const answer = (correct: boolean) => {
    if (!correct) shake();
    onAnswer(correct);
  };

  const choiceList = step.type === 'mcq' || (step.type === 'output' && !('typed' in step)) ? step.choices : null;
  const order = useMemo(() => (choiceList ? shuffleOrder(choiceList.length, step.id) : []), [choiceList, step.id]);

  const runCode = async (): Promise<RunResult | null> => {
    if (step.type !== 'code' || busy.current) return null;
    busy.current = true;
    setRunning(true);
    try {
      const r = await python.run(code, { stdin: step.stdin });
      setRun(r);
      return r;
    } finally {
      setRunning(false);
      busy.current = false;
    }
  };

  const check = async () => {
    if (step.type === 'learn' || feedback || busy.current) return;
    let given: Answer;
    if (step.type === 'code') {
      busy.current = true;
      setRunning(true);
      let r: RunResult;
      try {
        r = await python.run(code, { stdin: step.stdin, tests: step.tests });
      } finally {
        setRunning(false);
        busy.current = false;
      }
      setRun(r);
      if (r.error?.type === 'EngineError') return; // engine not ready: not the learner's fault
      given = { kind: 'code', run: r };
      const g = grade(step, given);
      setGraded({ ...g, reason: g.correct ? null : codeFailureReason(step, r) });
      answer(g.correct);
      return;
    }
    if (choiceList) given = { kind: 'choice', index: choice === null ? -1 : order[choice] };
    else if (step.type === 'fill') given = { kind: 'fill', chips: slots.map((c) => (c === null ? '' : step.bank[c])) };
    else given = { kind: 'typed', text: typed };
    const g = grade(step, given);
    setGraded({ ...g, reason: null });
    answer(g.correct);
  };

  const pickChip = (i: number) => {
    const at = slots.indexOf(null);
    if (at < 0) return;
    cue('tap');
    setSlots((prev) => prev.map((v, k) => (k === at ? i : v)));
  };
  const removeSlot = (k: number) => {
    cue('tap');
    setSlots((prev) => prev.map((v, j) => (j === k ? null : v)));
  };

  let canCheck = false;
  if (choiceList) canCheck = choice !== null;
  else if (step.type === 'fill') canCheck = slots.every((x) => x !== null);
  else if (step.type === 'output') canCheck = typed.trim().length > 0;
  else if (step.type === 'code') canCheck = code.trim().length > 0 && python.status === 'ready' && !running;

  const header =
    step.type === 'learn' ? null : retry ? 'Try this one again' : step.type === 'code' ? 'Write code' : step.type === 'fill' ? 'Fill in the blanks' : step.type === 'output' ? 'Predict the output' : 'Choose the answer';

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.flex}>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {step.type === 'learn' ? (
          <View style={{ gap: 14 }}>
            <View style={styles.learnHead}>
              <Coily mood="happy" size={92} />
              <View style={[styles.bubble, { backgroundColor: t.surface, borderColor: t.line }]}>
                <Text style={[styles.learnTitle, { color: t.ink }]}>{step.title}</Text>
              </View>
            </View>
            <RichText style={[styles.learnBody, { color: t.ink }]}>{step.body}</RichText>
            {step.code ? <CodeBlock code={step.code} /> : null}
          </View>
        ) : (
          <Animated.View style={[{ gap: 14 }, shakeStyle]}>
            {header && <Text style={[styles.kicker, { color: retry ? t.streak : t.primary }]}>{header}</Text>}
            <RichText style={[styles.prompt, { color: t.ink }]}>{step.prompt}</RichText>

            {step.type === 'mcq' && step.code ? <CodeBlock code={step.code} /> : null}
            {step.type === 'output' ? <CodeBlock code={step.code} /> : null}
            {step.type === 'output' && step.stdin?.length ? (
              <Text style={[styles.note, { color: t.muted }]}>Input typed by the user: {step.stdin.join(', ')}</Text>
            ) : null}

            {choiceList && (
              <Choices
                choices={order.map((o) => choiceList[o])}
                selected={choice}
                onSelect={(i) => { cue('tap'); setChoice(i); }}
                mono={step.type === 'output'}
                disabled={feedback}
                reveal={feedback && graded ? { correct: order.indexOf(step.type === 'mcq' || step.type === 'output' ? (step.answer as number) : -1) } : null}
              />
            )}

            {step.type === 'output' && 'typed' in step && (
              <TextInput
                value={typed}
                onChangeText={setTyped}
                editable={!feedback}
                placeholder="Type the output"
                placeholderTextColor={t.muted}
                autoCapitalize="none"
                autoCorrect={false}
                spellCheck={false}
                keyboardType="visible-password"
                returnKeyType="done"
                onSubmitEditing={() => { if (canCheck) check(); }}
                style={[styles.typed, { color: t.ink, backgroundColor: t.surface, borderColor: typed ? t.primary : t.line }]}
                accessibilityLabel="Your answer"
              />
            )}

            {step.type === 'fill' && (
              <>
                <CodeBlock
                  code={step.code}
                  slots={slots.map((c) => (c === null ? null : step.bank[c]))}
                  activeSlot={slots.indexOf(null)}
                  onSlotPress={feedback ? undefined : removeSlot}
                />
                <WordBank chips={step.bank} used={step.bank.map((_, i) => slots.includes(i))} onPick={pickChip} disabled={feedback} />
              </>
            )}

            {step.type === 'code' && (
              <>
                {step.stdin?.length ? (
                  <Text style={[styles.note, { color: t.muted }]}>
                    When your code calls input(), it gets: {step.stdin.map((x) => `"${x}"`).join(', ')}
                  </Text>
                ) : null}
                <CodeEditor value={code} onChange={setCode} editable={!feedback} />
                {step.hint && !feedback ? <RichText style={[styles.note, { color: t.muted }]}>{`Hint: ${step.hint}`}</RichText> : null}
                <OutputPanel result={run} running={running} />
                {python.status === 'failed' && (
                  <View style={[styles.engine, { borderColor: t.line, backgroundColor: t.surface }]}>
                    <Text style={[styles.note, { color: t.ink }]}>The Python engine could not start on this phone.</Text>
                    <View style={styles.row}>
                      <Button3D label="Retry" compact variant="ghost" onPress={python.retry} style={styles.flex} />
                      <Button3D label="Skip" compact variant="ghost" onPress={onSkip} style={styles.flex} />
                    </View>
                  </View>
                )}
              </>
            )}
          </Animated.View>
        )}
      </ScrollView>

      {!feedback && (
        <View style={[styles.footer, { borderTopColor: t.line }]}>
          {step.type === 'learn' ? (
            <Button3D label="Continue" onPress={onContinue} />
          ) : step.type === 'code' ? (
            <View style={styles.row}>
              <Button3D
                label="Run"
                variant="ghost"
                icon={<Play size={16} color={t.muted} />}
                disabled={python.status !== 'ready' || running}
                onPress={() => { cue('tap'); runCode(); }}
                style={{ flex: 1 }}
              />
              <Button3D
                label={python.status === 'loading' ? 'Starting Python' : running ? 'Running' : 'Check'}
                onPress={check}
                disabled={!canCheck}
                style={{ flex: 1.4 }}
              />
            </View>
          ) : (
            <Button3D label="Check" onPress={check} disabled={!canCheck} />
          )}
        </View>
      )}

      {feedback && graded && step.type !== 'learn' && (
        <FeedbackSheet
          correct={graded.correct}
          explanation={step.explanation}
          expected={step.type === 'code' ? step.solution : expectedAnswer(step)}
          expectedIsCode={step.type === 'code' || step.type === 'fill'}
          reason={graded.reason}
          seed={seed}
          onContinue={onContinue}
        />
      )}
    </KeyboardAvoidingView>
  );
}

/* ---------- end screens ---------- */

function Complete({ xp, accuracy, streakUp, practice }: { xp: number; accuracy: number; streakUp: boolean; practice: boolean }) {
  const t = useTheme();
  const streak = useProgress((s) => s.streak);
  return (
    <SafeAreaView style={[styles.center, { backgroundColor: t.bg }]}>
      <Coily mood="cheer" size={190} />
      <Text style={[styles.bigTitle, { color: t.accentShadow }]}>{practice ? 'Practice complete' : 'Lesson complete'}</Text>
      <View style={styles.cards}>
        <ResultCard delay={250} color={t.accent} ink="#16213E" label="Total XP" count={xp} prefix="+" icon={<Bolt size={22} color={t.accentShadow} />} />
        <ResultCard delay={420} color={t.success} ink="#fff" label="Accuracy" count={accuracy} suffix="%" icon={<Target size={22} color={t.success} />} />
        {streakUp && <ResultCard delay={590} color={t.streak} ink="#16213E" label="Streak" count={streak} suffix={streak === 1 ? ' day' : ' days'} icon={<Flame size={22} color={t.streak} />} />}
      </View>
      {practice && <Text style={[styles.note, { color: t.muted, textAlign: 'center' }]}>Your hearts are full again.</Text>}
      <Button3D label="Continue" onPress={() => router.back()} style={styles.wide} />
      <Confetti />
    </SafeAreaView>
  );
}

type ResultCardProps = { color: string; ink: string; label: string; count: number; prefix?: string; suffix?: string; icon: React.ReactNode; delay: number };

function ResultCard({ color, ink, label, count, prefix = '', suffix = '', icon, delay }: ResultCardProps) {
  const t = useTheme();
  const enter = useEnter(delay);
  const [shown, setShown] = useState(0);
  const [n] = useState(() => new Animated.Value(0));
  useEffect(() => {
    enter.start();
    const id = n.addListener(({ value }) => setShown(Math.round(value)));
    Animated.timing(n, { toValue: count, duration: 900, delay: delay + 150, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return () => n.removeListener(id);
  }, [count, delay, enter, n]);
  return (
    <Animated.View style={[styles.rcard, { borderColor: color, backgroundColor: color }, enter.style]}>
      <Text style={[styles.rlabel, { color: ink }]}>{label}</Text>
      <View style={[styles.rbody, { backgroundColor: t.surface }]}>
        {icon && <View style={{ opacity: 0.9 }}>{icon}</View>}
        <Text style={[styles.rvalue, { color: t.ink }]}>{`${prefix}${shown}${suffix}`}</Text>
      </View>
    </Animated.View>
  );
}

function OutOfHearts() {
  const t = useTheme();
  const progress = useProgress();
  const [now] = useState(() => Date.now());
  const ms = msUntilRefill(progress, now);
  const done = lessonOrder.filter((id) => progress.completedLessons.includes(id));
  const practiceId = done[done.length - 1];
  const hours = ms === null ? 0 : Math.floor(ms / 3_600_000);
  const mins = ms === null ? 0 : Math.ceil((ms % 3_600_000) / 60_000);
  return (
    <SafeAreaView style={[styles.center, { backgroundColor: t.bg }]}>
      <Coily mood="sad" size={170} />
      <Text style={[styles.bigTitle, { color: t.ink }]}>{"You're out of hearts"}</Text>
      <Text style={[styles.learnBody, { color: t.muted, textAlign: 'center' }]}>
        {ms === null ? 'Your hearts are refilling.' : `Hearts refill in ${hours ? `${hours} h ` : ''}${mins} min.`}
        {practiceId ? ' Or practice a lesson you finished to refill them now.' : ''}
      </Text>
      {practiceId && (
        <Button3D
          label="Practice to refill"
          variant="accent"
          style={styles.wide}
          onPress={() => router.replace({ pathname: '/lesson/[id]', params: { id: practiceId, practice: '1' } })}
        />
      )}
      <Button3D label="Back to path" variant="ghost" style={styles.wide} onPress={() => router.back()} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 12 },
  hearts: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  heartsTxt: { fontFamily: font.black, fontSize: 18 },
  practice: { fontFamily: font.black, fontSize: 15 },
  body: { padding: 18, paddingBottom: 260 },
  kicker: { fontFamily: font.black, fontSize: 14 },
  prompt: { fontFamily: font.black, fontSize: 21, lineHeight: 27 },
  learnHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  bubble: { flex: 1, borderWidth: 2, borderRadius: 18, padding: 14 },
  learnTitle: { fontFamily: font.black, fontSize: 21, lineHeight: 26 },
  learnBody: { fontFamily: font.bold, fontSize: 17, lineHeight: 25 },
  note: { fontFamily: font.regular, fontSize: 14, lineHeight: 20 },
  typed: { borderWidth: 2, borderRadius: 14, paddingHorizontal: 16, height: 54, fontFamily: font.mono, fontSize: 16 },
  engine: { borderWidth: 2, borderRadius: 14, padding: 12, gap: 10 },
  row: { flexDirection: 'row', gap: 12 },
  footer: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16, borderTopWidth: 2 },
  bigTitle: { fontFamily: font.black, fontSize: 28, textAlign: 'center', letterSpacing: -0.4 },
  cards: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center' },
  rcard: { borderWidth: 2, borderRadius: 16, width: 104, overflow: 'hidden' },
  rlabel: { fontFamily: font.black, fontSize: 13, textAlign: 'center', paddingVertical: 4 },
  rbody: { margin: 2, marginTop: 0, borderRadius: 13, paddingVertical: 12, alignItems: 'center', gap: 4 },
  rvalue: { fontFamily: font.black, fontSize: 20 },
  wide: { alignSelf: 'stretch' },
});
