import bcrypt from "bcryptjs";

// Password hashing. We hash with bcrypt (cost 12). We never store plaintext
// passwords and never collect passwords for any third-party service.
const COST = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, COST);
}

export async function verifyPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

/** Minimal strength policy; real validation also runs in zod schemas. */
export function passwordMeetsPolicy(pw: string): boolean {
  return pw.length >= 10 && /[a-z]/.test(pw) && /[A-Z]/.test(pw) && /\d/.test(pw);
}
