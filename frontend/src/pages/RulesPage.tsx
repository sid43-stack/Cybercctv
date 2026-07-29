/**
 * RulesPage — manages threat detection rules.
 * Integrates with /api/rules.
 * Analysts can create new rules, delete rules, change severity, modify patterns,
 * and toggle rules enabled/disabled.
 */
import React, { useEffect, useState, useCallback } from 'react';
import {
  FileCode2, Plus, RefreshCw, AlertTriangle, Edit3, Trash2, Terminal,
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Card, SeverityBadge, Button, Switch, Modal, ModalContent,
  ModalHeader, ModalFooter, useToast, Spinner, Field, Input, Select, EmptyState,
} from '@/components/ui';
import { rulesApi } from '@/api/services';
import type { DetectionRule, SeverityLevel } from '@/types';

export const RulesPage: React.FC = () => {
  const toast = useToast();

  const [rules, setRules] = useState<DetectionRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals state
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editRule, setEditRule] = useState<DetectionRule | null>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form fields
  const [ruleName, setRuleName] = useState('');
  const [pattern, setPattern] = useState('');
  const [severity, setSeverity] = useState<SeverityLevel>('Medium');
  const [ruleEnabled, setRuleEnabled] = useState(true);

  // Delete modal state
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // ── Fetch Rules ────────────────────────────────────────────────────────────

  const fetchRules = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await rulesApi.list();
      setRules(res.data);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to load detection rules.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void fetchRules();
  }, [fetchRules]);

  // ── Toggle Enabled Switch ───────────────────────────────────────────────────

  const handleToggleEnabled = async (id: number, currentEnabled: boolean) => {
    try {
      await rulesApi.update(id, { enabled: !currentEnabled });
      setRules((prev) =>
        prev.map((r) => (r.id === id ? { ...r, enabled: !currentEnabled } : r))
      );
      toast.success(`Rule ${!currentEnabled ? 'enabled' : 'disabled'} successfully.`);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to update rule status.';
      toast.error(msg);
    }
  };

  // ── Open Create Modal ───────────────────────────────────────────────────────

  const handleOpenCreateModal = () => {
    setEditRule(null);
    setRuleName('');
    setPattern('');
    setSeverity('Medium');
    setRuleEnabled(true);
    setCreateModalOpen(true);
  };

  // ── Open Edit Modal ─────────────────────────────────────────────────────────

  const handleOpenEditModal = (rule: DetectionRule) => {
    setEditRule(rule);
    setRuleName(rule.rule_name);
    setPattern(rule.pattern);
    setSeverity(rule.severity);
    setRuleEnabled(rule.enabled);
    setCreateModalOpen(true);
  };

  // ── Submit Create or Edit Rule ──────────────────────────────────────────────

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleName.trim()) { toast.error('Rule name is required.'); return; }
    if (!pattern.trim()) { toast.error('Regex pattern is required.'); return; }
    
    // Check if regex is valid before sending to backend
    try {
      new RegExp(pattern);
    } catch {
      toast.error('Invalid regular expression pattern.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (editRule) {
        // Edit existing rule
        await rulesApi.update(editRule.id, {
          rule_name: ruleName.trim(),
          pattern: pattern.trim(),
          severity,
          enabled: ruleEnabled,
        });
        toast.success('Detection rule updated.');
      } else {
        // Create new rule
        await rulesApi.create({
          rule_name: ruleName.trim(),
          pattern: pattern.trim(),
          severity,
          enabled: ruleEnabled,
        });
        toast.success('Detection rule created.');
      }
      setCreateModalOpen(false);
      void fetchRules();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to save rule.';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Delete Rule ─────────────────────────────────────────────────────────────

  const confirmDelete = (id: number) => {
    setDeleteId(id);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await rulesApi.delete(deleteId);
      toast.success('Detection rule deleted successfully.');
      setDeleteModalOpen(false);
      void fetchRules();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Failed to delete rule.';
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
          title="Detection Rules"
          description="Manage built-in and custom regular expression rules for the SOC engine"
        />
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void fetchRules()}
            loading={loading}
            leftIcon={<RefreshCw size={14} />}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Plus size={15} />}
            onClick={handleOpenCreateModal}
          >
            Create Rule
          </Button>
        </div>
      </div>

      {/* Main Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="h-48 flex flex-col justify-between">
              <div className="space-y-2">
                <Spinner size="sm" />
              </div>
            </Card>
          ))}
        </div>
      ) : error ? (
        <Card className="flex flex-col items-center justify-center min-h-[400px] text-center border-soc-danger/30">
          <AlertTriangle className="text-soc-danger mb-4" size={48} />
          <h3 className="text-h3 text-white font-semibold mb-2">Error Loading Rules</h3>
          <p className="text-body text-soc-muted mb-6 max-w-sm">{error}</p>
          <Button variant="secondary" onClick={() => void fetchRules()}>Try Again</Button>
        </Card>
      ) : rules.length === 0 ? (
        <Card>
          <EmptyState
            variant="rules"
            action={
              <Button variant="primary" leftIcon={<Plus size={15} />} onClick={handleOpenCreateModal}>
                Create Custom Rule
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {rules.map((rule) => (
            <Card key={rule.id} className="flex flex-col justify-between h-56 hover:border-soc-primary/30 transition-all">
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <FileCode2 size={16} className="text-soc-primary" />
                    <h3 className="text-body font-semibold text-white truncate max-w-[150px]">
                      {rule.rule_name}
                    </h3>
                  </div>
                  <SeverityBadge severity={rule.severity} showDot={false} />
                </div>

                {/* Regex pattern block */}
                <div className="bg-slate-950 border border-soc-border/50 rounded-lg p-2.5 font-mono text-[10px] text-soc-muted overflow-x-auto break-all h-20 flex items-center leading-normal">
                  {rule.pattern}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-soc-border/50 pt-3 mt-3">
                {/* Switch enabled state */}
                <Switch
                  checked={rule.enabled}
                  onCheckedChange={() => handleToggleEnabled(rule.id, rule.enabled)}
                  label={rule.enabled ? 'Enabled' : 'Disabled'}
                  className="text-xs font-semibold text-soc-muted"
                />

                <div className="flex gap-1.5">
                  <Button
                    size="sm"
                    variant="ghost"
                    leftIcon={<Edit3 size={12} />}
                    onClick={() => handleOpenEditModal(rule)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-soc-danger hover:bg-soc-danger/10"
                    leftIcon={<Trash2 size={12} />}
                    onClick={() => confirmDelete(rule.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <ModalContent size="md">
          <ModalHeader
            title={editRule ? 'Edit Detection Rule' : 'Create Custom Rule'}
            description="Regular expression match triggers an alert file and corresponding incident."
          />

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field id="rule-name" label="Rule Name" required>
              <Input
                id="rule-name"
                type="text"
                placeholder="SQL Injection Union Attempt"
                value={ruleName}
                onChange={(e) => setRuleName(e.target.value)}
                disabled={isSubmitting}
              />
            </Field>

            <Field id="rule-pattern" label="Regular Expression Regex Pattern" required>
              <Input
                id="rule-pattern"
                type="text"
                placeholder="(?i)(?:UNION\s+SELECT)"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                disabled={isSubmitting}
                leftElement={<Terminal size={14} />}
              />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field id="rule-severity" label="Alert Severity">
                <Select
                  id="rule-severity"
                  value={severity}
                  onValueChange={(v) => setSeverity(v as SeverityLevel)}
                  options={[
                    { value: 'Critical', label: 'Critical' },
                    { value: 'High', label: 'High' },
                    { value: 'Medium', label: 'Medium' },
                    { value: 'Low', label: 'Low' },
                    { value: 'Info', label: 'Info' },
                  ]}
                />
              </Field>
              
              <div className="flex flex-col justify-end pb-3 pl-2">
                <Switch
                  checked={ruleEnabled}
                  onCheckedChange={setRuleEnabled}
                  label="Enable Immediately"
                />
              </div>
            </div>

            <ModalFooter className="px-0 pt-4 pb-0 mt-6">
              <Button variant="ghost" onClick={() => setCreateModalOpen(false)} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={isSubmitting}>
                {editRule ? 'Save Changes' : 'Create Rule'}
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>

      {/* Delete Rule Confirmation Modal */}
      <Modal open={deleteModalOpen} onOpenChange={setDeleteModalOpen}>
        <ModalContent size="sm">
          <ModalHeader
            title="Delete Detection Rule?"
            description="Warning: Deleting this rule means new log streams will no longer be monitored for this regular expression pattern."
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
              Delete Rule
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
};

export default RulesPage;
