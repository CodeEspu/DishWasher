"use client";

import { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Sparkles, Loader2, Wand2 } from 'lucide-react';
import { handleResolveConflict } from '@/app/actions';
import type { ScheduleEntry } from '@/lib/schedule';
import { format } from 'date-fns';
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from './ui/scroll-area';
import type { Solution } from '@/ai/flows/resolve-conflicts';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

interface ConflictResolverProps {
  schedule: ScheduleEntry[];
  onApplySolution: (solution: Solution) => void;
}

export default function ConflictResolver({ schedule, onApplySolution }: ConflictResolverProps) {
  const [open, setOpen] = useState(false);
  const [preferences, setPreferences] = useState('');
  const [conflict, setConflict] = useState('');
  const [solutions, setSolutions] = useState<Solution[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const scheduleString = schedule
    .map(entry => `Semana ${entry.weekNumber} (${format(new Date(entry.startDate), 'dd/MM')} - ${format(new Date(entry.endDate), 'dd/MM')}): ${entry.person}`)
    .join('\n');
  
  const notesString = schedule
    .filter(entry => entry.notes.trim() !== '')
    .map(entry => `Semana ${entry.weekNumber} (${entry.person}): ${entry.notes}`)
    .join('\n');

  const handleSubmit = async () => {
    if (!conflict.trim()) {
        toast({
            title: "Error",
            description: "Por favor, describe el conflicto.",
            variant: "destructive",
        });
        return;
    }
    
    setIsLoading(true);
    setSolutions([]);
    try {
      const output = await handleResolveConflict({
        schedule: scheduleString,
        preferences: preferences || "No hay preferencias específicas indicadas.",
        notes: notesString || "No hay notas pasadas.",
        conflictDescription: conflict,
      });
      setSolutions(output.solutions || []);
    } catch (error) {
      console.error(error);
      toast({
        title: "Error de IA",
        description: "No se pudieron obtener sugerencias. Inténtalo de nuevo.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyClick = (solution: Solution) => {
    onApplySolution(solution);
    setOpen(false);
    toast({
        title: "Calendario Actualizado",
        description: "Se ha aplicado la solución al calendario de turnos.",
    });
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button>
          <Sparkles className="mr-2 h-4 w-4" />
          Resolver Conflicto
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg flex flex-col">
        <SheetHeader>
          <SheetTitle>Asistente de Resolución de Conflictos</SheetTitle>
          <SheetDescription>
            Usa la IA para encontrar soluciones. Describe el conflicto y las preferencias de cada uno para obtener las mejores sugerencias.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="flex-grow pr-6 -mr-6">
            <div className="grid gap-4 py-4">
            <div className="grid gap-2">
                <Label htmlFor="preferences">Preferencias y Disponibilidad</Label>
                <Textarea
                id="preferences"
                placeholder="Ej: Juanjo prefiere no limpiar en su semana de cumpleaños. Daniela no puede los fines de semana de junio..."
                rows={5}
                value={preferences}
                onChange={(e) => setPreferences(e.target.value)}
                disabled={isLoading}
                />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="conflict">Descripción del Conflicto</Label>
                <Textarea
                id="conflict"
                placeholder="Ej: Enrique necesita cambiar su turno de la semana 30 porque tiene un viaje de trabajo."
                rows={5}
                value={conflict}
                onChange={(e) => setConflict(e.target.value)}
                disabled={isLoading}
                />
            </div>

            {solutions.length > 0 && (
              <div className="mt-4 space-y-4">
                  <h4 className="font-semibold text-foreground flex items-center"><Sparkles className="mr-2 h-4 w-4 text-primary" />Sugerencias de la IA:</h4>
                  <Accordion type="single" collapsible className="w-full">
                      {solutions.map((solution, index) => (
                          <AccordionItem value={`item-${index}`} key={index}>
                              <AccordionTrigger>Solución {index + 1}</AccordionTrigger>
                              <AccordionContent>
                                  <div className="space-y-4">
                                      <p className="text-sm text-muted-foreground">{solution.description}</p>
                                      <Button onClick={() => handleApplyClick(solution)} size="sm" className="w-full">
                                          <Wand2 className="mr-2 h-4 w-4" />
                                          Aplicar esta solución
                                      </Button>
                                  </div>
                              </AccordionContent>
                          </AccordionItem>
                      ))}
                  </Accordion>
              </div>
            )}
            </div>
        </ScrollArea>
        <SheetFooter className="pt-4">
          <Button onClick={handleSubmit} disabled={isLoading} className="w-full">
            {isLoading ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generando...</>
            ) : (
              <><Sparkles className="mr-2 h-4 w-4" /> Obtener Sugerencias</>
            )}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
