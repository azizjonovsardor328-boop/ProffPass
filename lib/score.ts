export type ScoreUserInput = {
  email: string;
  createdAt: Date;
};

/** Deterministic hash from string (stable across runs). */
export function hashEmailSeed(email: string): number {
  const normalized = email.toLowerCase().trim();
  let h = 2166136261;
  for (let i = 0; i < normalized.length; i++) {
    h ^= normalized.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

/**
 * Rule-based score 52–95. Same email (+ createdAt) → same score.
 */
export function calculateScore(user: ScoreUserInput): number {
  const email = user.email.toLowerCase().trim();
  const at = email.lastIndexOf("@");
  const local = at > 0 ? email.slice(0, at) : email;
  const domain = at > 0 ? email.slice(at + 1) : "";

  let score = 58;

  if (domain.endsWith(".gov")) {
    score += 15;
  } else if (domain.endsWith(".edu")) {
    score += 15;
  } else if (
    ["gmail.com", "yahoo.com", "yahoo.co.uk", "outlook.com", "hotmail.com", "live.com", "msn.com"].includes(
      domain
    )
  ) {
    score += 8;
  }

  if (local.includes("+")) {
    score -= 6;
  }
  if (/^\d+$/.test(local)) {
    score -= 12;
  }

  const len = local.length;
  if (len >= 6 && len <= 24) {
    score += 3;
  } else if (len < 4) {
    score -= 4;
  }

  const seed = hashEmailSeed(email);
  score += (seed % 17) - 4;

  const ageMs = Date.now() - user.createdAt.getTime();
  const ageDays = ageMs / (1000 * 60 * 60 * 24);
  if (ageDays < 1) {
    score -= 6;
  } else if (ageDays < 7) {
    score -= Math.max(0, Math.ceil(5 - ageDays * 0.7));
  } else if (ageDays > 365) {
    score += 2;
  }

  return Math.min(95, Math.max(52, Math.round(score)));
}

export type Verdict = {
  label: string;
  colorClass: string;
};

export function getVerdict(score: number): Verdict {
  if (score >= 85) {
    return { label: "Juda yuqori (inson)", colorClass: "bg-emerald-100 text-emerald-800 border-emerald-200" };
  }
  if (score >= 70) {
    return { label: "Ishonchli (inson)", colorClass: "bg-teal-100 text-teal-800 border-teal-200" };
  }
  if (score >= 60) {
    return { label: "Ehtimoli bor", colorClass: "bg-amber-100 text-amber-900 border-amber-200" };
  }
  return { label: "Aniq emas", colorClass: "bg-red-100 text-red-800 border-red-200" };
}
