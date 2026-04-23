import {LogOut, ShieldCheck} from 'lucide-react';
import {useMemo, useState} from 'react';
import {useLocation, useNavigate} from 'react-router-dom';
import {adminPageTitles, getRoleLabel, getRouteKeyFromPathname} from '../constants';
import {useSession} from '../auth/session';
import MerchantScopeSwitcher from './common/MerchantScopeSwitcher';

export default function TopBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const {user, logout} = useSession();
  const [submitting, setSubmitting] = useState(false);
  const routeKey = getRouteKeyFromPathname(location.pathname);
  const title = adminPageTitles[routeKey] ?? 'Admin Console';
  const scopeLabel = useMemo(
    () => (user?.userType === 'MERCHANT_ADMIN' ? 'Merchant Ops' : 'Platform Ops'),
    [user?.userType],
  );

  const handleLogout = async () => {
    setSubmitting(true);
    try {
      await logout();
      navigate('/login', {replace: true});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-8 backdrop-blur">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">{scopeLabel}</p>
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      </div>
      <div className="flex items-center gap-3">
        <MerchantScopeSwitcher />
        <div className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">MVP</div>
        <div className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm text-slate-600">
          <ShieldCheck className="size-4 text-blue-600" />
          <span>{user?.displayName ?? 'Unknown User'}</span>
        </div>
        <div className="rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
          {user ? getRoleLabel(user.userType) : 'Anonymous'}
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <LogOut className="size-4" />
          <span>{submitting ? '退出中...' : '退出登录'}</span>
        </button>
      </div>
    </header>
  );
}
