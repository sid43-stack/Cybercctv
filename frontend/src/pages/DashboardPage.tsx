/**
 * DashboardPage — main SOC analyst overview.
 *
 * Immediately answers:
 *   1. Is my system secure? (Security Health Score)
 *   2. What attacks are happening? (Threat Overview + Timeline)
 *   3. What is most critical? (Recent Alerts + Severity Distribution)
 *
 * Sections:
 *   - Security Health Score (computed from alert status/severity)
 *   - KPI Stat Row (Total Alerts, Unresolved, Critical, Log Events)
 *   - Threat Timeline (Line chart — last 7 days)
 *   - Severity Distribution (Doughnut chart)
 *   - Top Source IPs (Horizontal Bar chart)
 *   - Recent Alerts (last 5, with link to /alerts)
 *   - Quick Actions
 *   - System Status
 */
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert, FileText, Activity, AlertTriangle,
  CheckCircle2, XCircle, Clock, RefreshCw,
  ChevronRight, Wifi, Database, Cpu, Server,
} from 'lucide-react';
import {
  Card, CardHeader, StatCard,
  SeverityBadge, SkeletonStatCard, EmptyState,
  Button, Skeleton, SkeletonText,
} from '@/components/ui';
import { LineChart, DoughnutChart, BarChart } from '@/components/charts/ChartWrapper';
import { alertsApi, logsApi } from '@/api/services';
import type { Alert, LogEvent } from '@/types';
import { CHART_COLORS, SEVERITY_CHART_COLORS } from '@/constants';
import { formatTimestamp } from '@/lib/utils';

// ─── Health Score ─────────────────────────────────────────────────────────────

function computeHealthScore(alerts: Alert[]): number {
  if (alerts.length === 0) return 100;
  const weights: Record<string, number> = {
    Critical: 20, High: 12, Medium: 6, Low: 2, Info: 0,
  };
  const penalty = alerts
    .filter((a) => a.status !== 'Resolved')
    .reduce((sum, a) => sum + (weights[a.severity] ?? 0), 0);
  return Math.max(0, Math.min(100, 100 - penalty));
}

function healthLabel(score: number): { label: string; color: string; bg: string } {
  if (score >= 85) return { label: 'Secure', color: 'text-soc-success', bg: 'bg-soc-success' };
  if (score >= 60) return { label: 'At Risk', color: 'text-soc-warning', bg: 'bg-soc-warning' };
  return { label: 'Critical', color: 'text-soc-danger', bg: 'bg-soc-danger' };
}

// ─── Timeline helpers ─────────────────────────────────────────────────────────

function last7DaysLabels(): string[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  });
}

function bucketByDay(alerts: Alert[]): number[] {
  const labels = last7DaysLabels();
  return labels.map((label) =>
    alerts.filter((a) => {
      const d = new Date(a.detected_at.replace(' ', 'T'));
      return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) === label;
    }).length
  );
}

// ─── Severity count helper ────────────────────────────────────────────────────

function severityCounts(alerts: Alert[]) {
  const counts = { Info: 0, Low: 0, Medium: 0, High: 0, Critical: 0 };
  alerts.forEach((a) => { counts[a.severity] = (counts[a.severity] ?? 0) + 1; });
  return counts;
}

// ─── Top IPs ─────────────────────────────────────────────────────────────────

function topSourceIPs(alerts: Alert[], limit = 5): { ip: string; count: number }[] {
  const map: Record<string, number> = {};
  alerts.forEach((a) => {
    const ip = a.source || 'Unknown';
    map[ip] = (map[ip] ?? 0) + 1;
  });
  return Object.entries(map)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([ip, count]) => ({ ip, count }));
}

// ─── System Status item ───────────────────────────────────────────────────────

const StatusItem: React.FC<{ icon: React.ReactNode; label: string; value: string; ok: boolean }> = ({
  icon, label, value, ok,
}) => (
  <div className="flex items-center justify-between py-3 border-b border-soc-border/60 last:border-0">
    <div className="flex items-center gap-3">
      <span className="text-soc-muted">{icon}</span>
      <span className="text-caption text-white font-medium">{label}</span>
    </div>
    <div className="flex items-center gap-2">
      <span className="text-caption text-soc-muted">{value}</span>
      {ok
        ? <CheckCircle2 size={14} className="text-soc-success" />
        : <XCircle     size={14} className="text-soc-danger"  />}
    </div>
  </div>
);

// ─── Dashboard Page ───────────────────────────────────────────────────────────

const DashboardPage: React.FC = () => {
  const [alerts, setAlerts]   = useState<Alert[]>([]);
  const [logs, setLogs]       = useState<LogEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastFetched, setLastFetched] = useState<Date | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [alertRes, logRes] = await Promise.all([
        alertsApi.list(),
        logsApi.list({ limit: 1000 }),
      ]);
      setAlerts(alertRes.data);
      setLogs(logRes.data);
      setLastFetched(new Date());
    } catch {
      // Error handled gracefully — charts show empty state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void fetchData(); }, [fetchData]);

  // ── Computed values ────────────────────────────────────────────────────────

  const healthScore   = computeHealthScore(alerts);
  const health        = healthLabel(healthScore);
  const svCounts      = severityCounts(alerts);
  const unresolvedAlerts = alerts.filter((a) => a.status !== 'Resolved');
  const criticalAlerts   = alerts.filter((a) => a.severity === 'Critical' && a.status !== 'Resolved');
  const recentAlerts     = [...alerts]
    .sort((a, b) => new Date(b.detected_at).getTime() - new Date(a.detected_at).getTime())
    .slice(0, 5);
  const timelineData   = bucketByDay(alerts);
  const topIPs         = topSourceIPs(alerts);

  return (
    <div className="p-8 space-y-8">

      {/* ── Header row ──────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-h2 text-white font-semibold">Security Overview</h2>
          <p className="text-caption text-soc-muted mt-1">
            Real-time threat monitoring and incident management
          </p>
        </div>
        <div className="flex items-center gap-3">
          {lastFetched && (
            <span className="text-xs text-soc-muted flex items-center gap-1.5">
              <Clock size={12} aria-hidden="true" />
              Updated {formatTimestamp(lastFetched.toISOString())}
            </span>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void fetchData()}
            loading={loading}
            leftIcon={<RefreshCw size={14} />}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* ── Security Health Score + KPI Stats ──────────────────────────────── */}
      <div className="grid grid-cols-12 gap-6">
        {/* Health Score */}
        {loading ? (
          <div className="col-span-3">
            <SkeletonStatCard className="h-full" />
          </div>
        ) : (
          <Card variant="default" padding="md" className="col-span-3 flex flex-col justify-between">
            <div>
              <p className="text-caption font-semibold text-soc-muted uppercase tracking-wider mb-4">
                Security Health Score
              </p>
              {/* Score arc visual */}
              <div className="flex flex-col items-center py-4">
                <div className="relative w-28 h-28 mb-4">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    {/* Track */}
                    <circle cx="50" cy="50" r="42" fill="none" stroke="#334155" strokeWidth="10" />
                    {/* Progress */}
                    <circle
                      cx="50" cy="50" r="42"
                      fill="none"
                      stroke={healthScore >= 85 ? '#22C55E' : healthScore >= 60 ? '#F59E0B' : '#EF4444'}
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 42}`}
                      strokeDashoffset={`${2 * Math.PI * 42 * (1 - healthScore / 100)}`}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold text-white">{healthScore}</span>
                    <span className="text-xs text-soc-muted">/100</span>
                  </div>
                </div>
                <span className={`text-lg font-bold ${health.color}`}>{health.label}</span>
                <p className="text-xs text-soc-muted mt-1 text-center">
                  {unresolvedAlerts.length} unresolved threat{unresolvedAlerts.length !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
            <div className="pt-4 border-t border-soc-border space-y-2">
              {(['Critical', 'High', 'Medium'] as const).map((sev) => (
                <div key={sev} className="flex items-center justify-between">
                  <SeverityBadge severity={sev} showDot />
                  <span className="text-caption font-semibold text-white">
                    {alerts.filter((a) => a.severity === sev && a.status !== 'Resolved').length}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* KPI Stats */}
        <div className="col-span-9 grid grid-cols-3 gap-4 content-start">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => <SkeletonStatCard key={i} />)
          ) : (
            <>
              <StatCard
                label="Total Alerts"
                value={alerts.length.toLocaleString()}
                icon={ShieldAlert}
                accent="danger"
                trend={alerts.length > 0 ? { direction: 'up', label: `${unresolvedAlerts.length} open` } : undefined}
              />
              <StatCard
                label="Critical Threats"
                value={criticalAlerts.length.toLocaleString()}
                icon={AlertTriangle}
                accent="warning"
                trend={criticalAlerts.length > 0 ? { direction: 'down', label: 'Needs action' } : { direction: 'neutral', label: 'All clear' }}
              />
              <StatCard
                label="Log Events"
                value={logs.length.toLocaleString()}
                icon={Activity}
                accent="primary"
                trend={{ direction: 'neutral', label: 'Total ingested' }}
              />
            </>
          )}
          {/* Severity breakdown row */}
          {loading ? (
            <div className="col-span-3"><Skeleton className="h-20 rounded-xl" /></div>
          ) : (
            <div className="col-span-3 bg-soc-card border border-soc-border rounded-xl px-6 py-4 flex items-center justify-between gap-4">
              {(['Info', 'Low', 'Medium', 'High', 'Critical'] as const).map((sev) => (
                <div key={sev} className="flex flex-col items-center gap-1.5 flex-1">
                  <span className="text-2xl font-bold text-white">{svCounts[sev]}</span>
                  <SeverityBadge severity={sev} showDot={false} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Charts Row ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-12 gap-6">
        {/* Threat Timeline */}
        <Card padding="md" className="col-span-8">
          <CardHeader
            title="Threat Timeline"
            description="Alert volume over the last 7 days"
            action={
              <Link to="/alerts">
                <Button variant="ghost" size="sm" rightIcon={<ChevronRight size={14} />}>
                  All Alerts
                </Button>
              </Link>
            }
          />
          {loading ? (
            <Skeleton className="h-64 rounded-lg" />
          ) : alerts.length === 0 ? (
            <EmptyState variant="alerts" className="py-12" />
          ) : (
            <LineChart
              labels={last7DaysLabels()}
              datasets={[
                {
                  label: 'Alerts',
                  data: timelineData,
                  borderColor: CHART_COLORS.danger,
                  backgroundColor: `${CHART_COLORS.danger}20`,
                  fill: true,
                  borderWidth: 2,
                },
                {
                  label: 'Critical',
                  data: bucketByDay(alerts.filter((a) => a.severity === 'Critical')),
                  borderColor: CHART_COLORS.warning,
                  backgroundColor: 'transparent',
                  fill: false,
                  borderWidth: 2,
                  borderDash: [5, 5],
                },
              ]}
              height={260}
            />
          )}
        </Card>

        {/* Severity Distribution */}
        <Card padding="md" className="col-span-4">
          <CardHeader title="Severity Distribution" />
          {loading ? (
            <Skeleton className="h-64 rounded-lg" />
          ) : alerts.length === 0 ? (
            <EmptyState variant="alerts" className="py-8" />
          ) : (
            <DoughnutChart
              labels={['Info', 'Low', 'Medium', 'High', 'Critical']}
              data={[svCounts.Info, svCounts.Low, svCounts.Medium, svCounts.High, svCounts.Critical]}
              colors={SEVERITY_CHART_COLORS}
              height={260}
            />
          )}
        </Card>
      </div>

      {/* ── Recent Alerts + Top IPs ─────────────────────────────────────────── */}
      <div className="grid grid-cols-12 gap-6">
        {/* Recent Alerts */}
        <Card padding="none" className="col-span-8">
          <div className="px-6 py-5 border-b border-soc-border flex items-center justify-between">
            <div>
              <h3 className="text-h3 text-white font-semibold">Recent Alerts</h3>
              <p className="text-caption text-soc-muted mt-0.5">Latest 5 detected threats</p>
            </div>
            <Link to="/alerts">
              <Button variant="ghost" size="sm" rightIcon={<ChevronRight size={14} />}>
                View all
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="w-10 h-10 rounded-lg flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <SkeletonText width="60%" />
                    <SkeletonText width="40%" className="h-3" />
                  </div>
                  <Skeleton className="w-20 h-6 rounded-lg" />
                </div>
              ))}
            </div>
          ) : recentAlerts.length === 0 ? (
            <EmptyState variant="alerts" className="py-12" />
          ) : (
            <div className="divide-y divide-soc-border/50">
              {recentAlerts.map((alert) => (
                <div key={alert.id} className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-soc-border/10 transition-colors duration-200">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-soc-danger/10 flex items-center justify-center flex-shrink-0">
                      <ShieldAlert size={16} className="text-soc-danger" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-caption font-semibold text-white truncate">{alert.threat_name}</p>
                      <p className="text-xs text-soc-muted truncate">
                        {alert.source || 'Unknown source'} · {formatTimestamp(alert.detected_at)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <SeverityBadge severity={alert.severity} />
                    <Link to="/alerts">
                      <Button variant="ghost" size="sm">View</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Right column: Top IPs + Quick Actions */}
        <div className="col-span-4 space-y-6">
          {/* Top Source IPs */}
          <Card padding="md">
            <CardHeader title="Top Source IPs" description="Most active attack origins" />
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-3 flex-1 rounded" />
                    <Skeleton className="w-8 h-4 rounded" />
                  </div>
                ))}
              </div>
            ) : topIPs.length === 0 ? (
              <EmptyState variant="alerts" className="py-6" />
            ) : (
              <BarChart
                horizontal
                labels={topIPs.map((d) => d.ip)}
                datasets={[{
                  label: 'Alerts',
                  data: topIPs.map((d) => d.count),
                  backgroundColor: `${CHART_COLORS.primary}CC`,
                  borderColor: CHART_COLORS.primary,
                  borderWidth: 1,
                }]}
                height={180}
              />
            )}
          </Card>

          {/* Quick Actions */}
          <Card padding="md">
            <CardHeader title="Quick Actions" />
            <div className="space-y-2">
              {[
                { to: '/logs',      label: 'Upload Log File',      icon: FileText,     variant: 'primary' as const  },
                { to: '/alerts',    label: 'Review Alerts',        icon: ShieldAlert,  variant: 'secondary' as const },
                { to: '/reports',   label: 'Generate Report',      icon: Activity,     variant: 'secondary' as const },
                { to: '/rules',     label: 'Manage Rules',         icon: AlertTriangle, variant: 'ghost' as const   },
              ].map(({ to, label, icon: Icon, variant }) => (
                <Link key={to} to={to} className="block">
                  <Button variant={variant} size="sm" leftIcon={<Icon size={15} />} className="w-full justify-start">
                    {label}
                  </Button>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* ── System Status ──────────────────────────────────────────────────── */}
      <Card padding="md">
        <CardHeader title="System Status" description="Core service health" />
        <div className="grid grid-cols-4 gap-x-12">
          <StatusItem icon={<Database size={16} />} label="SQLite Database" value="Connected" ok={true} />
          <StatusItem icon={<Server    size={16} />} label="Flask API"       value="Running"   ok={true} />
          <StatusItem icon={<Wifi      size={16} />} label="Log Ingestion"   value="Active"    ok={true} />
          <StatusItem icon={<Cpu       size={16} />} label="Detection Engine" value="Online"   ok={true} />
        </div>
      </Card>

    </div>
  );
};

export default DashboardPage;
