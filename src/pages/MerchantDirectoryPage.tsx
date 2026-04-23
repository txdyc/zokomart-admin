import {useCallback, useEffect, useRef, useState} from 'react';
import MerchantManagement from '../components/MerchantManagement';
import {getPlatformMerchant, getPlatformMerchantOrders, getPlatformMerchants} from '../api/platformDirectoryApi';
import {readApiError} from '../api/http';
import type {AdminMerchantDetailResponse, AdminMerchantListResponse, AdminMerchantOrderListResponse} from '../api/contracts';
import type {MerchantFilters, MerchantOrderFilters, RemoteState} from '../types';

const emptyList: AdminMerchantListResponse = {items: [], page: 1, pageSize: 20, total: 0};
const defaultMerchantFilters: MerchantFilters = {keyword: '', status: 'ALL', page: 1, pageSize: 20};

export function MerchantDirectoryPage() {
  const [filters, setFilters] = useState<MerchantFilters>(defaultMerchantFilters);
  const [merchantListState, setMerchantListState] = useState<RemoteState<AdminMerchantListResponse>>({kind: 'loading'});
  const [merchantInsightState, setMerchantInsightState] = useState<RemoteState<AdminMerchantDetailResponse>>({kind: 'loading'});
  const [merchantOrdersState, setMerchantOrdersState] = useState<RemoteState<AdminMerchantOrderListResponse>>({kind: 'loading'});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [orderFilters, setOrderFilters] = useState<MerchantOrderFilters>({
    status: 'ALL',
    paymentIntentStatus: 'ALL',
    from: '',
    to: '',
    page: 1,
    pageSize: 10,
  });
  const skipNextMerchantReloadRef = useRef(false);

  const loadMerchants = useCallback(async (requestFilters: MerchantFilters = filters, preferredSelectedId?: string) => {
    setMerchantListState({kind: 'loading'});

    try {
      const data = await getPlatformMerchants(requestFilters);
      setMerchantListState({kind: 'ready', data});
      setSelectedId((current) => {
        const candidate = preferredSelectedId ?? current;
        if (candidate && data.items.some((item) => item.id === candidate)) {
          return candidate;
        }
        return data.items[0]?.id ?? null;
      });
    } catch (error) {
      setMerchantListState({kind: 'error', message: readApiError(error)});
    }
  }, [filters]);

  const loadMerchantInsight = useCallback(async (merchantId: string) => {
    setMerchantInsightState({kind: 'loading'});

    try {
      const data = await getPlatformMerchant(merchantId);
      setMerchantInsightState({kind: 'ready', data});
    } catch (error) {
      setMerchantInsightState({kind: 'error', message: readApiError(error)});
    }
  }, []);

  const loadMerchantOrders = useCallback(async (merchantId: string) => {
    setMerchantOrdersState({kind: 'loading'});

    try {
      const data = await getPlatformMerchantOrders(merchantId, orderFilters);
      setMerchantOrdersState({kind: 'ready', data});
    } catch (error) {
      setMerchantOrdersState({kind: 'error', message: readApiError(error)});
    }
  }, [orderFilters]);

  useEffect(() => {
    if (skipNextMerchantReloadRef.current) {
      skipNextMerchantReloadRef.current = false;
      return;
    }
    void loadMerchants();
  }, [loadMerchants]);

  useEffect(() => {
    if (selectedId) {
      void loadMerchantInsight(selectedId);
    }
  }, [loadMerchantInsight, selectedId]);

  useEffect(() => {
    if (selectedId) {
      void loadMerchantOrders(selectedId);
    }
  }, [loadMerchantOrders, selectedId]);

  return (
    <div className="p-8">
      <MerchantManagement
        mode="read-only"
        listData={merchantListState.kind === 'ready' ? merchantListState.data : emptyList}
        listLoading={merchantListState.kind === 'loading'}
        listError={merchantListState.kind === 'error' ? merchantListState.message : null}
        filters={filters}
        selectedId={selectedId}
        insight={merchantInsightState.kind === 'ready' ? merchantInsightState.data : null}
        insightLoading={merchantInsightState.kind === 'loading'}
        insightError={merchantInsightState.kind === 'error' ? merchantInsightState.message : null}
        orderData={merchantOrdersState.kind === 'ready' ? merchantOrdersState.data : null}
        ordersLoading={merchantOrdersState.kind === 'loading'}
        ordersError={merchantOrdersState.kind === 'error' ? merchantOrdersState.message : null}
        orderFilters={orderFilters}
        onFilterChange={(patch) => setFilters((current) => ({...current, ...patch, page: patch.page ?? 1}))}
        onOrderFilterChange={(patch) => setOrderFilters((current) => ({...current, ...patch, page: patch.page ?? 1}))}
        onSelect={setSelectedId}
      />
    </div>
  );
}
