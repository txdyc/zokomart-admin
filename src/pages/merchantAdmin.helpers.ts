import type {
  AdminAttributeDetailResponse,
  CategoryTreeNodeResponse,
  MerchantAdminProductUpsertPayload,
  MerchantAdminProductDetailResponse,
  AdminProductDetailResponse,
  AdminProductListResponse,
  ProductImageResponse,
} from '../api/contracts.ts';
import type {
  MerchantProductAttributeFormState,
  MerchantProductCategoryOption,
  MerchantProductFormState,
  MerchantProductSkuFormState,
} from '../types.ts';

type MerchantProductSelection =
  | MerchantAdminProductDetailResponse
  | AdminProductDetailResponse
  | AdminProductListResponse['items'][number];

const PRODUCT_IMAGE_MAX_BYTES = 1024 * 1024;

export type MerchantProductImageFormItem =
  | {
      kind: 'existing';
      id: string;
      imageUrl: string;
      sortOrder: number;
      isPrimary: boolean;
    }
  | {
      kind: 'new';
      clientId: string;
      file: File;
      previewUrl: string;
    };

export interface MerchantProductImageValidationResult {
  valid: boolean;
  message: string | null;
}

export interface MerchantProductImageSubmitPreviewItem {
  imageUrl: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface MerchantProductImageSubmitPayload {
  retainImageIds: string[];
  newImageClientIds: string[];
  newImages: File[];
  imageOrder: string[];
  preview: MerchantProductImageSubmitPreviewItem[];
}

function createMerchantProductSkuClientId(seed?: string): string {
  if (seed?.trim()) {
    return seed;
  }

  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `sku-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function createDefaultMerchantProductSkuForm(): MerchantProductSkuFormState {
  return {
    clientId: createMerchantProductSkuClientId(),
    skuCode: '',
    skuName: '',
    specsJson: '',
    price: '',
    originalPrice: '',
    costPrice: '',
    stock: '',
    currencyCode: 'GHS',
  };
}

export function createDefaultMerchantProductAttributeForm(
  source: 'template' | 'custom' = 'custom',
): MerchantProductAttributeFormState {
  return {
    source,
    attributeId: '',
    attributeCode: '',
    customAttributeName: '',
    label: '',
    type: 'TEXT',
    required: false,
    value: '',
  };
}

export function createDefaultMerchantProductForm(): MerchantProductFormState {
  return {
    productCode: '',
    name: '',
    description: '',
    categoryId: '',
    brandId: '',
    attributes: [],
    customAttributes: [],
    skus: [createDefaultMerchantProductSkuForm()],
  };
}

export function createMerchantProductImageItemsFromResponses(
  images: ProductImageResponse[] | null | undefined,
): MerchantProductImageFormItem[] {
  return [...(images ?? [])]
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .map((image) => ({
      kind: 'existing',
      id: image.id,
      imageUrl: image.imageUrl,
      sortOrder: image.sortOrder,
      isPrimary: image.isPrimary,
    }));
}

export function createMerchantProductFormFromDetail(
  product: MerchantAdminProductDetailResponse,
): MerchantProductFormState {
  return {
    productCode: product.productCode,
    name: product.name,
    description: product.description ?? '',
    categoryId: product.category.id,
    brandId: product.spu.brandId ?? '',
    attributes: product.attributes
      .filter((attribute) => Boolean(attribute.attributeId || attribute.attributeCode))
      .map((attribute) => ({
        source: 'template',
        attributeId: attribute.attributeId ?? '',
        attributeCode: attribute.attributeCode ?? '',
        customAttributeName: '',
        label: attribute.attributeCode ?? attribute.attributeId ?? '属性',
        type: 'TEXT',
        required: false,
        value: attribute.valueText ?? '',
      })),
    customAttributes: product.attributes
      .filter((attribute) => !attribute.attributeId && !attribute.attributeCode && attribute.customAttributeName)
      .map((attribute) => ({
        source: 'custom',
        attributeId: '',
        attributeCode: '',
        customAttributeName: attribute.customAttributeName ?? '',
        label: attribute.customAttributeName ?? '自定义属性',
        type: 'TEXT',
        required: false,
        value: attribute.valueText ?? '',
      })),
    skus: product.skus.length
      ? product.skus.map((sku) => ({
          clientId: createMerchantProductSkuClientId(sku.id),
          skuCode: sku.skuCode,
          skuName: sku.skuName,
          specsJson: sku.specsJson ?? '',
          price: sku.price ?? sku.priceAmount,
          originalPrice: sku.originalPrice ?? '',
          costPrice: sku.costPrice ?? '',
          stock: String(sku.stock ?? sku.availableQuantity),
          currencyCode: sku.currencyCode,
        }))
      : [createDefaultMerchantProductSkuForm()],
  };
}

export function createMerchantProductFormFromSelection(
  product: MerchantProductSelection,
): MerchantProductFormState {
  if ('spu' in product) {
    return createMerchantProductFormFromDetail(product);
  }
  return {
    productCode: 'productCode' in product ? product.productCode : '',
    name: product.name,
    description: 'description' in product ? product.description ?? '' : '',
    categoryId: product.category.id,
    brandId: '',
    attributes: [],
    customAttributes: [],
    skus: [createDefaultMerchantProductSkuForm()],
  };
}

export function createMerchantProductImagePreviewUrl(file: File): string {
  return URL.createObjectURL(file);
}

export function revokeMerchantProductImagePreviewUrl(previewUrl: string | null | undefined) {
  if (!previewUrl) {
    return;
  }
  URL.revokeObjectURL(previewUrl);
}

export function revokeMerchantProductImagePreviewUrls(images: MerchantProductImageFormItem[]) {
  images.forEach((image) => {
    if (image.kind === 'new') {
      revokeMerchantProductImagePreviewUrl(image.previewUrl);
    }
  });
}

export function createMerchantProductNewImageItem(file: File): Extract<MerchantProductImageFormItem, {kind: 'new'}> {
  return {
    kind: 'new',
    clientId:
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `new-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    file,
    previewUrl: createMerchantProductImagePreviewUrl(file),
  };
}

export function validateMerchantProductImages(
  images: MerchantProductImageFormItem[],
): MerchantProductImageValidationResult {
  if (images.length < 1) {
    return {valid: false, message: '请至少保留 1 张商品图片'};
  }

  if (images.length > 10) {
    return {valid: false, message: '商品图片最多允许 10 张'};
  }

  for (const image of images) {
    if (image.kind === 'new') {
      if (!image.file.type.startsWith('image/')) {
        return {valid: false, message: '商品图片必须为图片文件'};
      }
      if (image.file.size > PRODUCT_IMAGE_MAX_BYTES) {
        return {valid: false, message: '商品图片大小不能超过 1MB'};
      }
    }
  }

  return {valid: true, message: null};
}

export function buildMerchantProductImageSubmitPayload(
  images: MerchantProductImageFormItem[],
): MerchantProductImageSubmitPayload {
  const retainImageIds: string[] = [];
  const newImageClientIds: string[] = [];
  const newImages: File[] = [];
  const imageOrder: string[] = [];
  const preview: MerchantProductImageSubmitPreviewItem[] = [];

  images.forEach((image, index) => {
    if (image.kind === 'existing') {
      retainImageIds.push(image.id);
      imageOrder.push(`existing:${image.id}`);
      preview.push({
        imageUrl: image.imageUrl,
        isPrimary: index === 0,
        sortOrder: index,
      });
      return;
    }

    newImageClientIds.push(image.clientId);
    newImages.push(image.file);
    imageOrder.push(`new:${image.clientId}`);
    preview.push({
      imageUrl: image.previewUrl,
      isPrimary: index === 0,
      sortOrder: index,
    });
  });

  return {
    retainImageIds,
    newImageClientIds,
    newImages,
    imageOrder,
    preview,
  };
}

export function flattenCategoryTree(nodes: CategoryTreeNodeResponse[]): MerchantProductCategoryOption[] {
  const options: MerchantProductCategoryOption[] = [];

  const walk = (items: CategoryTreeNodeResponse[]) => {
    items.forEach((item) => {
      options.push({
        id: item.id,
        label: `${item.level > 1 ? `${'— '.repeat(item.level - 1)}` : ''}${item.name}`,
        path: item.path,
        level: item.level,
      });
      if (item.children.length) {
        walk(item.children);
      }
    });
  };

  walk(nodes);
  return options;
}

export function mergeResolvedAttributes(
  resolvedAttributes: AdminAttributeDetailResponse[],
  currentAttributes: MerchantProductAttributeFormState[],
): MerchantProductAttributeFormState[] {
  const currentByKey = new Map<string, MerchantProductAttributeFormState>();
  currentAttributes.forEach((attribute) => {
    if (attribute.attributeId) {
      currentByKey.set(attribute.attributeId, attribute);
    }
    if (attribute.attributeCode) {
      currentByKey.set(attribute.attributeCode, attribute);
    }
  });

  return resolvedAttributes.map((attribute) => {
    const current = currentByKey.get(attribute.id) ?? currentByKey.get(attribute.code);
    return {
      source: 'template',
      attributeId: attribute.id,
      attributeCode: attribute.code,
      customAttributeName: '',
      label: attribute.name,
      type: attribute.type,
      required: attribute.required,
      value: current?.value ?? '',
    };
  });
}

export function canSubmitMerchantProductForm(form: MerchantProductFormState, merchantId: string | null): boolean {
  if (!merchantId || !form.name.trim() || !form.categoryId.trim()) {
    return false;
  }

  if (
    form.attributes.some((attribute) => {
      if (attribute.required && !attribute.value.trim()) {
        return true;
      }
      return attribute.type === 'JSON' && attribute.value.trim() !== '' && safeParseJson(attribute.value) === undefined;
    }) ||
    form.customAttributes.some((attribute) => !attribute.customAttributeName.trim())
  ) {
    return false;
  }

  if (form.skus.length === 0) {
    return false;
  }

  return form.skus.every((sku) => {
    if (!sku.skuCode.trim() || !sku.skuName.trim() || !sku.currencyCode.trim()) {
      return false;
    }

    if (sku.specsJson.trim() && safeParseJson(sku.specsJson) === undefined) {
      return false;
    }

    const price = Number(sku.price);
    const originalPrice = sku.originalPrice.trim() ? Number(sku.originalPrice) : 0;
    const costPrice = sku.costPrice.trim() ? Number(sku.costPrice) : 0;
    const stock = Number(sku.stock);
    return (
      Number.isFinite(price) &&
      price >= 0 &&
      Number.isFinite(originalPrice) &&
      originalPrice >= 0 &&
      Number.isFinite(costPrice) &&
      costPrice >= 0 &&
      Number.isInteger(stock) &&
      stock >= 0
    );
  });
}

export function buildMerchantProductPayload(
  form: MerchantProductFormState,
  merchantId: string,
): MerchantAdminProductUpsertPayload {
  return {
    merchantId,
    productCode: form.productCode.trim(),
    name: form.name.trim(),
    description: form.description.trim(),
    descriptionHtml: form.description.trim(),
    categoryId: form.categoryId.trim(),
    brandId: form.brandId.trim() || undefined,
    attributes: [...form.attributes, ...form.customAttributes]
      .filter((attribute) => attribute.value.trim())
      .map((attribute) => buildAttributePayload(attribute)),
    skus: form.skus.map((sku) => ({
      skuCode: sku.skuCode.trim(),
      skuName: sku.skuName.trim(),
      specsJson: safeParseJson(sku.specsJson),
      price: Number(sku.price),
      originalPrice: sku.originalPrice.trim() ? Number(sku.originalPrice) : Number(sku.price),
      costPrice: sku.costPrice.trim() ? Number(sku.costPrice) : Number(sku.price),
      currencyCode: sku.currencyCode.trim(),
      stock: Number(sku.stock),
      unitPriceAmount: Number(sku.price),
      availableQuantity: Number(sku.stock),
    })),
  };
}

function buildAttributePayload(attribute: MerchantProductAttributeFormState) {
  const normalizedType = attribute.type.trim().toUpperCase() || 'TEXT';
  const base = attribute.source === 'template'
    ? {
        attributeId: attribute.attributeId || undefined,
        attributeCode: attribute.attributeCode || undefined,
      }
    : {
        customAttributeName: attribute.customAttributeName.trim(),
        type: normalizedType,
      };

  if (normalizedType === 'NUMBER') {
    return {
      ...base,
      valueNumber: Number(attribute.value),
    };
  }

  if (normalizedType === 'BOOLEAN') {
    return {
      ...base,
      valueBoolean: attribute.value === 'true',
    };
  }

  if (normalizedType === 'JSON') {
    return {
      ...base,
      valueJson: safeParseJson(attribute.value),
    };
  }

  return {
    ...base,
    valueText: attribute.value.trim(),
  };
}

function safeParseJson(value: string): unknown {
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }
  try {
    return JSON.parse(trimmed);
  } catch {
    return undefined;
  }
}
