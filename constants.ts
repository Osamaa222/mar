import { DayData, INITIAL_TASKS } from './types';

// Estimated Ramadan 2026 Start: Feb 19, 2026
const START_DATE = new Date('2026-02-19T00:00:00'); // Explicit time to avoid UTC shifts

const ARABIC_DAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

export const generateDays = (): DayData[] => {
  const days: DayData[] = [];
  for (let i = 0; i < 30; i++) {
    const currentDate = new Date(START_DATE);
    currentDate.setDate(START_DATE.getDate() + i);
    
    days.push({
      id: i + 1,
      date: currentDate.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }),
      isoDate: currentDate.toISOString(),
      dayName: ARABIC_DAYS[currentDate.getDay()],
      tasks: { ...INITIAL_TASKS }
    });
  }
  return days;
};

export const TOTAL_DHIKR_TARGET = 1000;