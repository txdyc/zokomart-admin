import type {AdminCurrentUserResponse, AdminUserType} from './api/contracts.ts';

export type AdminRouteKey =
  | 'dashboard'
  | 'admin-users'
  | 'merchant-directory'
  | 'product-directory'
  | 'order-directory'
  | 'category-tree'
  | 'attribute-templates'
  | 'brand-library'
  | 'homepage-banners'
  | 'my-merchants'
  | 'merchant-products'
  | 'merchant-orders';

export interface AdminNavItem {
  id: AdminRouteKey;
  label: string;
  href: string;
}

export type SessionState =
  | {kind: 'loading'}
  | {kind: 'anonymous'}
  | {
      kind: 'authenticated';
      user: AdminCurrentUserResponse;
      activeMerchantId: string | null;
    };

export interface SessionValue {
  state: SessionState;
  user: AdminCurrentUserResponse | null;
  activeMerchantId: string | null;
  login: (username: string, password: string) => Promise<AdminCurrentUserResponse>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  setActiveMerchantId: (merchantId: string | null) => void;
}

export type AllowedAdminUserType = AdminUserType[];

export interface AdminUserFormState {
  username: string;
  displayName: string;
  password: string;
  userType: AdminUserType;
  merchantIds: string[];
}

export interface MerchantProductSkuFormState {
  clientId: string;
  skuCode: string;
  skuName: string;
  specsJson: string;
  price: string;
  originalPrice: string;
  costPrice: string;
  stock: string;
  currencyCode: string;
}

export interface MerchantProductAttributeFormState {
  source: 'template' | 'custom';
  attributeId: string;
  attributeCode: string;
  customAttributeName: string;
  label: string;
  type: string;
  required: boolean;
  value: string;
}

export interface MerchantProductCategoryOption {
  id: string;
  label: string;
  path: string;
  level: number;
}

export interface MerchantProductFormState {
  productCode: string;
  name: string;
  description: string;
  categoryId: string;
  brandId: string;
  attributes: MerchantProductAttributeFormState[];
  customAttributes: MerchantProductAttributeFormState[];
  skus: MerchantProductSkuFormState[];
}

export type RemoteState<T> =
  | {kind: 'loading'}
  | {kind: 'ready'; data: T}
  | {kind: 'error'; message: string};

export interface ProductFilters {
  keyword: string;
  status: string;
  merchantId: string;
  categoryId: string;
  page: number;
  pageSize: number;
}

export interface MerchantFilters {
  keyword: string;
  status: string;
  page: number;
  pageSize: number;
}

export interface MerchantOrderFilters {
  status: string;
  paymentIntentStatus: string;
  from: string;
  to: string;
  page: number;
  pageSize: number;
}

export interface CategoryFilters {
  keyword: string;
  status: string;
  page: number;
  pageSize: number;
}

export interface OrderFilters {
  status: string;
  paymentIntentStatus: string;
  merchantId: string;
  from: string;
  to: string;
  page: number;
  pageSize: number;
}
