import {http} from './http';
import type {AdminAttributeListResponse, CategoryTreeNodeResponse, MerchantBrandListResponse} from './contracts';

export function getMerchantBrandOptions() {
  return http<MerchantBrandListResponse>('/merchant-admin/brands/options');
}

export function getMerchantCategoryTree() {
  return http<CategoryTreeNodeResponse[]>('/merchant-admin/categories/tree');
}

export function getMerchantResolvedAttributes(categoryId: string) {
  return http<AdminAttributeListResponse>(`/merchant-admin/categories/${categoryId}/resolved-attributes`);
}
