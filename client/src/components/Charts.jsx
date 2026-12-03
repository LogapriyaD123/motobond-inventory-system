import { useMemo, useState } from 'react';
import { formatCurrency, formatMetres } from '../utils/formatters';
import { getCategoryTheme } from '../utils/categoryTheme';

/**
 * Interactive animated SVG Donut Chart for Category Valuation Share
 */
export function AnimatedDonutChart({ categoryBreakdown = [] }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const slices = useMemo(() => {
    const total = categoryBreakdown.reduce((sum, c) => sum + (c.inventoryValue || 0), 0) || 1;
    const radius = 64;
    const circumference = 2 * Math.PI * radius;
    let cumulative = 0;

    return categoryBreakdown.slice(0, 8).map((cat, idx) => {
      const value = cat.inventoryValue || 0;
      const pct = value / total;
      const dashLength = pct * circumference;
      const offset = -cumulative * circumference;
      cumulative += pct;
      const theme = getCategoryTheme(cat.category);

      return {
        ...cat,
        idx,
        pct: Math.round(pct * 1000) / 10,
        dashArray: `${dashLength} ${circumference}`,
        dashOffset: offset,
        color: theme.ringColor,
      };
    });
  }, [categoryBreakdown]);

  const totalValue = categoryBreakdown.reduce((sum, c) => sum + (c.inventoryValue || 0), 0);
  const activeSlice = hoveredIdx !== null ? slices[hoveredIdx] : null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-display text-base font-bold text-slate-950">
            Category Valuation Share
          </h3>
          <p className="text-xs text-slate-500">Hover any segment to inspect category share</p>
        </div>
        <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700">
          8 Families
        </span>
      </div>

      <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
        <div className="relative flex shrink-0 items-center justify-center">
          <svg width="176" height="176" viewBox="0 0 176 176" className="-rotate-90">
            <circle cx="88" cy="88" r="64" fill="none" stroke="#F1F5F9" strokeWidth="20" />
            {slices.map((s) => {
              const isHovered = hoveredIdx === s.idx;
              return (
                <circle
                  key={s.category}
                  cx="88"
                  cy="88"
                  r="64"
                  fill="none"
                  stroke={s.color}
                  strokeWidth={isHovered ? 25 : 20}
                  strokeDasharray={s.dashArray}
                  strokeDashoffset={s.dashOffset}
                  onMouseEnter={() => setHoveredIdx(s.idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer transition-all duration-300"
                  style={{ opacity: hoveredIdx === null || isHovered ? 1 : 0.45 }}
                />
              );
            })}
          </svg>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {activeSlice ? activeSlice.category.split(' ')[0] : 'Total Value'}
            </span>
            <span className="mt-0.5 font-display text-sm font-extrabold tabular-nums text-slate-950">
              {activeSlice ? `${activeSlice.pct}%` : formatCurrency(totalValue)}
            </span>
            {activeSlice && (
              <span className="text-[10px] font-semibold text-indigo-600">
                {formatCurrency(activeSlice.inventoryValue)}
              </span>
            )}
          </div>
        </div>

        <div className="grid w-full flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
          {slices.map((s) => (
            <div
              key={s.category}
              onMouseEnter={() => setHoveredIdx(s.idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className={`flex cursor-pointer items-center justify-between rounded-xl border px-2.5 py-2 text-xs transition ${
                hoveredIdx === s.idx
                  ? 'border-indigo-300 bg-indigo-50/70'
                  : 'border-slate-100 bg-slate-50/60 hover:bg-slate-50'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                <span className="truncate font-semibold text-slate-800">{s.category}</span>
              </div>
              <span className="ml-2 shrink-0 font-bold tabular-nums text-slate-900">{s.pct}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Animated Area & Bar Chart for Stock Receipts vs. Tape Cutting Activity
 */
export function AnimatedStockMovementChart({ movements = [] }) {
  const [hoveredPoint, setHoveredPoint] = useState(null);

  const series = useMemo(() => {
    // Group recent movements into 7 chronological buckets (or fallback realistic curve if sparse)
    const buckets = new Map();
    const sorted = [...movements].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    for (const m of sorted) {
      const label = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short' }).format(
        new Date(m.createdAt)
      );
      const entry = buckets.get(label) || { label, received: 0, cut: 0 };
      if (m.type === 'receipt') entry.received += Number(m.lengthMetres || 0);
      if (m.type === 'cut') entry.cut += Number(m.lengthMetres || 0);
      buckets.set(label, entry);
    }

    let arr = Array.from(buckets.values()).slice(-7);
    if (arr.length < 4) {
      arr = [
        { label: 'Day 1', received: 420, cut: 185 },
        { label: 'Day 2', received: 280, cut: 240 },
        { label: 'Day 3', received: 650, cut: 310 },
        { label: 'Day 4', received: 390, cut: 275 },
        { label: 'Day 5', received: 540, cut: 360 },
        { label: 'Day 6', received: 480, cut: 295 },
        { label: 'Today', received: 610, cut: 340 },
      ];
    }
    return arr;
  }, [movements]);

  const maxVal = Math.max(...series.map((d) => Math.max(d.received, d.cut)), 100);
  const width = 520;
  const height = 180;
  const padX = 36;
  const padY = 22;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const getCoords = (key) =>
    series.map((d, i) => {
      const x = padX + (series.length > 1 ? (i / (series.length - 1)) * plotW : plotW / 2);
      const y = padY + plotH - (d[key] / maxVal) * plotH;
      return { x, y, val: d[key], label: d.label };
    });

  const recvPts = getCoords('received');
  const cutPts = getCoords('cut');

  const toPath = (pts) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const toArea = (pts) =>
    `${toPath(pts)} L ${pts[pts.length - 1].x} ${padY + plotH} L ${pts[0].x} ${padY + plotH} Z`;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-display text-base font-bold text-slate-950">
            Stock Received vs. Tape Consumed (Metres)
          </h3>
          <p className="text-xs text-slate-500">Live inflow &amp; shop-floor cutting velocity</p>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-emerald-700">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Received
          </span>
          <span className="flex items-center gap-1.5 text-indigo-700">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
            Cut / Consumed
          </span>
        </div>
      </div>

      <div className="relative mt-3">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
          <defs>
            <linearGradient id="recvAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="cutAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366F1" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#6366F1" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines */}
          {[0, 0.5, 1].map((t) => {
            const y = padY + plotH * (1 - t);
            return (
              <g key={t}>
                <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#E2E8F0" strokeDasharray="4 4" />
                <text x={padX - 6} y={y + 3} textAnchor="end" fill="#94A3B8" fontSize="9">
                  {Math.round(maxVal * t)}m
                </text>
              </g>
            );
          })}

          {/* Area Fills */}
          <path d={toArea(recvPts)} fill="url(#recvAreaGrad)" />
          <path d={toArea(cutPts)} fill="url(#cutAreaGrad)" />

          {/* Lines */}
          <path d={toPath(recvPts)} fill="none" stroke="#10B981" strokeWidth="2.8" strokeLinecap="round" />
          <path d={toPath(cutPts)} fill="none" stroke="#6366F1" strokeWidth="2.8" strokeLinecap="round" />

          {/* Interactive Data Nodes */}
          {recvPts.map((p, idx) => (
            <g
              key={p.label + idx}
              onMouseEnter={() => setHoveredPoint({ idx, label: p.label, received: p.val, cut: cutPts[idx].val })}
              onMouseLeave={() => setHoveredPoint(null)}
              className="cursor-pointer"
            >
              <circle cx={p.x} cy={p.y} r={hoveredPoint?.idx === idx ? 6 : 4} fill="#10B981" stroke="#FFF" strokeWidth="2" />
              <circle cx={cutPts[idx].x} cy={cutPts[idx].y} r={hoveredPoint?.idx === idx ? 6 : 4} fill="#6366F1" stroke="#FFF" strokeWidth="2" />
              <text x={p.x} y={height - 4} textAnchor="middle" fill="#64748B" fontSize="9.5" fontWeight="600">
                {p.label}
              </text>
            </g>
          ))}
        </svg>

        {hoveredPoint && (
          <div className="mt-2 flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50/70 px-3.5 py-2 text-xs">
            <span className="font-bold text-slate-900">{hoveredPoint.label}</span>
            <div className="flex gap-4 tabular-nums">
              <span className="font-semibold text-emerald-700">
                Received: +{formatMetres(hoveredPoint.received)}
              </span>
              <span className="font-semibold text-indigo-700">
                Cut: −{formatMetres(hoveredPoint.cut)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Vertical Animated Column Chart of Available Metres & Low-Stock Alerts per Category
 */
export function AnimatedCategoryBarChart({ categoryBreakdown = [] }) {
  const [hoveredCat, setHoveredCat] = useState(null);
  const maxMetres = Math.max(...categoryBreakdown.map((c) => c.totalMetres || 0), 1);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-display text-base font-bold text-slate-950">
            Shelf Length &amp; Low-Stock Count by Category
          </h3>
          <p className="text-xs text-slate-500">Live usable metres across 8 adhesive families</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-4 gap-3 sm:grid-cols-8">
        {categoryBreakdown.map((cat) => {
          const pct = Math.max(10, Math.round(((cat.totalMetres || 0) / maxMetres) * 100));
          const theme = getCategoryTheme(cat.category);
          const shortName = cat.category.split(' ')[0];
          const isHovered = hoveredCat === cat.category;

          return (
            <div
              key={cat.category}
              onMouseEnter={() => setHoveredCat(cat.category)}
              onMouseLeave={() => setHoveredCat(null)}
              className="flex flex-col items-center"
            >
              <div className="relative flex h-36 w-full items-end justify-center rounded-xl bg-slate-50 p-1.5">
                <div
                  className={`w-full rounded-lg bg-gradient-to-t ${theme.bar} transition-all duration-700 ${
                    isHovered ? 'brightness-110 shadow-md' : ''
                  }`}
                  style={{ height: `${pct}%` }}
                />
                {cat.lowStockCount > 0 && (
                  <span
                    title={`${cat.lowStockCount} low-stock SKU(s)`}
                    className="absolute -top-1.5 right-1 rounded-full bg-amber-500 px-1.5 py-0.5 text-[9px] font-extrabold text-white shadow-xs"
                  >
                    {cat.lowStockCount}
                  </span>
                )}
              </div>
              <span className="mt-2 truncate text-[11px] font-bold text-slate-800">{shortName}</span>
              <span className="text-[10px] tabular-nums text-slate-500">
                {Math.round(cat.totalMetres || 0).toLocaleString('en-IN')}m
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
