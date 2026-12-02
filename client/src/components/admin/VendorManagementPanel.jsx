import { useEffect, useState } from 'react';
import { Plus, Edit3, Eye, X, Building2, Phone, Mail } from 'lucide-react';
import { vendorsApi, extractErrorMessage } from '../../services/api';
import { formatCurrency, formatDateTime, formatMetres } from '../../utils/formatters';

const EMPTY_VENDOR = {
  name: '',
  code: '',
  contactPerson: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  gstNumber: '',
  leadTimeDays: 5,
  notes: '',
};

export default function VendorManagementPanel({ onUpdated, showToast, refreshTrigger }) {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_VENDOR);
  const [saving, setSaving] = useState(false);

  const [detailData, setDetailData] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    vendorsApi
      .list()
      .then((res) => {
        if (active) setVendors(res.vendors || []);
      })
      .catch((err) => {
        if (active) showToast(extractErrorMessage(err, 'Failed to load vendors.'), 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshTrigger, showToast]);

  function openAdd() {
    setEditingId(null);
    setForm(EMPTY_VENDOR);
    setModalOpen(true);
  }

  function openEdit(v) {
    setEditingId(v._id);
    setForm({
      name: v.name,
      code: v.code,
      contactPerson: v.contactPerson,
      email: v.email,
      phone: v.phone,
      address: v.address,
      city: v.city || '',
      gstNumber: v.gstNumber || '',
      leadTimeDays: v.leadTimeDays || 5,
      notes: v.notes || '',
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        const res = await vendorsApi.update(editingId, form);
        showToast(res.message);
      } else {
        const res = await vendorsApi.create(form);
        showToast(res.message);
      }
      setModalOpen(false);
      if (onUpdated) onUpdated();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Unable to save vendor.'), 'error');
    } finally {
      setSaving(false);
    }
  }

  async function openHistoryDrawer(vendorId) {
    setLoadingDetail(true);
    try {
      const res = await vendorsApi.getById(vendorId);
      setDetailData(res);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load vendor purchase history.'), 'error');
    } finally {
      setLoadingDetail(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-950">
            Qualified Adhesive Tape Vendors ({vendors.length})
          </h2>
          <p className="text-xs text-slate-500">
            Manage supplier contacts, multi-vendor SKU sourcing, and vendor-wise purchase history.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Add Vendor
        </button>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white p-5" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {vendors.map((v) => (
            <div
              key={v._id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                    {v.code}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    Lead: {v.leadTimeDays}d • {v.city || 'India'}
                  </span>
                </div>
                <h3 className="mt-2.5 font-display text-base font-bold text-slate-950">{v.name}</h3>
                <p className="mt-1 text-xs font-medium text-slate-600">Contact: {v.contactPerson}</p>

                <div className="mt-3 space-y-1 text-xs text-slate-500">
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {v.phone}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    {v.email}
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs">
                  <div>
                    <span className="block text-[11px] text-slate-500">Products</span>
                    <span className="font-bold tabular-nums text-slate-900">{v.distinctProductCount}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-500">Rolls Sup.</span>
                    <span className="font-bold tabular-nums text-slate-900">{v.totalRollsSupplied}</span>
                  </div>
                  <div>
                    <span className="block text-[11px] text-slate-500">Total Spend</span>
                    <span className="font-bold tabular-nums text-blue-700">
                      {formatCurrency(v.totalSpend)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                <button
                  onClick={() => openEdit(v)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  onClick={() => openHistoryDrawer(v._id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0B1220] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  <Eye className="h-3.5 w-3.5 text-sky-400" />
                  Purchase History
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Vendor Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-display text-lg font-bold text-slate-950">
                {editingId ? 'Edit Vendor Profile' : 'Add New Vendor'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Vendor Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Vendor Code
                  </label>
                  <input
                    type="text"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    placeholder="Auto-generated if blank"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 font-mono text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Contact Person *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.contactPerson}
                    onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    City
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Lead Time (days)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={form.leadTimeDays}
                    onChange={(e) => setForm({ ...form, leadTimeDays: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Vendor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vendor Purchase History Drawer */}
      {(detailData || loadingDetail) && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-3xl flex-col bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-blue-600" />
                  <span className="font-mono text-xs font-semibold text-blue-600">
                    {detailData?.vendor?.code}
                  </span>
                </div>
                <h3 className="mt-0.5 font-display text-lg font-bold text-slate-950">
                  {detailData?.vendor?.name || 'Vendor Details'}
                </h3>
                <p className="text-xs text-slate-500">
                  {detailData?.vendor?.address} • GST: {detailData?.vendor?.gstNumber || 'N/A'}
                </p>
              </div>
              <button
                onClick={() => setDetailData(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto p-6">
              {loadingDetail ? (
                <div className="h-40 animate-pulse rounded-xl bg-slate-100" />
              ) : (
                <>
                  {/* Sourced Products */}
                  <div>
                    <h4 className="font-display text-sm font-bold text-slate-900">
                      Products Purchased from this Vendor ({detailData.sourcedProducts?.length || 0})
                    </h4>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {detailData.sourcedProducts?.map((prod) => (
                        <div
                          key={prod._id}
                          className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs"
                        >
                          <span className="font-mono font-semibold text-blue-700">{prod.sku}</span>
                          <p className="mt-0.5 font-semibold text-slate-900">{prod.name}</p>
                          <p className="text-slate-500">
                            {prod.category} • {formatCurrency(prod.purchasePrice)}/roll
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Purchase History */}
                  <div>
                    <h4 className="font-display text-sm font-bold text-slate-900">
                      Vendor-Wise Purchase History ({detailData.purchaseHistory?.length || 0} receipts)
                    </h4>
                    <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
                      <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                        <thead className="bg-slate-50 font-semibold uppercase text-slate-500">
                          <tr>
                            <th className="px-3 py-2.5">Date</th>
                            <th className="px-3 py-2.5">PO / Ref</th>
                            <th className="px-3 py-2.5">Product</th>
                            <th className="px-3 py-2.5 text-right">Rolls / Metres</th>
                            <th className="px-3 py-2.5 text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {detailData.purchaseHistory?.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="px-3 py-6 text-center text-slate-500">
                                No purchase receipts recorded yet for this vendor.
                              </td>
                            </tr>
                          ) : (
                            detailData.purchaseHistory.map((h) => (
                              <tr key={h._id}>
                                <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">
                                  {formatDateTime(h.createdAt)}
                                </td>
                                <td className="px-3 py-2.5 font-mono text-slate-700">
                                  {h.purchaseOrderNo || h.transactionCode}
                                </td>
                                <td className="px-3 py-2.5">
                                  <p className="font-semibold text-slate-900">{h.productId?.name}</p>
                                  <p className="font-mono text-[11px] text-slate-500">{h.productId?.sku}</p>
                                </td>
                                <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums">
                                  {h.quantityRolls} rolls ({formatMetres(h.lengthMetres)})
                                </td>
                                <td className="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900">
                                  {formatCurrency(h.totalAmount)}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
