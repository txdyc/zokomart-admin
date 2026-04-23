import type {AdminUserFormState} from '../types.ts';
import type {CreateAdminUserPayload} from '../api/contracts.ts';

export function canSubmitAdminUserForm(form: AdminUserFormState): boolean {
  if (!form.username.trim() || !form.displayName.trim() || !form.password) {
    return false;
  }
  if (form.userType === 'MERCHANT_ADMIN' && form.merchantIds.length === 0) {
    return false;
  }
  return true;
}

export function buildCreateAdminUserPayload(form: AdminUserFormState): CreateAdminUserPayload {
  return {
    username: form.username.trim(),
    displayName: form.displayName.trim(),
    password: form.password,
    userType: form.userType,
    merchantIds: form.userType === 'MERCHANT_ADMIN' ? form.merchantIds : [],
  };
}

export function getAdminDashboardHref(href: string): string {
  if (href.startsWith('/products')) {
    return href.replace('/products', '/product-directory');
  }
  if (href.startsWith('/merchants')) {
    return href.replace('/merchants', '/merchant-directory');
  }
  if (href.startsWith('/orders')) {
    return href.replace('/orders', '/order-directory');
  }
  return href;
}
