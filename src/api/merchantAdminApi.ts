import {http, httpFormData} from './http';
import {normalizeAdminMerchantDetailResponse} from './merchantAdapters';
import type {
  AdminMerchantDetailResponse,
  AdminMerchantListResponse,
  AdminOrderDetailResponse,
  AdminOrderListResponse,
  AdminProductListResponse,
  MerchantAdminProductActivatePayload,
  MerchantAdminProductDetailResponse,
  MerchantAdminProductDeactivatePayload,
  MerchantAdminProductUpsertPayload,
  MerchantAdminUpdateMerchantPayload,
} from './contracts';
import type {OrderFilters, ProductFilters} from '../types';
import type {MerchantProductImageSubmitPayload} from '../pages/merchantAdmin.helpers';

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

export function getMerchantAdminMerchants() {
  return http<AdminMerchantListResponse>('/merchant-admin/merchants');
}

export function getMerchantAdminMerchant(merchantId: string) {
  return http<unknown>(`/merchant-admin/merchants/${merchantId}`).then(
    normalizeAdminMerchantDetailResponse as (value: unknown) => AdminMerchantDetailResponse,
  );
}

export function updateMerchantAdminMerchant(merchantId: string, payload: MerchantAdminUpdateMerchantPayload) {
  return http<AdminMerchantDetailResponse>(`/merchant-admin/merchants/${merchantId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function getMerchantAdminProducts(filters: ProductFilters) {
  return http<AdminProductListResponse>(`/merchant-admin/products${toQuery(filters)}`);
}

export function getMerchantAdminProduct(productId: string) {
  return http<MerchantAdminProductDetailResponse>(`/merchant-admin/products/${productId}`);
}

function toMerchantAdminProductFormData(
  payload: MerchantAdminProductUpsertPayload,
  imagePayload: MerchantProductImageSubmitPayload,
): FormData {
  const formData = new FormData();
  formData.set('payload', JSON.stringify(payload));
  imagePayload.retainImageIds.forEach((imageId) => formData.append('retainImageIds', imageId));
  imagePayload.newImageClientIds.forEach((clientId) => formData.append('newImageClientIds', clientId));
  imagePayload.imageOrder.forEach((item) => formData.append('imageOrder', item));
  imagePayload.newImages.forEach((file) => formData.append('newImages', file));
  return formData;
}

export function createMerchantAdminProduct(
  payload: MerchantAdminProductUpsertPayload,
  imagePayload: MerchantProductImageSubmitPayload,
) {
  return httpFormData<MerchantAdminProductDetailResponse>('/merchant-admin/products', {
    method: 'POST',
    body: toMerchantAdminProductFormData(payload, imagePayload),
  });
}

export function updateMerchantAdminProduct(
  productId: string,
  payload: MerchantAdminProductUpsertPayload,
  imagePayload: MerchantProductImageSubmitPayload,
) {
  return httpFormData<MerchantAdminProductDetailResponse>(`/merchant-admin/products/${productId}`, {
    method: 'POST',
    body: toMerchantAdminProductFormData(payload, imagePayload),
  });
}

export function deactivateMerchantAdminProduct(
  productId: string,
  payload: MerchantAdminProductDeactivatePayload,
) {
  return http<MerchantAdminProductDetailResponse>(`/merchant-admin/products/${productId}/deactivate`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function activateMerchantAdminProduct(
  productId: string,
  payload: MerchantAdminProductActivatePayload,
) {
  return http<MerchantAdminProductDetailResponse>(`/merchant-admin/products/${productId}/activate`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getMerchantAdminOrders(filters: OrderFilters) {
  return http<AdminOrderListResponse>(`/merchant-admin/orders${toQuery(filters)}`);
}

export function getMerchantAdminOrder(orderId: string) {
  return http<AdminOrderDetailResponse>(`/merchant-admin/orders/${orderId}`);
}
