/**
 * UploadLogsPage — log file ingestion with drag & drop.
 *
 * Flow:
 *   1. Drop zone / file browse  (.log, .txt, .csv only)
 *   2. File preview panel (name, size, type)
 *   3. Upload progress bar
 *   4. Processing terminal stream (simulated line output)
 *   5. Ingestion summary card (parsed count, threats detected)
 *
 * Calls POST /api/logs/upload with multipart/form-data.
 */
import React, { useState, useRef, useCallback, useId } from 'react';
import {
  UploadCloud, FileText, File, X, CheckCircle2,
  AlertTriangle, Terminal, RefreshCw, ShieldAlert,
} from 'lucide-react';
import { Card, Button, Spinner } from '@/components/ui';
import { logsApi } from '@/api/services';
import { cn } from '@/lib/utils';
import type { LogUploadResponse } from '@/types';

// ─── Accepted file types ──────────────────────────────────────────────────────

const ACCEPTED_TYPES = ['.log', '.txt', '.csv'];
const ACCEPT_MIME    = 'text/plain,text/csv,application/octet-stream,.log,.txt,.csv';
const MAX_SIZE_MB    = 50;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function isAccepted(file: File): boolean {
  return ACCEPTED_TYPES.some(
    (ext) => file.name.toLowerCase().endsWith(ext) || file.type.startsWith('text/')
  );
}

// ─── Upload states ────────────────────────────────────────────────────────────

type UploadState = 'idle' | 'uploading' | 'processing' | 'done' | 'error';

// ─── TerminalLine ─────────────────────────────────────────────────────────────

const TerminalLine: React.FC<{ text: string; type?: 'info' | 'warn' | 'success' | 'error' }> = ({
  text, type = 'info',
}) => (
  <div className={cn(
    'flex items-start gap-2 font-mono text-xs leading-relaxed',
    type === 'info'    && 'text-soc-muted',
    type === 'warn'    && 'text-soc-warning',
    type === 'success' && 'text-soc-success',
    type === 'error'   && 'text-soc-danger',
  )}>
    <span className="flex-shrink-0 select-none text-soc-border">›</span>
    <span>{text}</span>
  </div>
);

// ─── Page ─────────────────────────────────────────────────────────────────────

const UploadLogsPage: React.FC = () => {
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile]           = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError]   = useState('');
  const [state, setState]           = useState<UploadState>('idle');
  const [progress, setProgress]     = useState(0);
  const [termLines, setTermLines]   = useState<{ text: string; type: 'info' | 'warn' | 'success' | 'error' }[]>([]);
  const [result, setResult]         = useState<LogUploadResponse | null>(null);
  const [apiError, setApiError]     = useState('');

  // ── File selection ──────────────────────────────────────────────────────────

  const selectFile = useCallback((f: File) => {
    setFileError('');
    setResult(null);
    setApiError('');
    setTermLines([]);
    setState('idle');

    if (!isAccepted(f)) {
      setFileError(`Unsupported file type. Accepted: ${ACCEPTED_TYPES.join(', ')}`);
      return;
    }
    if (f.size > MAX_SIZE_MB * 1024 * 1024) {
      setFileError(`File too large. Maximum size is ${MAX_SIZE_MB} MB.`);
      return;
    }
    setFile(f);
  }, []);

  // ── Drag & drop ─────────────────────────────────────────────────────────────

  function onDragOver(e: React.DragEvent) { e.preventDefault(); setIsDragging(true); }
  function onDragLeave() { setIsDragging(false); }
  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) selectFile(f);
  }

  function onFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) selectFile(f);
    e.target.value = '';
  }

  // ── Upload ──────────────────────────────────────────────────────────────────

  async function handleUpload() {
    if (!file) return;
    setState('uploading');
    setProgress(0);
    setTermLines([]);
    setApiError('');

    // Simulate upload progress
    const progressInterval = setInterval(() => {
      setProgress((p) => {
        if (p >= 90) { clearInterval(progressInterval); return p; }
        return p + Math.random() * 15;
      });
    }, 120);

    try {
      // Transition to processing state mid-way
      await new Promise((r) => setTimeout(r, 600));
      setState('processing');

      // Simulate terminal output
      const lines: typeof termLines = [
        { text: `Opening file: ${file.name}`, type: 'info' },
        { text: `File size: ${formatBytes(file.size)}`, type: 'info' },
        { text: 'Detecting log format…', type: 'info' },
      ];
      for (const line of lines) {
        await new Promise((r) => setTimeout(r, 200));
        setTermLines((prev) => [...prev, line]);
      }

      const res = await logsApi.upload(file);
      clearInterval(progressInterval);
      setProgress(100);

      const { total_processed, threats_detected } = res.data;

      // Final terminal lines
      const finalLines: typeof termLines = [
        { text: `Parsing complete.`,                             type: 'info'    },
        { text: `Lines processed: ${total_processed}`,          type: 'info'    },
        threats_detected > 0
          ? { text: `⚠ Threats detected: ${threats_detected}`, type: 'warn'    }
          : { text: `✓ No threats detected.`,                   type: 'success' },
        { text: 'Done.',                                         type: 'success' },
      ];
      for (const line of finalLines) {
        await new Promise((r) => setTimeout(r, 180));
        setTermLines((prev) => [...prev, line]);
      }

      setResult(res.data);
      setState('done');
    } catch (err: unknown) {
      clearInterval(progressInterval);
      setProgress(0);
      const msg =
        (err as { response?: { data?: { message?: string } } })
          ?.response?.data?.message ?? 'Upload failed. Please try again.';
      setApiError(msg);
      setTermLines((prev) => [...prev, { text: `Error: ${msg}`, type: 'error' }]);
      setState('error');
    }
  }

  function reset() {
    setFile(null);
    setState('idle');
    setProgress(0);
    setTermLines([]);
    setResult(null);
    setApiError('');
    setFileError('');
  }

  const isUploading = state === 'uploading' || state === 'processing';

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      {/* Page header */}
      <div className="mb-2">
        <h2 className="text-h2 text-white font-semibold">Upload Logs</h2>
        <p className="text-body text-soc-muted mt-1">
          Upload a log file to begin threat detection and analysis
        </p>
      </div>

      {/* ── Drop Zone ────────────────────────────────────────────────────────── */}
      {!file && (
        <div
          role="region"
          aria-label="File drop zone"
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            'relative flex flex-col items-center justify-center',
            'border-2 border-dashed rounded-2xl',
            'p-16 cursor-pointer text-center',
            'transition-all duration-200 ease-default',
            isDragging
              ? 'border-soc-primary bg-soc-primary/5 scale-[1.01]'
              : 'border-soc-border bg-soc-card hover:border-soc-primary/50 hover:bg-soc-elevated'
          )}
        >
          <input
            ref={fileInputRef}
            id={fileInputId}
            type="file"
            accept={ACCEPT_MIME}
            onChange={onFileInput}
            className="sr-only"
            aria-label="Choose log file"
          />

          {/* Icon */}
          <div className={cn(
            'w-20 h-20 rounded-2xl flex items-center justify-center mb-6 transition-all duration-200',
            isDragging ? 'bg-soc-primary/20' : 'bg-soc-border/30'
          )}>
            <UploadCloud
              size={36}
              className={cn('transition-colors duration-200', isDragging ? 'text-soc-primary' : 'text-soc-muted')}
              aria-hidden="true"
            />
          </div>

          <h3 className="text-h3 text-white font-semibold mb-2">
            {isDragging ? 'Release to upload' : 'Drop your log file here'}
          </h3>
          <p className="text-body text-soc-muted mb-4">
            or <span className="text-soc-primary font-semibold">browse to choose a file</span>
          </p>

          <div className="flex items-center gap-3">
            {ACCEPTED_TYPES.map((ext) => (
              <span key={ext} className="px-2.5 py-1 bg-soc-surface border border-soc-border rounded text-xs text-soc-muted font-mono">
                {ext}
              </span>
            ))}
            <span className="text-xs text-soc-subtle">Max {MAX_SIZE_MB} MB</span>
          </div>

          {/* File error */}
          {fileError && (
            <div className="mt-4 flex items-center gap-2 text-soc-danger text-caption">
              <AlertTriangle size={14} aria-hidden="true" />
              {fileError}
            </div>
          )}
        </div>
      )}

      {/* ── File Preview ──────────────────────────────────────────────────────── */}
      {file && (
        <Card padding="md">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              {/* File icon */}
              <div className="w-12 h-12 rounded-xl bg-soc-primary/10 flex items-center justify-center flex-shrink-0">
                <FileText size={22} className="text-soc-primary" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-body font-semibold text-white truncate">{file.name}</p>
                <p className="text-caption text-soc-muted">
                  {formatBytes(file.size)} · {file.type || 'text/plain'} · {ACCEPTED_TYPES.find((e) => file.name.endsWith(e)) ?? '.log'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-shrink-0">
              {state === 'done' ? (
                <Button variant="secondary" size="sm" leftIcon={<RefreshCw size={14} />} onClick={reset}>
                  Upload Another
                </Button>
              ) : (
                <>
                  <Button variant="ghost" size="sm" leftIcon={<X size={14} />} onClick={reset} disabled={isUploading}>
                    Remove
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<UploadCloud size={15} />}
                    onClick={() => void handleUpload()}
                    loading={isUploading}
                    disabled={isUploading}
                  >
                    {isUploading ? 'Processing…' : 'Start Analysis'}
                  </Button>
                </>
              )}
            </div>
          </div>

          {/* Progress bar */}
          {(state === 'uploading' || state === 'processing') && (
            <div className="mt-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-caption text-soc-muted">
                  {state === 'uploading' ? 'Uploading…' : 'Running detection engine…'}
                </span>
                <span className="text-caption font-semibold text-white">{Math.round(progress)}%</span>
              </div>
              <div className="h-2 bg-soc-surface rounded-full overflow-hidden">
                <div
                  className="h-full bg-soc-primary rounded-full transition-all duration-200"
                  style={{ width: `${progress}%` }}
                  role="progressbar"
                  aria-valuenow={Math.round(progress)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Upload progress"
                />
              </div>
            </div>
          )}
        </Card>
      )}

      {/* ── Terminal Output ───────────────────────────────────────────────────── */}
      {termLines.length > 0 && (
        <Card padding="none">
          {/* Terminal header */}
          <div className="flex items-center gap-3 px-5 py-3 border-b border-soc-border">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-soc-danger" />
              <span className="w-3 h-3 rounded-full bg-soc-warning" />
              <span className="w-3 h-3 rounded-full bg-soc-success" />
            </div>
            <div className="flex items-center gap-2 text-caption text-soc-muted">
              <Terminal size={14} aria-hidden="true" />
              Detection Engine Output
            </div>
            {isUploading && <Spinner size="sm" className="ml-auto" />}
          </div>

          {/* Lines */}
          <div
            className="bg-soc-surface p-5 font-mono space-y-1.5 max-h-64 overflow-y-auto rounded-b-xl"
            role="log"
            aria-live="polite"
            aria-label="Processing output"
          >
            <TerminalLine text={`$ cybercctv analyze "${file?.name ?? ''}"`} />
            {termLines.map((line, i) => (
              <TerminalLine key={i} text={line.text} type={line.type} />
            ))}
            {isUploading && (
              <div className="flex items-center gap-2 text-soc-muted text-xs font-mono">
                <span className="animate-pulse">█</span>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* ── Results Summary ───────────────────────────────────────────────────── */}
      {state === 'done' && result && (
        <Card variant="elevated" padding="md">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-soc-success/10 flex items-center justify-center">
              <CheckCircle2 size={22} className="text-soc-success" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-h3 text-white font-semibold">Analysis Complete</h3>
              <p className="text-caption text-soc-muted">File processed successfully</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-soc-surface rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-white mb-1">
                {result.total_processed.toLocaleString()}
              </p>
              <p className="text-caption text-soc-muted">Lines Parsed</p>
            </div>
            <div className={cn(
              'rounded-xl p-4 text-center',
              result.threats_detected > 0 ? 'bg-soc-danger/10 border border-soc-danger/20' : 'bg-soc-surface'
            )}>
              <p className={cn('text-3xl font-bold mb-1',
                result.threats_detected > 0 ? 'text-soc-danger' : 'text-soc-success')}>
                {result.threats_detected}
              </p>
              <p className="text-caption text-soc-muted">Threats Found</p>
            </div>
            <div className="bg-soc-surface rounded-xl p-4 text-center">
              <p className="text-3xl font-bold text-white mb-1">
                {result.total_processed > 0
                  ? ((result.threats_detected / result.total_processed) * 100).toFixed(1)
                  : '0.0'}%
              </p>
              <p className="text-caption text-soc-muted">Threat Rate</p>
            </div>
          </div>

          {result.threats_detected > 0 && (
            <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-soc-warning/10 border border-soc-warning/20">
              <ShieldAlert size={16} className="text-soc-warning flex-shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-caption text-soc-warning">
                <span className="font-semibold">{result.threats_detected} new alert{result.threats_detected !== 1 ? 's' : ''}</span>{' '}
                have been generated and are ready for review in the Alerts dashboard.
              </p>
            </div>
          )}
        </Card>
      )}

      {/* API error state */}
      {state === 'error' && apiError && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-soc-danger/10 border border-soc-danger/30">
          <File size={16} className="text-soc-danger flex-shrink-0" />
          <p className="text-caption text-soc-danger">{apiError}</p>
          <Button variant="ghost" size="sm" onClick={reset} className="ml-auto">
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
};

export default UploadLogsPage;
