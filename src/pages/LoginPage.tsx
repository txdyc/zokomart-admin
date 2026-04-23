import {FormEvent, useMemo, useState} from 'react';
import {LogIn, ShieldCheck} from 'lucide-react';
import {Navigate, useLocation, useNavigate} from 'react-router-dom';
import {readApiError} from '../api/http';
import {useSession} from '../auth/session';
import {getDefaultRouteForUserType, getRoleLabel} from '../constants';
import PageState from '../components/common/PageState';

interface LocationStateLike {
  from?: string;
}

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const session = useSession();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const returnTo = useMemo(() => {
    const state = location.state as LocationStateLike | null;
    return state?.from && state.from !== '/login' ? state.from : null;
  }, [location.state]);

  if (session.state.kind === 'loading') {
    return (
      <div className="min-h-screen bg-slate-100 p-8">
        <PageState kind="loading" title="正在加载登录页" description="请稍候，正在准备后台登录入口。" />
      </div>
    );
  }

  if (session.state.kind === 'authenticated') {
    return <Navigate to={getDefaultRouteForUserType(session.state.user.userType)} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const user = await session.login(username.trim(), password);
      navigate(returnTo ?? getDefaultRouteForUserType(user.userType), {replace: true});
    } catch (submitError) {
      setError(readApiError(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-6 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-200/80 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="hidden bg-slate-950 px-10 py-12 text-slate-100 lg:block">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-blue-300">ZokoMart</p>
          <h1 className="mt-4 text-4xl font-bold leading-tight">统一后台入口</h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-slate-300">
            使用后台用户名密码登录，系统会根据你的身份自动进入平台监管或商家运营视角。
          </p>
          <div className="mt-10 space-y-4">
            {[
              '平台管理员：后台用户管理 + 商家 / 商品 / 订单只读监管',
              '商家管理员：仅可访问自己绑定商家的业务数据',
              '所有请求基于正式会话 Cookie，而不是静态身份头',
            ].map((item) => (
              <div key={item} className="flex items-start gap-3 rounded-2xl bg-slate-900/80 px-4 py-4">
                <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-400" />
                <p className="text-sm text-slate-200">{item}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="px-6 py-10 sm:px-10">
          <div className="mx-auto max-w-md">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600">Admin Login</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">登录后台</h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              登录成功后会自动进入 {getRoleLabel('PLATFORM_ADMIN')} 或 {getRoleLabel('MERCHANT_ADMIN')} 对应的后台壳层。
            </p>

            <form className="mt-10 space-y-5" onSubmit={handleSubmit}>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">用户名</span>
                <input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  placeholder="请输入后台用户名"
                  required
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">密码</span>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                  placeholder="请输入密码"
                  required
                />
              </label>

              {error ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                <LogIn className="size-4" />
                <span>{submitting ? '登录中...' : '登录并进入后台'}</span>
              </button>
            </form>

            <p className="mt-6 text-xs leading-5 text-slate-400">
              未登录访问后台业务页时，系统会自动跳转到此页面；登录后会返回原目标页面。
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
