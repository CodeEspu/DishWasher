"use client";

import { useState, useEffect } from 'react';
import type { ScheduleEntry } from '@/lib/schedule';
import ScheduleCard from '@/components/schedule-card';
import { getISOWeek } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

interface ScheduleListProps {
  initialSchedule: ScheduleEntry[];
}

export default function ScheduleList({ initialSchedule }: ScheduleListProps) {
  const [schedule, setSchedule] = useState<ScheduleEntry[]>(initialSchedule);
  const [currentWeekInfo, setCurrentWeekInfo] = useState<{ week: number; year: number } | null>(null);

  useEffect(() => {
    // This runs only on the client, after hydration, to prevent mismatches
    const now = new Date();
    setCurrentWeekInfo({
      week: getISOWeek(now),
      year: now.getFullYear(),
    });
  }, []);

  const handleUpdate = (updatedEntry: ScheduleEntry) => {
    setSchedule(prev => prev.map(entry => entry.id === updatedEntry.id ? updatedEntry : entry));
  };
  
  if (!currentWeekInfo) {
      return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 12 }).map((_, i) => (
                <Skeleton key={i} className="h-56 w-full" />
            ))}
        </div>
      )
  }
  
  return (
    <div className="grid gap-4 md:gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {schedule.map(entry => (
        <ScheduleCard
          key={entry.id}
          entry={entry}
          onUpdate={handleUpdate}
          isCurrentWeek={entry.weekNumber === currentWeekInfo.week && currentWeekInfo.year === 2025}
        />
      ))}
    </div>
  );
}
