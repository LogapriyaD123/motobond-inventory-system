import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-[#060714] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-emerald-500 text-white">
                <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
                  <circle cx="16" cy="16" r="9.5" stroke="currentColor" strokeWidth="3.2" />
                  <circle cx="16" cy="16" r="3.5" fill="#FFFFFF" />
                </svg>
              </div>
              <span className="font-display text-lg font-bold text-white">Motobond Industries</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              Engineered adhesive tape supply and roll-level inventory traceability for Tier 1 and Tier 2
              automotive OEM manufacturers across India and global corridors.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Solutions &amp; Catalog
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/products?category=Acrylic%20Foam" className="transition hover:text-white">
                  Acrylic Foam Bonding Tapes
                </Link>
              </li>
              <li>
                <Link to="/products?category=Double-Sided%20PET" className="transition hover:text-white">
                  Double-Sided PET &amp; Emblem Tapes
                </Link>
              </li>
              <li>
                <Link to="/products?category=High-Temp%20Masking" className="transition hover:text-white">
                  High-Temp Paint Shop Masking
                </Link>
              </li>
              <li>
                <Link to="/products?category=Thermal%20%26%20EMI%20Shielding" className="transition hover:text-white">
                  EV Thermal &amp; EMI Shielding
                </Link>
              </li>
              <li>
                <Link to="/products" className="font-medium text-amber-400 transition hover:text-amber-300">
                  Browse All 200+ SKUs →
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Operations Portals
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/employee" className="transition hover:text-white">
                  Employee Inventory &amp; Cutting Portal
                </Link>
              </li>
              <li>
                <Link to="/admin" className="transition hover:text-white">
                  Admin Dashboard &amp; Analytics
                </Link>
              </li>
              <li>
                <a href="/#capabilities" className="transition hover:text-white">
                  Precision Slitting Capabilities
                </a>
              </li>
              <li>
                <a href="/sitemap.xml" className="transition hover:text-white">
                  XML Sitemap
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Corporate Headquarters
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>Plot 18, SIPCOT Automotive Corridor, Oragadam, Chennai, TN 602105</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-amber-400" />
                <span>+91 44 4812 9200</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-teal-400" />
                <span>sales@motobondindustries.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Motobond Industries. All rights reserved.</p>
          <p>IATF 16949 Aligned Adhesive Supply • Precision Roll Inventory Management</p>
        </div>
      </div>
    </footer>
  );
}
