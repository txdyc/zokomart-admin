import {useEffect, useMemo, useState} from 'react';
import {useSearchParams} from 'react-router-dom';
import OrderManagement from '../components/OrderManagement';
import ActionDialog from '../components/common/ActionDialog';
import {cancelAdminOrder, getAdminOrder, getAdminOrders} from '../api/adminApi';
import {readApiError} from '../api/http';
import type {AdminOrderDetailResponse, AdminOrderListResponse} from '../api/contracts';
import type {OrderFilters, RemoteState} from '../types';

const emptyList: AdminOrderListResponse = {items: [], page: 1, pageSize: 20, total: 0};

export function OrderManagementPage() {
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
  const [dialogOrderId, setDialogOrderId] = useState<string | null>(null);

  const refresh = () => {
    setState({kind: 'loading'});
    getAdminOrders(filters)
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
  };

  useEffect(() => {
    refresh();
  }, [filters.status, filters.paymentIntentStatus, filters.merchantId, filters.from, filters.to, filters.page, filters.pageSize]);

  useEffect(() => {
    if (!selectedId) {
      setSelected(null);
      return;
    }
    getAdminOrder(selectedId)
      .then(setSelected)
      .catch(() => setSelected(null));
  }, [selectedId]);

  const dialogMeta = useMemo(() => {
    if (!dialogOrderId) {
      return null;
    }
    return {
      title: '人工取消订单',
      confirmLabel: '确认取消',
      description: '仅允许取消 PENDING_PAYMENT 订单，该动作会写入后台审计日志。',
    };
  }, [dialogOrderId]);

  const handleConfirm = async (reason: string) => {
    if (!dialogOrderId) {
      return;
    }
    await cancelAdminOrder(dialogOrderId, {reason});
    await getAdminOrder(dialogOrderId).then(setSelected).catch(() => undefined);
    refresh();
  };

  return (
    <div className="p-8">
      <OrderManagement
        data={state.kind === 'ready' ? state.data : emptyList}
        loading={state.kind === 'loading'}
        error={state.kind === 'error' ? state.message : null}
        filters={filters}
        selected={selected}
        onFilterChange={(patch) => setFilters((current) => ({...current, ...patch, page: 1}))}
        onSelect={setSelectedId}
        onCancel={setDialogOrderId}
      />
      {dialogOrderId && dialogMeta ? (
        <ActionDialog
          open
          title={dialogMeta.title}
          confirmLabel={dialogMeta.confirmLabel}
          requireReason
          description={dialogMeta.description}
          onClose={() => setDialogOrderId(null)}
          onConfirm={handleConfirm}
        />
      ) : null}
    </div>
  );
}
