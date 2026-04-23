import assert from 'node:assert/strict';
import {
  buildChildCategoryDraft,
  canSubmitAttributeTemplateForm,
  canSubmitBrandForm,
  canSubmitCategoryForm,
  createBrandImagePreviewUrl,
  createCategoryImagePreviewUrl,
  flattenCatalogCategoryTree,
  resolveBrandImageDisplayUrl,
  resolveCategoryImageDisplayUrl,
  revokeBrandImagePreviewUrl,
  revokeCategoryImagePreviewUrl,
  resolveCategorySortOrder,
  validateBrandImage,
  validateCategoryImage,
  validateCategoryImageFile,
} from './catalogAdmin.helpers.ts';

const tree = [
  {
    id: 'cat-root',
    parentId: null,
    code: 'electronics',
    name: 'Electronics',
    path: '/electronics',
    level: 1,
    sortOrder: 10,
    status: 'ACTIVE',
    imageUrl: '/public/uploads/categories/electronics.png',
    children: [
      {
        id: 'cat-child',
        parentId: 'cat-root',
        code: 'phones',
        name: 'Phones',
        path: '/electronics/phones',
        level: 2,
        sortOrder: 20,
        status: 'ACTIVE',
        imageUrl: '/public/uploads/categories/phones.png',
        children: [],
      },
    ],
  },
];

assert.deepEqual(flattenCatalogCategoryTree(tree), [
  {
    id: 'cat-root',
    parentId: null,
    label: 'Electronics',
    path: '/electronics',
    level: 1,
  },
  {
    id: 'cat-child',
    parentId: 'cat-root',
    label: '— Phones',
    path: '/electronics/phones',
    level: 2,
  },
]);

assert.equal(
  canSubmitCategoryForm({name: 'Mobile Phones', code: 'mobile-phones', parentId: '', sortOrder: '10'}),
  true,
);
assert.equal(
  canSubmitCategoryForm({name: '电子产品', code: 'electronics', parentId: '', sortOrder: '1'}),
  true,
);
assert.equal(
  canSubmitCategoryForm({name: 'Mobile Phones', code: 'mobile phones', parentId: '', sortOrder: '10'}),
  true,
);
assert.equal(
  canSubmitCategoryForm({name: '   ', code: 'mobile-phones', parentId: '', sortOrder: '10'}),
  false,
);
assert.equal(
  canSubmitCategoryForm({name: 'Mobile Phones', code: 'mobile-phones', parentId: '', sortOrder: '-1'}),
  false,
);
assert.equal(resolveCategorySortOrder(''), 0);
assert.equal(resolveCategorySortOrder('1'), 1);
assert.equal(resolveCategorySortOrder('-1'), null);
assert.deepEqual(buildChildCategoryDraft(tree[0]), {
  name: '',
  code: '',
  parentId: 'cat-root',
  sortOrder: '0',
});

assert.deepEqual(validateCategoryImage(undefined), {valid: false, message: '请上传类目图片'});
assert.deepEqual(
  validateCategoryImage(new File(['not-an-image'], 'category.txt', {type: 'text/plain'})),
  {valid: false, message: '类目图片必须为图片文件'},
);
assert.deepEqual(
  validateCategoryImage(
    new File([new Uint8Array(1024 * 1024 + 1)], 'too-large.png', {type: 'image/png'}),
  ),
  {valid: false, message: '类目图片大小不能超过 1MB'},
);
assert.deepEqual(
  validateCategoryImage(new File([new Uint8Array([137, 80, 78, 71])], 'category.png', {type: 'image/png'})),
  {valid: true, message: null},
);
assert.equal(validateCategoryImageFile(undefined), '请上传类目图片');
assert.equal(
  validateCategoryImageFile(new File([new Uint8Array([137, 80, 78, 71])], 'category.png', {type: 'image/png'})),
  null,
);

const originalCreateObjectUrl = URL.createObjectURL;
const originalRevokeObjectUrl = URL.revokeObjectURL;
let createdPreviewFile: File | null = null;
let revokedPreviewUrl: string | null = null;

URL.createObjectURL = ((file: File) => {
  createdPreviewFile = file;
  return 'blob:category-preview';
}) as typeof URL.createObjectURL;

URL.revokeObjectURL = ((url: string) => {
  revokedPreviewUrl = url;
}) as typeof URL.revokeObjectURL;

const previewFile = new File([new Uint8Array([137, 80, 78, 71])], 'preview.png', {type: 'image/png'});
assert.equal(createCategoryImagePreviewUrl(previewFile), 'blob:category-preview');
assert.equal(createdPreviewFile, previewFile);
revokeCategoryImagePreviewUrl('blob:category-preview');
assert.equal(revokedPreviewUrl, 'blob:category-preview');
assert.equal(resolveCategoryImageDisplayUrl('/current.png', 'blob:category-preview'), 'blob:category-preview');
assert.equal(resolveCategoryImageDisplayUrl('/current.png', null), '/current.png');
assert.equal(resolveCategoryImageDisplayUrl(null, null), null);

URL.createObjectURL = originalCreateObjectUrl;
URL.revokeObjectURL = originalRevokeObjectUrl;

assert.equal(
  canSubmitAttributeTemplateForm({
    categoryId: 'cat-child',
    name: 'Screen Size',
    code: 'screen_size',
    type: 'TEXT',
    filterable: true,
    searchable: true,
    required: false,
    customAllowed: false,
  }),
  true,
);
assert.equal(
  canSubmitAttributeTemplateForm({
    categoryId: '',
    name: 'Screen Size',
    code: 'screen_size',
    type: 'TEXT',
    filterable: true,
    searchable: true,
    required: false,
    customAllowed: false,
  }),
  false,
);

assert.equal(canSubmitBrandForm({name: 'Tecno', code: 'tecno'}), true);
assert.equal(canSubmitBrandForm({name: 'Tecno', code: 'tec no'}), false);
assert.deepEqual(validateBrandImage(null), {valid: false, message: '请上传品牌图片'});
assert.deepEqual(
  validateBrandImage(new File(['not-an-image'], 'brand.txt', {type: 'text/plain'})),
  {valid: false, message: '品牌图片必须为图片文件'},
);
assert.deepEqual(
  validateBrandImage(new File([new Uint8Array(1024 * 1024 + 1)], 'brand-large.png', {type: 'image/png'})),
  {valid: false, message: '品牌图片大小不能超过 1MB'},
);
assert.deepEqual(
  validateBrandImage(new File([new Uint8Array([137, 80, 78, 71])], 'brand.png', {type: 'image/png'})),
  {valid: true, message: null},
);

URL.createObjectURL = ((file: File) => {
  createdPreviewFile = file;
  return 'blob:brand-preview';
}) as typeof URL.createObjectURL;

URL.revokeObjectURL = ((url: string) => {
  revokedPreviewUrl = url;
}) as typeof URL.revokeObjectURL;

const brandPreviewFile = new File([new Uint8Array([137, 80, 78, 71])], 'brand-preview.png', {type: 'image/png'});
assert.equal(createBrandImagePreviewUrl(brandPreviewFile), 'blob:brand-preview');
assert.equal(createdPreviewFile, brandPreviewFile);
revokeBrandImagePreviewUrl('blob:brand-preview');
assert.equal(revokedPreviewUrl, 'blob:brand-preview');
assert.equal(resolveBrandImageDisplayUrl('/brand-current.png', 'blob:brand-preview'), 'blob:brand-preview');
assert.equal(resolveBrandImageDisplayUrl('/brand-current.png', null), '/brand-current.png');
assert.equal(resolveBrandImageDisplayUrl(null, null), null);

console.log('catalogAdmin helpers test passed');
