import type {PropsWithChildren} from 'react';
import {Navigate, useLocation} from 'react-router-dom';
import PageState from '../components/common/PageState';
import {useSession} from './session';

export default function RequireAuth({children}: PropsWithChildren) {
  const location = useLocation();
  const session = useSession();

  if (session.state.kind === 'loading') {
    return (
      <div className="min-h-screen bg-slate-100 p-8">
        <PageState kind="loading" title="正在加载后台会话" description="请稍候，正在确认登录状态。" />
      </div>
    );
  }

  if (session.state.kind === 'anonymous') {
    const from = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to="/login" replace state={{from}} />;
  }

  return <>{children}</>;
}
