import assert from 'node:assert/strict';
import {resolveAssetUrl} from './http.ts';

assert.equal(
  resolveAssetUrl('/public/uploads/brands/2026/04/example.webp', {
    apiBaseUrl: 'http://localhost:8000',
    windowOrigin: 'http://localhost:3000',
  }),
  'http://localhost:8000/public/uploads/brands/2026/04/example.webp',
);

assert.equal(
  resolveAssetUrl('http://localhost:8000/public/uploads/brands/2026/04/example.webp', {
    apiBaseUrl: 'http://localhost:8000',
    windowOrigin: 'http://localhost:3000',
  }),
  'http://localhost:8000/public/uploads/brands/2026/04/example.webp',
);

assert.equal(
  resolveAssetUrl('blob:preview-image', {
    apiBaseUrl: 'http://localhost:8000',
    windowOrigin: 'http://localhost:3000',
  }),
  'blob:preview-image',
);

assert.equal(resolveAssetUrl(null), null);

console.log('http asset url test passed');
