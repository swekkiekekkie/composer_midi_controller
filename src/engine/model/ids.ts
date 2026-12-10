/** Short unique ids for model objects. Random, so ids from different sessions don't clash. */
export function newId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}
