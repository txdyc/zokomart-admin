import {useEffect, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import OrderManagement from '../components/OrderManagement';
import {getPlatformOrder, getPlatformOrders} from '../api/platformDirectoryApi';
import {readApiError} from '../api/http';
import type {AdminOrderDetailResponse, AdminOrderListResponse} from '../api/contracts';
import type {OrderFilters, RemoteState} from '../types';

const emptyList: AdminOrderListResponse = {items: [], page: 1, pageSize: 20, total: 0};

export function OrderDirectoryPage() {
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState<OrderFilters>({
    status: 'ALL',
    paymentIntentStatus: 'ALL',
    merchantId: searchParams.get('merchantId') ?? '',
    from: '',
    to: '',
    page: 1,
    pageSize: 20,
  });
  const [state, setState] = useState<RemoteState<AdminOrderListResponse>>({kind: 'loading'});
  const [selectedId, setSelectedId] = useState<string | null>(searchParams.get('orderId'));
  const [selected, setSelected] = useState<AdminOrderDetailResponse | null>(null);

  useEffect(() => {
    setState({kind: 'loading'});
    void getPlatformOrders(filters)
      .then((data) => {
        setState({kind: 'ready', data});
        setSelectedId((current) => (current && data.items.some((item) => item.id === current) ? current : data.items[0]?.id ?? null));
      })
      .catch((error) => setState({kind: 'error', message: readApiError(error)}));
  }, [filters.status, filters.paymentIntentStatus, filters.merchantId, filters.from, filters.to, filters.page, filters.pageSize]);

  useEffect(() => {
    if (!selectedId) {
      setSelected(null);
      return;
    }
    void getPlatformOrder(selectedId)
      .then(setSelected)
      .catch(() => setSelected(null));
  }, [selectedId]);

  return (
    <div className="p-8">
      <OrderManagement
        mode="read-only"
        data={state.kind === 'ready' ? state.data : emptyList}
        loading={state.kind === 'loading'}
        error={state.kind === 'error' ? state.message : null}
        filters={filters}
        selected={selected}
        onFilterChange={(patch) => setFilters((current) => ({...current, ...patch, page: 1}))}
        onSelect={setSelectedId}
      />
    </div>
  );
}
