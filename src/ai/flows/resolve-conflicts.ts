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

const ResolveConflictOutputSchema = z.object({
  suggestedSolutions: z
    .string()
    .describe(
      'A list of suggested solutions to resolve the dishwashing conflict, taking into account the provided schedule, preferences, notes, and conflict description.'
    ),
});
export type ResolveConflictOutput = z.infer<typeof ResolveConflictOutputSchema>;

export async function resolveConflict(input: ResolveConflictInput): Promise<ResolveConflictOutput> {
  return resolveConflictFlow(input);
}

const prompt = ai.definePrompt({
  name: 'resolveConflictPrompt',
  input: {schema: ResolveConflictInputSchema},
  output: {schema: ResolveConflictOutputSchema},
  prompt: `You are an expert in conflict resolution, specializing in family scheduling disputes. You will analyze the current dishwashing schedule, individual preferences, past notes, and a description of the current conflict to suggest possible solutions.

Consider all available information to come up with creative and fair resolutions.

Current Dishwashing Schedule:
{{schedule}}

Individual Preferences:
{{preferences}}

Past Notes and Observations:
{{notes}}

Conflict Description:
{{conflictDescription}}

Based on the above information, suggest multiple solutions to resolve the conflict. Solutions should be clear, actionable, and consider the fairness and preferences of all parties involved. Return a numbered list of solutions.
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
