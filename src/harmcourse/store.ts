// The 30-day course's saved progress (feat_harm_course): on this phone only, read from storage, no network.
import { useCallback, useSyncExternalStore } from 'react';
import { dayKey } from '@/learn/logic';
import { makeStore } from '@/harmonium/hooks';
import { EMPTY_COURSE, finishDay, HARM_COURSE_KEY, parseCourse, todayDay, type CourseProgress } from './logic';

const store = makeStore<CourseProgress>(HARM_COURSE_KEY, EMPTY_COURSE, parseCourse);

export const clearHarmCourse = () => store.set(EMPTY_COURSE);

/** For the Learn Harmonium home: today's day number (null when all thirty are done, or the course is not switched on). */
export function useHarmCourseToday() {
  const progress = useSyncExternalStore(store.subscribe, store.get);
  return { today: todayDay(progress) };
}

export function useHarmCourse() {
  const progress = useSyncExternalStore(store.subscribe, store.get);
  const ready = useSyncExternalStore(store.subscribe, store.ready);
  // `can` is whether the day's pieces are passed (the screen works that out); finishDay refuses a locked or finished day.
  const finish = useCallback((n: number, can: boolean) => store.set(finishDay(store.get(), n, dayKey(), can)), []);
  return { progress, ready, finish, reset: clearHarmCourse };
}
