import type {
  AdminMerchantDetailResponse,
  AdminMerchantListResponse,
  AdminMerchantOrderListResponse,
} from '../api/contracts';
import type {MerchantFilters, MerchantOrderFilters} from '../types';
import MerchantInsightPanel from './merchant/MerchantInsightPanel';
import MerchantListPanel from './merchant/MerchantListPanel';
import MerchantOrderFiltersPanel from './merchant/MerchantOrderFilters';
import MerchantOrderTable from './merchant/MerchantOrderTable';
import ExportOrdersButton from './merchant/ExportOrdersButton';
import PageState from './common/PageState';

interface MerchantManagementProps {
  mode?: 'manage' | 'read-only' | 'merchant-admin';
  listData: AdminMerchantListResponse;
  listLoading: boolean;
  listError: string | null;
  filters: MerchantFilters;
  selectedId: string | null;
  insight: AdminMerchantDetailResponse | null;
  insightLoading: boolean;
  insightError: string | null;
  orderData: AdminMerchantOrderListResponse | null;
  ordersLoading: boolean;
  ordersError: string | null;
  orderFilters: MerchantOrderFilters;
  onFilterChange: (patch: Partial<MerchantFilters>) => void;
  onOrderFilterChange: (patch: Partial<MerchantOrderFilters>) => void;
  onCreate?: () => void;
  onSelect: (id: string) => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onSuspend?: (id: string) => void;
  onReactivate?: (id: string) => void;
  onEdit?: (id: string) => void;
}

export default function MerchantManagement({
  mode = 'manage',
  listData,
  listLoading,
  listError,
  filters,
  selectedId,
  insight,
  insightLoading,
  insightError,
  orderData,
  ordersLoading,
  ordersError,
  orderFilters,
  onFilterChange,
  onOrderFilterChange,
  onCreate,
  onSelect,
  onApprove,
  onReject,
  onSuspend,
  onReactivate,
  onEdit,
}: MerchantManagementProps) {
  const hasFilters = filters.keyword.trim().length > 0 || filters.status !== 'ALL';
  const selectedMerchant = insight?.merchant;
  const canManage = mode === 'manage';
  const canEditMerchant = mode === 'merchant-admin';

  if (listLoading) {
    return <PageState kind="loading" title="正在加载商家" />;
  }

  if (listError) {
    return <PageState kind="error" title="商家加载失败" description={listError} />;
  }

  if (!listData.items.length) {
    const emptyMeta = hasFilters
      ? {
          kind: 'no-results' as const,
          title: '没有匹配的商家',
          description: canManage ? '尝试调整筛选条件，或点击左侧新增商家。' : '尝试调整筛选条件后重试。',
        }
      : {
          kind: 'empty' as const,
          title: '暂无商家',
          description: canManage
            ? '点击左侧新增商家，创建第一条商家记录。'
            : canEditMerchant
              ? '当前后台用户暂未绑定任何商家。'
              : '当前尚无可展示的商家数据。',
        };

    return (
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(420px,1fr)]">
        <MerchantListPanel
          mode={mode}
          data={listData}
          filters={filters}
          selectedId={selectedId}
          onFilterChange={onFilterChange}
          onCreate={onCreate}
          onSelect={onSelect}
          onApprove={onApprove}
          onReject={onReject}
          onSuspend={onSuspend}
          onReactivate={onReactivate}
          onEdit={onEdit}
        />

        <PageState kind={emptyMeta.kind} title={emptyMeta.title} description={emptyMeta.description} />
      </div>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(420px,1fr)]">
      <MerchantListPanel
        mode={mode}
        data={listData}
        filters={filters}
        selectedId={selectedId}
        onFilterChange={onFilterChange}
        onCreate={onCreate}
        onSelect={onSelect}
        onApprove={onApprove}
        onReject={onReject}
        onSuspend={onSuspend}
        onReactivate={onReactivate}
        onEdit={onEdit}
      />

      <div className="space-y-6">
        <MerchantInsightPanel
          mode={mode}
          detail={insight}
          loading={insightLoading}
          error={insightError}
          onStatusFilterSelect={(status) => onOrderFilterChange({status, page: 1})}
          onApprove={onApprove}
          onReject={onReject}
          onSuspend={onSuspend}
          onReactivate={onReactivate}
          onEdit={onEdit}
        />

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">关联订单</p>
              <h3 className="text-lg font-semibold text-slate-900">当前商家订单经营视图</h3>
            </div>
            {selectedMerchant ? (
              <ExportOrdersButton
                merchantId={selectedMerchant.id}
                merchantCode={selectedMerchant.merchantCode}
                filters={orderFilters}
                disabled={ordersLoading || !orderData || orderData.items.length === 0}
              />
            ) : null}
          </div>

          <MerchantOrderFiltersPanel
            filters={orderFilters}
            disabled={!selectedMerchant}
            onChange={onOrderFilterChange}
          />

          <div className="mt-6">
            <MerchantOrderTable
              data={orderData}
              loading={ordersLoading}
              error={ordersError}
              onPageChange={(page) => onOrderFilterChange({page})}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
