/**
 * Core TypeScript type definitions for the CyberCCTV SOC platform.
 * These mirror the exact database schema and API response contracts.
 * Do not add or remove fields without corresponding backend changes.
 */

// ─── Auth Types ──────────────────────────────────────────────────────────────

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'Admin' | 'User';
  created_at?: string;
}

export interface AuthLoginResponse {
  token: string;
  user: User;
}

// ─── Log Types ───────────────────────────────────────────────────────────────

export type LogType = 'auth' | 'web' | 'windows' | 'custom';

export interface ParsedLogData {
  ip?: string;
  user?: string;
  method?: string;
  url?: string;
  status?: string;
  bytes?: string;
  hostname?: string;
  service?: string;
  pid?: string;
  message?: string;
  raw_text?: string;
  columns?: string[];
}

export interface LogEvent {
  id: number;
  timestamp: string;
  source: string;
  log_type: LogType;
  raw_log: string;
  parsed_data: ParsedLogData;
  status: 'Processed' | 'Failed';
}

export interface LogUploadResponse {
  message: string;
  total_processed: number;
  threats_detected: number;
}

// ─── Alert Types ─────────────────────────────────────────────────────────────

export type SeverityLevel = 'Info' | 'Low' | 'Medium' | 'High' | 'Critical';
export type AlertStatus = 'New' | 'Acknowledged' | 'Resolved';

export interface IncidentInfo {
  id: number | null;
  description: string | null;
  resolution: string | null;
  assigned_to: number | null;
  assignee_name: string | null;
}

export interface Alert {
  id: number;
  event_id: number;
  threat_name: string;
  severity: SeverityLevel;
  status: AlertStatus;
  detected_at: string;
  raw_log: string;
  source: string;
  log_type: LogType;
  parsed_data: ParsedLogData;
  incident: IncidentInfo;
}

export interface AlertPatchPayload {
  status?: AlertStatus;
  severity?: SeverityLevel;
  description?: string;
  resolution?: string;
  assigned_to?: number | null;
}

// ─── Detection Rule Types ─────────────────────────────────────────────────────

export interface DetectionRule {
  id: number;
  rule_name: string;
  pattern: string;
  severity: SeverityLevel;
  enabled: boolean;
}

export interface CreateRulePayload {
  rule_name: string;
  pattern: string;
  severity: SeverityLevel;
  enabled?: boolean;
}

// ─── Report Types ─────────────────────────────────────────────────────────────

export interface Report {
  filename: string;
  size_bytes: number;
  created_at: string;
  download_url: string;
}

export interface GenerateReportPayload {
  alert_ids: number[];
  summary?: string;
}

export interface GenerateReportResponse {
  message: string;
  report_url: string;
}

// ─── API Error Types ──────────────────────────────────────────────────────────

export interface ApiError {
  message: string;
}
