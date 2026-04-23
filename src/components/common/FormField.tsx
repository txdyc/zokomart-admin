import type {ReactNode} from 'react';

interface FormFieldProps {
  label: string;
  children: ReactNode;
  hint?: string;
  className?: string;
}

export default function FormField({label, children, hint, className}: FormFieldProps) {
  return (
    <div className={className ?? 'space-y-2'}>
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</div>
      {children}
      {hint ? <div className="text-xs text-slate-400">{hint}</div> : null}
    </div>
  );
}
