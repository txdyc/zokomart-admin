import assert from 'node:assert/strict';
import {
  buildCreateAdminUserPayload,
  canSubmitAdminUserForm,
  getAdminDashboardHref,
} from './adminUserManagement.helpers.ts';

assert.equal(
  canSubmitAdminUserForm({
    username: 'platform.ops.audit',
    displayName: 'Platform Ops Audit',
    password: 'Passw0rd!',
    userType: 'PLATFORM_ADMIN',
    merchantIds: [],
  }),
  true,
);

assert.equal(
  canSubmitAdminUserForm({
    username: 'merchant.accra.ops',
    displayName: 'Merchant Accra Ops',
    password: 'Passw0rd!',
    userType: 'MERCHANT_ADMIN',
    merchantIds: [],
  }),
  false,
);

assert.deepEqual(
  buildCreateAdminUserPayload({
    username: ' merchant.accra.ops ',
    displayName: ' Merchant Accra Ops ',
    password: 'Passw0rd!',
    userType: 'MERCHANT_ADMIN',
    merchantIds: ['merchant-001', 'merchant-002'],
  }),
  {
    username: 'merchant.accra.ops',
    displayName: 'Merchant Accra Ops',
    password: 'Passw0rd!',
    userType: 'MERCHANT_ADMIN',
    merchantIds: ['merchant-001', 'merchant-002'],
  },
);

assert.equal(getAdminDashboardHref('/products?status=PENDING_REVIEW'), '/product-directory?status=PENDING_REVIEW');
assert.equal(getAdminDashboardHref('/merchants?status=PENDING_REVIEW'), '/merchant-directory?status=PENDING_REVIEW');
assert.equal(getAdminDashboardHref('/orders?status=PENDING_PAYMENT'), '/order-directory?status=PENDING_PAYMENT');

console.log('adminUserManagement helpers test passed');
