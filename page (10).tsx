@import "tailwindcss";

:root {
  --canvas: #16140f;
  --surface: #1f1c16;
  --surface-raised: #29251c;
  --border-subtle: #38332714;
  --border: #3a3327;
  --text-primary: #f5f0e6;
  --text-muted: #a79e8e;
  --text-faint: #6f6858;
  --amber: #f2a93b;
  --amber-dim: #f2a93b26;
  --cyan: #5fd4c8;
  --cyan-dim: #5fd4c826;
  --danger: #e85c4a;
  --danger-dim: #e85c4a22;
}

@theme inline {
  --color-canvas: var(--canvas);
  --color-surface: var(--surface);
  --color-surface-raised: var(--surface-raised);
  --color-border: var(--border);
  --color-text-primary: var(--text-primary);
  --color-text-muted: var(--text-muted);
  --color-text-faint: var(--text-faint);
  --color-amber: var(--amber);
  --color-cyan: var(--cyan);
  --color-danger: var(--danger);
  --font-display: "IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace;
  --font-body: "Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
}

body {
  background: var(--canvas);
  color: var(--text-primary);
  font-family: var(--font-body), ui-sans-serif, system-ui, sans-serif;
}

.font-display {
  font-family: var(--font-display), ui-monospace, monospace;
}

/* Scan-line sweep used behind the hero stack trace panel */
@keyframes scan-sweep {
  0% { transform: translateY(-10%); opacity: 0; }
  10% { opacity: 1; }
  90% { opacity: 1; }
  100% { transform: translateY(110%); opacity: 0; }
}
.scan-line {
  animation: scan-sweep 3.5s ease-in-out infinite;
}

@keyframes fade-in-up {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.fade-in-up {
  animation: fade-in-up 0.4s ease-out both;
}

@media (prefers-reduced-motion: reduce) {
  .scan-line, .fade-in-up {
    animation: none !important;
  }
}

::selection {
  background: var(--amber-dim);
  color: var(--text-primary);
}

* {
  scrollbar-color: var(--border) var(--surface);
}
