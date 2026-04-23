import assert from 'node:assert/strict';
import {
  buildMerchantProductImageSubmitPayload,
  buildMerchantProductPayload,
  canSubmitMerchantProductForm,
  createDefaultMerchantProductSkuForm,
  createMerchantProductFormFromDetail,
  createMerchantProductImageItemsFromResponses,
  createMerchantProductNewImageItem,
  createDefaultMerchantProductForm,
  flattenCategoryTree,
  mergeResolvedAttributes,
  revokeMerchantProductImagePreviewUrls,
  validateMerchantProductImages,
} from './merchantAdmin.helpers.ts';

const baseForm = createDefaultMerchantProductForm();
const defaultSkuA = createDefaultMerchantProductSkuForm();
const defaultSkuB = createDefaultMerchantProductSkuForm();

assert.equal(canSubmitMerchantProductForm(baseForm, null), false);
assert.ok(defaultSkuA.clientId);
assert.ok(defaultSkuB.clientId);
assert.notEqual(defaultSkuA.clientId, defaultSkuB.clientId);
assert.equal(validateMerchantProductImages([]).valid, false);
assert.equal(flattenCategoryTree([]).length, 0);
assert.deepEqual(
  flattenCategoryTree([
    {
      id: 'cat-root',
      parentId: null,
      code: 'phones',
      name: 'Phones',
      path: '/phones',
      level: 1,
      sortOrder: 10,
      status: 'ACTIVE',
      imageUrl: null,
      children: [
        {
          id: 'cat-child',
          parentId: 'cat-root',
          code: 'smartphones',
          name: 'Smartphones',
          path: '/phones/smartphones',
          level: 2,
          sortOrder: 20,
          status: 'ACTIVE',
          imageUrl: null,
          children: [],
        },
      ],
    },
  ]),
  [
    {id: 'cat-root', label: 'Phones', path: '/phones', level: 1},
    {id: 'cat-child', label: '— Smartphones', path: '/phones/smartphones', level: 2},
  ],
);

assert.deepEqual(
  mergeResolvedAttributes(
    [
      {
        id: 'attr-screen-size-001',
        name: 'Screen Size',
        code: 'screen_size',
        type: 'TEXT',
        categoryId: 'cat-001',
        filterable: true,
        searchable: true,
        required: true,
        customAllowed: false,
        status: 'ACTIVE',
      },
      {
        id: 'attr-network-001',
        name: 'Network',
        code: 'network',
        type: 'TEXT',
        categoryId: 'cat-001',
        filterable: true,
        searchable: true,
        required: false,
        customAllowed: false,
        status: 'ACTIVE',
      },
    ],
    [
      {
        source: 'template',
        attributeId: 'attr-screen-size-001',
        attributeCode: 'screen_size',
        customAttributeName: '',
        label: 'Screen Size',
        type: 'TEXT',
        required: true,
        value: '6.7 inch',
      },
    ],
  ),
  [
    {
      source: 'template',
      attributeId: 'attr-screen-size-001',
      attributeCode: 'screen_size',
      customAttributeName: '',
      label: 'Screen Size',
      type: 'TEXT',
      required: true,
      value: '6.7 inch',
    },
    {
      source: 'template',
      attributeId: 'attr-network-001',
      attributeCode: 'network',
      customAttributeName: '',
      label: 'Network',
      type: 'TEXT',
      required: false,
      value: '',
    },
  ],
);

assert.deepEqual(
  createMerchantProductFormFromDetail({
    id: 'product-001',
    productCode: 'PRD-001',
    name: 'Merchant Phone',
    description: '<p>Desc</p>',
    status: 'INACTIVE',
    merchant: {id: 'merchant-001', displayName: 'Merchant'},
    category: {id: 'cat-001', name: 'Phones'},
    spu: {
      id: 'product-001',
      name: 'Merchant Phone',
      brandId: 'brand-001',
      descriptionHtml: '<p>Desc</p>',
      categoryId: 'cat-001',
      status: 'INACTIVE',
    },
    images: [
      {
        id: 'img-001',
        imageUrl: '/public/uploads/products/merchant-phone-front.png',
        sortOrder: 0,
        isPrimary: true,
      },
    ],
    attributes: [
      {
        attributeId: 'attr-screen-size-001',
        attributeCode: 'screen_size',
        customAttributeName: null,
        valueText: '6.7 inch',
      },
      {
        attributeId: null,
        attributeCode: null,
        customAttributeName: 'launch_series',
        valueText: '2026 flagship',
      },
    ],
    skus: [
      {
        id: 'sku-001',
        skuCode: 'SKU-001',
        skuName: 'Black / 128GB',
        priceAmount: '1250.00',
        currencyCode: 'GHS',
        availableQuantity: 12,
        specsJson: '{"color":"black"}',
        price: '1250.00',
        originalPrice: '1350.00',
        costPrice: '900.00',
        stock: 12,
        lockedStock: 0,
        status: 'ACTIVE',
      },
    ],
  }),
  {
    productCode: 'PRD-001',
    name: 'Merchant Phone',
    description: '<p>Desc</p>',
    categoryId: 'cat-001',
    brandId: 'brand-001',
    attributes: [
      {
        source: 'template',
        attributeId: 'attr-screen-size-001',
        attributeCode: 'screen_size',
        customAttributeName: '',
        label: 'screen_size',
        type: 'TEXT',
        required: false,
        value: '6.7 inch',
      },
    ],
    customAttributes: [
      {
        source: 'custom',
        attributeId: '',
        attributeCode: '',
        customAttributeName: 'launch_series',
        label: 'launch_series',
        type: 'TEXT',
        required: false,
        value: '2026 flagship',
      },
    ],
    skus: [
      {
        clientId: 'sku-001',
        skuCode: 'SKU-001',
        skuName: 'Black / 128GB',
        specsJson: '{"color":"black"}',
        price: '1250.00',
        originalPrice: '1350.00',
        costPrice: '900.00',
        stock: '12',
        currencyCode: 'GHS',
      },
    ],
  },
);

assert.deepEqual(
  createMerchantProductImageItemsFromResponses([
    {
      id: 'img-002',
      imageUrl: '/public/uploads/products/back.png',
      sortOrder: 1,
      isPrimary: false,
    },
    {
      id: 'img-001',
      imageUrl: '/public/uploads/products/front.png',
      sortOrder: 0,
      isPrimary: true,
    },
  ]),
  [
    {
      kind: 'existing',
      id: 'img-001',
      imageUrl: '/public/uploads/products/front.png',
      sortOrder: 0,
      isPrimary: true,
    },
    {
      kind: 'existing',
      id: 'img-002',
      imageUrl: '/public/uploads/products/back.png',
      sortOrder: 1,
      isPrimary: false,
    },
  ],
);

const originalCreateObjectUrl = URL.createObjectURL;
const originalRevokeObjectUrl = URL.revokeObjectURL;
const createdFiles: File[] = [];
const revokedUrls: string[] = [];

URL.createObjectURL = ((file: File) => {
  createdFiles.push(file);
  return `blob:${file.name}`;
}) as typeof URL.createObjectURL;

URL.revokeObjectURL = ((url: string) => {
  revokedUrls.push(url);
}) as typeof URL.revokeObjectURL;

const invalidTypeImage = createMerchantProductNewImageItem(
  new File(['not-image'], 'invalid.txt', {type: 'text/plain'}),
);
assert.equal(validateMerchantProductImages([invalidTypeImage]).valid, false);

const tooManyImages = Array.from({length: 11}, (_, index) =>
  createMerchantProductNewImageItem(
    new File([new Uint8Array([index])], `image-${index}.png`, {type: 'image/png'}),
  ),
);
assert.equal(validateMerchantProductImages(tooManyImages).valid, false);

const newImage = createMerchantProductNewImageItem(
  new File([new Uint8Array([137, 80, 78, 71])], 'front.png', {type: 'image/png'}),
);
assert.equal(createdFiles.at(-1)?.name, 'front.png');
assert.equal(validateMerchantProductImages([newImage]).valid, true);

const assembly = buildMerchantProductImageSubmitPayload([
  {kind: 'existing', id: 'img-1', imageUrl: '/public/uploads/products/1.png', sortOrder: 0, isPrimary: true},
  newImage,
]);

assert.deepEqual(assembly.retainImageIds, ['img-1']);
assert.equal(assembly.newImageClientIds.length, 1);
assert.equal(assembly.newImages.length, 1);
assert.deepEqual(assembly.imageOrder, ['existing:img-1', `new:${newImage.clientId}`]);
assert.equal(assembly.preview[0].isPrimary, true);
assert.equal(assembly.preview[1].sortOrder, 1);

revokeMerchantProductImagePreviewUrls([newImage]);
assert.deepEqual(revokedUrls, ['blob:front.png']);

URL.createObjectURL = originalCreateObjectUrl;
URL.revokeObjectURL = originalRevokeObjectUrl;

assert.equal(
  canSubmitMerchantProductForm(
    {
      productCode: ' PRD-001 ',
      name: ' Merchant Phone ',
      description: 'Entry level smartphone',
      categoryId: ' cat-001 ',
      brandId: ' brand-001 ',
      attributes: [
        {
          source: 'template',
          attributeId: 'attr-screen-size-001',
          attributeCode: 'screen_size',
          customAttributeName: '',
          label: 'Screen Size',
          type: 'TEXT',
          required: true,
          value: '6.7 inch',
        },
      ],
      customAttributes: [],
      skus: [
        {
          clientId: 'local-sku-001',
          skuCode: ' SKU-001 ',
          skuName: 'Black / 128GB',
          specsJson: '{"color":"black"}',
          price: '1250.00',
          originalPrice: '1350.00',
          costPrice: '900.00',
          stock: '12',
          currencyCode: ' GHS ',
        },
      ],
    },
    'merchant-001',
  ),
  true,
);

assert.deepEqual(
  buildMerchantProductPayload(
    {
      productCode: ' PRD-001 ',
      name: ' Merchant Phone ',
      description: 'Entry level smartphone',
      categoryId: ' cat-001 ',
      brandId: ' brand-001 ',
      attributes: [
        {
          source: 'template',
          attributeId: 'attr-screen-size-001',
          attributeCode: 'screen_size',
          customAttributeName: '',
          label: 'Screen Size',
          type: 'TEXT',
          required: true,
          value: '6.7 inch',
        },
        {
          source: 'custom',
          attributeId: '',
          attributeCode: '',
          customAttributeName: 'launch_series',
          label: 'launch_series',
          type: 'TEXT',
          required: false,
          value: '2026 flagship',
        },
      ],
      customAttributes: [],
      skus: [
        {
          clientId: 'local-sku-001',
          skuCode: ' SKU-001 ',
          skuName: 'Black / 128GB',
          specsJson: '{"color":"black"}',
          price: '1250.00',
          originalPrice: '1350.00',
          costPrice: '900.00',
          stock: '12',
          currencyCode: ' GHS ',
        },
      ],
    },
    'merchant-001',
  ),
  {
    merchantId: 'merchant-001',
    productCode: 'PRD-001',
    name: 'Merchant Phone',
    description: 'Entry level smartphone',
    descriptionHtml: 'Entry level smartphone',
    categoryId: 'cat-001',
    brandId: 'brand-001',
    attributes: [
      {
        attributeId: 'attr-screen-size-001',
        attributeCode: 'screen_size',
        valueText: '6.7 inch',
      },
      {
        customAttributeName: 'launch_series',
        type: 'TEXT',
        valueText: '2026 flagship',
      },
    ],
    skus: [
      {
        skuCode: 'SKU-001',
        skuName: 'Black / 128GB',
        specsJson: {color: 'black'},
        price: 1250,
        originalPrice: 1350,
        costPrice: 900,
        currencyCode: 'GHS',
        stock: 12,
        unitPriceAmount: 1250,
        availableQuantity: 12,
      },
    ],
  },
);

const payload = buildMerchantProductPayload(
  {
    productCode: ' PRD-001 ',
    name: ' Merchant Phone ',
    description: 'Entry level smartphone',
    categoryId: ' cat-001 ',
    brandId: ' brand-001 ',
    attributes: [],
    customAttributes: [],
    skus: [
      {
        clientId: 'local-sku-002',
        skuCode: ' SKU-002 ',
        skuName: 'Blue / 256GB',
        specsJson: '{"color":"blue"}',
        price: '1450.00',
        originalPrice: '',
        costPrice: '',
        stock: '8',
        currencyCode: ' GHS ',
      },
    ],
  },
  'merchant-001',
);

assert.equal('clientId' in payload.skus[0], false);

console.log('merchantAdmin helpers test passed');
