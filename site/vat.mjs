// Partita IVA check, shared by astro.config.mjs (fails before Astro creates dist/)
// and src/content/site.ts (footer). The value itself is never stored in the repository.
// Returns the 11-digit string, or undefined when the variable is unset or empty.
// Any other value throws, so a typo can never be published.

/** @param {unknown} raw */
export function parseVat(raw) {
  const value = String(raw ?? '').trim();
  if (value === '') return undefined;
  if (!/^[0-9]{11}$/.test(value)) {
    throw new Error('PUBLIC_VAT_NUMBER is set but is not exactly 11 digits: fix or unset it.');
  }
  return value;
}
