import "server-only";
import { isAppError } from "@groundops/shared";
import { z } from "zod";

export type ActionState =
  { error?: string; fieldErrors?: Record<string, string[]>; success?: string } | undefined;

/** Converts expected failures into form state; unexpected errors are rethrown. */
export function toActionState(error: unknown): ActionState {
  if (error instanceof z.ZodError) {
    return { error: "Please fix the highlighted fields.", fieldErrors: z.flattenError(error).fieldErrors };
  }
  if (isAppError(error)) return { error: error.message };
  throw error;
}
