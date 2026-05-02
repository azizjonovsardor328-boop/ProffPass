"use client";

import { useState } from "react";

type Props = { userId: string };

export function ShareProofButton({ userId }: Props) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    const base =
      typeof window !== "undefined" ? window.location.origin : process.env.NEXTAUTH_URL ?? "";
    const url = `${base}/user/${userId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copyLink}
      className="w-full rounded-full border border-neutral-200 bg-white px-6 py-3.5 text-sm font-semibold text-neutral-800 shadow-sm transition hover:bg-neutral-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {copied ? "Havola nusxa olindi!" : "Natijani ulashish (havola)"}
    </button>
  );
}
