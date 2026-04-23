import {useEffect, useMemo, useState} from 'react';
import CategoryManagement from '../components/CategoryManagement';
import ActionDialog from '../components/common/ActionDialog';
import {
  activateAdminCategory,
  deactivateAdminCategory,
  getAdminCategories,
  getAdminCategory,
} from '../api/adminApi';
import {readApiError} from '../api/http';
import type {AdminCategoryDetailResponse, AdminCategoryListResponse} from '../api/contracts';
import type {CategoryFilters, RemoteState} from '../types';

const emptyList: AdminCategoryListResponse = {items: [], page: 1, pageSize: 20, total: 0};
type CategoryAction = 'activate' | 'deactivate';

export function CategoryManagementPage() {
  const [filters, setFilters] = useState<CategoryFilters>({keyword: '', status: 'ALL', page: 1, pageSize: 20});
  const [state, setState] = useState<RemoteState<AdminCategoryListResponse>>({kind: 'loading'});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<AdminCategoryDetailResponse | null>(null);
  const [dialog, setDialog] = useState<{action: CategoryAction; categoryId: string} | null>(null);

  const refresh = () => {
    setState({kind: 'loading'});
    getAdminCategories(filters)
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
  }, [filters.keyword, filters.status, filters.page, filters.pageSize]);

  useEffect(() => {
    if (!selectedId) {
      setSelected(null);
      return;
    }
    getAdminCategory(selectedId)
      .then(setSelected)
      .catch(() => setSelected(null));
  }, [selectedId]);

  const dialogMeta = useMemo(() => {
    if (!dialog) {
      return null;
    }
    return {
      activate: {title: '启用分类', confirmLabel: '确认启用', requireReason: false},
      deactivate: {title: '停用分类', confirmLabel: '确认停用', requireReason: true},
    }[dialog.action];
  }, [dialog]);

  const handleConfirm = async (reason: string) => {
    if (!dialog) {
      return;
    }
    const actionMap: Record<CategoryAction, (categoryId: string, payload: {reason?: string}) => Promise<unknown>> = {
      activate: activateAdminCategory,
      deactivate: deactivateAdminCategory,
    };
    await actionMap[dialog.action](dialog.categoryId, {reason});
    await getAdminCategory(dialog.categoryId).then(setSelected).catch(() => undefined);
    refresh();
  };

  return (
    <div className="p-8">
      <CategoryManagement
        data={state.kind === 'ready' ? state.data : emptyList}
        loading={state.kind === 'loading'}
        error={state.kind === 'error' ? state.message : null}
        filters={filters}
        selected={selected}
        onFilterChange={(patch) => setFilters((current) => ({...current, ...patch, page: 1}))}
        onSelect={setSelectedId}
        onActivate={(categoryId) => setDialog({action: 'activate', categoryId})}
        onDeactivate={(categoryId) => setDialog({action: 'deactivate', categoryId})}
      />
      {dialog && dialogMeta ? (
        <ActionDialog
          open
          title={dialogMeta.title}
          confirmLabel={dialogMeta.confirmLabel}
          requireReason={dialogMeta.requireReason}
          description="分类变更会影响未来商品挂载与前台可售性。"
          onClose={() => setDialog(null)}
          onConfirm={handleConfirm}
        />
      ) : null}
    </div>
  );
}
