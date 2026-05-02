"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import { Logo } from "@/components/Logo";

const LOADING_HINT_MS = 8000;

export default function VerifyPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [phase, setPhase] = useState<"idle" | "analyzing" | "error">("idle");
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loadingTooLong, setLoadingTooLong] = useState(false);

  useEffect(() => {
    if (status !== "loading") return;
    const t = window.setTimeout(() => setLoadingTooLong(true), LOADING_HINT_MS);
    return () => window.clearTimeout(t);
  }, [status]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/");
    }
  }, [status, router]);

  const runVerify = useCallback(async () => {
    setPhase("analyzing");
    setProgress(0);
    setErrorMessage(null);

    const duration = 3000;
    const started = Date.now();
    const tick = () => {
      const elapsed = Date.now() - started;
      const p = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(p);
      if (elapsed < duration) {
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);

    await new Promise((r) => setTimeout(r, duration));

    try {
      const res = await fetch("/api/verify", { method: "POST" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(
          typeof body.error === "string"
            ? body.error
            : "Tasdiqlash yakunlanmadi. Internet yoki serverni tekshiring."
        );
      }
      setProgress(100);
      router.push("/result");
      router.refresh();
    } catch (e) {
      setPhase("error");
      setErrorMessage(e instanceof Error ? e.message : "Noma’lum xatolik.");
    }
  }, [router]);

  if (status === "loading") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 py-12">
        <p className="text-neutral-500">Yuklanmoqda…</p>
        {loadingTooLong && (
          <div className="max-w-[min(440px,100%)] rounded-2xl border border-neutral-200 bg-white p-6 text-center shadow-sm">
            <p className="text-pretty text-sm leading-relaxed text-neutral-700">
              Juda uzoqqa cho‘zildi. Odatda 1–2 soniya ichida ochilishi kerak. Sahifani yangilang yoki bosh
              sahifadan qayta &quot;Demoni boshlash&quot; tugmasini bosing.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#43389a]"
              >
                Yangilash
              </button>
              <Link
                href="/"
                className="rounded-full border border-neutral-200 px-5 py-2.5 text-sm font-semibold text-neutral-800 hover:bg-neutral-50"
              >
                Bosh sahifa
              </Link>
            </div>
          </div>
        )}
      </main>
    );
  }

  if (status === "unauthenticated") {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4">
        <p className="text-sm text-neutral-500">Bosh sahifaga yo‘naltirilmoqda…</p>
        <Link href="/" className="text-sm font-medium text-primary underline">
          O‘tish bo‘lmasa, bosing
        </Link>
      </main>
    );
  }

  const name = session?.user?.name ?? "Mehmon";
  const email = session?.user?.email ?? "";

  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-[480px] rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <Logo size="sm" />
          <h1 className="mt-5 text-xl font-semibold text-neutral-900">Tasdiqlash</h1>
          <p className="mt-2 text-sm text-neutral-600">
            Kirgan profilingiz: <span className="font-medium text-neutral-800">{name}</span>
          </p>
          <p className="mt-0.5 max-w-full break-all text-xs text-neutral-500">{email}</p>
        </div>

        {phase === "analyzing" ? (
          <div className="mt-10">
            <p className="text-center text-sm font-medium text-neutral-700">Baholanmoqda…</p>
            <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-neutral-100">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-150 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 text-center text-xs text-neutral-500">{progress}%</p>
          </div>
        ) : (
          <div className="mt-10 space-y-4">
            <button
              type="button"
              onClick={runVerify}
              className="w-full rounded-full bg-primary px-6 py-4 text-base font-semibold text-white shadow-sm transition hover:bg-[#43389a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Meni tasdiqla
            </button>
            {phase === "error" && errorMessage && (
              <p className="text-pretty text-center text-sm leading-relaxed text-red-600" role="alert">
                {errorMessage}
              </p>
            )}
          </div>
        )}

        <p className="mt-8 text-center">
          <Link href="/" className="text-sm font-medium text-primary hover:underline">
            Bosh sahifaga
          </Link>
        </p>
      </div>
    </main>
  );
}
