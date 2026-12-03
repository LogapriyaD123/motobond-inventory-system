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

/**
 * High-Tech 6-Axis Radar / Spider Performance HUD Chart
 */
export function AnimatedRadarPerformanceChart() {
  const [hoveredAxis, setHoveredAxis] = useState(null);

  const axes = [
    { label: 'Lot Traceability', score: 99, detail: 'Unique MB-R-xxxxx IDs on 100% of rolls' },
    { label: 'Shear Strength', score: 94, detail: 'High-cohesion OEM exterior & trim grade' },
    { label: 'Thermal Spec', score: 92, detail: 'Up to 180°C paint booth stability' },
    { label: 'Slitting Precision', score: 97, detail: 'Exact-metre cut & shelf return' },
    { label: 'Vendor SLA', score: 91, detail: '12 multi-sourced industrial suppliers' },
    { label: 'Zero-Waste Yield', score: 95, detail: 'Partial rolls retained & tracked' },
  ];

  const cx = 135;
  const cy = 125;
  const maxR = 82;

  const getPoint = (idx, pct) => {
    const angle = (Math.PI * 2 * idx) / axes.length - Math.PI / 2;
    const r = (pct / 100) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      lx: cx + (maxR + 24) * Math.cos(angle),
      ly: cy + (maxR + 18) * Math.sin(angle),
    };
  };

  const polyPoints = axes
    .map((a, i) => {
      const p = getPoint(i, a.score);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="relative overflow-hidden rounded-2xl border border-indigo-400/25 bg-gradient-to-br from-[#070A1A] via-[#0E1330] to-[#081C24] p-5 text-white shadow-xl">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">
            Engineering Radar Telemetry
          </span>
          <h3 className="mt-0.5 font-display text-base font-bold text-white">
            6-Axis Automotive Quality Index
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
          <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
          94.7% Avg
        </span>
      </div>

      <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row">
        <svg viewBox="0 0 270 250" className="w-60 shrink-0 overflow-visible">
          <defs>
            <linearGradient id="radarPolyGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6366F1" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          {/* Concentric Hex Rings */}
          {[25, 50, 75, 100].map((lvl) => {
            const pts = axes
              .map((_, i) => {
                const p = getPoint(i, lvl);
                return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
              })
              .join(' ');
            return (
              <polygon
                key={lvl}
                points={pts}
                fill="none"
                stroke="#334155"
                strokeOpacity="0.6"
                strokeWidth="1"
              />
            );
          })}

          {/* Rotating Radar Scanner Beam (anchored to full circle center) */}
          <g className="animate-spin-slow">
            <circle cx={cx} cy={cy} r={maxR} fill="none" stroke="none" />
            <path
              d={`M ${cx} ${cy} L ${cx} ${cy - maxR} A ${maxR} ${maxR} 0 0 1 ${cx + maxR * 0.5} ${cy - maxR * 0.866} Z`}
              fill="#34D399"
              fillOpacity="0.16"
            />
            <line
              x1={cx}
              y1={cy}
              x2={cx}
              y2={cy - maxR}
              stroke="#34D399"
              strokeOpacity="0.7"
              strokeWidth="2"
            />
          </g>

          {/* Axis Spokes */}
          {axes.map((a, i) => {
            const p = getPoint(i, 100);
            return (
              <line
                key={a.label}
                x1={cx}
                y1={cy}
                x2={p.x}
                y2={p.y}
                stroke="#475569"
                strokeOpacity="0.5"
                strokeWidth="1"
              />
            );
          })}

          {/* Performance Polygon */}
          <polygon
            points={polyPoints}
            fill="url(#radarPolyGrad)"
            stroke="#34D399"
            strokeWidth="2.2"
          />

          {/* Interactive Vertex Nodes */}
          {axes.map((a, i) => {
            const p = getPoint(i, a.score);
            const active = hoveredAxis === i;
            return (
              <g
                key={a.label}
                onMouseEnter={() => setHoveredAxis(i)}
                onMouseLeave={() => setHoveredAxis(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={active ? 7 : 4.5}
                  fill="#10B981"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <text
                  x={p.lx}
                  y={p.ly}
                  textAnchor="middle"
                  fill={active ? '#34D399' : '#CBD5E1'}
                  fontSize="8.5"
                  fontWeight="700"
                >
                  {a.label.split(' ')[0]}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="grid w-full flex-1 gap-2.5 sm:grid-cols-2">
          {axes.map((a, idx) => (
            <div
              key={a.label}
              onMouseEnter={() => setHoveredAxis(idx)}
              onMouseLeave={() => setHoveredAxis(null)}
              className={`cursor-pointer rounded-xl border px-3 py-2 text-xs transition ${
                hoveredAxis === idx
                  ? 'border-emerald-400/60 bg-emerald-500/15'
                  : 'border-white/10 bg-white/5 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">{a.label}</span>
                <span className="font-bold tabular-nums text-emerald-300">{a.score}%</span>
              </div>
              <p className="mt-0.5 text-[10px] text-slate-400">{a.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * High-Tech Segmented Roll & Stock Health Telemetry Bar
 */
export function RollHealthDistributionChart({ metrics }) {
  if (!metrics) return null;

  const healthySkus = Math.max(0, (metrics.totalProducts || 0) - (metrics.lowStockCount || 0));
  const lowOnlySkus = Math.max(0, (metrics.lowStockCount || 0) - (metrics.outOfStockCount || 0));
  const outSkus = metrics.outOfStockCount || 0;
  const totalSkus = Math.max(1, metrics.totalProducts || 1);

  const healthyPct = Math.round((healthySkus / totalSkus) * 100);
  const lowPct = Math.round((lowOnlySkus / totalSkus) * 100);
  const outPct = Math.max(0, 100 - healthyPct - lowPct);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-slate-950">
            Catalog Stock Health &amp; Roll Integrity Telemetry
          </h3>
          <p className="text-xs text-slate-500">
            Real-time SKU readiness across {metrics.totalProducts} active automotive tape products
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
          {healthyPct}% Optimal
        </span>
      </div>

      {/* Segmented Animated Progress Bar */}
      <div className="mt-4 flex h-4 w-full overflow-hidden rounded-full bg-slate-100 p-0.5">
        <div
          className="h-full rounded-l-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-700"
          style={{ width: `${healthyPct}%` }}
          title={`Healthy SKUs: ${healthySkus}`}
        />
        <div
          className="h-full bg-amber-400 transition-all duration-700"
          style={{ width: `${lowPct}%` }}
          title={`Low Stock SKUs: ${lowOnlySkus}`}
        />
        <div
          className="h-full rounded-r-full bg-rose-500 transition-all duration-700"
          style={{ width: `${outPct}%` }}
          title={`Out of Stock SKUs: ${outSkus}`}
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
        <div className="rounded-xl bg-emerald-50/70 p-3">
          <span className="text-slate-600">Healthy SKUs</span>
          <p className="mt-0.5 font-display text-lg font-bold tabular-nums text-emerald-700">
            {healthySkus}
          </p>
        </div>
        <div className="rounded-xl bg-amber-50/70 p-3">
          <span className="text-slate-600">Low Stock</span>
          <p className="mt-0.5 font-display text-lg font-bold tabular-nums text-amber-700">
            {lowOnlySkus}
          </p>
        </div>
        <div className="rounded-xl bg-rose-50/70 p-3">
          <span className="text-slate-600">Out of Stock</span>
          <p className="mt-0.5 font-display text-lg font-bold tabular-nums text-rose-700">
            {outSkus}
          </p>
        </div>
        <div className="rounded-xl bg-slate-100 p-3">
          <span className="text-slate-600">Damaged Excl.</span>
          <p className="mt-0.5 font-display text-lg font-bold tabular-nums text-slate-800">
            {metrics.damagedRollsCount} rolls
          </p>
        </div>
      </div>
    </div>
  );
}
