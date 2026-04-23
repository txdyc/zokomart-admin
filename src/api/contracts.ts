export interface ApiError {
  detail?: {
    code?: string;
    message?: string;
    meta?: Record<string, unknown>;
  };
}

export type AdminUserType = 'PLATFORM_ADMIN' | 'MERCHANT_ADMIN';
export type AdminUserStatus = 'ACTIVE' | 'DISABLED';

export interface AdminMerchantBinding {
  id: string;
  displayName: string;
}

export interface AdminCurrentUserResponse {
  id: string;
  username: string;
  displayName: string;
  userType: AdminUserType;
  status: AdminUserStatus;
  merchantBindings: AdminMerchantBinding[];
}

export interface AdminLoginRequest {
  username: string;
  password: string;
}

export interface AdminLoginResponse {
  user: AdminCurrentUserResponse;
}

export interface AdminUserListItemResponse {
  id: string;
  username: string;
  displayName: string;
  userType: AdminUserType;
  status: AdminUserStatus;
  merchantBindingCount: number;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AdminUserDetailResponse {
  id: string;
  username: string;
  displayName: string;
  userType: AdminUserType;
  status: AdminUserStatus;
  merchantBindings: AdminMerchantBinding[];
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserListResponse {
  items: AdminUserListItemResponse[];
  total: number;
}

export interface CreateAdminUserPayload {
  username: string;
  displayName: string;
  password: string;
  userType: AdminUserType;
  merchantIds: string[];
}

export interface MerchantAdminUpdateMerchantPayload {
  displayName: string;
}

export interface MerchantAdminProductUpsertPayload {
  merchantId: string;
  productCode?: string;
  name: string;
  description?: string;
  descriptionHtml?: string;
  categoryId: string;
  brandId?: string;
  attributes?: Array<{
    attributeId?: string;
    attributeCode?: string;
    customAttributeName?: string;
    type?: string;
    valueText?: string;
    valueNumber?: number;
    valueBoolean?: boolean;
    valueJson?: unknown;
  }>;
  skus: Array<{
    skuCode: string;
    skuName?: string;
    attributesJson?: string;
    specsJson?: unknown;
    unitPriceAmount?: number;
    price?: number;
    originalPrice?: number;
    costPrice?: number;
    currencyCode?: string;
    availableQuantity?: number;
    stock?: number;
  }>;
}

export interface MerchantAdminProductDeactivatePayload {
  merchantId: string;
}

export interface MerchantAdminProductActivatePayload {
  merchantId: string;
}

export interface AdminDashboardResponse {
  stats: {
    pendingReviewProducts: number;
    pendingReviewMerchants: number;
    activeProducts: number;
    pendingPaymentOrders: number;
    cancelledOrders: number;
    inactiveCategories: number;
  };
  actionItems: Array<{
    type: string;
    label: string;
    count: number;
    href: string;
  }>;
}

export interface AdminProductListResponse {
  items: Array<{
    id: string;
    productCode: string;
    name: string;
    status: string;
    merchant: {
      id: string;
      displayName: string;
    };
    category: {
      id: string;
      name: string;
    };
    priceAmount: string;
    currencyCode: string;
    hasActiveSku: boolean;
    thumbnailUrl: string | null;
    updatedAt: string;
  }>;
  page: number;
  pageSize: number;
  total: number;
}

export interface ProductImageResponse {
  id: string;
  imageUrl: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface AdminProductDetailResponse {
  id: string;
  productCode: string;
  name: string;
  description: string;
  status: string;
  merchant: {
    id: string;
    displayName: string;
    merchantType: string;
    status: string;
  };
  category: {
    id: string;
    name: string;
    status: string;
  };
  thumbnailUrl: string | null;
  images: ProductImageResponse[];
  skus: Array<{
    id: string;
    skuCode: string;
    skuName: string;
    priceAmount: string;
    currencyCode: string;
    availableQuantity: number;
    status: string;
  }>;
}

export interface MerchantAdminProductDetailResponse {
  id: string;
  productCode: string;
  name: string;
  description: string;
  status: string;
  merchant: {
    id: string;
    displayName: string;
  };
  category: {
    id: string;
    name: string;
  };
  images: ProductImageResponse[];
  spu: {
    id: string;
    name: string;
    brandId: string | null;
    descriptionHtml: string | null;
    categoryId: string;
    status: string;
  };
  attributes: Array<{
    attributeId: string | null;
    attributeCode: string | null;
    customAttributeName: string | null;
    valueText: string | null;
  }>;
  skus: Array<{
    id: string;
    skuCode: string;
    skuName: string;
    priceAmount: string;
    currencyCode: string;
    availableQuantity: number;
    specsJson: string | null;
    price: string | null;
    originalPrice: string | null;
    costPrice: string | null;
    stock: number;
    lockedStock: number;
    status: string;
  }>;
}

export interface AdminMerchantListResponse {
  items: Array<{
    id: string;
    merchantCode: string;
    displayName: string;
    merchantType: string;
    status: string;
    productCount: number;
    createdAt: string;
    lastOrderAt: string | null;
    pendingPaymentOrderCount: number;
    pendingFulfillmentOrderCount: number;
  }>;
  page: number;
  pageSize: number;
  total: number;
}

export interface AdminMerchantDetailResponse {
  merchant: {
    id: string;
    merchantCode: string;
    displayName: string;
    merchantType: string;
    status: string;
    productCount: number;
    createdAt: string;
    updatedAt: string;
  };
  summary: {
    orders7d: number;
    orders30d: number;
    gmv7d: string;
    gmv30d: string;
    pendingPaymentOrders: number;
    pendingFulfillmentOrders: number;
    cancelledOrders: number;
  };
  orderStatusBreakdown: Record<string, number>;
}

export interface AdminMerchantCreateRequest {
  merchantCode: string;
  displayName: string;
  merchantType: 'SELF_OPERATED' | 'THIRD_PARTY';
}

export interface AdminMerchantOrderListResponse {
  items: Array<{
    id: string;
    orderNumber: string;
    buyerId: string;
    merchantId: string;
    status: string;
    totalAmount: string;
    currencyCode: string;
    paymentIntent: {
      status: string | null;
      expiresAt: string | null;
    };
    createdAt: string;
  }>;
  page: number;
  pageSize: number;
  total: number;
}

export interface AdminCategoryListResponse {
  items: Array<{
    id: string;
    categoryCode: string;
    name: string;
    status: string;
    productCount: number;
    imageUrl: string | null;
    updatedAt: string;
  }>;
  page: number;
  pageSize: number;
  total: number;
}

export interface AdminCategoryDetailResponse {
  id: string;
  categoryCode: string;
  name: string;
  description: string;
  status: string;
  productCount: number;
  imageUrl: string | null;
  updatedAt: string;
}

export interface CategoryTreeNodeResponse {
  id: string;
  parentId: string | null;
  code: string;
  name: string;
  path: string;
  level: number;
  sortOrder: number;
  status: string;
  imageUrl: string | null;
  children: CategoryTreeNodeResponse[];
}

export interface AdminCategoryUpsertPayload {
  name: string;
  code: string;
  parentId?: string | null;
  sortOrder?: number;
  description?: string;
}

export interface AdminAttributeDetailResponse {
  id: string;
  name: string;
  code: string;
  type: string;
  categoryId: string;
  filterable: boolean;
  searchable: boolean;
  required: boolean;
  customAllowed: boolean;
  status: string;
}

export interface AdminAttributeListResponse {
  categoryId: string;
  items: AdminAttributeDetailResponse[];
}

export interface AdminAttributeUpsertPayload {
  name: string;
  code: string;
  type: string;
  categoryId: string;
  filterable: boolean;
  searchable: boolean;
  required: boolean;
  customAllowed: boolean;
}

export interface AdminBrandDetailResponse {
  id: string;
  name: string;
  code: string;
  status: string;
  sourceType: string;
  imageUrl: string | null;
}

export interface AdminBrandListResponse {
  items: AdminBrandDetailResponse[];
}

export interface AdminBrandUpsertPayload {
  name: string;
  code: string;
}

export type HomepageBannerTargetType = 'PRODUCT_DETAIL' | 'ACTIVITY_PAGE';

export interface AdminHomepageBannerDetailResponse {
  id: string;
  title: string;
  imageUrl: string | null;
  targetType: HomepageBannerTargetType;
  targetProductId: string | null;
  targetActivityKey: string | null;
  targetLabel: string | null;
  sortOrder: number;
  enabled: boolean;
  targetValid: boolean;
  updatedAt: string;
}

export interface AdminHomepageBannerListResponse {
  items: AdminHomepageBannerDetailResponse[];
}

export interface AdminHomepageBannerUpsertPayload {
  title: string;
  targetType: HomepageBannerTargetType;
  targetProductId?: string;
  targetActivityKey?: string;
  sortOrder: number;
  enabled: boolean;
}

export interface MerchantBrandOptionResponse {
  id: string;
  name: string;
  code: string;
  status: string;
  sourceType: string;
}

export interface MerchantBrandListResponse {
  items: MerchantBrandOptionResponse[];
}

export interface AdminOrderListResponse {
  items: Array<{
    id: string;
    orderNumber: string;
    buyerId: string;
    merchantId: string;
    status: string;
    totalAmount: string;
    currencyCode: string;
    paymentIntent: {
      status: string | null;
      expiresAt: string | null;
    };
    createdAt: string;
  }>;
  page: number;
  pageSize: number;
  total: number;
}

export interface AdminOrderDetailResponse {
  id: string;
  orderNumber: string;
  buyerId: string;
  merchantId: string;
  status: string;
  totalAmount: string;
  currencyCode: string;
  items: Array<{
    id: string;
    productId: string;
    skuId: string;
    productName: string;
    skuName: string;
    unitPriceAmount: string;
    currencyCode: string;
    quantity: number;
    lineTotalAmount: string;
  }>;
  paymentIntent: {
    status: string | null;
    expiresAt: string | null;
  };
  shippingAddress: {
    recipientName: string;
    phoneNumber: string;
    addressLine1: string;
    addressLine2?: string | null;
    city: string;
    region?: string | null;
    countryCode: string;
  };
  createdAt: string;
}

export interface ReasonPayload {
  reason?: string;
}
