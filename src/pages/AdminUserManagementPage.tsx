import {FormEvent, useEffect, useState} from 'react';
import {UserPlus} from 'lucide-react';
import {createAdminUser, disableAdminUser, enableAdminUser, getAdminUser, getAdminUsers} from '../api/adminUserApi';
import {getPlatformMerchants} from '../api/platformDirectoryApi';
import {readApiError} from '../api/http';
import type {
  AdminMerchantListResponse,
  AdminUserDetailResponse,
  AdminUserListResponse,
} from '../api/contracts';
import type {AdminUserFormState, RemoteState} from '../types';
import ActionDialog from '../components/common/ActionDialog';
import PageState from '../components/common/PageState';
import StatusBadge from '../components/common/StatusBadge';
import {buildCreateAdminUserPayload, canSubmitAdminUserForm} from './adminUserManagement.helpers';
import {useSession} from '../auth/session';

const emptyUsers: AdminUserListResponse = {items: [], total: 0};
const emptyMerchants: AdminMerchantListResponse = {items: [], page: 1, pageSize: 100, total: 0};

const defaultForm: AdminUserFormState = {
  username: '',
  displayName: '',
  password: '',
  userType: 'PLATFORM_ADMIN',
  merchantIds: [],
};

type ToggleAction = 'enable' | 'disable';

function formatDateTime(value: string | null) {
  return value ? new Date(value).toLocaleString() : '—';
}

export function AdminUserManagementPage() {
  const session = useSession();
  const [listState, setListState] = useState<RemoteState<AdminUserListResponse>>({kind: 'loading'});
  const [merchantState, setMerchantState] = useState<RemoteState<AdminMerchantListResponse>>({kind: 'loading'});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedState, setSelectedState] = useState<RemoteState<AdminUserDetailResponse>>({kind: 'loading'});
  const [createOpen, setCreateOpen] = useState(false);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [form, setForm] = useState<AdminUserFormState>(defaultForm);
  const [toggleAction, setToggleAction] = useState<ToggleAction | null>(null);

  const loadSelectedUser = async (userId: string) => {
    setSelectedState({kind: 'loading'});
    try {
      const data = await getAdminUser(userId);
      setSelectedState({kind: 'ready', data});
    } catch (error) {
      setSelectedState({kind: 'error', message: readApiError(error)});
    }
  };

  const loadUsers = async (preferredSelectedId?: string | null) => {
    setListState({kind: 'loading'});
    try {
      const data = await getAdminUsers();
      setListState({kind: 'ready', data});
      setSelectedId((current) => {
        const candidate = preferredSelectedId ?? current;
        if (candidate && data.items.some((item) => item.id === candidate)) {
          return candidate;
        }
        return data.items[0]?.id ?? null;
      });
    } catch (error) {
      setListState({kind: 'error', message: readApiError(error)});
    }
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  useEffect(() => {
    void getPlatformMerchants({keyword: '', status: 'ALL', page: 1, pageSize: 100})
      .then((data) => setMerchantState({kind: 'ready', data}))
      .catch((error) => setMerchantState({kind: 'error', message: readApiError(error)}));
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setSelectedState({kind: 'loading'});
      return;
    }
    void loadSelectedUser(selectedId);
  }, [selectedId]);

  const selectedUser = selectedState.kind === 'ready' ? selectedState.data : null;
  const merchantOptions = merchantState.kind === 'ready' ? merchantState.data.items : emptyMerchants.items;
  const submitDisabled = !canSubmitAdminUserForm(form) || createSubmitting;
  const requiresMerchants = form.userType === 'MERCHANT_ADMIN';

  const handleCreateSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitDisabled) {
      return;
    }

    setCreateSubmitting(true);
    setCreateError(null);
    try {
      const created = await createAdminUser(buildCreateAdminUserPayload(form));
      setCreateOpen(false);
      setForm(defaultForm);
      await loadUsers(created.id);
    } catch (error) {
      setCreateError(readApiError(error));
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleToggleUser = async () => {
    if (!selectedUser || !toggleAction) {
      return;
    }
    if (toggleAction === 'enable') {
      await enableAdminUser(selectedUser.id);
    } else {
      await disableAdminUser(selectedUser.id);
    }
    setToggleAction(null);
    await Promise.all([loadUsers(selectedUser.id), loadSelectedUser(selectedUser.id)]);
  };

  const titleActionLabel = toggleAction === 'enable' ? '启用' : '禁用';

  return (
    <div className="space-y-6 p-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">平台后台用户</p>
            <h1 className="text-2xl font-semibold text-slate-900">后台用户管理</h1>
            <p className="mt-2 text-sm text-slate-500">平台管理员可以创建平台账号、商家管理员，并执行启用 / 禁用操作。</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCreateError(null);
              setForm(defaultForm);
              setCreateOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
          >
            <UserPlus className="size-4" />
            <span>新增后台用户</span>
          </button>
        </div>
      </section>

      {listState.kind === 'loading' ? (
        <PageState kind="loading" title="正在加载后台用户" />
      ) : listState.kind === 'error' ? (
        <PageState kind="error" title="后台用户加载失败" description={listState.message} />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(360px,1fr)]">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-4 text-sm text-slate-500">共 {listState.data.total} 个后台用户</div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-6 py-3">用户</th>
                    <th className="px-6 py-3">类型</th>
                    <th className="px-6 py-3">状态</th>
                    <th className="px-6 py-3">绑定商家</th>
                    <th className="px-6 py-3">最近登录</th>
                  </tr>
                </thead>
                <tbody>
                  {listState.data.items.map((item) => (
                    <tr
                      key={item.id}
                      className={item.id === selectedId ? 'border-t border-blue-100 bg-blue-50/60' : 'border-t border-slate-100 hover:bg-slate-50'}
                    >
                      <td className="px-6 py-4">
                        <button type="button" onClick={() => setSelectedId(item.id)} className="text-left">
                          <p className="font-medium text-slate-900">{item.displayName}</p>
                          <p className="text-xs text-slate-400">{item.username}</p>
                        </button>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{item.userType}</td>
                      <td className="px-6 py-4"><StatusBadge status={item.status} /></td>
                      <td className="px-6 py-4 text-slate-600">{item.merchantBindingCount}</td>
                      <td className="px-6 py-4 text-slate-600">{formatDateTime(item.lastLoginAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {selectedState.kind === 'loading' ? (
              <PageState kind="loading" title="正在加载用户详情" />
            ) : selectedState.kind === 'error' ? (
              <PageState kind="error" title="用户详情加载失败" description={selectedState.message} />
            ) : selectedUser ? (
              <div className="space-y-5">
                <div>
                  <p className="text-sm text-slate-500">用户详情</p>
                  <h3 className="mt-1 text-xl font-semibold text-slate-900">{selectedUser.displayName}</h3>
                  <p className="mt-1 text-sm text-slate-500">{selectedUser.username}</p>
                </div>
                <div className="grid gap-3 text-sm text-slate-600">
                  <div className="flex items-center justify-between"><span>用户类型</span><span>{selectedUser.userType}</span></div>
                  <div className="flex items-center justify-between"><span>状态</span><StatusBadge status={selectedUser.status} /></div>
                  <div className="flex items-center justify-between"><span>最近登录</span><span>{formatDateTime(selectedUser.lastLoginAt)}</span></div>
                  <div className="flex items-center justify-between"><span>创建时间</span><span>{formatDateTime(selectedUser.createdAt)}</span></div>
                  <div className="flex items-center justify-between"><span>更新时间</span><span>{formatDateTime(selectedUser.updatedAt)}</span></div>
                </div>
                <div>
                  <p className="mb-2 text-sm font-medium text-slate-700">绑定商家</p>
                  {selectedUser.merchantBindings.length ? (
                    <div className="space-y-2">
                      {selectedUser.merchantBindings.map((binding) => (
                        <div key={binding.id} className="rounded-xl border border-slate-200 px-3 py-3 text-sm text-slate-600">
                          <p className="font-medium text-slate-900">{binding.displayName}</p>
                          <p className="text-xs text-slate-400">{binding.id}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-xl border border-dashed border-slate-300 px-3 py-4 text-sm text-slate-500">当前用户无绑定商家。</p>
                  )}
                </div>
                <div className="flex gap-3">
                  {selectedUser.status === 'ACTIVE' ? (
                    <button
                      type="button"
                      onClick={() => setToggleAction('disable')}
                      disabled={selectedUser.id === session.user?.id}
                      className="rounded-xl bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      禁用用户
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setToggleAction('enable')}
                      className="rounded-xl bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700"
                    >
                      启用用户
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <PageState kind="empty" title="请选择后台用户" description="点击左侧用户记录后查看详情。" />
            )}
          </aside>
        </div>
      )}

      {createOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4">
          <form onSubmit={handleCreateSubmit} className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-semibold text-slate-900">新增后台用户</h3>
            <p className="mt-2 text-sm text-slate-500">平台管理员可创建平台账号或商家管理员账号。</p>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">用户名</span>
                <input
                  value={form.username}
                  onChange={(event) => setForm((current) => ({...current, username: event.target.value}))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  placeholder="例如：merchant.accra.ops"
                />
              </label>
              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">显示名</span>
                <input
                  value={form.displayName}
                  onChange={(event) => setForm((current) => ({...current, displayName: event.target.value}))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  placeholder="例如：Accra Merchant Ops"
                />
              </label>
              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">初始密码</span>
                <input
                  type="password"
                  value={form.password}
                  onChange={(event) => setForm((current) => ({...current, password: event.target.value}))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  placeholder="至少 8 位"
                />
              </label>
              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">用户类型</span>
                <select
                  value={form.userType}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      userType: event.target.value as AdminUserFormState['userType'],
                      merchantIds: event.target.value === 'MERCHANT_ADMIN' ? current.merchantIds : [],
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value="PLATFORM_ADMIN">平台管理员</option>
                  <option value="MERCHANT_ADMIN">商家管理员</option>
                </select>
              </label>
            </div>

            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-medium text-slate-700">商家绑定</p>
              {requiresMerchants ? (
                merchantState.kind === 'ready' ? (
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    {merchantOptions.map((merchant) => {
                      const checked = form.merchantIds.includes(merchant.id);
                      return (
                        <label key={merchant.id} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setForm((current) => ({
                                ...current,
                                merchantIds: checked
                                  ? current.merchantIds.filter((id) => id !== merchant.id)
                                  : [...current.merchantIds, merchant.id],
                              }))
                            }
                            className="mt-1"
                          />
                          <span>
                            <span className="block font-medium text-slate-900">{merchant.displayName}</span>
                            <span className="text-xs text-slate-400">{merchant.id}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                ) : merchantState.kind === 'error' ? (
                  <p className="mt-3 text-sm text-rose-600">{merchantState.message}</p>
                ) : (
                  <p className="mt-3 text-sm text-slate-500">正在加载可绑定商家...</p>
                )
              ) : (
                <p className="mt-3 text-sm text-slate-500">平台管理员无需绑定商家。</p>
              )}
            </div>

            {createError ? <p className="mt-4 text-sm text-rose-600">{createError}</p> : null}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                disabled={createSubmitting}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={submitDisabled}
                className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {createSubmitting ? '创建中...' : '创建后台用户'}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <ActionDialog
        open={toggleAction !== null}
        title={`${titleActionLabel}后台用户`}
        confirmLabel={`确认${titleActionLabel}`}
        description={toggleAction === 'disable' ? '禁用后，该后台用户将无法继续登录后台。' : '启用后，该后台用户可以重新登录后台。'}
        showReasonField={false}
        onClose={() => setToggleAction(null)}
        onConfirm={handleToggleUser}
      />
    </div>
  );
}
