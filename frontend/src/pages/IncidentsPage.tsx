/**
 * IncidentsPage — lists and manages incidents.
 * Filters alerts that have corresponding incident tickets or logs under investigation.
 * Enables quick triage, assigning, resolution tracking, and closing tickets.
 */
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  RefreshCw, Eye, AlertTriangle, User,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Card, Table, TableHead, TableBody, TableRow, TableTh, TableTd,
  SeverityBadge, StatusBadge, SearchBar, Select, Button, Drawer, DrawerContent,
  DrawerFooter, useToast, Pagination, Spinner, Field, Textarea, Label, EmptyState,
} from '@/components/ui';
import { alertsApi } from '@/api/services';
import type { Alert, AlertStatus, SeverityLevel } from '@/types';
import { formatTimestamp, padId } from '@/lib/utils';
import { useAuthContext } from '@/contexts/AuthContext';

const PAGE_SIZE = 10;

export const IncidentsPage: React.FC = () => {
  const toast = useToast();
  const { user } = useAuthContext();

  const [incidents, setIncidents] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('ALL'); // ALL, ME, UNASSIGNED
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Pagination
  const [page, setPage] = useState(1);

  // Drawer
  const [selectedIncident, setSelectedIncident] = useState<Alert | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Drawer form state
  const [statusVal, setStatusVal] = useState<AlertStatus>('New');
  const [severityVal, setSeverityVal] = useState<SeverityLevel>('Info');
  const [incDesc, setIncDesc] = useState('');
  const [incRes, setIncRes] = useState('');
  const [assignedToSelf, setAssignedToSelf] = useState(false);

  // ── Fetch Incidents ────────────────────────────────────────────────────────

  const fetchIncidents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await alertsApi.list();
      // An incident is any alert that has an incident record associated with it,
      // or we can treat all alerts as incidents for completeness
      setIncidents(res.data);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to load incidents.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void fetchIncidents();
  }, [fetchIncidents]);

  // ── Filters & Search ────────────────────────────────────────────────────────

  const filteredIncidents = useMemo(() => {
    return incidents.filter((item) => {
      const matchesSearch =
        item.threat_name.toLowerCase().includes(search.toLowerCase()) ||
        (item.source || '').toLowerCase().includes(search.toLowerCase()) ||
        (item.incident?.description || '').toLowerCase().includes(search.toLowerCase());

      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;

      let matchesAssignee = true;
      if (assigneeFilter === 'ME') {
        matchesAssignee = item.incident?.assigned_to === user?.id;
      } else if (assigneeFilter === 'UNASSIGNED') {
        matchesAssignee = !item.incident?.assigned_to;
      }

      return matchesSearch && matchesStatus && matchesAssignee;
    });
  }, [incidents, search, statusFilter, assigneeFilter, user]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, assigneeFilter]);

  // ── Pagination ──────────────────────────────────────────────────────────────

  const totalPages = Math.max(1, Math.ceil(filteredIncidents.length / PAGE_SIZE));
  const paginatedIncidents = useMemo(() => {
    const startIdx = (page - 1) * PAGE_SIZE;
    return filteredIncidents.slice(startIdx, startIdx + PAGE_SIZE);
  }, [filteredIncidents, page]);

  // ── Open Drawer ─────────────────────────────────────────────────────────────

  const handleOpenDrawer = useCallback((item: Alert) => {
    setSelectedIncident(item);
    setStatusVal(item.status);
    setSeverityVal(item.severity);
    setIncDesc(item.incident?.description ?? '');
    setIncRes(item.incident?.resolution ?? '');
    setAssignedToSelf(item.incident?.assigned_to === user?.id);
    setDrawerOpen(true);
  }, [user]);

  // ── Save Updates ────────────────────────────────────────────────────────────

  const handleSave = async () => {
    if (!selectedIncident) return;
    setIsUpdating(true);
    try {
      const payload = {
        status: statusVal,
        severity: severityVal,
        description: incDesc,
        resolution: incRes,
        assigned_to: assignedToSelf && user ? user.id : '' as any,
      };

      await alertsApi.patch(selectedIncident.id, payload);
      toast.success('Incident ticket updated successfully.');
      setDrawerOpen(false);
      void fetchIncidents();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to update incident.';
      toast.error(msg);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-start justify-between">
        <PageHeader
          title="Incident Investigation"
          description="Manage, assign, and document security incident tickets"
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void fetchIncidents()}
          loading={loading}
          leftIcon={<RefreshCw size={14} />}
        >
          Refresh
        </Button>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div className="col-span-2">
          <Label htmlFor="inc-search">Search</Label>
          <SearchBar
            id="inc-search"
            value={search}
            onChange={setSearch}
            placeholder="Search incidents, assignees, description notes…"
          />
        </div>
        <div>
          <Label htmlFor="assignee-select">Assignee</Label>
          <Select
            id="assignee-select"
            value={assigneeFilter}
            onValueChange={setAssigneeFilter}
            options={[
              { value: 'ALL', label: 'All Investigators' },
              { value: 'ME', label: 'Assigned to Me' },
              { value: 'UNASSIGNED', label: 'Unassigned' },
            ]}
          />
        </div>
        <div>
          <Label htmlFor="status-select">Status</Label>
          <Select
            id="status-select"
            value={statusFilter}
            onValueChange={setStatusFilter}
            options={[
              { value: 'ALL', label: 'All Statuses' },
              { value: 'New', label: 'New' },
              { value: 'Acknowledged', label: 'Acknowledged' },
              { value: 'Resolved', label: 'Resolved' },
            ]}
          />
        </div>
      </div>

      {/* Main Grid */}
      {loading ? (
        <Card className="flex items-center justify-center min-h-[400px]">
          <Spinner size="xl" label="Loading incidents…" />
        </Card>
      ) : error ? (
        <Card className="flex flex-col items-center justify-center min-h-[400px] text-center border-soc-danger/30">
          <AlertTriangle className="text-soc-danger mb-4" size={48} />
          <h3 className="text-h3 text-white font-semibold mb-2">Error Loading Incidents</h3>
          <p className="text-body text-soc-muted mb-6 max-w-sm">{error}</p>
          <Button variant="secondary" onClick={() => void fetchIncidents()}>Try Again</Button>
        </Card>
      ) : filteredIncidents.length === 0 ? (
        <Card>
          <EmptyState variant="alerts" title="No incidents found" description="Clear skies. There are no incident tickets matching your current search or filters." />
        </Card>
      ) : (
        <Card padding="none">
          <Table>
            <TableHead>
              <TableRow>
                <TableTh>Ticket ID</TableTh>
                <TableTh>Incident Name</TableTh>
                <TableTh>Severity</TableTh>
                <TableTh>Status</TableTh>
                <TableTh>Investigator</TableTh>
                <TableTh>Created At</TableTh>
                <TableTh className="text-right">Actions</TableTh>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedIncidents.map((item) => (
                <TableRow key={item.id} clickable onClick={() => handleOpenDrawer(item)}>
                  <TableTd className="text-soc-muted font-mono text-xs">
                    #INC-{padId(item.id)}
                  </TableTd>
                  <TableTd className="font-semibold">{item.threat_name}</TableTd>
                  <TableTd>
                    <SeverityBadge severity={item.severity} />
                  </TableTd>
                  <TableTd>
                    <StatusBadge status={item.status} />
                  </TableTd>
                  <TableTd className="text-soc-muted text-caption">
                    <span className="flex items-center gap-1.5">
                      <User size={12} className="text-soc-subtle" />
                      {item.incident?.assignee_name || 'Unassigned'}
                    </span>
                  </TableTd>
                  <TableTd className="text-soc-muted text-caption">
                    {formatTimestamp(item.detected_at)}
                  </TableTd>
                  <TableTd className="text-right" onClick={(e) => e.stopPropagation()}>
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<Eye size={14} />}
                      onClick={() => handleOpenDrawer(item)}
                    >
                      Investigate
                    </Button>
                  </TableTd>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Pagination */}
          <div className="p-6 border-t border-soc-border">
            <Pagination
              page={page}
              totalPages={totalPages}
              totalItems={filteredIncidents.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </div>
        </Card>
      )}

      {/* Triage Drawer */}
      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerContent
          width="lg"
          title={`Incident Triage: #INC-${selectedIncident ? padId(selectedIncident.id) : ''}`}
          description="Document root cause analysis, describe actions taken, and close the file once resolved."
        >
          {selectedIncident && (
            <div className="space-y-6">
              {/* Status and Severity triaging */}
              <div className="grid grid-cols-2 gap-4">
                <Field id="drawer-status" label="Triage Status">
                  <Select
                    id="drawer-status"
                    value={statusVal}
                    onValueChange={(v) => setStatusVal(v as AlertStatus)}
                    options={[
                      { value: 'New', label: 'New' },
                      { value: 'Acknowledged', label: 'Acknowledged' },
                      { value: 'Resolved', label: 'Resolved (Closed)' },
                    ]}
                  />
                </Field>
                <Field id="drawer-severity" label="Threat Severity">
                  <Select
                    id="drawer-severity"
                    value={severityVal}
                    onValueChange={(v) => setSeverityVal(v as SeverityLevel)}
                    options={[
                      { value: 'Info', label: 'Info' },
                      { value: 'Low', label: 'Low' },
                      { value: 'Medium', label: 'Medium' },
                      { value: 'High', label: 'High' },
                      { value: 'Critical', label: 'Critical' },
                    ]}
                  />
                </Field>
              </div>

              {/* Investigator assignment */}
              {user && (
                <div className="flex items-center justify-between p-4 bg-soc-surface border border-soc-border rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-soc-primary/10 flex items-center justify-center">
                      <User size={18} className="text-soc-primary" />
                    </div>
                    <div>
                      <p className="text-caption font-semibold text-white">Investigator</p>
                      <p className="text-xs text-soc-muted mt-0.5">
                        {selectedIncident.incident?.assignee_name
                          ? `Assigned to: ${selectedIncident.incident.assignee_name}`
                          : 'Unassigned incident ticket'}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant={assignedToSelf ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() => setAssignedToSelf(!assignedToSelf)}
                  >
                    {assignedToSelf ? 'Unassign' : 'Assign to Me'}
                  </Button>
                </div>
              )}

              {/* Incident fields */}
              <Field id="incident-desc" label="Incident Description (Root Cause)">
                <Textarea
                  id="incident-desc"
                  rows={4}
                  placeholder="Document how the attack succeeded, the vulnerability exploited, or what the user did…"
                  value={incDesc}
                  onChange={(e) => setIncDesc(e.target.value)}
                />
              </Field>

              <Field id="incident-res" label="Incident Resolution details">
                <Textarea
                  id="incident-res"
                  rows={4}
                  placeholder="Document actions taken to mitigate (e.g. host isolated, credentials rotated, firewall rules set)…"
                  value={incRes}
                  onChange={(e) => setIncRes(e.target.value)}
                />
              </Field>

              {/* Underlying trigger information */}
              <div>
                <Label htmlFor="inc-raw-log">Triggering Log Evidence</Label>
                <div
                  id="inc-raw-log"
                  className="bg-slate-950 border border-soc-border p-4 rounded-xl font-mono text-xs text-rose-500 overflow-x-auto max-h-32"
                >
                  {selectedIncident.raw_log}
                </div>
              </div>

              <DrawerFooter className="px-0 pt-4 border-t border-soc-border">
                <Button variant="ghost" onClick={() => setDrawerOpen(false)} disabled={isUpdating}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={() => void handleSave()} loading={isUpdating}>
                  Save Changes
                </Button>
              </DrawerFooter>
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
};

export default IncidentsPage;
