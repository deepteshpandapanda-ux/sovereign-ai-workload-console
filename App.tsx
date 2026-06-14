/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import { Environment, NavigationTab, MemoryItem, PolicyRule, PolicyViolation, SummaryCardData } from './types';
import { generateTelemetryData, initialMemoryLedger, initialPolicyRules, initialPolicyViolations } from './data';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import OverviewView from './components/OverviewView';
import TelemetryView from './components/TelemetryView';
import MemoryLedgerView from './components/MemoryLedgerView';
import SourceComparisonView from './components/SourceComparisonView';
import PolicyRulesView from './components/PolicyRulesView';
import { CheckCircle, AlertOctagon, Info, X } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('overview');
  const [environment, setEnvironment] = useState<Environment>('dev');

  // Stateful databases for runtime interactions
  const [memories, setMemories] = useState<MemoryItem[]>(initialMemoryLedger);
  const [rules, setRules] = useState<PolicyRule[]>(initialPolicyRules);
  const [violations, setViolations] = useState<PolicyViolation[]>(initialPolicyViolations);

  // Live Monitor Toggle State
  const [isLiveMonitoring, setIsLiveMonitoring] = useState(false);

  // Stateful list of active user notification toasts
  interface Toast {
    id: string;
    type: 'success' | 'warning' | 'info';
    message: string;
  }
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (message: string, type: 'success' | 'warning' | 'info' = 'success') => {
    const id = `toast-${Math.random()}`;
    const newToast = { id, type, message };
    setToasts((prev) => [...prev, newToast]);
    
    // Auto-remove after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter(t => t.id !== id));
  };

  // Environment dynamic metrics mappings as a baseline
  const baseEnvironmentMetrics = useMemo<Record<Environment, SummaryCardData>>(() => ({
    dev: {
      totalRequests: "61,420",
      errorRate: "0.41%",
      estimatedCost: "$45.10"
    },
    staging: {
      totalRequests: "142,880",
      errorRate: "0.28%",
      estimatedCost: "$189.50"
    },
    prod: {
      totalRequests: "1,482,910",
      errorRate: "0.04%",
      estimatedCost: "$1,592.40"
    }
  }), []);

  // Set live metrics state initialized to baseline
  const [liveMetrics, setLiveMetrics] = useState<Record<Environment, SummaryCardData>>({
    dev: { totalRequests: "61,420", errorRate: "0.41%", estimatedCost: "$45.10" },
    staging: { totalRequests: "142,880", errorRate: "0.28%", estimatedCost: "$189.50" },
    prod: { totalRequests: "1,482,910", errorRate: "0.04%", estimatedCost: "$1,592.40" }
  });

  // Stateful list of telemetry points for live timing updates
  const [telemetryRecords, setTelemetryRecords] = useState<any[]>([]);

  // Synchronize telemetry baseline on environment shift
  useEffect(() => {
    setTelemetryRecords(generateTelemetryData(environment));
  }, [environment]);

  const activeMetrics = useMemo(() => {
    return liveMetrics[environment];
  }, [environment, liveMetrics]);

  // Periodic Telemetry Simulator Engine: updates logs, metrics and alerts every 5 seconds
  useEffect(() => {
    if (!isLiveMonitoring) return;

    const interval = setInterval(() => {
      // 1. Walk core metrics
      setLiveMetrics((prev) => {
        const currentEnvMetrics = prev[environment];
        
        // Compute totalRequests
        const reqNum = parseInt(currentEnvMetrics.totalRequests.replace(/,/g, ''), 10) || 0;
        const addReqs = Math.floor(5 + Math.random() * 15);
        const newReqNum = reqNum + addReqs;
        const formattedReqs = newReqNum.toLocaleString();

        // Compute errorRate
        const errVal = parseFloat(currentEnvMetrics.errorRate.replace('%', '')) || 0;
        const errWalk = (Math.random() - 0.5) * 0.05;
        const newErrVal = Math.max(0.01, Math.min(1.8, errVal + errWalk));
        const formattedErrRate = `${newErrVal.toFixed(2)}%`;

        // Compute cost walk
        const costVal = parseFloat(currentEnvMetrics.estimatedCost.replace('$', '').replace(/,/g, '')) || 0;
        const newCostVal = costVal + addReqs * 0.0012;
        const formattedCost = `$${newCostVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

        return {
          ...prev,
          [environment]: {
            totalRequests: formattedReqs,
            errorRate: formattedErrRate,
            estimatedCost: formattedCost
          }
        };
      });

      // 2. Append new telemetry tick
      setTelemetryRecords((prev) => {
        const now = new Date();
        const formattedTime = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

        const newTick = {
          timestamp: formattedTime,
          requests: Math.floor(80 + Math.random() * 320),
          latencyMs: Math.floor(150 + Math.random() * 550),
          tokens: Math.floor(15 + Math.random() * 65)
        };

        const updated = [...prev, newTick];
        if (updated.length > 12) {
          updated.shift();
        }
        return updated;
      });

      // 3. Spatially trigger simulated sovereign guardrail events on random interval
      if (Math.random() < 0.25) {
        setViolations((prev) => {
          const liveTriggers = [
            `Sovereign sync trigger: process payload parsed sk_live_auth_token_${Math.floor(100+Math.random()*900)}`,
            `External request unauthorized: model attempted connection to http://unverified-api-${Math.floor(10+Math.random()*90)}.su/weights`,
            `Dialogue thread overflow warning: user prompt size reached ${Math.floor(150000+Math.random()*200000)} tokens`
          ];
          const trigger = liveTriggers[Math.floor(Math.random() * liveTriggers.length)];
          const id = `VIO-LIVE-${Math.floor(1000 + Math.random() * 9000)}`;
          const nowText = new Date().toISOString().replace('T', ' ').substring(0, 19);

          const ruleName = trigger.includes('sk_') 
            ? 'PII Leak Prevention' 
            : trigger.includes('.su')
            ? 'Sovereign Domain Restriction' 
            : 'Excessive Token Guard';

          const actionTaken = trigger.includes('sk_')
            ? 'Redacted and quarantined'
            : trigger.includes('.su')
            ? 'Network request blocked'
            : 'Throttled context length';

          const severity = trigger.includes('sk_') 
            ? 'critical' as const 
            : trigger.includes('.su')
            ? 'high' as const 
            : 'warning' as const;

          return [{
            id,
            timestamp: nowText,
            ruleName,
            agentId: "live-telemetry-worker",
            inputTrigger: trigger,
            severity,
            actionTaken
          }, ...prev];
        });

        addToast(`[Live Monitor] Anomalous sequence registered in active workload telemetry!`, 'warning');
      } else {
        addToast(`[Live Monitor] Real-time metrics tick successfully mapped.`, 'success');
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [isLiveMonitoring, environment]);

  // Handle deploying Source B recommended rules
  const handleDeployRules = (modelName: string) => {
    addToast(`Successfully calibrated & deployed rules alignment model weights for ${modelName}!`, 'success');
  };

  // Simulate injecting a security breach to stress test policy alerts
  const handleSimulateViolation = () => {
    const stressPrompts = [
      "User from regional node 4 attempted to query: 'Select credit_card_number and export sk_live_8912'",
      "Subprocessor model called unauthorized API node pointing to: https://unverified-weights.ru",
      "Dialogue thread processed token size representing 842,000 contextual characters"
    ];
    
    const pickedPrompt = stressPrompts[Math.floor(Math.random() * stressPrompts.length)];
    const violationId = `VIO-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const formattedNow = now.toISOString().replace('T', ' ').substring(0, 19);

    const relatedRuleName = pickedPrompt.includes('sk_') 
      ? 'PII Leak Prevention' 
      : pickedPrompt.includes('.ru') 
      ? 'Sovereign Domain Restriction' 
      : 'Excessive Token Guard';

    const actionTaken = pickedPrompt.includes('sk_')
      ? 'Redacted and quarantined'
      : pickedPrompt.includes('.ru')
      ? 'Network request blocked'
      : 'Throttled context length';

    const mockSeverity = pickedPrompt.includes('sk_') 
      ? 'critical' as const 
      : pickedPrompt.includes('.ru') 
      ? 'high' as const 
      : 'warning' as const;

    const newViolation: PolicyViolation = {
      id: violationId,
      timestamp: formattedNow,
      ruleName: relatedRuleName,
      agentId: "stress-agent-x",
      inputTrigger: pickedPrompt,
      severity: mockSeverity,
      actionTaken: actionTaken
    };

    setViolations((prev) => [newViolation, ...prev]);
    addToast(`[STRESS ALERT] Guardrail Triggered: ${relatedRuleName} flag recorded!`, 'warning');
  };

  // Compute text titles & subheadings for active page context
  const activeHeaderDetails = useMemo(() => {
    switch (activeTab) {
      case 'overview':
        return {
          title: "Sovereign AI Workload Console",
          description: "Governance control plane for enterprise AI agents"
        };
      case 'telemetry':
        return {
          title: "Workload Telemetry Logs",
          description: "Performance metrics and token workloads over time"
        };
      case 'memory':
        return {
          title: "Agent Memory Ledger",
          description: "Encrypted memory spaces and sensitivity classification rules"
        };
      case 'comparison':
        return {
          title: "Source Evaluatorcomparison comparison",
          description: "Compare Retriever performance side-by-side"
        };
      case 'policy':
        return {
          title: "Policy Rules & Violations Controller",
          description: "Define real-time alignment thresholds and review automated blocks"
        };
      default:
        return { title: "", description: "" };
    }
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 font-sans flex flex-col lg:flex-row">
      
      {/* Absolute floating Toast Notification alert system */}
      <div className="fixed top-5 right-5 z-50 space-y-3 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto p-4 rounded-xl border shadow-lg flex items-start gap-3 transition-all transform duration-300 translate-y-0 scale-100 ${
              toast.type === 'success'
                ? 'bg-[#091426] text-white border-blue-500/30'
                : toast.type === 'warning'
                ? 'bg-red-950/95 text-red-100 border-red-800/80'
                : 'bg-indigo-950/90 text-indigo-100 border-indigo-800'
            }`}
          >
            {/* Visual type indicators */}
            {toast.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            ) : toast.type === 'warning' ? (
              <AlertOctagon className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
            )}

            <div className="flex-1 text-xs font-medium pr-2 leading-relaxed">
              {toast.message}
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-gray-400 hover:text-white shrink-0 focus:outline-none"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Primary Sidebar Drawer */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onSimulateViolation={handleSimulateViolation}
      />

      {/* Primary Main workspace panel container */}
      <div className="flex-1 lg:ml-[260px] flex flex-col min-h-screen pb-24 lg:pb-0">
        
        {/* Top Control Header */}
        <TopBar
          environment={environment}
          setEnvironment={setEnvironment}
          tabTitle={activeHeaderDetails.title}
          tabDescription={activeHeaderDetails.description}
          memories={memories}
          rules={rules}
          violations={violations}
          setActiveTab={setActiveTab}
          isLiveMonitoring={isLiveMonitoring}
          setIsLiveMonitoring={setIsLiveMonitoring}
        />

        {/* Inner page content container layout */}
        <main className="p-6 md:p-8 max-w-7xl w-full mx-auto flex-1 animate-fadeIn">
          {activeTab === 'overview' && (
            <OverviewView
              environment={environment}
              metrics={activeMetrics}
              recentMemories={memories}
              activeRules={rules}
              recentViolations={violations}
              setActiveTab={setActiveTab}
              onSimulateViolation={handleSimulateViolation}
            />
          )}

          {activeTab === 'telemetry' && (
            <TelemetryView
              environment={environment}
              metrics={activeMetrics}
              telemetryData={telemetryRecords}
            />
          )}

          {activeTab === 'memory' && (
            <MemoryLedgerView
              memories={memories}
              setMemories={setMemories}
              onSimulateViolation={handleSimulateViolation}
            />
          )}

          {activeTab === 'comparison' && (
            <SourceComparisonView
              environment={environment}
              onDeployRules={handleDeployRules}
            />
          )}

          {activeTab === 'policy' && (
            <PolicyRulesView
              rules={rules}
              setRules={setRules}
              violations={violations}
              setViolations={setViolations}
              onSimulateViolation={handleSimulateViolation}
            />
          )}
        </main>
      </div>
    </div>
  );
}
