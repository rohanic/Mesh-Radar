// Strings that a person in danger reads (section 11: SOS, quick replies, alerts). They need a
// professional translation and a native-speaker test; `npm run check:release` asks for
// `safetyVerified` in status.json, or a named person's acceptance of the risk (DEC-053).

export const SAFETY_PREFIXES = [
  'sos.',
  'quick.',
  'crumb.',
  'alerts.',
  'lostChild.',
  'separation.',
  'battery.',
  'find.',
  'numbers.',
  'card.',
  'elder.',
  'checkin.missed',
  'events.crowd',
  'native.',
  'engineMissing.',
] as const;

export function isSafetyKey(key: string): boolean {
  return SAFETY_PREFIXES.some((p) => key.startsWith(p));
}
