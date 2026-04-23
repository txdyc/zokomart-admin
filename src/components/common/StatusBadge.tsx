import {cn} from '../../lib/utils';

interface StatusBadgeProps {
  status: string | null | undefined;
}

const statusStyles: Record<string, string> = {
  APPROVED: 'bg-emerald-100 text-emerald-700',
  ACTIVE: 'bg-emerald-100 text-emerald-700',
  CREATED: 'bg-sky-100 text-sky-700',
  PENDING_REVIEW: 'bg-amber-100 text-amber-700',
  PENDING_PAYMENT: 'bg-amber-100 text-amber-700',
  INACTIVE: 'bg-slate-200 text-slate-700',
  SUSPENDED: 'bg-rose-100 text-rose-700',
  REJECTED: 'bg-rose-100 text-rose-700',
  CANCELLED: 'bg-rose-100 text-rose-700',
  PAID: 'bg-emerald-100 text-emerald-700',
  PROCESSING: 'bg-sky-100 text-sky-700',
  SHIPPED: 'bg-indigo-100 text-indigo-700',
  DELIVERED: 'bg-violet-100 text-violet-700',
};

export default function StatusBadge({status}: StatusBadgeProps) {
  const normalized = (status ?? 'UNKNOWN').toUpperCase();

  return (
    <span
      className={cn(
        'inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide',
        statusStyles[normalized] ?? 'bg-slate-200 text-slate-700',
      )}
    >
      {normalized.replaceAll('_', ' ')}
    </span>
  );
}
