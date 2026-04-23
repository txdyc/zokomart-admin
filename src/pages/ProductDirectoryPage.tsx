import {useEffect, useState} from 'react';
import ProductManagement from '../components/ProductManagement';
import {getPlatformProduct, getPlatformProducts} from '../api/platformDirectoryApi';
import {readApiError} from '../api/http';
import type {AdminProductDetailResponse, AdminProductListResponse} from '../api/contracts';
import type {ProductFilters, RemoteState} from '../types';

const emptyList: AdminProductListResponse = {items: [], page: 1, pageSize: 20, total: 0};

export function ProductDirectoryPage() {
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

  useEffect(() => {
    setState({kind: 'loading'});
    void getPlatformProducts(filters)
      .then((data) => {
        setState({kind: 'ready', data});
        setSelectedId((current) => (current && data.items.some((item) => item.id === current) ? current : data.items[0]?.id ?? null));
      })
      .catch((error) => setState({kind: 'error', message: readApiError(error)}));
  }, [filters.page, filters.pageSize, filters.keyword, filters.status, filters.merchantId, filters.categoryId]);

  useEffect(() => {
    if (!selectedId) {
      setSelected(null);
      return;
    }
    void getPlatformProduct(selectedId)
      .then(setSelected)
      .catch(() => setSelected(null));
  }, [selectedId]);

  return (
    <div className="p-8">
      <ProductManagement
        mode="read-only"
        data={state.kind === 'ready' ? state.data : emptyList}
        loading={state.kind === 'loading'}
        error={state.kind === 'error' ? state.message : null}
        filters={filters}
        selected={selected}
        onFilterChange={(patch) => setFilters((current) => ({...current, ...patch, page: 1}))}
        onSelect={setSelectedId}
      />
    </div>
  );
}
