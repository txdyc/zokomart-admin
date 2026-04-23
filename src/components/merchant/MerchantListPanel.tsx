import type {AdminMerchantListResponse} from '../../api/contracts';
import type {MerchantFilters} from '../../types';
import FormField from '../common/FormField';
import StatusBadge from '../common/StatusBadge';

interface MerchantListPanelProps {
  mode?: 'manage' | 'read-only' | 'merchant-admin';
  data: AdminMerchantListResponse;
  filters: MerchantFilters;
  selectedId: string | null;
  onFilterChange: (patch: Partial<MerchantFilters>) => void;
  onCreate?: () => void;
  onSelect: (id: string) => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onSuspend?: (id: string) => void;
  onReactivate?: (id: string) => void;
  onEdit?: (id: string) => void;
}

function formatDateTime(value: string | null) {
  return value ? new Date(value).toLocaleString() : '暂无订单';
}

export default function MerchantListPanel({
  mode = 'manage',
  data,
  filters,
  selectedId,
  onFilterChange,
  onCreate,
  onSelect,
  onApprove,
  onReject,
  onSuspend,
  onReactivate,
  onEdit,
}: MerchantListPanelProps) {
  const totalPages = Math.max(1, Math.ceil(data.total / data.pageSize));
  const hasFilters = filters.keyword.trim().length > 0 || filters.status !== 'ALL';
  const canManage = mode === 'manage';
  const canEditMerchant = mode === 'merchant-admin';

  return (
    <div className="space-y-6">
      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2">
        <FormField label="搜索商家">
          <input
            value={filters.keyword}
            onChange={(event) => onFilterChange({keyword: event.target.value})}
            placeholder="输入商家名或编码"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="商家状态">
          <select
            value={filters.status}
            onChange={(event) => onFilterChange({status: event.target.value})}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="ALL">全部状态</option>
            <option value="PENDING_REVIEW">待审核</option>
            <option value="APPROVED">已通过</option>
            <option value="REJECTED">已拒绝</option>
            <option value="SUSPENDED">已停用</option>
          </select>
        </FormField>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 text-sm text-slate-500">
          <span>共 {data.total} 个商家</span>
          {canManage && onCreate ? (
            <button
              type="button"
              onClick={onCreate}
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-800"
            >
              新增商家
            </button>
          ) : null}
        </div>
        {data.items.length ? (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-6 py-3">商家</th>
                    <th className="px-6 py-3">经营快照</th>
                    <th className="px-6 py-3">状态</th>
                    {canManage || canEditMerchant ? <th className="px-6 py-3 text-right">操作</th> : null}
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((merchant) => {
                    const isSelected = merchant.id === selectedId;

                    return (
                      <tr
                        key={merchant.id}
                        className={isSelected ? 'border-t border-blue-100 bg-blue-50/60' : 'border-t border-slate-100 hover:bg-slate-50'}
                      >
                        <td className="px-6 py-4">
                          <button type="button" onClick={() => onSelect(merchant.id)} className="text-left">
                            <p className="font-medium text-slate-900">{merchant.displayName}</p>
                            <p className="text-xs text-slate-400">{merchant.merchantCode} · {merchant.merchantType}</p>
                          </button>
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          <div className="space-y-1">
                            <p>商品数：{merchant.productCount}</p>
                            <p>待支付：{merchant.pendingPaymentOrderCount}</p>
                            <p>待履约：{merchant.pendingFulfillmentOrderCount}</p>
                            <p className="text-xs text-slate-400">最近订单：{formatDateTime(merchant.lastOrderAt)}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <StatusBadge status={merchant.status} />
                        </td>
                        {canManage || canEditMerchant ? (
                          <td className="px-6 py-4">
                            <div className="flex justify-end gap-2">
                              {canManage && merchant.status === 'PENDING_REVIEW' ? (
                                <>
                                  <button type="button" onClick={() => onApprove?.(merchant.id)} className="rounded-lg bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">通过</button>
                                  <button type="button" onClick={() => onReject?.(merchant.id)} className="rounded-lg bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700">驳回</button>
                                </>
                              ) : null}
                              {canManage && merchant.status === 'APPROVED' ? (
                                <button type="button" onClick={() => onSuspend?.(merchant.id)} className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">停用</button>
                              ) : null}
                              {canManage && merchant.status === 'SUSPENDED' ? (
                                <button type="button" onClick={() => onReactivate?.(merchant.id)} className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">恢复</button>
                              ) : null}
                              {canEditMerchant ? (
                                <button type="button" onClick={() => onEdit?.(merchant.id)} className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">编辑</button>
                              ) : null}
                            </div>
                          </td>
                        ) : null}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4 text-sm text-slate-500">
              <span>第 {data.page} / {totalPages} 页</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={data.page <= 1}
                  onClick={() => onFilterChange({page: data.page - 1})}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  上一页
                </button>
                <button
                  type="button"
                  disabled={data.page >= totalPages}
                  onClick={() => onFilterChange({page: data.page + 1})}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  下一页
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="px-6 py-10 text-center text-sm text-slate-500">
            {hasFilters ? '没有匹配的商家，请调整筛选条件。' : canManage ? '暂无商家，请点击右上角新增商家。' : '暂无商家数据。'}
          </div>
        )}
      </section>
    </div>
  );
}
