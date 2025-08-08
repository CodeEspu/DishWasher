'use server';

/**
 * @fileOverview An AI agent to suggest solutions for dishwashing schedule conflicts.
 *
 * - resolveConflict - A function that suggests ways to resolve scheduling conflicts.
 * - ResolveConflictInput - The input type for the resolveConflict function.
 * - ResolveConflictOutput - The return type for the resolveConflict function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ResolveConflictInputSchema = z.object({
  schedule: z
    .string()
    .describe(
      'The current dishwashing schedule, listing who is assigned to which week.'
    ),
  preferences: z
    .string()
    .describe(
      'A description of each person\'s preferences regarding dishwashing duties, including any days they are unavailable or prefer to avoid.'
    ),
  notes: z
    .string()
    .describe(
      'Any past notes or observations about previous dishwashing assignments, including complaints, issues, or special circumstances.'
    ),
  conflictDescription: z
    .string()
    .describe(
      'A description of the conflict that needs to be resolved, including who is involved and what the specific issue is.'
    ),
});
export type ResolveConflictInput = z.infer<typeof ResolveConflictInputSchema>;

const SolutionSchema = z.object({
  description: z.string().describe('A human-readable description of the suggested solution.'),
  scheduleUpdates: z.array(z.object({
    weekNumber: z.number().describe('The week number to update.'),
    person: z.string().describe('The new person assigned to this week.')
  })).describe('A list of changes to apply to the schedule if this solution is chosen.')
});

const ResolveConflictOutputSchema = z.object({
  solutions: z
    .array(SolutionSchema)
    .describe(
      'A list of suggested solutions to resolve the dishwashing conflict, taking into account the provided schedule, preferences, notes, and conflict description. Each solution must include a description and a list of specific updates for the schedule.'
    ),
});
export type ResolveConflictOutput = z.infer<typeof ResolveConflictOutputSchema>;
export type Solution = z.infer<typeof SolutionSchema>;

export async function resolveConflict(input: ResolveConflictInput): Promise<ResolveConflictOutput> {
  return resolveConflictFlow(input);
}

const prompt = ai.definePrompt({
  name: 'resolveConflictPrompt',
  input: {schema: ResolveConflictInputSchema},
  output: {schema: ResolveConflictOutputSchema},
  prompt: `Eres un experto en resolución de conflictos, especializado en disputas de programación familiar. Analizarás el calendario de lavado de platos actual, las preferencias individuales, las notas pasadas y una descripción del conflicto actual para sugerir posibles soluciones.

Considera toda la información disponible para proponer resoluciones creativas y justas.

Calendario Actual de Lavado de Platos:
{{schedule}}

Preferencias Individuales:
{{preferences}}

Notas y Observaciones Pasadas:
{{notes}}

Descripción del Conflicto:
{{conflictDescription}}

Basado en la información anterior, sugiere múltiples soluciones para resolver el conflicto. Cada solución debe ser clara, accionable y considerar la equidad y las preferencias de todas las partes involucradas.
Para cada solución, proporciona una 'description' legible por humanos y un array 'scheduleUpdates' que contenga los cambios específicos a aplicar.
Cada objeto en 'scheduleUpdates' debe tener 'weekNumber' y el nuevo 'person' asignado. Solo incluye las semanas que cambian.
`,
});

const resolveConflictFlow = ai.defineFlow(
  {
    name: 'resolveConflictFlow',
    inputSchema: ResolveConflictInputSchema,
    outputSchema: ResolveConflictOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
