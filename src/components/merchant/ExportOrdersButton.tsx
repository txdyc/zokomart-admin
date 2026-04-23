import {useState} from 'react';
import {exportAdminMerchantOrders} from '../../api/adminApi';
import {readApiError} from '../../api/http';
import type {MerchantOrderFilters} from '../../types';

interface ExportOrdersButtonProps {
  merchantId: string;
  merchantCode: string;
  filters: MerchantOrderFilters;
  disabled: boolean;
}

function buildFilename(merchantCode: string) {
  const stamp = new Date().toISOString().slice(0, 19).replaceAll(':', '').replace('T', '-');
  return `merchant-${merchantCode}-orders-${stamp}.csv`;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export default function ExportOrdersButton({merchantId, merchantCode, filters, disabled}: ExportOrdersButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    setLoading(true);
    setError(null);

    try {
      const blob = await exportAdminMerchantOrders(merchantId, filters);
      downloadBlob(blob, buildFilename(merchantCode));
    } catch (requestError) {
      setError(readApiError(requestError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <button
        type="button"
        disabled={disabled || loading}
        onClick={handleClick}
        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {loading ? '导出中...' : '导出当前订单'}
      </button>
      {error ? <p className="text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}
