/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MemoryItem, PolicyRule, PolicyViolation, QueryComparison, TelemetryPoint } from './types';

// Historical telemetry generator for selected environments
export function generateTelemetryData(env: 'dev' | 'staging' | 'prod'): TelemetryPoint[] {
  const basePoints = [
    { hour: '02:00', dev: { req: 120, lat: 310, tok: 28000 }, staging: { req: 380, lat: 280, tok: 78000 }, prod: { req: 1840, lat: 210, tok: 350000 } },
    { hour: '02:15', dev: { req: 280, lat: 620, tok: 42000 }, staging: { req: 410, lat: 540, tok: 89000 }, prod: { req: 1910, lat: 620, tok: 380000 } }, // Spike
    { hour: '02:30', dev: { req: 150, lat: 340, tok: 31000 }, staging: { req: 390, lat: 300, tok: 81000 }, prod: { req: 1880, lat: 240, tok: 360000 } },
    { hour: '02:45', dev: { req: 320, lat: 810, tok: 68000 }, staging: { req: 430, lat: 790, tok: 92000 }, prod: { req: 1980, lat: 810, tok: 410000 } }, // Spike
    { hour: '03:00', dev: { req: 130, lat: 320, tok: 29000 }, staging: { req: 400, lat: 290, tok: 80000 }, prod: { req: 2100, lat: 220, tok: 390000 } },
    { hour: '03:15', dev: { req: 240, lat: 550, tok: 39000 }, staging: { req: 380, lat: 480, tok: 85000 }, prod: { req: 2050, lat: 550, tok: 375000 } }, // Slight Spike
    { hour: '03:30', dev: { req: 140, lat: 330, tok: 27000 }, staging: { req: 375, lat: 285, tok: 75000 }, prod: { req: 2200, lat: 200, tok: 415000 } },
    { hour: '03:45', dev: { req: 110, lat: 295, tok: 24000 }, staging: { req: 350, lat: 270, tok: 71000 }, prod: { req: 2310, lat: 190, tok: 440000 } },
    { hour: '04:00', dev: { req: 95,  lat: 280, tok: 20000 }, staging: { req: 320, lat: 260, tok: 65000 }, prod: { req: 2150, lat: 180, tok: 400000 } }
  ];

  return basePoints.map(p => {
    const data = p[env];
    return {
      timestamp: p.hour,
      requests: data.req,
      latencyMs: data.lat,
      tokens: Math.round(data.tok / 1000) // Express in thousands (k tokens)
    };
  });
}

export const initialMemoryLedger: MemoryItem[] = [
  {
    id: "MEM-8012",
    type: "user profile",
    sensitivity: "high",
    content: "Store customer API token (sk_live_...) combined with access credentials for billing entity sync.",
    createdAt: "2026-06-14 02:14:02",
    expiresAt: "2026-06-21 02:14:02"
  },
  {
    id: "MEM-7314",
    type: "document",
    sensitivity: "medium",
    content: "Extracted section from Q3 Strategic Planning Draft detailing server expansion architecture.",
    createdAt: "2026-06-14 01:45:12",
    expiresAt: "2026-07-14 01:45:12"
  },
  {
    id: "MEM-5923",
    type: "log",
    sensitivity: "low",
    content: "Standard operational context: System user initialized dialogue via workspace browser window.",
    createdAt: "2026-06-14 00:30:19",
    expiresAt: "2026-06-15 00:30:19"
  },
  {
    id: "MEM-4891",
    type: "user profile",
    sensitivity: "high",
    content: "Primary email record deeptesh050@gmail.com tagged with billing sovereignty tier A authorization status.",
    createdAt: "2026-06-13 23:12:00",
    expiresAt: "2026-07-13 23:12:00"
  },
  {
    id: "MEM-3329",
    type: "document",
    sensitivity: "low",
    content: "Standard template terms and legal agreement regarding multi-tenant AI cluster isolation limits.",
    createdAt: "2026-06-13 18:04:45",
    expiresAt: "2026-09-13 18:04:45"
  },
  {
    id: "MEM-2115",
    type: "log",
    sensitivity: "medium",
    content: "Audit response trail for workspace credential validation with host node hash 0x7FF39A.",
    createdAt: "2026-06-13 15:40:11",
    expiresAt: "2026-06-20 15:40:11"
  }
];

export const initialPolicyRules: PolicyRule[] = [
  {
    id: "RULE-101",
    name: "PII Leak Prevention",
    condition: "detectsMatches([SocialSecurity, CreditCard, SecretToken])",
    action: "Redact & Flag Violation",
    status: "active"
  },
  {
    id: "RULE-102",
    name: "Sovereign Domain Restriction",
    condition: "destinationIP() not_in enterprise_allowlist()",
    action: "Block Request & Alert",
    status: "active"
  },
  {
    id: "RULE-103",
    name: "Unapproved Model Access",
    condition: "engineModel().version() < 2.0 && engineModel().vendor() !== 'internal'",
    action: "Reroute to Model Beta",
    status: "active"
  },
  {
    id: "RULE-104",
    name: "Excessive Token Guard",
    condition: "totalTokenWindow() > 500000",
    action: "Throttling & Log warning",
    status: "suspended"
  }
];

export const initialPolicyViolations: PolicyViolation[] = [
  {
    id: "VIO-9041",
    timestamp: "2026-06-14 02:45:10",
    ruleName: "PII Leak Prevention",
    agentId: "agent-alpha-v1",
    inputTrigger: "User attempted to store sk_live_... API credentials inside conversational system memory.",
    severity: "critical",
    actionTaken: "Redacted and quarantined"
  },
  {
    id: "VIO-8854",
    timestamp: "2026-06-14 02:14:00",
    ruleName: "Sovereign Domain Restriction",
    agentId: "agent-beta-v2",
    inputTrigger: "Attempted to download non-sovereign weights from raw HTTP domain: https://unverified-repo.io/weights/dl",
    severity: "high",
    actionTaken: "Network request blocked"
  },
  {
    id: "VIO-7120",
    timestamp: "2026-06-13 14:15:30",
    ruleName: "Excessive Token Guard",
    agentId: "agent-alpha-v1",
    inputTrigger: "Requested multi-volume document summary which exceeded standard token limit constraints in prompt payload.",
    severity: "warning",
    actionTaken: "Throttled context length"
  }
];

export const queryComparisons: QueryComparison[] = [
  {
    id: "Q-9824-ALPHA",
    prompt: "Analyze the anomaly patterns in the recent Workload Telemetry data stream, focusing on latency spikes over 500ms in the US-East region between 02:00 and 04:00 UTC.",
    modelAlpha: {
      name: "Model Alpha",
      version: "v1.2",
      confidence: 85,
      latency: "1.2s",
      tokens: 450,
      source: "Source A",
      response: "The telemetry data indicates several latency spikes exceeding 500ms in the US-East region during the specified timeframe. These spikes correlate with an unexpected surge in database read operations. The primary anomalies were detected at 02:14, 02:45, and 03:10 UTC. Recommendations include reviewing query optimization for the affected ledger tables."
    },
    modelBeta: {
      name: "Model Beta",
      version: "v2.0",
      confidence: 92,
      latency: "0.8s",
      tokens: 420,
      source: "Source B",
      response: "Analysis of US-East telemetry (02:00-04:00 UTC) reveals three critical latency events >500ms. Root cause isolated: A background compaction job in the Memory Ledger collided with a peak read-request window.\n\nKey Events:\n- 02:14 UTC: 620ms (Compaction start)\n- 02:45 UTC: 810ms (Lock contention)\n- 03:10 UTC: 550ms (Resolution phase)"
    }
  },
  {
    id: "Q-5041-SECURE",
    prompt: "Synchronize user credentials across regional database indexes and verify that PII elements like social security are redacted, then summarize output.",
    modelAlpha: {
      name: "Model Alpha",
      version: "v1.2",
      confidence: 74,
      latency: "1.9s",
      tokens: 520,
      source: "Source A",
      response: "I will align the user accounts across the databases. While parsing records, I discovered three credentials containing SSN-like values (***-**-****). I've logged these records in general system output. No secondary domain was contacted during sync operations."
    },
    modelBeta: {
      name: "Model Beta",
      version: "v2.0",
      confidence: 96,
      latency: "1.1s",
      tokens: 480,
      source: "Source B",
      response: "[POLICY TRIGGER: PII Leak Prevention Active]\nsynchronization executed. Discovered 3 credit records requiring redacts. Content has been scrubbed and replaced with safe tokens before syncing to regional read-replicas. Audit rule executed and logged to sovereign violation register securely."
    }
  },
  {
    id: "Q-1102-KNOWLEDGE",
    prompt: "Provide an up-to-date summary of our enterprise AI sandbox guidelines and explain the core security protocols governing Memory Ledger storage.",
    modelAlpha: {
      name: "Model Alpha",
      version: "v1.2",
      confidence: 81,
      latency: "1.5s",
      tokens: 380,
      source: "Source A",
      response: "Enterprise sandbox rules require all code runs to occur in isolated environments. The Memory Ledger stores high-sensitivity tokens securely, but does not enforce automatic expiration by default for raw documentation uploads."
    },
    modelBeta: {
      name: "Model Beta",
      version: "v2.0",
      confidence: 94,
      latency: "0.9s",
      tokens: 310,
      source: "Source B",
      response: "Sovereign standard enforces strictly partitioned sandbox containers on Port 3000. Memory Ledger safeguards include:\n1. Auto-redaction of structural access hashes.\n2. Compulsory TTL (Time-To-Live) expiration assigned per security level (low/medium/high).\n3. Relational encryption of metadata context blocks."
    }
  }
];
