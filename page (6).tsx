"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Card } from "@/components/ui/Card";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [devLink, setDevLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setDevLink(null);
    setIsSubmitting(true);
    try {
      const res = await api.requestPasswordReset(email);
      setMessage(res.message);
      setDevLink(res.dev_link || null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-6 py-20">
      <h1 className="font-display text-2xl font-semibold text-text-primary mb-1">
        Reset your password
      </h1>
      <p className="text-sm text-text-muted mb-8">
        We&apos;ll send a reset link to your email.
      </p>

      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Field label="Email" htmlFor="email">
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </Field>

          {error && (
            <p className="text-sm text-danger bg-danger/10 border border-danger/30 rounded-md px-3 py-2">
              {error}
            </p>
          )}

          {message && (
            <div className="text-sm text-text-primary bg-cyan/10 border border-cyan/30 rounded-md px-3 py-2 space-y-2">
              <p>{message}</p>
              {devLink && (
                <p className="font-display text-xs text-text-muted break-all">
                  Dev mode (no email provider configured) — reset link:{" "}
                  <Link href={devLink.replace(/^.*(?=\/reset-password)/, "")} className="text-amber hover:underline">
                    {devLink}
                  </Link>
                </p>
              )}
            </div>
          )}

          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "Sending…" : "Send reset link"}
          </Button>
        </form>
      </Card>

      <p className="mt-6 text-center text-sm text-text-muted">
        Remembered it?{" "}
        <Link href="/login" className="text-amber hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
