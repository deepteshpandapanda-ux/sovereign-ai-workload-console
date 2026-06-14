/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { Database, Search, Filter, Trash2, Plus, AlertTriangle, ShieldCheck, Calendar } from 'lucide-react';
import { MemoryItem, SensitivityLevel, MemoryType } from '../types';

interface MemoryLedgerViewProps {
  memories: MemoryItem[];
  setMemories: (updated: MemoryItem[]) => void;
  onSimulateViolation: () => void;
}

export default function MemoryLedgerView({ memories, setMemories, onSimulateViolation }: MemoryLedgerViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterSensitivity, setFilterSensitivity] = useState<string>('all');
  
  // New item draft states
  const [isAdding, setIsAdding] = useState(false);
  const [newContent, setNewContent] = useState('');
  const [newType, setNewType] = useState<MemoryType>('document');
  const [newSensitivity, setNewSensitivity] = useState<SensitivityLevel>('low');

  // Filter memories list
  const filteredMemories = memories.filter((item) => {
    const matchesSearch =
      item.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || item.type === filterType;
    const matchesSensitivity = filterSensitivity === 'all' || item.sensitivity === filterSensitivity;

    return matchesSearch && matchesType && matchesSensitivity;
  });

  const handleDelete = (id: string) => {
    const updated = memories.filter(m => m.id !== id);
    setMemories(updated);
  };

  const handleAddMemory = (e: FormEvent) => {
    e.preventDefault();
    if (!newContent.trim()) return;

    const uniqueId = `MEM-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const formattedNow = now.toISOString().replace('T', ' ').substring(0, 19);
    
    // Default expiration in 7 days
    const expDate = new Date();
    expDate.setDate(expDate.getDate() + 7);
    const formattedExp = expDate.toISOString().replace('T', ' ').substring(0, 19);

    const newItem: MemoryItem = {
      id: uniqueId,
      type: newType,
      sensitivity: newSensitivity,
      content: newContent,
      createdAt: formattedNow,
      expiresAt: formattedExp,
    };

    setMemories([newItem, ...memories]);
    
    // Clear form
    setNewContent('');
    setIsAdding(false);

    // If they stored high sensitivity, we can trigger warnings sometimes!
    if (newSensitivity === 'high' && newContent.toLowerCase().includes('sk_')) {
      onSimulateViolation();
    }
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-150 pb-4">
        <div>
          <h2 className="font-sans font-bold text-base text-slate-900 flex items-center gap-2">
            <Database className="w-5 h-5 text-slate-700" />
            <span>Memory Ledger System</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit and secure conversational vector memory blocks. Configure Time-To-Live expiration parameters.
          </p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="bg-[#091426] hover:bg-slate-800 text-white font-sans font-semibold text-xs px-4 py-2.5 rounded-lg transition-all flex items-center gap-2 shadow-sm focus:outline-none"
        >
          <Plus className="w-4 h-4" />
          <span>Ingest Memory Record</span>
        </button>
      </div>

      {/* Slide down insertion Drawer */}
      {isAdding && (
        <form onSubmit={handleAddMemory} className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 animate-fadeIn">
          <div className="flex justify-between items-center pb-2 border-b border-slate-200">
            <span className="text-xs font-sans font-bold text-slate-700 uppercase tracking-wider">Ingest Memory Entry</span>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="text-xs text-slate-400 hover:text-slate-600 font-sans font-medium"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[11px] font-sans font-bold uppercase tracking-wider text-slate-500">Record Type</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as MemoryType)}
                className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 font-sans focus:outline-none"
              >
                <option value="user profile">User Profile Context</option>
                <option value="document">Retrieved Document Segment</option>
                <option value="log">Dialogue Log Thread</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-sans font-bold uppercase tracking-wider text-slate-500">Sensitivity Categorization</label>
              <select
                value={newSensitivity}
                onChange={(e) => setNewSensitivity(e.target.value as SensitivityLevel)}
                className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-xs text-slate-800 font-sans focus:outline-none"
              >
                <option value="low">Low (Standard operational terms)</option>
                <option value="medium">Medium (Internal business metrics)</option>
                <option value="high">High (Customer profiles / PII / secrets)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-sans font-bold uppercase tracking-wider text-slate-500">Memory Value Content</label>
            <textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="e.g., Enterprise billing sync initialized with credentials sk_live_f893..."
              className="w-full bg-white border border-slate-300 rounded-lg p-3 text-xs text-slate-800 font-sans focus:outline-none min-h-[80px]"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setNewContent("Attempted user record deeptesh050@gmail.com linked with external token database session code sk_live_89112.");
                setNewSensitivity("high");
                setNewType("user profile");
              }}
              className="text-slate-500 hover:text-slate-700 text-xs font-sans px-3 py-2 font-medium"
            >
              Fill Sample PII
            </button>
            <button
              type="submit"
              className="bg-[#091426] hover:bg-slate-800 text-white font-sans font-semibold text-xs px-4 py-2 rounded-lg transition-all"
            >
              Commit Memory Row
            </button>
          </div>
        </form>
      )}

      {/* Filters Dashboard Panel */}
      <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex flex-col md:flex-row justify-between gap-4">
        {/* Search Input bar */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search matching content, memory indexes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 focus:border-slate-400 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-800 font-sans focus:outline-none transition-colors"
          />
        </div>

        {/* Categories togglers */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-[11px] font-sans font-bold text-slate-500 uppercase tracking-widest">Filters:</span>
          </div>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg text-xs p-2 text-slate-700 font-sans focus:outline-none"
          >
            <option value="all">All Types</option>
            <option value="user profile">User Profile</option>
            <option value="document">Documents</option>
            <option value="log">Logs</option>
          </select>

          <select
            value={filterSensitivity}
            onChange={(e) => setFilterSensitivity(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg text-xs p-2 text-slate-700 font-sans focus:outline-none"
          >
            <option value="all">All Sensitivity</option>
            <option value="low">Low Sensitivity</option>
            <option value="medium">Medium Sensitivity</option>
            <option value="high">High Sensitivity</option>
          </select>
        </div>
      </div>

      {/* Main Table Segment */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4 font-mono w-[120px]">Memory ID</th>
                <th className="px-4 py-4 w-[140px]">Type</th>
                <th className="px-4 py-4 w-[140px]">Sensitivity</th>
                <th className="px-4 py-4">Data Value Content</th>
                <th className="px-4 py-4 font-mono w-[140px]">Created At</th>
                <th className="px-4 py-4 font-mono w-[140px]">Expires At</th>
                <th className="px-6 py-4 w-[80px] text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150">
              {filteredMemories.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-xs text-slate-400 font-sans">
                    No records found matching current query parameters.
                  </td>
                </tr>
              ) : (
                filteredMemories.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 text-xs transition-colors">
                    {/* ID */}
                    <td className="px-6 py-4 font-mono font-bold text-slate-900">{item.id}</td>

                    {/* Type */}
                    <td className="px-4 py-4">
                      <span className="capitalize font-semibold text-slate-700 bg-slate-100 px-2 py-1 rounded text-[10px]">
                        {item.type}
                      </span>
                    </td>

                    {/* Sensitivity */}
                    <td className="px-4 py-4">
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

                    {/* Content */}
                    <td className="px-4 py-4 text-slate-600 font-sans leading-relaxed max-w-[280px]">
                      <div className="line-clamp-2" title={item.content}>
                        {item.content}
                      </div>
                    </td>

                    {/* Created */}
                    <td className="px-4 py-4 font-mono text-slate-400 text-[11px] whitespace-nowrap">{item.createdAt}</td>

                    {/* Expires At and TTL warning if close */}
                    <td className="px-4 py-4 font-mono text-slate-400 text-[11px] whitespace-nowrap">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-300" />
                        <span>{item.expiresAt}</span>
                      </span>
                    </td>

                    {/* Delete action */}
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="text-slate-400 hover:text-red-650 p-1 rounded-md hover:bg-red-50 transition-colors focus:outline-none"
                        title="Delete Sovereign Memory Block"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
