import {AlertCircle, Inbox, LoaderCircle, SearchX} from 'lucide-react';

type PageStateKind = 'loading' | 'error' | 'empty' | 'no-results';

interface PageStateProps {
  kind: PageStateKind;
  title: string;
  description?: string;
}

const iconMap = {
  loading: LoaderCircle,
  error: AlertCircle,
  empty: Inbox,
  'no-results': SearchX,
} satisfies Record<PageStateKind, typeof LoaderCircle>;

export default function PageState({kind, title, description}: PageStateProps) {
  const Icon = iconMap[kind];

  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <Icon className={kind === 'loading' ? 'mb-4 size-8 animate-spin text-blue-600' : 'mb-4 size-8 text-slate-500'} />
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      {description ? <p className="mt-2 max-w-md text-sm text-slate-500">{description}</p> : null}
    </div>
  );
}
