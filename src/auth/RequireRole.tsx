import type {PropsWithChildren} from 'react';
import {Navigate} from 'react-router-dom';
import PageState from '../components/common/PageState';
import {getDefaultRouteForUserType} from '../constants';
import type {AllowedAdminUserType} from '../types';
import {useSession} from './session';

type RequireRoleProps = PropsWithChildren<{
  allow: AllowedAdminUserType;
}>;

export default function RequireRole({allow, children}: RequireRoleProps) {
  const session = useSession();

  if (session.state.kind === 'loading') {
    return (
      <div className="p-8">
        <PageState kind="loading" title="正在校验页面权限" description="请稍候，正在加载用户角色。" />
      </div>
    );
  }

  if (session.state.kind !== 'authenticated') {
    return <Navigate to="/login" replace />;
  }

  if (!allow.includes(session.state.user.userType)) {
    return <Navigate to={getDefaultRouteForUserType(session.state.user.userType)} replace />;
  }

  return <>{children}</>;
}
