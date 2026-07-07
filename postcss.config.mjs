"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth-context";
import { api, DashboardStats } from "@/lib/api";
import { Card } from "@/components/ui/Card";
import { ConfidenceMeter } from "@/components/ConfidenceMeter";

const CHART_COLORS = ["#f2a93b", "#5fd4c8", "#e85c4a", "#a79e8e", "#8b8577"];

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="flex flex-col gap-1">
      <span className="font-display text-xs uppercase tracking-wider text-text-muted">{label}</span>
      <span className="font-display text-3xl text-text-primary">{value}</span>
    </Card>
  );
}

function BreakdownChart({ data, title }: { data: { label: string; count: number }[]; title: string }) {
  if (data.length === 0) {
    return (
      <Card>
        <h3 className="font-display text-xs uppercase tracking-wider text-text-muted mb-4">{title}</h3>
        <p className="text-sm text-text-faint">No data yet.</p>
      </Card>
    );
  }

  return (
    <Card>
      <h3 className="font-display text-xs uppercase tracking-wider text-text-muted mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={Math.max(160, data.length * 36)}>
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#38332740" horizontal={false} />
          <XAxis type="number" tick={{ fill: "#a79e8e", fontSize: 11 }} axisLine={{ stroke: "#3a3327" }} allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="label"
            tick={{ fill: "#f5f0e6", fontSize: 12 }}
            axisLine={{ stroke: "#3a3327" }}
            width={100}
          />
          <Tooltip
            contentStyle={{ background: "#1f1c16", border: "1px solid #3a3327", borderRadius: 6, fontSize: 12 }}
            labelStyle={{ color: "#f5f0e6" }}
            cursor={{ fill: "#29251c" }}
          />
          <Bar dataKey="count" radius={[0, 4, 4, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

function DashboardContent() {
  const { token } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    api.dashboardStats(token).then(setStats).finally(() => setIsLoading(false));
  }, [token]);

  if (isLoading) {
    return <p className="mx-auto max-w-5xl px-6 py-12 font-display text-sm text-text-faint">Loading…</p>;
  }

  if (!stats || stats.totalAnalyses === 0) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-12">
        <h1 className="font-display text-2xl font-semibold text-text-primary mb-6">Dashboard</h1>
        <Card>
          <p className="text-sm text-text-muted">
            No analyses yet. Run one from the{" "}
            <Link href="/analyze" className="text-amber hover:underline">Analyze</Link> page to see your stats here.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="font-display text-2xl font-semibold text-text-primary mb-1">Dashboard</h1>
      <p className="text-sm text-text-muted mb-8">An overview of your debugging activity.</p>

      <div className="grid gap-4 sm:grid-cols-3 mb-6">
        <StatCard label="Total analyses" value={stats.totalAnalyses} />
        <StatCard label="Languages used" value={stats.languageBreakdown.length} />
        <Card>
          <ConfidenceMeter confidence={Math.round(stats.averageConfidence)} />
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 mb-6">
        <BreakdownChart data={stats.languageBreakdown} title="By language" />
        <BreakdownChart data={stats.frameworkBreakdown} title="By framework" />
      </div>

      <Card>
        <h3 className="font-display text-xs uppercase tracking-wider text-text-muted mb-4">
          Recent analyses
        </h3>
        <div className="flex flex-col divide-y divide-border">
          {stats.recentAnalyses.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <span className="font-display text-xs px-2 py-0.5 rounded bg-surface-raised text-cyan mr-2">
                  {item.language}
                </span>
                <span className="text-sm text-text-primary truncate">{item.error}</span>
              </div>
              <span className="font-display text-xs text-text-faint shrink-0">{item.confidence}%</span>
            </div>
          ))}
        </div>
        <Link href="/history" className="inline-block mt-4 text-sm text-amber hover:underline">
          View full history →
        </Link>
      </Card>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardContent />
    </RequireAuth>
  );
}
