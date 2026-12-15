export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const isValidEmail = (email: string) => EMAIL_RE.test(email.trim());

export function passwordRules(pw: string) {
  return [
    { ok: pw.length >= 8, label: "At least 8 characters" },
    { ok: /\d/.test(pw), label: "Include a number" },
    { ok: /[A-Za-z]/.test(pw), label: "Include a letter" },
  ];
}

export const isStrongPassword = (pw: string) => passwordRules(pw).every((r) => r.ok);

export const completionPercent = (done: number, total: number) =>
  total > 0 ? Math.round((done / total) * 100) : 0;

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
