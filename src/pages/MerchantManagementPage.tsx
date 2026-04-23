import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import MerchantManagement from '../components/MerchantManagement';
import ActionDialog from '../components/common/ActionDialog';
import CreateMerchantDialog from '../components/merchant/CreateMerchantDialog';
import {
  approveAdminMerchant,
  createAdminMerchant,
  getAdminMerchant,
  getAdminMerchantOrders,
  getAdminMerchants,
  reactivateAdminMerchant,
  rejectAdminMerchant,
  suspendAdminMerchant,
} from '../api/adminApi';
import {readApiError} from '../api/http';
import type {
  AdminMerchantCreateRequest,
  AdminMerchantDetailResponse,
  AdminMerchantListResponse,
  AdminMerchantOrderListResponse,
} from '../api/contracts';
import type {MerchantFilters, MerchantOrderFilters, RemoteState} from '../types';

const emptyList: AdminMerchantListResponse = {items: [], page: 1, pageSize: 20, total: 0};
const defaultMerchantFilters: MerchantFilters = {keyword: '', status: 'ALL', page: 1, pageSize: 20};
type MerchantAction = 'approve' | 'reject' | 'suspend' | 'reactivate';

export function MerchantManagementPage() {
  const [filters, setFilters] = useState<MerchantFilters>(defaultMerchantFilters);
  const [merchantListState, setMerchantListState] = useState<RemoteState<AdminMerchantListResponse>>({kind: 'loading'});
  const [merchantInsightState, setMerchantInsightState] = useState<RemoteState<AdminMerchantDetailResponse>>({kind: 'loading'});
  const [merchantOrdersState, setMerchantOrdersState] = useState<RemoteState<AdminMerchantOrderListResponse>>({kind: 'loading'});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [orderFilters, setOrderFilters] = useState<MerchantOrderFilters>({
    status: 'ALL',
    paymentIntentStatus: 'ALL',
    from: '',
    to: '',
    page: 1,
    pageSize: 10,
  });
  const [dialog, setDialog] = useState<{action: MerchantAction; merchantId: string} | null>(null);
  const skipNextMerchantReloadRef = useRef(false);

  const loadMerchants = useCallback(async (
    requestFilters: MerchantFilters = filters,
    preferredSelectedId?: string,
    preservePreferredSelection = false,
  ) => {
    setMerchantListState({kind: 'loading'});

    try {
      const data = await getAdminMerchants(requestFilters);
      setMerchantListState({kind: 'ready', data});
      setSelectedId((current) => {
        const candidate = preferredSelectedId ?? current;
        if (candidate && data.items.some((item) => item.id === candidate)) {
          return candidate;
        }
        if (candidate && preservePreferredSelection) {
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
      const data = await getAdminMerchant(merchantId);
      setMerchantInsightState({kind: 'ready', data});
    } catch (error) {
      setMerchantInsightState({kind: 'error', message: readApiError(error)});
    }
  }, []);

  const loadMerchantOrders = useCallback(async (merchantId: string) => {
    setMerchantOrdersState({kind: 'loading'});

    try {
      const data = await getAdminMerchantOrders(merchantId, orderFilters);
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
    if (!selectedId) {
      return;
    }

    void loadMerchantInsight(selectedId);
  }, [loadMerchantInsight, selectedId]);

  useEffect(() => {
    if (!selectedId) {
      return;
    }

    void loadMerchantOrders(selectedId);
  }, [loadMerchantOrders, selectedId]);

  const dialogMeta = useMemo(() => {
    if (!dialog) {
      return null;
    }
    return {
      approve: {title: '审核通过商家', confirmLabel: '确认通过', requireReason: false},
      reject: {title: '驳回商家', confirmLabel: '确认驳回', requireReason: true},
      suspend: {title: '停用商家', confirmLabel: '确认停用', requireReason: true},
      reactivate: {title: '恢复商家', confirmLabel: '确认恢复', requireReason: false},
    }[dialog.action];
  }, [dialog]);

  const handleConfirm = async (reason: string) => {
    if (!dialog) {
      return;
    }

    const actionMap: Record<MerchantAction, (merchantId: string, payload: {reason?: string}) => Promise<unknown>> = {
      approve: approveAdminMerchant,
      reject: rejectAdminMerchant,
      suspend: suspendAdminMerchant,
      reactivate: reactivateAdminMerchant,
    };

    await actionMap[dialog.action](dialog.merchantId, {reason});
    setDialog(null);
    await Promise.all([
      loadMerchants(filters, dialog.merchantId),
      loadMerchantInsight(dialog.merchantId),
      loadMerchantOrders(dialog.merchantId),
    ]);
  };

  const handleCreateMerchant = async (payload: AdminMerchantCreateRequest) => {
    setCreateSubmitting(true);
    setCreateError(null);

    try {
      const created = await createAdminMerchant(payload);
      const createdId = created.merchant?.id?.trim();
      if (!createdId) {
        throw new Error('创建结果异常，请刷新后重试。');
      }

      const nextFilters: MerchantFilters = {...defaultMerchantFilters, pageSize: filters.pageSize};
      setCreateDialogOpen(false);
      skipNextMerchantReloadRef.current = true;
      setFilters(nextFilters);
      setSelectedId(createdId);
      await loadMerchants(nextFilters, createdId, true);
    } catch (error) {
      setCreateError(readApiError(error));
    } finally {
      setCreateSubmitting(false);
    }
  };

  return (
    <div className="p-8">
      <MerchantManagement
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
        onCreate={() => {
          setCreateError(null);
          setCreateDialogOpen(true);
        }}
        onSelect={setSelectedId}
        onApprove={(merchantId) => setDialog({action: 'approve', merchantId})}
        onReject={(merchantId) => setDialog({action: 'reject', merchantId})}
        onSuspend={(merchantId) => setDialog({action: 'suspend', merchantId})}
        onReactivate={(merchantId) => setDialog({action: 'reactivate', merchantId})}
      />

      {dialog && dialogMeta ? (
        <ActionDialog
          open
          title={dialogMeta.title}
          confirmLabel={dialogMeta.confirmLabel}
          requireReason={dialogMeta.requireReason}
          description="该操作会写入后台审计日志。"
          onClose={() => setDialog(null)}
          onConfirm={handleConfirm}
        />
      ) : null}

      <CreateMerchantDialog
        open={createDialogOpen}
        submitting={createSubmitting}
        error={createError}
        onErrorChange={() => setCreateError(null)}
        onClose={() => {
          setCreateDialogOpen(false);
          setCreateError(null);
        }}
        onSubmit={handleCreateMerchant}
      />
    </div>
  );
}
