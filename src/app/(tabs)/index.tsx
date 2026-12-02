import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFeedback } from '../../audio/feedback';
import { Button3D } from '../../components/Button3D';
import { Coily } from '../../components/Coily';
import { LogoMark } from '../../components/LogoMark';
import { PathNode } from '../../components/PathNode';
import { useEnter } from '../../components/motion';
import { StatPill } from '../../components/Stats';
import { lessonOrder, unitColors, units } from '../../content';
import { lessonStatuses, visibleStreak } from '../../engine/progress';
import { useProgress } from '../../store/progress';
import { font, useTheme } from '../../theme';

/** each unit bows out to one side; Coily sits on the other side */
const BOW = [0, 56, 84, 56, 0, 56, 84, 56];

export default function PathScreen() {
  const t = useTheme();
  const cue = useFeedback();
  const progress = useProgress();
  const statuses = useMemo(() => lessonStatuses(lessonOrder, progress.completedLessons), [progress.completedLessons]);
  const [open, setOpen] = useState<string | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const unitY = useRef<Record<string, number>>({});
  const nodeY = useRef<Record<string, number>>({});
  const scrolledFor = useRef<string | null>(null);
  const currentId = lessonOrder.find((id) => statuses[id] === 'current') ?? null;

  useFocusEffect(
    useCallback(() => {
      useProgress.getState().refill();
      setOpen(null);
    }, []),
  );

  const tryScroll = () => {
    if (!currentId || scrolledFor.current === currentId) return;
    const unitId = currentId.split('-')[0];
    const uy = unitY.current[unitId];
    const ny = nodeY.current[currentId];
    if (uy === undefined || ny === undefined) return;
    const first = scrolledFor.current === null;
    scrolledFor.current = currentId;
    requestAnimationFrame(() => scroll.current?.scrollTo({ y: Math.max(0, uy - 8), animated: !first }));
  };

  // after finishing or restarting, bring the new current lesson into view
  useEffect(() => {
    tryScroll();
    // tryScroll reads layout refs only; re-run when the current lesson changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId]);

  const totalDone = progress.completedLessons.filter((id) => lessonOrder.includes(id)).length;

  return (
    <SafeAreaView edges={['top']} style={[styles.flex, { backgroundColor: t.bg }]}>
      <View style={[styles.top, { borderBottomColor: t.line, backgroundColor: t.bg }]}>
        <View style={styles.brand}>
          <LogoMark width={50} ink={t.ink} />
          <Text style={[styles.brandTxt, { color: t.primary }]}>PyPath</Text>
        </View>
        <View style={styles.stats}>
          <StatPill kind="streak" value={visibleStreak(progress, new Date())} />
          <StatPill kind="xp" value={progress.xp} />
          <StatPill kind="hearts" value={progress.hearts} />
        </View>
      </View>

      <ScrollView ref={scroll} contentContainerStyle={styles.content} onScrollBeginDrag={() => setOpen(null)}>
        {units.map((unit, ui) => {
          const c = unitColors[ui % unitColors.length];
          const done = unit.lessons.filter((l) => statuses[l.id] === 'done').length;
          return (
            <View key={unit.id} onLayout={(e: LayoutChangeEvent) => { unitY.current[unit.id] = e.nativeEvent.layout.y; tryScroll(); }}>
              <View style={[styles.unit, { backgroundColor: c.bg, borderBottomColor: c.shadow }]}>
                <View style={styles.unitRow}>
                  <Text style={[styles.unitSmall, { color: c.ink }]}>Unit {unit.number}</Text>
                  <Text style={[styles.unitSmall, { color: c.ink }]}>{done}/{unit.lessons.length}</Text>
                </View>
                <Text style={[styles.unitTitle, { color: c.ink }]}>{unit.title}</Text>
                <Text style={[styles.unitDesc, { color: c.ink }]}>{unit.description}</Text>
              </View>

              <View style={styles.path}>
                {unit.lessons.map((lesson, li) => {
                  const status = statuses[lesson.id];
                  const offset = BOW[li % BOW.length] * (ui % 2 ? 1 : -1);
                  const isOpen = open === lesson.id;
                  return (
                    <View
                      key={lesson.id}
                      style={styles.nodeRow}
                      onLayout={(e) => { nodeY.current[lesson.id] = e.nativeEvent.layout.y; tryScroll(); }}
                    >
                      <View style={{ transform: [{ translateX: offset }] }}>
                        <PathNode
                          status={status}
                          color={c}
                          label={lesson.title}
                          onPress={() => { cue('tap'); setOpen(isOpen ? null : lesson.id); }}
                        />
                      </View>
                      {isOpen && (
                        <PopIn style={[styles.pop, { backgroundColor: status === 'locked' ? t.surface : c.bg, borderColor: status === 'locked' ? t.line : c.shadow }]}>
                          <Text style={[styles.popTitle, { color: status === 'locked' ? t.ink : c.ink }]}>{lesson.title}</Text>
                          <Text style={[styles.popDesc, { color: status === 'locked' ? t.muted : c.ink }]}>
                            {status === 'locked' ? 'Finish the lessons above to unlock this one.' : lesson.description}
                          </Text>
                          {status !== 'locked' && (
                            <Button3D
                              label={status === 'done' ? 'Practice  +5 XP' : 'Start  +10 XP'}
                              variant={status === 'done' ? 'accent' : 'ghost'}
                              compact
                              onPress={() => {
                                setOpen(null);
                                router.push({ pathname: '/lesson/[id]', params: { id: lesson.id, practice: status === 'done' ? '1' : '0' } });
                              }}
                            />
                          )}
                        </PopIn>
                      )}
                    </View>
                  );
                })}
                <View pointerEvents="none" style={[styles.mascot, ui % 2 ? { left: 0 } : { right: 0 }]}>
                  <Coily mood={done === unit.lessons.length ? 'happy' : 'idle'} size={96} />
                </View>
              </View>
            </View>
          );
        })}
        <View style={[styles.end, { borderColor: t.line, backgroundColor: t.surface }]}>
          <Coily mood={totalDone === lessonOrder.length ? 'cheer' : 'idle'} size={110} />
          <Text style={[styles.endTitle, { color: t.ink }]}>
            {totalDone === lessonOrder.length ? 'You finished the whole course' : `${totalDone} of ${lessonOrder.length} lessons done`}
          </Text>
          <Text style={[styles.popDesc, { color: t.muted, textAlign: 'center' }]}>
            {totalDone === lessonOrder.length ? 'Replay any lesson to keep your Python sharp.' : 'Keep going. The OOP pillars are waiting at the end.'}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function PopIn({ style, children }: { style: React.ComponentProps<typeof Animated.View>['style']; children: ReactNode }) {
  const enter = useEnter();
  useEffect(() => enter.start(), [enter]);
  return <Animated.View style={[style, enter.style]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 2 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandTxt: { fontFamily: font.black, fontSize: 20, letterSpacing: -0.4 },
  stats: { flexDirection: 'row', gap: 14 },
  content: { padding: 16, paddingBottom: 40 },
  unit: { borderRadius: 18, padding: 16, borderBottomWidth: 5, gap: 2, marginTop: 8 },
  unitRow: { flexDirection: 'row', justifyContent: 'space-between' },
  unitSmall: { fontFamily: font.bold, fontSize: 13, opacity: 0.9 },
  unitTitle: { fontFamily: font.black, fontSize: 22, letterSpacing: -0.3 },
  unitDesc: { fontFamily: font.regular, fontSize: 14, opacity: 0.92 },
  path: { paddingVertical: 28, gap: 26, position: 'relative' },
  nodeRow: { alignItems: 'center', zIndex: 1 },
  pop: { marginTop: 14, width: '86%', borderRadius: 16, borderWidth: 2, borderBottomWidth: 5, padding: 14, gap: 8, zIndex: 3 },
  popTitle: { fontFamily: font.black, fontSize: 18 },
  popDesc: { fontFamily: font.regular, fontSize: 15, lineHeight: 21 },
  mascot: { position: 'absolute', top: '38%', opacity: 0.95, zIndex: 0 },
  end: { marginTop: 12, borderWidth: 2, borderRadius: 18, padding: 20, alignItems: 'center', gap: 6 },
  endTitle: { fontFamily: font.black, fontSize: 20, textAlign: 'center' },
});
