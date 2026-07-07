"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { api } from "@/lib/api";

export function VerifyBanner() {
  const { user, token } = useAuth();
  const [sent, setSent] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  if (!user || user.is_verified || dismissed) return null;

  async function handleResend() {
    if (!token) return;
    await api.requestVerification(token);
    setSent(true);
  }

  return (
    <div className="border-b border-amber/30 bg-amber/10">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-2.5 text-sm">
        <span className="text-text-primary">
          {sent
            ? "Verification email sent — check your backend console log in dev mode."
            : "Verify your email to make sure you can recover your account."}
        </span>
        <div className="flex items-center gap-4 shrink-0">
          {!sent && (
            <button onClick={handleResend} className="font-display text-xs text-amber hover:underline">
              Resend link
            </button>
          )}
          <button
            onClick={() => setDismissed(true)}
            className="font-display text-xs text-text-faint hover:text-text-primary"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
