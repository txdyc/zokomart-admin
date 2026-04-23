import {ArrowRight} from 'lucide-react';
import {Link} from 'react-router-dom';
import type {AdminDashboardResponse} from '../api/contracts';

interface DashboardProps {
  data: AdminDashboardResponse & {adminUserTotal?: number};
}

const statCards = [
  {key: 'adminUserTotal', label: '后台用户'},
  {key: 'pendingReviewProducts', label: '待审商品'},
  {key: 'pendingReviewMerchants', label: '待审商家'},
  {key: 'activeProducts', label: '已上架商品'},
  {key: 'pendingPaymentOrders', label: '待支付订单'},
  {key: 'cancelledOrders', label: '已取消订单'},
  {key: 'inactiveCategories', label: '停用分类'},
] as const;

export default function Dashboard({data}: DashboardProps) {
  const stats = {
    adminUserTotal: data.adminUserTotal ?? 0,
    ...data.stats,
  };

  return (
    <div className="space-y-8 p-8">
      <section className="rounded-3xl bg-slate-950 px-8 py-10 text-white">
        <p className="text-sm text-slate-300">ZokoMart 平台运营后台</p>
        <h1 className="mt-3 text-3xl font-bold">平台监管总览与后台用户治理</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
          当前总览聚焦后台用户、商家、商品与订单的监管态势，只保留只读跳转与待处理线索。
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {statCards.map((card) => (
          <div key={card.key} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-500">{card.label}</p>
            <p className="mt-3 text-3xl font-bold text-slate-900">{stats[card.key]}</p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">待处理事项</h2>
            <p className="mt-1 text-sm text-slate-500">直接跳转到对应列表页并保留首屏筛选语义。</p>
          </div>
        </div>
        <div className="mt-6 space-y-3">
          {data.actionItems.map((item) => (
            <Link
              key={item.type}
              to={item.href}
              className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-4 transition hover:border-blue-300 hover:bg-blue-50"
            >
              <div>
                <p className="font-medium text-slate-900">{item.label}</p>
                <p className="mt-1 text-sm text-slate-500">当前数量：{item.count}</p>
              </div>
              <ArrowRight className="size-4 text-slate-400" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
