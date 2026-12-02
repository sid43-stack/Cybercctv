/**
 * AlertsPage — lists and manages security alerts.
 * Integrates with the /api/alerts endpoints.
 * Allows analysts to edit severity, status, incident details, and delete alerts.
 */
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  Trash2, Eye, AlertCircle, RefreshCw,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Card, Table, TableHead, TableBody, TableRow, TableTh, TableTd,
  SeverityBadge, StatusBadge, SearchBar, Select, Button, Drawer, DrawerContent,
  DrawerFooter, Modal, ModalContent, ModalHeader, ModalFooter, useToast,
  Pagination, Spinner, Field, Textarea, Label, EmptyState,
} from '@/components/ui';
import { alertsApi } from '@/api/services';
import type { Alert, SeverityLevel, AlertStatus } from '@/types';
import { formatTimestamp, padId } from '@/lib/utils';
import { useAuthContext } from '@/contexts/AuthContext';
import { useSearchParams } from 'react-router-dom';

const PAGE_SIZE = 10;

export const AlertsPage: React.FC = () => {
  const toast = useToast();
  const { user } = useAuthContext();
  const [searchParams] = useSearchParams();

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filters
  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  
  // Pagination
  const [page, setPage] = useState(1);

  // Drawer / Selection
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Drawer form state
  const [statusVal, setStatusVal] = useState<AlertStatus>('New');
  const [severityVal, setSeverityVal] = useState<SeverityLevel>('Info');
  const [incDesc, setIncDesc] = useState('');
  const [incRes, setIncRes] = useState('');
  const [assignedToSelf, setAssignedToSelf] = useState(false);

  // Delete modal state
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // ── Fetch Alerts ──────────────────────────────────────────────────────────

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await alertsApi.list();
      setAlerts(res.data);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to load alerts.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void fetchAlerts();
  }, [fetchAlerts]);

  useEffect(() => setSearch(searchParams.get('search') ?? ''), [searchParams]);

  // ── Filtered & Searched Alerts ──────────────────────────────────────────────

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      const matchesSearch =
        alert.threat_name.toLowerCase().includes(search.toLowerCase()) ||
        (alert.source || '').toLowerCase().includes(search.toLowerCase()) ||
        alert.raw_log.toLowerCase().includes(search.toLowerCase());
      
      const matchesStatus = statusFilter === 'ALL' || alert.status === statusFilter;
      const matchesSeverity = severityFilter === 'ALL' || alert.severity === severityFilter;

      return matchesSearch && matchesStatus && matchesSeverity;
    });
  }, [alerts, search, statusFilter, severityFilter]);

  // ── Pagination ──────────────────────────────────────────────────────────────

  const totalPages = Math.max(1, Math.ceil(filteredAlerts.length / PAGE_SIZE));
  const paginatedAlerts = useMemo(() => {
    const startIdx = (page - 1) * PAGE_SIZE;
    return filteredAlerts.slice(startIdx, startIdx + PAGE_SIZE);
  }, [filteredAlerts, page]);

  // Reset page to 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, severityFilter]);

  // ── Open Drawer and Set Form State ─────────────────────────────────────────

  const handleOpenDrawer = useCallback((alert: Alert) => {
    setSelectedAlert(alert);
    setStatusVal(alert.status);
    setSeverityVal(alert.severity);
    setIncDesc(alert.incident?.description ?? '');
    setIncRes(alert.incident?.resolution ?? '');
    setAssignedToSelf(alert.incident?.assigned_to === user?.id);
    setDrawerOpen(true);
  }, [user]);

  // ── Save/Update Alert & Incident ───────────────────────────────────────────

  const handleSave = async () => {
    if (!selectedAlert) return;
    setIsUpdating(true);
    try {
      const payload = {
        status: statusVal,
        severity: severityVal,
        description: incDesc,
        resolution: incRes,
        assigned_to: assignedToSelf && user ? user.id : null,
      };

      await alertsApi.patch(selectedAlert.id, payload);
      toast.success('Alert and incident updated successfully.');
      setDrawerOpen(false);
      void fetchAlerts();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to update alert.';
      toast.error(msg);
    } finally {
      setIsUpdating(false);
    }
  };

  // ── Delete Alert ───────────────────────────────────────────────────────────

  const confirmDelete = (id: number) => {
    setDeleteId(id);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await alertsApi.delete(deleteId);
      toast.success('Alert deleted successfully.');
      setDeleteModalOpen(false);
      setDrawerOpen(false);
      void fetchAlerts();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to delete alert.';
      toast.error(msg);
    } finally {
      setIsDeleting(false);
      setDeleteId(null);
    }
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-start justify-between">
        <PageHeader
          title="Security Alerts"
          description="Investigate, triage, and resolve detected cyber threats"
        />
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void fetchAlerts()}
          loading={loading}
          leftIcon={<RefreshCw size={14} />}
        >
          Refresh
        </Button>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
        <div className="col-span-2">
          <Label htmlFor="alert-search">Search</Label>
          <SearchBar
            id="alert-search"
            value={search}
            onChange={setSearch}
            placeholder="Search by threat, source IP, or log content…"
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
        <div>
          <Label htmlFor="severity-select">Severity</Label>
          <Select
            id="severity-select"
            value={severityFilter}
            onValueChange={setSeverityFilter}
            options={[
              { value: 'ALL', label: 'All Severities' },
              { value: 'Critical', label: 'Critical' },
              { value: 'High', label: 'High' },
              { value: 'Medium', label: 'Medium' },
              { value: 'Low', label: 'Low' },
              { value: 'Info', label: 'Info' },
            ]}
          />
        </div>
      </div>

      {/* Main Content */}
      {loading ? (
        <Card className="flex items-center justify-center min-h-[400px]">
          <Spinner size="xl" label="Loading alerts…" />
        </Card>
      ) : error ? (
        <Card className="flex flex-col items-center justify-center min-h-[400px] text-center border-soc-danger/30">
          <AlertCircle className="text-soc-danger mb-4" size={48} />
          <h3 className="text-h3 text-white font-semibold mb-2">Error Loading Alerts</h3>
          <p className="text-body text-soc-muted mb-6 max-w-sm">{error}</p>
          <Button variant="secondary" onClick={() => void fetchAlerts()}>Try Again</Button>
        </Card>
      ) : filteredAlerts.length === 0 ? (
        <Card>
          <EmptyState variant="alerts" />
        </Card>
      ) : (
        <Card padding="none">
          <Table>
            <TableHead>
              <TableRow>
                <TableTh>ID</TableTh>
                <TableTh>Threat</TableTh>
                <TableTh>Severity</TableTh>
                <TableTh>Status</TableTh>
                <TableTh>Detected At</TableTh>
                <TableTh>Source IP</TableTh>
                <TableTh className="text-right">Actions</TableTh>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedAlerts.map((alert) => (
                <TableRow key={alert.id} clickable onClick={() => handleOpenDrawer(alert)}>
                  <TableTd className="text-soc-muted font-mono text-xs">
                    #AL-{padId(alert.id)}
                  </TableTd>
                  <TableTd className="font-semibold">{alert.threat_name}</TableTd>
                  <TableTd>
                    <SeverityBadge severity={alert.severity} />
                  </TableTd>
                  <TableTd>
                    <StatusBadge status={alert.status} />
                  </TableTd>
                  <TableTd className="text-soc-muted text-caption">
                    {formatTimestamp(alert.detected_at)}
                  </TableTd>
                  <TableTd className="text-soc-muted text-caption font-mono">
                    {alert.source || '—'}
                  </TableTd>
                  <TableTd className="text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        leftIcon={<Eye size={14} />}
                        onClick={() => handleOpenDrawer(alert)}
                      >
                        Inspect
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-soc-danger hover:bg-soc-danger/10"
                        leftIcon={<Trash2 size={14} />}
                        onClick={() => confirmDelete(alert.id)}
                      >
                        Delete
                      </Button>
                    </div>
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
              totalItems={filteredAlerts.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </div>
        </Card>
      )}

      {/* Drawer details view */}
      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerContent
          width="lg"
          title={`Alert Investigation: #AL-${selectedAlert ? padId(selectedAlert.id) : ''}`}
          description="Perform classification, triage, and describe the incident context."
        >
          {selectedAlert && (
            <div className="space-y-6">
              {/* Triage metadata fields */}
              <div className="grid grid-cols-2 gap-4">
                <Field id="drawer-status" label="Triage Status">
                  <Select
                    id="drawer-status"
                    value={statusVal}
                    onValueChange={(v) => setStatusVal(v as AlertStatus)}
                    options={[
                      { value: 'New', label: 'New' },
                      { value: 'Acknowledged', label: 'Acknowledged' },
                      { value: 'Resolved', label: 'Resolved' },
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

              {/* Threat details panel */}
              <div className="bg-soc-surface border border-soc-border rounded-xl p-4 space-y-2">
                <div className="flex justify-between items-center text-caption">
                  <span className="text-soc-muted">Threat Classification:</span>
                  <span className="text-white font-semibold">{selectedAlert.threat_name}</span>
                </div>
                <div className="flex justify-between items-center text-caption">
                  <span className="text-soc-muted">Detection Origin:</span>
                  <span className="text-white font-mono">{selectedAlert.source || 'Unknown'}</span>
                </div>
                <div className="flex justify-between items-center text-caption">
                  <span className="text-soc-muted">Detected Log Type:</span>
                  <span className="text-white font-semibold uppercase">{selectedAlert.log_type}</span>
                </div>
                <div className="flex justify-between items-center text-caption">
                  <span className="text-soc-muted">Timestamp:</span>
                  <span className="text-white">{formatTimestamp(selectedAlert.detected_at)}</span>
                </div>
              </div>

              {/* Raw log terminal box */}
              <div>
                <Label htmlFor="raw-log-block">Triggering Raw Log Logline</Label>
                <div
                  id="raw-log-block"
                  className="bg-slate-950 border border-soc-border p-4 rounded-xl font-mono text-xs text-rose-500 overflow-x-auto break-all leading-normal max-h-32"
                >
                  {selectedAlert.raw_log}
                </div>
              </div>

              <hr className="border-soc-border" />

              {/* Incident Form Section */}
              <div className="space-y-4">
                <h4 className="text-h3 font-semibold text-white">Incident File details</h4>
                
                <Field id="incident-desc" label="Incident Description">
                  <Textarea
                    id="incident-desc"
                    rows={3}
                    placeholder="Describe the attack signature, suspicious host behavior, or details of the event…"
                    value={incDesc}
                    onChange={(e) => setIncDesc(e.target.value)}
                  />
                </Field>

                <Field id="incident-res" label="Resolution Strategy">
                  <Textarea
                    id="incident-res"
                    rows={3}
                    placeholder="Describe firewall rules added, credential revocation steps, host isolation, or false positive resolution…"
                    value={incRes}
                    onChange={(e) => setIncRes(e.target.value)}
                  />
                </Field>

                {/* Self Assign Toggle */}
                {user && (
                  <div className="flex items-center justify-between p-3 bg-soc-surface border border-soc-border rounded-xl">
                    <div>
                      <p className="text-caption font-semibold text-white">Assign to Investigator</p>
                      <p className="text-xs text-soc-muted mt-0.5">
                        {selectedAlert.incident?.assignee_name
                          ? `Currently assigned to: ${selectedAlert.incident.assignee_name}`
                          : 'Unassigned incident file'}
                      </p>
                    </div>
                    <Button
                      variant={assignedToSelf ? 'secondary' : 'primary'}
                      size="sm"
                      onClick={() => setAssignedToSelf(!assignedToSelf)}
                    >
                      {assignedToSelf ? 'Unassign' : 'Assign to Self'}
                    </Button>
                  </div>
                )}
              </div>

              {/* Actions row */}
              <DrawerFooter className="px-0 pt-4 border-t border-soc-border">
                <Button
                  variant="ghost"
                  className="text-soc-danger hover:bg-soc-danger/10 mr-auto"
                  leftIcon={<Trash2 size={16} />}
                  onClick={() => confirmDelete(selectedAlert.id)}
                >
                  Delete Alert
                </Button>
                <Button variant="ghost" onClick={() => setDrawerOpen(false)} disabled={isUpdating}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={() => void handleSave()} loading={isUpdating}>
                  Save Incident Triage
                </Button>
              </DrawerFooter>
            </div>
          )}
        </DrawerContent>
      </Drawer>

      {/* Delete confirmation modal */}
      <Modal open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <ModalContent size="sm">
          <ModalHeader
            title="Delete Alert Event?"
            description="Warning: This action will permanently remove this alert record and its corresponding incident triage data."
          />
          <ModalFooter>
            <Button variant="ghost" onClick={() => setDeleteModalOpen(false)} disabled={isDeleting}>
              Cancel
            </Button>
            <Button
              variant="danger"
              leftIcon={<Trash2 size={16} />}
              onClick={() => void handleDelete()}
              loading={isDeleting}
            >
              Delete Permanently
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
};

export default AlertsPage;
