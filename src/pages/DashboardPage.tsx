import {useEffect, useState} from 'react';
import Dashboard from '../components/Dashboard';
import PageState from '../components/common/PageState';
import {getAdminUsers} from '../api/adminUserApi';
import {getPlatformDashboard} from '../api/platformDirectoryApi';
import {readApiError} from '../api/http';
import type {AdminDashboardResponse} from '../api/contracts';
import type {RemoteState} from '../types';
import {getAdminDashboardHref} from './adminUserManagement.helpers';

type PlatformDashboardViewModel = AdminDashboardResponse & {adminUserTotal: number};

export function DashboardPage() {
  const [state, setState] = useState<RemoteState<PlatformDashboardViewModel>>({kind: 'loading'});

  useEffect(() => {
    Promise.all([getPlatformDashboard(), getAdminUsers()])
      .then(([dashboard, users]) =>
        setState({
          kind: 'ready',
          data: {
            ...dashboard,
            adminUserTotal: users.total,
            actionItems: dashboard.actionItems.map((item) => ({...item, href: getAdminDashboardHref(item.href)})),
          },
        }),
      )
      .catch((error) => setState({kind: 'error', message: readApiError(error)}));
  }, []);

  if (state.kind === 'loading') {
    return <div className="p-8"><PageState kind="loading" title="正在加载运营总览" /></div>;
  }

  if (state.kind === 'error') {
    return <div className="p-8"><PageState kind="error" title="总览加载失败" description={state.message} /></div>;
  }

  return <Dashboard data={state.data} />;
}
