import { useMemo, useState } from 'react';
import { PackagePlus, CheckCircle2 } from 'lucide-react';
import SearchableProductSelect from './SearchableProductSelect';
import { inventoryApi, extractErrorMessage } from '../../services/api';
import { formatCurrency, formatMetres } from '../../utils/formatters';

export default function AddStockPanel({
  products,
  vendors,
  preselectedProductId = '',
  onSuccess,
  showToast,
}) {
  const [productId, setProductId] = useState(preselectedProductId);
  const [vendorId, setVendorId] = useState(vendors[0]?._id || '');
  const [rollCount, setRollCount] = useState('5');
  const [lengthPerRoll, setLengthPerRoll] = useState('50');
  const [unitPurchasePrice, setUnitPurchasePrice] = useState('');
  const [purchaseOrderNo, setPurchaseOrderNo] = useState('');
  const [rackLocation, setRackLocation] = useState('Bay A-01');
  const [performedBy, setPerformedBy] = useState('Stores Receiving Desk');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastCreated, setLastCreated] = useState(null);

  const selectedProduct = useMemo(
    () => products.find((p) => p._id === productId) || null,
    [products, productId]
  );

  function handleSelectProduct(prod) {
    setProductId(prod._id);
    setLengthPerRoll(String(prod.standardRollLength));
    setUnitPurchasePrice(String(prod.purchasePrice));
    if (prod.vendors?.length > 0) {
      setVendorId(prod.vendors[0]._id || prod.vendors[0]);
    }
  }

  const totalAddedMetres = (Number(rollCount) || 0) * (Number(lengthPerRoll) || 0);
  const effectiveUnitPrice =
    unitPurchasePrice !== '' ? Number(unitPurchasePrice) : selectedProduct?.purchasePrice || 0;
  const totalPurchaseValue = (Number(rollCount) || 0) * effectiveUnitPrice;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!productId) {
      showToast('Please select an existing tape product.', 'error');
      return;
    }
    if (!vendorId) {
      showToast('Please select a vendor.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await inventoryApi.receiveStock({
        productId,
        vendorId,
        rollCount: Number(rollCount),
        lengthPerRoll: Number(lengthPerRoll),
        unitPurchasePrice: unitPurchasePrice !== '' ? Number(unitPurchasePrice) : undefined,
        purchaseOrderNo,
        rackLocation,
        performedBy,
        notes,
      });

      showToast(res.message);
      setLastCreated(res);
      setPurchaseOrderNo('');
      setNotes('');
      if (onSuccess) onSuccess();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to add new stock.'), 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-8"
      >
        <div>
          <h2 className="font-display text-xl font-bold text-slate-950">Add New Stock (Roll Receipt)</h2>
          <p className="mt-1 text-sm text-slate-600">
            Receive bulk rolls from any qualified vendor. Each roll is assigned a unique Roll ID automatically.
          </p>
        </div>

        <SearchableProductSelect
          products={products}
          selectedId={productId}
          onSelect={handleSelectProduct}
          label="1. Select Existing Tape Product *"
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              2. Number of Rolls Received *
            </label>
            <input
              type="number"
              min="1"
              max="500"
              required
              value={rollCount}
              onChange={(e) => setRollCount(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              3. Length per Roll (metres) *
            </label>
            <input
              type="number"
              min="1"
              step="0.1"
              required
              value={lengthPerRoll}
              onChange={(e) => setLengthPerRoll(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              4. Vendor / Supplier *
            </label>
            <select
              required
              value={vendorId}
              onChange={(e) => setVendorId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
            >
              <option value="">Select vendor...</option>
              {vendors
                .filter((v) => v.isActive !== false)
                .map((v) => (
                  <option key={v._id} value={v._id}>
                    {v.code} — {v.name} ({v.city})
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Purchase Price per Roll (₹)
            </label>
            <input
              type="number"
              min="0"
              step="1"
              value={unitPurchasePrice}
              onChange={(e) => setUnitPurchasePrice(e.target.value)}
              placeholder="Auto-filled from product"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Purchase Order / Invoice No.
            </label>
            <input
              type="text"
              value={purchaseOrderNo}
              onChange={(e) => setPurchaseOrderNo(e.target.value)}
              placeholder="e.g., PO-MB-202699"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Shelf / Rack Location
            </label>
            <input
              type="text"
              value={rackLocation}
              onChange={(e) => setRackLocation(e.target.value)}
              placeholder="Bay A-01"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Received By
            </label>
            <input
              type="text"
              value={performedBy}
              onChange={(e) => setPerformedBy(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Receiving Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Batch QC passed, pallet #3..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || !productId}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50 sm:w-auto"
        >
          <PackagePlus className="h-4 w-4" />
          {submitting ? 'Recording Stock Receipt...' : 'Confirm & Update Inventory'}
        </button>
      </form>

      {/* Live Preview & Receipt Confirmation */}
      <div className="space-y-5 lg:col-span-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Stock Receipt Preview
          </p>
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Rolls to Generate</span>
              <span className="font-bold tabular-nums text-slate-950">{Number(rollCount) || 0} rolls</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Length Added</span>
              <span className="font-bold tabular-nums text-emerald-700">
                +{formatMetres(totalAddedMetres)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-3">
              <span className="text-slate-600">Total Purchase Cost</span>
              <span className="font-display text-base font-bold tabular-nums text-slate-950">
                {formatCurrency(totalPurchaseValue)}
              </span>
            </div>
          </div>
        </div>

        {lastCreated && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-950">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              Receipt Recorded ({lastCreated.transaction?.transactionCode})
            </div>
            <p className="mt-2 text-xs text-emerald-800">
              Generated unique roll IDs:
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {lastCreated.createdRolls?.slice(0, 8).map((r) => (
                <span
                  key={r._id}
                  className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-800 shadow-xs"
                >
                  {r.rollCode}
                </span>
              ))}
              {lastCreated.createdRolls?.length > 8 && (
                <span className="text-xs font-medium">
                  +{lastCreated.createdRolls.length - 8} more
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
