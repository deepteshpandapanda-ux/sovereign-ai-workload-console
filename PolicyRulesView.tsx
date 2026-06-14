/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { 
  Search, 
  Database, 
  Scale, 
  ShieldAlert, 
  CheckSquare, 
  X, 
  ExternalLink, 
  Calendar, 
  Clock, 
  ShieldCheck, 
  AlertTriangle 
} from 'lucide-react';
import { Environment, NavigationTab, MemoryItem, PolicyRule, PolicyViolation } from '../types';

interface TopBarProps {
  environment: Environment;
  setEnvironment: (env: Environment) => void;
  tabTitle: string;
  tabDescription: string;
  memories: MemoryItem[];
  rules: PolicyRule[];
  violations: PolicyViolation[];
  setActiveTab: (tab: NavigationTab) => void;
  isLiveMonitoring?: boolean;
  setIsLiveMonitoring?: (val: boolean) => void;
}

export default function TopBar({ 
  environment, 
  setEnvironment, 
  tabTitle, 
  tabDescription,
  memories,
  rules,
  violations,
  setActiveTab,
  isLiveMonitoring = false,
  setIsLiveMonitoring = () => {}
}: TopBarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<any | null>(null);
  const [itemType, setItemType] = useState<'memory' | 'policy' | 'telemetry' | null>(null);

  // AI Semantic Search State variables
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [aiSearchExplanation, setAiSearchExplanation] = useState<string | null>(null);
  const [aiMatchedIds, setAiMatchedIds] = useState<{ memories: string[], rules: string[], violations: string[] } | null>(null);

  const handleSearchQueryChange = (val: string) => {
    setSearchQuery(val);
    if (!val.trim()) {
      setAiMatchedIds(null);
      setAiSearchExplanation(null);
      setSearchError(null);
    }
  };

  const handleAISemanticSearch = async () => {
    const query = searchQuery.trim();
    if (!query) return;

    setIsSearching(true);
    setSearchError(null);
    setAiSearchExplanation(null);

    try {
      const response = await fetch('/api/semantic-search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          query,
          memories,
          rules,
          violations
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const data = await response.json();
      setAiMatchedIds({
        memories: data.matchedMemoryIds || [],
        rules: data.matchedRuleIds || [],
        violations: data.matchedViolationIds || []
      });
      setAiSearchExplanation(data.aiExplanation || 'Analyzed matching patterns within security indices.');
    } catch (err: any) {
      console.error(err);
      setSearchError(err.message || 'Error occurred querying cognitive semantic service.');
    } finally {
      setIsSearching(false);
    }
  };

  // Compute filtered search outputs dynamically
  const filteredData = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) {
      return { matchedMemories: [], matchedRules: [], matchedViolations: [] };
    }

    // Use AI Semantically matched references if they have been selected
    if (aiMatchedIds) {
      const matchedMems = memories.filter(item => aiMatchedIds.memories.includes(item.id));
      const matchedRul = rules.filter(item => aiMatchedIds.rules.includes(item.id));
      const matchedViols = violations.filter(item => aiMatchedIds.violations.includes(item.id));
      return { matchedMemories: matchedMems, matchedRules: matchedRul, matchedViolations: matchedViols };
    }

    // Default literal client substring search matching
    const matchedMemories = memories.filter(item => 
      item.id.toLowerCase().includes(query) ||
      item.type.toLowerCase().includes(query) ||
      item.sensitivity.toLowerCase().includes(query) ||
      item.content.toLowerCase().includes(query) ||
      item.createdAt.toLowerCase().includes(query)
    );

    const matchedRules = rules.filter(item => 
      item.id.toLowerCase().includes(query) ||
      item.name.toLowerCase().includes(query) ||
      item.condition.toLowerCase().includes(query) ||
      item.action.toLowerCase().includes(query) ||
      item.status.toLowerCase().includes(query)
    );

    const matchedViolations = violations.filter(item => 
      item.id.toLowerCase().includes(query) ||
      item.timestamp.toLowerCase().includes(query) ||
      item.ruleName.toLowerCase().includes(query) ||
      item.agentId.toLowerCase().includes(query) ||
      item.inputTrigger.toLowerCase().includes(query) ||
      item.severity.toLowerCase().includes(query) ||
      item.actionTaken.toLowerCase().includes(query)
    );

    return { matchedMemories, matchedRules, matchedViolations };
  }, [searchQuery, memories, rules, violations, aiMatchedIds]);

  const { matchedMemories, matchedRules, matchedViolations } = filteredData;
  const totalHits = matchedMemories.length + matchedRules.length + matchedViolations.length;

  const handleSelectItem = (item: any, type: 'memory' | 'policy' | 'telemetry') => {
    setSelectedItem(item);
    setItemType(type);
  };

  const handleDeepLinkAndCloseView = () => {
    if (!itemType) return;
    
    if (itemType === 'memory') {
      setActiveTab('memory');
    } else if (itemType === 'policy') {
      setActiveTab('policy');
    } else if (itemType === 'telemetry') {
      setActiveTab('policy'); // Violations / recent telemetry logs are shown in the Policy tab
    }
    
    // Close views
    setSelectedItem(null);
    setItemType(null);
    setSearchQuery('');
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40 w-full px-6 py-4 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 shadow-sm">
      {/* Platform Branding Title */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="w-10 h-10 bg-[#091426] text-white rounded-lg flex items-center justify-center font-bold text-lg shadow-md border border-slate-700">
          S
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-sans font-bold text-xl text-slate-900 leading-none">Sovereign AI Workload Console</h1>
            <span className="hidden lg:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-100 uppercase tracking-widest font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Secure
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">Enterprise Agent Governance & Alignment Control Plane</p>
        </div>
      </div>

      {/* Global Interactive Search Input Field */}
      <div className="relative flex-1 min-w-0 max-w-lg w-full md:mx-4 self-center">
        <div className="flex gap-2 items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              id="global-search-input"
              value={searchQuery}
              onChange={(e) => handleSearchQueryChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleAISemanticSearch();
                }
              }}
              placeholder="Search telemetry, memory content, policy rules..."
              className="w-full bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 focus:border-blue-500 rounded-xl pl-10 pr-10 py-2.5 text-xs font-medium text-slate-900 placeholder-slate-400 shadow-inner outline-none transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => handleSearchQueryChange('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                title="Clear query"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          
          <button
            id="ai-search-submit-btn"
            onClick={handleAISemanticSearch}
            disabled={!searchQuery.trim() || isSearching}
            className={`px-4 py-2.5 rounded-xl font-sans text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 shrink-0 ${
              searchQuery.trim() 
                ? 'bg-blue-600 hover:bg-blue-700 text-white hover:shadow' 
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            {isSearching ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0"></span>
                <span>Searching...</span>
              </>
            ) : (
              <>
                <Search className="w-3.5 h-3.5" />
                <span>AI Search</span>
              </>
            )}
          </button>
        </div>

        {/* Global Search Results Dropdown Overlay */}
        {searchQuery.trim().length > 0 && (
          <>
            {/* Overlay backdrop block to close search when clicking details out */}
            <div 
              className="fixed inset-0 z-40 bg-transparent" 
              onClick={() => handleSearchQueryChange('')}
            />
            
            <div className="absolute left-0 mt-2 w-full bg-white border border-slate-200 rounded-2xl shadow-2xl z-50 p-4 max-h-[450px] overflow-y-auto animate-fadeIn divide-y divide-slate-100">
              
              {/* AI Semantic Engine Explanation Panel */}
              {(isSearching || aiSearchExplanation || searchError) && (
                <div className="mb-4 p-3 bg-gradient-to-r from-blue-50/50 to-indigo-50/30 rounded-xl border border-blue-100/60 font-sans text-xs flex flex-col gap-1 mt-0.5 select-none">
                  <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-widest text-blue-700 font-sans">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-450 bg-blue-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
                    </span>
                    <span>Sovereign AI Search Engine</span>
                  </div>
                  {isSearching ? (
                    <div className="text-slate-500 font-medium flex items-center gap-2 mt-1 py-1">
                      <span className="w-3.5 h-3.5 border-2 border-blue-600/30 border-t-blue-600 rounded-full animate-spin shrink-0"></span>
                      <span>Analyzing memory, compliance logs and security indexes...</span>
                    </div>
                  ) : searchError ? (
                    <div className="text-red-650 font-bold mt-1">
                      {searchError}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-700 italic leading-relaxed mt-0.5">
                      "{aiSearchExplanation}"
                    </p>
                  )}
                </div>
              )}

              <div className="flex justify-between items-center text-[10px] font-sans font-bold uppercase tracking-wider text-slate-400 pb-2 mb-3">
                <span>Sovereign Index Matches</span>
                <span className="bg-[#091426] text-white px-2 py-0.5 rounded-full font-mono text-[9px] font-bold">
                  {totalHits} {totalHits === 1 ? 'hit' : 'hits'}
                </span>
              </div>

              {/* Memory Ledger Match Results */}
              {matchedMemories.length > 0 && (
                <div className="space-y-1.5 py-3 first:pt-0">
                  <h4 className="text-[10px] font-sans font-extrabold uppercase tracking-widest text-indigo-650 flex items-center gap-1.5 mb-1.5">
                    <Database className="w-3 h-3 text-indigo-500" />
                    <span>Memory Items ({matchedMemories.length})</span>
                  </h4>
                  {matchedMemories.slice(0, 3).map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleSelectItem(item, 'memory')}
                      className="w-full text-left p-2.5 hover:bg-indigo-50/40 rounded-xl border border-transparent hover:border-indigo-150 transition-all flex items-start gap-2.5 group"
                    >
                      <div className={`p-1.5 rounded-lg text-[9px] font-mono font-bold uppercase shrink-0 ${
                        item.sensitivity === 'high' 
                          ? 'bg-rose-50 border border-rose-100 text-rose-600' 
                          : item.sensitivity === 'medium' 
                          ? 'bg-indigo-50 border border-indigo-100 text-indigo-600' 
                          : 'bg-emerald-50 border border-emerald-100 text-emerald-600'
                      }`}>
                        {item.sensitivity}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-slate-800 flex justify-between items-center gap-2">
                          <span className="truncate capitalize">{item.type}</span>
                          <span className="text-[9px] font-mono text-slate-400 shrink-0 group-hover:text-indigo-600">{item.id}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5 leading-normal">{item.content}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Policy Rules Match Results */}
              {matchedRules.length > 0 && (
                <div className="space-y-1.5 py-3">
                  <h4 className="text-[10px] font-sans font-extrabold uppercase tracking-widest text-amber-650 flex items-center gap-1.5 mb-1.5">
                    <Scale className="w-3 h-3 text-amber-500" />
                    <span>Policy Rules ({matchedRules.length})</span>
                  </h4>
                  {matchedRules.slice(0, 3).map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleSelectItem(item, 'policy')}
                      className="w-full text-left p-2.5 hover:bg-amber-50/30 rounded-xl border border-transparent hover:border-amber-150 transition-all flex items-start gap-2.5 group"
                    >
                      <div className={`p-1.5 rounded-lg text-[9px] font-mono font-bold uppercase shrink-0 ${
                        item.status === 'active' 
                          ? 'bg-emerald-50 border border-emerald-150 text-emerald-600' 
                          : 'bg-slate-50 border border-slate-150 text-slate-500'
                      }`}>
                        {item.status}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-slate-800 flex justify-between items-center gap-2">
                          <span className="truncate">{item.name}</span>
                          <span className="text-[9px] font-mono text-slate-400 shrink-0 group-hover:text-amber-600">{item.id}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5 leading-normal">Cond: {item.condition}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Telemetry/Violations Match Results */}
              {matchedViolations.length > 0 && (
                <div className="space-y-1.5 py-3">
                  <h4 className="text-[10px] font-sans font-extrabold uppercase tracking-widest text-red-650 flex items-center gap-1.5 mb-1.5">
                    <ShieldAlert className="w-3 h-3 text-red-500" />
                    <span>Telemetry & Audit Logs ({matchedViolations.length})</span>
                  </h4>
                  {matchedViolations.slice(0, 3).map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleSelectItem(item, 'telemetry')}
                      className="w-full text-left p-2.5 hover:bg-rose-50/30 rounded-xl border border-transparent hover:border-rose-150 transition-all flex items-start gap-2.5 group"
                    >
                      <div className={`p-1.5 rounded-lg text-[9px] font-mono font-bold uppercase shrink-0 ${
                        item.severity === 'critical' 
                          ? 'bg-red-50 border border-red-100 text-red-600' 
                          : item.severity === 'high' 
                          ? 'bg-amber-50 border border-amber-100 text-amber-600' 
                          : 'bg-slate-50 border border-slate-150 text-slate-500'
                      }`}>
                        {item.severity}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-slate-800 flex justify-between items-center gap-2">
                          <span className="truncate">{item.ruleName}</span>
                          <span className="text-[9px] font-mono text-slate-400 shrink-0 group-hover:text-red-600">{item.id}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5 leading-normal">{item.inputTrigger}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Zero Hits State */}
              {totalHits === 0 && (
                <div className="py-8 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
                  <Search className="w-8 h-8 text-slate-300" />
                  <span className="text-xs font-semibold">No alignment matches found</span>
                  <span className="text-[10px] text-slate-450 leading-normal max-w-[280px] block">
                    Your query "{searchQuery}" did not align with any ledger tokens, rules, or telemetry security logs.
                  </span>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Environment Selectors & Status Badges */}
      <div className="flex items-center flex-wrap sm:flex-nowrap gap-3 shrink-0">
        
        {/* Real-time Live Monitoring Switch Toggle */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-1.5 px-3.5 shadow-sm select-none">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className={`relative flex h-2 w-2 ${isLiveMonitoring ? 'block' : 'hidden'}`}>
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            {!isLiveMonitoring && <span className="w-2 h-2 rounded-full bg-slate-300"></span>}
            <span className="text-xs font-sans font-bold tracking-tight text-slate-700">Live Monitor</span>
          </div>

          <button
            id="live-monitor-toggle-btn"
            onClick={() => setIsLiveMonitoring(!isLiveMonitoring)}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              isLiveMonitoring ? 'bg-emerald-500' : 'bg-slate-300'
            }`}
            title={isLiveMonitoring ? "Pause simulated telemetry stream" : "Start simulated telemetry stream"}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                isLiveMonitoring ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Environment Control Segmented Button */}
        <div className="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200 shadow-inner w-full sm:w-auto overflow-hidden">
          {(['dev', 'staging', 'prod'] as Environment[]).map((env) => {
            const isActive = environment === env;
            return (
              <button
                key={env}
                id={`env-select-${env}`}
                onClick={() => setEnvironment(env)}
                className={`flex-1 sm:flex-none font-sans font-medium text-xs px-4 py-2 rounded-lg transition-all capitalize ${
                  isActive
                    ? 'bg-[#091426] text-white shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                {env === 'prod' ? 'Production' : env === 'staging' ? 'Staging' : 'Development'}
              </button>
            );
          })}
        </div>

        {/* Dynamic environmental info (shows live badge for what environment is active) */}
        <div className="hidden xl:flex items-center gap-2 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl">
          <div className="text-[11px] font-mono text-slate-500 uppercase tracking-wider">Sync State:</div>
          <div className="flex items-center gap-1 bg-white px-2 py-0.5 border border-slate-200 rounded text-xs font-mono font-medium text-slate-800">
            <CheckSquare className="w-3.5 h-3.5 text-blue-500" />
            <span>Synced</span>
          </div>
        </div>
      </div>

      {/* Sovereign Detailed Inspection Slideup/Modal Screen */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          {/* Background overlay dismisser */}
          <div className="absolute inset-0" onClick={() => setSelectedItem(null)} />
          
          <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl relative w-full max-w-lg overflow-hidden z-10 animate-scaleIn">
            {/* Dynamic themed headers based on type */}
            <div className={`p-5 text-white flex justify-between items-start ${
              itemType === 'memory' 
                ? 'bg-gradient-to-r from-indigo-900 via-indigo-950 to-indigo-900' 
                : itemType === 'policy'
                ? 'bg-gradient-to-r from-amber-600 via-amber-700 to-amber-600'
                : 'bg-gradient-to-r from-red-600 via-red-900 to-red-650'
            }`}>
              <div>
                <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-white/70 mb-1">
                  {itemType === 'memory' 
                    ? 'Memory Ledger Payload' 
                    : itemType === 'policy' 
                    ? 'Governance Alignment Policy' 
                    : 'Telemetry Security Event Log'}
                </div>
                <h3 className="text-base font-sans font-bold flex items-center gap-2">
                  {itemType === 'memory' ? (
                    <Database className="w-4 h-4 text-indigo-300" />
                  ) : itemType === 'policy' ? (
                    <Scale className="w-4 h-4 text-amber-300" />
                  ) : (
                    <ShieldAlert className="w-4 h-4 text-rose-300" />
                  )}
                  {selectedItem.id}
                </h3>
              </div>
              
              <button 
                onClick={() => setSelectedItem(null)}
                className="bg-white/10 hover:bg-white/20 p-1.5 rounded-lg transition-all"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>

            {/* Modal Detail Blocks */}
            <div className="p-6 space-y-4">
              {itemType === 'memory' && (
                <div className="space-y-4">
                  <div>
                    <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-slate-400 block mb-1">MEMORIZED RECORD</span>
                    <p className="bg-slate-50 border border-slate-150 p-4 rounded-xl text-xs text-slate-800 font-sans leading-relaxed break-words shadow-inner">
                      {selectedItem.content}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150">
                      <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-slate-400 block">Sensitivity Level</span>
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold capitalize mt-1 ${
                        selectedItem.sensitivity === 'high' ? 'text-red-600 font-bold' : selectedItem.sensitivity === 'medium' ? 'text-indigo-600' : 'text-emerald-700'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          selectedItem.sensitivity === 'high' ? 'bg-red-500' : selectedItem.sensitivity === 'medium' ? 'bg-indigo-500' : 'bg-emerald-500'
                        }`}></span>
                        {selectedItem.sensitivity} Range
                      </span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150">
                      <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-slate-400 block">Asset Category</span>
                      <span className="text-xs font-extrabold text-slate-700 mt-1 block uppercase font-mono">{selectedItem.type}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150">
                      <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-slate-400 block">Commit Log Timestamp</span>
                      <span className="text-xs font-medium text-slate-600 mt-1 block">{selectedItem.createdAt}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150">
                      <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-slate-400 block">TTL Expire Limit</span>
                      <span className="text-xs font-medium text-slate-600 mt-1 block">{selectedItem.expiresAt}</span>
                    </div>
                  </div>
                </div>
              )}

              {itemType === 'policy' && (
                <div className="space-y-4">
                  <div>
                    <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-slate-400 block mb-1">Rule Name</span>
                    <p className="text-sm font-sans font-bold text-slate-900">{selectedItem.name}</p>
                  </div>

                  <div>
                    <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-slate-400 block mb-1">Trigger Condition</span>
                    <p className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-[11px] text-emerald-400 font-mono leading-relaxed break-all shadow-inner">
                      {selectedItem.condition}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150">
                      <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-slate-400 block">Mitigation Handler</span>
                      <span className="text-xs font-bold text-slate-700 mt-1 block">{selectedItem.action}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150">
                      <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-slate-400 block">State Status</span>
                      <span className={`inline-flex items-center gap-1.5 text-[10px] font-mono uppercase font-bold mt-1 h-6 ${
                        selectedItem.status === 'active' ? 'text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 rounded-md' : 'text-slate-500 bg-slate-100 border border-slate-200 px-2 rounded-md'
                      }`}>
                        {selectedItem.status}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {itemType === 'telemetry' && (
                <div className="space-y-4">
                  <div>
                    <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-slate-400 block mb-1">LOG ANOMALY CAPTURED TRIGGER</span>
                    <p className="bg-slate-50 border border-slate-150 p-4 rounded-xl text-xs text-slate-850 font-sans leading-relaxed break-words shadow-inner">
                      {selectedItem.inputTrigger}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150 col-span-2">
                      <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-slate-400 block">Automated Alignment Defense</span>
                      <span className="text-xs font-bold text-slate-900 mt-1 block text-blue-700 font-mono">{selectedItem.actionTaken}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150">
                      <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-slate-400 block">Triggered Rule Policy</span>
                      <span className="text-xs font-semibold text-slate-800 mt-1 block">{selectedItem.ruleName}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150">
                      <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-slate-400 block">Runtime Sandbox Agent ID</span>
                      <span className="text-xs font-semibold text-slate-500 mt-1 block font-mono">{selectedItem.agentId}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150">
                      <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-slate-400 block font-mono">Timestamp (UTC)</span>
                      <span className="text-xs font-medium text-slate-600 mt-1 block font-mono">{selectedItem.timestamp}</span>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-150">
                      <span className="text-[9px] font-sans font-bold uppercase tracking-wider text-slate-400 block">Severity Level</span>
                      <span className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase mt-1 ${
                        selectedItem.severity === 'critical' ? 'text-red-700 font-extrabold' : selectedItem.severity === 'high' ? 'text-amber-700 font-bold' : 'text-slate-605'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          selectedItem.severity === 'critical' ? 'bg-red-500 animate-pulse' : selectedItem.severity === 'high' ? 'bg-amber-500' : 'bg-slate-450'
                        }`}></span>
                        {selectedItem.severity}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Action Footer Button */}
              <div className="flex gap-2 border-t border-slate-100 pt-4 mt-2">
                <button
                  onClick={handleDeepLinkAndCloseView}
                  className="flex-1 bg-[#091426] hover:bg-slate-850 text-white font-sans font-medium text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                >
                  <ExternalLink className="w-4 h-4 text-slate-300" />
                  <span>Deep Link to Specific Dashboard tab</span>
                </button>
                <button
                  onClick={() => setSelectedItem(null)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl font-sans font-medium text-xs transition-colors"
                >
                  Dismiss Focus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
