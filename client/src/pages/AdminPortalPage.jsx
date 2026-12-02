import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Building2,
  AlertTriangle,
  Layers,
  PackagePlus,
  Scissors,
  History,
} from 'lucide-react';
import SeoHead from '../components/SeoHead';
import AdminDashboardPanel from '../components/admin/AdminDashboardPanel';
import ProductManagementPanel from '../components/admin/ProductManagementPanel';
import VendorManagementPanel from '../components/admin/VendorManagementPanel';
import LowStockAlertsPanel from '../components/admin/LowStockAlertsPanel';
import InventoryViewPanel from '../components/inventory/InventoryViewPanel';
import AddStockPanel from '../components/inventory/AddStockPanel';
import TapeCuttingPanel from '../components/inventory/TapeCuttingPanel';
import StockHistoryPanel from '../components/inventory/StockHistoryPanel';
import { dashboardApi, productsApi, vendorsApi, extractErrorMessage } from '../services/api';

const ADMIN_TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Product Management', icon: Package },
  { id: 'vendors', label: 'Vendor Management', icon: Building2 },
  { id: 'alerts', label: 'Low-Stock Alerts', icon: AlertTriangle },
  { id: 'inventory', label: 'Roll Inventory', icon: Layers },
  { id: 'receive', label: 'Add Stock', icon: PackagePlus },
  { id: 'cut', label: 'Tape Cutting', icon: Scissors },
  { id: 'history', label: 'Stock History', icon: History },
];

export default function AdminPortalPage({ showToast }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboard, setDashboard] = useState(null);
  const [loadingDash, setLoadingDash] = useState(true);
  const [allProducts, setAllProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [restockProductId, setRestockProductId] = useState('');
  const [cutTarget, setCutTarget] = useState({ productId: '', rollId: '' });

  const loadAdminData = useCallback(() => {
    setLoadingDash(true);
    Promise.all([
      dashboardApi.getSummary(),
      productsApi.list({ limit: 500 }),
      vendorsApi.list({ includeInactive: 'true' }),
    ])
      .then(([dashRes, prodRes, vendRes]) => {
        setDashboard(dashRes);
        setAllProducts(prodRes.items || []);
        setVendors(vendRes.vendors || []);
      })
      .catch((err) => {
        showToast(extractErrorMessage(err, 'Failed to load admin portal data.'), 'error');
      })
      .finally(() => {
        setLoadingDash(false);
      });
  }, [showToast]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData, refreshTrigger]);

  function triggerRefresh() {
    setRefreshTrigger((n) => n + 1);
  }

  function handleRestockProduct(productId) {
    setRestockProductId(productId);
    setActiveTab('receive');
  }

  function handleQuickCut(product, roll = null) {
    setCutTarget({
      productId: product._id,
      rollId: roll?._id || '',
    });
    setActiveTab('cut');
  }

  const lowStockCount = dashboard?.metrics?.lowStockCount || 0;

  return (
    <div className="min-h-[85vh] bg-slate-50 py-8">
      <SeoHead
        title="Admin Portal | Motobond Industries Inventory Management"
        description="Motobond Industries Admin Control Center for inventory valuation, product CRUD, multi-vendor management, low-stock alerts, and full roll operations."
        path="/admin"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Admin Header */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#060714] via-[#1E1B4B] to-[#312E81] p-6 text-white shadow-lg sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/35 bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-200">
              <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
              Admin Control Center • Direct Evaluation Access
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Motobond Admin &amp; Supply Portal
            </h1>
            <p className="mt-1 text-sm text-slate-300">
              Real-time valuation, 200+ product management, multi-vendor purchase tracking, and roll operations.
            </p>
          </div>

          <Link
            to="/employee"
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-100 transition hover:bg-emerald-500/25 sm:self-auto"
          >
            <Layers className="h-4 w-4 text-emerald-300" />
            Employee Portal
          </Link>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
          {ADMIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-white' : 'text-slate-400'}`} />
                {tab.label}
                {tab.id === 'alerts' && lowStockCount > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-white text-indigo-700' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {lowStockCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Admin Tab */}
        <div className="mt-6">
          {activeTab === 'dashboard' && (
            <AdminDashboardPanel
              dashboard={dashboard}
              loading={loadingDash}
              onNavigateTab={setActiveTab}
              onRestockProduct={handleRestockProduct}
            />
          )}

          {activeTab === 'products' && (
            <ProductManagementPanel
              onUpdated={triggerRefresh}
              showToast={showToast}
              refreshTrigger={refreshTrigger}
            />
          )}

          {activeTab === 'vendors' && (
            <VendorManagementPanel
              onUpdated={triggerRefresh}
              showToast={showToast}
              refreshTrigger={refreshTrigger}
            />
          )}

          {activeTab === 'alerts' && (
            <LowStockAlertsPanel
              lowStockProducts={dashboard?.lowStockProducts || []}
              onRestockProduct={handleRestockProduct}
              onUpdated={triggerRefresh}
              showToast={showToast}
            />
          )}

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
              key={restockProductId || 'default-receive'}
              products={allProducts}
              vendors={vendors}
              preselectedProductId={restockProductId}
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
