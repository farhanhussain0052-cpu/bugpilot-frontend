"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { GitBranch, RotateCcw, Trash2, Search, AlertCircle } from "lucide-react";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth-context";
import {
  api,
  ApiError,
  RepoOut,
  GitHubRepoOut,
  AskResponse,
  DeadCodeItem,
  DuplicateItem,
} from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";

const STATUS_COLOR: Record<string, string> = {
  pending: "text-text-faint",
  indexing: "text-cyan",
  ready: "text-amber",
  failed: "text-danger",
};

function RepoAnalysisPanel({ repo, token }: { repo: RepoOut; token: string }) {
  const [question, setQuestion] = useState("");
  const [askResult, setAskResult] = useState<AskResponse | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [deadCode, setDeadCode] = useState<{ findings: DeadCodeItem[]; note: string } | null>(null);
  const [duplicates, setDuplicates] = useState<{ findings: DuplicateItem[]; note: string } | null>(null);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);

  async function handleAsk() {
    if (!question.trim()) return;
    setIsAsking(true);
    setAskResult(null);
    try {
      const res = await api.askRepo(token, repo.id, question);
      setAskResult(res);
    } finally {
      setIsAsking(false);
    }
  }

  async function handleDeadCode() {
    setLoadingAction("dead-code");
    try {
      setDeadCode(await api.deadCode(token, repo.id));
    } finally {
      setLoadingAction(null);
    }
  }

  async function handleDuplicates() {
    setLoadingAction("duplicates");
    try {
      setDuplicates(await api.duplicates(token, repo.id));
    } finally {
      setLoadingAction(null);
    }
  }

  return (
    <div className="flex flex-col gap-4 mt-4">
      <Card>
        <h3 className="font-display text-xs uppercase tracking-wider text-text-muted mb-3">
          Ask this codebase
        </h3>
        <div className="flex gap-2">
          <Input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Where is authentication implemented?"
            onKeyDown={(e) => e.key === "Enter" && handleAsk()}
          />
          <Button onClick={handleAsk} disabled={isAsking} className="shrink-0">
            {isAsking ? "Asking…" : "Ask"}
          </Button>
        </div>

        {askResult && (
          <div className="mt-4 space-y-3">
            <p className="text-sm text-text-primary leading-relaxed">{askResult.answer}</p>
            {askResult.citedFiles.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {askResult.citedFiles.map((f) => (
                  <span key={f} className="font-display text-xs px-2 py-0.5 rounded bg-surface-raised text-cyan">
                    {f}
                  </span>
                ))}
              </div>
            )}
            {askResult.retrievedChunks.length > 0 && (
              <details className="text-xs text-text-faint">
                <summary className="cursor-pointer hover:text-text-muted">
                  Show {askResult.retrievedChunks.length} retrieved snippets
                </summary>
                <div className="mt-2 space-y-2">
                  {askResult.retrievedChunks.map((c, i) => (
                    <pre key={i} className="overflow-x-auto rounded-md bg-canvas border border-border p-3 font-display">
                      <span className="text-text-faint">{c.filePath} (L{c.startLine}-{c.endLine})</span>
                      {"\n"}
                      {c.snippet}
                    </pre>
                  ))}
                </div>
              </details>
            )}
          </div>
        )}
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-xs uppercase tracking-wider text-text-muted">Dead code</h3>
            <Button variant="ghost" onClick={handleDeadCode} disabled={loadingAction === "dead-code"}>
              {loadingAction === "dead-code" ? "Scanning…" : "Scan"}
            </Button>
          </div>
          {deadCode && (
            <div className="space-y-2">
              <p className="text-xs text-text-faint">{deadCode.note}</p>
              {deadCode.findings.length === 0 ? (
                <p className="text-sm text-text-muted">No unused functions found.</p>
              ) : (
                <ul className="space-y-1">
                  {deadCode.findings.map((f, i) => (
                    <li key={i} className="text-sm text-text-primary font-display">
                      <span className="text-cyan">{f.filePath}</span>:{f.line} — {f.name}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-xs uppercase tracking-wider text-text-muted">Duplicate logic</h3>
            <Button variant="ghost" onClick={handleDuplicates} disabled={loadingAction === "duplicates"}>
              {loadingAction === "duplicates" ? "Scanning…" : "Scan"}
            </Button>
          </div>
          {duplicates && (
            <div className="space-y-2">
              <p className="text-xs text-text-faint">{duplicates.note}</p>
              {duplicates.findings.length === 0 ? (
                <p className="text-sm text-text-muted">No likely duplicates found.</p>
              ) : (
                <ul className="space-y-2">
                  {duplicates.findings.map((f, i) => (
                    <li key={i} className="text-sm font-display text-text-primary">
                      <span className="text-cyan">{f.fileA}</span>:{f.linesA} ≈{" "}
                      <span className="text-cyan">{f.fileB}</span>:{f.linesB}{" "}
                      <span className="text-text-faint">({Math.round(f.similarity * 100)}%)</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function ReposContent() {
  const { token, user } = useAuth();
  const searchParams = useSearchParams();
  const [repos, setRepos] = useState<RepoOut[]>([]);
  const [githubRepos, setGithubRepos] = useState<GitHubRepoOut[] | null>(null);
  const [newRepoUrl, setNewRepoUrl] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const githubStatus = searchParams.get("github");

  const loadRepos = useCallback(async () => {
    if (!token) return;
    setRepos(await api.listRepos(token));
  }, [token]);

  useEffect(() => {
    loadRepos();
  }, [loadRepos]);

  useEffect(() => {
    if (githubStatus === "connected") setBanner("GitHub account connected.");
    if (githubStatus === "error") setBanner("GitHub connection failed — you can still add public repos by URL below.");
  }, [githubStatus]);

  useEffect(() => {
    if (token && user?.github_username) {
      api.githubRepos(token).then(setGithubRepos).catch(() => setGithubRepos(null));
    }
  }, [token, user?.github_username]);

  async function handleConnectGithub() {
    if (!token) return;
    try {
      const { authorizeUrl } = await api.githubAuthorizeUrl(token);
      window.location.href = authorizeUrl;
    } catch (err) {
      setBanner(err instanceof ApiError ? err.message : "Could not start GitHub connection.");
    }
  }

  async function handleDisconnectGithub() {
    if (!token) return;
    await api.githubDisconnect(token);
    setGithubRepos(null);
    window.location.reload();
  }

  async function handleImportGithub(fullName: string) {
    if (!token) return;
    setIsAdding(true);
    try {
      await api.githubImport(token, fullName);
      await loadRepos();
    } catch (err) {
      setBanner(err instanceof ApiError ? err.message : "Import failed.");
    } finally {
      setIsAdding(false);
    }
  }

  async function handleAddByUrl() {
    if (!token || !newRepoUrl.trim()) return;
    setIsAdding(true);
    setAddError(null);
    try {
      await api.addRepoByUrl(token, newRepoUrl.trim());
      setNewRepoUrl("");
      await loadRepos();
    } catch (err) {
      setAddError(err instanceof ApiError ? err.message : "Could not add repository.");
    } finally {
      setIsAdding(false);
    }
  }

  async function handleReindex(repo: RepoOut) {
    if (!token) return;
    await api.deleteRepo(token, repo.id);
    await api.addRepoByUrl(token, repo.source_url);
    await loadRepos();
  }

  async function handleDelete(id: string) {
    if (!token) return;
    await api.deleteRepo(token, id);
    if (selectedId === id) setSelectedId(null);
    await loadRepos();
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="font-display text-2xl font-semibold text-text-primary mb-1">Repositories</h1>
      <p className="text-sm text-text-muted mb-8">
        Connect a codebase to ask questions, and check for dead code and duplicate logic.
      </p>

      {banner && (
        <div className="mb-6 flex items-start gap-2 rounded-md border border-cyan/30 bg-cyan/10 px-3 py-2 text-sm text-text-primary">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          {banner}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 mb-8">
        <Card>
          <h3 className="font-display text-xs uppercase tracking-wider text-text-muted mb-3">
            Connect GitHub
          </h3>
          {user?.github_username ? (
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-primary">
                Connected as <span className="text-amber">@{user.github_username}</span>
              </span>
              <Button variant="ghost" onClick={handleDisconnectGithub}>
                Disconnect
              </Button>
            </div>
          ) : (
            <Button variant="secondary" onClick={handleConnectGithub} className="gap-2">
              <GitBranch size={15} /> Connect GitHub
            </Button>
          )}
          {githubRepos && githubRepos.length > 0 && (
            <div className="mt-4 max-h-48 overflow-y-auto space-y-1.5">
              {githubRepos.map((r) => (
                <div key={r.fullName} className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-display text-text-muted truncate">{r.fullName}</span>
                  <Button
                    variant="ghost"
                    onClick={() => handleImportGithub(r.fullName)}
                    disabled={isAdding}
                    className="shrink-0 !py-1 !px-2 text-xs"
                  >
                    Import
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <h3 className="font-display text-xs uppercase tracking-wider text-text-muted mb-3">
            Add a public repo by URL
          </h3>
          <div className="flex gap-2">
            <Input
              value={newRepoUrl}
              onChange={(e) => setNewRepoUrl(e.target.value)}
              placeholder="https://github.com/owner/repo.git"
            />
            <Button onClick={handleAddByUrl} disabled={isAdding} className="shrink-0">
              {isAdding ? "Adding…" : "Add"}
            </Button>
          </div>
          {addError && <p className="mt-2 text-xs text-danger">{addError}</p>}
        </Card>
      </div>

      {repos.length === 0 ? (
        <Card>
          <p className="text-sm text-text-muted">No repositories connected yet.</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {repos.map((repo) => (
            <Card key={repo.id}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  onClick={() => setSelectedId(selectedId === repo.id ? null : repo.id)}
                  className="text-left flex-1 min-w-0"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-display text-sm text-text-primary">{repo.name}</span>
                    <span className={`font-display text-xs uppercase ${STATUS_COLOR[repo.status]}`}>
                      {repo.status}
                    </span>
                  </div>
                  <p className="text-xs text-text-faint font-display truncate">
                    {repo.file_count} files · {repo.chunk_count} chunks
                    {repo.error_message ? ` · ${repo.error_message}` : ""}
                  </p>
                </button>
                <div className="flex items-center gap-2 shrink-0">
                  <Button variant="ghost" onClick={() => handleReindex(repo)} aria-label="Re-index">
                    <RotateCcw size={15} />
                  </Button>
                  <Button variant="ghost" onClick={() => setSelectedId(repo.id)} aria-label="Open">
                    <Search size={15} />
                  </Button>
                  <Button variant="danger" onClick={() => handleDelete(repo.id)} aria-label="Delete">
                    <Trash2 size={15} />
                  </Button>
                </div>
              </div>

              {selectedId === repo.id && repo.status === "ready" && (
                <RepoAnalysisPanel repo={repo} token={token!} />
              )}
              {selectedId === repo.id && repo.status !== "ready" && (
                <p className="mt-3 text-sm text-text-faint font-display">
                  {repo.status === "failed" ? "Indexing failed — try re-indexing." : "Still indexing…"}
                </p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ReposPage() {
  return (
    <RequireAuth>
      <Suspense fallback={<div className="px-6 py-20 text-center text-text-faint font-display text-sm">Loading…</div>}>
        <ReposContent />
      </Suspense>
    </RequireAuth>
  );
}
