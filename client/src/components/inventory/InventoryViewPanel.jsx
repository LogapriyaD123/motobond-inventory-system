import { useEffect, useState } from 'react';
import {
  Search,
  Eye,
  Scissors,
  AlertTriangle,
  RotateCcw,
  X,
  Package,
  Filter,
} from 'lucide-react';
import { productsApi, inventoryApi, extractErrorMessage } from '../../services/api';
import { formatDate, formatMetres, ROLL_STATUS_META } from '../../utils/formatters';
import { getCategoryTheme } from '../../utils/categoryTheme';
import { RollVisualGraphic } from '../Graphics';

export default function InventoryViewPanel({ onQuickCut, onInventoryUpdated, showToast, refreshTrigger }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [stockStatus, setStockStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    items: [],
    pagination: { total: 0, page: 1, totalPages: 1 },
    filters: { categories: [] },
  });

  // Roll detail drawer state
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [adjustingRollId, setAdjustingRollId] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    productsApi
      .list({
        search,
        category: category === 'All' ? '' : category,
        stockStatus,
        page,
        limit: 25,
      })
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) showToast(extractErrorMessage(err, 'Failed to load inventory.'), 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, category, stockStatus, page, refreshTrigger, showToast]);

  async function openRollDrawer(productId) {
    setLoadingDetail(true);
    try {
      const res = await productsApi.getById(productId);
      setSelectedDetail(res);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Unable to load roll details.'), 'error');
    } finally {
      setLoadingDetail(false);
    }
  }

  async function handleRollAdjustment(roll, action) {
    let damageReason = '';
    if (action === 'mark_damaged') {
      damageReason = window.prompt(
        `Enter reason for marking roll ${roll.rollCode} as damaged/unusable:`,
        'Damaged core / adhesive contamination'
      );
      if (damageReason === null) return;
    }

    setAdjustingRollId(roll._id);
    try {
      const res = await inventoryApi.adjustRoll({
        rollId: roll._id,
        action,
        damageReason,
      });
      showToast(res.message);
      await openRollDrawer(roll.productId);
      if (onInventoryUpdated) onInventoryUpdated();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Roll adjustment failed.'), 'error');
    } finally {
      setAdjustingRollId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Search & Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search tape products by name, SKU (e.g. MB-ACF-0020), or brand..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
          />
        </div>

        <div className="relative md:col-span-3">
          <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-600"
          >
            <option value="All">All Categories</option>
            {(data.filters?.categories || []).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={stockStatus}
            onChange={(e) => {
              setStockStatus(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
          >
            <option value="all">All Stock Levels ({data.pagination.total})</option>
            <option value="in_stock">Healthy Stock</option>
            <option value="low_stock">Low Stock / Critical</option>
            <option value="out_of_stock">Out of Stock (0 rolls)</option>
          </select>
        </div>
      </div>

      {/* Product Inventory Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">SKU &amp; Product</th>
                <th className="px-4 py-3.5">Category / Spec</th>
                <th className="px-4 py-3.5 text-right">Available Rolls</th>
                <th className="px-4 py-3.5 text-right">Total Length</th>
                <th className="px-4 py-3.5 text-right">Min Threshold</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={7} className="px-4 py-4">
                      <div className="h-5 animate-pulse rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : data.items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                    No tape products match your current search or filter.
                  </td>
                </tr>
              ) : (
                data.items.map((product) => (
                  <tr key={product._id} className="transition hover:bg-slate-50/80">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                          {product.sku}
                        </span>
                        {product.damagedRollCount > 0 && (
                          <span
                            title={`${product.damagedRollCount} damaged roll(s) excluded from available stock`}
                            className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700"
                          >
                            {product.damagedRollCount} damaged excl.
                          </span>
                        )}
                      </div>
                      <p className="mt-1 font-semibold text-slate-900">{product.name}</p>
                      <p className="text-xs text-slate-500">{product.brand}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                          getCategoryTheme(product.category).badge
                        }`}
                      >
                        {product.category}
                      </span>
                      <p className="mt-1">
                        {product.widthMm}mm × {product.thicknessMm}mm • Std {product.standardRollLength}m
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-right font-display text-base font-bold tabular-nums text-slate-900">
                      {product.availableRollCount}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-blue-700">
                      {formatMetres(product.totalAvailableLength)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-xs tabular-nums text-slate-500">
                      {formatMetres(product.minStockLevel)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          product.availableRollCount === 0
                            ? 'border-rose-200 bg-rose-50 text-rose-700'
                            : product.isLowStock
                            ? 'border-amber-200 bg-amber-50 text-amber-800'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {product.availableRollCount === 0
                          ? 'Out of Stock'
                          : product.isLowStock
                          ? 'Low Stock'
                          : 'Healthy'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => openRollDrawer(product._id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Rolls
                        </button>
                        {product.availableRollCount > 0 && onQuickCut && (
                          <button
                            onClick={() => onQuickCut(product)}
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                          >
                            <Scissors className="h-3.5 w-3.5" />
                            Cut
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {data.pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
            <span>
              Page {data.pagination.page} of {data.pagination.totalPages} ({data.pagination.total} products)
            </span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 disabled:opacity-40"
              >
                Prev
              </button>
              <button
                disabled={page >= data.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Individual Roll Breakdown Modal / Drawer */}
      {(selectedDetail || loadingDetail) && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <p className="font-mono text-xs font-semibold text-blue-600">
                  {selectedDetail?.product?.sku || 'Loading...'}
                </p>
                <h3 className="mt-0.5 font-display text-lg font-bold text-slate-950">
                  {selectedDetail?.product?.name || 'Individual Roll Breakdown'}
                </h3>
                {selectedDetail?.product && (
                  <p className="mt-1 text-xs text-slate-500">
                    {selectedDetail.product.availableRollCount} usable rolls •{' '}
                    <span className="font-semibold text-slate-800">
                      {formatMetres(selectedDetail.product.totalAvailableLength)}
                    </span>{' '}
                    total available
                  </p>
                )}
              </div>
              <button
                onClick={() => setSelectedDetail(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {loadingDetail ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <div key={idx} className="h-24 animate-pulse rounded-xl bg-slate-100" />
                  ))}
                </div>
              ) : selectedDetail?.rolls?.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                  <Package className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                  No rolls recorded yet for this product. Use Add New Stock to receive rolls.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {selectedDetail.rolls.map((roll) => {
                    const pct =
                      roll.originalLength > 0
                        ? Math.round((roll.remainingLength / roll.originalLength) * 100)
                        : 0;
                    const statusInfo = ROLL_STATUS_META[roll.status] || ROLL_STATUS_META.available;
                    const isUsable =
                      (roll.status === 'available' || roll.status === 'partially_used') &&
                      roll.remainingLength > 0;

                    return (
                      <div
                        key={roll._id}
                        className={`rounded-xl border p-4 ${
                          roll.status === 'damaged'
                            ? 'border-rose-200 bg-rose-50/40'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <RollVisualGraphic
                            remainingLength={roll.remainingLength}
                            originalLength={roll.originalLength}
                            status={roll.status}
                            accentColor={getCategoryTheme(selectedDetail?.product?.category).ringColor}
                            size={66}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <span className="font-mono text-sm font-bold text-slate-950">
                                  {roll.rollCode}
                                </span>
                                <span
                                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusInfo.classes}`}
                                >
                                  {statusInfo.label}
                                </span>
                              </div>
                              <div className="text-right">
                                <span className="font-display text-base font-bold tabular-nums text-slate-950">
                                  {formatMetres(roll.remainingLength)}
                                </span>
                                <span className="text-xs text-slate-500">
                                  {' '}
                                  / {formatMetres(roll.originalLength)}
                                </span>
                              </div>
                            </div>

                            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={`h-full rounded-full ${
                                  roll.status === 'damaged'
                                    ? 'bg-rose-400'
                                    : roll.status === 'depleted'
                                    ? 'bg-slate-300'
                                    : pct < 40
                                    ? 'bg-amber-500'
                                    : 'bg-gradient-to-r from-blue-600 to-cyan-500'
                                }`}
                                style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                          <div>
                            Vendor:{' '}
                            <span className="font-medium text-slate-800">
                              {roll.vendorId?.name || 'Unknown'}
                            </span>{' '}
                            • {roll.rackLocation} • Recv {formatDate(roll.receivedAt)}
                          </div>

                          <div className="flex items-center gap-2">
                            {isUsable && onQuickCut && (
                              <button
                                onClick={() => {
                                  const prod = selectedDetail.product;
                                  setSelectedDetail(null);
                                  onQuickCut(prod, roll);
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-700"
                              >
                                <Scissors className="h-3 w-3" />
                                Cut Roll
                              </button>
                            )}

                            {roll.status !== 'damaged' && roll.status !== 'depleted' && (
                              <button
                                disabled={adjustingRollId === roll._id}
                                onClick={() => handleRollAdjustment(roll, 'mark_damaged')}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                              >
                                <AlertTriangle className="h-3 w-3" />
                                Mark Damaged
                              </button>
                            )}

                            {roll.status === 'damaged' && (
                              <button
                                disabled={adjustingRollId === roll._id}
                                onClick={() => handleRollAdjustment(roll, 'restore_usable')}
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
                              >
                                <RotateCcw className="h-3 w-3" />
                                Restore Stock
                              </button>
                            )}
                          </div>
                        </div>

                        {roll.damageReason && (
                          <p className="mt-2 rounded-lg bg-rose-100/70 px-2.5 py-1.5 text-xs text-rose-800">
                            QC Note: {roll.damageReason} (Excluded from available inventory)
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
