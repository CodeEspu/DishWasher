import { startOfYear, endOfYear, startOfWeek, endOfWeek, addWeeks, getISOWeek, isSameYear } from 'date-fns';

export interface ScheduleEntry {
  id: number;
  weekNumber: number;
  startDate: Date;
  endDate: Date;
  person: string;
  status: 'pending' | 'completed';
  notes: string;
}

const family = ['Juanjo', 'Daniela', 'Andrés', 'Enrique'];

export function generate2025Schedule(): ScheduleEntry[] {
  const year = 2025;
  const schedule: ScheduleEntry[] = [];
  const yearStart = new Date(year, 0, 1);
  const yearEnd = endOfYear(yearStart);

  let currentWeekStart = startOfWeek(yearStart, { weekStartsOn: 1 }); // Monday
  let personIndex = 0;
  let id = 1;

  while (currentWeekStart <= yearEnd) {
    // Only add weeks that have at least one day in 2025
    if (isSameYear(currentWeekStart, yearStart) || isSameYear(endOfWeek(currentWeekStart, { weekStartsOn: 1 }), yearStart)) {
      const currentWeekEnd = endOfWeek(currentWeekStart, { weekStartsOn: 1 });
      schedule.push({
        id,
        weekNumber: getISOWeek(currentWeekStart),
        startDate: currentWeekStart,
        endDate: currentWeekEnd,
        person: family[personIndex % family.length],
        status: 'pending',
        notes: '',
      });
      personIndex++;
      id++;
    }
    currentWeekStart = addWeeks(currentWeekStart, 1);
  }

  return schedule;
}
