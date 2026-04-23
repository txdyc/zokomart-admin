import {FormEvent, useEffect, useMemo, useState} from 'react';
import {
  createAdminHomepageBanner,
  getAdminHomepageBanners,
  getAdminProducts,
  updateAdminHomepageBanner,
} from '../api/adminApi';
import {readApiError} from '../api/http';
import type {
  AdminHomepageBannerDetailResponse,
  AdminHomepageBannerListResponse,
  AdminProductListResponse,
} from '../api/contracts';
import FormField from '../components/common/FormField';
import {HomepageBannerImageField} from '../components/homepage-banner/HomepageBannerImageField';
import PageState from '../components/common/PageState';
import ThumbnailImage from '../components/common/ThumbnailImage';
import {
  canSubmitHomepageBannerForm,
  createHomepageBannerImagePreviewUrl,
  type HomepageBannerFormState,
  revokeHomepageBannerImagePreviewUrl,
  validateHomepageBannerImage,
} from './homepageBanner.helpers';

const emptyForm: HomepageBannerFormState = {
  title: '',
  targetType: 'PRODUCT_DETAIL',
  targetProductId: '',
  targetActivityKey: '',
  sortOrder: '0',
  enabled: false,
};

export function HomepageBannerManagementPage() {
  const [state, setState] = useState<AdminHomepageBannerListResponse | null>(null);
  const [products, setProducts] = useState<AdminProductListResponse['items']>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState<AdminHomepageBannerDetailResponse | null>(null);
  const [form, setForm] = useState<HomepageBannerFormState>(emptyForm);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  const isEdit = Boolean(selectedBanner);
  const enabledCount = useMemo(() => state?.items.filter((item) => item.enabled).length ?? 0, [state]);
  const formHint = isEdit
    ? selectedBanner?.imageUrl
      ? '如不重新选择图片，将保留当前 Banner 图片。'
      : '当前 Banner 缺少图片，保存前必须补图。'
    : '新建首页 Banner 时必须上传 1 张图片，仅支持图片文件且大小不超过 1MB。';

  const sortedItems = useMemo(
    () => [...(state?.items ?? [])].sort((left, right) => left.sortOrder - right.sortOrder || right.updatedAt.localeCompare(left.updatedAt)),
    [state],
  );

  const productOptions = useMemo(
    () =>
      [...products].sort((left, right) => left.name.localeCompare(right.name)).map((item) => ({
        id: item.id,
        label: `${item.name} · ${item.productCode}`,
      })),
    [products],
  );

  useEffect(() => {
    if (!selectedImage) {
      setImagePreviewUrl(null);
      return;
    }
    const previewUrl = createHomepageBannerImagePreviewUrl(selectedImage);
    setImagePreviewUrl(previewUrl);
    return () => {
      revokeHomepageBannerImagePreviewUrl(previewUrl);
    };
  }, [selectedImage]);

  const load = async () => {
    try {
      setError(null);
      const [bannerResponse, productResponse] = await Promise.all([
        getAdminHomepageBanners(),
        getAdminProducts({keyword: '', status: 'APPROVED', merchantId: '', categoryId: '', page: 1, pageSize: 100}),
      ]);
      setState(bannerResponse);
      setProducts(productResponse.items);
    } catch (loadError) {
      setError(readApiError(loadError));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const resetForm = () => {
    setSelectedBanner(null);
    setForm(emptyForm);
    setSelectedImage(null);
    setImageError(null);
    setSubmitError(null);
    setSubmitSuccess(null);
  };

  const handleSelectBanner = (banner: AdminHomepageBannerDetailResponse) => {
    setSelectedBanner(banner);
    setForm({
      title: banner.title,
      targetType: banner.targetType,
      targetProductId: banner.targetProductId ?? '',
      targetActivityKey: banner.targetActivityKey ?? '',
      sortOrder: String(banner.sortOrder),
      enabled: banner.enabled,
    });
    setSelectedImage(null);
    setImageError(null);
    setSubmitError(null);
    setSubmitSuccess(null);
  };

  const handleImageChange = (file: File | null) => {
    if (!file) {
      setSelectedImage(null);
      setImageError(null);
      return;
    }
    const validation = validateHomepageBannerImage(file);
    if (!validation.valid) {
      setSelectedImage(null);
      setImageError(validation.message);
      return;
    }
    setSelectedImage(file);
    setImageError(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmitHomepageBannerForm(form)) {
      setSubmitError('请填写 Banner 标题、排序，并配置有效的落地目标。');
      return;
    }
    if (!selectedBanner?.imageUrl && !selectedImage) {
      setImageError('请上传 Banner 图片');
      setSubmitError('请上传 Banner 图片');
      return;
    }
    if (selectedImage) {
      const validation = validateHomepageBannerImage(selectedImage);
      if (!validation.valid) {
        setImageError(validation.message);
        setSubmitError(validation.message);
        return;
      }
    }

    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    try {
      const payload = {
        title: form.title.trim(),
        targetType: form.targetType,
        targetProductId: form.targetType === 'PRODUCT_DETAIL' ? form.targetProductId.trim() : undefined,
        targetActivityKey: form.targetType === 'ACTIVITY_PAGE' ? form.targetActivityKey.trim() : undefined,
        sortOrder: Number(form.sortOrder),
        enabled: form.enabled,
      };

      const saved = selectedBanner
        ? await updateAdminHomepageBanner(selectedBanner.id, payload, selectedImage)
        : await createAdminHomepageBanner(payload, selectedImage!);

      setSelectedBanner(saved);
      setForm({
        title: saved.title,
        targetType: saved.targetType,
        targetProductId: saved.targetProductId ?? '',
        targetActivityKey: saved.targetActivityKey ?? '',
        sortOrder: String(saved.sortOrder),
        enabled: saved.enabled,
      });
      setSelectedImage(null);
      setImageError(null);
      setSubmitSuccess(isEdit ? `Banner 已更新：${saved.title}` : `Banner 已创建：${saved.title}`);
      await load();
    } catch (submitLoadError) {
      setSubmitError(readApiError(submitLoadError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 p-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">首页 Banner 管理</h2>
        <p className="mt-2 text-sm text-slate-500">管理首页 Hero Banner，支持商品详情页和活动占位页落地。启用中的 Banner 最多 5 条。</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={resetForm}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
          >
            新增 Banner
          </button>
          <p className="rounded-xl bg-slate-100 px-4 py-2 text-sm text-slate-600">
            当前已启用：{enabledCount} / 5
          </p>
          {selectedBanner ? (
            <p className="rounded-xl bg-slate-100 px-4 py-2 text-sm text-slate-600">当前正在编辑：{selectedBanner.title}</p>
          ) : null}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(360px,1fr)]">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4 text-sm text-slate-500">共 {state?.items.length ?? 0} 条 Banner</div>
          {error ? <PageState kind="error" title="首页 Banner 加载失败" description={error} /> : null}
          {state ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-6 py-3">缩略图</th>
                    <th className="px-6 py-3">标题</th>
                    <th className="px-6 py-3">类型</th>
                    <th className="px-6 py-3">目标</th>
                    <th className="px-6 py-3">状态</th>
                    <th className="px-6 py-3">排序</th>
                    <th className="px-6 py-3 text-right">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedItems.map((item) => (
                    <tr key={item.id} className="border-t border-slate-100">
                      <td className="px-6 py-4">
                        <ThumbnailImage src={item.imageUrl} alt={item.title} size="sm" emptyLabel="缺图" />
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-900">{item.title}</td>
                      <td className="px-6 py-4 text-slate-500">{item.targetType}</td>
                      <td className="px-6 py-4 text-slate-500">{item.targetLabel ?? '未配置目标'}</td>
                      <td className="px-6 py-4 text-slate-500">
                        {item.enabled ? '启用' : '停用'}
                        {!item.targetValid ? <span className="ml-2 text-rose-600">目标异常</span> : null}
                      </td>
                      <td className="px-6 py-4 text-slate-500">{item.sortOrder}</td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleSelectBanner(item)}
                          className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
                        >
                          编辑
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <PageState kind="loading" title="正在加载首页 Banner" />
          )}
        </section>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-slate-900">{isEdit ? '编辑 Banner' : '新增 Banner'}</h3>
              <p className="mt-1 text-sm text-slate-500">{formHint}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField label="Banner 标题">
                <input
                  value={form.title}
                  onChange={(event) => setForm((current) => ({...current, title: event.target.value}))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  placeholder="请输入 Banner 标题"
                />
              </FormField>

              <FormField label="落地目标类型">
                <select
                  value={form.targetType}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      targetType: event.target.value as HomepageBannerFormState['targetType'],
                      targetProductId: '',
                      targetActivityKey: '',
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="PRODUCT_DETAIL">商品详情页</option>
                  <option value="ACTIVITY_PAGE">活动页</option>
                </select>
              </FormField>

              {form.targetType === 'PRODUCT_DETAIL' ? (
                <FormField label="目标商品">
                  <select
                    value={form.targetProductId}
                    onChange={(event) => setForm((current) => ({...current, targetProductId: event.target.value}))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="">请选择商品</option>
                    {productOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </FormField>
              ) : (
                <FormField label="活动标识">
                  <input
                    value={form.targetActivityKey}
                    onChange={(event) => setForm((current) => ({...current, targetActivityKey: event.target.value}))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    placeholder="例如 easter-sale-2026"
                  />
                </FormField>
              )}

              <FormField label="排序">
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={form.sortOrder}
                  onChange={(event) => setForm((current) => ({...current, sortOrder: event.target.value}))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  placeholder="请输入排序"
                />
              </FormField>

              <FormField label="启用状态">
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.enabled}
                    onChange={(event) => setForm((current) => ({...current, enabled: event.target.checked}))}
                  />
                  启用此 Banner
                </label>
              </FormField>

              <HomepageBannerImageField
                currentImageUrl={selectedBanner?.imageUrl ?? null}
                previewUrl={imagePreviewUrl}
                file={selectedImage}
                error={imageError}
                hint={formHint}
                onFileChange={handleImageChange}
              />

              {!canSubmitHomepageBannerForm(form) ? (
                <p className="text-xs text-slate-500">填写标题、排序和目标后即可提交。</p>
              ) : null}
              {submitError ? <p className="text-sm text-rose-600">{submitError}</p> : null}
              {submitSuccess ? <p className="text-sm text-emerald-600">{submitSuccess}</p> : null}

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? '处理中...' : isEdit ? '保存修改' : '新增 Banner'}
                </button>
                {isEdit ? (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
                  >
                    切换为新增
                  </button>
                ) : null}
              </div>
            </form>
          </section>
        </aside>
      </div>
    </div>
  );
}
