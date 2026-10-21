/** Join class names, skipping empties. Server-safe. */
export const cx = (...names: (string | undefined | false)[]): string | undefined =>
  names.filter(Boolean).join(" ") || undefined;
