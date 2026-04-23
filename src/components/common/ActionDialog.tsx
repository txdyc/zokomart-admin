import {useEffect, useState} from 'react';
import FormField from './FormField';

interface ActionDialogProps {
  open: boolean;
  title: string;
  confirmLabel: string;
  requireReason?: boolean;
  showReasonField?: boolean;
  reasonLabel?: string;
  description?: string;
  onConfirm: (reason: string) => Promise<void> | void;
  onClose: () => void;
}

export default function ActionDialog({
  open,
  title,
  confirmLabel,
  requireReason = false,
  showReasonField = true,
  reasonLabel = '操作原因',
  description,
  onConfirm,
  onClose,
}: ActionDialogProps) {
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setReason('');
      setSubmitting(false);
    }
  }, [open]);

  if (!open) {
    return null;
  }

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await onConfirm(reason);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        {description ? <p className="mt-2 text-sm text-slate-500">{description}</p> : null}
        {showReasonField ? (
          <div className="mt-4">
            <FormField label={reasonLabel}>
              <textarea
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                rows={4}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-blue-500"
                placeholder={requireReason ? '请输入操作原因' : '可选备注'}
              />
            </FormField>
          </div>
        ) : null}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting || (requireReason && reason.trim().length === 0)}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? '处理中...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
