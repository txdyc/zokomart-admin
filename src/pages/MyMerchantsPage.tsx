import {FormEvent, useCallback, useEffect, useRef, useState} from 'react';
import MerchantManagement from '../components/MerchantManagement';
import PageState from '../components/common/PageState';
import {useSession} from '../auth/session';
import {
  getMerchantAdminMerchant,
  getMerchantAdminMerchants,
  getMerchantAdminOrders,
  updateMerchantAdminMerchant,
} from '../api/merchantAdminApi';
import {readApiError} from '../api/http';
import type {AdminMerchantDetailResponse, AdminMerchantListResponse, AdminMerchantOrderListResponse} from '../api/contracts';
import type {MerchantFilters, MerchantOrderFilters, RemoteState} from '../types';

const emptyList: AdminMerchantListResponse = {items: [], page: 1, pageSize: 20, total: 0};
const defaultMerchantFilters: MerchantFilters = {keyword: '', status: 'ALL', page: 1, pageSize: 20};

function applyMerchantFilters(data: AdminMerchantListResponse, filters: MerchantFilters): AdminMerchantListResponse {
  const keyword = filters.keyword.trim().toLowerCase();
  const items = data.items.filter((item) => {
    const matchesKeyword =
      keyword.length === 0 ||
      item.displayName.toLowerCase().includes(keyword) ||
      item.merchantCode.toLowerCase().includes(keyword);
    const matchesStatus = filters.status === 'ALL' || item.status === filters.status;
    return matchesKeyword && matchesStatus;
  });

  return {
    ...data,
    items,
    total: items.length,
    page: 1,
    pageSize: Math.max(items.length, 1),
  };
}

export function MyMerchantsPage() {
  const {activeMerchantId, setActiveMerchantId} = useSession();
  const [filters, setFilters] = useState<MerchantFilters>(defaultMerchantFilters);
  const [merchantListState, setMerchantListState] = useState<RemoteState<AdminMerchantListResponse>>({kind: 'loading'});
  const [merchantInsightState, setMerchantInsightState] = useState<RemoteState<AdminMerchantDetailResponse>>({kind: 'loading'});
  const [merchantOrdersState, setMerchantOrdersState] = useState<RemoteState<AdminMerchantOrderListResponse>>({kind: 'loading'});
  const [selectedId, setSelectedId] = useState<string | null>(activeMerchantId);
  const [orderFilters, setOrderFilters] = useState<MerchantOrderFilters>({
    status: 'ALL',
    paymentIntentStatus: 'ALL',
    from: '',
    to: '',
    page: 1,
    pageSize: 10,
  });
  const [editOpen, setEditOpen] = useState(false);
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const skipNextMerchantReloadRef = useRef(false);

  const loadMerchants = useCallback(async (preferredSelectedId?: string | null) => {
    setMerchantListState({kind: 'loading'});

    try {
      const data = applyMerchantFilters(await getMerchantAdminMerchants(), filters);
      setMerchantListState({kind: 'ready', data});
      setSelectedId((current) => {
        const candidate = preferredSelectedId ?? activeMerchantId ?? current;
        if (candidate && data.items.some((item) => item.id === candidate)) {
          return candidate;
        }
        return data.items[0]?.id ?? null;
      });
    } catch (error) {
      setMerchantListState({kind: 'error', message: readApiError(error)});
    }
  }, [activeMerchantId, filters]);

  const loadMerchantInsight = useCallback(async (merchantId: string) => {
    setMerchantInsightState({kind: 'loading'});

    try {
      const data = await getMerchantAdminMerchant(merchantId);
      setMerchantInsightState({kind: 'ready', data});
    } catch (error) {
      setMerchantInsightState({kind: 'error', message: readApiError(error)});
    }
  }, []);

  const loadMerchantOrders = useCallback(async (merchantId: string) => {
    setMerchantOrdersState({kind: 'loading'});

    try {
      const data = await getMerchantAdminOrders({
        status: orderFilters.status,
        paymentIntentStatus: orderFilters.paymentIntentStatus,
        merchantId,
        from: orderFilters.from,
        to: orderFilters.to,
        page: orderFilters.page,
        pageSize: orderFilters.pageSize,
      });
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
    if (activeMerchantId && activeMerchantId !== selectedId) {
      setSelectedId(activeMerchantId);
    }
  }, [activeMerchantId, selectedId]);

  useEffect(() => {
    if (!selectedId) {
      return;
    }

    void loadMerchantInsight(selectedId);
  }, [loadMerchantInsight, loadMerchantOrders, selectedId]);

  useEffect(() => {
    if (!selectedId) {
      return;
    }
    void loadMerchantOrders(selectedId);
  }, [loadMerchantOrders, selectedId]);

  const selectedMerchant = merchantInsightState.kind === 'ready' ? merchantInsightState.data.merchant : null;

  const handleSelect = (merchantId: string) => {
    setSelectedId(merchantId);
    setActiveMerchantId(merchantId);
  };

  const handleEditSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedMerchant || editDisplayName.trim().length === 0) {
      return;
    }

    setEditSubmitting(true);
    setEditError(null);

    try {
      const detail = await updateMerchantAdminMerchant(selectedMerchant.id, {displayName: editDisplayName.trim()});
      setMerchantInsightState({kind: 'ready', data: detail});
      setEditOpen(false);
      skipNextMerchantReloadRef.current = true;
      await loadMerchants(selectedMerchant.id);
    } catch (error) {
      setEditError(readApiError(error));
    } finally {
      setEditSubmitting(false);
    }
  };

  if (merchantListState.kind === 'ready' && merchantListState.data.items.length === 0) {
    return (
      <div className="p-8">
        <PageState kind="empty" title="暂无绑定商家" description="当前商家管理员暂未绑定商家，请联系平台管理员处理。" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-slate-500">商家管理员视角</p>
        <h1 className="text-2xl font-semibold text-slate-900">我的商家</h1>
        <p className="mt-2 text-sm text-slate-500">查看已绑定商家的经营概览，并维护商家展示名称。</p>
      </section>

      <MerchantManagement
        mode="merchant-admin"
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
        onSelect={handleSelect}
        onEdit={(merchantId) => {
          if (selectedMerchant?.id === merchantId) {
            setEditDisplayName(selectedMerchant.displayName);
          } else {
            const item = merchantListState.kind === 'ready' ? merchantListState.data.items.find((entry) => entry.id === merchantId) : null;
            setEditDisplayName(item?.displayName ?? '');
          }
          setEditError(null);
          setEditOpen(true);
        }}
      />

      {editOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4">
          <form onSubmit={handleEditSubmit} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-slate-900">编辑商家展示名称</h3>
            <p className="mt-2 text-sm text-slate-500">该更新会同步反映在商家目录与订单视图中。</p>

            <label className="mt-5 block space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">展示名称</span>
              <input
                value={editDisplayName}
                onChange={(event) => setEditDisplayName(event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                placeholder="例如：Accra Mobile Hub Plus"
              />
            </label>

            {editError ? <p className="mt-4 text-sm text-rose-600">{editError}</p> : null}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                disabled={editSubmitting}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={editSubmitting || editDisplayName.trim().length === 0}
                className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {editSubmitting ? '保存中...' : '保存修改'}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
