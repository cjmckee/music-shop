// The recovery code: twelve letters and digits that find a shop's backup. The server uses this file too.

/** Without I, L, O and U, which are read as something else. 32 of them, so a random byte picks one evenly. */
const LETTERS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', LENGTH = 12;

export const newCode = () => [...crypto.getRandomValues(new Uint8Array(LENGTH))].map(n => LETTERS[n % 32]).join('');
/** However somebody typed it, or null if it cannot be one. */
export function readCode(text: string): string | null {
  const code = text.toUpperCase().replace(/[\s-]+/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  return code.length == LENGTH && [...code].every(c => LETTERS.includes(c)) ? code : null;
}
/** As it is shown: K7QM-3XPA-9TWD. */
export const showCode = (code: string) => code.replace(/(.{4})(?=.)/g, '$1-');
