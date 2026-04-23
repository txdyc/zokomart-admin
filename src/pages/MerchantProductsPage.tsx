import {useEffect, useMemo, useState} from 'react';
import {useLocation, useNavigate} from 'react-router-dom';
import ProductManagement from '../components/ProductManagement';
import ActionDialog from '../components/common/ActionDialog';
import PageState from '../components/common/PageState';
import {useSession} from '../auth/session';
import {activateMerchantAdminProduct, deactivateMerchantAdminProduct, getMerchantAdminProducts} from '../api/merchantAdminApi';
import {readApiError} from '../api/http';
import type {AdminProductListResponse, MerchantAdminProductDetailResponse} from '../api/contracts';
import type {ProductFilters, RemoteState} from '../types';

const emptyList: AdminProductListResponse = {items: [], page: 1, pageSize: 20, total: 0};
type MerchantProductAction = 'activate' | 'deactivate';

export function MerchantProductsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {activeMerchantId} = useSession();
  const [filters, setFilters] = useState<ProductFilters>({
    keyword: '',
    status: 'ALL',
    merchantId: activeMerchantId ?? '',
    categoryId: '',
    page: 1,
    pageSize: 20,
  });
  const [state, setState] = useState<RemoteState<AdminProductListResponse>>({kind: 'loading'});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<MerchantAdminProductDetailResponse | null>(null);
  const [dialog, setDialog] = useState<{action: MerchantProductAction; productId: string} | null>(null);

  useEffect(() => {
    setFilters((current) => ({...current, merchantId: activeMerchantId ?? '', page: 1}));
    setSelectedId(null);
    setSelectedDetail(null);
  }, [activeMerchantId]);

  useEffect(() => {
    if (!activeMerchantId) {
      setState({kind: 'ready', data: emptyList});
      return;
    }

    setState({kind: 'loading'});
    void getMerchantAdminProducts({...filters, merchantId: activeMerchantId})
      .then((data) => {
        setState({kind: 'ready', data});
        setSelectedId((current) => {
          const redirectedSelectedId = (location.state as {selectedId?: string} | null)?.selectedId;
          const candidate = redirectedSelectedId ?? current;
          if (candidate && data.items.some((item) => item.id === candidate)) {
            return candidate;
          }
          return data.items[0]?.id ?? null;
        });
      })
      .catch((error) => setState({kind: 'error', message: readApiError(error)}));
  }, [activeMerchantId, filters.keyword, filters.status, filters.categoryId, filters.page, filters.pageSize, location.state]);

  const selectedProduct = useMemo(() => {
    if (selectedDetail && selectedDetail.id === selectedId) {
      return selectedDetail;
    }
    if (state.kind !== 'ready') {
      return null;
    }
    return state.data.items.find((item) => item.id === selectedId) ?? null;
  }, [selectedDetail, selectedId, state]);

  const reloadProducts = async (preferredSelectedId?: string | null) => {
    if (!activeMerchantId) {
      return;
    }

    const data = await getMerchantAdminProducts({...filters, merchantId: activeMerchantId});
    setState({kind: 'ready', data});
    setSelectedId((current) => {
      const candidate = preferredSelectedId ?? current;
      if (candidate && data.items.some((item) => item.id === candidate)) {
        return candidate;
      }
      return data.items[0]?.id ?? null;
    });
  };

  const handleConfirm = async () => {
    if (!activeMerchantId || !dialog) {
      return;
    }

    const response =
      dialog.action === 'activate'
        ? await activateMerchantAdminProduct(dialog.productId, {merchantId: activeMerchantId})
        : await deactivateMerchantAdminProduct(dialog.productId, {merchantId: activeMerchantId});
    setSelectedId(response.id);
    setSelectedDetail(response);
    setDialog(null);
    await reloadProducts(response.id);
  };

  const dialogMeta = dialog
    ? dialog.action === 'activate'
      ? {
          title: '上架商品',
          confirmLabel: '确认上架',
          description: '该操作会将商品状态调整为 APPROVED，并重新出现在商家商品列表中。',
        }
      : {
          title: '下架商品',
          confirmLabel: '确认下架',
          description: '该操作会将商品状态调整为 INACTIVE。',
        }
    : null;

  if (!activeMerchantId) {
    return (
      <div className="p-8">
        <PageState kind="empty" title="未选择商家" description="请选择一个已绑定商家后再查看商品管理。" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-8">
      <ProductManagement
        mode="merchant-admin"
        data={state.kind === 'ready' ? state.data : emptyList}
        loading={state.kind === 'loading'}
        error={state.kind === 'error' ? state.message : null}
        filters={filters}
        selected={selectedProduct}
        onFilterChange={(patch) => setFilters((current) => ({...current, ...patch, merchantId: activeMerchantId, page: 1}))}
        onSelect={(productId) => {
          setSelectedId(productId);
          setSelectedDetail(null);
        }}
        onCreate={() => navigate('/merchant-products/new')}
        onEdit={(productId) => navigate(`/merchant-products/${productId}/edit`)}
        onDeactivate={(productId) => setDialog({action: 'deactivate', productId})}
        onReactivate={(productId) => setDialog({action: 'activate', productId})}
      />

      {dialog && dialogMeta ? (
        <ActionDialog
          open
          title={dialogMeta.title}
          confirmLabel={dialogMeta.confirmLabel}
          description={dialogMeta.description}
          showReasonField={false}
          onClose={() => setDialog(null)}
          onConfirm={handleConfirm}
        />
      ) : null}
    </div>
  );
}
