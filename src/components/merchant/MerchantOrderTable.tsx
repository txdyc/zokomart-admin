import {Link} from 'react-router-dom';
import type {AdminMerchantOrderListResponse} from '../../api/contracts';
import PageState from '../common/PageState';
import StatusBadge from '../common/StatusBadge';

interface MerchantOrderTableProps {
  data: AdminMerchantOrderListResponse | null;
  loading: boolean;
  error: string | null;
  onPageChange: (page: number) => void;
}

function formatDateTime(value: string | null) {
  return value ? new Date(value).toLocaleString() : '—';
}

export default function MerchantOrderTable({data, loading, error, onPageChange}: MerchantOrderTableProps) {
  if (loading) {
    return <PageState kind="loading" title="正在加载关联订单" />;
  }

  if (error) {
    return <PageState kind="error" title="关联订单加载失败" description={error} />;
  }

  if (!data || !data.items.length) {
    return <PageState kind="no-results" title="当前筛选下没有订单" description="尝试调整订单状态、支付状态或时间范围。" />;
  }

  const totalPages = Math.max(1, Math.ceil(data.total / data.pageSize));

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3">订单</th>
              <th className="px-4 py-3">买家</th>
              <th className="px-4 py-3">订单状态</th>
              <th className="px-4 py-3">支付状态</th>
              <th className="px-4 py-3">支付到期</th>
              <th className="px-4 py-3">金额</th>
              <th className="px-4 py-3 text-right">跳转</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((order) => (
              <tr key={order.id} className="border-t border-slate-100">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">{order.orderNumber}</p>
                  <p className="text-xs text-slate-400">{formatDateTime(order.createdAt)}</p>
                </td>
                <td className="px-4 py-3 text-slate-600">{order.buyerId}</td>
                <td className="px-4 py-3"><StatusBadge status={order.status} /></td>
                <td className="px-4 py-3"><StatusBadge status={order.paymentIntent.status ?? 'UNKNOWN'} /></td>
                <td className="px-4 py-3 text-slate-600">{formatDateTime(order.paymentIntent.expiresAt)}</td>
                <td className="px-4 py-3 text-slate-600">{order.currencyCode} {order.totalAmount}</td>
                <td className="px-4 py-3 text-right">
                  <Link
                    to={`/order-directory?merchantId=${encodeURIComponent(order.merchantId)}&orderId=${encodeURIComponent(order.id)}`}
                    className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-200"
                  >
                    查看订单
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>第 {data.page} / {totalPages} 页，共 {data.total} 条</span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={data.page <= 1}
            onClick={() => onPageChange(data.page - 1)}
            className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            上一页
          </button>
          <button
            type="button"
            disabled={data.page >= totalPages}
            onClick={() => onPageChange(data.page + 1)}
            className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            下一页
          </button>
        </div>
      </div>
    </div>
  );
}
