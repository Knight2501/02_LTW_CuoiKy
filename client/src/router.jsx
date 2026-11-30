import { createBrowserRouter } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import AdminLayout from './components/layout/AdminLayout.jsx';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';
import NotFoundPage from './pages/auth/NotFoundPage.jsx';
import * as a from './routes/a.routes.jsx';
import * as b from './routes/b.routes.jsx';
import * as c from './routes/c.routes.jsx';
import * as d from './routes/d.routes.jsx';

const publicRoutes = [...a.publicRoutes, ...b.publicRoutes, ...c.publicRoutes, ...d.publicRoutes];
const memberRoutes = [...a.memberRoutes, ...b.memberRoutes, ...c.memberRoutes, ...d.memberRoutes];
const adminRoutes = [...a.adminRoutes, ...b.adminRoutes, ...c.adminRoutes, ...d.adminRoutes];

export const router = createBrowserRouter([
  {
    element: <Layout />, // có <Outlet />
    children: [
      ...publicRoutes,
      { element: <ProtectedRoute />, children: memberRoutes },
      {
        path: 'admin',
        element: <ProtectedRoute roles={['admin']} />,
        children: [{ element: <AdminLayout />, children: adminRoutes }],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
