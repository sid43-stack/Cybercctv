/**
 * ReportsPage — generates and lists PDF incident reports.
 * Integrates with /api/reports and /api/alerts.
 * Analysts can select specific alerts to include, input an executive summary,
 * and generate a customized PDF report for download.
 */
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  FileText, Download, Plus, RefreshCw, AlertTriangle, Calendar, HardDrive,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Card, Table, TableHead, TableBody, TableRow, TableTh, TableTd,
  Button, Modal, ModalContent, ModalHeader, ModalFooter, useToast,
  Pagination, Spinner, Field, Textarea, Label, SeverityBadge, EmptyState,
} from '@/components/ui';
import { reportsApi, alertsApi } from '@/api/services';
import type { Report, Alert } from '@/types';
import { formatTimestamp } from '@/lib/utils';

const PAGE_SIZE = 10;

export const ReportsPage: React.FC = () => {
  const toast = useToast();

  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Generate modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [summary, setSummary] = useState('');
  const [selectedAlertIds, setSelectedAlertIds] = useState<number[]>([]);
  const [includeAll, setIncludeAll] = useState(true);

  // Available alerts for selection
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loadingAlerts, setLoadingAlerts] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);

  // ── Fetch Reports ──────────────────────────────────────────────────────────

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await reportsApi.list();
      // Sort reports by created_at desc
      const sorted = res.data.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setReports(sorted);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to load reports.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void fetchReports();
  }, [fetchReports]);

  // ── Fetch Alerts (for report inclusion) ────────────────────────────────────

  const fetchAlerts = useCallback(async () => {
    setLoadingAlerts(true);
    try {
      const res = await alertsApi.list();
      setAlerts(res.data);
    } catch {
      toast.error('Failed to load alert choices.');
    } finally {
      setLoadingAlerts(false);
    }
  }, [toast]);

  const handleOpenGenerateModal = () => {
    setSummary('');
    setSelectedAlertIds([]);
    setIncludeAll(true);
    setModalOpen(true);
    void fetchAlerts();
  };

  // ── Toggle Alert Selection ──────────────────────────────────────────────────

  const handleToggleAlert = (id: number) => {
    setSelectedAlertIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // ── Generate Report ─────────────────────────────────────────────────────────

  const handleGenerate = async () => {
    if (!includeAll && selectedAlertIds.length === 0) {
      toast.error('Please select at least one alert to include, or select "Include all alerts".');
      return;
    }

    setGenerating(true);
    try {
      const alertIds = includeAll ? [] : selectedAlertIds; // Empty array means all alerts in backend API
      const res = await reportsApi.generate({
        alert_ids: alertIds,
        summary: summary.trim(),
      });
      toast.success('PDF report generated successfully.');
      setModalOpen(false);
      void fetchReports();
      if (res.data.report_url) await downloadReport(res.data.report_url.split('/').pop() ?? 'report.pdf');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to generate report.';
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  };

  const downloadReport = async (filename: string) => {
    try {
      const response = await reportsApi.download(filename);
      const url = URL.createObjectURL(response.data as Blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      toast.error('Could not download the report. Please sign in again and retry.');
    }
  };

  // ── Pagination ──────────────────────────────────────────────────────────────

  const totalPages = Math.max(1, Math.ceil(reports.length / PAGE_SIZE));
  const paginatedReports = useMemo(() => {
    const startIdx = (page - 1) * PAGE_SIZE;
    return reports.slice(startIdx, startIdx + PAGE_SIZE);
  }, [reports, page]);

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-start justify-between">
        <PageHeader
          title="Incident Reports"
          description="Generate and download audit-ready PDF reports of SOC incidents"
        />
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void fetchReports()}
            loading={loading}
            leftIcon={<RefreshCw size={14} />}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus size={15} />}
            onClick={handleOpenGenerateModal}
          >
            Generate Report
          </Button>
        </div>
      </div>

      {/* Main Grid */}
      {loading ? (
        <Card className="flex items-center justify-center min-h-[400px]">
          <Spinner size="xl" label="Loading reports…" />
        </Card>
      ) : error ? (
        <Card className="flex flex-col items-center justify-center min-h-[400px] text-center border-soc-danger/30">
          <AlertTriangle className="text-soc-danger mb-4" size={48} />
          <h3 className="text-h3 text-white font-semibold mb-2">Error Loading Reports</h3>
          <p className="text-body text-soc-muted mb-6 max-w-sm">{error}</p>
          <Button variant="secondary" onClick={() => void fetchReports()}>Try Again</Button>
        </Card>
      ) : reports.length === 0 ? (
        <Card>
          <EmptyState
            variant="reports"
            action={
              <Button variant="primary" leftIcon={<Plus size={15} />} onClick={handleOpenGenerateModal}>
                Generate First Report
              </Button>
            }
          />
        </Card>
      ) : (
        <Card padding="none">
          <Table>
            <TableHead>
              <TableRow>
                <TableTh>Filename</TableTh>
                <TableTh>Size</TableTh>
                <TableTh>Generated At</TableTh>
                <TableTh className="text-right">Actions</TableTh>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedReports.map((report) => (
                <TableRow key={report.filename}>
                  <TableTd className="font-semibold flex items-center gap-2">
                    <FileText size={16} className="text-soc-primary" />
                    <span className="truncate max-w-xs">{report.filename}</span>
                  </TableTd>
                  <TableTd className="text-soc-muted text-caption">
                    <span className="flex items-center gap-1.5">
                      <HardDrive size={12} className="text-soc-subtle" />
                      {report.size_bytes < 1024
                        ? `${report.size_bytes} B`
                        : `${(report.size_bytes / 1024).toFixed(1)} KB`}
                    </span>
                  </TableTd>
                  <TableTd className="text-soc-muted text-caption">
                    <span className="flex items-center gap-1.5">
                      <Calendar size={12} className="text-soc-subtle" />
                      {formatTimestamp(report.created_at)}
                    </span>
                  </TableTd>
                  <TableTd className="text-right">
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<Download size={14} />}
                      onClick={() => void downloadReport(report.filename)}
                    >
                      Download PDF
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
              totalItems={reports.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </div>
        </Card>
      )}

      {/* Generate report modal */}
      <Modal open={modalOpen} onOpenChange={setModalOpen}>
        <ModalContent size="lg" className="max-h-[85vh] flex flex-col">
          <ModalHeader
            title="Generate Security Report"
            description="Provide audit context and select threat alerts to bundle into a formal PDF report."
          />

          <div className="flex-1 overflow-y-auto pr-1 py-1 space-y-5">
            {/* Executive Summary */}
            <Field id="rep-summary" label="Executive Summary Notes" required>
              <Textarea
                id="rep-summary"
                rows={3}
                placeholder="Summarize the core findings, state overall firewall health, and investigator conclusion details…"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </Field>

            {/* Inclusions Toggle */}
            <div className="flex items-center justify-between p-3 bg-soc-surface border border-soc-border rounded-xl">
              <div>
                <p className="text-caption font-semibold text-white">Include All Alerts</p>
                <p className="text-xs text-soc-muted mt-0.5">
                  Includes all threats detected in the database.
                </p>
              </div>
              <input
                type="checkbox"
                checked={includeAll}
                onChange={(e) => setIncludeAll(e.target.checked)}
                className="w-4 h-4 rounded text-soc-primary focus:ring-soc-primary bg-soc-bg border-soc-border"
                aria-label="Include all alerts"
              />
            </div>

            {/* Custom alert checklist */}
            {!includeAll && (
              <div className="space-y-3">
                <Label htmlFor="alert-selector">Select Alerts to Include</Label>
                {loadingAlerts ? (
                  <div className="flex items-center justify-center p-6 bg-soc-surface border border-soc-border rounded-xl">
                    <Spinner size="sm" label="Fetching alerts…" />
                  </div>
                ) : alerts.length === 0 ? (
                  <div className="p-6 bg-soc-surface border border-soc-border rounded-xl text-center text-caption text-soc-muted">
                    No alerts in database to choose from.
                  </div>
                ) : (
                  <div
                    id="alert-selector"
                    className="border border-soc-border rounded-xl divide-y divide-soc-border bg-soc-surface max-h-48 overflow-y-auto"
                  >
                    {alerts.map((a) => {
                      const isSelected = selectedAlertIds.includes(a.id);
                      return (
                        <div
                          key={a.id}
                          onClick={() => handleToggleAlert(a.id)}
                          className="flex items-center gap-3 px-4 py-3 hover:bg-soc-border/20 cursor-pointer transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}} // handled by click on parent div
                            className="w-4 h-4 rounded text-soc-primary focus:ring-soc-primary bg-soc-bg border-soc-border"
                            aria-label={`Include alert: ${a.threat_name}`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-caption font-semibold text-white truncate">
                              {a.threat_name}
                            </p>
                            <p className="text-xs text-soc-muted truncate">
                              {a.source} · {formatTimestamp(a.detected_at)}
                            </p>
                          </div>
                          <SeverityBadge severity={a.severity} showDot={false} />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          <ModalFooter className="flex-shrink-0">
            <Button variant="ghost" onClick={() => setModalOpen(false)} disabled={generating}>
              Cancel
            </Button>
            <Button
              variant="primary"
              leftIcon={<Plus size={15} />}
              onClick={() => void handleGenerate()}
              loading={generating}
            >
              Generate PDF
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
};

export default ReportsPage;
