import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Layers, ArrowRight, Filter } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import { RollVisualGraphic } from '../components/Graphics';
import { productsApi, extractErrorMessage } from '../services/api';
import { formatCurrency, formatMetres } from '../utils/formatters';
import { getCategoryTheme } from '../utils/categoryTheme';

export default function ProductsPage({ showToast }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], pagination: { total: 0, totalPages: 1 }, filters: { categories: [] } });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    productsApi
      .list({
        search,
        category: category === 'All' ? '' : category,
        page,
        limit: 24,
      })
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) showToast(extractErrorMessage(err, 'Unable to load product catalog.'), 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, category, page, showToast]);

  function handleCategoryChange(nextCat) {
    setCategory(nextCat);
    setPage(1);
    if (nextCat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', nextCat);
    }
    setSearchParams(searchParams, { replace: true });
  }

  return (
    <div className="min-h-[80vh] bg-slate-50 py-12">
      <SeoHead
        title="Automotive Tape Catalog (200+ SKUs) | Motobond Industries"
        description="Browse Motobond Industries' full catalog of 200+ automotive adhesive tapes with live roll counts and metre availability."
        path="/products"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#060714] via-[#131942] to-[#082F36] p-6 text-white shadow-lg md:flex-row md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">
              Motobond Industries Catalog
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-white">
              Automotive Adhesive Tape Portfolio ({data.pagination.total} SKUs)
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              Live database catalog with width, thickness, thermal ratings, and available stock in metres.
            </p>
          </div>
          <Link
            to="/employee"
            className="inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:brightness-110 md:self-auto"
          >
            <Layers className="h-4 w-4 text-white" />
            Manage / Cut Rolls in Employee Portal
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Search & Filter */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by tape name, SKU (e.g. MB-ACF-0001), or brand..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
            />
          </div>
          <div className="relative sm:w-64">
            <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-600"
            >
              <option value="All">All Tape Categories</option>
              {(data.filters?.categories || []).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Catalog Grid */}
        {loading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-white p-5" />
            ))}
          </div>
        ) : data.items.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <p className="text-base font-semibold text-slate-900">No tape products match your filters.</p>
            <button
              onClick={() => {
                setSearch('');
                handleCategoryChange('All');
              }}
              className="mt-3 text-sm font-semibold text-blue-600 hover:underline"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((product) => {
              const theme = getCategoryTheme(product.category);
              return (
                <div
                  key={product._id}
                  className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg ${theme.borderHover}`}
                >
                  <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${theme.topStrip}`} />
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700">
                          {product.sku}
                        </span>
                        <div className="mt-2">
                          <span
                            className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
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
                              : 'In Stock'}
                          </span>
                        </div>
                      </div>
                      <RollVisualGraphic
                        remainingLength={Math.min(product.totalAvailableLength, product.minStockLevel * 1.5 || 100)}
                        originalLength={product.minStockLevel * 1.5 || 100}
                        status={product.availableRollCount === 0 ? 'depleted' : 'available'}
                        accentColor={theme.ringColor}
                        size={56}
                      />
                    </div>
                    <h2 className="mt-3 font-display text-base font-bold text-slate-950">{product.name}</h2>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${theme.badge}`}>
                        {product.category}
                      </span>
                      <span className="text-xs font-medium text-slate-500">{product.brand}</span>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                      <div>
                        <span className="block text-slate-500">Width</span>
                        <span className="font-semibold text-slate-900">{product.widthMm} mm</span>
                      </div>
                      <div>
                        <span className="block text-slate-500">Thickness</span>
                        <span className="font-semibold text-slate-900">{product.thicknessMm} mm</span>
                      </div>
                      <div>
                        <span className="block text-slate-500">Std Roll</span>
                        <span className="font-semibold text-slate-900">{product.standardRollLength} m</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
                    <div>
                      <span className="text-slate-500">Available: </span>
                      <span className="font-bold tabular-nums text-slate-900">
                        {product.availableRollCount} rolls ({formatMetres(product.totalAvailableLength)})
                      </span>
                    </div>
                    <span className="font-semibold text-slate-700">
                      {formatCurrency(product.sellingPrice)}/roll
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {data.pagination.totalPages > 1 && (
          <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-6">
            <p className="text-sm text-slate-600">
              Page {data.pagination.page} of {data.pagination.totalPages} ({data.pagination.total} total SKUs)
            </p>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page >= data.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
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
