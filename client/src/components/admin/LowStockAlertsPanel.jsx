import { useState } from 'react';
import { AlertTriangle, PackagePlus, Check } from 'lucide-react';
import { productsApi, extractErrorMessage } from '../../services/api';
import { formatMetres } from '../../utils/formatters';

export default function LowStockAlertsPanel({
  lowStockProducts = [],
  onRestockProduct,
  onUpdated,
  showToast,
}) {
  const [editingThresholdId, setEditingThresholdId] = useState(null);
  const [thresholdValue, setThresholdValue] = useState('');
  const [saving, setSaving] = useState(false);

  async function saveThreshold(product) {
    const val = Number(thresholdValue);
    if (!Number.isFinite(val) || val < 0) {
      showToast('Enter a valid non-negative minimum threshold (metres).', 'error');
      return;
    }

    setSaving(true);
    try {
      await productsApi.update(product._id, { minStockLevel: val });
      showToast(`Updated minimum stock threshold for ${product.sku} to ${val} m.`);
      setEditingThresholdId(null);
      if (onUpdated) onUpdated();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update minimum stock level.'), 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <h2 className="font-display text-lg font-bold text-amber-950">
              Low-Stock Alerts &amp; Minimum Threshold Governance ({lowStockProducts.length})
            </h2>
            <p className="mt-0.5 text-sm text-amber-900">
              Products whose usable shelf length (excluding damaged rolls) has fallen below their configured
              minimum stock threshold. Adjust thresholds inline or trigger immediate roll replenishment.
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3.5">SKU &amp; Product</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5 text-right">Available Rolls</th>
                <th className="px-4 py-3.5 text-right">Available Metres</th>
                <th className="px-4 py-3.5 text-right">Min Threshold (m)</th>
                <th className="px-4 py-3.5">Severity</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {lowStockProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                    All active products are currently above minimum stock thresholds.
                  </td>
                </tr>
              ) : (
                lowStockProducts.map((p) => {
                  const isEditing = editingThresholdId === p._id;
                  return (
                    <tr key={p._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                          {p.sku}
                        </span>
                        <p className="mt-1 font-semibold text-slate-900">{p.name}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">{p.category}</td>
                      <td className="px-4 py-3.5 text-right font-bold tabular-nums text-slate-900">
                        {p.availableRollCount}
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-rose-700">
                        {formatMetres(p.totalAvailableLength)}
                      </td>
                      <td className="px-4 py-3.5 text-right tabular-nums">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1.5">
                            <input
                              type="number"
                              min="0"
                              value={thresholdValue}
                              onChange={(e) => setThresholdValue(e.target.value)}
                              className="w-24 rounded-lg border border-blue-400 px-2 py-1 text-right text-xs outline-none"
                            />
                            <button
                              disabled={saving}
                              onClick={() => saveThreshold(p)}
                              className="rounded-lg bg-emerald-600 p-1 text-white hover:bg-emerald-700"
                              title="Save threshold"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setEditingThresholdId(p._id);
                              setThresholdValue(String(p.minStockLevel));
                            }}
                            className="rounded border border-dashed border-slate-300 px-2 py-0.5 text-xs font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-700"
                            title="Click to adjust minimum stock threshold"
                          >
                            {formatMetres(p.minStockLevel)}
                          </button>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            p.availableRollCount === 0
                              ? 'border-rose-200 bg-rose-50 text-rose-700'
                              : 'border-amber-200 bg-amber-50 text-amber-800'
                          }`}
                        >
                          {p.availableRollCount === 0 ? 'Critical (0 Rolls)' : 'Below Minimum'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          onClick={() => onRestockProduct(p._id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          <PackagePlus className="h-3.5 w-3.5" />
                          Restock
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
