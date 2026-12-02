import { useMemo, useState } from 'react';
import { Search, Check } from 'lucide-react';
import { formatMetres } from '../../utils/formatters';

export default function SearchableProductSelect({
  products,
  selectedId,
  onSelect,
  label = 'Select Tape Product',
  onlyWithStock = false,
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const selectedProduct = useMemo(
    () => products.find((p) => p._id === selectedId) || null,
    [products, selectedId]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => p.isActive)
      .filter((p) => (onlyWithStock ? p.availableRollCount > 0 : true))
      .filter((p) => {
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
        );
      })
      .slice(0, 40);
  }, [products, query, onlyWithStock]);

  return (
    <div className="relative">
      <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
        {label}
      </label>

      <div className="relative mt-1.5">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={open ? query : selectedProduct ? `${selectedProduct.sku} — ${selectedProduct.name}` : query}
          onFocus={() => {
            setOpen(true);
            setQuery('');
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Search 200+ tape products by SKU or name..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
        />
      </div>

      {selectedProduct && !open && (
        <div className="mt-2 flex flex-wrap items-center gap-3 rounded-xl border border-blue-100 bg-blue-50/60 px-3.5 py-2 text-xs text-slate-700">
          <span className="font-mono font-bold text-blue-700">{selectedProduct.sku}</span>
          <span>• {selectedProduct.category}</span>
          <span>• {selectedProduct.widthMm}mm wide</span>
          <span className="font-semibold text-slate-900">
            • Available: {selectedProduct.availableRollCount} rolls (
            {formatMetres(selectedProduct.totalAvailableLength)})
          </span>
        </div>
      )}

      {open && (
        <div className="absolute z-30 mt-1.5 max-h-72 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-500">
            <span>Showing {filtered.length} matching products</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="font-semibold text-blue-600 hover:underline"
            >
              Close
            </button>
          </div>
          {filtered.length === 0 ? (
            <div className="p-4 text-center text-sm text-slate-500">No matching products found.</div>
          ) : (
            filtered.map((p) => {
              const isSelected = p._id === selectedId;
              return (
                <button
                  key={p._id}
                  type="button"
                  onClick={() => {
                    onSelect(p);
                    setOpen(false);
                    setQuery('');
                  }}
                  className={`flex w-full items-center justify-between gap-3 border-b border-slate-100 px-3.5 py-2.5 text-left text-sm transition hover:bg-blue-50 ${
                    isSelected ? 'bg-blue-50/70' : ''
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-slate-700">
                        {p.sku}
                      </span>
                      <span className="truncate font-medium text-slate-900">{p.name}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {p.category} • {p.brand} • Std {p.standardRollLength}m
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-bold tabular-nums text-slate-900">
                      {p.availableRollCount} rolls
                    </p>
                    <p className="text-[11px] tabular-nums text-slate-500">
                      {formatMetres(p.totalAvailableLength)}
                    </p>
                  </div>
                  {isSelected && <Check className="h-4 w-4 shrink-0 text-blue-600" />}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
