import {http, httpBlob, httpFormData} from './http';
import {toAdminCategoryFormData} from './catalogAdminApi';
import {normalizeAdminMerchantDetailResponse} from './merchantAdapters';
import type {
  AdminCategoryDetailResponse,
  AdminCategoryListResponse,
  AdminHomepageBannerDetailResponse,
  AdminHomepageBannerListResponse,
  AdminHomepageBannerUpsertPayload,
  AdminCategoryUpsertPayload,
  AdminDashboardResponse,
  AdminMerchantCreateRequest,
  AdminMerchantDetailResponse,
  AdminMerchantListResponse,
  AdminMerchantOrderListResponse,
  AdminOrderDetailResponse,
  AdminOrderListResponse,
  AdminProductDetailResponse,
  AdminProductListResponse,
  ReasonPayload,
} from './contracts';
import type {
  CategoryFilters,
  MerchantFilters,
  MerchantOrderFilters,
  OrderFilters,
  ProductFilters,
} from '../types';

function toQuery(params: object) {
  const search = new URLSearchParams();
  Object.entries(params as Record<string, string | number | undefined>).forEach(([key, value]) => {
    if (value === undefined || value === '') {
      return;
    }
    search.set(key, String(value));
  });
  const query = search.toString();
  return query ? `?${query}` : '';
}

export function getAdminDashboard() {
  return http<AdminDashboardResponse>('/admin/dashboard');
}

export function getAdminProducts(filters: ProductFilters) {
  return http<AdminProductListResponse>(`/admin/products${toQuery(filters)}`);
}

export function getAdminProduct(productId: string) {
  return http<AdminProductDetailResponse>(`/admin/products/${productId}`);
}

export function approveAdminProduct(productId: string, payload: ReasonPayload = {}) {
  return http<AdminProductDetailResponse>(`/admin/products/${productId}/approve`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function rejectAdminProduct(productId: string, payload: ReasonPayload) {
  return http<AdminProductDetailResponse>(`/admin/products/${productId}/reject`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function deactivateAdminProduct(productId: string, payload: ReasonPayload) {
  return http<AdminProductDetailResponse>(`/admin/products/${productId}/deactivate`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function reactivateAdminProduct(productId: string, payload: ReasonPayload = {}) {
  return http<AdminProductDetailResponse>(`/admin/products/${productId}/reactivate`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getAdminMerchants(filters: MerchantFilters) {
  return http<AdminMerchantListResponse>(`/admin/merchants${toQuery(filters)}`);
}

export function getAdminMerchant(merchantId: string) {
  return http<unknown>(`/admin/merchants/${merchantId}`).then(normalizeAdminMerchantDetailResponse);
}

export function createAdminMerchant(payload: AdminMerchantCreateRequest) {
  return http<unknown>('/admin/merchants', {
    method: 'POST',
    body: JSON.stringify(payload),
  }).then(normalizeAdminMerchantDetailResponse);
}

export function getAdminMerchantOrders(merchantId: string, filters: MerchantOrderFilters) {
  return http<AdminMerchantOrderListResponse>(`/admin/merchants/${merchantId}/orders${toQuery(filters)}`);
}

export function exportAdminMerchantOrders(merchantId: string, filters: MerchantOrderFilters) {
  return httpBlob(`/admin/merchants/${merchantId}/orders/export${toQuery(filters)}`);
}

export function approveAdminMerchant(merchantId: string, payload: ReasonPayload = {}) {
  return http<AdminMerchantDetailResponse>(`/admin/merchants/${merchantId}/approve`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function rejectAdminMerchant(merchantId: string, payload: ReasonPayload) {
  return http<AdminMerchantDetailResponse>(`/admin/merchants/${merchantId}/reject`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function suspendAdminMerchant(merchantId: string, payload: ReasonPayload) {
  return http<AdminMerchantDetailResponse>(`/admin/merchants/${merchantId}/suspend`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function reactivateAdminMerchant(merchantId: string, payload: ReasonPayload = {}) {
  return http<AdminMerchantDetailResponse>(`/admin/merchants/${merchantId}/reactivate`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getAdminCategories(filters: CategoryFilters) {
  return http<AdminCategoryListResponse>(`/admin/categories${toQuery(filters)}`);
}

export function getAdminCategory(categoryId: string) {
  return http<AdminCategoryDetailResponse>(`/admin/categories/${categoryId}`);
}

export function updateAdminCategory(categoryId: string, payload: AdminCategoryUpsertPayload, image?: File | null) {
  return httpFormData<AdminCategoryDetailResponse>(`/admin/categories/${categoryId}`, {
    method: 'POST',
    body: toAdminCategoryFormData(payload, image),
  });
}

export function activateAdminCategory(categoryId: string, payload: ReasonPayload = {}) {
  return http<AdminCategoryDetailResponse>(`/admin/categories/${categoryId}/activate`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function deactivateAdminCategory(categoryId: string, payload: ReasonPayload) {
  return http<AdminCategoryDetailResponse>(`/admin/categories/${categoryId}/deactivate`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getAdminOrders(filters: OrderFilters) {
  return http<AdminOrderListResponse>(`/admin/orders${toQuery(filters)}`);
}

export function getAdminHomepageBanners() {
  return http<AdminHomepageBannerListResponse>('/admin/homepage-banners');
}

export function toAdminHomepageBannerFormData(
  payload: AdminHomepageBannerUpsertPayload,
  image?: File | null,
): FormData {
  const formData = new FormData();

  formData.set('title', payload.title);
  formData.set('targetType', payload.targetType);
  formData.set('sortOrder', String(payload.sortOrder));
  formData.set('enabled', String(payload.enabled));

  if (payload.targetProductId) {
    formData.set('targetProductId', payload.targetProductId);
  }

  if (payload.targetActivityKey) {
    formData.set('targetActivityKey', payload.targetActivityKey);
  }

  if (image) {
    formData.set('image', image);
  }

  return formData;
}

export function createAdminHomepageBanner(payload: AdminHomepageBannerUpsertPayload, image: File) {
  return httpFormData<AdminHomepageBannerDetailResponse>('/admin/homepage-banners', {
    method: 'POST',
    body: toAdminHomepageBannerFormData(payload, image),
  });
}

export function updateAdminHomepageBanner(
  bannerId: string,
  payload: AdminHomepageBannerUpsertPayload,
  image?: File | null,
) {
  return httpFormData<AdminHomepageBannerDetailResponse>(`/admin/homepage-banners/${bannerId}`, {
    method: 'POST',
    body: toAdminHomepageBannerFormData(payload, image),
  });
}

export function getAdminOrder(orderId: string) {
  return http<AdminOrderDetailResponse>(`/admin/orders/${orderId}`);
}

export function cancelAdminOrder(orderId: string, payload: {reason: string}) {
  return http<AdminOrderDetailResponse>(`/admin/orders/${orderId}/cancel`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
