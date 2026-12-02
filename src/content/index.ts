import type { Lesson, Unit } from './schema';
import unit1 from './units/unit1';
import unit2 from './units/unit2';
import unit3 from './units/unit3';
import unit4 from './units/unit4';
import unit5 from './units/unit5';
import unit6 from './units/unit6';
import unit7 from './units/unit7';
import unit8 from './units/unit8';

export const units: Unit[] = [unit1, unit2, unit3, unit4, unit5, unit6, unit7, unit8];

export const allLessons: Lesson[] = units.flatMap((u) => u.lessons);
export const lessonOrder: string[] = allLessons.map((l) => l.id);

export function findLesson(id: string): { unit: Unit; lesson: Lesson; index: number } | null {
  for (const unit of units) {
    const index = unit.lessons.findIndex((l) => l.id === id);
    if (index >= 0) return { unit, lesson: unit.lessons[index], index };
  }
  return null;
}

/** Unit banner colours: cycles the brand's working colours. */
export const unitColors = [
  { bg: '#2F6FDB', shadow: '#1F4FA8', ink: '#FFFFFF' },
  { bg: '#22C55E', shadow: '#15803D', ink: '#FFFFFF' },
  { bg: '#FF9F1C', shadow: '#C77600', ink: '#16213E' },
  { bg: '#7C5CFA', shadow: '#5537C9', ink: '#FFFFFF' },
  { bg: '#FF4D5E', shadow: '#C8283A', ink: '#FFFFFF' },
  { bg: '#0EA5B7', shadow: '#0A7684', ink: '#FFFFFF' },
  { bg: '#FFD43B', shadow: '#D9AE12', ink: '#16213E' },
  { bg: '#16213E', shadow: '#070D1F', ink: '#FFFFFF' },
];
