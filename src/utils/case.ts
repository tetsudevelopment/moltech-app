/**
 * Recursive snake_case → camelCase converter for API responses.
 *
 * The backend uses snake_case JSON keys (e.g. `access_token`, `first_name`)
 * but the mobile schemas + types are camelCase per the API contract. Rather
 * than rewriting every Zod schema, we transform the entire response payload
 * once in the response interceptor before handing it to `Schema.parse()`.
 *
 * Notes:
 * - Arrays are walked element-by-element.
 * - Date strings, primitives, and null pass through untouched.
 * - Keys with leading underscores are preserved (e.g. `_count`) — they're
 *   not snake_case, just internals.
 */
export function toCamelCase<T = unknown>(value: unknown): T {
  if (value === null || value === undefined) return value as T;
  if (Array.isArray(value)) return value.map((v) => toCamelCase(v)) as T;
  if (typeof value !== 'object') return value as T;

  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    out[snakeToCamel(key)] = toCamelCase(val);
  }
  return out as T;
}

function snakeToCamel(key: string): string {
  // Preserve keys that start with underscore (Prisma internals like `_count`).
  if (key.startsWith('_')) return key;
  return key.replace(/_([a-z0-9])/g, (_, ch: string) => ch.toUpperCase());
}

/**
 * Inverse of `toCamelCase`. Used by the request interceptor to convert
 * outgoing camelCase request bodies to the snake_case keys the backend
 * expects.
 *
 * Notes:
 * - Arrays and primitives pass through.
 * - Keys already containing underscores are left alone — assumes input is
 *   camelCase, not a mix. Inserts an underscore before every uppercase
 *   letter and lowercases it.
 */
export function toSnakeCase<T = unknown>(value: unknown): T {
  if (value === null || value === undefined) return value as T;
  if (Array.isArray(value)) return value.map((v) => toSnakeCase(v)) as T;
  if (typeof value !== 'object') return value as T;

  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    out[camelToSnake(key)] = toSnakeCase(val);
  }
  return out as T;
}

function camelToSnake(key: string): string {
  if (key.startsWith('_')) return key;
  return key.replace(/([A-Z])/g, (_, ch: string) => `_${ch.toLowerCase()}`);
}
