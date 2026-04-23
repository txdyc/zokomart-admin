import {http} from './http';
import {normalizeAdminMerchantDetailResponse} from './merchantAdapters';
import type {
  AdminDashboardResponse,
  AdminMerchantDetailResponse,
  AdminMerchantListResponse,
  AdminMerchantOrderListResponse,
  AdminOrderDetailResponse,
  AdminOrderListResponse,
  AdminProductDetailResponse,
  AdminProductListResponse,
} from './contracts';
import type {MerchantFilters, MerchantOrderFilters, OrderFilters, ProductFilters} from '../types';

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

export function getPlatformDashboard() {
  return http<AdminDashboardResponse>('/admin/dashboard');
}

export function getPlatformProducts(filters: ProductFilters) {
  return http<AdminProductListResponse>(`/admin/products${toQuery(filters)}`);
}

export function getPlatformProduct(productId: string) {
  return http<AdminProductDetailResponse>(`/admin/products/${productId}`);
}

export function getPlatformMerchants(filters: MerchantFilters) {
  return http<AdminMerchantListResponse>(`/admin/merchants${toQuery(filters)}`);
}

export function getPlatformMerchant(merchantId: string) {
  return http<unknown>(`/admin/merchants/${merchantId}`).then(normalizeAdminMerchantDetailResponse as (value: unknown) => AdminMerchantDetailResponse);
}

export function getPlatformMerchantOrders(merchantId: string, filters: MerchantOrderFilters) {
  return http<AdminMerchantOrderListResponse>(`/admin/merchants/${merchantId}/orders${toQuery(filters)}`);
}

export function getPlatformOrders(filters: OrderFilters) {
  return http<AdminOrderListResponse>(`/admin/orders${toQuery(filters)}`);
}

export function getPlatformOrder(orderId: string) {
  return http<AdminOrderDetailResponse>(`/admin/orders/${orderId}`);
}
