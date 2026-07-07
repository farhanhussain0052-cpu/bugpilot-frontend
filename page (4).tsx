"use client";

import { useCallback, useEffect, useState } from "react";
import { ShieldOff, Shield, Trash2 } from "lucide-react";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth-context";
import { api, AdminStats, AdminUserOut } from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="flex flex-col gap-1">
      <span className="font-display text-xs uppercase tracking-wider text-text-muted">{label}</span>
      <span className="font-display text-3xl text-text-primary">{value}</span>
    </Card>
  );
}

function AdminContent() {
  const { token, user } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUserOut[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    try {
      const [s, u] = await Promise.all([api.adminStats(token), api.adminListUsers(token, search || undefined)]);
      setStats(s);
      setUsers(u);
    } finally {
      setIsLoading(false);
    }
  }, [token, search]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  async function toggleActive(u: AdminUserOut) {
    if (!token) return;
    setBusyId(u.id);
    try {
      await api.adminUpdateUser(token, u.id, { is_active: !u.is_active });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  async function toggleAdmin(u: AdminUserOut) {
    if (!token) return;
    setBusyId(u.id);
    try {
      await api.adminUpdateUser(token, u.id, { is_admin: !u.is_admin });
      await load();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(u: AdminUserOut) {
    if (!token) return;
    setBusyId(u.id);
    try {
      await api.adminDeleteUser(token, u.id);
      await load();
    } finally {
      setBusyId(null);
    }
  }

  if (isLoading && !stats) {
    return <p className="mx-auto max-w-5xl px-6 py-12 font-display text-sm text-text-faint">Loading…</p>;
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="font-display text-2xl font-semibold text-text-primary mb-1">Admin</h1>
      <p className="text-sm text-text-muted mb-8">Global usage across all accounts.</p>

      {stats && (
        <div className="grid gap-4 sm:grid-cols-4 mb-6">
          <StatCard label="Users" value={stats.totalUsers} />
          <StatCard label="Analyses" value={stats.totalAnalyses} />
          <StatCard label="Repositories" value={stats.totalRepositories} />
          <StatCard label="Avg confidence" value={`${Math.round(stats.averageConfidence)}%`} />
        </div>
      )}

      {stats && stats.languageBreakdown.length > 0 && (
        <Card className="mb-8">
          <h3 className="font-display text-xs uppercase tracking-wider text-text-muted mb-3">
            Languages analyzed (all users)
          </h3>
          <div className="flex flex-wrap gap-2">
            {stats.languageBreakdown.map((l) => (
              <span key={l.label} className="font-display text-xs px-2.5 py-1 rounded bg-surface-raised text-cyan">
                {l.label} · {l.count}
              </span>
            ))}
          </div>
        </Card>
      )}

      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display text-sm uppercase tracking-wider text-text-muted">Users</h2>
        <Input
          placeholder="Search by email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-64"
        />
      </div>

      <div className="flex flex-col gap-2">
        {users.map((u) => (
          <Card key={u.id} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm text-text-primary truncate">{u.email}</span>
                {u.is_admin && (
                  <span className="font-display text-xs px-1.5 py-0.5 rounded bg-amber/20 text-amber">admin</span>
                )}
                {!u.is_active && (
                  <span className="font-display text-xs px-1.5 py-0.5 rounded bg-danger/20 text-danger">
                    deactivated
                  </span>
                )}
                {!u.is_verified && (
                  <span className="font-display text-xs px-1.5 py-0.5 rounded bg-surface-raised text-text-faint">
                    unverified
                  </span>
                )}
              </div>
              <p className="text-xs text-text-faint font-display">
                {u.analysis_count} analyses · joined {new Date(u.created_at).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="ghost"
                onClick={() => toggleActive(u)}
                disabled={busyId === u.id || u.id === user?.id}
                aria-label={u.is_active ? "Deactivate" : "Reactivate"}
              >
                {u.is_active ? <ShieldOff size={15} /> : <Shield size={15} />}
              </Button>
              <Button
                variant="ghost"
                onClick={() => toggleAdmin(u)}
                disabled={busyId === u.id || u.id === user?.id}
                className="text-xs"
              >
                {u.is_admin ? "Revoke admin" : "Make admin"}
              </Button>
              <Button
                variant="danger"
                onClick={() => handleDelete(u)}
                disabled={busyId === u.id || u.id === user?.id}
                aria-label="Delete user"
              >
                <Trash2 size={15} />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { user, isLoading } = useAuth();

  return (
    <RequireAuth>
      {!isLoading && user && !user.is_admin ? (
        <div className="mx-auto max-w-md px-6 py-20 text-center">
          <p className="text-sm text-text-muted">You don&apos;t have admin access.</p>
        </div>
      ) : (
        <AdminContent />
      )}
    </RequireAuth>
  );
}
