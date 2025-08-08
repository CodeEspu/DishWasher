"use server";

import { resolveConflict, type ResolveConflictInput, type ResolveConflictOutput } from "@/ai/flows/resolve-conflicts";

export async function handleResolveConflict(input: ResolveConflictInput): Promise<ResolveConflictOutput> {
  // Here you could add validation, authentication, etc. before calling the AI flow.
  const result = await resolveConflict(input);
  return result;
}
