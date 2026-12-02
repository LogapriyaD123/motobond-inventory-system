export function formatCurrency(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatMetres(value) {
  const num = Number(value || 0);
  return `${Number.isInteger(num) ? num : num.toFixed(2)} m`;
}

export function formatDateTime(dateValue) {
  if (!dateValue) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateValue));
}

export function formatDate(dateValue) {
  if (!dateValue) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateValue));
}

export const ROLL_STATUS_META = {
  available: {
    label: 'Full Roll',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  partially_used: {
    label: 'Partially Used',
    classes: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  depleted: {
    label: 'Depleted (0 m)',
    classes: 'bg-slate-100 text-slate-600 border-slate-200',
  },
  damaged: {
    label: 'Damaged (Excluded)',
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export const TXN_TYPE_META = {
  receipt: {
    label: 'Stock Received',
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  cut: {
    label: 'Tape Cut',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  adjustment: {
    label: 'QC Adjustment',
    classes: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};
