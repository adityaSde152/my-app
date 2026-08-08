export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Password policy mirrors what the backend enforces (see
 * server/controllers/authController.js) — keep these in sync so users get
 * instant feedback instead of a round trip to find out it's too weak.
 */
export function getPasswordIssues(password) {
  const issues = [];
  if (password.length < 10) issues.push('At least 10 characters');
  if (!/[A-Z]/.test(password)) issues.push('One uppercase letter');
  if (!/[a-z]/.test(password)) issues.push('One lowercase letter');
  if (!/[0-9]/.test(password)) issues.push('One number');
  if (!/[^A-Za-z0-9]/.test(password)) issues.push('One symbol');
  return issues;
}

export function isValidDisplayName(name) {
  return name.trim().length >= 2 && name.trim().length <= 40;
}
