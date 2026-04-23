import type {AdminOrderDetailResponse, AdminOrderListResponse} from '../api/contracts';
import FormField from './common/FormField';
import PageState from './common/PageState';
import StatusBadge from './common/StatusBadge';

interface OrderManagementProps {
  mode?: 'manage' | 'read-only' | 'merchant-admin';
  data: AdminOrderListResponse;
  loading: boolean;
  error: string | null;
  filters: {
    status: string;
    paymentIntentStatus: string;
    merchantId: string;
    from: string;
    to: string;
  };
  selected: AdminOrderDetailResponse | null;
  onFilterChange: (patch: Partial<OrderManagementProps['filters']>) => void;
  onSelect: (id: string) => void;
  onCancel?: (id: string) => void;
}

export default function OrderManagement({
  mode = 'manage',
  data,
  loading,
  error,
  filters,
  selected,
  onFilterChange,
  onSelect,
  onCancel,
}: OrderManagementProps) {
  const hasFilters = Object.values(filters).some((value) => value !== '' && value !== 'ALL');
  const canManage = mode === 'manage';
  const isMerchantAdmin = mode === 'merchant-admin';

  if (loading) {
    return <PageState kind="loading" title="正在加载订单" />;
  }

  if (error) {
    return <PageState kind="error" title="订单加载失败" description={error} />;
  }

  if (!data.items.length) {
    return (
      <PageState
        kind={hasFilters ? 'no-results' : 'empty'}
        title={hasFilters ? '没有匹配的订单' : '暂无订单'}
        description={hasFilters ? '尝试调整筛选条件。' : '当前尚无可展示的订单数据。'}
      />
    );
  }

  return (
    <div className="space-y-6">
      <section
        className={`grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm ${
          isMerchantAdmin ? 'md:grid-cols-4' : 'md:grid-cols-5'
        }`}
      >
        <FormField label="订单状态">
          <select
            value={filters.status}
            onChange={(event) => onFilterChange({status: event.target.value})}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="ALL">全部订单状态</option>
            <option value="PENDING_PAYMENT">待支付</option>
            <option value="CANCELLED">已取消</option>
            <option value="PAID">已支付</option>
          </select>
        </FormField>
        <FormField label="支付意图状态">
          <select
            value={filters.paymentIntentStatus}
            onChange={(event) => onFilterChange({paymentIntentStatus: event.target.value})}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="ALL">全部支付意图</option>
            <option value="CREATED">CREATED</option>
          </select>
        </FormField>
        {isMerchantAdmin ? null : (
          <FormField label="商家 ID">
            <input
              value={filters.merchantId}
              onChange={(event) => onFilterChange({merchantId: event.target.value})}
              placeholder="输入商家 ID"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </FormField>
        )}
        <FormField label="开始日期">
          <input
            type="date"
            value={filters.from}
            onChange={(event) => onFilterChange({from: event.target.value})}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="结束日期">
          <input
            type="date"
            value={filters.to}
            onChange={(event) => onFilterChange({to: event.target.value})}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </FormField>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(360px,1fr)]">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4 text-sm text-slate-500">共 {data.total} 个订单</div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-6 py-3">订单</th>
                  <th className="px-6 py-3">买家</th>
                  <th className="px-6 py-3">金额</th>
                  <th className="px-6 py-3">状态</th>
                  <th className="px-6 py-3">支付意图</th>
                  {canManage ? <th className="px-6 py-3 text-right">操作</th> : null}
                </tr>
              </thead>
              <tbody>
                {data.items.map((order) => (
                  <tr key={order.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <button type="button" onClick={() => onSelect(order.id)} className="text-left">
                        <p className="font-medium text-slate-900">{order.orderNumber}</p>
                        <p className="text-xs text-slate-400">{new Date(order.createdAt).toLocaleString()}</p>
                      </button>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{order.buyerId}</td>
                    <td className="px-6 py-4 text-slate-600">{order.currencyCode} {order.totalAmount}</td>
                    <td className="px-6 py-4"><StatusBadge status={order.status} /></td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <StatusBadge status={order.paymentIntent.status ?? 'UNKNOWN'} />
                        <p className="text-xs text-slate-400">{order.paymentIntent.expiresAt ? new Date(order.paymentIntent.expiresAt).toLocaleString() : '—'}</p>
                      </div>
                    </td>
                    {canManage ? (
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          {order.status === 'PENDING_PAYMENT' ? (
                            <button type="button" onClick={() => onCancel?.(order.id)} className="rounded-lg bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700">人工取消</button>
                          ) : null}
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {selected ? (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-slate-500">订单详情</p>
                <h3 className="mt-1 text-xl font-semibold text-slate-900">{selected.orderNumber}</h3>
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex items-center justify-between"><span>状态</span><StatusBadge status={selected.status} /></div>
                <div className="flex items-center justify-between"><span>买家</span><span>{selected.buyerId}</span></div>
                <div className="flex items-center justify-between"><span>商家</span><span>{selected.merchantId}</span></div>
                <div className="flex items-center justify-between"><span>支付到期</span><span>{selected.paymentIntent.expiresAt ? new Date(selected.paymentIntent.expiresAt).toLocaleString() : '—'}</span></div>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">收货地址</p>
                <div className="rounded-xl border border-slate-200 p-3 text-sm text-slate-600">
                  <p>{selected.shippingAddress.recipientName} · {selected.shippingAddress.phoneNumber}</p>
                  <p className="mt-1">{selected.shippingAddress.addressLine1}</p>
                  <p>{selected.shippingAddress.city} {selected.shippingAddress.region ?? ''}</p>
                  <p>{selected.shippingAddress.countryCode}</p>
                </div>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-slate-700">订单项</p>
                <div className="space-y-2">
                  {selected.items.map((item) => (
                    <div key={item.id} className="rounded-xl border border-slate-200 p-3 text-sm">
                      <p className="font-medium text-slate-900">{item.productName}</p>
                      <p className="text-slate-500">{item.skuName} · x{item.quantity}</p>
                      <p className="mt-1 text-slate-600">{item.currencyCode} {item.lineTotalAmount}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <PageState kind="empty" title="请选择订单" description="点击左侧订单查看支付意图和地址快照。" />
          )}
        </aside>
      </div>
    </div>
  );
}
