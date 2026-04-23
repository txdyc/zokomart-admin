import assert from 'node:assert/strict';
import {
  canSubmitHomepageBannerForm,
  resolveHomepageBannerImageDisplayUrl,
  validateHomepageBannerImage,
} from './homepageBanner.helpers.ts';

assert.equal(
  canSubmitHomepageBannerForm({
    title: 'Tecno Hero',
    targetType: 'PRODUCT_DETAIL',
    targetProductId: 'product-1',
    targetActivityKey: '',
    sortOrder: '0',
    enabled: true,
  }),
  true,
);

assert.equal(
  canSubmitHomepageBannerForm({
    title: 'Campaign Hero',
    targetType: 'ACTIVITY_PAGE',
    targetProductId: '',
    targetActivityKey: 'easter-sale',
    sortOrder: '2',
    enabled: true,
  }),
  true,
);

assert.equal(
  canSubmitHomepageBannerForm({
    title: 'Broken Hero',
    targetType: 'PRODUCT_DETAIL',
    targetProductId: '',
    targetActivityKey: '',
    sortOrder: '0',
    enabled: true,
  }),
  false,
);

assert.deepEqual(validateHomepageBannerImage(null), {valid: false, message: '请上传 Banner 图片'});
assert.equal(resolveHomepageBannerImageDisplayUrl('/public/uploads/homepage-banners/hero.png', null), '/public/uploads/homepage-banners/hero.png');
assert.equal(resolveHomepageBannerImageDisplayUrl(null, null), null);

console.log('homepage banner helpers test passed');
