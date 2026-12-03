import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Layers,
  ShieldCheck,
  Scissors,
  Factory,
  Gauge,
  CheckCircle2,
  Cpu,
  Car,
  Flame,
  Sparkles,
  Volume2,
  Shield,
  Send,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import SeoHead from '../components/SeoHead';
import { AnimatedCounter, InfiniteMarquee, Reveal } from '../components/Motion';
import {
  AnimatedDonutChart,
  AnimatedRadarPerformanceChart,
  AnimatedStockMovementChart,
} from '../components/Charts';
import {
  AnimatedQualityGaugeGraphic,
  AnimatedSlittingMachineGraphic,
  AnimatedSupplyChainGraphic,
  AutomotiveBlueprintGraphic,
  FloatingParticlesField,
  TapeLayerStackGraphic,
} from '../components/Graphics';
import { getCategoryTheme } from '../utils/categoryTheme';
import { dashboardApi, enquiriesApi, extractErrorMessage } from '../services/api';
import { formatMetres } from '../utils/formatters';

const TAPE_CATEGORIES = [
  {
    name: 'Acrylic Foam',
    tag: 'Exterior Trim & Cladding',
    temp: '-40°C to 150°C',
    spec: '0.4 – 2.0 mm thickness',
    desc: 'Viscoelastic closed-cell acrylic foam tapes engineered for body side moldings, spoilers, and rocker panels.',
    icon: Car,
  },
  {
    name: 'Double-Sided PET',
    tag: 'Emblems & Interiors',
    temp: '-30°C to 160°C',
    spec: '0.10 – 0.25 mm carrier',
    desc: 'High-tack modified acrylic on dimensional PET film for OEM badges, bezels, and LSE plastics.',
    icon: Sparkles,
  },
  {
    name: 'High-Temp Masking',
    tag: 'OEM Paint & E-Coat',
    temp: 'Up to 180°C Bake',
    spec: 'Zero adhesive residue',
    desc: 'Cross-linked crepe, fineline, and polyester masking rolls built for multi-stage automotive curing ovens.',
    icon: Flame,
  },
  {
    name: 'Wire Harness & NVH',
    tag: 'Looms & Acoustic',
    temp: '-40°C to 125°C',
    spec: 'Fleece & abrasion cloth',
    desc: 'Noise-dampening PET fleece and high-abrasion cloth tapes for cabin and engine-bay wire harnesses.',
    icon: Volume2,
  },
  {
    name: 'Die-Cut & Branding',
    tag: 'OEM Stickering & VIN',
    temp: '-35°C to 110°C',
    spec: 'Custom slit widths',
    desc: 'Precision carrier films and transfer adhesives for automotive decal kits, B-pillar films, and VIN labels.',
    icon: Scissors,
  },
  {
    name: 'Thermal & EMI Shielding',
    tag: 'EV Battery & ADAS',
    temp: '-40°C to 155°C',
    spec: 'Conductive Cu/Al & Kapton',
    desc: 'Electrically conductive foil and dielectric insulation tapes supporting EV battery modules and ECUs.',
    icon: Cpu,
  },
  {
    name: 'Structural Bonding',
    tag: 'High-Load Assemblies',
    temp: '-40°C to 175°C',
    spec: 'High dynamic shear',
    desc: 'Heavy-duty structural acrylic systems replacing mechanical fasteners on sunroofs, mirrors, and brackets.',
    icon: Layers,
  },
  {
    name: 'Surface Protection',
    tag: 'Transit & Assembly Mask',
    temp: '-20°C to 95°C',
    spec: 'Clean-peel polyolefin',
    desc: 'Low-tack protective films shielding clearcoats, piano-black trims, and headlamps during plant transit.',
    icon: Shield,
  },
];

const INDUSTRIES = [
  {
    title: 'Tier 1 Automotive OEMs',
    desc: 'Direct production-line supply for passenger vehicles, commercial trucks, and two-wheeler assembly plants.',
    metric: 'Zero-defect lot traceability',
    gradient: 'from-indigo-600 to-violet-600',
    tint: 'bg-indigo-50/75 border-indigo-200/80',
  },
  {
    title: 'Tier 2 Component Suppliers',
    desc: 'Precision-cut roll lengths for molding houses, emblem stampers, mirror assemblies, and bumper sub-contractors.',
    metric: 'Custom lengths 15m to 200m',
    gradient: 'from-cyan-500 to-teal-600',
    tint: 'bg-cyan-50/75 border-cyan-200/80',
  },
  {
    title: 'EV Battery & Powertrain',
    desc: 'Dielectric Kapton, copper EMI grounding, and thermal interface tapes engineered for high-voltage packs.',
    metric: 'Up to 175°C thermal stability',
    gradient: 'from-emerald-500 to-green-600',
    tint: 'bg-emerald-50/75 border-emerald-200/80',
  },
  {
    title: 'Exterior Branding & Graphics',
    desc: 'Weather-resistant permanent acrylic carriers for OEM striping, model badging, and protective sill decals.',
    metric: 'UV & salt-spray validated',
    gradient: 'from-amber-400 to-orange-500',
    tint: 'bg-amber-50/75 border-amber-200/80',
  },
];

const CAPABILITIES = [
  {
    title: '200+ Bulk Tape SKUs Ready to Cut',
    desc: 'Multi-vendor stocked portfolio spanning 6mm to 200mm widths across 8 industrial adhesive families.',
    icon: Layers,
    iconBg: 'from-indigo-500 to-violet-600',
  },
  {
    title: 'Exact-Metre Roll Cutting & Return',
    desc: 'Shop floor operators cut required metres from any roll while tracking remaining usable metres back on the shelf.',
    icon: Scissors,
    iconBg: 'from-emerald-500 to-teal-600',
  },
  {
    title: 'Multi-Vendor Supply Resilience',
    desc: 'Dual- and triple-sourced critical SKUs across 12 qualified tape converters prevent Tier 1 line stoppages.',
    icon: Factory,
    iconBg: 'from-cyan-500 to-sky-600',
  },
  {
    title: 'Automated Low-Stock Governance',
    desc: 'Real-time threshold monitoring excludes damaged rolls and surfaces immediate replenishment alerts to procurement.',
    icon: Gauge,
    iconBg: 'from-amber-400 to-orange-500',
  },
];

export default function LandingPage({ showToast }) {
  const [liveStats, setLiveStats] = useState({
    totalProducts: 223,
    totalAvailableRolls: 600,
    totalAvailableMetres: 32000,
    activeVendorsCount: 12,
  });
  const [chartData, setChartData] = useState({
    categoryBreakdown: [],
    recentMovements: [],
  });

  const [activeZone, setActiveZone] = useState('Acrylic Foam');

  const [enquiryForm, setEnquiryForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    tapeCategory: 'Acrylic Foam',
    estimatedMonthlyVolume: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dashboardApi
      .getSummary()
      .then((res) => {
        if (res?.metrics) {
          setLiveStats({
            totalProducts: res.metrics.totalProducts,
            totalAvailableRolls: res.metrics.totalAvailableRolls,
            totalAvailableMetres: res.metrics.totalAvailableMetres,
            activeVendorsCount: res.metrics.activeVendorsCount,
          });
          setChartData({
            categoryBreakdown: res.categoryBreakdown || [],
            recentMovements: res.recentMovements || [],
          });
        }
      })
      .catch(() => {});
  }, []);

  const selectedZoneCategory =
    TAPE_CATEGORIES.find((c) => c.name === activeZone) || TAPE_CATEGORIES[0];
  const selectedZoneTheme = getCategoryTheme(selectedZoneCategory.name);

  async function handleEnquirySubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await enquiriesApi.create(enquiryForm);
      showToast(res.message || 'Enquiry submitted successfully!');
      setEnquiryForm({
        name: '',
        company: '',
        email: '',
        phone: '',
        tapeCategory: 'Acrylic Foam',
        estimatedMonthlyVolume: '',
        message: '',
      });
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to submit enquiry.'), 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <SeoHead
        title="Motobond Industries | Automotive Adhesive Tapes & Roll Inventory Solutions"
        description="Motobond Industries supplies 200+ specialty automotive adhesive tapes to Tier 1 and Tier 2 suppliers with real-time roll-level length traceability."
        path="/"
      />

      {/* Classy Midnight Navy & Royal Sapphire Blue Hero */}
      <section className="relative overflow-hidden bg-[#060E24] text-white">
        <FloatingParticlesField />
        <div
          className="animate-aurora pointer-events-none absolute -inset-12"
          style={{
            backgroundImage:
              'radial-gradient(circle at 80% 18%, rgba(37, 99, 235, 0.42), transparent 44%), radial-gradient(circle at 18% 82%, rgba(14, 165, 233, 0.28), transparent 45%), radial-gradient(circle at 52% 95%, rgba(56, 189, 248, 0.18), transparent 45%)',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-22">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-blue-500/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-sky-200 backdrop-blur-sm">
              <span className="h-2 w-2 animate-ping rounded-full bg-sky-400" />
              Tier 1 &amp; Tier 2 Automotive Supply Partner
            </div>
            <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
              Precision Automotive Bonding.{' '}
              <span className="animate-gradient-x bg-gradient-to-r from-sky-300 via-blue-300 to-cyan-200 bg-clip-text text-transparent">
                Every Metre Tracked.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-300">
              Motobond Industries delivers over 200 engineered adhesive tape grades for automotive
              branding, stickering, structural mounting, and EV assembly—backed by real-time
              roll-level inventory control from receipt to custom shop-floor cutting.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/products"
                className="btn-sheen animate-gradient-x inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:scale-[1.02]"
              >
                Explore 200+ Tape SKUs
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/employee"
                className="btn-sheen inline-flex items-center gap-2 rounded-xl border border-sky-400/40 bg-sky-500/15 px-5 py-3.5 text-sm font-semibold text-sky-100 transition hover:border-sky-300 hover:bg-sky-500/25"
              >
                <Layers className="h-4 w-4 text-sky-300" />
                Employee Portal
              </Link>
              <Link
                to="/admin"
                className="btn-sheen inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/15"
              >
                <ShieldCheck className="h-4 w-4 text-sky-300" />
                Admin Portal
              </Link>
            </div>

            {/* Live Animated Counter KPI Strip */}
            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-blue-400/20 bg-white/5 p-3.5 ring-1 ring-inset ring-white/5 backdrop-blur-md transition hover:bg-white/10">
                <p className="text-[11px] text-blue-200">Active SKUs</p>
                <p className="mt-0.5 font-display text-xl font-bold tabular-nums text-white">
                  <AnimatedCounter value={liveStats.totalProducts} suffix="+" />
                </p>
              </div>
              <div className="rounded-2xl border border-sky-400/20 bg-white/5 p-3.5 ring-1 ring-inset ring-white/5 backdrop-blur-md transition hover:bg-white/10">
                <p className="text-[11px] text-sky-200">Rolls on Shelf</p>
                <p className="mt-0.5 font-display text-xl font-bold tabular-nums text-sky-300">
                  <AnimatedCounter value={liveStats.totalAvailableRolls} />
                </p>
              </div>
              <div className="rounded-2xl border border-cyan-400/20 bg-white/5 p-3.5 ring-1 ring-inset ring-white/5 backdrop-blur-md transition hover:bg-white/10">
                <p className="text-[11px] text-cyan-200">Usable Stock</p>
                <p className="mt-0.5 font-display text-xl font-bold tabular-nums text-cyan-300">
                  <AnimatedCounter value={Math.round(liveStats.totalAvailableMetres)} suffix=" m" />
                </p>
              </div>
              <div className="rounded-2xl border border-indigo-400/20 bg-white/5 p-3.5 ring-1 ring-inset ring-white/5 backdrop-blur-md transition hover:bg-white/10">
                <p className="text-[11px] text-indigo-200">Vendors</p>
                <p className="mt-0.5 font-display text-xl font-bold tabular-nums text-blue-200">
                  <AnimatedCounter value={liveStats.activeVendorsCount} />
                </p>
              </div>
            </div>
          </div>

          {/* Right-side Classy Blue Hero Visual Stack: Studio Product Photography + Animated Slitting */}
          <div className="mt-12 space-y-5 lg:col-span-6 lg:mt-0">
            <div className="animate-float-slow overflow-hidden rounded-3xl border border-sky-400/25 bg-[#09122C] shadow-2xl">
              <img
                src="/images/hero-tapes.jpg"
                alt="Motobond Industries precision automotive adhesive tape rolls in midnight sapphire studio lighting"
                className="h-56 w-full object-cover sm:h-64"
              />
              <div className="flex items-center justify-between border-t border-white/10 px-5 py-3 text-xs">
                <span className="font-semibold text-sky-200">
                  Motobond Automotive Adhesive Series
                </span>
                <span className="rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
                  224+ SKUs Ready
                </span>
              </div>
            </div>
            <AnimatedSlittingMachineGraphic />
          </div>
        </div>
      </section>

      {/* Classy Infinite Automotive Standards Marquee */}
      <InfiniteMarquee
        items={[
          'IATF 16949 Aligned Quality',
          '224+ Automotive Tape SKUs',
          'Exact-Metre Roll Traceability',
          'Tier 1 & Tier 2 OEM Supply',
          '180°C Paint Bake Masking',
          'EV Battery EMI & Thermal Shielding',
          'Multi-Vendor Supply Resilience',
        ]}
      />

      {/* Classy Blue Visual Showcase Gallery: Precision Slitting & EV Automotive Assembly */}
      <section className="border-b border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            <Reveal>
              <div className="group relative overflow-hidden rounded-3xl border border-blue-100 bg-[#060E24] shadow-lg">
                <img
                  src="/images/slitting-facility.jpg"
                  alt="Motobond Industries automated precision tape slitting and rewinding facility"
                  loading="lazy"
                  className="h-64 w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060E24] via-[#060E24]/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <span className="rounded-full bg-blue-600/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-sky-100">
                    Precision Slitting Line
                  </span>
                  <h3 className="mt-2 font-display text-xl font-bold">
                    Automated Jumbo-to-Custom Width Conversion
                  </h3>
                  <p className="mt-1 text-xs text-slate-200">
                    Every slit roll is barcoded with a unique MB-R-xxxxx ID and tracked to the exact metre.
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="group relative overflow-hidden rounded-3xl border border-blue-100 bg-[#060E24] shadow-lg">
                <img
                  src="/images/ev-bonding.jpg"
                  alt="Modern electric vehicle exterior trim and battery pack bonding zones"
                  loading="lazy"
                  className="h-64 w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060E24] via-[#060E24]/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <span className="rounded-full bg-sky-600/85 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                    OEM &amp; EV Assembly
                  </span>
                  <h3 className="mt-2 font-display text-xl font-bold">
                    Exterior Trim, Badging &amp; EV Battery Sealing
                  </h3>
                  <p className="mt-1 text-xs text-slate-200">
                    High-shear acrylic foam and dielectric thermal tapes engineered for Tier 1 &amp; Tier 2 lines.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Interactive Vehicle Bonding Map Graphic Section */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-slate-50 to-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <AutomotiveBlueprintGraphic
                activeZone={activeZone}
                onSelectZone={(zone) => setActiveZone(zone)}
              />
            </div>

            <div className="space-y-5 lg:col-span-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                  Interactive Application Guide
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950">
                  Engineered for Every Vehicle Assembly Zone
                </h2>
              </div>

              <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-md transition duration-300">
                <div
                  className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${selectedZoneTheme.topStrip}`}
                />
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${selectedZoneTheme.badge}`}
                  >
                    {selectedZoneCategory.name}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {selectedZoneCategory.temp}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-slate-950">
                  {selectedZoneCategory.tag}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {selectedZoneCategory.desc}
                </p>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-xs font-semibold text-slate-500">
                    Spec: {selectedZoneCategory.spec}
                  </span>
                  <Link
                    to={`/products?category=${encodeURIComponent(selectedZoneCategory.name)}`}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-700"
                  >
                    Browse SKUs
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-slate-600">
                Motobond Industries pairs bulk multi-vendor procurement with exact roll-by-roll inventory
                accounting—ensuring zero untracked off-cuts and uninterrupted Tier 1 &amp; Tier 2 supply.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Colorful Products & Tape Categories */}
      <section id="categories" className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                Product Portfolio
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                Eight Specialized Automotive Tape Categories
              </h2>
              <p className="mt-3 max-w-2xl text-slate-600">
                Color-coded across widths, thicknesses, and backing chemistries to meet OEM shear,
                peel, and thermal durability standards.
              </p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100"
            >
              View full 200+ SKU catalog
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TAPE_CATEGORIES.map((cat, idx) => {
              const Icon = cat.icon;
              const theme = getCategoryTheme(cat.name);
              return (
                <Reveal key={cat.name} delay={idx * 60}>
                  <Link
                    to={`/products?category=${encodeURIComponent(cat.name)}`}
                    className={`group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl ${theme.borderHover}`}
                  >
                    <div
                      className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${theme.topStrip}`}
                    />
                    <div>
                      <div className="flex items-center justify-between">
                        <div
                          className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-md transition duration-300 group-hover:scale-110 group-hover:rotate-3 ${theme.iconBg}`}
                        >
                          <Icon className="h-6 w-6" />
                        </div>
                        <span
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${theme.badge}`}
                        >
                          {cat.temp}
                        </span>
                      </div>
                      <h3 className="mt-5 font-display text-lg font-bold text-slate-950">{cat.name}</h3>
                      <p className="mt-1 text-xs font-semibold text-slate-500">{cat.tag}</p>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{cat.desc}</p>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
                      <span>{cat.spec}</span>
                      <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-indigo-600" />
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Colorful Industries Served */}
      <section
        id="industries"
        className="border-y border-slate-200 bg-gradient-to-br from-slate-50 via-indigo-50/40 to-emerald-50/40 py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Industries Served
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Trusted Across the Automotive Value Chain
            </h2>
            <p className="mt-3 text-slate-600">
              From vehicle OEM final assembly lines to precision Tier 2 sub-component converters.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {INDUSTRIES.map((item, idx) => (
              <Reveal key={item.title} delay={idx * 75}>
                <div
                  className={`flex h-full flex-col justify-between rounded-2xl border p-6 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-lg ${item.tint}`}
                >
                  <div>
                    <div
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${item.gradient} text-white shadow-sm`}
                    >
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-bold text-slate-950">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">{item.desc}</p>
                  </div>
                  <p className="mt-5 border-t border-slate-200/70 pt-3.5 text-xs font-bold text-slate-900">
                    {item.metric}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120} className="mt-12">
            <AnimatedSupplyChainGraphic />
          </Reveal>
        </div>
      </section>

      {/* Capabilities + Multi-Layer Adhesive Architecture Graphic */}
      <section id="capabilities" className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="space-y-6 lg:col-span-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                  Operational Capabilities
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                  Industrial Slitting Meets Digital Roll Accounting
                </h2>
                <p className="mt-4 text-slate-600">
                  Motobond Industries eliminates blind spots in bulk roll management. Every incoming vendor
                  shipment receives unique roll identifiers, and every shop-floor cut updates remaining
                  metres in real time.
                </p>
              </div>

              <TapeLayerStackGraphic />

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/employee"
                  className="btn-sheen inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 to-sky-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition hover:brightness-110"
                >
                  Launch Employee Portal
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-5 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                >
                  Launch Admin Portal
                </Link>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {CAPABILITIES.map((cap, idx) => {
                const Icon = cap.icon;
                return (
                  <Reveal key={cap.title} delay={idx * 65}>
                    <div className="h-full rounded-3xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 p-6 shadow-xs transition duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${cap.iconBg} text-white shadow-md`}
                      >
                        <Icon className="h-6 w-6" />
                      </div>
                      <h3 className="mt-5 font-display text-base font-bold text-slate-950">{cap.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">{cap.desc}</p>
                    </div>
                  </Reveal>
                );
              })}
              <Reveal delay={200} className="sm:col-span-2">
                <AnimatedQualityGaugeGraphic />
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Live Inventory Analytics & Charts Showcase */}
      {chartData.categoryBreakdown.length > 0 && (
        <section className="border-t border-slate-200 bg-slate-50/80 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                    Real-Time Supply Intelligence
                  </p>
                  <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-950">
                    Live Inventory &amp; Consumption Analytics
                  </h2>
                </div>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Open Full Admin Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <Reveal delay={60}>
                <AnimatedStockMovementChart movements={chartData.recentMovements} />
              </Reveal>
              <Reveal delay={120}>
                <AnimatedDonutChart categoryBreakdown={chartData.categoryBreakdown} />
              </Reveal>
              <Reveal delay={180} className="lg:col-span-2">
                <AnimatedRadarPerformanceChart />
              </Reveal>
            </div>
          </div>
        </section>
      )}

      {/* Contact & Enquiry Section */}
      <section
        id="contact"
        className="border-t border-slate-200 bg-gradient-to-br from-slate-50 via-indigo-50/45 to-emerald-50/45 py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
                B2B Procurement Desk
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950">
                Request Technical Datasheets or Bulk Quotes
              </h2>
              <p className="mt-4 text-slate-600">
                Share your automotive bonding requirements, target roll widths, or monthly metre volume.
                Our engineering sales desk responds within one business day.
              </p>

              <div className="mt-8 space-y-5 rounded-3xl border border-indigo-200/70 bg-white p-6 shadow-sm">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Manufacturing &amp; Slitting Plant</p>
                    <p className="text-sm text-slate-600">
                      Plot 18, SIPCOT Automotive Corridor, Oragadam, Chennai, TN 602105
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Sales &amp; Dispatch Line</p>
                    <p className="text-sm text-slate-600">+91 44 4812 9200 (Mon–Sat, 8:30 AM – 7:00 PM IST)</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-100 text-cyan-600">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Email</p>
                    <p className="text-sm text-slate-600">sales@motobondindustries.com</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleEnquirySubmit}
                className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8"
              >
                <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-indigo-600 via-cyan-500 to-emerald-500" />
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={enquiryForm.name}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, name: e.target.value })}
                      placeholder="e.g., Arjun Deshmukh"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={enquiryForm.company}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, company: e.target.value })}
                      placeholder="Tier 1 / Tier 2 Automotive Supplier"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Business Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={enquiryForm.email}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, email: e.target.value })}
                      placeholder="procurement@company.com"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={enquiryForm.phone}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, phone: e.target.value })}
                      placeholder="+91 98XXX XXXXX"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Tape Category
                    </label>
                    <select
                      value={enquiryForm.tapeCategory}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, tapeCategory: e.target.value })}
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15"
                    >
                      {TAPE_CATEGORIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                      Est. Monthly Volume
                    </label>
                    <input
                      type="text"
                      value={enquiryForm.estimatedMonthlyVolume}
                      onChange={(e) =>
                        setEnquiryForm({ ...enquiryForm, estimatedMonthlyVolume: e.target.value })
                      }
                      placeholder="e.g., 10,000 metres / month"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15"
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Application Details &amp; Width Specifications *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={enquiryForm.message}
                    onChange={(e) => setEnquiryForm({ ...enquiryForm, message: e.target.value })}
                    placeholder="Specify substrate materials, width (mm), temperature exposure, or delivery schedule..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15"
                  />
                </div>

                <div className="mt-6 flex items-center justify-between gap-4">
                  <p className="text-xs text-slate-500">
                    Saved directly to Motobond Industries B2B enquiry ledger.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-sheen inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 to-sky-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition hover:brightness-110 disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" />
                    {submitting ? 'Submitting...' : 'Submit Enquiry'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
