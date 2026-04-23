import type {AdminMerchantDetailResponse} from '../../api/contracts';
import PageState from '../common/PageState';
import StatusBadge from '../common/StatusBadge';

interface MerchantInsightPanelProps {
  mode?: 'manage' | 'read-only' | 'merchant-admin';
  detail: AdminMerchantDetailResponse | null;
  loading: boolean;
  error: string | null;
  onStatusFilterSelect: (status: string) => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onSuspend?: (id: string) => void;
  onReactivate?: (id: string) => void;
  onEdit?: (id: string) => void;
}

function formatDateTime(value: string) {
  return new Date(value).toLocaleString();
}

function SummaryCard({label, value}: {label: string; value: string | number}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}

export default function MerchantInsightPanel({
  mode = 'manage',
  detail,
  loading,
  error,
  onStatusFilterSelect,
  onApprove,
  onReject,
  onSuspend,
  onReactivate,
  onEdit,
}: MerchantInsightPanelProps) {
  if (loading) {
    return <PageState kind="loading" title="正在加载商家经营概览" />;
  }

  if (error) {
    return <PageState kind="error" title="商家经营概览加载失败" description={error} />;
  }

  if (!detail) {
    return <PageState kind="empty" title="请选择商家" description="从左侧列表选择商家后查看经营详情。" />;
  }

  const merchant = detail.merchant;
  const canManage = mode === 'manage';
  const canEditMerchant = mode === 'merchant-admin';
  if (!merchant) {
    return <PageState kind="error" title="商家详情结构异常" description="后端返回了不完整的商家详情，请刷新后重试。" />;
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">商家概览</p>
            <h3 className="mt-1 text-xl font-semibold text-slate-900">{merchant.displayName}</h3>
            <p className="mt-1 text-sm text-slate-500">{merchant.merchantCode} · {merchant.merchantType}</p>
          </div>
          {canManage || canEditMerchant ? (
            <div className="flex flex-wrap gap-2">
              {canManage && merchant.status === 'PENDING_REVIEW' ? (
                <>
                  <button type="button" onClick={() => onApprove?.(merchant.id)} className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">审核通过</button>
                  <button type="button" onClick={() => onReject?.(merchant.id)} className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">驳回</button>
                </>
              ) : null}
              {canManage && merchant.status === 'APPROVED' ? (
                <button type="button" onClick={() => onSuspend?.(merchant.id)} className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700">停用</button>
              ) : null}
              {canManage && merchant.status === 'SUSPENDED' ? (
                <button type="button" onClick={() => onReactivate?.(merchant.id)} className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700">恢复</button>
              ) : null}
              {canEditMerchant ? (
                <button type="button" onClick={() => onEdit?.(merchant.id)} className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700">编辑商家</button>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="mt-6 grid gap-4 text-sm text-slate-600 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-400">状态</p>
            <div className="mt-2"><StatusBadge status={merchant.status} /></div>
          </div>
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-400">商品总数</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{merchant.productCount}</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-400">创建时间</p>
            <p className="mt-2 text-sm font-medium text-slate-900">{formatDateTime(merchant.createdAt)}</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-400">更新时间</p>
            <p className="mt-2 text-sm font-medium text-slate-900">{formatDateTime(merchant.updatedAt)}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <SummaryCard label="近 7 天订单" value={detail.summary.orders7d} />
        <SummaryCard label="近 30 天订单" value={detail.summary.orders30d} />
        <SummaryCard label="近 7 天 GMV" value={`GHS ${detail.summary.gmv7d}`} />
        <SummaryCard label="近 30 天 GMV" value={`GHS ${detail.summary.gmv30d}`} />
        <SummaryCard label="待支付订单" value={detail.summary.pendingPaymentOrders} />
        <SummaryCard label="待履约订单" value={detail.summary.pendingFulfillmentOrders} />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500">订单状态分布</p>
            <h4 className="text-lg font-semibold text-slate-900">点击状态快速筛选关联订单</h4>
          </div>
          <span className="text-sm text-slate-500">已取消：{detail.summary.cancelledOrders}</span>
        </div>

        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {Object.entries(detail.orderStatusBreakdown).map(([status, count]) => (
            <button
              key={status}
              type="button"
              onClick={() => onStatusFilterSelect(status)}
              className="rounded-xl border border-slate-200 px-4 py-4 text-left transition hover:border-blue-300 hover:bg-blue-50"
            >
              <div className="flex items-center justify-between gap-3">
                <StatusBadge status={status} />
                <span className="text-2xl font-semibold text-slate-900">{count}</span>
              </div>
              <p className="mt-3 text-xs text-slate-400">点击后将下方订单列表筛选到该状态</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
