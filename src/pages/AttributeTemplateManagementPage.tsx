import {FormEvent, useEffect, useMemo, useState} from 'react';
import {createAdminAttribute, getAdminCategoryTree, getResolvedAdminAttributes} from '../api/catalogAdminApi';
import {readApiError} from '../api/http';
import type {AdminAttributeListResponse, CategoryTreeNodeResponse} from '../api/contracts';
import FormField from '../components/common/FormField';
import PageState from '../components/common/PageState';
import {canSubmitAttributeTemplateForm, flattenCatalogCategoryTree} from './catalogAdmin.helpers';

const defaultCategoryId = 'f6f2c39a-1438-4e90-bcb2-bcb4db719001';

export function AttributeTemplateManagementPage() {
  const [categoryId, setCategoryId] = useState(defaultCategoryId);
  const [state, setState] = useState<AdminAttributeListResponse | null>(null);
  const [categories, setCategories] = useState<CategoryTreeNodeResponse[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    code: '',
    type: 'TEXT',
    filterable: true,
    searchable: true,
    required: false,
    customAllowed: false,
  });
  const options = useMemo(() => flattenCatalogCategoryTree(categories), [categories]);

  const load = async (nextCategoryId: string) => {
    try {
      setError(null);
      setState(await getResolvedAdminAttributes(nextCategoryId));
    } catch (loadError) {
      setError(readApiError(loadError));
    }
  };

  useEffect(() => {
    void getAdminCategoryTree()
      .then(setCategories)
      .catch((loadError) => setError(readApiError(loadError)));
  }, []);

  useEffect(() => {
    void load(categoryId);
  }, [categoryId]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const payload = {...form, categoryId};
    if (!canSubmitAttributeTemplateForm(payload)) {
      setSubmitError('请选择类目并填写合法的属性名称、编码。');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);
    try {
      await createAdminAttribute(payload);
      setForm({name: '', code: '', type: 'TEXT', filterable: true, searchable: true, required: false, customAllowed: false});
      setSubmitSuccess('属性模板已创建。');
      await load(categoryId);
    } catch (submitLoadError) {
      setSubmitError(readApiError(submitLoadError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 p-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">属性模板管理</h2>
        <p className="mt-2 text-sm text-slate-500">先选择类目，再为该类目新增可筛选 / 可搜索 / 必填属性模板。</p>
        <div className="mt-4 flex gap-3">
          <FormField label="所属类目" className="w-full space-y-2">
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              <option value="">请选择类目</option>
              {options.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </FormField>
        </div>
        <form onSubmit={handleSubmit} className="mt-4 grid gap-4 md:grid-cols-4">
          <FormField label="属性名称">
            <input value={form.name} onChange={(e) => setForm((c) => ({...c, name: e.target.value}))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="请输入属性名称" />
          </FormField>
          <FormField label="属性编码">
            <input value={form.code} onChange={(e) => setForm((c) => ({...c, code: e.target.value}))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" placeholder="例如 screen_size" />
          </FormField>
          <FormField label="属性类型">
            <select value={form.type} onChange={(e) => setForm((c) => ({...c, type: e.target.value}))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              <option value="TEXT">TEXT</option>
              <option value="NUMBER">NUMBER</option>
              <option value="BOOLEAN">BOOLEAN</option>
            </select>
          </FormField>
          <button type="submit" disabled={submitting} className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50">新增属性</button>
          <label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={form.filterable} onChange={(e) => setForm((c) => ({...c, filterable: e.target.checked}))} />可筛选</label>
          <label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={form.searchable} onChange={(e) => setForm((c) => ({...c, searchable: e.target.checked}))} />可搜索</label>
          <label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={form.required} onChange={(e) => setForm((c) => ({...c, required: e.target.checked}))} />必填</label>
          <label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={form.customAllowed} onChange={(e) => setForm((c) => ({...c, customAllowed: e.target.checked}))} />允许自定义</label>
        </form>
        {!canSubmitAttributeTemplateForm({...form, categoryId}) ? (
          <p className="mt-3 text-xs text-slate-500">先选择类目，再填写属性名称与合法编码后提交。</p>
        ) : null}
        {submitError ? <p className="mt-4 text-sm text-rose-600">{submitError}</p> : null}
        {submitSuccess ? <p className="mt-4 text-sm text-emerald-600">{submitSuccess}</p> : null}
      </section>

      {error ? <PageState kind="error" title="属性模板加载失败" description={error} /> : null}
      {state ? (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4 text-sm text-slate-500">类目 {options.find((option) => option.id === state.categoryId)?.label ?? state.categoryId} · {state.items.length} 个属性</div>
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-6 py-3">名称</th>
                <th className="px-6 py-3">编码</th>
                <th className="px-6 py-3">类型</th>
                <th className="px-6 py-3">治理</th>
              </tr>
            </thead>
            <tbody>
              {state.items.map((item) => (
                <tr key={item.id} className="border-t border-slate-100">
                  <td className="px-6 py-4">{item.name}</td>
                  <td className="px-6 py-4 text-slate-500">{item.code}</td>
                  <td className="px-6 py-4 text-slate-500">{item.type}</td>
                  <td className="px-6 py-4 text-slate-500">{item.filterable ? '筛选' : '—'} / {item.searchable ? '搜索' : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : <PageState kind="loading" title="正在加载属性模板" />}
    </div>
  );
}
