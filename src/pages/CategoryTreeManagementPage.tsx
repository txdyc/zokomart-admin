import {Fragment, FormEvent, useEffect, useMemo, useState} from 'react';
import {
  createAdminCategory,
  createAdminCategoryChild,
  getAdminCategoryTree,
} from '../api/catalogAdminApi';
import {getAdminCategory, updateAdminCategory} from '../api/adminApi';
import {resolveAssetUrl} from '../api/http';
import {readApiError} from '../api/http';
import type {AdminCategoryDetailResponse, CategoryTreeNodeResponse} from '../api/contracts';
import {CategoryImageField} from '../components/category/CategoryImageField';
import FormField from '../components/common/FormField';
import {CategoryTreeNodeCard} from '../components/category/CategoryTreeNodeCard';
import PageState from '../components/common/PageState';
import StatusBadge from '../components/common/StatusBadge';
import {
  buildChildCategoryDraft,
  canSubmitCategoryForm,
  createCategoryImagePreviewUrl,
  flattenCatalogCategoryTree,
  resolveCategorySortOrder,
  revokeCategoryImagePreviewUrl,
  validateCategoryImage,
} from './catalogAdmin.helpers';

interface CategoryFormState {
  name: string;
  code: string;
  parentId: string;
  sortOrder: string;
  description: string;
}

const emptyForm: CategoryFormState = {
  name: '',
  code: '',
  parentId: '',
  sortOrder: '0',
  description: '',
};

function findCategoryNodeById(nodes: CategoryTreeNodeResponse[], categoryId: string): CategoryTreeNodeResponse | null {
  for (const node of nodes) {
    if (node.id === categoryId) {
      return node;
    }
    const nested = findCategoryNodeById(node.children, categoryId);
    if (nested) {
      return nested;
    }
  }
  return null;
}

export function CategoryTreeManagementPage() {
  const [items, setItems] = useState<CategoryTreeNodeResponse[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<AdminCategoryDetailResponse | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [mode, setMode] = useState<'create' | 'edit'>('create');
  const [form, setForm] = useState<CategoryFormState>(emptyForm);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const options = useMemo(() => (items ? flattenCatalogCategoryTree(items) : []), [items]);
  const selectedNode = useMemo(
    () => (items && selectedId ? findCategoryNodeById(items, selectedId) : null),
    [items, selectedId],
  );
  const parentLabel = form.parentId
    ? options.find((option) => option.id === form.parentId)?.label ?? form.parentId
    : '无父级（根类目）';

  useEffect(() => {
    if (!selectedImage) {
      setImagePreviewUrl(null);
      return;
    }
    const previewUrl = createCategoryImagePreviewUrl(selectedImage);
    setImagePreviewUrl(previewUrl);
    return () => {
      revokeCategoryImagePreviewUrl(previewUrl);
    };
  }, [selectedImage]);

  const clearImageSelection = () => {
    setSelectedImage(null);
    setImageError(null);
  };

  const loadTree = async () => {
    try {
      setError(null);
      const nextItems = await getAdminCategoryTree();
      setItems(nextItems);
      return nextItems;
    } catch (loadError) {
      setError(readApiError(loadError));
      return null;
    }
  };

  useEffect(() => {
    void loadTree();
  }, []);

  const fetchCategoryDetail = async (categoryId: string) => {
    setDetailLoading(true);
    try {
      setDetailError(null);
      const detail = await getAdminCategory(categoryId);
      setSelectedDetail(detail);
      return detail;
    } catch (loadDetailError) {
      const message = readApiError(loadDetailError);
      setDetailError(message);
      setSelectedDetail(null);
      return null;
    } finally {
      setDetailLoading(false);
    }
  };

  const handleSelectNode = async (node: CategoryTreeNodeResponse) => {
    setSelectedId(node.id);
    setMode('edit');
    clearImageSelection();
    setSubmitError(null);
    setSubmitSuccess(null);
    setForm({
      name: node.name,
      code: node.code,
      parentId: node.parentId ?? '',
      sortOrder: String(node.sortOrder),
      description: '',
    });
    const detail = await fetchCategoryDetail(node.id);
    if (detail) {
      setForm({
        name: detail.name,
        code: detail.categoryCode,
        parentId: node.parentId ?? '',
        sortOrder: String(node.sortOrder),
        description: detail.description ?? '',
      });
    }
  };

  const handleCreateRoot = () => {
    setMode('create');
    setSelectedId(null);
    setSelectedDetail(null);
    setDetailError(null);
    setForm(emptyForm);
    clearImageSelection();
    setSubmitError(null);
    setSubmitSuccess(null);
  };

  const handleCreateChild = async (node: CategoryTreeNodeResponse) => {
    setMode('create');
    setSelectedId(node.id);
    setForm({...buildChildCategoryDraft(node), description: ''});
    clearImageSelection();
    setSubmitError(null);
    setSubmitSuccess(`已选中父类目：${node.name}`);
    await fetchCategoryDetail(node.id);
  };

  const handleImageChange = (file: File | null) => {
    if (!file) {
      setSelectedImage(null);
      setImageError(null);
      return;
    }
    const validation = validateCategoryImage(file);
    if (!validation.valid) {
      setSelectedImage(null);
      setImageError(validation.message);
      return;
    }
    setSelectedImage(file);
    setImageError(null);
  };

  const handleCreateSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const resolvedSortOrder = resolveCategorySortOrder(form.sortOrder);
    if (!form.name.trim() || !form.code.trim() || resolvedSortOrder === null) {
      setSubmitError('请填写类目名称、编码，并将排序设置为非负整数。');
      return;
    }
    if (!selectedImage) {
      setImageError('请上传类目图片');
      setSubmitError('请上传类目图片');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);
    try {
      const payload = {
        name: form.name.trim(),
        code: form.code.trim(),
        parentId: form.parentId.trim() || undefined,
        sortOrder: resolvedSortOrder,
        description: form.description.trim() || undefined,
      };
      const response = form.parentId
        ? await createAdminCategoryChild(form.parentId, payload, selectedImage)
        : await createAdminCategory(payload, selectedImage);
      const nextItems = await loadTree();
      setSubmitSuccess(`已新增类目：${response.name}`);
      clearImageSelection();
      setSelectedId(response.id);
      setMode('edit');
      const nextNode = nextItems ? findCategoryNodeById(nextItems, response.id) : null;
      const detail = await fetchCategoryDetail(response.id);
      if (detail) {
        setForm({
          name: detail.name,
          code: detail.categoryCode,
          parentId: nextNode?.parentId ?? '',
          sortOrder: String(nextNode?.sortOrder ?? resolvedSortOrder),
          description: detail.description ?? '',
        });
      }
    } catch (submitLoadError) {
      setSubmitError(readApiError(submitLoadError));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedId) {
      return;
    }
    const resolvedSortOrder = resolveCategorySortOrder(form.sortOrder);
    if (!form.name.trim() || !form.code.trim() || resolvedSortOrder === null) {
      setSubmitError('请填写类目名称、编码，并将排序设置为非负整数。');
      return;
    }
    if (!selectedDetail?.imageUrl && !selectedImage) {
      setImageError('请上传类目图片');
      setSubmitError('请上传类目图片');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);
    try {
      const detail = await updateAdminCategory(
        selectedId,
        {
          name: form.name.trim(),
          code: form.code.trim(),
          parentId: selectedNode?.parentId ?? undefined,
          sortOrder: resolvedSortOrder,
          description: form.description.trim() || undefined,
        },
        selectedImage,
      );
      setSelectedDetail(detail);
      const nextItems = await loadTree();
      const nextNode = nextItems ? findCategoryNodeById(nextItems, selectedId) : selectedNode;
      setForm({
        name: detail.name,
        code: detail.categoryCode,
        parentId: nextNode?.parentId ?? '',
        sortOrder: String(nextNode?.sortOrder ?? resolvedSortOrder),
        description: detail.description ?? '',
      });
      clearImageSelection();
      setSubmitSuccess(`已更新类目：${detail.name}`);
    } catch (submitLoadError) {
      setSubmitError(readApiError(submitLoadError));
    } finally {
      setSubmitting(false);
    }
  };

  if (!items && !error) {
    return (
      <div className="p-8">
        <PageState kind="loading" title="正在加载类目树" />
      </div>
    );
  }

  const formTitle =
    mode === 'edit'
      ? '编辑类目'
      : form.parentId
        ? '新增子类目'
        : '新增根类目';
  const formHint =
    mode === 'edit'
      ? selectedDetail?.imageUrl
        ? '如不重新选择图片，将保留当前图片。'
        : '当前类目缺少图片，保存前必须补图。'
      : '新建类目时必须上传 1 张图片，仅支持图片文件且大小不超过 1MB。';
  const submitLabel = mode === 'edit' ? '保存修改' : '立即创建';
  const resolvedDetailImageUrl = resolveAssetUrl(selectedDetail?.imageUrl);

  return (
    <div className="space-y-6 p-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">类目树管理</h2>
        <p className="mt-2 text-sm text-slate-500">
          新建类目必须上传图片；编辑时可保留原图或替换新图，类目树与详情会同步展示图片。
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleCreateRoot}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
          >
            新增根类目
          </button>
          {mode === 'edit' ? (
            <p className="rounded-xl bg-slate-100 px-4 py-2 text-sm text-slate-600">
              当前正在编辑：{selectedDetail?.name ?? selectedNode?.name ?? selectedId ?? '未选择'}
            </p>
          ) : (
            <p className="rounded-xl bg-slate-100 px-4 py-2 text-sm text-slate-600">
              当前将创建到：{parentLabel}
            </p>
          )}
        </div>
      </section>

      {error ? <PageState kind="error" title="类目树加载失败" description={error} /> : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(360px,1fr)]">
        <section className="space-y-4">
          {items?.length ? (
            <ul className="space-y-4">
              {items.map((item) => (
                <Fragment key={item.id}>
                  <CategoryTreeNodeCard
                    node={item}
                    selectedId={selectedId}
                    onSelect={(node) => {
                      void handleSelectNode(node);
                    }}
                    onCreateChild={(node) => {
                      void handleCreateChild(node);
                    }}
                  />
                </Fragment>
              ))}
            </ul>
          ) : (
            <PageState kind="empty" title="暂无类目" description="先创建一个根类目开始搭建类目树。" />
          )}
        </section>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {selectedId ? (
              detailLoading ? (
                <PageState kind="loading" title="正在加载类目详情" />
              ) : detailError ? (
                <PageState kind="error" title="类目详情加载失败" description={detailError} />
              ) : selectedDetail ? (
                <div className="space-y-4">
                  {resolvedDetailImageUrl ? (
                    <img
                      src={resolvedDetailImageUrl}
                      alt={selectedDetail.name}
                      className="h-28 w-28 rounded-2xl object-cover"
                    />
                  ) : (
                    <div className="flex h-28 w-28 items-center justify-center rounded-2xl bg-slate-100 text-sm text-slate-400">
                      缺图
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-slate-500">类目详情</p>
                    <h3 className="mt-1 text-xl font-semibold text-slate-900">{selectedDetail.name}</h3>
                    <p className="mt-1 text-sm text-slate-500">{selectedDetail.description || '暂无描述'}</p>
                  </div>
                  <div className="space-y-2 text-sm text-slate-600">
                    <div className="flex items-center justify-between">
                      <span>状态</span>
                      <StatusBadge status={selectedDetail.status} />
                    </div>
                    <div className="flex items-center justify-between">
                      <span>路径</span>
                      <span className="max-w-[220px] truncate text-right">{selectedNode?.path ?? '-'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>商品数</span>
                      <span>{selectedDetail.productCount}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>更新时间</span>
                      <span>{new Date(selectedDetail.updatedAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <PageState kind="empty" title="请选择类目" description="点击左侧类目节点后可查看详情与编辑图片。" />
              )
            ) : (
              <PageState kind="empty" title="请选择类目" description="点击左侧类目节点后可查看详情与编辑图片。" />
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-slate-900">{formTitle}</h3>
              <p className="mt-1 text-sm text-slate-500">{formHint}</p>
            </div>

            <form onSubmit={mode === 'edit' ? handleEditSubmit : handleCreateSubmit} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <FormField label="类目名称">
                  <input
                    value={form.name}
                    onChange={(event) => setForm((current) => ({...current, name: event.target.value}))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    placeholder="请输入类目名称"
                  />
                </FormField>
                <FormField label="类目编码">
                  <input
                    value={form.code}
                    onChange={(event) => setForm((current) => ({...current, code: event.target.value}))}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    placeholder="例如 mobile-phones"
                  />
                </FormField>
                {mode === 'create' ? (
                  <FormField label="父级类目">
                    <select
                      value={form.parentId}
                      onChange={(event) => setForm((current) => ({...current, parentId: event.target.value}))}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    >
                      <option value="">无父级（根类目）</option>
                      {options.map((option) => (
                        <option key={option.id} value={option.id}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </FormField>
                ) : (
                  <FormField label="父级类目">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600">
                      {selectedNode?.parentId ? parentLabel : '根类目'}
                    </div>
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
              </div>

              <FormField label="类目描述">
                <textarea
                  value={form.description}
                  onChange={(event) => setForm((current) => ({...current, description: event.target.value}))}
                  className="min-h-28 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  placeholder="可选"
                />
              </FormField>

              <CategoryImageField
                currentImageUrl={mode === 'edit' ? selectedDetail?.imageUrl ?? null : null}
                previewUrl={imagePreviewUrl}
                error={imageError}
                hint={formHint}
                file={selectedImage}
                onFileChange={handleImageChange}
              />

              {!canSubmitCategoryForm(form) ? (
                <p className="text-xs text-slate-500">填写类目名称、编码，并将排序设置为非负整数后即可提交。</p>
              ) : null}
              {submitError ? <p className="text-sm text-rose-600">{submitError}</p> : null}
              {submitSuccess ? <p className="text-sm text-emerald-600">{submitSuccess}</p> : null}

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? '处理中...' : submitLabel}
                </button>
                {mode === 'edit' ? (
                  <button
                    type="button"
                    onClick={handleCreateRoot}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
                  >
                    切换为新增根类目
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
