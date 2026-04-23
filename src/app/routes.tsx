import {createBrowserRouter, Navigate} from 'react-router-dom';
import AdminLayout from './AdminLayout';
import RequireAuth from '../auth/RequireAuth';
import RequireRole from '../auth/RequireRole';
import {useSession} from '../auth/session';
import {getDefaultRouteForUserType} from '../constants';
import {LoginPage} from '../pages/LoginPage';
import {DashboardPage} from '../pages/DashboardPage';
import {AdminUserManagementPage} from '../pages/AdminUserManagementPage';
import {MerchantDirectoryPage} from '../pages/MerchantDirectoryPage';
import {CategoryTreeManagementPage} from '../pages/CategoryTreeManagementPage';
import {AttributeTemplateManagementPage} from '../pages/AttributeTemplateManagementPage';
import {BrandLibraryManagementPage} from '../pages/BrandLibraryManagementPage';
import {HomepageBannerManagementPage} from '../pages/HomepageBannerManagementPage';
import {ProductDirectoryPage} from '../pages/ProductDirectoryPage';
import {OrderDirectoryPage} from '../pages/OrderDirectoryPage';
import {MyMerchantsPage} from '../pages/MyMerchantsPage';
import {MerchantProductsPage} from '../pages/MerchantProductsPage';
import {MerchantProductEditorPage} from '../pages/MerchantProductEditorPage';
import {MerchantOrdersPage} from '../pages/MerchantOrdersPage';

function RoleHomeRedirect() {
  const session = useSession();

  if (session.state.kind !== 'authenticated') {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getDefaultRouteForUserType(session.state.user.userType)} replace />;
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: (
      <RequireAuth>
        <AdminLayout />
      </RequireAuth>
    ),
    children: [
      {index: true, element: <RoleHomeRedirect />},
      {
        path: 'dashboard',
        element: (
          <RequireRole allow={['PLATFORM_ADMIN']}>
            <DashboardPage />
          </RequireRole>
        ),
      },
      {
        path: 'admin-users',
        element: (
          <RequireRole allow={['PLATFORM_ADMIN']}>
            <AdminUserManagementPage />
          </RequireRole>
        ),
      },
      {
        path: 'merchant-directory',
        element: (
          <RequireRole allow={['PLATFORM_ADMIN']}>
            <MerchantDirectoryPage />
          </RequireRole>
        ),
      },
      {
        path: 'category-tree',
        element: (
          <RequireRole allow={['PLATFORM_ADMIN']}>
            <CategoryTreeManagementPage />
          </RequireRole>
        ),
      },
      {
        path: 'attribute-templates',
        element: (
          <RequireRole allow={['PLATFORM_ADMIN']}>
            <AttributeTemplateManagementPage />
          </RequireRole>
        ),
      },
      {
        path: 'brand-library',
        element: (
          <RequireRole allow={['PLATFORM_ADMIN']}>
            <BrandLibraryManagementPage />
          </RequireRole>
        ),
      },
      {
        path: 'homepage-banners',
        element: (
          <RequireRole allow={['PLATFORM_ADMIN']}>
            <HomepageBannerManagementPage />
          </RequireRole>
        ),
      },
      {
        path: 'product-directory',
        element: (
          <RequireRole allow={['PLATFORM_ADMIN']}>
            <ProductDirectoryPage />
          </RequireRole>
        ),
      },
      {
        path: 'order-directory',
        element: (
          <RequireRole allow={['PLATFORM_ADMIN']}>
            <OrderDirectoryPage />
          </RequireRole>
        ),
      },
      {
        path: 'my-merchants',
        element: (
          <RequireRole allow={['MERCHANT_ADMIN']}>
            <MyMerchantsPage />
          </RequireRole>
        ),
      },
      {
        path: 'merchant-products',
        element: (
          <RequireRole allow={['MERCHANT_ADMIN']}>
            <MerchantProductsPage />
          </RequireRole>
        ),
      },
      {
        path: 'merchant-products/new',
        element: (
          <RequireRole allow={['MERCHANT_ADMIN']}>
            <MerchantProductEditorPage />
          </RequireRole>
        ),
      },
      {
        path: 'merchant-products/:productId/edit',
        element: (
          <RequireRole allow={['MERCHANT_ADMIN']}>
            <MerchantProductEditorPage />
          </RequireRole>
        ),
      },
      {
        path: 'merchant-orders',
        element: (
          <RequireRole allow={['MERCHANT_ADMIN']}>
            <MerchantOrdersPage />
          </RequireRole>
        ),
      },
    ],
  },
]);
