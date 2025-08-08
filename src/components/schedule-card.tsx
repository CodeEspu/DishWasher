"use client";

import type { ScheduleEntry } from '@/lib/schedule';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Calendar, User, Circle, CheckCircle2, Pencil, StickyNote } from 'lucide-react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface ScheduleCardProps {
  entry: ScheduleEntry;
  onUpdate: (entry: ScheduleEntry) => void;
  isCurrentWeek: boolean;
}

export default function ScheduleCard({ entry, onUpdate, isCurrentWeek }: ScheduleCardProps) {
  const [noteContent, setNoteContent] = useState(entry.notes);
  const [isNoteDialogOpen, setNoteDialogOpen] = useState(false);

  const handleStatusChange = (newStatus: 'pending' | 'completed') => {
    onUpdate({ ...entry, status: newStatus });
  };

  const handleSaveNote = () => {
    onUpdate({ ...entry, notes: noteContent });
    setNoteDialogOpen(false);
  };
  
  const formatDateRange = (start: Date, end: Date) => {
    return `${format(new Date(start), 'dd MMM', { locale: es })} - ${format(new Date(end), 'dd MMM', { locale: es })}`;
  }

  return (
    <Card className={cn("flex flex-col transition-all duration-300", isCurrentWeek ? "border-accent ring-2 ring-accent shadow-lg" : "shadow-sm")}>
      <CardHeader>
        <div className="flex items-center justify-between">
            <CardTitle className="text-xl">Semana {entry.weekNumber}</CardTitle>
            <Badge variant={entry.status === 'completed' ? 'default' : 'secondary'} className={cn(entry.status === 'completed' ? 'bg-primary/80' : 'bg-amber-200 text-amber-900', 'capitalize')}>
                {entry.status === 'pending' ? 'Pendiente' : 'Completado'}
            </Badge>
        </div>
        <div className="flex items-center text-sm text-muted-foreground pt-1">
          <Calendar className="mr-2 h-4 w-4" />
          <span>{formatDateRange(entry.startDate, entry.endDate)}</span>
        </div>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div className="flex items-center space-x-4">
            <div className="flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 text-primary">
                <User className="h-6 w-6" />
            </div>
            <p className="text-2xl font-bold text-foreground">{entry.person}</p>
        </div>
        {entry.notes && (
          <div className="flex items-start space-x-3 text-sm text-muted-foreground bg-muted p-3 rounded-lg">
            <StickyNote className="h-4 w-4 mt-0.5 flex-shrink-0 text-foreground/70"/>
            <p className="italic whitespace-pre-wrap break-words">{entry.notes}</p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between bg-muted/50 p-3 rounded-b-lg">
        <Select value={entry.status} onValueChange={handleStatusChange}>
          <SelectTrigger className="w-[160px] bg-card">
            <SelectValue placeholder="Cambiar estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">
                <div className="flex items-center"><Circle className="mr-2 h-4 w-4 text-amber-500" /> Pendiente</div>
            </SelectItem>
            <SelectItem value="completed">
                <div className="flex items-center"><CheckCircle2 className="mr-2 h-4 w-4 text-green-500" /> Completado</div>
            </SelectItem>
          </SelectContent>
        </Select>

        <Dialog open={isNoteDialogOpen} onOpenChange={setNoteDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:bg-card">
              <Pencil className="h-5 w-5" />
              <span className="sr-only">Añadir nota</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Añadir/Editar Nota</DialogTitle>
              <DialogDescription>
                Semana {entry.weekNumber} ({entry.person})
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
                <Label htmlFor="note" className="sr-only">Nota:</Label>
                <Textarea id="note" value={noteContent} onChange={(e) => setNoteContent(e.target.value)} placeholder="Añade observaciones o recordatorios aquí..." rows={5}/>
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button variant="outline">Cancelar</Button>
                </DialogClose>
                <Button onClick={handleSaveNote}>Guardar Nota</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardFooter>
    </Card>
  );
}
