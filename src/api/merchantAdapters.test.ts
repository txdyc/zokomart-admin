import assert from 'node:assert/strict';
import {normalizeAdminMerchantDetailResponse} from './merchantAdapters';

const normalized = normalizeAdminMerchantDetailResponse({
  id: 'm-001',
  merchantCode: 'MER-001',
  displayName: 'Accra Mobile Hub',
  merchantType: 'THIRD_PARTY',
  status: 'APPROVED',
  productCount: 12,
  createdAt: '2026-04-10T10:00:00Z',
  updatedAt: '2026-04-16T08:30:00Z',
});

assert.equal(normalized.merchant.id, 'm-001');
assert.equal(normalized.merchant.merchantCode, 'MER-001');
assert.equal(normalized.summary.orders7d, 0);
assert.equal(normalized.summary.gmv30d, '0.00');
assert.equal(normalized.orderStatusBreakdown.PENDING_PAYMENT, 0);

console.log('merchantAdapters test passed');
