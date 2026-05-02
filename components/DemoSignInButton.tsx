"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function DemoSignInButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    setError(null);
    setLoading(true);
    try {
      const res = await signIn("demo", {
        redirect: false,
        callbackUrl: "/verify",
      });

      if (res?.error) {
        const map: Record<string, string> = {
          Configuration:
            "Serverda sozlama kam: .env faylidagi sirli kalit (NEXTAUTH_SECRET) va DATABASE_URL tekshilsin; keyin bazani yarating — npx prisma db push.",
          CredentialsSignin:
            "Demo rejim ishlamadi. Loyihani ishga tushirgan terminallarda xatolik bormi, qarab ko‘ring.",
        };
        setError(map[res.error] ?? `Xatolik kodi: ${res.error}`);
        setLoading(false);
        return;
      }

      if (res?.ok) {
        router.push(res.url ?? "/verify");
        router.refresh();
        return;
      }

      setError("Javob kelmay qoldi. Sahifani yangilab qayta urining.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Noma’lum xatolik.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full space-y-3">
      <button
        type="button"
        disabled={loading}
        onClick={handleClick}
        className="flex w-full items-center justify-center rounded-full bg-primary px-6 py-4 text-base font-semibold text-white shadow-sm transition hover:bg-[#43389a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-70"
      >
        {loading ? "Ochilyapti…" : "Demoni boshlash"}
      </button>
      {error && (
        <p className="text-pretty text-center text-sm leading-relaxed text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
