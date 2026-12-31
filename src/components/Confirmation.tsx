"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { SHARE_MESSAGE } from "@/lib/constants";

type ConfirmationProps = {
  onHome: () => void;
};

export function Confirmation({ onHome }: ConfirmationProps) {
  const [shareStatus, setShareStatus] = useState<"idle" | "copied" | "shared">("idle");

  async function share() {
    const url = window.location.origin;
    const payload = {
      title: "Makomborero Alumni Platform",
      text: SHARE_MESSAGE,
      url,
    };

    try {
      if (navigator.share) {
        await navigator.share(payload);
        setShareStatus("shared");
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
    }

    try {
      await navigator.clipboard.writeText(`${SHARE_MESSAGE} ${url}`);
      setShareStatus("copied");
    } catch {
      setShareStatus("idle");
    }
  }

  return (
    <div className="mx-auto w-full max-w-[680px] px-4 py-10 sm:px-6">
      <div className="sticky top-[60px] z-20 -mx-4 mb-6 bg-white px-4 pb-3 pt-2 sm:-mx-6 sm:px-6">
        <div className="mb-2 flex items-center justify-between gap-3 text-sm text-muted">
          <span>Survey complete</span>
          <span>100%</span>
        </div>
        <div
          className="h-1 overflow-hidden rounded-full bg-grey"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={100}
          aria-label="Survey progress"
        >
          <div className="h-full w-full bg-olive transition-[width] duration-300" />
        </div>
      </div>
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-olive-deep text-white">
        <Check className="h-6 w-6" aria-hidden="true" />
      </div>
      <h1 className="font-display text-4xl font-bold uppercase leading-none tracking-tight text-ink sm:text-5xl">
        You&apos;re part of the journey
      </h1>
      <p className="mt-4 text-base leading-7 text-muted">
        Thank you for helping us build a stronger Makomborero alumni community.
        We&apos;re excited to reconnect and grow together.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={share}
          className="inline-flex h-[52px] items-center justify-center gap-2 rounded-full bg-olive-deep px-7 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-olive-deep-hover"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          Share with Other Alumni
        </button>
        <button
          type="button"
          onClick={onHome}
          className="inline-flex h-[52px] items-center justify-center rounded-full border border-ink bg-white px-7 text-sm font-bold uppercase tracking-wide text-ink transition-colors hover:bg-grey"
        >
          Return to Homepage
        </button>
      </div>
      {shareStatus === "copied" ? (
        <p className="mt-3 text-sm text-muted" role="status">
          Link copied. You can paste it into WhatsApp or a message.
        </p>
      ) : null}
    </div>
  );
}
