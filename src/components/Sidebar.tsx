import {Boxes, ImageIcon, LayoutDashboard, Package, Shield, ShoppingCart, Store, StoreIcon, Tags, Users} from 'lucide-react';
import {NavLink} from 'react-router-dom';
import {getNavItemsForUserType, getRoleLabel} from '../constants';
import {useSession} from '../auth/session';
import {cn} from '../lib/utils';

const iconMap = {
  dashboard: LayoutDashboard,
  'admin-users': Users,
  'merchant-directory': Store,
  'category-tree': Boxes,
  'attribute-templates': Tags,
  'brand-library': Tags,
  'homepage-banners': ImageIcon,
  'product-directory': Package,
  'order-directory': ShoppingCart,
  'my-merchants': StoreIcon,
  'merchant-products': Package,
  'merchant-orders': ShoppingCart,
} as const;

export default function Sidebar() {
  const {user} = useSession();
  const navItems = user ? getNavItemsForUserType(user.userType) : [];

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-slate-950 text-slate-200">
      <div className="px-6 py-6">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-blue-300">ZokoMart</p>
          <h1 className="mt-2 text-2xl font-bold text-white">Admin Console</h1>
          <p className="mt-2 text-sm text-slate-400">
            {user ? `${getRoleLabel(user.userType)} shell` : 'Ghana-first operations cockpit'}
          </p>
        </div>
        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = iconMap[item.id];
            return (
              <NavLink
                key={item.id}
                to={item.href}
                className={({isActive}) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition',
                    isActive ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-900 hover:text-white',
                  )
                }
              >
                <Icon className="size-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
      <div className="mt-auto border-t border-slate-800 px-6 py-4 text-xs text-slate-500">
        <div className="flex items-center gap-2 text-slate-400">
          <Shield className="size-4" />
          <span>{user ? getRoleLabel(user.userType) : 'Anonymous'}</span>
        </div>
        <p className="mt-2">
          {user?.userType === 'MERCHANT_ADMIN'
            ? 'Scope: 我的商家 / 商品管理 / 订单管理'
            : 'Scope: Dashboard / 后台用户 / 类目 / 属性 / 品牌 / 商家 / 商品 / 订单'}
        </p>
      </div>
    </aside>
  );
}
