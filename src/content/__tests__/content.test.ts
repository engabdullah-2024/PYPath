import { allLessons, findLesson, lessonOrder, units } from '..';
import { validateUnit } from '../validate';

describe('course content', () => {
  it('has 8 units in order', () => {
    expect(units.map((u) => u.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it.each(units.map((u) => [u.id, u] as const))('%s passes structural validation', (_id, unit) => {
    expect(validateUnit(unit)).toEqual([]);
  });

  it('uses unique ids everywhere', () => {
    const ids = allLessons.flatMap((l) => [l.id, ...l.steps.map((s) => s.id)]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('finds lessons by id', () => {
    expect(findLesson(lessonOrder[0])?.index).toBe(0);
    expect(findLesson('nope')).toBeNull();
  });

  it('covers every topic in the syllabus', () => {
    const text = JSON.stringify(units).toLowerCase();
    for (const topic of ['print(', 'variable', 'int', 'float', 'list', 'dict', 'if ', 'elif', 'for ', 'while', 'def ', 'return', 'class ', '__init__', 'super()', '@property', 'abstractmethod', 'polymorphism', 'encapsulation', 'inheritance', 'abstraction']) {
      expect(text).toContain(topic);
    }
  });
});
