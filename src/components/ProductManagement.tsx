import type {AdminProductDetailResponse, AdminProductListResponse, MerchantAdminProductDetailResponse} from '../api/contracts';
import FormField from './common/FormField';
import PageState from './common/PageState';
import ThumbnailImage from './common/ThumbnailImage';
import StatusBadge from './common/StatusBadge';

type ProductSelection = MerchantAdminProductDetailResponse | AdminProductDetailResponse | AdminProductListResponse['items'][number] | null;

interface ProductManagementProps {
  mode?: 'manage' | 'read-only' | 'merchant-admin';
  data: AdminProductListResponse;
  loading: boolean;
  error: string | null;
  filters: {
    keyword: string;
    status: string;
    merchantId: string;
    categoryId: string;
  };
  selected: ProductSelection;
  onFilterChange: (patch: Partial<ProductManagementProps['filters']>) => void;
  onSelect: (id: string) => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onDeactivate?: (id: string) => void;
  onReactivate?: (id: string) => void;
  onCreate?: () => void;
  onEdit?: (id: string) => void;
}

function resolveSelectedThumbnail(
  selected: Exclude<ProductSelection, null>,
): string | null {
  if ('thumbnailUrl' in selected) {
    return selected.thumbnailUrl;
  }
  if ('images' in selected) {
    return selected.images[0]?.imageUrl ?? null;
  }
  return null;
}

export default function ProductManagement({
  mode = 'manage',
  data,
  loading,
  error,
  filters,
  selected,
  onFilterChange,
  onSelect,
  onApprove,
  onReject,
  onDeactivate,
  onReactivate,
  onCreate,
  onEdit,
}: ProductManagementProps) {
  const hasFilters = Object.values(filters).some((value) => value !== '' && value !== 'ALL');
  const canManage = mode === 'manage';
  const canMerchantManage = mode === 'merchant-admin';

  if (loading) {
    return <PageState kind="loading" title="正在加载商品" />;
  }

  if (error) {
    return <PageState kind="error" title="商品加载失败" description={error} />;
  }

  if (!data.items.length) {
    return (
      <PageState
        kind={hasFilters ? 'no-results' : 'empty'}
        title={hasFilters ? '没有匹配的商品' : '暂无商品'}
        description={hasFilters ? '尝试调整筛选条件后重试。' : '当前尚无可展示的商品数据。'}
      />
    );
  }

  return (
    <div className="space-y-6">
      {canMerchantManage && onCreate ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">商家商品管理</p>
              <h2 className="text-lg font-semibold text-slate-900">维护当前商家的商品与 SKU</h2>
            </div>
            <button
              type="button"
              onClick={onCreate}
              className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              新增商品
            </button>
          </div>
        </section>
      ) : null}

      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-4">
        <FormField label="搜索商品">
          <input
            value={filters.keyword}
            onChange={(event) => onFilterChange({keyword: event.target.value})}
            placeholder="输入商品名或编码"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="商品状态">
          <select
            value={filters.status}
            onChange={(event) => onFilterChange({status: event.target.value})}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="ALL">全部状态</option>
            <option value="PENDING_REVIEW">待审核</option>
            <option value="APPROVED">已通过</option>
            <option value="REJECTED">已拒绝</option>
            <option value="INACTIVE">已下架</option>
          </select>
        </FormField>
        {canMerchantManage ? null : (
          <FormField label="商家 ID">
            <input
              value={filters.merchantId}
              onChange={(event) => onFilterChange({merchantId: event.target.value})}
              placeholder="输入商家 ID"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </FormField>
        )}
        <FormField label="分类 ID">
          <input
            value={filters.categoryId}
            onChange={(event) => onFilterChange({categoryId: event.target.value})}
            placeholder="输入分类 ID"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </FormField>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4 text-sm text-slate-500">
            共 {data.total} 个商品
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-6 py-3">缩略图</th>
                  <th className="px-6 py-3">商品</th>
                  <th className="px-6 py-3">分类</th>
                  <th className="px-6 py-3">商家</th>
                  <th className="px-6 py-3">价格</th>
                  <th className="px-6 py-3">状态</th>
                  {canManage || canMerchantManage ? <th className="px-6 py-3 text-right">操作</th> : null}
                </tr>
              </thead>
              <tbody>
                {data.items.map((product) => (
                  <tr key={product.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <ThumbnailImage src={product.thumbnailUrl} alt={product.name} size="sm" emptyLabel="无图" />
                    </td>
                    <td className="px-6 py-4">
                      <button type="button" onClick={() => onSelect(product.id)} className="text-left">
                        <p className="font-medium text-slate-900">{product.name}</p>
                        <p className="text-xs text-slate-400">{product.productCode}</p>
                      </button>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{product.category.name}</td>
                    <td className="px-6 py-4 text-slate-600">{product.merchant.displayName}</td>
                    <td className="px-6 py-4 text-slate-600">{product.currencyCode} {product.priceAmount}</td>
                    <td className="px-6 py-4"><StatusBadge status={product.status} /></td>
                    {canManage || canMerchantManage ? (
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          {canManage && product.status === 'PENDING_REVIEW' ? (
                            <>
                              <button type="button" onClick={() => onApprove?.(product.id)} className="rounded-lg bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">通过</button>
                              <button type="button" onClick={() => onReject?.(product.id)} className="rounded-lg bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700">拒绝</button>
                            </>
                          ) : null}
                          {canManage && product.status === 'APPROVED' ? (
                            <button type="button" onClick={() => onDeactivate?.(product.id)} className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">下架</button>
                          ) : null}
                          {canManage && product.status === 'INACTIVE' ? (
                            <button type="button" onClick={() => onReactivate?.(product.id)} className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">激活</button>
                          ) : null}
                          {canMerchantManage ? (
                            <button type="button" onClick={() => onEdit?.(product.id)} className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">编辑</button>
                          ) : null}
                          {canMerchantManage && product.status === 'INACTIVE' ? (
                            <button type="button" onClick={() => onReactivate?.(product.id)} className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">上架</button>
                          ) : null}
                          {canMerchantManage && product.status !== 'INACTIVE' ? (
                            <button type="button" onClick={() => onDeactivate?.(product.id)} className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">下架</button>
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
                <p className="text-sm text-slate-500">商品详情</p>
                <div className="mt-3">
                  <ThumbnailImage
                    src={resolveSelectedThumbnail(selected)}
                    alt={selected.name}
                    size="lg"
                    emptyLabel="无图"
                  />
                </div>
                <h3 className="mt-1 text-xl font-semibold text-slate-900">{selected.name}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {'description' in selected ? selected.description : '当前列表未返回完整描述，可通过编辑弹窗补充。'}
                </p>
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex items-center justify-between"><span>状态</span><StatusBadge status={selected.status} /></div>
                <div className="flex items-center justify-between"><span>商家</span><span>{selected.merchant.displayName}</span></div>
                <div className="flex items-center justify-between"><span>分类</span><span>{selected.category.name}</span></div>
              </div>
              {'images' in selected && selected.images.length ? (
                <div>
                  <p className="mb-2 text-sm font-medium text-slate-700">商品图片</p>
                  <div className="flex flex-wrap gap-3">
                    {selected.images.map((image) => (
                      <div key={image.id} className="space-y-1">
                        <ThumbnailImage src={image.imageUrl} alt={selected.name} size="sm" emptyLabel="无图" />
                        <p className="text-center text-xs text-slate-500">
                          {image.isPrimary ? '默认图' : `#${image.sortOrder + 1}`}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
              {'skus' in selected ? (
                <div>
                  <p className="mb-2 text-sm font-medium text-slate-700">SKU</p>
                  <div className="space-y-2">
                    {selected.skus.map((sku) => (
                      <div key={sku.id} className="rounded-xl border border-slate-200 p-3 text-sm">
                        <p className="font-medium text-slate-900">{sku.skuName}</p>
                        <p className="text-slate-500">
                          {sku.currencyCode} {sku.priceAmount} · 库存 {'stock' in sku ? sku.stock : sku.availableQuantity}
                          {'lockedStock' in sku ? ` · 锁定 ${sku.lockedStock}` : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : canMerchantManage ? (
                <p className="rounded-xl border border-dashed border-slate-300 px-3 py-4 text-sm text-slate-500">
                  当前列表未返回 SKU 明细；编辑商品时可重新填写 SKU 信息。
                </p>
              ) : null}
            </div>
          ) : (
            <PageState kind="empty" title="请选择商品" description="点击左侧任意商品以查看详情和 SKU 信息。" />
          )}
        </aside>
      </div>
    </div>
  );
}
