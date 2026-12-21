"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CheckCircle, Package, ArrowLeft, DownloadSimple, Headphones, DeviceMobile } from "@phosphor-icons/react";
import { useSearchParams } from "next/navigation";

type OrderStatus =
  | { state: "loading" }
  | { state: "physical" }
  | { state: "audiobook" }
  | { state: "ebook" }
  | { state: "unknown" };

function useOrderStatus(): OrderStatus {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [status, setStatus] = useState<OrderStatus>(
    sessionId ? { state: "loading" } : { state: "unknown" }
  );

  useEffect(() => {
    if (!sessionId) return;

    let cancelled = false;

    fetch(`/api/order-status?session_id=${encodeURIComponent(sessionId)}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (!data.paid) {
          setStatus({ state: "unknown" });
        } else if (data.format === "audiobook") {
          setStatus({ state: "audiobook" });
        } else if (data.format === "ebook") {
          setStatus({ state: "ebook" });
        } else {
          setStatus({ state: "physical" });
        }
      })
      .catch(() => {
        if (!cancelled) setStatus({ state: "unknown" });
      });

    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  return status;
}

function SuccessCard({
  eyebrow,
  heading,
  body,
  children,
}: {
  eyebrow: string;
  heading: string;
  body: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 80, damping: 18 }}
      className="relative flex max-w-lg flex-col items-center gap-6"
    >
      <div className="flex h-20 w-20 items-center justify-center rounded-full border border-green-500/30 bg-green-500/10">
        <CheckCircle size={40} weight="fill" className="text-green-400" />
      </div>

      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.3em] text-accent">
          {eyebrow}
        </p>
        <h1 className="text-3xl font-semibold tracking-tighter text-white md:text-4xl">
          {heading}
        </h1>
      </div>

      <p className="text-base leading-relaxed text-white/60">{body}</p>

      {children}

      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-white/40 transition-colors hover:text-white"
      >
        <ArrowLeft size={14} />
        Back to home
      </Link>
    </motion.div>
  );
}

function SuccessContent() {
  const status = useOrderStatus();

  let content: React.ReactNode;

  if (status.state === "audiobook") {
    content = (
      <SuccessCard
        eyebrow="Order Confirmed"
        heading="Your audiobook is ready."
        body={
          <>
            Thank you for your order. Your full, unabridged copy of{" "}
            <span className="text-white">The Bear&apos;s Aggression</span> is
            ready to download below — narrated by Dwight.
          </>
        }
      >
        <div className="w-full rounded-2xl border border-white/8 bg-white/[0.03] p-6 text-left">
          <div className="flex items-start gap-4">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/20">
              <Headphones size={16} className="text-accent" />
            </div>
            <div className="flex flex-1 flex-col gap-3">
              <p className="font-semibold text-white">Download your audiobook</p>
              <p className="text-sm text-white/50">
                A copy of this download link has also been emailed to you.
              </p>
              <a
                href="/audiobook-full.mp3"
                download
                className="mt-1 inline-flex w-fit items-center gap-2 rounded-2xl bg-accent px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-accent-2 active:scale-[0.98]"
              >
                <DownloadSimple size={16} weight="bold" />
                Download Full Audiobook
              </a>
            </div>
          </div>
        </div>
      </SuccessCard>
    );
  } else if (status.state === "ebook") {
    content = (
      <SuccessCard
        eyebrow="Order Confirmed"
        heading="Your eBook is ready."
        body={
          <>
            Thank you for your order. Your digital copy of{" "}
            <span className="text-white">The Bear&apos;s Aggression</span> is
            ready to download below.
          </>
        }
      >
        <div className="w-full rounded-2xl border border-white/8 bg-white/[0.03] p-6 text-left">
          <div className="flex items-start gap-4">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/20">
              <DeviceMobile size={16} className="text-accent" />
            </div>
            <div className="flex flex-1 flex-col gap-3">
              <p className="font-semibold text-white">Download your eBook</p>
              <p className="text-sm text-white/50">
                A copy of this download link has also been emailed to you.
              </p>
              <a
                href="/ebook-full.epub"
                download
                className="mt-1 inline-flex w-fit items-center gap-2 rounded-2xl bg-accent px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-accent-2 active:scale-[0.98]"
              >
                <DownloadSimple size={16} weight="bold" />
                Download eBook
              </a>
            </div>
          </div>
        </div>
      </SuccessCard>
    );
  } else if (status.state === "loading") {
    content = (
      <div className="flex flex-col items-center gap-4 text-white/40">
        <svg className="h-8 w-8 animate-spin" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
        </svg>
        <p className="text-sm">Confirming your order…</p>
      </div>
    );
  } else {
    // "physical" and "unknown" both fall back to the ship/print confirmation —
    // this preserves the original behavior for hardcover/softcover orders,
    // and for any session we couldn't confirm.
    content = (
      <SuccessCard
        eyebrow="Order Confirmed"
        heading="Your book is on its way."
        body={
          <>
            Thank you for your order. We&apos;ve sent your details to our
            print partner — your copy of{" "}
            <span className="text-white">The Bear&apos;s Aggression</span>{" "}
            will be printed and shipped directly to you.
          </>
        }
      >
        <div className="w-full rounded-2xl border border-white/8 bg-white/[0.03] p-6 text-left">
          <div className="flex items-start gap-4">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/20">
              <Package size={16} className="text-accent" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="font-semibold text-white">What happens next?</p>
              <ul className="mt-2 flex flex-col gap-2 text-sm text-white/50">
                <li>1. Confirmation email sent to you</li>
                <li>2. Your book is printed (3–5 business days)</li>
                <li>3. Shipped directly to your address</li>
                <li>4. Tracking info emailed once dispatched</li>
              </ul>
            </div>
          </div>
        </div>
      </SuccessCard>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-6 text-center">
      <div
        className="pointer-events-none fixed inset-0 opacity-20"
        style={{
          background:
            "radial-gradient(600px circle at 50% 40%, rgba(185,28,28,0.25), transparent 70%)",
        }}
      />
      {content}
    </main>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-zinc-950" />}>
      <SuccessContent />
    </Suspense>
  );
}
