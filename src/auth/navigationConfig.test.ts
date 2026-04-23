import assert from 'node:assert/strict';
import * as constants from '../constants.ts';

const platformNavItems = (constants as Record<string, unknown>).platformNavItems;
const merchantNavItems = (constants as Record<string, unknown>).merchantNavItems;
const adminPageTitles = (constants as Record<string, unknown>).adminPageTitles as Record<string, string>;

assert.ok(Array.isArray(platformNavItems), 'platformNavItems should be exported');
assert.deepEqual(
  (platformNavItems as Array<{id: string; href: string}>).map((item) => item.id),
  ['dashboard', 'admin-users', 'merchant-directory', 'product-directory', 'order-directory'],
);
assert.deepEqual(
  (platformNavItems as Array<{id: string; href: string}>).map((item) => item.href),
  ['/dashboard', '/admin-users', '/merchant-directory', '/product-directory', '/order-directory'],
);

assert.ok(Array.isArray(merchantNavItems), 'merchantNavItems should be exported');
assert.deepEqual(
  (merchantNavItems as Array<{id: string; href: string}>).map((item) => item.id),
  ['my-merchants', 'merchant-products', 'merchant-orders'],
);
assert.deepEqual(
  (merchantNavItems as Array<{id: string; href: string}>).map((item) => item.href),
  ['/my-merchants', '/merchant-products', '/merchant-orders'],
);

assert.equal(adminPageTitles['admin-users'], '后台用户');
assert.equal(adminPageTitles['merchant-directory'], '商家查看');
assert.equal(adminPageTitles['product-directory'], '商品查看');
assert.equal(adminPageTitles['order-directory'], '订单查看');
assert.equal(adminPageTitles['my-merchants'], '我的商家');
assert.equal(adminPageTitles['merchant-products'], '商品管理');
assert.equal(adminPageTitles['merchant-orders'], '订单管理');
assert.ok(!('categories' in adminPageTitles), 'categories title should be removed');

console.log('navigationConfig test passed');
