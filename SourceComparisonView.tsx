/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ShieldCheck, ShieldAlert, AlertCircle, RefreshCw, CheckCircle2, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import { PolicyRule, PolicyViolation } from '../types';

interface PolicyRulesViewProps {
  rules: PolicyRule[];
  setRules: (updated: PolicyRule[]) => void;
  violations: PolicyViolation[];
  setViolations: (updated: PolicyViolation[]) => void;
  onSimulateViolation: () => void;
}

export default function PolicyRulesView({
  rules,
  setRules,
  violations,
  setViolations,
  onSimulateViolation
}: PolicyRulesViewProps) {
  const [activeTab, setActiveTab] = useState<'rules' | 'violations'>('rules');

  const handleToggleRuleStatus = (ruleId: string) => {
    const updated = rules.map((r) => {
      if (r.id === ruleId) {
        return {
          ...r,
          status: r.status === 'active' ? ('suspended' as const) : ('active' as const)
        };
      }
      return r;
    });
    setRules(updated);
  };

  const handleClearViolations = () => {
    if (window.confirm("Are you sure you want to clear the logs database?")) {
      setViolations([]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and statistics */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-150 pb-4">
        <div>
          <h2 className="font-sans font-bold text-base text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-slate-700" />
            <span>Governance Guardrails & Rules</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Define active prompt filters, sensitive weights shielding patterns, and network routing rules.</p>
        </div>

        {/* View toggles segment */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
          <button
            onClick={() => setActiveTab('rules')}
            className={`text-xs px-4 py-2 rounded-lg font-semibold transition-all ${
              activeTab === 'rules'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Policy Rules ({rules.length})
          </button>
          <button
            onClick={() => setActiveTab('violations')}
            className={`text-xs px-4 py-2 rounded-lg font-semibold transition-all ${
              activeTab === 'violations'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-955'
            }`}
          >
            Violations Log ({violations.length})
          </button>
        </div>
      </div>

      {/* Rules list */}
      {activeTab === 'rules' && (
        <div className="space-y-6">
          {/* Rules grid */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {rules.map((rule) => {
              const isActive = rule.status === 'active';
              return (
                <div
                  key={rule.id}
                  className={`bg-white border p-5 rounded-2xl shadow-sm transition-all flex flex-col justify-between gap-4 ${
                    isActive ? 'border-slate-200' : 'border-slate-200 opacity-65 bg-slate-50/70'
                  }`}
                >
                  <div className="space-y-3">
                    {/* ID + Status bar */}
                    <div className="flex justify-between items-center">
                      <span className="font-mono text-[11px] font-bold text-slate-400">{rule.id}</span>
                      
                      <button
                        onClick={() => handleToggleRuleStatus(rule.id)}
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded border transition-colors ${
                          isActive
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-slate-200 text-slate-600 border-slate-300'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
                        <span>{isActive ? 'Active' : 'Suspended'}</span>
                      </button>
                    </div>

                    {/* Rule Header */}
                    <div>
                      <h4 className="font-sans font-bold text-sm text-slate-900">{rule.name}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">Sovereign routing trigger condition</p>
                    </div>

                    {/* Code Syntax Condition block */}
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-150">
                      <div className="text-[9px] uppercase tracking-wider font-mono font-bold text-slate-400 mb-1">Condition Expression</div>
                      <code className="font-mono text-xs text-blue-900 block overflow-x-auto whitespace-nowrap py-0.5 font-semibold">
                        {rule.condition}
                      </code>
                    </div>

                    {/* Action Block */}
                    <div className="text-xs text-slate-600 flex items-center gap-1.5 bg-slate-100 p-2.5 rounded-lg border border-slate-150">
                      <span className="font-bold text-slate-500 font-sans uppercase text-[10px]">Guard Action:</span>
                      <span className="font-semibold text-slate-800 font-sans">{rule.action}</span>
                    </div>
                  </div>

                  {/* Toggle Rule interactive controllers */}
                  <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                    <span className="text-[11px] text-slate-400 font-sans font-medium">Click toggle to adjust status:</span>
                    <button
                      onClick={() => handleToggleRuleStatus(rule.id)}
                      className="text-slate-500 hover:text-slate-900 transition-colors"
                    >
                      {isActive ? (
                        <ToggleRight className="w-8 h-8 text-indigo-800" />
                      ) : (
                        <ToggleLeft className="w-8 h-8 text-slate-400" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick simulator controller */}
          <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center md:text-left">
              <h4 className="font-sans font-bold text-sm text-slate-900 flex items-center justify-center md:justify-start gap-1.5">
                <AlertCircle className="w-4 h-4 text-slate-500" />
                <span>Enterprise Guardrails Simulation Panel</span>
              </h4>
              <p className="text-xs text-slate-500 max-w-xl">
                Test active rules of the server. Instantly emit a simulated credential exposure event or a domain leak event to check the automated defense logs.
              </p>
            </div>
            
            <button
              onClick={onSimulateViolation}
              className="bg-[#091426] hover:bg-slate-800 text-white font-sans font-semibold text-xs px-4 py-2.5 rounded-lg transition-all shadow-sm focus:outline-none"
            >
              Trigger Policy Stress Test
            </button>
          </div>
        </div>
      )}

      {/* Violations Log segment */}
      {activeTab === 'violations' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
            <div>
              <h3 className="font-sans font-bold text-sm text-slate-900">Incident Violations Database</h3>
              <p className="text-[11px] text-slate-500">Chronological history of blocked activities and sensitive queries</p>
            </div>

            <button
              onClick={handleClearViolations}
              disabled={violations.length === 0}
              className="text-xs text-slate-400 hover:text-red-650 font-sans font-semibold flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-200 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear Log Database</span>
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="px-6 py-4 font-mono w-[110px]">ID</th>
                    <th className="px-4 py-4 w-[140px]">Rule Triggered</th>
                    <th className="px-4 py-4 w-[160px]">Trigger Target / Context</th>
                    <th className="px-4 py-4 w-[110px] font-mono">Agent ID</th>
                    <th className="px-4 py-4 w-[120px]">Severity</th>
                    <th className="px-4 py-4">Sovereign Action</th>
                    <th className="px-6 py-4 font-mono w-[140px]">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150">
                  {violations.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-10 text-center text-xs text-slate-400 font-sans">
                        No policy violations recorded. All agent pipelines clean.
                      </td>
                    </tr>
                  ) : (
                    violations.map((vio) => (
                      <tr key={vio.id} className="hover:bg-slate-50/50 text-xs transition-colors">
                        {/* ID */}
                        <td className="px-6 py-4 font-mono font-bold text-slate-900">{vio.id}</td>

                        {/* Rule Name */}
                        <td className="px-4 py-4 font-sans font-bold text-slate-800">{vio.ruleName}</td>

                        {/* Input Trigger */}
                        <td className="px-4 py-4 text-slate-600 font-sans max-w-[200px] leading-relaxed">
                          <div className="line-clamp-2" title={vio.inputTrigger}>
                            {vio.inputTrigger}
                          </div>
                        </td>

                        {/* Agent ID */}
                        <td className="px-4 py-4 font-mono text-slate-500">{vio.agentId}</td>

                        {/* Severity */}
                        <td className="px-4 py-4">
                          <span className={`inline-flex items-center gap-1 font-mono text-[9px] font-extrabold px-2 py-0.5 rounded uppercase ${
                            vio.severity === 'critical'
                              ? 'bg-red-50 text-red-700 border border-red-200 font-bold'
                              : vio.severity === 'high'
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-blue-50 text-blue-700 border border-blue-200'
                          }`}>
                            {vio.severity}
                          </span>
                        </td>

                        {/* Sovereign Action */}
                        <td className="px-4 py-4">
                          <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded text-[10px] font-semibold text-slate-850">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                            <span>{vio.actionTaken}</span>
                          </span>
                        </td>

                        {/* Timestamp */}
                        <td className="px-6 py-4 font-mono text-slate-400 text-[11px] whitespace-nowrap">{vio.timestamp}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
