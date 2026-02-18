export interface DailyTasks {
  quranJuz: boolean;
  quranTadabbur: boolean;
  bookReading: boolean; // Fajr al-Quran
  morningAdhkar: boolean;
  eveningAdhkar: boolean;
  
  // Dhikr Counters
  istighfarCount: number; // Target 1000
  tasbihCount: number; // Target 1000
  salawatCount: number; // Target 1000

  // Nawafil (12 Raka'at)
  fajrSunnah: boolean; // 2
  dhuhrSunnahPre: boolean; // 4
  dhuhrSunnahPost: boolean; // 2
  maghribSunnah: boolean; // 2
  ishaSunnah: boolean; // 2
}

export interface DayData {
  id: number;
  date: string; // Gregorian Date formatted
  isoDate: string; // ISO Date string for logic
  dayName: string; // Name of day (Saturday, etc.)
  tasks: DailyTasks;
}

export const INITIAL_TASKS: DailyTasks = {
  quranJuz: false,
  quranTadabbur: false,
  bookReading: false,
  morningAdhkar: false,
  eveningAdhkar: false,
  istighfarCount: 0,
  tasbihCount: 0,
  salawatCount: 0,
  fajrSunnah: false,
  dhuhrSunnahPre: false,
  dhuhrSunnahPost: false,
  maghribSunnah: false,
  ishaSunnah: false,
};