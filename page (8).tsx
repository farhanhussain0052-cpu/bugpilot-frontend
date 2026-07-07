"use client";

import { useEffect, useState, useCallback } from "react";
import { Trash2, RotateCcw, X } from "lucide-react";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth-context";
import { api, HistoryItem, AnalyzeResponse } from "@/lib/api";
import { LANGUAGES } from "@/lib/constants";
import { Card } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { ResultPanel } from "@/components/ResultPanel";

function HistoryPageContent() {
  const { token } = useAuth();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [query, setQuery] = useState("");
  const [languageFilter, setLanguageFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<AnalyzeResponse | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const data = await api.history(token, {
        q: query || undefined,
        language: languageFilter || undefined,
      });
      setItems(data);
    } finally {
      setIsLoading(false);
    }
  }, [token, query, languageFilter]);

  useEffect(() => {
    const t = setTimeout(load, 250); // debounce search
    return () => clearTimeout(t);
  }, [load]);

  async function handleDelete(id: string) {
    if (!token) return;
    setBusyId(id);
    try {
      await api.deleteHistory(token, id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      if (selected?.id === id) setSelected(null);
    } finally {
      setBusyId(null);
    }
  }

  async function handleRerun(id: string) {
    if (!token) return;
    setBusyId(id);
    try {
      const res = await api.rerunHistory(token, id);
      setSelected(res);
      load();
    } finally {
      setBusyId(null);
    }
  }

  async function handleView(id: string) {
    if (!token) return;
    const res = await api.historyDetail(token, id);
    setSelected(res);
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="font-display text-2xl font-semibold text-text-primary mb-1">History</h1>
      <p className="text-sm text-text-muted mb-8">Every analysis you&apos;ve run, saved and searchable.</p>

      <div className="flex flex-col gap-3 sm:flex-row mb-6">
        <Input
          placeholder="Search by error message…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="sm:flex-1"
        />
        <Select
          value={languageFilter}
          onChange={(e) => setLanguageFilter(e.target.value)}
          className="sm:w-48"
        >
          <option value="">All languages</option>
          {LANGUAGES.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </Select>
      </div>

      {selected && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-sm uppercase tracking-wider text-text-muted">
              Viewing analysis
            </h2>
            <button
              onClick={() => setSelected(null)}
              className="text-text-faint hover:text-text-primary"
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
          <ResultPanel
            result={selected.result}
            provider={selected.provider}
            model={selected.model}
            usedFallback={selected.usedFallback}
          />
        </div>
      )}

      {isLoading ? (
        <p className="font-display text-sm text-text-faint">Loading…</p>
      ) : items.length === 0 ? (
        <Card>
          <p className="text-sm text-text-muted">
            No analyses yet. Run one from the{" "}
            <a href="/analyze" className="text-amber hover:underline">Analyze</a> page and it&apos;ll show up here.
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((item) => (
            <Card key={item.id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button onClick={() => handleView(item.id)} className="text-left flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-display text-xs px-2 py-0.5 rounded bg-surface-raised text-cyan">
                    {item.language}
                  </span>
                  {item.framework && (
                    <span className="font-display text-xs px-2 py-0.5 rounded bg-surface-raised text-text-faint">
                      {item.framework}
                    </span>
                  )}
                  <span className="font-display text-xs text-text-faint">
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm text-text-primary truncate">{item.error}</p>
              </button>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-display text-xs text-text-faint">{item.confidence}%</span>
                <Button
                  variant="ghost"
                  onClick={() => handleRerun(item.id)}
                  disabled={busyId === item.id}
                  aria-label="Re-run analysis"
                >
                  <RotateCcw size={15} />
                </Button>
                <Button
                  variant="danger"
                  onClick={() => handleDelete(item.id)}
                  disabled={busyId === item.id}
                  aria-label="Delete analysis"
                >
                  <Trash2 size={15} />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function HistoryPage() {
  return (
    <RequireAuth>
      <HistoryPageContent />
    </RequireAuth>
  );
}
