import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { ScoreRing } from "@/components/ScoreRing";
import { ShareProofButton } from "@/components/ShareProofButton";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getVerdict } from "@/lib/score";

export default async function ResultPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user || user.score == null) {
    redirect("/verify");
  }

  const verdict = getVerdict(user.score);
  const pass = user.score >= 70;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-[480px] rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <Logo size="sm" />
          <h1 className="mt-6 text-pretty text-3xl font-bold tracking-tight text-neutral-900">
            Insonilik ko‘rsatkichi: {user.score}%
          </h1>
          <p className="mt-2 max-w-[28ch] text-sm text-neutral-500">
            Bu ball demo maqsadda; haqiqiy tekshiruv emas.
          </p>
          <div className="mt-8">
            <ScoreRing score={user.score} />
          </div>
          <div
            className={`mt-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold ${verdict.colorClass}`}
          >
            {pass && (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden className="text-success">
                <path
                  d="M20 6L9 17l-5-5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            <span>{verdict.label}</span>
          </div>
        </div>

        <div className="mt-10 space-y-3">
          <ShareProofButton userId={user.id} />
          <Link
            href="/verify"
            className="flex w-full items-center justify-center rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#43389a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Qayta tasdiqlash
          </Link>
        </div>

        <p className="mt-8 text-center">
          <Link href="/" className="text-sm font-medium text-primary hover:underline">
            Bosh sahifa
          </Link>
        </p>
      </div>
    </main>
  );
}
