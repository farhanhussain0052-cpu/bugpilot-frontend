"use client";

import { useState, FormEvent } from "react";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth-context";
import { api, ApiError, AnalyzeResponse } from "@/lib/api";
import { LANGUAGES, FRAMEWORKS } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Card } from "@/components/ui/Card";
import { ResultPanel } from "@/components/ResultPanel";

function AnalyzePageContent() {
  const { token } = useAuth();
  const [language, setLanguage] = useState(LANGUAGES[0]);
  const [framework, setFramework] = useState(FRAMEWORKS[0]);
  const [error, setError] = useState("");
  const [stackTrace, setStackTrace] = useState("");
  const [response, setResponse] = useState<AnalyzeResponse | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSubmitError(null);
    setIsSubmitting(true);
    setResponse(null);
    try {
      const res = await api.analyze(token, {
        language,
        framework: framework === FRAMEWORKS[0] ? undefined : framework,
        error,
        stackTrace: stackTrace || undefined,
      });
      setResponse(res);
    } catch (err) {
      setSubmitError(
        err instanceof ApiError ? err.message : "Analysis failed. Check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="font-display text-2xl font-semibold text-text-primary mb-1">Analyze an error</h1>
      <p className="text-sm text-text-muted mb-8">
        Paste your error message and stack trace below.
      </p>

      <Card className="mb-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Language" htmlFor="language">
              <Select id="language" value={language} onChange={(e) => setLanguage(e.target.value)}>
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </Select>
            </Field>
            <Field label="Framework" htmlFor="framework">
              <Select id="framework" value={framework} onChange={(e) => setFramework(e.target.value)}>
                {FRAMEWORKS.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </Select>
            </Field>
          </div>

          <Field label="Error message" htmlFor="error">
            <Input
              id="error"
              required
              value={error}
              onChange={(e) => setError(e.target.value)}
              placeholder="TypeError: 'NoneType' object is not subscriptable"
              className="font-display"
            />
          </Field>

          <Field label="Stack trace" htmlFor="stackTrace" hint="Optional, but improves accuracy">
            <Textarea
              id="stackTrace"
              rows={8}
              value={stackTrace}
              onChange={(e) => setStackTrace(e.target.value)}
              placeholder={'File "main.py", line 42, in get_user\n  return user["name"]'}
            />
          </Field>

          {submitError && (
            <p className="text-sm text-danger bg-danger/10 border border-danger/30 rounded-md px-3 py-2">
              {submitError}
            </p>
          )}

          <Button type="submit" disabled={isSubmitting} className="self-start px-6">
            {isSubmitting ? "Analyzing…" : "Analyze error"}
          </Button>
        </form>
      </Card>

      {isSubmitting && (
        <div className="flex items-center gap-3 text-text-muted font-display text-sm mb-8">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan" />
          </span>
          Running diagnosis…
        </div>
      )}

      {response && (
        <ResultPanel
          result={response.result}
          provider={response.provider}
          model={response.model}
          usedFallback={response.usedFallback}
        />
      )}
    </div>
  );
}

export default function AnalyzePage() {
  return (
    <RequireAuth>
      <AnalyzePageContent />
    </RequireAuth>
  );
}
