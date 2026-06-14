/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Environment = 'dev' | 'staging' | 'prod';

export type NavigationTab = 'overview' | 'telemetry' | 'memory' | 'comparison' | 'policy';

export interface TelemetryPoint {
  timestamp: string;
  requests: number;
  latencyMs: number;
  tokens: number;
}

export interface SummaryCardData {
  totalRequests: string;
  errorRate: string;
  estimatedCost: string;
}

export type MemoryType = 'user profile' | 'document' | 'log';
export type SensitivityLevel = 'low' | 'medium' | 'high';

export interface MemoryItem {
  id: string;
  type: MemoryType;
  sensitivity: SensitivityLevel;
  content: string;
  createdAt: string;
  expiresAt: string;
}

export interface PolicyRule {
  id: string;
  name: string;
  condition: string;
  action: string;
  status: 'active' | 'suspended';
}

export interface PolicyViolation {
  id: string;
  timestamp: string;
  ruleName: string;
  agentId: string;
  inputTrigger: string;
  severity: 'critical' | 'high' | 'warning';
  actionTaken: string;
}

export interface ComparisonModel {
  name: string;
  version: string;
  confidence: number;
  latency: string;
  tokens: number;
  source: string;
  response: string;
}

export interface QueryComparison {
  id: string;
  prompt: string;
  modelAlpha: ComparisonModel;
  modelBeta: ComparisonModel;
}
