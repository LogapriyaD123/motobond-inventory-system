import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Layers, ShieldCheck, ArrowUpRight } from 'lucide-react';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isPortal = location.pathname.startsWith('/employee') || location.pathname.startsWith('/admin');

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-indigo-600' : 'text-slate-600 hover:text-slate-950'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-emerald-500 text-white shadow-md shadow-indigo-500/25 transition group-hover:scale-105">
            <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
              <circle cx="16" cy="16" r="9.5" stroke="currentColor" strokeWidth="3.2" />
              <circle cx="16" cy="16" r="3.5" fill="#34D399" />
              <path d="M22 22H28" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <span className="font-display text-base font-bold tracking-tight text-slate-950">
              Motobond
            </span>
            <span className="ml-1 font-display text-base font-medium text-indigo-600">
              Industries
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Company
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            Tape Catalog
          </NavLink>
          {!isPortal && (
            <>
              <a href="/#industries" className="text-sm font-medium text-slate-600 transition hover:text-slate-950">
                Industries
              </a>
              <a href="/#capabilities" className="text-sm font-medium text-slate-600 transition hover:text-slate-950">
                Capabilities
              </a>
              <a href="/#contact" className="text-sm font-medium text-slate-600 transition hover:text-slate-950">
                Enquiry
              </a>
            </>
          )}
        </nav>

        {/* Direct Portal Entry Points (No Login Required per PRD) */}
        <div className="hidden items-center gap-2.5 md:flex">
          <Link
            to="/employee"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-semibold transition ${
              location.pathname.startsWith('/employee')
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50'
            }`}
          >
            <Layers className="h-4 w-4 text-emerald-600" />
            Employee Portal
          </Link>
          <Link
            to="/admin"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
              location.pathname.startsWith('/admin')
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                : 'bg-[#090C1D] text-white hover:bg-indigo-600'
            }`}
          >
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Admin Portal
            <ArrowUpRight className="h-3.5 w-3.5 opacity-75" />
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link to="/" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Company Overview
            </Link>
            <Link to="/products" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Tape Catalog (200+ SKUs)
            </Link>
            <a href="/#industries" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Industries Served
            </a>
            <a href="/#contact" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Contact &amp; Enquiry
            </a>
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
              <Link
                to="/employee"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-800"
              >
                <Layers className="h-4 w-4 text-blue-600" />
                Employee
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-[#0B1220] px-3 py-2.5 text-sm font-semibold text-white"
              >
                <ShieldCheck className="h-4 w-4 text-sky-400" />
                Admin
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
