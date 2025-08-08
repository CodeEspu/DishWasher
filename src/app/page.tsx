"use client";

import { useState } from 'react';
import { generate2025Schedule, type ScheduleEntry } from '@/lib/schedule';
import ScheduleList from './schedule-list';
import ConflictResolver from '@/components/conflict-resolver';
import type { Solution } from '@/ai/flows/resolve-conflicts';

export default function Home() {
  const [schedule, setSchedule] = useState<ScheduleEntry[]>(() => generate2025Schedule());

  const handleApplySolution = (solution: Solution) => {
    setSchedule(currentSchedule => {
      const updatedSchedule = [...currentSchedule];
      solution.scheduleUpdates.forEach(update => {
        const index = updatedSchedule.findIndex(entry => entry.weekNumber === update.weekNumber);
        if (index !== -1) {
          updatedSchedule[index] = { ...updatedSchedule[index], person: update.person };
        }
      });
      return updatedSchedule;
    });
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground font-body">
      <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <h1 className="text-2xl font-bold font-headline text-primary tracking-tight">La guerra del Lavavajillas 2025</h1>
          <ConflictResolver schedule={schedule} onApplySolution={handleApplySolution} />
        </div>
      </header>

      <main className="flex-grow container mx-auto p-4 md:p-6">
        <ScheduleList schedule={schedule} setSchedule={setSchedule} />
      </main>

      <footer className="container mx-auto py-6 text-center text-muted-foreground text-sm">
        <p>Organizando la paz en la cocina, una semana a la vez.</p>
      </footer>
    </div>
  );
}
