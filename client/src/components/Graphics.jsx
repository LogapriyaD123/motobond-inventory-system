/**
 * Bespoke industrial SVG illustrations for Motobond Industries:
 * - Dynamic concentric tape roll visualizer (shrinks live as tape is cut)
 * - Automotive bonding blueprint SVG showing tape zones on a modern EV/SUV
 * - Multi-layer adhesive tape engineering cross-section graphic
 */

export function RollVisualGraphic({
  remainingLength = 65,
  originalLength = 100,
  status = 'partially_used',
  accentColor = '#E11D48',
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
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.9" />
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
        />
      )}

      {/* Concentric layer lines */}
      {ratio > 0.35 && !isDamaged && (
        <circle
          cx="60"
          cy="60"
          r={coreRadius + ratio * maxTapeThickness * 0.55}
          stroke={strokeColor}
          strokeOpacity="0.3"
          strokeWidth="1"
        />
      )}

      {/* Tail strip peeling off */}
      {!isDepleted && (
        <path
          d={`M ${60 + outerRadius - 2} 60 L 112 60`}
          stroke={strokeColor}
          strokeWidth="4"
          strokeLinecap="round"
        />
      )}

      {/* Inner Core */}
      <circle cx="60" cy="60" r={coreRadius} fill="#FFFFFF" stroke="#27272A" strokeWidth="3" />
      <circle cx="60" cy="60" r="10" fill="#F4F4F5" stroke="#A1A1AA" strokeWidth="1.2" />

      {/* Center percentage label */}
      <text
        x="60"
        y="63"
        textAnchor="middle"
        fill={isDamaged ? '#BE123C' : '#09090B'}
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
      color: '#E11D48',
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
      color: '#F59E0B',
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
      color: '#F97316',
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
    <div className="relative overflow-hidden rounded-3xl border border-rose-500/20 bg-gradient-to-br from-[#0D0F17] via-[#1E1326] to-[#121622] p-6 text-white shadow-2xl">
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(rgba(251,113,133,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(245,158,11,0.12) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-rose-300">
            Interactive Vehicle Bonding Map
          </span>
          <h3 className="mt-2 font-display text-lg font-bold text-white">
            Where Motobond Tapes Engineer Modern Vehicles
          </h3>
        </div>
        <span className="text-xs text-slate-400">Click any hotspot to inspect tape grade</span>
      </div>

      <div className="relative mt-4">
        <svg viewBox="0 0 620 260" className="w-full" fill="none">
          <defs>
            <linearGradient id="carBodyGrad" x1="60" y1="70" x2="540" y2="210" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#9F1239" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#D97706" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#6D28D9" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="batteryGlow" x1="200" y1="190" x2="420" y2="190" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>

          {/* Ground Shadow */}
          <ellipse cx="310" cy="224" rx="235" ry="12" fill="#020617" fillOpacity="0.7" />

          {/* Car Silhouette */}
          <path
            d="M78 175 C78 152, 92 135, 128 128 L195 114 L258 78 C275 68, 305 66, 355 68 L430 75 C462 79, 492 98, 514 125 L536 144 C548 154, 550 175, 540 186 L516 189 C512 162, 468 162, 464 189 L204 189 C200 162, 156 162, 152 189 L92 187 C81 186, 78 181, 78 175 Z"
            fill="url(#carBodyGrad)"
            stroke="#FB7185"
            strokeWidth="2.2"
          />

          {/* Cabin Windows */}
          <path
            d="M214 114 L264 82 C278 75, 305 74, 344 75 L344 116 L214 114 Z"
            fill="#0B0D14"
            fillOpacity="0.8"
            stroke="#FDBA74"
            strokeWidth="1.4"
          />
          <path
            d="M356 76 L418 82 C442 85, 462 98, 476 116 L356 116 L356 76 Z"
            fill="#0B0D14"
            fillOpacity="0.8"
            stroke="#FDBA74"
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
            stroke="#10B981"
            strokeWidth="1.6"
          />

          {/* Side Molding Strip */}
          <path d="M214 168 L442 166" stroke="#FBBF24" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.9" />

          {/* Wheels */}
          <circle cx="178" cy="190" r="28" fill="#0F172A" stroke="#A1A1AA" strokeWidth="3.5" />
          <circle cx="178" cy="190" r="14" fill="#18181B" stroke="#FB7185" strokeWidth="2" />
          <circle cx="490" cy="190" r="28" fill="#0F172A" stroke="#A1A1AA" strokeWidth="3.5" />
          <circle cx="490" cy="190" r="14" fill="#18181B" stroke="#FB7185" strokeWidth="2" />

          {/* Interactive Hotspots */}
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
                  r={isActive ? 20 : 15}
                  fill={z.color}
                  fillOpacity={isActive ? 0.35 : 0.2}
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
                    ? 'border-amber-400 bg-white/15 text-white shadow-sm'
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
      color: 'from-rose-500 to-red-600',
    },
    {
      title: 'High-Tack Skin Adhesive',
      spec: 'Modified Acrylic (LSE Plastic Ready)',
      color: 'from-amber-400 to-orange-500',
    },
    {
      title: 'Viscoelastic Core / Carrier',
      spec: 'Closed-Cell Foam, PET, or Cu Foil',
      color: 'from-violet-500 to-fuchsia-500',
    },
    {
      title: 'Structural Anchor Layer',
      spec: '-40°C to 180°C Shear Stability',
      color: 'from-emerald-500 to-teal-500',
    },
  ];

  return (
    <div className="rounded-3xl border border-rose-200/70 bg-gradient-to-br from-white via-rose-50/40 to-amber-50/50 p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
            Multi-Layer Tape Architecture
          </p>
          <h3 className="mt-1 font-display text-lg font-bold text-slate-950">
            Engineered Adhesive Anatomy
          </h3>
        </div>
        <RollVisualGraphic remainingLength={75} originalLength={100} accentColor="#E11D48" size={68} />
      </div>

      <div className="mt-5 space-y-2.5">
        {layers.map((layer, idx) => (
          <div
            key={layer.title}
            className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs"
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
