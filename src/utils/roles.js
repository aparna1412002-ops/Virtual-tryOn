// Centralized role utilities
// Add superuser emails here to grant admin access
export const SUPERUSER_EMAILS = [
  'admin@gmail.com',
  'aparna.das@g10x.com',
  'dasaparna1014@gmail.com',
  // 'you@example.com', // add your email here
];

export function isSuperuserEmail(email) {
  if (!email) return false;
  try {
    const normalized = String(email).trim().toLowerCase();
    return SUPERUSER_EMAILS.map((e) => String(e).trim().toLowerCase()).includes(normalized);
  } catch {
    return false;
  }
}






