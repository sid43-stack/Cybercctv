/**
 * ComponentGallery — DEV ONLY visual QA page.
 * Renders every component variant side-by-side for design consistency review.
 * Excluded from production builds via conditional import in App.tsx.
 *
 * Access at: /gallery (only in development mode)
 */
import React, { useState } from 'react';
import {
  Button, Card, CardHeader, Input, Field, Select, Switch,
  SeverityBadge, StatusBadge, Skeleton, SkeletonCard, SkeletonStatCard,
  EmptyState, Pagination, SearchBar, FilterChip, FilterBar, Spinner,
  StatCard, AlertCard, Tooltip, TooltipProvider,
  Table, TableHead, TableBody, TableRow, TableTh, TableTd,
  Modal, ModalTrigger, ModalContent, ModalHeader, ModalFooter,
  Drawer, DrawerTrigger, DrawerContent, DrawerFooter,
  ToastProvider, useToast,
} from '@/components/ui';
import { LineChart, DoughnutChart, BarChart } from '@/components/charts/ChartWrapper';
import {
  ShieldAlert, FileText, Activity, AlertTriangle,
  Plus, Download, Trash2, Settings, Eye,
} from 'lucide-react';
import type { Alert } from '@/types';
import { CHART_COLORS } from '@/constants';

// ─── Section wrapper ──────────────────────────────────────────────────────────

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="mb-16">
    <div className="flex items-center gap-4 mb-6">
      <h2 className="text-h2 text-white font-semibold whitespace-nowrap">{title}</h2>
      <div className="flex-1 h-px bg-soc-border" />
    </div>
    {children}
  </section>
);

const Row: React.FC<{ children: React.ReactNode; wrap?: boolean }> = ({ children, wrap = true }) => (
  <div className={`flex items-center gap-4 ${wrap ? 'flex-wrap' : ''}`}>{children}</div>
);

// ─── Mock data ────────────────────────────────────────────────────────────────

const mockAlert: Alert = {
  id: 1,
  event_id: 1,
  threat_name: 'SSH Brute Force',
  severity: 'High',
  status: 'New',
  detected_at: new Date().toISOString(),
  raw_log: 'Failed password for root from 192.168.1.100 port 22 ssh2',
  source: '192.168.1.100',
  log_type: 'auth',
  parsed_data: {},
  incident: { id: null, description: null, resolution: null, assigned_to: null, assignee_name: null },
};

// ─── Inner component (needs Toast context) ────────────────────────────────────

const GalleryInner: React.FC = () => {
  const toast = useToast();
  const [searchVal, setSearchVal] = useState('');
  const [selectVal, setSelectVal] = useState('');
  const [switchVal, setSwitchVal] = useState(true);
  const [page, setPage] = useState(1);
  const [activeFilters] = useState([
    { key: 'severity', label: 'Severity', value: 'Critical' },
    { key: 'status',   label: 'Status',   value: 'New' },
  ]);

  return (
    <div className="min-h-screen bg-soc-bg px-10 py-12 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-12 pb-8 border-b border-soc-border">
        <p className="text-xs font-semibold uppercase tracking-widest text-soc-primary mb-2">
          DEV ONLY — Component Gallery
        </p>
        <h1 className="text-h1 text-white font-bold">CyberCCTV Design System</h1>
        <p className="text-body text-soc-muted mt-2">
          Visual QA reference for all components. Not included in production builds.
        </p>
      </div>

      {/* ── Buttons ── */}
      <Section title="Buttons">
        <div className="space-y-4">
          <Row>
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
          </Row>
          <Row>
            <Button size="sm" leftIcon={<Plus size={14} />}>Small</Button>
            <Button size="md" leftIcon={<Download size={16} />}>Medium</Button>
            <Button size="lg" leftIcon={<Settings size={18} />}>Large</Button>
            <Button loading>Loading…</Button>
            <Button disabled>Disabled</Button>
          </Row>
        </div>
      </Section>

      {/* ── Badges ── */}
      <Section title="Badges">
        <div className="space-y-4">
          <Row>
            <SeverityBadge severity="Info" />
            <SeverityBadge severity="Low" />
            <SeverityBadge severity="Medium" />
            <SeverityBadge severity="High" />
            <SeverityBadge severity="Critical" />
          </Row>
          <Row>
            <StatusBadge status="New" />
            <StatusBadge status="Acknowledged" />
            <StatusBadge status="Resolved" />
          </Row>
        </div>
      </Section>

      {/* ── Cards ── */}
      <Section title="Cards">
        <div className="grid grid-cols-3 gap-4">
          <Card variant="default" padding="md">
            <CardHeader title="Default Card" description="Standard surface" />
            <p className="text-body text-soc-muted">Card body content goes here.</p>
          </Card>
          <Card variant="elevated" padding="md">
            <CardHeader title="Elevated Card" description="Higher elevation" />
            <p className="text-body text-soc-muted">For active or highlighted sections.</p>
          </Card>
          <Card variant="default" padding="md" interactive>
            <CardHeader title="Interactive Card" description="Hover to see effect" />
            <p className="text-body text-soc-muted">Clickable cards for navigation.</p>
          </Card>
        </div>
      </Section>

      {/* ── Stat Cards ── */}
      <Section title="Stat Cards">
        <div className="grid grid-cols-4 gap-4">
          <StatCard label="Total Alerts" value="1,284" icon={ShieldAlert} accent="danger"
            trend={{ direction: 'up', label: '+24' }} />
          <StatCard label="Resolved" value="947" icon={FileText} accent="success"
            trend={{ direction: 'up', label: '+12' }} />
          <StatCard label="Active Incidents" value="12" icon={AlertTriangle} accent="warning"
            trend={{ direction: 'down', label: '-3' }} />
          <StatCard label="Log Events" value="98.4K" icon={Activity} accent="primary"
            trend={{ direction: 'neutral', label: 'same' }} />
        </div>
      </Section>

      {/* ── Alert Cards ── */}
      <Section title="Alert Cards">
        <div className="grid grid-cols-2 gap-4">
          <AlertCard alert={mockAlert} onClick={() => {}} />
          <AlertCard alert={{ ...mockAlert, severity: 'Critical', threat_name: 'SQL Injection', status: 'Acknowledged' }} onClick={() => {}} />
          <AlertCard alert={{ ...mockAlert, severity: 'Medium', threat_name: 'Port Scan', status: 'Resolved' }} compact />
          <AlertCard alert={{ ...mockAlert, severity: 'Low', threat_name: 'Failed Login', status: 'New' }} compact />
        </div>
      </Section>

      {/* ── Form Controls ── */}
      <Section title="Form Controls">
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-4">
            <Field id="email" label="Email Address" required>
              <Input id="email" type="email" placeholder="analyst@soc.internal" />
            </Field>
            <Field id="err-input" label="With Error" required error="This field is required.">
              <Input id="err-input" placeholder="Enter value" error="This field is required." />
            </Field>
            <Field id="search-gal" label="Search Bar">
              <SearchBar id="search-gal" value={searchVal} onChange={setSearchVal} placeholder="Search threats…" />
            </Field>
          </div>
          <div className="space-y-4">
            <Field id="severity-select" label="Severity">
              <Select
                id="severity-select"
                value={selectVal}
                onValueChange={setSelectVal}
                options={[
                  { value: 'Critical', label: 'Critical' },
                  { value: 'High', label: 'High' },
                  { value: 'Medium', label: 'Medium' },
                  { value: 'Low', label: 'Low' },
                  { value: 'Info', label: 'Info' },
                ]}
                placeholder="Select severity"
              />
            </Field>
            <div className="space-y-3">
              <Switch checked={switchVal} onCheckedChange={setSwitchVal}
                label="Enable detection rule" description="Rule will be applied to all incoming logs" />
              <Switch checked={false} onCheckedChange={() => {}}
                label="Disabled switch" disabled />
            </div>
          </div>
        </div>
      </Section>

      {/* ── Filter Bar ── */}
      <Section title="Filter Bar">
        <FilterBar filters={activeFilters} onRemove={() => {}} onClearAll={() => {}} />
        <div className="flex gap-2 mt-4">
          <FilterChip label="Status" value="New" onRemove={() => {}} />
          <FilterChip label="Log Type" value="auth" onRemove={() => {}} />
        </div>
      </Section>

      {/* ── Table ── */}
      <Section title="Table">
        <Card padding="none">
          <Table>
            <TableHead>
              <TableRow>
                <TableTh sortable sortDirection="asc">ID</TableTh>
                <TableTh>Threat</TableTh>
                <TableTh>Severity</TableTh>
                <TableTh>Status</TableTh>
                <TableTh sortable sortDirection="none">Detected At</TableTh>
                <TableTh>Actions</TableTh>
              </TableRow>
            </TableHead>
            <TableBody>
              {(['High', 'Critical', 'Medium'] as const).map((sev, i) => (
                <TableRow key={i} clickable>
                  <TableTd className="text-soc-muted font-mono text-xs">#{String(i + 1).padStart(4, '0')}</TableTd>
                  <TableTd className="font-semibold">SSH Brute Force</TableTd>
                  <TableTd><SeverityBadge severity={sev} /></TableTd>
                  <TableTd><StatusBadge status="New" /></TableTd>
                  <TableTd className="text-soc-muted text-caption">Jul 28 2025, 7:30 PM</TableTd>
                  <TableTd>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="ghost" leftIcon={<Eye size={14} />}>View</Button>
                      <Button size="sm" variant="ghost" leftIcon={<Trash2 size={14} />}>Delete</Button>
                    </div>
                  </TableTd>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </Section>

      {/* ── Pagination ── */}
      <Section title="Pagination">
        <Card padding="md">
          <Pagination page={page} totalPages={12} totalItems={240} pageSize={20} onPageChange={setPage} />
        </Card>
      </Section>

      {/* ── Skeleton Loaders ── */}
      <Section title="Skeleton Loaders">
        <div className="grid grid-cols-3 gap-4">
          <SkeletonCard />
          <SkeletonStatCard />
          <div className="space-y-3 pt-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </div>
      </Section>

      {/* ── Empty States ── */}
      <Section title="Empty States">
        <div className="grid grid-cols-3 gap-4">
          {(['alerts', 'logs', 'reports'] as const).map((v) => (
            <Card key={v} padding="none">
              <EmptyState variant={v} />
            </Card>
          ))}
        </div>
      </Section>

      {/* ── Charts ── */}
      <Section title="Charts">
        <div className="grid grid-cols-2 gap-6">
          <Card padding="md">
            <CardHeader title="Threat Timeline" />
            <LineChart
              labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
              datasets={[{
                label: 'Alerts',
                data: [12, 19, 8, 25, 14, 7, 22],
                borderColor: CHART_COLORS.danger,
                backgroundColor: `${CHART_COLORS.danger}20`,
                fill: true,
              }]}
            />
          </Card>
          <Card padding="md">
            <CardHeader title="Severity Distribution" />
            <DoughnutChart
              labels={['Info', 'Low', 'Medium', 'High', 'Critical']}
              data={[5, 12, 28, 35, 20]}
            />
          </Card>
        </div>
        <div className="mt-6">
          <Card padding="md">
            <CardHeader title="Top Source IPs" />
            <BarChart
              horizontal
              labels={['192.168.1.1', '10.0.0.5', '172.16.0.2', '192.168.1.100', '10.0.0.12']}
              datasets={[{
                label: 'Attacks',
                data: [45, 38, 29, 21, 17],
                backgroundColor: `${CHART_COLORS.primary}CC`,
                borderColor: CHART_COLORS.primary,
                borderWidth: 1,
              }]}
              height={220}
            />
          </Card>
        </div>
      </Section>

      {/* ── Spinners ── */}
      <Section title="Loading Spinners">
        <Row>
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
          <Spinner size="xl" />
        </Row>
      </Section>

      {/* ── Tooltips ── */}
      <Section title="Tooltips">
        <TooltipProvider>
          <Row>
            <Tooltip content="This is a tooltip" side="top">
              <Button variant="secondary">Hover me (top)</Button>
            </Tooltip>
            <Tooltip content="Right-side tooltip" side="right">
              <Button variant="secondary">Hover me (right)</Button>
            </Tooltip>
          </Row>
        </TooltipProvider>
      </Section>

      {/* ── Modals ── */}
      <Section title="Modal & Drawer">
        <Row>
          <Modal>
            <ModalTrigger asChild>
              <Button variant="primary">Open Modal</Button>
            </ModalTrigger>
            <ModalContent size="md">
              <ModalHeader title="Confirm Action" description="This action cannot be undone. Please review the details." />
              <p className="text-body text-soc-muted">
                You are about to delete alert #0001. All associated incident records will also be removed.
              </p>
              <ModalFooter>
                <Button variant="ghost">Cancel</Button>
                <Button variant="danger" leftIcon={<Trash2 size={16} />}>Delete Alert</Button>
              </ModalFooter>
            </ModalContent>
          </Modal>

          <Drawer>
            <DrawerTrigger asChild>
              <Button variant="secondary">Open Drawer</Button>
            </DrawerTrigger>
            <DrawerContent title="Alert Details" description="Full information for alert #0001">
              <div className="space-y-4">
                <AlertCard alert={mockAlert} />
                <p className="text-body text-soc-muted">
                  Full log context, parsed data, and investigation tools would appear here.
                </p>
              </div>
              <DrawerFooter>
                <Button variant="ghost">Dismiss</Button>
                <Button variant="primary">Acknowledge</Button>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        </Row>
      </Section>

      {/* ── Toasts ── */}
      <Section title="Toast Notifications">
        <Row>
          <Button variant="primary" onClick={() => toast.success('Alert successfully acknowledged.')}>Success Toast</Button>
          <Button variant="danger" onClick={() => toast.error('Failed to connect to API.')}>Error Toast</Button>
          <Button variant="secondary" onClick={() => toast.warning('High threat level detected.')}>Warning Toast</Button>
          <Button variant="ghost" onClick={() => toast.info('New log file received.')}>Info Toast</Button>
        </Row>
      </Section>
    </div>
  );
};

// ─── Wrapped with providers ───────────────────────────────────────────────────

const ComponentGallery: React.FC = () => (
  <ToastProvider>
    <GalleryInner />
  </ToastProvider>
);

export default ComponentGallery;
