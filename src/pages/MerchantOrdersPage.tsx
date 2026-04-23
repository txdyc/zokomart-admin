import {useEffect, useState} from 'react';
import OrderManagement from '../components/OrderManagement';
import PageState from '../components/common/PageState';
import {useSession} from '../auth/session';
import {getMerchantAdminOrder, getMerchantAdminOrders} from '../api/merchantAdminApi';
import {readApiError} from '../api/http';
import type {AdminOrderDetailResponse, AdminOrderListResponse} from '../api/contracts';
import type {OrderFilters, RemoteState} from '../types';

const emptyList: AdminOrderListResponse = {items: [], page: 1, pageSize: 20, total: 0};

export function MerchantOrdersPage() {
  const {activeMerchantId} = useSession();
  const [filters, setFilters] = useState<OrderFilters>({
    status: 'ALL',
    paymentIntentStatus: 'ALL',
    merchantId: activeMerchantId ?? '',
    from: '',
    to: '',
    page: 1,
    pageSize: 20,
  });
  const [state, setState] = useState<RemoteState<AdminOrderListResponse>>({kind: 'loading'});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<AdminOrderDetailResponse | null>(null);

  useEffect(() => {
    setFilters((current) => ({...current, merchantId: activeMerchantId ?? '', page: 1}));
    setSelectedId(null);
    setSelected(null);
  }, [activeMerchantId]);

  useEffect(() => {
    if (!activeMerchantId) {
      setState({kind: 'ready', data: emptyList});
      return;
    }

    setState({kind: 'loading'});
    void getMerchantAdminOrders({...filters, merchantId: activeMerchantId})
      .then((data) => {
        setState({kind: 'ready', data});
        setSelectedId((current) => {
          if (current && data.items.some((item) => item.id === current)) {
            return current;
          }
          return data.items[0]?.id ?? null;
        });
      })
      .catch((error) => setState({kind: 'error', message: readApiError(error)}));
  }, [activeMerchantId, filters.status, filters.paymentIntentStatus, filters.from, filters.to, filters.page, filters.pageSize]);

  useEffect(() => {
    if (!selectedId) {
      setSelected(null);
      return;
    }

    void getMerchantAdminOrder(selectedId)
      .then(setSelected)
      .catch(() => setSelected(null));
  }, [selectedId]);

  if (!activeMerchantId) {
    return (
      <div className="p-8">
        <PageState kind="empty" title="未选择商家" description="请选择一个已绑定商家后再查看订单管理。" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">商家订单视图</p>
        <h1 className="text-2xl font-semibold text-slate-900">订单管理</h1>
        <p className="mt-2 text-sm text-slate-500">聚焦当前商家订单的支付状态与收货快照。</p>
      </section>

      <OrderManagement
        mode="merchant-admin"
        data={state.kind === 'ready' ? state.data : emptyList}
        loading={state.kind === 'loading'}
        error={state.kind === 'error' ? state.message : null}
        filters={filters}
        selected={selected}
        onFilterChange={(patch) => setFilters((current) => ({...current, ...patch, merchantId: activeMerchantId, page: 1}))}
        onSelect={setSelectedId}
      />
    </div>
  );
}
