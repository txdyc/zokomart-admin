import type {AdminCategoryDetailResponse, AdminCategoryListResponse} from '../api/contracts';
import FormField from './common/FormField';
import PageState from './common/PageState';
import StatusBadge from './common/StatusBadge';

interface CategoryManagementProps {
  data: AdminCategoryListResponse;
  loading: boolean;
  error: string | null;
  filters: {
    keyword: string;
    status: string;
  };
  selected: AdminCategoryDetailResponse | null;
  onFilterChange: (patch: Partial<CategoryManagementProps['filters']>) => void;
  onSelect: (id: string) => void;
  onActivate: (id: string) => void;
  onDeactivate: (id: string) => void;
}

export default function CategoryManagement({
  data,
  loading,
  error,
  filters,
  selected,
  onFilterChange,
  onSelect,
  onActivate,
  onDeactivate,
}: CategoryManagementProps) {
  const hasFilters = Object.values(filters).some((value) => value !== '' && value !== 'ALL');

  if (loading) {
    return <PageState kind="loading" title="正在加载分类" />;
  }

  if (error) {
    return <PageState kind="error" title="分类加载失败" description={error} />;
  }

  if (!data.items.length) {
    return (
      <PageState
        kind={hasFilters ? 'no-results' : 'empty'}
        title={hasFilters ? '没有匹配的分类' : '暂无分类'}
        description={hasFilters ? '尝试调整筛选条件。' : '当前尚无可展示的分类数据。'}
      />
    );
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2">
        <FormField label="搜索分类">
          <input
            value={filters.keyword}
            onChange={(event) => onFilterChange({keyword: event.target.value})}
            placeholder="输入分类名或编码"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          />
        </FormField>
        <FormField label="分类状态">
          <select
            value={filters.status}
            onChange={(event) => onFilterChange({status: event.target.value})}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
          >
            <option value="ALL">全部状态</option>
            <option value="ACTIVE">启用中</option>
            <option value="INACTIVE">已停用</option>
          </select>
        </FormField>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4 text-sm text-slate-500">共 {data.total} 个分类</div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-6 py-3">分类</th>
                  <th className="px-6 py-3">商品数</th>
                  <th className="px-6 py-3">状态</th>
                  <th className="px-6 py-3 text-right">操作</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((category) => (
                  <tr key={category.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <button type="button" onClick={() => onSelect(category.id)} className="text-left">
                        <p className="font-medium text-slate-900">{category.name}</p>
                        <p className="text-xs text-slate-400">{category.categoryCode}</p>
                      </button>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{category.productCount}</td>
                    <td className="px-6 py-4"><StatusBadge status={category.status} /></td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        {category.status === 'ACTIVE' ? (
                          <button type="button" onClick={() => onDeactivate(category.id)} className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">停用</button>
                        ) : null}
                        {category.status === 'INACTIVE' ? (
                          <button type="button" onClick={() => onActivate(category.id)} className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">启用</button>
                        ) : null}
                      </div>
                    </td>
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
                <p className="text-sm text-slate-500">分类详情</p>
                <h3 className="mt-1 text-xl font-semibold text-slate-900">{selected.name}</h3>
                <p className="mt-1 text-sm text-slate-500">{selected.description}</p>
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex items-center justify-between"><span>状态</span><StatusBadge status={selected.status} /></div>
                <div className="flex items-center justify-between"><span>商品数</span><span>{selected.productCount}</span></div>
                <div className="flex items-center justify-between"><span>更新时间</span><span>{new Date(selected.updatedAt).toLocaleString()}</span></div>
              </div>
            </div>
          ) : (
            <PageState kind="empty" title="请选择分类" description="点击左侧分类查看详情。" />
          )}
        </aside>
      </div>
    </div>
  );
}
