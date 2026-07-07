"use client";

import { useState } from "react";
import { Copy, Check, ExternalLink } from "lucide-react";
import { AnalyzeResult } from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { ConfidenceMeter } from "@/components/ConfidenceMeter";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="inline-flex items-center gap-1.5 text-xs text-text-faint hover:text-amber transition-colors"
      aria-label="Copy to clipboard"
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function SectionHeader({ title, copyText }: { title: string; copyText: string }) {
  return (
    <div className="flex items-center justify-between mb-2">
      <h3 className="font-display text-xs uppercase tracking-wider text-text-muted">{title}</h3>
      <CopyButton text={copyText} />
    </div>
  );
}

export function ResultPanel({
  result,
  provider,
  model,
  usedFallback,
}: {
  result: AnalyzeResult;
  provider?: string | null;
  model?: string | null;
  usedFallback?: boolean;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {usedFallback && (
        <div className="md:col-span-2 text-xs text-amber bg-amber/10 border border-amber/30 rounded-md px-3 py-2">
          Your AI provider was unavailable, so this is a fallback response — try re-running the analysis.
        </div>
      )}
      {provider && !usedFallback && (
        <p className="md:col-span-2 -mb-2 font-display text-xs text-text-faint">
          via {provider}{model ? ` · ${model}` : ""}
        </p>
      )}
      <Card accent="amber" className="md:col-span-2">
        <SectionHeader title="Root cause" copyText={result.rootCause} />
        <p className="text-text-primary leading-relaxed">{result.rootCause}</p>
      </Card>

      <Card>
        <SectionHeader title="Explanation" copyText={result.explanation} />
        <p className="text-sm text-text-muted leading-relaxed">{result.explanation}</p>
      </Card>

      <Card accent="cyan">
        <SectionHeader title="Fix" copyText={result.fix} />
        <p className="text-sm text-text-primary leading-relaxed whitespace-pre-wrap">{result.fix}</p>
      </Card>

      <Card>
        <ConfidenceMeter confidence={result.confidence} />
      </Card>

      <Card>
        <SectionHeader title="Prevention" copyText={result.prevention} />
        <p className="text-sm text-text-muted leading-relaxed">{result.prevention}</p>
      </Card>

      {result.improvedCode && (
        <Card className="md:col-span-2">
          <SectionHeader title="Improved code" copyText={result.improvedCode} />
          <pre className="overflow-x-auto rounded-md bg-canvas border border-border p-4 text-xs font-display text-text-primary leading-relaxed">
            <code>{result.improvedCode}</code>
          </pre>
        </Card>
      )}

      {result.bestPractices.length > 0 && (
        <Card>
          <h3 className="font-display text-xs uppercase tracking-wider text-text-muted mb-2">
            Best practices
          </h3>
          <ul className="space-y-1.5">
            {result.bestPractices.map((bp, i) => (
              <li key={i} className="flex gap-2 text-sm text-text-muted">
                <span className="text-amber shrink-0">•</span>
                {bp}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {result.documentationLinks.length > 0 && (
        <Card>
          <h3 className="font-display text-xs uppercase tracking-wider text-text-muted mb-2">
            Documentation
          </h3>
          <ul className="space-y-1.5">
            {result.documentationLinks.map((link, i) => (
              <li key={i}>
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-cyan hover:underline break-all"
                >
                  <ExternalLink size={13} className="shrink-0" />
                  {link}
                </a>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
