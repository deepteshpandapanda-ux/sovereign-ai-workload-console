/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, ReactNode } from 'react';
import { Activity, ShieldAlert, Cpu, Calendar, TrendingUp, Clock, Flame } from 'lucide-react';
import { Environment, TelemetryPoint, SummaryCardData } from '../types';

interface TelemetryViewProps {
  environment: Environment;
  metrics: SummaryCardData;
  telemetryData: TelemetryPoint[];
}

export default function TelemetryView({ environment, metrics, telemetryData }: TelemetryViewProps) {
  const [timeWindow, setTimeWindow] = useState<'1h' | '24h' | '7d'>('24h');
  const [activeHoverIndex, setActiveHoverIndex] = useState<number | null>(null);

  // High fidelity responsive custom line chart generator
  const renderInteractiveChart = (
    title: string,
    dataKey: 'requests' | 'latencyMs' | 'tokens',
    colorHex: string,
    accentHex: string,
    unit: string,
    icon: ReactNode
  ) => {
    const rawValues = telemetryData.map(d => d[dataKey]);
    const maxVal = Math.max(...rawValues, 100) * 1.1; // 10% spacing top
    const minVal = Math.min(...rawValues, 0) * 0.9;

    const width = 600;
    const height = 220;
    const padding = { top: 25, right: 25, bottom: 35, left: 55 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Coordinate calculation
    const points = telemetryData.map((d, i) => {
      const x = padding.left + (i / (telemetryData.length - 1)) * chartWidth;
      const range = maxVal - minVal || 1;
      const y = padding.top + chartHeight - ((d[dataKey] - minVal) / range) * chartHeight;
      return { x, y, value: d[dataKey], label: d.timestamp };
    });

    // Create SVG path string
    const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
    
    // Create area path string for beautiful soft color gradient beneath line
    const areaPath = `
      ${linePath} 
      L ${points[points.length - 1].x} ${padding.top + chartHeight} 
      L ${points[0].x} ${padding.top + chartHeight} 
      Z
    `;

    const gridLinesCount = 4;
    const gridYValues = Array.from({ length: gridLinesCount }, (_, i) => {
      const val = minVal + (i / (gridLinesCount - 1)) * (maxVal - minVal);
      const y = padding.top + chartHeight - (i / (gridLinesCount - 1)) * chartHeight;
      return { val, y };
    });

    const activePoint = activeHoverIndex !== null ? points[activeHoverIndex] : null;

    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        {/* Title and stats summary */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-xl border`} style={{ backgroundColor: `${accentHex}15`, borderColor: `${accentHex}30` }}>
              {icon}
            </div>
            <div>
              <h4 className="font-sans font-bold text-sm text-slate-900">{title}</h4>
              <p className="text-[11px] text-slate-500 capitalize">Continuous real-time {environment} stream</p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-lg font-sans font-black text-slate-900 leading-none">
              {activePoint ? activePoint.value.toLocaleString() : points[points.length - 1].value.toLocaleString()}
            </span>
            <span className="text-[10px] text-slate-500 font-mono ml-1 font-medium">{unit}</span>
            <p className="text-[9px] text-slate-400 font-mono uppercase tracking-wider">
              {activePoint ? `Selected: ${activePoint.label}` : 'Latest reading'}
            </p>
          </div>
        </div>

        {/* Dynamic Responsive SVG Container */}
        <div className="relative">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto overflow-visible select-none"
            onMouseLeave={() => setActiveHoverIndex(null)}
          >
            {/* Gradients */}
            <defs>
              <linearGradient id={`area-grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colorHex} stopOpacity="0.18" />
                <stop offset="100%" stopColor={colorHex} stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Grid Lines & Y Tick Labels */}
            {gridYValues.map((grid, index) => (
              <g key={index} className="opacity-40">
                <line
                  x1={padding.left}
                  y1={grid.y}
                  x2={width - padding.right}
                  y2={grid.y}
                  stroke="#cbd5e1"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text
                  x={padding.left - 10}
                  y={grid.y + 3}
                  textAnchor="end"
                  fill="#64748b"
                  className="font-mono text-[10px] font-medium"
                >
                  {Math.round(grid.val).toLocaleString()}
                </text>
              </g>
            ))}

            {/* Area Path */}
            <path d={areaPath} fill={`url(#area-grad-${dataKey})`} />

            {/* Line Path */}
            <path
              d={linePath}
              className="transition-all duration-300"
              fill="none"
              stroke={colorHex}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* X-Axis ticks */}
            {points.map((p, i) => {
              // Draw only 5 labels to prevent overlap
              if (i % 2 !== 0 && i !== points.length - 1) return null;
              return (
                <text
                  key={i}
                  x={p.x}
                  y={height - 12}
                  textAnchor="middle"
                  fill="#64748b"
                  className="font-mono text-[10px] font-semibold"
                >
                  {p.label}
                </text>
              );
            })}

            {/* Invisible cursor bounds for hover interactions */}
            {points.map((p, i) => (
              <rect
                key={i}
                x={p.x - chartWidth / (points.length * 2)}
                y={padding.top}
                width={chartWidth / (points.length - 1 || 1)}
                height={chartHeight}
                fill="transparent"
                onMouseEnter={() => setActiveHoverIndex(i)}
                className="cursor-crosshair"
              />
            ))}

            {/* Trigger Vertical hover-guide tracker line */}
            {activePoint && (
              <g>
                <line
                  x1={activePoint.x}
                  y1={padding.top}
                  x2={activePoint.x}
                  y2={padding.top + chartHeight}
                  stroke={colorHex}
                  strokeWidth="1.5"
                  strokeDasharray="2 2"
                />
                <circle
                  cx={activePoint.x}
                  cy={activePoint.y}
                  r="6"
                  fill={colorHex}
                  stroke="white"
                  strokeWidth="2"
                  className="shadow-sm"
                />
              </g>
            )}
          </svg>

          {/* Floated Tooltip for desktop hover alignment */}
          {activePoint && (
            <div
              className="absolute bg-slate-900 text-white rounded-lg p-2.5 shadow-xl border border-slate-700/80 pointer-events-none text-left z-20"
              style={{
                left: `${(activePoint.x / width) * 100}%`,
                top: `${(activePoint.y / height) * 100 - 35}%`,
                transform: 'translate(-50%, -100%)',
              }}
            >
              <div className="text-[10px] text-gray-400 font-mono font-medium tracking-wider">TIME: {activePoint.label} UTC</div>
              <div className="text-xs font-semibold mt-0.5 font-sans whitespace-nowrap">
                {title}: <span className="text-blue-300 font-mono">{activePoint.value.toLocaleString()} {unit}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Time window selection header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-150 pb-4">
        <div>
          <h2 className="font-sans font-bold text-base text-slate-900">Workload Telemetry Centers</h2>
          <p className="text-xs text-slate-500 mt-0.5">Continuous request volumes, execution cost, block parameters, and token intervals.</p>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-500" />
          <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider mr-1">Timeframe:</span>
          <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            {(['1h', '24h', '7d'] as const).map((win) => (
              <button
                key={win}
                onClick={() => setTimeWindow(win)}
                className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${
                  timeWindow === win
                    ? 'bg-white text-slate-900 shadow-sm font-semibold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {win === '1h' ? '1 Hour' : win === '24h' ? '24 Hours' : '7 Days'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SLA summary row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Metric 1 */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
          <div className="flex justify-between items-start text-slate-500">
            <div>
              <span className="text-[11px] font-sans font-bold tracking-wider uppercase text-slate-400">Total API Cycles</span>
              <h3 className="text-2xl font-sans font-black text-slate-900 tracking-tight mt-1">{metrics.totalRequests}</h3>
            </div>
            <span className="bg-emerald-50 text-emerald-700 text-[10px] font-mono px-2 py-0.5 rounded font-bold border border-emerald-100">
              Active SLA
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between text-[11px] border-t border-slate-100 pt-3">
            <span className="text-slate-400 font-sans">Mean request response:</span>
            <span className="font-mono font-bold text-slate-700">12ms response window</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
          <div className="flex justify-between items-start text-slate-500">
            <div>
              <span className="text-[11px] font-sans font-bold tracking-wider uppercase text-slate-400">Recorded Error Rate</span>
              <h3 className="text-2xl font-sans font-black text-slate-900 tracking-tight mt-1">{metrics.errorRate}</h3>
            </div>
            <span className="bg-red-50 text-red-700 text-[10px] font-mono px-2 py-0.5 rounded font-bold border border-red-100">
              Tolerance Check
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between text-[11px] border-t border-slate-100 pt-3">
            <span className="text-slate-400 font-sans">Fault tolerance threshold:</span>
            <span className="font-mono font-bold text-red-650">Limit &lt; 0.50%</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
          <div className="flex justify-between items-start text-slate-500">
            <div>
              <span className="text-[11px] font-sans font-bold tracking-wider uppercase text-slate-400">Estimated Cost Scale</span>
              <h3 className="text-2xl font-sans font-black text-slate-900 tracking-tight mt-1">{metrics.estimatedCost}</h3>
            </div>
            <span className="bg-slate-100 text-slate-700 text-[10px] font-mono px-2 py-0.5 rounded font-bold border border-slate-100">
              Internal Budget
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between text-[11px] border-t border-slate-100 pt-3">
            <span className="text-slate-400 font-sans">Accumulated discount:</span>
            <span className="font-mono font-bold text-green-600">-15% sovereign volume rate</span>
          </div>
        </div>
      </div>

      {/* Main Charts Stack */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Chart 1: Request Volume */}
        {renderInteractiveChart(
          'Request Volume',
          'requests',
          '#3b82f6', // blue
          '#2563eb',
          'req/m',
          <TrendingUp className="w-4 h-4 text-blue-600" />
        )}

        {/* Chart 2: Latency over time */}
        {renderInteractiveChart(
          'Query Execution Latency',
          'latencyMs',
          '#e11d48', // red
          '#be123c',
          'ms',
          <Clock className="w-4 h-4 text-rose-600" />
        )}

        {/* Chart 3: Token usage */}
        {renderInteractiveChart(
          'Token Window Allotment',
          'tokens',
          '#14b8a6', // teal
          '#0d9488',
          'k tokens',
          <Flame className="w-4 h-4 text-teal-600" />
        )}
      </div>

      {/* Technical Log summary */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 font-mono text-[11px] text-slate-500 leading-relaxed">
        <span className="font-bold text-slate-700 uppercase">[Telemetry Diagnostic Header]</span> Real-time stats streams are consolidated using isolated consumer loops at 15s aggregate intervals. Dispatched timestamps assume UTC. Area curves plot spline-interpolated median trends for {environment} workloads.
      </div>
    </div>
  );
}
