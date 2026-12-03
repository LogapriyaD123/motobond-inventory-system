/**
 * Bespoke animated SVG illustrations for Motobond Industries:
 * - AnimatedSlittingMachineGraphic: Rotating jumbo roll, flowing tape web, laser slitter & rewinding cores
 * - RollVisualGraphic: Dynamic concentric tape roll visualizer with rotating core ticks
 * - AutomotiveBlueprintGraphic: Interactive vehicle bonding map with pulsing radar hotspots
 * - TapeLayerStackGraphic: Multi-layer adhesive tape cross-section
 */

export function AnimatedSlittingMachineGraphic() {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#090C1D]/90 p-6 shadow-2xl ring-1 ring-inset ring-white/10 backdrop-blur-2xl">
      <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-400">
            Live Slitting &amp; Winding Line
          </p>
          <p className="mt-0.5 text-xs font-semibold text-white">
            Precision Roll Conversion • Tolerances ±0.2 mm
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-300">
          <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
          Telemetry Active
        </span>
      </div>

      <svg viewBox="0 0 420 205" className="mt-3 w-full" fill="none">
        <defs>
          <linearGradient id="jumboGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
          <linearGradient id="webGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="50%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#FBBF24" />
          </linearGradient>
        </defs>

        {/* Subtle Architectural Grid */}
        <rect x="20" y="156" width="380" height="16" rx="8" fill="#1E293B" stroke="#334155" />

        {/* Outer Counter-Rotating Precision Caliper Ring (Left) */}
        <circle
          cx="88"
          cy="90"
          r="60"
          stroke="#6366F1"
          strokeOpacity="0.28"
          strokeWidth="1.2"
          strokeDasharray="4 6"
          className="animate-spin-reverse"
        />

        {/* Master Jumbo Roll (Left, Spinning) */}
        <g className="animate-spin-slow">
          <circle cx="88" cy="90" r="48" fill="#6366F1" fillOpacity="0.18" stroke="url(#jumboGrad)" strokeWidth="10" />
          <circle cx="88" cy="90" r="32" stroke="#818CF8" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="6 4" />
          <circle cx="88" cy="90" r="18" fill="#0F172A" stroke="#E2E8F0" strokeWidth="2.5" />
          <line x1="88" y1="72" x2="88" y2="108" stroke="#34D399" strokeWidth="2" />
          <line x1="70" y1="90" x2="106" y2="90" stroke="#34D399" strokeWidth="2" />
        </g>

        {/* Guide Rollers */}
        <circle cx="176" cy="54" r="10" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
        <circle cx="242" cy="118" r="10" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />

        {/* Animated Flowing Tape Web */}
        <path
          d="M 118 50 L 176 44 L 242 128 L 328 76"
          stroke="url(#webGrad)"
          strokeWidth="5"
          strokeLinecap="round"
          className="animate-tape-flow"
        />

        {/* Laser Precision Slitter Blade with Pulsing Node */}
        <line x1="210" y1="26" x2="210" y2="152" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="3 3" />
        <circle cx="210" cy="86" r="10" fill="#FBBF24" className="animate-pulse-halo" />
        <circle cx="210" cy="86" r="4.5" fill="#FBBF24" stroke="#FFFFFF" strokeWidth="1.5" />
        <rect x="195" y="16" width="30" height="15" rx="5" fill="#F59E0B" />
        <text x="210" y="26.5" textAnchor="middle" fill="#0F172A" fontSize="7" fontWeight="800">
          CUT
        </text>

        {/* Outer Counter-Rotating Precision Caliper Ring (Right) */}
        <circle
          cx="332"
          cy="98"
          r="46"
          stroke="#10B981"
          strokeOpacity="0.32"
          strokeWidth="1.2"
          strokeDasharray="3 5"
          className="animate-spin-reverse"
        />

        {/* Finished Winding Roll (Right, Spinning) */}
        <g className="animate-spin-slow">
          <circle cx="332" cy="98" r="36" fill="#10B981" fillOpacity="0.18" stroke="#10B981" strokeWidth="8" />
          <circle cx="332" cy="98" r="15" fill="#0F172A" stroke="#FBBF24" strokeWidth="2.5" />
          <line x1="332" y1="83" x2="332" y2="113" stroke="#FBBF24" strokeWidth="2" />
          <line x1="317" y1="98" x2="347" y2="98" stroke="#FBBF24" strokeWidth="2" />
        </g>

        {/* Labels */}
        <text x="88" y="186" textAnchor="middle" fill="#94A3B8" fontSize="9" fontWeight="600">
          JUMBO ROLL (100 m)
        </text>
        <text x="210" y="186" textAnchor="middle" fill="#FBBF24" fontSize="9" fontWeight="700">
          −35 m CUT
        </text>
        <text x="332" y="186" textAnchor="middle" fill="#34D399" fontSize="9" fontWeight="600">
          SHELF (65 m)
        </text>
      </svg>
    </div>
  );
}

export function RollVisualGraphic({
  remainingLength = 65,
  originalLength = 100,
  status = 'partially_used',
  accentColor = '#6366F1',
  size = 112,
}) {
  const ratio = originalLength > 0 ? Math.max(0, Math.min(1, remainingLength / originalLength)) : 0;
  const coreRadius = 17;
  const maxTapeThickness = 30;
  const outerRadius = coreRadius + ratio * maxTapeThickness;

  const isDamaged = status === 'damaged';
  const isDepleted = status === 'depleted' || ratio <= 0;
  const strokeColor = isDamaged ? '#E11D48' : isDepleted ? '#94A3B8' : accentColor;
  const fillRing = isDamaged ? '#FFE4E6' : isDepleted ? '#F1F5F9' : `${accentColor}22`;
  const gradId = `rollGrad-${accentColor.replace('#', '')}-${size}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      className="shrink-0 drop-shadow-sm"
      aria-label={`Tape roll visual showing ${Math.round(ratio * 100)}% remaining`}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.95" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* Outer dashed guide showing original full roll size */}
      <circle
        cx="60"
        cy="60"
        r={coreRadius + maxTapeThickness}
        stroke="#CBD5E1"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />

      {/* Active remaining tape mass */}
      {!isDepleted && (
        <circle
          cx="60"
          cy="60"
          r={outerRadius}
          fill={fillRing}
          stroke={isDamaged ? '#E11D48' : `url(#${gradId})`}
          strokeWidth={Math.max(4, ratio * 16)}
          className="transition-all duration-500"
        />
      )}

      {/* Rotating concentric alignment ring */}
      {ratio > 0.35 && !isDamaged && (
        <circle
          cx="60"
          cy="60"
          r={coreRadius + ratio * maxTapeThickness * 0.55}
          stroke={strokeColor}
          strokeOpacity="0.38"
          strokeWidth="1.2"
          strokeDasharray="6 4"
          className="animate-spin-slow"
        />
      )}

      {/* Animated peeling tail strip */}
      {!isDepleted && (
        <path
          d={`M ${60 + outerRadius - 2} 60 L 112 60`}
          stroke={strokeColor}
          strokeWidth="4"
          strokeLinecap="round"
          className={!isDamaged ? 'animate-tape-flow' : ''}
        />
      )}

      {/* Inner Core */}
      <circle cx="60" cy="60" r={coreRadius} fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
      <circle cx="60" cy="60" r="10" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.2" />

      {/* Center percentage label */}
      <text
        x="60"
        y="63"
        textAnchor="middle"
        fill={isDamaged ? '#BE123C' : '#0F172A'}
        fontSize="9.5"
        fontWeight="700"
        fontFamily="Inter, sans-serif"
      >
        {isDamaged ? 'DMG' : `${Math.round(ratio * 100)}%`}
      </text>
    </svg>
  );
}

export function AutomotiveBlueprintGraphic({ activeZone, onSelectZone }) {
  const zones = [
    {
      id: 'Acrylic Foam',
      label: 'Side Molding & Cladding',
      cx: 265,
      cy: 172,
      color: '#6366F1',
      badge: 'ACF',
    },
    {
      id: 'Structural Bonding',
      label: 'Sunroof & Roof Frame',
      cx: 315,
      cy: 86,
      color: '#14B8A6',
      badge: 'STR',
    },
    {
      id: 'Double-Sided PET',
      label: 'Emblems & Instrument Cluster',
      cx: 132,
      cy: 142,
      color: '#06B6D4',
      badge: 'PET',
    },
    {
      id: 'Thermal & EMI Shielding',
      label: 'EV Battery & Powertrain',
      cx: 315,
      cy: 196,
      color: '#10B981',
      badge: 'EMI',
    },
    {
      id: 'High-Temp Masking',
      label: 'OEM Paint & Clearcoat',
      cx: 458,
      cy: 122,
      color: '#F59E0B',
      badge: 'HTM',
    },
    {
      id: 'Wire Harness & NVH',
      label: 'Cabin Loom & Acoustic NVH',
      cx: 222,
      cy: 120,
      color: '#A855F7',
      badge: 'NVH',
    },
  ];

  return (
    <div className="relative overflow-hidden rounded-3xl border border-indigo-400/25 bg-gradient-to-br from-[#060714] via-[#111536] to-[#081D26] p-6 text-white shadow-2xl">
      {/* High-Tech Laser Scan Beam */}
      <div className="animate-scan-sweep pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-cyan-400/15 to-transparent" />
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(rgba(99,102,241,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.12) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
            Interactive Vehicle Bonding Map
          </span>
          <h3 className="mt-2 font-display text-lg font-bold text-white">
            Where Motobond Tapes Engineer Modern Vehicles
          </h3>
        </div>
        <span className="text-xs text-slate-400">Click any pulsing hotspot</span>
      </div>

      <div className="relative mt-4">
        <svg viewBox="0 0 620 260" className="w-full" fill="none">
          <defs>
            <linearGradient id="carBodyGrad" x1="60" y1="70" x2="540" y2="210" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#4338CA" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#0891B2" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="batteryGlow" x1="200" y1="190" x2="420" y2="190" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
          </defs>

          {/* Ground Shadow */}
          <ellipse cx="310" cy="224" rx="235" ry="12" fill="#020617" fillOpacity="0.7" />

          {/* Car Silhouette */}
          <path
            d="M78 175 C78 152, 92 135, 128 128 L195 114 L258 78 C275 68, 305 66, 355 68 L430 75 C462 79, 492 98, 514 125 L536 144 C548 154, 550 175, 540 186 L516 189 C512 162, 468 162, 464 189 L204 189 C200 162, 156 162, 152 189 L92 187 C81 186, 78 181, 78 175 Z"
            fill="url(#carBodyGrad)"
            stroke="#818CF8"
            strokeWidth="2.2"
          />

          {/* Cabin Windows */}
          <path
            d="M214 114 L264 82 C278 75, 305 74, 344 75 L344 116 L214 114 Z"
            fill="#060714"
            fillOpacity="0.8"
            stroke="#67E8F9"
            strokeWidth="1.4"
          />
          <path
            d="M356 76 L418 82 C442 85, 462 98, 476 116 L356 116 L356 76 Z"
            fill="#060714"
            fillOpacity="0.8"
            stroke="#67E8F9"
            strokeWidth="1.4"
          />

          {/* EV Battery Pack Underbody Highlight */}
          <rect
            x="222"
            y="188"
            width="210"
            height="14"
            rx="5"
            fill="url(#batteryGlow)"
            fillOpacity="0.35"
            stroke="#34D399"
            strokeWidth="1.6"
          />

          {/* Animated Side Molding Strip */}
          <path
            d="M214 168 L442 166"
            stroke="#34D399"
            strokeWidth="4"
            strokeLinecap="round"
            className="animate-tape-flow"
          />

          {/* Wheels */}
          <circle cx="178" cy="190" r="28" fill="#0F172A" stroke="#94A3B8" strokeWidth="3.5" />
          <circle cx="178" cy="190" r="14" fill="#1E293B" stroke="#34D399" strokeWidth="2" />
          <circle cx="490" cy="190" r="28" fill="#0F172A" stroke="#94A3B8" strokeWidth="3.5" />
          <circle cx="490" cy="190" r="14" fill="#1E293B" stroke="#34D399" strokeWidth="2" />

          {/* Interactive Pulsing Hotspots */}
          {zones.map((z) => {
            const isActive = activeZone === z.id;
            return (
              <g
                key={z.id}
                onClick={() => onSelectZone && onSelectZone(z.id)}
                className="cursor-pointer"
              >
                <circle
                  cx={z.cx}
                  cy={z.cy}
                  r="16"
                  fill={z.color}
                  className="animate-pulse-halo"
                />
                <circle
                  cx={z.cx}
                  cy={z.cy}
                  r={isActive ? 19 : 14}
                  fill={z.color}
                  fillOpacity={isActive ? 0.38 : 0.2}
                />
                <circle
                  cx={z.cx}
                  cy={z.cy}
                  r="9"
                  fill={z.color}
                  stroke="#FFFFFF"
                  strokeWidth={isActive ? 2.8 : 2}
                />
                <text
                  x={z.cx}
                  y={z.cy + 3}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="6.5"
                  fontWeight="800"
                  fontFamily="Inter, sans-serif"
                >
                  {z.badge}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Zone Pill Legend */}
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {zones.map((z) => {
            const isActive = activeZone === z.id;
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => onSelectZone && onSelectZone(z.id)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${
                  isActive
                    ? 'border-emerald-400 bg-white/15 text-white shadow-sm'
                    : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/30 hover:text-white'
                }`}
              >
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: z.color }}
                />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{z.id}</p>
                  <p className="truncate text-[10px] text-slate-400">{z.label}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function TapeLayerStackGraphic() {
  const layers = [
    {
      title: 'Release Liner',
      spec: 'Siliconized PE / Glassine Film',
      color: 'from-indigo-500 to-violet-600',
    },
    {
      title: 'High-Tack Skin Adhesive',
      spec: 'Modified Acrylic (LSE Plastic Ready)',
      color: 'from-cyan-500 to-teal-500',
    },
    {
      title: 'Viscoelastic Core / Carrier',
      spec: 'Closed-Cell Foam, PET, or Cu Foil',
      color: 'from-emerald-500 to-green-500',
    },
    {
      title: 'Structural Anchor Layer',
      spec: '-40°C to 180°C Shear Stability',
      color: 'from-amber-400 to-orange-500',
    },
  ];

  return (
    <div className="rounded-3xl border border-indigo-200/70 bg-gradient-to-br from-white via-indigo-50/40 to-emerald-50/50 p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            Multi-Layer Tape Architecture
          </p>
          <h3 className="mt-1 font-display text-lg font-bold text-slate-950">
            Engineered Adhesive Anatomy
          </h3>
        </div>
        <RollVisualGraphic remainingLength={75} originalLength={100} accentColor="#6366F1" size={68} />
      </div>

      <div className="mt-5 space-y-2.5">
        {layers.map((layer, idx) => (
          <div
            key={layer.title}
            className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
          >
            <div
              className={`flex h-9 w-16 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r ${layer.color} text-xs font-extrabold text-white shadow-xs`}
            >
              L{idx + 1}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900">{layer.title}</p>
              <p className="text-xs text-slate-500">{layer.spec}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FloatingParticlesField() {
  const nodes = [
    { cx: 120, cy: 80, r: 3, color: '#818CF8', delay: '0s' },
    { cx: 340, cy: 140, r: 4, color: '#34D399', delay: '1.1s' },
    { cx: 560, cy: 65, r: 2.5, color: '#38BDF8', delay: '0.6s' },
    { cx: 780, cy: 190, r: 3.5, color: '#FBBF24', delay: '1.8s' },
    { cx: 980, cy: 95, r: 3, color: '#A78BFA', delay: '0.4s' },
    { cx: 220, cy: 310, r: 3, color: '#34D399', delay: '2.1s' },
    { cx: 640, cy: 330, r: 4, color: '#818CF8', delay: '1.4s' },
    { cx: 1080, cy: 280, r: 3, color: '#38BDF8', delay: '0.9s' },
  ];

  return (
    <svg
      viewBox="0 0 1200 400"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M120 80 L340 140 L560 65 L780 190 L980 95"
        stroke="#6366F1"
        strokeOpacity="0.22"
        strokeWidth="1.2"
        className="animate-tape-flow"
      />
      <path
        d="M220 310 L640 330 L1080 280"
        stroke="#10B981"
        strokeOpacity="0.2"
        strokeWidth="1.2"
        className="animate-tape-flow"
      />
      {nodes.map((n, i) => (
        <g key={i} style={{ animationDelay: n.delay }} className="animate-float-slow">
          <circle cx={n.cx} cy={n.cy} r={n.r * 3} fill={n.color} fillOpacity="0.16" />
          <circle cx={n.cx} cy={n.cy} r={n.r} fill={n.color} />
        </g>
      ))}
    </svg>
  );
}

export function AnimatedSupplyChainGraphic() {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-indigo-400/20 bg-gradient-to-r from-[#070919] via-[#101638] to-[#081F26] p-6 text-white shadow-xl sm:p-8">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-300">
            End-to-End Supply Architecture
          </span>
          <h3 className="mt-1 font-display text-xl font-bold text-white">
            From 12 Bulk Tape Converters to Tier 1 &amp; Tier 2 Assembly Lines
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
          <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
          Zero-Gap Traceability
        </span>
      </div>

      <svg viewBox="0 0 860 175" className="mt-5 w-full" fill="none">
        <defs>
          <linearGradient id="flowLine1" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#34D399" />
          </linearGradient>
          <linearGradient id="flowLine2" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#FBBF24" />
          </linearGradient>
        </defs>

        {/* Animated Connection Curves */}
        <path
          d="M 210 85 C 270 85, 270 85, 330 85"
          stroke="url(#flowLine1)"
          strokeWidth="3.5"
          className="animate-tape-flow"
        />
        <path
          d="M 530 85 C 590 85, 590 85, 650 85"
          stroke="url(#flowLine2)"
          strokeWidth="3.5"
          className="animate-tape-flow"
        />

        {/* Node 1: Bulk Vendors */}
        <rect x="20" y="34" width="190" height="102" rx="18" fill="#13193A" stroke="#6366F1" strokeWidth="1.8" />
        <circle cx="52" cy="64" r="14" fill="#6366F1" fillOpacity="0.25" stroke="#818CF8" strokeWidth="1.5" />
        <text x="52" y="68" textAnchor="middle" fill="#E0E7FF" fontSize="10" fontWeight="800">
          12
        </text>
        <text x="76" y="68" fill="#FFFFFF" fontSize="12" fontWeight="700">
          Bulk Vendors
        </text>
        <text x="36" y="96" fill="#94A3B8" fontSize="10">
          Jumbo rolls received &amp;
        </text>
        <text x="36" y="112" fill="#A5B4FC" fontSize="10" fontWeight="600">
          assigned MB-R-xxxxx IDs
        </text>

        {/* Node 2: Motobond Hub (Center) */}
        <rect x="330" y="24" width="200" height="122" rx="20" fill="#0B292F" stroke="#10B981" strokeWidth="2" />
        <circle cx="430" cy="60" r="18" fill="#10B981" fillOpacity="0.2" stroke="#34D399" strokeWidth="2" className="animate-spin-slow" strokeDasharray="5 3" />
        <text x="430" y="64" textAnchor="middle" fill="#6EE7B7" fontSize="9.5" fontWeight="800">
          HUB
        </text>
        <text x="430" y="96" textAnchor="middle" fill="#FFFFFF" fontSize="12.5" fontWeight="700">
          Motobond Slitting Hub
        </text>
        <text x="430" y="114" textAnchor="middle" fill="#94A3B8" fontSize="10">
          Cut exact metres • Return
        </text>
        <text x="430" y="129" textAnchor="middle" fill="#34D399" fontSize="10" fontWeight="600">
          remaining roll to shelf
        </text>

        {/* Node 3: Tier 1 & 2 OEMs */}
        <rect x="650" y="34" width="190" height="102" rx="18" fill="#2A1D12" stroke="#F59E0B" strokeWidth="1.8" />
        <circle cx="682" cy="64" r="14" fill="#F59E0B" fillOpacity="0.22" stroke="#FBBF24" strokeWidth="1.5" />
        <text x="682" y="68" textAnchor="middle" fill="#FEF3C7" fontSize="9" fontWeight="800">
          OEM
        </text>
        <text x="706" y="68" fill="#FFFFFF" fontSize="12" fontWeight="700">
          Tier 1 &amp; 2 Lines
        </text>
        <text x="666" y="96" fill="#CBD5E1" fontSize="10">
          JIT automotive branding,
        </text>
        <text x="666" y="112" fill="#FCD34D" fontSize="10" fontWeight="600">
          trim &amp; EV battery packs
        </text>
      </svg>
    </div>
  );
}

export function AnimatedQualityGaugeGraphic() {
  const gauges = [
    { label: 'Roll Traceability', value: '100%', pct: 100, color: '#10B981' },
    { label: 'Thermal Peak', value: '180°C', pct: 88, color: '#F59E0B' },
    { label: 'SKU Readiness', value: '96.8%', pct: 97, color: '#6366F1' },
  ];

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-600">
            Live QA Telemetry
          </p>
          <h3 className="mt-1 font-display text-lg font-bold text-slate-950">
            Plant Performance &amp; Yield Gauges
          </h3>
        </div>
        <span className="h-2.5 w-2.5 animate-ping rounded-full bg-emerald-500" />
      </div>

      <div className="mt-5 grid grid-cols-3 gap-4">
        {gauges.map((g) => {
          const r = 30;
          const circ = 2 * Math.PI * r;
          const offset = circ - (g.pct / 100) * circ;
          return (
            <div key={g.label} className="flex flex-col items-center rounded-2xl bg-slate-50 p-3 text-center">
              <svg width="78" height="78" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r={r} fill="none" stroke="#E2E8F0" strokeWidth="6" />
                <circle
                  cx="40"
                  cy="40"
                  r={r}
                  fill="none"
                  stroke={g.color}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={offset}
                  transform="rotate(-90 40 40)"
                />
                <text
                  x="40"
                  y="44"
                  textAnchor="middle"
                  fill="#0F172A"
                  fontSize="11"
                  fontWeight="800"
                  fontFamily="Inter, sans-serif"
                >
                  {g.value}
                </text>
              </svg>
              <span className="mt-1.5 text-[11px] font-semibold text-slate-700">{g.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
