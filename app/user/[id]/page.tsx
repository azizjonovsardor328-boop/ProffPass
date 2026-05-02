import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/components/Logo";
import { ScoreRing } from "@/components/ScoreRing";
import { prisma } from "@/lib/prisma";
import { toPublicPayload } from "@/lib/public-user";

type Props = { params: { id: string } };

export default async function PublicUserPage({ params }: Props) {
  const user = await prisma.user.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      name: true,
      score: true,
      verifiedAt: true,
    },
  });

  const payload = user ? toPublicPayload(user) : null;
  if (!payload) {
    notFound();
  }

  const date = new Intl.DateTimeFormat("uz-UZ", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(payload.verifiedAt));

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-[480px] rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <Logo size="sm" />
          <h1 className="mt-5 text-pretty text-xl font-semibold text-neutral-900">
            {payload.name ?? "Foydalanuvchi"}
          </h1>
          <p className="mt-1 text-sm text-neutral-500">Ochiq tasdiqnoma</p>
          <div className="mt-6">
            <ScoreRing score={payload.score} />
          </div>
          <p className="mt-4 text-2xl font-bold text-neutral-900">Insonilik: {payload.score}%</p>
          <div
            className={`mt-4 inline-flex rounded-full border px-4 py-1.5 text-sm font-semibold ${payload.verdict.colorClass}`}
          >
            {payload.verdict.label}
          </div>
          <p className="mt-4 text-sm leading-relaxed text-neutral-600">Tasdiqlangan sana: {date}</p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-success/30 bg-success/10 px-4 py-2 text-sm font-semibold text-success">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M20 6L9 17l-5-5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            ProofPass orqali tekshirilgan
          </div>
        </div>
        <p className="mt-10 text-center">
          <Link href="/" className="text-sm font-medium text-primary hover:underline">
            O‘zim uchun ham tasdiqlash
          </Link>
        </p>
      </div>
    </main>
  );
}
