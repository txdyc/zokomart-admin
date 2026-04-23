import {FormEvent, useEffect, useMemo, useRef, useState} from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import FormField from '../components/common/FormField';
import PageState from '../components/common/PageState';
import ProductImagesField from '../components/product/ProductImagesField';
import {useSession} from '../auth/session';
import {
  createMerchantAdminProduct,
  getMerchantAdminProduct,
  updateMerchantAdminProduct,
} from '../api/merchantAdminApi';
import {getMerchantBrandOptions, getMerchantCategoryTree, getMerchantResolvedAttributes} from '../api/merchantProductCatalogApi';
import {readApiError} from '../api/http';
import type {
  AdminAttributeDetailResponse,
  CategoryTreeNodeResponse,
  MerchantAdminProductDetailResponse,
  MerchantBrandOptionResponse,
} from '../api/contracts';
import type {MerchantProductAttributeFormState, MerchantProductFormState} from '../types';
import {
  buildMerchantProductImageSubmitPayload,
  buildMerchantProductPayload,
  canSubmitMerchantProductForm,
  createMerchantProductImageItemsFromResponses,
  createMerchantProductNewImageItem,
  createDefaultMerchantProductAttributeForm,
  createDefaultMerchantProductForm,
  createDefaultMerchantProductSkuForm,
  createMerchantProductFormFromDetail,
  flattenCategoryTree,
  mergeResolvedAttributes,
  revokeMerchantProductImagePreviewUrl,
  revokeMerchantProductImagePreviewUrls,
  type MerchantProductImageFormItem,
  validateMerchantProductImages,
} from './merchantAdmin.helpers';

type LoadState =
  | {kind: 'loading'}
  | {kind: 'ready'}
  | {kind: 'error'; message: string};

function renderAttributeInput(attribute: MerchantProductAttributeFormState, onChange: (value: string) => void) {
  const className = 'w-full rounded-xl border border-slate-200 px-3 py-2 text-sm';

  if (attribute.type === 'BOOLEAN') {
    return (
      <select value={attribute.value} onChange={(event) => onChange(event.target.value)} className={className}>
        <option value="">请选择</option>
        <option value="true">是</option>
        <option value="false">否</option>
      </select>
    );
  }

  if (attribute.type === 'JSON') {
    return (
      <textarea
        value={attribute.value}
        onChange={(event) => onChange(event.target.value)}
        rows={3}
        className={className}
        placeholder='例如：{"material":"polycarbonate"}'
      />
    );
  }

  return (
    <input
      value={attribute.value}
      onChange={(event) => onChange(event.target.value)}
      type={attribute.type === 'NUMBER' ? 'number' : 'text'}
      className={className}
      placeholder={attribute.required ? '必填' : '可选'}
    />
  );
}

export function MerchantProductEditorPage() {
  const navigate = useNavigate();
  const {productId} = useParams<{productId: string}>();
  const {activeMerchantId} = useSession();
  const isEdit = Boolean(productId);

  const [loadState, setLoadState] = useState<LoadState>({kind: 'loading'});
  const [form, setForm] = useState<MerchantProductFormState>(createDefaultMerchantProductForm());
  const [categories, setCategories] = useState<CategoryTreeNodeResponse[]>([]);
  const [brandOptions, setBrandOptions] = useState<MerchantBrandOptionResponse[]>([]);
  const [resolvedAttributes, setResolvedAttributes] = useState<AdminAttributeDetailResponse[]>([]);
  const [attributeError, setAttributeError] = useState<string | null>(null);
  const [images, setImages] = useState<MerchantProductImageFormItem[]>([]);
  const [imageError, setImageError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const imagesRef = useRef<MerchantProductImageFormItem[]>([]);

  const categoryOptions = useMemo(() => flattenCategoryTree(categories), [categories]);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => () => {
    revokeMerchantProductImagePreviewUrls(imagesRef.current);
  }, []);

  useEffect(() => {
    if (!activeMerchantId) {
      setLoadState({kind: 'ready'});
      return;
    }

    let active = true;
    setLoadState({kind: 'loading'});

    Promise.all([
      getMerchantCategoryTree(),
      getMerchantBrandOptions(),
      isEdit && productId ? getMerchantAdminProduct(productId) : Promise.resolve(null),
    ])
      .then(async ([categoryTree, brands, detail]) => {
        if (!active) {
          return;
        }

        setCategories(categoryTree);
        setBrandOptions(brands.items);

        const nextForm = detail ? createMerchantProductFormFromDetail(detail) : createDefaultMerchantProductForm();
        revokeMerchantProductImagePreviewUrls(imagesRef.current);
        setForm(nextForm);
        setImages(detail ? createMerchantProductImageItemsFromResponses(detail.images) : []);
        setImageError(null);

        if (nextForm.categoryId) {
          const resolved = await getMerchantResolvedAttributes(nextForm.categoryId);
          if (!active) {
            return;
          }
          setResolvedAttributes(resolved.items);
          setForm((current) => ({
            ...current,
            attributes: mergeResolvedAttributes(resolved.items, nextForm.attributes),
          }));
        } else {
          setResolvedAttributes([]);
        }

        setLoadState({kind: 'ready'});
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        setLoadState({kind: 'error', message: readApiError(error)});
      });

    return () => {
      active = false;
    };
  }, [activeMerchantId, isEdit, productId]);

  const moveImage = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= images.length || fromIndex === toIndex) {
      return;
    }
    setImages((current) => {
      const next = [...current];
      const [item] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, item);
      return next;
    });
    setImageError(null);
  };

  const handleAddImageFiles = (files: File[]) => {
    if (files.length === 0) {
      return;
    }

    const nextNewImages = files.map((file) => createMerchantProductNewImageItem(file));
    const candidateImages = [...images, ...nextNewImages];
    const validation = validateMerchantProductImages(candidateImages);
    if (!validation.valid) {
      revokeMerchantProductImagePreviewUrls(nextNewImages);
      setImageError(validation.message);
      return;
    }

    setImages(candidateImages);
    setImageError(null);
  };

  const handleRemoveImage = (index: number) => {
    const target = images[index];
    if (!target) {
      return;
    }
    if (target.kind === 'new') {
      revokeMerchantProductImagePreviewUrl(target.previewUrl);
    }
    const nextImages = images.filter((_, imageIndex) => imageIndex !== index);
    setImages(nextImages);
    const validation = validateMerchantProductImages(nextImages);
    setImageError(validation.valid ? null : validation.message);
  };

  const handleCategoryChange = async (categoryId: string) => {
    setAttributeError(null);
    setForm((current) => ({...current, categoryId}));

    if (!categoryId) {
      setResolvedAttributes([]);
      setForm((current) => ({...current, categoryId: '', attributes: []}));
      return;
    }

    try {
      const resolved = await getMerchantResolvedAttributes(categoryId);
      setResolvedAttributes(resolved.items);
      setForm((current) => ({
        ...current,
        categoryId,
        attributes: mergeResolvedAttributes(resolved.items, current.attributes),
      }));
    } catch (error) {
      setAttributeError(readApiError(error));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!activeMerchantId || !canSubmitMerchantProductForm(form, activeMerchantId)) {
      setSubmitError('请补全必填属性、SKU、价格和库存后再提交。');
      return;
    }
    const imageValidation = validateMerchantProductImages(images);
    if (!imageValidation.valid) {
      setImageError(imageValidation.message);
      setSubmitError(imageValidation.message);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setImageError(null);

    try {
      const payload = buildMerchantProductPayload(form, activeMerchantId);
      const imagePayload = buildMerchantProductImageSubmitPayload(images);
      const response: MerchantAdminProductDetailResponse =
        isEdit && productId
          ? await updateMerchantAdminProduct(productId, payload, imagePayload)
          : await createMerchantAdminProduct(payload, imagePayload);
      navigate('/merchant-products', {replace: true, state: {selectedId: response.id}});
    } catch (error) {
      setSubmitError(readApiError(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (!activeMerchantId) {
    return (
      <div className="p-8">
        <PageState kind="empty" title="未选择商家" description="请选择一个已绑定商家后再编辑商品。" />
      </div>
    );
  }

  if (loadState.kind === 'loading') {
    return (
      <div className="p-8">
        <PageState kind="loading" title={isEdit ? '正在加载商品编辑数据' : '正在准备商品编辑页'} />
      </div>
    );
  }

  if (loadState.kind === 'error') {
    return (
      <div className="p-8">
        <PageState kind="error" title="商品编辑页加载失败" description={loadState.message} />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <button type="button" onClick={() => navigate('/merchant-products')} className="text-sm font-medium text-slate-500">
          ← 返回商品列表
        </button>
        <h1 className="mt-3 text-2xl font-semibold text-slate-900">{isEdit ? '编辑商品' : '新增商品'}</h1>
        <p className="mt-2 text-sm text-slate-500">支持类目联动属性、品牌下拉、自定义属性和完整 SKU 价格库存维护。</p>
      </section>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">商品基础信息</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <FormField label="商品编码">
              <input
                value={form.productCode}
                onChange={(event) => setForm((current) => ({...current, productCode: event.target.value}))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                placeholder="可留空自动生成"
              />
            </FormField>
            <FormField label="商品名称">
              <input
                value={form.name}
                onChange={(event) => setForm((current) => ({...current, name: event.target.value}))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                placeholder="请输入商品名称"
              />
            </FormField>
            <FormField label="商品类目">
              <select
                value={form.categoryId}
                onChange={(event) => void handleCategoryChange(event.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="">请选择类目</option>
                {categoryOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="商品品牌">
              <select
                value={form.brandId}
                onChange={(event) => setForm((current) => ({...current, brandId: event.target.value}))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              >
                <option value="">未设置品牌</option>
                {brandOptions.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name} · {brand.code}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="商品描述" className="md:col-span-2">
              <textarea
                value={form.description}
                onChange={(event) => setForm((current) => ({...current, description: event.target.value}))}
                rows={5}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                placeholder="<p>商品描述 HTML</p>"
              />
            </FormField>
          </div>
        </section>

        <ProductImagesField
          images={images}
          error={imageError}
          onAddFiles={handleAddImageFiles}
          onMoveUp={(index) => moveImage(index, index - 1)}
          onMoveDown={(index) => moveImage(index, index + 1)}
          onRemove={handleRemoveImage}
        />

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">类目模板属性</h2>
          <p className="mt-1 text-sm text-slate-500">切换类目后自动刷新平台模板属性。</p>
          {attributeError ? <p className="mt-3 text-sm text-rose-600">{attributeError}</p> : null}
          {!form.categoryId ? (
            <p className="mt-4 rounded-xl border border-dashed border-slate-300 px-4 py-5 text-sm text-slate-500">请选择类目后加载模板属性。</p>
          ) : resolvedAttributes.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-slate-300 px-4 py-5 text-sm text-slate-500">当前类目暂无模板属性。</p>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {form.attributes.map((attribute, index) => (
                <label key={`${attribute.attributeId || attribute.attributeCode}-${index}`} className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {attribute.label}
                    {attribute.required ? ' *' : ''}
                  </span>
                  {renderAttributeInput(attribute, (value) =>
                    setForm((current) => ({
                      ...current,
                      attributes: current.attributes.map((item, itemIndex) =>
                        itemIndex === index ? {...item, value} : item,
                      ),
                    }))
                  )}
                </label>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">自定义属性</h2>
              <p className="mt-1 text-sm text-slate-500">用于补充商家自定义经营属性。</p>
            </div>
            <button
              type="button"
              onClick={() =>
                setForm((current) => ({
                  ...current,
                  customAttributes: [...current.customAttributes, createDefaultMerchantProductAttributeForm('custom')],
                }))
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700"
            >
              新增自定义属性
            </button>
          </div>

          {form.customAttributes.length ? (
            <div className="mt-4 space-y-4">
              {form.customAttributes.map((attribute, index) => (
                <div key={`custom-attribute-${index}`} className="grid gap-4 rounded-2xl border border-slate-200 p-4 md:grid-cols-12">
                  <FormField label="属性名" className="md:col-span-3">
                    <input
                      value={attribute.customAttributeName}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          customAttributes: current.customAttributes.map((item, itemIndex) =>
                            itemIndex === index
                              ? {...item, customAttributeName: event.target.value, label: event.target.value}
                              : item,
                          ),
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      placeholder="请输入属性名"
                    />
                  </FormField>
                  <FormField label="属性类型" className="md:col-span-2">
                    <select
                      value={attribute.type}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          customAttributes: current.customAttributes.map((item, itemIndex) =>
                            itemIndex === index ? {...item, type: event.target.value} : item,
                          ),
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    >
                      <option value="TEXT">TEXT</option>
                      <option value="NUMBER">NUMBER</option>
                      <option value="BOOLEAN">BOOLEAN</option>
                      <option value="JSON">JSON</option>
                    </select>
                  </FormField>
                  <FormField label="属性值" className="md:col-span-6">
                    {renderAttributeInput(attribute, (value) =>
                      setForm((current) => ({
                        ...current,
                        customAttributes: current.customAttributes.map((item, itemIndex) =>
                          itemIndex === index ? {...item, value} : item,
                        ),
                      }))
                    )}
                  </FormField>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((current) => ({
                        ...current,
                        customAttributes: current.customAttributes.filter((_, itemIndex) => itemIndex !== index),
                      }))
                    }
                    className="text-sm font-medium text-rose-600 md:col-span-1"
                  >
                    删除
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-xl border border-dashed border-slate-300 px-4 py-5 text-sm text-slate-500">当前未添加自定义属性。</p>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">SKU 与库存价格</h2>
              <p className="mt-1 text-sm text-slate-500">每个 SKU 独立维护规格、售价、原价、成本价和库存。</p>
            </div>
            <button
              type="button"
              onClick={() =>
                setForm((current) => ({
                  ...current,
                  skus: [...current.skus, createDefaultMerchantProductSkuForm()],
                }))
              }
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700"
            >
              新增 SKU
            </button>
          </div>

          <div className="mt-4 space-y-4">
            {form.skus.map((sku, index) => (
              <div key={sku.clientId} className="rounded-2xl border border-slate-200 p-4">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-medium text-slate-800">SKU #{index + 1}</h3>
                  {form.skus.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setForm((current) => ({
                          ...current,
                          skus: current.skus.filter((_, itemIndex) => itemIndex !== index),
                        }))
                      }
                      className="text-sm font-medium text-rose-600"
                    >
                      删除
                    </button>
                  ) : null}
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  <FormField label="SKU 编码">
                    <input
                      value={sku.skuCode}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          skus: current.skus.map((item, itemIndex) =>
                            itemIndex === index ? {...item, skuCode: event.target.value} : item,
                          ),
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      placeholder="请输入 SKU 编码"
                    />
                  </FormField>
                  <FormField label="SKU 名称">
                    <input
                      value={sku.skuName}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          skus: current.skus.map((item, itemIndex) =>
                            itemIndex === index ? {...item, skuName: event.target.value} : item,
                          ),
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      placeholder="请输入 SKU 名称"
                    />
                  </FormField>
                  <FormField label="币种">
                    <input
                      value={sku.currencyCode}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          skus: current.skus.map((item, itemIndex) =>
                            itemIndex === index ? {...item, currencyCode: event.target.value} : item,
                          ),
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      placeholder="例如：GHS"
                    />
                  </FormField>
                  <FormField label="售价">
                    <input
                      value={sku.price}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          skus: current.skus.map((item, itemIndex) =>
                            itemIndex === index ? {...item, price: event.target.value} : item,
                          ),
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      placeholder="请输入售价"
                    />
                  </FormField>
                  <FormField label="原价">
                    <input
                      value={sku.originalPrice}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          skus: current.skus.map((item, itemIndex) =>
                            itemIndex === index ? {...item, originalPrice: event.target.value} : item,
                          ),
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      placeholder="请输入原价"
                    />
                  </FormField>
                  <FormField label="成本价">
                    <input
                      value={sku.costPrice}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          skus: current.skus.map((item, itemIndex) =>
                            itemIndex === index ? {...item, costPrice: event.target.value} : item,
                          ),
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      placeholder="请输入成本价"
                    />
                  </FormField>
                  <FormField label="库存">
                    <input
                      value={sku.stock}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          skus: current.skus.map((item, itemIndex) =>
                            itemIndex === index ? {...item, stock: event.target.value} : item,
                          ),
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      placeholder="请输入库存"
                    />
                  </FormField>
                  <FormField label="规格 JSON" className="md:col-span-2 xl:col-span-2">
                    <textarea
                      value={sku.specsJson}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          skus: current.skus.map((item, itemIndex) =>
                            itemIndex === index ? {...item, specsJson: event.target.value} : item,
                          ),
                        }))
                      }
                      rows={3}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                      placeholder='例如：{"color":"black","storage":"128GB"}'
                    />
                  </FormField>
                </div>
              </div>
            ))}
          </div>
        </section>

        {submitError ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{submitError}</div>
        ) : null}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/merchant-products')}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            {submitting ? '提交中...' : isEdit ? '保存商品' : '创建商品'}
          </button>
        </div>
      </form>
    </div>
  );
}
