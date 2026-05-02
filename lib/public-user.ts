import { getVerdict } from "@/lib/score";

export type PublicUserPayload = {
  id: string;
  name: string | null;
  score: number;
  verdict: { label: string; colorClass: string };
  verifiedAt: string;
};

export function toPublicPayload(
  user: {
    id: string;
    name: string | null;
    score: number | null;
    verifiedAt: Date | null;
  }
): PublicUserPayload | null {
  if (user.score == null || user.verifiedAt == null) {
    return null;
  }
  return {
    id: user.id,
    name: user.name,
    score: user.score,
    verdict: getVerdict(user.score),
    verifiedAt: user.verifiedAt.toISOString(),
  };
}
