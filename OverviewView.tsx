/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LayoutDashboard, LineChart, Database, Scale, ShieldCheck, Cpu } from 'lucide-react';
import { NavigationTab } from '../types';

interface SidebarProps {
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  onSimulateViolation: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, onSimulateViolation }: SidebarProps) {
  const menuItems = [
    { id: 'overview' as NavigationTab, label: 'Overview', icon: LayoutDashboard },
    { id: 'telemetry' as NavigationTab, label: 'Workload Telemetry', icon: LineChart },
    { id: 'memory' as NavigationTab, label: 'Memory Ledger', icon: Database },
    { id: 'comparison' as NavigationTab, label: 'Source Comparison', icon: Scale },
    { id: 'policy' as NavigationTab, label: 'Policy Rules & Violations', icon: ShieldCheck },
  ];

  return (
    <>
      {/* NavigationDrawer (Web Desktop Sidebar) */}
      <nav className="bg-[#091426] text-white w-[260px] h-screen fixed left-0 top-0 overflow-y-auto hidden lg:flex flex-col border-r border-[#1e293b] z-50">
        {/* Header Branding */}
        <div className="p-6 border-b border-[#1e293b] flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-500/10 rounded-lg flex items-center justify-center border border-blue-500/20">
            <Cpu className="text-blue-400 w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="font-sans font-bold text-sm tracking-wide text-gray-150 uppercase">Sovereign AI</h1>
            <p className="text-[10px] text-gray-400 tracking-wider">WORKLOAD CONSOLE</p>
          </div>
        </div>

        {/* User Profile info */}
        <div className="p-6 border-b border-[#1e293b]">
          <div className="flex items-center gap-3">
            <img 
              alt="User profile" 
              className="w-10 h-10 rounded-full border border-blue-500/30 object-cover" 
              referrerPolicy="no-referrer"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBb_zmWZfY2zxYnnRImwx1154xkpgllUfiJGoPGz_ZeVSdDqMLOk064CMjSLu0Az2c2-pRnzcMfcVQdDlhSSVocUo7cTVQglVAAVchsVwhkDqog3DzsdkOeJKKNm7EnJabP4BAVxsPisLqiA1JPa68Jt6d5Ac56RSQoddh0xvsfzMRBopVCSnwU4c1FhKdgt3YQsBUYr7YVFYBQUCrztf6v9UdFuLSnLh8Wz-k9C4ZEWEay7haCprGBd2x8UmusbHpbBy0w3vy6NipY"
            />
            <div>
              <div className="font-sans font-semibold text-sm text-gray-200">Deeptesh</div>
              <div className="text-xs text-gray-400">Platform Sovereign & Creator</div>
            </div>
          </div>
          <div className="font-mono text-[11px] text-gray-500 mt-3 flex items-center justify-between">
            <span>Sovereign Ver.</span>
            <span className="bg-slate-800/80 px-1.5 py-0.5 rounded text-[10px] text-gray-400 font-bold">v2.4.0 • Deeptesh</span>
          </div>
        </div>

        {/* Navigation items */}
        <div className="flex-1 px-4 py-4 space-y-1">
          <span className="text-[11px] text-gray-500 uppercase font-semibold tracking-wider px-3 block mb-2">Navigation</span>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-tab-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`w-full group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all focus:outline-none ${
                  isActive
                    ? 'text-white bg-[#1e293b] font-medium shadow-sm border border-blue-500/30'
                    : 'text-gray-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-4 h-4 transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-blue-400' : 'text-gray-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Console simulation controller */}
        <div className="p-4 m-4 bg-slate-900/60 rounded-xl border border-[#1e293b]/60 mb-2">
          <div className="text-[11px] text-blue-400 font-semibold uppercase tracking-wider mb-1">STRESS TESTING</div>
          <p className="text-[11px] text-gray-400 mb-3 leading-relaxed">
            Generate state changes or trigger policy stress cases to verify sovereignty.
          </p>
          <button
            onClick={onSimulateViolation}
            className="w-full bg-red-950/40 hover:bg-red-950/60 text-red-300 hover:text-red-200 border border-red-900/50 hover:border-red-800/80 text-[12px] font-sans font-medium py-1.5 px-3 rounded-lg transition-all focus:ring-1 focus:ring-red-700 focus:outline-none"
          >
            Trigger Policy Stress
          </button>
        </div>

        {/* Creator signature */}
        <div className="px-6 py-4 text-center mt-auto border-t border-slate-800/50 bg-[#060d19]/40">
          <p className="text-[10px] text-slate-400 tracking-wider">
            Designed &amp; Built by <strong className="text-blue-400 font-medium font-sans">Deeptesh</strong>
          </p>
        </div>
      </nav>

      {/* BottomNavBar (Mobile Layout Footer Navigation) */}
      <nav className="bg-[#091426] border-t border-slate-800 fixed bottom-0 left-0 w-full lg:hidden z-50 flex justify-around items-center py-2 px-1 text-white shadow-xl">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center flex-1 py-1 rounded-xl transition-all ${
                isActive ? 'text-blue-400 bg-slate-800/40' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] overflow-hidden text-ellipsis whitespace-nowrap px-1 max-w-[64px]">
                {item.id === 'policy' ? 'Policies' : item.label.split(' ')[1] || item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
