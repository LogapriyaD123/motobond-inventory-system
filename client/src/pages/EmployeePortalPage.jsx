import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, PackagePlus, Scissors, History, ShieldCheck } from 'lucide-react';
import SeoHead from '../components/SeoHead';
import InventoryViewPanel from '../components/inventory/InventoryViewPanel';
import AddStockPanel from '../components/inventory/AddStockPanel';
import TapeCuttingPanel from '../components/inventory/TapeCuttingPanel';
import StockHistoryPanel from '../components/inventory/StockHistoryPanel';
import { productsApi, vendorsApi, extractErrorMessage } from '../services/api';

const TABS = [
  { id: 'inventory', label: 'Inventory View', icon: Layers },
  { id: 'receive', label: 'Add New Stock', icon: PackagePlus },
  { id: 'cut', label: 'Tape Cutting', icon: Scissors },
  { id: 'history', label: 'Stock History', icon: History },
];

export default function EmployeePortalPage({ showToast }) {
  const [activeTab, setActiveTab] = useState('inventory');
  const [allProducts, setAllProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [cutTarget, setCutTarget] = useState({ productId: '', rollId: '' });

  const loadMasterData = useCallback(() => {
    Promise.all([
      productsApi.list({ limit: 500 }),
      vendorsApi.list({ includeInactive: 'false' }),
    ])
      .then(([prodRes, vendRes]) => {
        setAllProducts(prodRes.items || []);
        setVendors(vendRes.vendors || []);
      })
      .catch((err) => {
        showToast(extractErrorMessage(err, 'Failed to sync inventory catalog.'), 'error');
      });
  }, [showToast]);

  useEffect(() => {
    loadMasterData();
  }, [loadMasterData, refreshTrigger]);

  function triggerRefresh() {
    setRefreshTrigger((n) => n + 1);
  }

  function handleQuickCut(product, roll = null) {
    setCutTarget({
      productId: product._id,
      rollId: roll?._id || '',
    });
    setActiveTab('cut');
  }

  return (
    <div className="min-h-[85vh] bg-slate-50 py-8">
      <SeoHead
        title="Employee Portal | Motobond Industries Inventory System"
        description="Motobond Industries shop-floor Employee Portal for roll-level inventory lookup, bulk stock receipt, tape cutting, and stock movement history."
        path="/employee"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Portal Header */}
        <div className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-3xl bg-gradient-to-r from-[#060714] via-[#0F2A2E] to-[#064E3B] p-6 text-white shadow-lg sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-200">
              <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
              Direct Shop-Floor Access • No Login Required
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Motobond Employee Operations Portal
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Search 200+ tape SKUs, inspect individual roll lengths, receive vendor shipments, and cut rolls.
            </p>
          </div>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-indigo-400/40 bg-indigo-500/15 px-4 py-2.5 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-500/25 sm:self-auto"
          >
            <ShieldCheck className="h-4 w-4 text-indigo-300" />
            Switch to Admin Portal
          </Link>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Active View */}
        <div className="mt-6">
          {activeTab === 'inventory' && (
            <InventoryViewPanel
              onQuickCut={handleQuickCut}
              onInventoryUpdated={triggerRefresh}
              showToast={showToast}
              refreshTrigger={refreshTrigger}
            />
          )}

          {activeTab === 'receive' && (
            <AddStockPanel
              products={allProducts}
              vendors={vendors}
              onSuccess={triggerRefresh}
              showToast={showToast}
            />
          )}

          {activeTab === 'cut' && (
            <TapeCuttingPanel
              products={allProducts}
              preselectedProductId={cutTarget.productId}
              preselectedRollId={cutTarget.rollId}
              onSuccess={triggerRefresh}
              showToast={showToast}
            />
          )}

          {activeTab === 'history' && (
            <StockHistoryPanel showToast={showToast} refreshTrigger={refreshTrigger} />
          )}
        </div>
      </div>
    </div>
  );
}
