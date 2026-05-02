import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function UserNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-[480px] rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
        <Logo size="sm" />
        <h1 className="mt-6 text-xl font-semibold text-neutral-900">Bu sahifa yo‘q</h1>
        <p className="mt-2 text-pretty text-sm leading-relaxed text-neutral-600">
          Havola noto‘g‘ri yoki foydalanuvchi hali tasdiqlanmagan. Linkni yana bir bor tekshirib ko‘ring.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#43389a]"
        >
          ProofPass bosh sahifasi
        </Link>
      </div>
    </main>
  );
}
