import { z } from "zod";

const emptyToUndefined = (value: unknown): unknown =>
  value === "" || value === null ? undefined : value;

/**
 * Zod schema for standard pagination, search, and sort query parameters.
 */
export const paginationSchema = z.object({
  page: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(1).default(1)
  ),
  pageSize: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(1).max(100).default(10)
  ),
  search: z.preprocess(emptyToUndefined, z.string().trim().optional()),
  sortOrder: z.preprocess(emptyToUndefined, z.enum(["asc", "desc"]).optional()),
});

export type PaginationParams = z.infer<typeof paginationSchema>;
