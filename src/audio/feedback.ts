import * as Haptics from 'expo-haptics';
import { useCallback } from 'react';
import { useProgress } from '../store/progress';
import { playSound, type SoundName } from './sounds';

const HAPTIC: Partial<Record<SoundName, () => Promise<void>>> = {
  tap: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  correct: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  wrong: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
  complete: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  heart: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy),
};

/** Sound + haptic cue, respecting the learner's settings. */
export function useFeedback() {
  const sfx = useProgress((s) => s.sfx);
  const haptics = useProgress((s) => s.haptics);
  return useCallback(
    (name: SoundName) => {
      playSound(name, sfx);
      if (haptics) HAPTIC[name]?.().catch(() => {});
    },
    [sfx, haptics],
  );
}
