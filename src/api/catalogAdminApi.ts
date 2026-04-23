import {http, httpFormData} from './http';
import type {
  AdminAttributeListResponse,
  AdminAttributeUpsertPayload,
  AdminBrandDetailResponse,
  AdminBrandListResponse,
  AdminBrandUpsertPayload,
  AdminCategoryUpsertPayload,
  CategoryTreeNodeResponse,
} from './contracts';

export function getAdminCategoryTree() {
  return http<CategoryTreeNodeResponse[]>('/admin/categories/tree');
}

export function toAdminCategoryFormData(payload: AdminCategoryUpsertPayload, image?: File | null): FormData {
  const formData = new FormData();

  formData.set('name', payload.name);
  formData.set('code', payload.code);

  if (payload.parentId !== undefined && payload.parentId !== null && payload.parentId !== '') {
    formData.set('parentId', payload.parentId);
  }

  if (payload.sortOrder !== undefined) {
    formData.set('sortOrder', String(payload.sortOrder));
  }

  if (payload.description) {
    formData.set('description', payload.description);
  }

  if (image) {
    formData.set('image', image);
  }

  return formData;
}

export function createAdminCategory(payload: AdminCategoryUpsertPayload, image: File) {
  return httpFormData<CategoryTreeNodeResponse>('/admin/categories', {
    method: 'POST',
    body: toAdminCategoryFormData(payload, image),
  });
}

export function createAdminCategoryChild(parentId: string, payload: AdminCategoryUpsertPayload, image: File) {
  return httpFormData<CategoryTreeNodeResponse>(`/admin/categories/${parentId}/children`, {
    method: 'POST',
    body: toAdminCategoryFormData(
      {
        ...payload,
        parentId: undefined,
      },
      image,
    ),
  });
}

export function getResolvedAdminAttributes(categoryId: string) {
  return http<AdminAttributeListResponse>(`/admin/categories/${categoryId}/resolved-attributes`);
}

export function createAdminAttribute(payload: AdminAttributeUpsertPayload) {
  return http('/admin/attributes', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getAdminBrands() {
  return http<AdminBrandListResponse>('/admin/brands');
}

export function toAdminBrandFormData(payload: AdminBrandUpsertPayload, image?: File | null): FormData {
  const formData = new FormData();

  formData.set('name', payload.name);
  formData.set('code', payload.code);

  if (image) {
    formData.set('image', image);
  }

  return formData;
}

export function createAdminBrand(payload: AdminBrandUpsertPayload, image: File) {
  return httpFormData<AdminBrandDetailResponse>('/admin/brands', {
    method: 'POST',
    body: toAdminBrandFormData(payload, image),
  });
}

export function updateAdminBrand(brandId: string, payload: AdminBrandUpsertPayload, image?: File | null) {
  return httpFormData<AdminBrandDetailResponse>(`/admin/brands/${brandId}`, {
    method: 'POST',
    body: toAdminBrandFormData(payload, image),
  });
}
