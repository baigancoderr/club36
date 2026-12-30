import { CheckCircle2, Clock, XCircle, AlertCircle } from 'lucide-react';

export default function StatusBadge({ status }) {
  const s = (status || '').toLowerCase();

  if (
    s === 'completed' ||
    s === 'confirmed' ||
    s === 'active' ||
    s === 'success' ||
    s === 'resolved' ||
    s === 'enabled'
  ) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-0.5 rounded-full whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span>{status}</span>
      </span>
    );
  }

  if (s === 'pending' || s === 'in progress') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 bg-amber-500/15 border border-amber-400/35 px-2.5 py-0.5 rounded-full whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        <span>{status}</span>
      </span>
    );
  }

  if (s === 'open') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 bg-cyan-500/15 border border-cyan-400/35 px-2.5 py-0.5 rounded-full whitespace-nowrap">
        <AlertCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
        <span>{status}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-300 bg-rose-500/15 border border-rose-400/35 px-2.5 py-0.5 rounded-full whitespace-nowrap">
      <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
      <span>{status}</span>
    </span>
  );
}
