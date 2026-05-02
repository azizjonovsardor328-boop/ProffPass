import Link from "next/link";
import { Logo } from "@/components/Logo";

const MESSAGES: Record<string, { title: string; body: string }> = {
  Configuration: {
    title: "Server sozlama xatosi",
    body:
      ".env ichida NEXTAUTH_SECRET, NEXTAUTH_URL va DATABASE_URL to‘ldirilgan bo‘lishi kerak. Secret kamida 32 belgidan iborat bo‘lsin.",
  },
  AccessDenied: {
    title: "Ruxsat berilmadi",
    body:
      "Sessiya tugagan yoki tizimdan chiqgansiz. Bosh sahifadan demonni qayta ishga tushiring.",
  },
  Verification: {
    title: "Havola eskirgan",
    body: "Tasdiqlash havolasi eskirgan boʻlishi mumkin. Yana bir bor kirishni sinab ko‘ring.",
  },
  Default: {
    title: "Kirish jarayoni to‘xtadi",
    body:
      "Server bilan aloqa uzildi yoki ichki xato boʻldi. Loyihani to‘xtatib qayta ishga tushiring (npm run dev) yoki npm run clean , keyin dev.",
  },
};

export default function AuthErrorPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const code = searchParams.error ?? "Default";
  const msg = MESSAGES[code] ?? MESSAGES.Default;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-[480px] rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
        <Logo size="sm" />
        <h1 className="mt-6 text-xl font-semibold text-neutral-900">{msg.title}</h1>
        <p className="mt-2 text-pretty text-sm leading-relaxed text-neutral-600">{msg.body}</p>
        {code !== "Default" && <p className="mt-3 font-mono text-xs text-neutral-500">Kod: {code}</p>}
        <Link
          href="/"
          className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#43389a]"
        >
          Bosh sahifaga
        </Link>
      </div>
    </main>
  );
}
