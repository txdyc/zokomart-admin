import {useEffect, useMemo, useState} from 'react';
import ProductManagement from '../components/ProductManagement';
import ActionDialog from '../components/common/ActionDialog';
import {
  approveAdminProduct,
  deactivateAdminProduct,
  getAdminProduct,
  getAdminProducts,
  reactivateAdminProduct,
  rejectAdminProduct,
} from '../api/adminApi';
import {readApiError} from '../api/http';
import type {AdminProductDetailResponse, AdminProductListResponse} from '../api/contracts';
import type {ProductFilters, RemoteState} from '../types';

const emptyList: AdminProductListResponse = {items: [], page: 1, pageSize: 20, total: 0};

type ProductAction = 'approve' | 'reject' | 'deactivate' | 'reactivate';

export function ProductManagementPage() {
  const [filters, setFilters] = useState<ProductFilters>({
    keyword: '',
    status: 'ALL',
    merchantId: '',
    categoryId: '',
    page: 1,
    pageSize: 20,
  });
  const [state, setState] = useState<RemoteState<AdminProductListResponse>>({kind: 'loading'});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<AdminProductDetailResponse | null>(null);
  const [dialog, setDialog] = useState<{action: ProductAction; productId: string} | null>(null);

  const refresh = () => {
    setState({kind: 'loading'});
    getAdminProducts(filters)
      .then((data) => {
        setState({kind: 'ready', data});
        if (!selectedId && data.items[0]) {
          setSelectedId(data.items[0].id);
        }
      })
      .catch((error) => setState({kind: 'error', message: readApiError(error)}));
  };

  useEffect(() => {
    refresh();
  }, [filters.page, filters.pageSize, filters.keyword, filters.status, filters.merchantId, filters.categoryId]);

  useEffect(() => {
    if (!selectedId) {
      setSelected(null);
      return;
    }
    getAdminProduct(selectedId)
      .then(setSelected)
      .catch(() => setSelected(null));
  }, [selectedId]);

  const dialogMeta = useMemo(() => {
    if (!dialog) {
      return null;
    }
    return {
      approve: {title: '审核通过商品', confirmLabel: '确认通过', requireReason: false},
      reject: {title: '拒绝商品', confirmLabel: '确认拒绝', requireReason: true},
      deactivate: {title: '下架商品', confirmLabel: '确认下架', requireReason: true},
      reactivate: {title: '激活商品', confirmLabel: '确认激活', requireReason: false},
    }[dialog.action];
  }, [dialog]);

  const handleConfirm = async (reason: string) => {
    if (!dialog) {
      return;
    }
    const actionMap: Record<ProductAction, (productId: string, payload: {reason?: string}) => Promise<unknown>> = {
      approve: approveAdminProduct,
      reject: rejectAdminProduct,
      deactivate: deactivateAdminProduct,
      reactivate: reactivateAdminProduct,
    };
    await actionMap[dialog.action](dialog.productId, {reason});
    await getAdminProduct(dialog.productId).then(setSelected).catch(() => undefined);
    refresh();
  };

  return (
    <div className="p-8">
      <ProductManagement
        data={state.kind === 'ready' ? state.data : emptyList}
        loading={state.kind === 'loading'}
        error={state.kind === 'error' ? state.message : null}
        filters={filters}
        selected={selected}
        onFilterChange={(patch) => setFilters((current) => ({...current, ...patch, page: 1}))}
        onSelect={setSelectedId}
        onApprove={(productId) => setDialog({action: 'approve', productId})}
        onReject={(productId) => setDialog({action: 'reject', productId})}
        onDeactivate={(productId) => setDialog({action: 'deactivate', productId})}
        onReactivate={(productId) => setDialog({action: 'reactivate', productId})}
      />
      {dialog && dialogMeta ? (
        <ActionDialog
          open
          title={dialogMeta.title}
          confirmLabel={dialogMeta.confirmLabel}
          requireReason={dialogMeta.requireReason}
          description="该操作会立即写入后台审计日志。"
          onClose={() => setDialog(null)}
          onConfirm={handleConfirm}
        />
      ) : null}
    </div>
  );
}
