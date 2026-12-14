const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Temporary, client-generated application reference, e.g. "PS-2612-7K4QX9". */
export function generateReferenceId(date = new Date()): string {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
  return `PS-${yy}${mm}-${suffix}`;
}
