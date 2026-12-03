import {
  Package,
  Layers,
  Ruler,
  IndianRupee,
  AlertTriangle,
  ArrowUpRight,
  PackagePlus,
  Building2,
} from 'lucide-react';
import { formatCurrency, formatDateTime, formatMetres, TXN_TYPE_META } from '../../utils/formatters';
import { getCategoryTheme } from '../../utils/categoryTheme';
import { AnimatedCounter } from '../Motion';
import {
  AnimatedCategoryBarChart,
  AnimatedDonutChart,
  AnimatedRadarPerformanceChart,
  AnimatedStockMovementChart,
  RollHealthDistributionChart,
} from '../Charts';

export default function AdminDashboardPanel({
  dashboard,
  loading,
  onNavigateTab,
  onRestockProduct,
}) {
  if (loading || !dashboard) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-2xl border border-slate-200 bg-white p-5" />
        ))}
      </div>
    );
  }

  const { metrics, lowStockProducts = [], recentMovements = [], categoryBreakdown = [] } = dashboard;

  const cards = [
    {
      label: 'Active Tape Products',
      display: <AnimatedCounter value={metrics.totalProducts} />,
      sub: `${metrics.totalCatalogProducts} total SKUs in catalog`,
      icon: Package,
      accent: 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-indigo-500/20',
      border: 'border-indigo-100',
    },
    {
      label: 'Total Available Rolls',
      display: <AnimatedCounter value={metrics.totalAvailableRolls} />,
      sub: `${metrics.damagedRollsCount} damaged roll(s) excluded`,
      icon: Layers,
      accent: 'bg-gradient-to-br from-cyan-500 to-teal-600 text-white shadow-cyan-500/20',
      border: 'border-cyan-100',
    },
    {
      label: 'Total Inventory Length',
      display: <AnimatedCounter value={Math.round(metrics.totalAvailableMetres)} suffix=" m" />,
      sub: 'Across full & partially cut rolls',
      icon: Ruler,
      accent: 'bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-emerald-500/20',
      border: 'border-emerald-100',
    },
    {
      label: 'Total Inventory Value',
      display: <AnimatedCounter value={Math.round(metrics.totalInventoryValue)} prefix="₹" />,
      sub: `${metrics.activeVendorsCount} active bulk vendors`,
      icon: IndianRupee,
      accent: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-amber-500/20',
      border: 'border-amber-100',
    },
  ];

  const maxCategoryValue = Math.max(...categoryBreakdown.map((c) => c.inventoryValue), 1);

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-2xl border bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md ${card.border}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {card.label}
                </span>
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-md ${card.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 font-display text-2xl font-bold tabular-nums text-slate-950">
                {card.display}
              </p>
              <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Low Stock Banner Alert */}
      {metrics.lowStockCount > 0 && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/80 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-amber-950">
                Low-Stock Alert: {metrics.lowStockCount} Products Below Minimum Threshold
              </h3>
              <p className="mt-0.5 text-sm text-amber-900">
                {metrics.outOfStockCount} SKU(s) currently have 0 usable rolls on shelf. Replenishment
                recommended to protect Tier 1 dispatch SLAs.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab('alerts')}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-amber-700"
          >
            Review All Alerts
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Middle Row: Low Stock Table + Category Breakdown */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div>
              <h3 className="font-display text-base font-bold text-slate-950">
                Priority Low-Stock Products
              </h3>
              <p className="text-xs text-slate-500">Sorted by urgency against minimum metre threshold</p>
            </div>
            <button
              onClick={() => onNavigateTab('alerts')}
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              View all ({metrics.lowStockCount})
            </button>
          </div>

          <div className="mt-3 divide-y divide-slate-100">
            {lowStockProducts.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                All active products meet minimum stock thresholds.
              </p>
            ) : (
              lowStockProducts.slice(0, 6).map((p) => (
                <div key={p._id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                        {p.sku}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          p.availableRollCount === 0
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {p.availableRollCount === 0 ? 'Out of Stock' : 'Low Stock'}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-sm font-semibold text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      Available: {formatMetres(p.totalAvailableLength)} ({p.availableRollCount} rolls) /
                      Min: {formatMetres(p.minStockLevel)}
                    </p>
                  </div>
                  <button
                    onClick={() => onRestockProduct(p._id)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-600 hover:text-white"
                  >
                    <PackagePlus className="h-3.5 w-3.5" />
                    Restock
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Category Valuation Breakdown */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div>
              <h3 className="font-display text-base font-bold text-slate-950">
                Inventory Value by Category
              </h3>
              <p className="text-xs text-slate-500">Usable stock valuation across 8 adhesive families</p>
            </div>
            <Building2 className="h-4 w-4 text-slate-400" />
          </div>

          <div className="mt-4 space-y-3.5">
            {categoryBreakdown.map((cat) => {
              const pct = Math.max(4, Math.round((cat.inventoryValue / maxCategoryValue) * 100));
              const theme = getCategoryTheme(cat.category);
              return (
                <div key={cat.category}>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-semibold text-slate-800">{cat.category}</span>
                    <span className="font-semibold tabular-nums text-slate-900">
                      {formatCurrency(cat.inventoryValue)}
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${theme.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-0.5 flex justify-between text-[11px] text-slate-500 tabular-nums">
                    <span>
                      {cat.productCount} SKUs • {cat.availableRolls} rolls
                    </span>
                    <span>{formatMetres(cat.totalMetres)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <AnimatedStockMovementChart movements={recentMovements} />
        </div>
        <div className="lg:col-span-6">
          <AnimatedDonutChart categoryBreakdown={categoryBreakdown} />
        </div>
      </div>

      {/* Category Shelf Length Bar Chart & Roll Health */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <AnimatedCategoryBarChart categoryBreakdown={categoryBreakdown} />
        </div>
        <div className="lg:col-span-5">
          <AnimatedRadarPerformanceChart />
        </div>
      </div>

      <RollHealthDistributionChart metrics={metrics} />

      {/* Recent Stock Movements */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div>
            <h3 className="font-display text-base font-bold text-slate-950">
              Recent Stock Movements
            </h3>
            <p className="text-xs text-slate-500">Live audit log of receipts, shop-floor cuts, and QC adjustments</p>
          </div>
          <button
            onClick={() => onNavigateTab('history')}
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            Full stock history →
          </button>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100 text-left text-xs">
            <thead className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-2.5 pr-4">Timestamp</th>
                <th className="py-2.5 pr-4">Type</th>
                <th className="py-2.5 pr-4">Product</th>
                <th className="py-2.5 pr-4">Roll</th>
                <th className="py-2.5 pr-4 text-right">Metres</th>
                <th className="py-2.5">Actor / Vendor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentMovements.map((txn) => {
                const meta = TXN_TYPE_META[txn.type] || TXN_TYPE_META.receipt;
                return (
                  <tr key={txn._id}>
                    <td className="whitespace-nowrap py-2.5 pr-4 text-slate-600">
                      {formatDateTime(txn.createdAt)}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.classes}`}
                      >
                        {meta.label}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900">
                      {txn.productId?.sku} — {txn.productId?.name}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-slate-700">
                      {txn.rollCodes?.[0] || txn.rollId?.rollCode || '—'}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-4 text-right font-bold tabular-nums">
                      {txn.type === 'receipt' ? (
                        <span className="text-emerald-700">+{formatMetres(txn.lengthMetres)}</span>
                      ) : txn.type === 'cut' ? (
                        <span className="text-amber-700">−{formatMetres(txn.lengthMetres)}</span>
                      ) : (
                        <span className="text-rose-700">{formatMetres(txn.lengthMetres)}</span>
                      )}
                    </td>
                    <td className="py-2.5 text-slate-600">
                      {txn.vendorId?.name || txn.performedBy}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
