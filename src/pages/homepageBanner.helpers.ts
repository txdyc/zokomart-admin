import type {HomepageBannerTargetType} from '../api/contracts.ts';

const HOMEPAGE_BANNER_IMAGE_MAX_BYTES = 1024 * 1024;

export interface HomepageBannerFormState {
  title: string;
  targetType: HomepageBannerTargetType;
  targetProductId: string;
  targetActivityKey: string;
  sortOrder: string;
  enabled: boolean;
}

export interface HomepageBannerImageValidationResult {
  valid: boolean;
  message: string | null;
}

export function canSubmitHomepageBannerForm(form: HomepageBannerFormState): boolean {
  const trimmedTitle = form.title.trim();
  const sortOrder = Number(form.sortOrder.trim());

  if (!trimmedTitle || !Number.isInteger(sortOrder) || sortOrder < 0) {
    return false;
  }

  if (form.targetType === 'PRODUCT_DETAIL') {
    return form.targetProductId.trim().length > 0;
  }

  return form.targetActivityKey.trim().length > 0;
}

export function validateHomepageBannerImage(file: File | null | undefined): HomepageBannerImageValidationResult {
  if (!file) {
    return {valid: false, message: '请上传 Banner 图片'};
  }

  if (!file.type.startsWith('image/')) {
    return {valid: false, message: 'Banner 图片必须为图片文件'};
  }

  if (file.size > HOMEPAGE_BANNER_IMAGE_MAX_BYTES) {
    return {valid: false, message: 'Banner 图片大小不能超过 1MB'};
  }

  return {valid: true, message: null};
}

export function createHomepageBannerImagePreviewUrl(file: File): string {
  return URL.createObjectURL(file);
}

export function revokeHomepageBannerImagePreviewUrl(previewUrl: string | null | undefined) {
  if (!previewUrl) {
    return;
  }
  URL.revokeObjectURL(previewUrl);
}

export function resolveHomepageBannerImageDisplayUrl(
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
