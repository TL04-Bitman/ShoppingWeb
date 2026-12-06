import type { ZodTypeAny } from 'zod';
import { z } from 'zod';
import { errors } from './errors';

export function parse<S extends ZodTypeAny>(schema: S, value: unknown): z.output<S> {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw errors.validation(
      result.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      })),
    );
  }
  return result.data as z.output<S>;
}
