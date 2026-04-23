import type {AdminUserType} from './api/contracts.ts';
import type {AdminNavItem, AdminRouteKey} from './types.ts';

export const platformNavItems: AdminNavItem[] = [
  {id: 'dashboard', label: 'Dashboard', href: '/dashboard'},
  {id: 'admin-users', label: '后台用户', href: '/admin-users'},
  {id: 'merchant-directory', label: '商家查看', href: '/merchant-directory'},
  {id: 'category-tree', label: '类目管理', href: '/category-tree'},
  {id: 'attribute-templates', label: '属性模板', href: '/attribute-templates'},
  {id: 'brand-library', label: '品牌库', href: '/brand-library'},
  {id: 'homepage-banners', label: '首页 Banner', href: '/homepage-banners'},
  {id: 'product-directory', label: '商品查看', href: '/product-directory'},
  {id: 'order-directory', label: '订单查看', href: '/order-directory'},
];

export const merchantNavItems: AdminNavItem[] = [
  {id: 'my-merchants', label: '我的商家', href: '/my-merchants'},
  {id: 'merchant-products', label: '商品管理', href: '/merchant-products'},
  {id: 'merchant-orders', label: '订单管理', href: '/merchant-orders'},
];

export const adminNavItems = platformNavItems;

export const adminPageTitles: Record<AdminRouteKey, string> = {
  dashboard: '运营总览',
  'admin-users': '后台用户',
  'merchant-directory': '商家查看',
  'category-tree': '类目管理',
  'attribute-templates': '属性模板',
  'brand-library': '品牌库',
  'homepage-banners': '首页 Banner',
  'product-directory': '商品查看',
  'order-directory': '订单查看',
  'my-merchants': '我的商家',
  'merchant-products': '商品管理',
  'merchant-orders': '订单管理',
};

const defaultRouteByUserType: Record<AdminUserType, string> = {
  PLATFORM_ADMIN: '/dashboard',
  MERCHANT_ADMIN: '/my-merchants',
};

export function getNavItemsForUserType(userType: AdminUserType): AdminNavItem[] {
  return userType === 'PLATFORM_ADMIN' ? platformNavItems : merchantNavItems;
}

export function getDefaultRouteForUserType(userType: AdminUserType): string {
  return defaultRouteByUserType[userType];
}

export function getRoleLabel(userType: AdminUserType): string {
  return userType === 'PLATFORM_ADMIN' ? 'Platform Admin' : 'Merchant Admin';
}

export function getRouteKeyFromPathname(pathname: string): AdminRouteKey {
  const candidate = pathname.replace(/^\//, '').split('/')[0] as AdminRouteKey | '';
  if (candidate && candidate in adminPageTitles) {
    return candidate;
  }
  return 'dashboard';
}
