import type {AdminAttributeUpsertPayload, CategoryTreeNodeResponse} from '../api/contracts.ts';

export interface CatalogCategoryOption {
  id: string;
  parentId: string | null;
  label: string;
  path: string;
  level: number;
}

export interface CategoryCreateFormState {
  name: string;
  code: string;
  parentId: string;
  sortOrder: string;
}

export interface BrandCreateFormState {
  name: string;
  code: string;
}

const codePattern = /^[a-z0-9-_.]+$/;
const CATEGORY_IMAGE_MAX_BYTES = 1024 * 1024;

export interface CategoryImageValidationResult {
  valid: boolean;
  message: string | null;
}

export interface BrandImageValidationResult {
  valid: boolean;
  message: string | null;
}

export function flattenCatalogCategoryTree(nodes: CategoryTreeNodeResponse[]): CatalogCategoryOption[] {
  const result: CatalogCategoryOption[] = [];

  const walk = (items: CategoryTreeNodeResponse[]) => {
    items.forEach((item) => {
      result.push({
        id: item.id,
        parentId: item.parentId,
        label: `${item.level > 1 ? `${'— '.repeat(item.level - 1)}` : ''}${item.name}`,
        path: item.path,
        level: item.level,
      });
      if (item.children.length > 0) {
        walk(item.children);
      }
    });
  };

  walk(nodes);
  return result;
}

export function canSubmitCategoryForm(form: CategoryCreateFormState): boolean {
  return form.name.trim().length > 0 && form.code.trim().length > 0 && resolveCategorySortOrder(form.sortOrder) !== null;
}

export function resolveCategorySortOrder(rawValue: string): number | null {
  const trimmed = rawValue.trim();
  if (trimmed.length === 0) {
    return 0;
  }
  const value = Number(trimmed);
  if (!Number.isInteger(value) || value < 0) {
    return null;
  }
  return value;
}

export function buildChildCategoryDraft(parent: CategoryTreeNodeResponse): CategoryCreateFormState {
  return {
    name: '',
    code: '',
    parentId: parent.id,
    sortOrder: '0',
  };
}

export function canSubmitAttributeTemplateForm(form: AdminAttributeUpsertPayload): boolean {
  return form.categoryId.trim().length > 0 && form.name.trim().length > 0 && codePattern.test(form.code.trim());
}

export function canSubmitBrandForm(form: BrandCreateFormState): boolean {
  return form.name.trim().length > 0 && codePattern.test(form.code.trim());
}

export function validateCategoryImage(file: File | null | undefined): CategoryImageValidationResult {
  if (!file) {
    return {valid: false, message: '请上传类目图片'};
  }

  if (!file.type.startsWith('image/')) {
    return {valid: false, message: '类目图片必须为图片文件'};
  }

  if (file.size > CATEGORY_IMAGE_MAX_BYTES) {
    return {valid: false, message: '类目图片大小不能超过 1MB'};
  }

  return {valid: true, message: null};
}

export function validateBrandImage(file: File | null | undefined): BrandImageValidationResult {
  if (!file) {
    return {valid: false, message: '请上传品牌图片'};
  }

  if (!file.type.startsWith('image/')) {
    return {valid: false, message: '品牌图片必须为图片文件'};
  }

  if (file.size > CATEGORY_IMAGE_MAX_BYTES) {
    return {valid: false, message: '品牌图片大小不能超过 1MB'};
  }

  return {valid: true, message: null};
}

export function createBrandImagePreviewUrl(file: File): string {
  return URL.createObjectURL(file);
}

export function revokeBrandImagePreviewUrl(previewUrl: string | null | undefined) {
  if (!previewUrl) {
    return;
  }
  URL.revokeObjectURL(previewUrl);
}

export function resolveBrandImageDisplayUrl(
  currentImageUrl: string | null | undefined,
  previewUrl: string | null | undefined,
): string | null {
  if (previewUrl) {
    return previewUrl;
  }
  if (currentImageUrl) {
    return currentImageUrl;
  }
  return null;
}

export function validateCategoryImageFile(file: File | null | undefined): string | null {
  return validateCategoryImage(file).message;
}

export function createCategoryImagePreviewUrl(file: File): string {
  return URL.createObjectURL(file);
}

export function revokeCategoryImagePreviewUrl(previewUrl: string | null | undefined) {
  if (!previewUrl) {
    return;
  }
  URL.revokeObjectURL(previewUrl);
}

export function resolveCategoryImageDisplayUrl(
  currentImageUrl: string | null | undefined,
  previewUrl: string | null | undefined,
): string | null {
  if (previewUrl) {
    return previewUrl;
  }
  if (currentImageUrl) {
    return currentImageUrl;
  }
  return null;
}
