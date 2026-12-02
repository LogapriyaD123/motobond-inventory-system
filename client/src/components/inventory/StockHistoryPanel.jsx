import { useEffect, useState } from 'react';
import { Search, History } from 'lucide-react';
import { inventoryApi, extractErrorMessage } from '../../services/api';
import { formatDateTime, formatMetres, TXN_TYPE_META } from '../../utils/formatters';

export default function StockHistoryPanel({ showToast, refreshTrigger }) {
  const [type, setType] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ items: [], pagination: { total: 0, page: 1, totalPages: 1 } });

  useEffect(() => {
    let active = true;
    setLoading(true);
    inventoryApi
      .listTransactions({ type, search, page, limit: 25 })
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) showToast(extractErrorMessage(err, 'Failed to load stock history.'), 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [type, search, page, refreshTrigger, showToast]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by product, SKU, roll code (MB-R-...), PO, or job reference..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-600"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'All Movements' },
            { id: 'receipt', label: 'Stock Received' },
            { id: 'cut', label: 'Tape Cuts' },
            { id: 'adjustment', label: 'QC Adjustments' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setType(tab.id);
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                type === tab.id
                  ? 'bg-[#0B1220] text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Date &amp; Time</th>
                <th className="px-4 py-3.5">Type &amp; Ref</th>
                <th className="px-4 py-3.5">Product</th>
                <th className="px-4 py-3.5">Roll Details</th>
                <th className="px-4 py-3.5 text-right">Length Change</th>
                <th className="px-4 py-3.5">Vendor / Operator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-4 py-4">
                      <div className="h-5 animate-pulse rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : data.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-slate-500">
                    <History className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                    No stock transactions found.
                  </td>
                </tr>
              ) : (
                data.items.map((txn) => {
                  const meta = TXN_TYPE_META[txn.type] || TXN_TYPE_META.receipt;
                  const rollSummary =
                    txn.rollCodes?.length > 1
                      ? `${txn.rollCodes[0]} (+${txn.rollCodes.length - 1} more)`
                      : txn.rollId?.rollCode || txn.rollCodes?.[0] || '—';

                  return (
                    <tr key={txn._id} className="transition hover:bg-slate-50/70">
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                        <p className="font-medium text-slate-900">{formatDateTime(txn.createdAt)}</p>
                        <p className="font-mono text-[11px] text-slate-400">{txn.transactionCode}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.classes}`}
                        >
                          {meta.label}
                        </span>
                        {(txn.purchaseOrderNo || txn.jobReference) && (
                          <p className="mt-1 font-mono text-[11px] text-slate-500">
                            {txn.purchaseOrderNo || txn.jobReference}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900">
                          {txn.productId?.name || 'Product'}
                        </p>
                        <p className="font-mono text-xs text-slate-500">{txn.productId?.sku}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <p className="font-mono font-semibold text-slate-800">{rollSummary}</p>
                        {txn.type === 'cut' && txn.previousRollLength !== null && (
                          <p className="mt-0.5 text-slate-500 tabular-nums">
                            {formatMetres(txn.previousRollLength)} → {formatMetres(txn.newRollLength)}
                          </p>
                        )}
                        {txn.type === 'receipt' && (
                          <p className="mt-0.5 text-slate-500">{txn.quantityRolls} roll(s) received</p>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right font-display text-sm font-bold tabular-nums">
                        {txn.type === 'receipt' ? (
                          <span className="text-emerald-700">+{formatMetres(txn.lengthMetres)}</span>
                        ) : txn.type === 'cut' ? (
                          <span className="text-amber-700">−{formatMetres(txn.lengthMetres)}</span>
                        ) : (
                          <span className="text-rose-700">{formatMetres(txn.lengthMetres)}</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        <p className="font-medium text-slate-800">
                          {txn.vendorId?.name || txn.performedBy}
                        </p>
                        <p className="mt-0.5 line-clamp-1 max-w-xs text-slate-500" title={txn.notes}>
                          {txn.notes}
                        </p>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {data.pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
            <span>
              Page {data.pagination.page} of {data.pagination.totalPages} ({data.pagination.total} transactions)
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
    </div>
  );
}
