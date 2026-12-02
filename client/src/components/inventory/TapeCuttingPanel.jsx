import { useEffect, useMemo, useState } from 'react';
import { Scissors, AlertCircle, CheckCircle2 } from 'lucide-react';
import SearchableProductSelect from './SearchableProductSelect';
import { RollVisualGraphic } from '../Graphics';
import { productsApi, inventoryApi, extractErrorMessage } from '../../services/api';
import { formatMetres, ROLL_STATUS_META } from '../../utils/formatters';

export default function TapeCuttingPanel({
  products,
  preselectedProductId = '',
  preselectedRollId = '',
  onSuccess,
  showToast,
}) {
  const [productId, setProductId] = useState(preselectedProductId);
  const [rolls, setRolls] = useState([]);
  const [loadingRolls, setLoadingRolls] = useState(false);
  const [selectedRollId, setSelectedRollId] = useState(preselectedRollId);
  const [cutLength, setCutLength] = useState('');
  const [jobReference, setJobReference] = useState('');
  const [performedBy, setPerformedBy] = useState('Shop Floor Operator');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastCut, setLastCut] = useState(null);

  useEffect(() => {
    if (preselectedProductId) {
      setProductId(preselectedProductId);
    }
  }, [preselectedProductId]);

  useEffect(() => {
    if (!productId) {
      setRolls([]);
      setSelectedRollId('');
      return;
    }

    let active = true;
    setLoadingRolls(true);
    productsApi
      .getById(productId)
      .then((res) => {
        if (!active) return;
        const usable = (res.rolls || []).filter(
          (r) =>
            (r.status === 'available' || r.status === 'partially_used') && r.remainingLength > 0
        );
        setRolls(usable);

        if (preselectedRollId && usable.some((r) => r._id === preselectedRollId)) {
          setSelectedRollId(preselectedRollId);
        } else if (usable.length > 0) {
          setSelectedRollId(usable[0]._id);
        } else {
          setSelectedRollId('');
        }
      })
      .catch((err) => {
        if (active) showToast(extractErrorMessage(err, 'Failed to load product rolls.'), 'error');
      })
      .finally(() => {
        if (active) setLoadingRolls(false);
      });

    return () => {
      active = false;
    };
  }, [productId, preselectedRollId, showToast]);

  const selectedRoll = useMemo(
    () => rolls.find((r) => r._id === selectedRollId) || null,
    [rolls, selectedRollId]
  );

  const requestedCut = Number(cutLength);
  const isInvalidLength =
    cutLength !== '' &&
    (!Number.isFinite(requestedCut) ||
      requestedCut <= 0 ||
      (selectedRoll && requestedCut > selectedRoll.remainingLength));

  const projectedRemaining =
    selectedRoll && cutLength !== '' && Number.isFinite(requestedCut)
      ? Number((selectedRoll.remainingLength - requestedCut).toFixed(2))
      : null;

  async function handleCutSubmit(e) {
    e.preventDefault();
    if (!selectedRoll) {
      showToast('Please select an available roll to cut.', 'error');
      return;
    }
    if (!Number.isFinite(requestedCut) || requestedCut <= 0) {
      showToast('Enter a valid cutting length greater than 0 metres.', 'error');
      return;
    }
    if (requestedCut > selectedRoll.remainingLength) {
      showToast(
        `Cannot cut ${requestedCut}m. Roll ${selectedRoll.rollCode} only has ${selectedRoll.remainingLength}m remaining.`,
        'error'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await inventoryApi.cutTape({
        rollId: selectedRoll._id,
        cutLength: requestedCut,
        jobReference,
        performedBy,
        notes,
      });

      showToast(res.message);
      setLastCut(res);
      setCutLength('');
      setNotes('');

      // Refresh usable rolls immediately
      const refreshed = await productsApi.getById(productId);
      const usable = (refreshed.rolls || []).filter(
        (r) => (r.status === 'available' || r.status === 'partially_used') && r.remainingLength > 0
      );
      setRolls(usable);
      if (usable.some((r) => r._id === selectedRoll._id)) {
        setSelectedRollId(selectedRoll._id);
      } else {
        setSelectedRollId(usable[0]?._id || '');
      }

      if (onSuccess) onSuccess();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Tape cutting transaction failed.'), 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleCutSubmit}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-8"
      >
        <div>
          <h2 className="font-display text-xl font-bold text-slate-950">
            Tape Cutting &amp; Roll Length Reduction
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Select a product and specific roll ID. Remaining metres are automatically retained on the shelf.
          </p>
        </div>

        <SearchableProductSelect
          products={products}
          selectedId={productId}
          onlyWithStock={true}
          onSelect={(prod) => {
            setProductId(prod._id);
            setLastCut(null);
          }}
          label="1. Select Tape Product (In-Stock SKUs) *"
        />

        {/* Available Roll Selector */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            2. Select Available Roll *
          </label>
          {!productId ? (
            <p className="mt-2 rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">
              Select a tape product above to view its available rolls.
            </p>
          ) : loadingRolls ? (
            <div className="mt-2 h-24 animate-pulse rounded-xl bg-slate-100" />
          ) : rolls.length === 0 ? (
            <p className="mt-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
              No usable rolls available for this product (damaged/depleted rolls are excluded).
            </p>
          ) : (
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {rolls.map((roll) => {
                const isSelected = roll._id === selectedRollId;
                const pct = Math.round((roll.remainingLength / roll.originalLength) * 100);
                const statusMeta = ROLL_STATUS_META[roll.status] || ROLL_STATUS_META.available;

                return (
                  <button
                    key={roll._id}
                    type="button"
                    onClick={() => setSelectedRollId(roll._id)}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-600/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-bold text-slate-950">
                        {roll.rollCode}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusMeta.classes}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>
                    <div className="mt-2 flex items-baseline justify-between">
                      <span className="font-display text-lg font-bold tabular-nums text-blue-700">
                        {formatMetres(roll.remainingLength)}
                      </span>
                      <span className="text-xs text-slate-500">
                        of {formatMetres(roll.originalLength)} ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-blue-600" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="mt-2 text-[11px] text-slate-500">
                      {roll.rackLocation} • {roll.vendorId?.name || 'Vendor'}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Cut Length & Job Metadata */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              3. Required Cutting Length (metres) *
            </label>
            <input
              type="number"
              min="0.1"
              step="0.1"
              required
              disabled={!selectedRoll}
              value={cutLength}
              onChange={(e) => setCutLength(e.target.value)}
              placeholder={selectedRoll ? `Max ${selectedRoll.remainingLength} m` : 'Select roll first'}
              className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition ${
                isInvalidLength
                  ? 'border-rose-400 bg-rose-50 focus:ring-2 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15'
              }`}
            />
            {selectedRoll && requestedCut > selectedRoll.remainingLength && (
              <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-rose-600">
                <AlertCircle className="h-3.5 w-3.5" />
                Exceeds available roll length ({selectedRoll.remainingLength} m max).
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Work Order / Job Reference
            </label>
            <input
              type="text"
              value={jobReference}
              onChange={(e) => setJobReference(e.target.value)}
              placeholder="e.g., WO-TIER1-4502"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
              Operator Name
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
              Cutting Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="OEM stickering batch, return remainder to rack..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-blue-600"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={
            submitting ||
            !selectedRoll ||
            cutLength === '' ||
            isInvalidLength
          }
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 disabled:opacity-50 sm:w-auto"
        >
          <Scissors className="h-4 w-4" />
          {submitting ? 'Processing Cut...' : 'Confirm Cut & Update Roll'}
        </button>
      </form>

      {/* Live Length Calculator Sidebar */}
      <div className="space-y-5 lg:col-span-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Automatic Length Calculator
          </p>

          {!selectedRoll ? (
            <p className="mt-4 text-sm text-slate-500">
              Select a product and roll to preview before/after remaining length.
            </p>
          ) : (
            <div className="mt-4 space-y-4 text-sm">
              <div className="flex flex-col items-center rounded-2xl bg-gradient-to-br from-slate-50 to-indigo-50/70 p-4">
                <RollVisualGraphic
                  remainingLength={
                    projectedRemaining !== null && projectedRemaining >= 0
                      ? projectedRemaining
                      : selectedRoll.remainingLength
                  }
                  originalLength={selectedRoll.originalLength}
                  status={projectedRemaining === 0 ? 'depleted' : selectedRoll.status}
                  accentColor="#6366F1"
                  size={110}
                />
                <span className="mt-2 text-[11px] font-semibold text-slate-500">
                  Live Roll Thickness Preview
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-slate-600">Selected Roll</span>
                <span className="font-mono font-bold text-slate-950">{selectedRoll.rollCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Available Length</span>
                <span className="font-semibold tabular-nums text-slate-950">
                  {formatMetres(selectedRoll.remainingLength)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Cutting Length</span>
                <span className="font-semibold tabular-nums text-amber-700">
                  − {cutLength ? formatMetres(requestedCut) : '0 m'}
                </span>
              </div>
              <div className="border-t border-slate-100 pt-3">
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-800">Remaining After Cut</span>
                  <span
                    className={`font-display text-lg font-bold tabular-nums ${
                      projectedRemaining !== null && projectedRemaining < 0
                        ? 'text-rose-600'
                        : 'text-emerald-700'
                    }`}
                  >
                    {projectedRemaining !== null
                      ? formatMetres(projectedRemaining)
                      : formatMetres(selectedRoll.remainingLength)}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-500">
                  {projectedRemaining === 0
                    ? 'Roll will be marked Depleted (0 m).'
                    : projectedRemaining !== null && projectedRemaining > 0
                    ? `Roll stays in shelf inventory (${selectedRoll.rackLocation}).`
                    : 'Enter cut length to calculate remainder.'}
                </p>
              </div>
            </div>
          )}
        </div>

        {lastCut && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-950">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              Cut Recorded ({lastCut.transaction?.transactionCode})
            </div>
            <p className="mt-2 text-xs leading-relaxed text-emerald-800">{lastCut.message}</p>
          </div>
        )}
      </div>
    </div>
  );
}
