"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, Check, Copy, Fingerprint, Loader2, Lock, Shield } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

type Phase = "dashboard" | "scanning" | "passport";

type ProviderId = "google" | "linkedin" | "github";

type ConnState = "idle" | "loading" | "done";

const PHRASES = [
  "Initializing secure ZKP environment...",
  "Hashing account identifiers...",
  "Analyzing Google metadata & account age...",
  "Verifying GitHub commit history patterns...",
  "Calculating network activity footprint...",
  "Generating dynamic Humanity Score...",
] as const;

function GoogleIcon(props: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={props.className}>
      <path
        fill="currentColor"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path fill="currentColor" fillOpacity="0.9" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="currentColor" fillOpacity="0.85" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="currentColor" fillOpacity="0.75" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function GitHubIcon(props: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.45.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function LinkedInIcon(props: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={props.className} fill="currentColor">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

const PROVIDERS: { id: ProviderId; label: string; icon: ReactNode }[] = [
  { id: "google", label: "Google", icon: <GoogleIcon className="h-5 w-5" /> },
  { id: "linkedin", label: "LinkedIn", icon: <LinkedInIcon className="h-5 w-5" /> },
  { id: "github", label: "GitHub", icon: <GitHubIcon className="h-5 w-5" /> },
];

/** Deterministic-ish fake hashes for demo stability */
function shortHash(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(31, h) + seed.charCodeAt(i);
  }
  const hex = Math.abs(h >>> 0).toString(16).padStart(8, "0").slice(0, 12);
  return `0x${hex.slice(0, 3)}…${hex.slice(-3)}`;
}

function glowButtonClass(disabled?: boolean) {
  return `
    relative overflow-hidden rounded-xl px-8 py-4 font-semibold tracking-tight
    bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25
    transition-all duration-300 hover:shadow-cyan-400/40 hover:scale-[1.02] active:scale-[0.98]
    disabled:opacity-40 disabled:pointer-events-none disabled:hover:scale-100 disabled:shadow-none
  `;
}

export function ProofPassInvestorDemo() {
  const [phase, setPhase] = useState<Phase>("dashboard");
  const [modalOpen, setModalOpen] = useState(false);
  const [conn, setConn] = useState<Record<ProviderId, ConnState>>({
    google: "idle",
    linkedin: "idle",
    github: "idle",
  });

  const [phraseIdx, setPhraseIdx] = useState(0);
  const scanRef = useRef(0);

  const connectedCount = useMemo(
    () => (Object.keys(conn) as ProviderId[]).filter((p) => conn[p] === "done").length,
    [conn]
  );

  const [humScore, setHumScore] = useState(96);
  const [apiTokenCopied, setApiTokenCopied] = useState(false);

  const apiTokenDemo = useMemo(
    () => `pp_live_${cryptoRandomToken()}`,
    []
  );

  const handleConnect = useCallback((id: ProviderId) => {
    setConn((c) => {
      if (c[id] !== "idle") return c;
      return { ...c, [id]: "loading" };
    });
    window.setTimeout(() => {
      setConn((c) => ({ ...c, [id]: "done" }));
    }, 900 + Math.random() * 500);
  }, []);

  useEffect(() => {
    if (phase !== "scanning") return;
    scanRef.current = 0;
    const ticks = PHRASES.length * 3;
    const id = window.setInterval(() => {
      scanRef.current += 1;
      setPhraseIdx((i) => (i + 1) % PHRASES.length);
      if (scanRef.current >= ticks) {
        window.clearInterval(id);
        const bonus = connectedCount >= 3 ? 4 : connectedCount >= 2 ? 2 : 0;
        setHumScore(92 + bonus + Math.floor(Math.random() * 4));
        setPhase("passport");
      }
    }, 520);
    return () => window.clearInterval(id);
  }, [phase, connectedCount]);

  const startVerification = () => {
    setModalOpen(false);
    setPhase("scanning");
  };

  const copyToken = async () => {
    try {
      await navigator.clipboard.writeText(apiTokenDemo);
      setApiTokenCopied(true);
      window.setTimeout(() => setApiTokenCopied(false), 2200);
    } catch {
      /* ignore */
    }
  };

  const hashes = useMemo(() => {
    const done = (Object.keys(conn) as ProviderId[]).filter((p) => conn[p] === "done");
    return done.map((p) => ({
      label: p.charAt(0).toUpperCase() + p.slice(1),
      hash: shortHash(`proofpass-${p}-zkp`),
    }));
  }, [conn]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* Ambient grid + glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(16, 185, 129, 0.07) 1px, transparent 1px),
            linear-gradient(90deg, rgba(16, 185, 129, 0.07) 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
        }}
      />
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-emerald-500/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-blue-600/20 blur-[100px]" />

      <header className="relative z-10 flex items-center justify-between border-b border-white/5 px-6 py-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-600 shadow-lg shadow-emerald-500/30">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-wide text-white">ProofPass</p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-emerald-400/90">Proof of Personhood</p>
          </div>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-400">
            ZKP · No biometrics
          </span>
          <Link
            href="/verify"
            className="text-xs font-medium text-slate-500 underline-offset-4 hover:text-emerald-400 hover:underline"
          >
            Classic flow
          </Link>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-73px)] max-w-5xl flex-col items-center justify-center px-4 py-12">
        <AnimatePresence mode="wait">
          {phase === "dashboard" && (
            <motion.div
              key="dash"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="flex w-full max-w-lg flex-col items-center text-center"
            >
              <motion.div
                layout
                className="mb-8 flex h-28 w-28 items-center justify-center rounded-full border-2 border-dashed border-white/15 bg-slate-900/80 ring-4 ring-emerald-500/10"
              >
                <Fingerprint className="h-12 w-12 text-slate-600" />
              </motion.div>

              <h1 className="text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Verify your humanity
                <span className="block bg-gradient-to-r from-emerald-300 to-cyan-400 bg-clip-text text-transparent">
                  without biometrics
                </span>
              </h1>
              <p className="mt-3 max-w-md text-pretty text-sm leading-relaxed text-slate-400">
                Metadata + zero-knowledge proofs. FaceID is not required — only cryptographic proof you are a
                real person.
              </p>

              <motion.div
                initial={{ scale: 0.95 }}
                animate={{ scale: 1 }}
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-medium text-amber-200"
              >
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-400" />
                Status: Unverified (Bot Risk)
              </motion.div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => setModalOpen(true)}
                className={`${glowButtonClass()} mt-10 w-full max-w-sm`}
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  <Lock className="h-5 w-5" />
                  Verify Humanity with ProofPass
                </span>
                <motion.span
                  className="absolute inset-0 bg-white/10"
                  initial={{ x: "-100%" }}
                  animate={{ x: "100%" }}
                  transition={{ repeat: Infinity, duration: 2.8, ease: "linear" }}
                />
              </motion.button>
            </motion.div>
          )}

          {phase === "scanning" && <ScanningPanel key="scan" phraseIdx={phraseIdx} />}

          {phase === "passport" && (
            <motion.div
              key="passport"
              initial={{ opacity: 0, scale: 0.94, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
              className="w-full max-w-md"
            >
              <PassportPanel
                score={humScore}
                hashes={hashes}
                onCopy={copyToken}
                copied={apiTokenCopied}
                token={apiTokenDemo}
              />
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setPhase("dashboard");
                  setConn({ google: "idle", linkedin: "idle", github: "idle" });
                  setPhraseIdx(0);
                }}
                className="mx-auto mt-8 block text-sm font-medium text-slate-500 underline-offset-4 hover:text-emerald-400 hover:underline"
              >
                Run demo again
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Connection modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.button
              type="button"
              aria-label="Close"
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-slate-900/95 p-8 shadow-2xl shadow-emerald-500/10 ring-1 ring-white/10"
            >
              <div className="absolute -top-24 right-0 h-48 w-48 rounded-full bg-emerald-500/20 blur-3xl" />
              <h2 className="relative text-xl font-bold text-white">Connect Your Digital Footprint</h2>
              <p className="relative mt-2 text-sm leading-relaxed text-slate-400">
                We only analyze metadata. We do not store your passwords, emails, or personal messages.
              </p>

              <div className="relative mt-8 flex flex-col gap-3">
                {PROVIDERS.map((p, i) => (
                  <motion.button
                    key={p.id}
                    type="button"
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    onClick={() => conn[p.id] === "idle" && handleConnect(p.id)}
                    disabled={conn[p.id] === "done" || conn[p.id] === "loading"}
                    className={`
                      flex items-center justify-between rounded-xl border px-4 py-3.5 text-left transition
                      ${
                        conn[p.id] === "done"
                          ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-100"
                          : "border-white/10 bg-slate-800/50 text-slate-200 hover:border-emerald-500/30 hover:bg-slate-800"
                      }
                    `}
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/5">
                        {p.icon}
                      </span>
                      <span className="font-medium">{p.label}</span>
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center">
                      {conn[p.id] === "loading" && (
                        <Loader2 className="h-5 w-5 animate-spin text-cyan-400" />
                      )}
                      {conn[p.id] === "done" && <Check className="h-5 w-5 text-emerald-400" strokeWidth={2.5} />}
                      {conn[p.id] === "idle" && (
                        <span className="text-xs text-slate-500">Connect</span>
                      )}
                    </span>
                  </motion.button>
                ))}
              </div>

              <p className="relative mt-4 text-center text-xs text-slate-500">
                Connect at least <span className="text-emerald-400">2</span> sources to continue ({connectedCount}
                /3)
              </p>

              <motion.button
                type="button"
                disabled={connectedCount < 2}
                whileTap={{ scale: connectedCount >= 2 ? 0.98 : 1 }}
                onClick={startVerification}
                className={`${glowButtonClass(connectedCount < 2)} relative mt-6 w-full py-3.5 text-sm`}
              >
                Start Verification
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ScanningPanel({ phraseIdx }: { phraseIdx: number }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-full max-w-2xl"
    >
      <div className="mb-6 flex items-center justify-center gap-2 text-emerald-400">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span className="text-sm font-semibold uppercase tracking-widest">Secure scan in progress</span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-emerald-500/20 bg-slate-900/90 shadow-2xl shadow-emerald-500/5 ring-1 ring-emerald-500/10">
        <div className="flex items-center gap-2 border-b border-white/5 bg-slate-950/80 px-4 py-2">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <span className="ml-2 font-mono text-[10px] text-slate-500">proofpass-zkp-engine — v0.9.4</span>
        </div>

        <div className="min-h-[220px] p-6 font-mono text-sm">
          <div className="space-y-2 text-slate-500">
            {PHRASES.map((line, i) => {
              const active = i === phraseIdx;
              return (
                <motion.p
                  key={line}
                  animate={{
                    color: active ? "rgb(52 211 153)" : "rgb(71 85 105)",
                    x: active ? 4 : 0,
                  }}
                  transition={{ duration: 0.25 }}
                  className="flex items-start gap-2"
                >
                  <span className="shrink-0 text-slate-600">{active ? "▸" : "·"}</span>
                  <span>{line}</span>
                </motion.p>
              );
            })}
          </div>

          <motion.div
            className="mt-6 h-1.5 overflow-hidden rounded-full bg-slate-800"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              className="h-full bg-gradient-to-r from-emerald-500 via-cyan-400 to-blue-500"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: PHRASES.length * 3 * 0.52, ease: "linear" }}
            />
          </motion.div>
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-slate-500">Zero-knowledge · Metadata only · Enterprise-grade</p>
    </motion.div>
  );
}

function PassportPanel({
  score,
  hashes,
  onCopy,
  copied,
  token,
}: {
  score: number;
  hashes: { label: string; hash: string }[];
  onCopy: () => void;
  copied: boolean;
  token: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-1 shadow-2xl shadow-cyan-500/10 ring-1 ring-white/10">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iLjAyIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00IDQtNCAxLjc5LTQgNC0xLjc5IDQtNCA0LTQtMS43OS00LTR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
      <div className="relative rounded-xl bg-slate-900/60 p-8 backdrop-blur-sm">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-emerald-400/90">ProofPass</p>
            <p className="mt-1 text-lg font-bold text-white">Digital Passport</p>
          </div>
          <BadgeCheck className="h-10 w-10 text-emerald-400" strokeWidth={1.25} />
        </div>

        <div className="mt-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">Humanity Score</p>
            <motion.p
              className="mt-1 bg-gradient-to-r from-white to-slate-300 bg-clip-text text-5xl font-black tabular-nums text-transparent"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
            >
              {score}
              <span className="text-2xl font-semibold text-slate-500">/100</span>
            </motion.p>
          </div>
          <div className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200">
            Human Verified ✓
          </div>
        </div>

        <div className="mt-8 space-y-2 border-t border-white/5 pt-6">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Hashed anchors (privacy)</p>
          {hashes.map((h) => (
            <div
              key={h.label}
              className="flex items-center justify-between rounded-lg bg-slate-950/50 px-3 py-2 font-mono text-[11px] text-cyan-300/90"
            >
              <span className="text-slate-500">{h.label}</span>
              <span>{h.hash}</span>
            </div>
          ))}
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onCopy}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 py-3 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
        >
          <Copy className="h-4 w-4" />
          {copied ? "Copied!" : "Copy API Verification Token"}
        </motion.button>
      </div>
    </div>
  );
}

function cryptoRandomToken() {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let s = "";
  for (let i = 0; i < 32; i++) {
    s += chars[Math.floor(Math.random() * chars.length)];
  }
  return s;
}
