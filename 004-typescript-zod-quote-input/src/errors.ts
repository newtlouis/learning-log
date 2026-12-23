import type { ZodError } from "zod";

export type FieldError = { field: string; message: string };

// "lines.0.widthCm" is easier for an API client than a Zod issue object.
export function toFieldErrors(error: ZodError): FieldError[] {
  return error.issues.map((issue) => ({
    field: issue.path.join(".") || "(root)",
    message: issue.message,
  }));
}
