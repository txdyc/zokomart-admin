import {FormEvent, useEffect, useMemo, useState} from 'react';
import {createAdminBrand, getAdminBrands, updateAdminBrand} from '../api/catalogAdminApi';
import {readApiError} from '../api/http';
import type {AdminBrandDetailResponse, AdminBrandListResponse} from '../api/contracts';
import {BrandImageField} from '../components/brand/BrandImageField';
import FormField from '../components/common/FormField';
import PageState from '../components/common/PageState';
import ThumbnailImage from '../components/common/ThumbnailImage';
import {
  canSubmitBrandForm,
  createBrandImagePreviewUrl,
  revokeBrandImagePreviewUrl,
  validateBrandImage,
} from './catalogAdmin.helpers';

export function BrandLibraryManagementPage() {
  const [state, setState] = useState<AdminBrandListResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({name: '', code: ''});
  const [selectedBrand, setSelectedBrand] = useState<AdminBrandDetailResponse | null>(null);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  const isEdit = Boolean(selectedBrand);
  const formTitle = isEdit ? '编辑品牌' : '新增品牌';
  const formHint = isEdit
    ? selectedBrand?.imageUrl
      ? '如不重新选择图片，将保留当前品牌图片。'
      : '当前品牌缺少图片，保存前必须补图。'
    : '新建品牌时必须上传 1 张图片，仅支持图片文件且大小不超过 1MB。';

  const sortedItems = useMemo(
    () =>
      [...(state?.items ?? [])].sort((left, right) => {
        if (left.sourceType !== right.sourceType) {
          return left.sourceType.localeCompare(right.sourceType);
        }
        return left.name.localeCompare(right.name);
      }),
    [state],
  );

  useEffect(() => {
    if (!selectedImage) {
      setImagePreviewUrl(null);
      return;
    }
    const previewUrl = createBrandImagePreviewUrl(selectedImage);
    setImagePreviewUrl(previewUrl);
    return () => {
      revokeBrandImagePreviewUrl(previewUrl);
    };
  }, [selectedImage]);

  const load = async () => {
    try {
      setError(null);
      setState(await getAdminBrands());
    } catch (loadError) {
      setError(readApiError(loadError));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const resetForm = () => {
    setSelectedBrand(null);
    setForm({name: '', code: ''});
    setSelectedImage(null);
    setImageError(null);
    setSubmitError(null);
    setSubmitSuccess(null);
  };

  const handleSelectBrand = (brand: AdminBrandDetailResponse) => {
    setSelectedBrand(brand);
    setForm({name: brand.name, code: brand.code});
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
    const validation = validateBrandImage(file);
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
    if (!canSubmitBrandForm(form)) {
      setSubmitError('请填写品牌名称，并使用合法编码。');
      return;
    }
    if (!selectedBrand?.imageUrl && !selectedImage) {
      setImageError('请上传品牌图片');
      setSubmitError('请上传品牌图片');
      return;
    }
    if (selectedImage) {
      const validation = validateBrandImage(selectedImage);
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
      const saved = selectedBrand
        ? await updateAdminBrand(selectedBrand.id, {name: form.name.trim(), code: form.code.trim()}, selectedImage)
        : await createAdminBrand({name: form.name.trim(), code: form.code.trim()}, selectedImage!);
      setSelectedBrand(saved);
      setForm({name: saved.name, code: saved.code});
      setSelectedImage(null);
      setImageError(null);
      setSubmitSuccess(isEdit ? `品牌已更新：${saved.name}` : `品牌已创建：${saved.name}`);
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
        <h2 className="text-lg font-semibold text-slate-900">品牌库管理</h2>
        <p className="mt-2 text-sm text-slate-500">平台品牌库与商家提交品牌共用同一底层模型；这里可直接新增品牌，并为已有品牌补图或换图。</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={resetForm}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
          >
            新增品牌
          </button>
          {selectedBrand ? (
            <p className="rounded-xl bg-slate-100 px-4 py-2 text-sm text-slate-600">
              当前正在编辑：{selectedBrand.name}
            </p>
          ) : (
            <p className="rounded-xl bg-slate-100 px-4 py-2 text-sm text-slate-600">当前正在创建平台品牌</p>
          )}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(360px,1fr)]">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4 text-sm text-slate-500">共 {state?.items.length ?? 0} 个品牌</div>
          {error ? <PageState kind="error" title="品牌库加载失败" description={error} /> : null}
          {state ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-6 py-3">缩略图</th>
                    <th className="px-6 py-3">品牌</th>
                    <th className="px-6 py-3">编码</th>
                    <th className="px-6 py-3">来源</th>
                    <th className="px-6 py-3">状态</th>
                    <th className="px-6 py-3 text-right">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedItems.map((item) => (
                    <tr key={item.id} className="border-t border-slate-100">
                      <td className="px-6 py-4">
                        <ThumbnailImage src={item.imageUrl} alt={item.name} size="sm" emptyLabel="缺图" />
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-900">{item.name}</td>
                      <td className="px-6 py-4 text-slate-500">{item.code}</td>
                      <td className="px-6 py-4 text-slate-500">{item.sourceType}</td>
                      <td className="px-6 py-4 text-slate-500">{item.status}</td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleSelectBrand(item)}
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
            <PageState kind="loading" title="正在加载品牌库" />
          )}
        </section>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-slate-900">{formTitle}</h3>
              <p className="mt-1 text-sm text-slate-500">{formHint}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <FormField label="品牌名称">
                  <input
                    value={form.name}
                    onChange={(event) => setForm((current) => ({...current, name: event.target.value}))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    placeholder="请输入品牌名称"
                  />
                </FormField>
                <FormField label="品牌编码">
                  <input
                    value={form.code}
                    onChange={(event) => setForm((current) => ({...current, code: event.target.value}))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    placeholder="例如 tecno"
                  />
                </FormField>
              </div>

              <BrandImageField
                currentImageUrl={selectedBrand?.imageUrl ?? null}
                previewUrl={imagePreviewUrl}
                file={selectedImage}
                error={imageError}
                hint={formHint}
                onFileChange={handleImageChange}
              />

              {!canSubmitBrandForm(form) ? (
                <p className="text-xs text-slate-500">填写品牌名称与合法编码后即可提交。</p>
              ) : null}
              {submitError ? <p className="text-sm text-rose-600">{submitError}</p> : null}
              {submitSuccess ? <p className="text-sm text-emerald-600">{submitSuccess}</p> : null}

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? '处理中...' : isEdit ? '保存修改' : '新增品牌'}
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
