import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ConfidenceMeter } from "@/components/ConfidenceMeter";

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pt-16 pb-20 md:pt-24 md:pb-28">
        <div className="grid gap-12 md:grid-cols-2 md:gap-8 items-center">
          <div className="fade-in-up">
            <p className="font-display text-xs uppercase tracking-[0.2em] text-cyan mb-4">
              Paste error → diagnose → fix
            </p>
            <h1 className="font-display text-4xl md:text-5xl font-semibold leading-[1.1] tracking-tight text-text-primary">
              Stop guessing
              <br />
              what your <span className="text-amber">stack trace</span> means.
            </h1>
            <p className="mt-5 text-base md:text-lg text-text-muted max-w-md">
              Paste an error and a stack trace. BugPilot finds the root cause, explains why
              it happened, and hands you a fix — with a confidence score, not a guess.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/signup">
                <Button variant="primary" className="px-6 py-3 text-base">
                  Start debugging free
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="secondary" className="px-6 py-3 text-base">
                  Log in
                </Button>
              </Link>
            </div>
            <p className="mt-4 text-xs text-text-faint font-display">
              No credit card. 12 languages, 13 frameworks supported.
            </p>
          </div>

          {/* Live diagnostic panel mockup — the signature element */}
          <div className="relative fade-in-up" style={{ animationDelay: "120ms" }}>
            <div className="relative overflow-hidden rounded-lg border border-border bg-surface shadow-2xl shadow-black/40">
              <div className="flex items-center gap-1.5 border-b border-border px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-danger/60" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber/60" />
                <span className="h-2.5 w-2.5 rounded-full bg-cyan/60" />
                <span className="ml-2 font-display text-xs text-text-faint">
                  traceback.py
                </span>
              </div>

              <div className="relative px-4 py-4 font-display text-xs leading-relaxed text-text-muted">
                <div className="scan-line absolute inset-x-0 h-8 bg-gradient-to-b from-cyan/0 via-cyan/10 to-cyan/0 pointer-events-none" />
                <div><span className="text-text-faint mr-3">12</span>Traceback (most recent call last):</div>
                <div><span className="text-text-faint mr-3">13</span>&nbsp;&nbsp;File "main.py", line 42, in get_user</div>
                <div className="text-danger"><span className="text-text-faint mr-3">14</span>&nbsp;&nbsp;&nbsp;&nbsp;return user["name"]</div>
                <div className="text-danger"><span className="text-text-faint mr-3">15</span>TypeError: 'NoneType' object is not subscriptable</div>
              </div>

              <div className="border-t border-border p-4 space-y-3">
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-amber shrink-0" />
                  <p className="text-sm text-text-primary">
                    <span className="text-amber font-medium">Root cause: </span>
                    <code className="font-display text-xs text-text-muted">get_user()</code>{" "}
                    returns <code className="font-display text-xs text-text-muted">None</code> when
                    no matching row exists, but the caller never checks for it.
                  </p>
                </div>
                <ConfidenceMeter confidence={92} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-border bg-surface/40">
        <div className="mx-auto max-w-6xl px-6 py-16 md:py-20">
          <h2 className="font-display text-2xl font-semibold text-text-primary mb-10">
            From error to fix in one request
          </h2>
          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Paste it in",
                copy: "Drop your error message and stack trace. Pick a language and framework — or let it stay generic.",
                accent: "cyan" as const,
              },
              {
                step: "02",
                title: "Get diagnosed",
                copy: "Root cause, plain-language explanation, and a confidence score so you know how much to trust it.",
                accent: "amber" as const,
              },
              {
                step: "03",
                title: "Ship the fix",
                copy: "Step-by-step fix instructions, corrected code, and how to stop this bug from coming back.",
                accent: "cyan" as const,
              },
            ].map((item) => (
              <div key={item.step} className="border-l-2 pl-5" style={{ borderColor: item.accent === "amber" ? "var(--amber)" : "var(--cyan)" }}>
                <span className="font-display text-xs text-text-faint">{item.step}</span>
                <h3 className="mt-1 font-display text-lg text-text-primary">{item.title}</h3>
                <p className="mt-2 text-sm text-text-muted leading-relaxed">{item.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA footer */}
      <section className="mx-auto max-w-6xl px-6 py-16 text-center">
        <h2 className="font-display text-2xl md:text-3xl font-semibold text-text-primary">
          Your next stack trace is one paste away from making sense.
        </h2>
        <Link href="/signup" className="inline-block mt-6">
          <Button variant="primary" className="px-8 py-3 text-base">
            Create your free account
          </Button>
        </Link>
      </section>
    </div>
  );
}
