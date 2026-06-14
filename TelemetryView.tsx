/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowRight, Activity, ShieldCheck, Database, Scale, ShieldAlert, Cpu } from 'lucide-react';
import { Environment, MemoryItem, PolicyRule, PolicyViolation, SummaryCardData } from '../types';

interface OverviewViewProps {
  environment: Environment;
  metrics: SummaryCardData;
  recentMemories: MemoryItem[];
  activeRules: PolicyRule[];
  recentViolations: PolicyViolation[];
  setActiveTab: (tab: any) => void;
  onSimulateViolation: () => void;
}

export default function OverviewView({
  environment,
  metrics,
  recentMemories,
  activeRules,
  recentViolations,
  setActiveTab,
  onSimulateViolation
}: OverviewViewProps) {
  // Compute some quick statistics
  const activeRulesCount = activeRules.filter(r => r.status === 'active').length;
  const criticalViolationsCount = recentViolations.filter(v => v.severity === 'critical').length;

  return (
    <div className="space-y-6">
      {/* Welcome & Global Diagnostics Banner */}
      <div className="bg-gradient-to-r from-[#091426] via-[#10203d] to-[#091426] text-white p-6 rounded-2xl border border-slate-800 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden">
        {/* Abstract design elements to match Modern Enterprise theme */}
        <div className="absolute right-0 top-0 opacity-10 pointer-events-none transform translate-x-12 -translate-y-12">
          <div className="w-80 h-80 rounded-full border-8 border-blue-400"></div>
        </div>
        <div className="absolute left-1/3 -bottom-10 opacity-5 pointer-events-none">
          <div className="w-48 h-48 bg-blue-500 rounded-full filter blur-xl"></div>
        </div>

        <div className="z-10">
          <h2 className="font-sans font-bold text-lg md:text-xl text-gray-100 flex items-center gap-2">
            <span>Sovereign Command Console</span>
            <span className="bg-blue-500/20 text-blue-300 text-[11px] font-mono px-2 py-0.5 rounded border border-blue-500/30 font-medium capitalize">
              {environment} Environment
            </span>
          </h2>
          <p className="text-xs text-gray-300 mt-1 max-w-xl leading-relaxed">
            Real-time sovereign AI governance dashboard. Monitoring enterprise data paths, memory persistence TTL rules, policy adherence, and model performance margins.
          </p>
        </div>

        <div className="z-10 flex gap-2">
          <button
            onClick={() => setActiveTab('comparison')}
            className="bg-white hover:bg-slate-100 text-slate-900 font-sans font-medium text-xs px-4  py-2.5 rounded-lg border border-slate-200 transition-all flex items-center gap-2"
          >
            Run Evaluator
            <ArrowRight className="w-4 h-4 text-slate-600" />
          </button>
          <button
            onClick={onSimulateViolation}
            className="bg-red-650 hover:bg-red-600 text-white font-sans font-medium text-xs px-4 py-2.5 rounded-lg shadow-sm border border-red-550 transition-all"
          >
            Stress Test Policies
          </button>
        </div>
      </div>

      {/* Metrics Row (SaaS Summary Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Total Requests Card */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-sans font-semibold tracking-wider uppercase">Total Requests (24h)</span>
            <div className="bg-blue-50 p-2 rounded-xl border border-blue-100">
              <Activity className="w-4 h-4 text-blue-600" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-sans font-black text-slate-900 tracking-tight">{metrics.totalRequests}</span>
            <span className="text-emerald-600 text-xs font-semibold ml-2 font-mono">↑ 12.4%</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-sans">Active tokens processing normal load thresholds.</p>
        </div>

        {/* Error Rate Card */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-sans font-semibold tracking-wider uppercase">System Error Rate</span>
            <div className="bg-red-50 p-2 rounded-xl border border-red-100">
              <ShieldAlert className="w-4 h-4 text-red-600" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-sans font-black text-slate-900 tracking-tight">{metrics.errorRate}</span>
            <span className="text-emerald-600 text-xs font-semibold ml-2 font-mono">↓ 0.2%</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-sans">Policy blocks represent 95% of recorded faults.</p>
        </div>

        {/* Estimated Cost Card */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-center text-slate-500">
            <span className="text-xs font-sans font-semibold tracking-wider uppercase">24h Estimated Cost</span>
            <div className="bg-teal-50 p-2 rounded-xl border border-teal-100">
              <Database className="w-4 h-4 text-teal-600" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-sans font-black text-slate-900 tracking-tight">{metrics.estimatedCost}</span>
            <span className="text-slate-500 text-xs font-semibold ml-2 font-mono">USD</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-sans">Calculated based on local weighted enterprise token scales.</p>
        </div>
      </div>

      {/* Main Grid: Split column */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left Column: Memory & Guardrails (spanning 2 columns) */}
        <div className="xl:col-span-2 space-y-6">
          {/* Section 1: Memory Ledger Preview */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 bg-slate-50/50 border-b border-slate-200 flex justify-between items-center">
              <div>
                <h3 className="font-sans font-bold text-sm text-slate-900 flex items-center gap-2">
                  <Database className="w-4 h-4 text-slate-500" />
                  <span>Memory Ledger Preview</span>
                </h3>
                <p className="text-[11px] text-slate-500">Enterprise user agent memory stores and sensitivity levels</p>
              </div>
              <button
                onClick={() => setActiveTab('memory')}
                className="text-xs text-blue-600 hover:text-blue-800 font-sans font-medium flex items-center gap-1"
              >
                Full Database
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="px-5 py-3 font-mono">ID</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Sensitivity</th>
                    <th className="px-4 py-3">Content Snippet</th>
                    <th className="px-5 py-3">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150">
                  {recentMemories.slice(0, 3).map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 text-xs">
                      <td className="px-5 py-3 font-mono font-bold text-slate-800">{item.id}</td>
                      <td className="px-4 py-3">
                        <span className="capitalize font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-[10px]">
                          {item.type}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 font-mono text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                          item.sensitivity === 'high'
                            ? 'bg-red-50 text-red-700 border border-red-100'
                            : item.sensitivity === 'medium'
                            ? 'bg-amber-50 text-amber-700 border border-amber-100'
                            : 'bg-green-50 text-green-700 border border-green-100'
                        }`}>
                          {item.sensitivity}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 max-w-[220px] truncate">{item.content}</td>
                      <td className="px-5 py-3 text-slate-400 font-mono text-[11px]">{item.createdAt.split(' ')[0]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 2: Source Comparison Sandbox Quick Intro */}
          <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg border border-blue-100">
                  <Scale className="w-4 h-4" />
                </div>
                <h3 className="font-sans font-bold text-sm text-slate-900">Source Performance Comparer</h3>
              </div>
              <p className="text-xs text-slate-500 max-w-lg leading-relaxed">
                Evaluating structural prompt queries on dual sovereign nodes simultaneously. Access real-time alignment scores, confidence, and output blocks side-by-side.
              </p>
            </div>
            <button
              onClick={() => setActiveTab('comparison')}
              className="bg-[#091426] hover:bg-slate-800 text-white font-sans font-semibold text-xs px-4 py-2.5 rounded-xl transition-all self-stretch md:self-auto text-center"
            >
              Open Model Evaluator
            </button>
          </div>
        </div>

        {/* Right Column: Policies and Violations Quick Feed */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full">
            <div className="px-5 py-4 bg-slate-50/50 border-b border-slate-200">
              <h3 className="font-sans font-bold text-sm text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Security Policies & Violations</span>
              </h3>
              <p className="text-[11px] text-slate-500">{activeRulesCount} guardrails active in {environment} plane</p>
            </div>

            {/* Violation warnings feed */}
            <div className="p-5 flex-1 space-y-4">
              <div className="flex justify-between items-center text-[11px] uppercase font-semibold text-slate-500 tracking-wider">
                <span>Recent Violations Log</span>
                <span className="text-red-600 bg-red-50 border border-red-100 px-1.5 py-0.5 rounded font-mono font-bold">
                  {criticalViolationsCount} Critical
                </span>
              </div>

              <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                {recentViolations.map((vio) => (
                  <div
                    key={vio.id}
                    className={`p-3 rounded-xl border text-xs space-y-1.5 transition-all ${
                      vio.severity === 'critical'
                        ? 'bg-red-50/75 border-red-200 hover:bg-red-50'
                        : vio.severity === 'high'
                        ? 'bg-amber-50/75 border-amber-200 hover:bg-amber-50'
                        : 'bg-blue-50/50 border-blue-200 hover:bg-blue-50'
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-mono font-bold text-slate-800">{vio.id}</span>
                      <span className={`px-1.5 py-0.5 rounded-[4px] uppercase text-[9px] font-mono font-bold ${
                        vio.severity === 'critical'
                          ? 'bg-red-600 text-white'
                          : vio.severity === 'high'
                          ? 'bg-amber-600 text-white'
                          : 'bg-blue-600 text-white'
                      }`}>
                        {vio.severity}
                      </span>
                    </div>
                    <div className="font-semibold text-slate-800">{vio.ruleName}</div>
                    <p className="text-slate-600 text-[11px] line-clamp-2">{vio.inputTrigger}</p>
                    <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono border-t border-dashed border-slate-200 pt-1.5">
                      <span>Action: {vio.actionTaken}</span>
                      <span>{vio.timestamp.split(' ')[1]}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200">
              <button
                onClick={() => setActiveTab('policy')}
                className="w-full bg-white hover:bg-slate-200 border border-slate-300 text-slate-700 hover:text-slate-900 rounded-lg text-xs font-sans font-semibold py-2 transition-all flex items-center justify-center gap-1.5 shadow-sm"
              >
                Configure Policy Rules
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
