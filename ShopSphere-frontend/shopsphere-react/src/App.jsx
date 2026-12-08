import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminCategories from './pages/admin/AdminCategories';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminLayout from './pages/admin/AdminLayout';
import AdminOrders from './pages/admin/AdminOrders';
import AdminProducts from './pages/admin/AdminProducts';
import AdminUsers from './pages/admin/AdminUsers';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Home from './pages/Home';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import OrderConfirmation from './pages/OrderConfirmation';
import OrderDetails from './pages/OrderDetails';
import Orders from './pages/Orders';
import ProductDetails from './pages/ProductDetails';
import Products from './pages/Products';
import Profile from './pages/Profile';
import Register from './pages/Register';

const CUSTOMER = ['CUSTOMER'];
const ADMINS = ['ADMIN', 'SUPER_ADMIN'];
const ANY = ['CUSTOMER', 'ADMIN', 'SUPER_ADMIN'];

// One place that lists every page and who may open it
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:id" element={<ProductDetails />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />

        <Route path="cart" element={<ProtectedRoute roles={CUSTOMER}><Cart /></ProtectedRoute>} />
        <Route path="checkout" element={<ProtectedRoute roles={CUSTOMER}><Checkout /></ProtectedRoute>} />
        <Route path="orders" element={<ProtectedRoute roles={CUSTOMER}><Orders /></ProtectedRoute>} />
        <Route path="orders/:id" element={<ProtectedRoute roles={ANY}><OrderDetails /></ProtectedRoute>} />
        <Route path="orders/:id/confirmation" element={<ProtectedRoute roles={CUSTOMER}><OrderConfirmation /></ProtectedRoute>} />
        <Route path="profile" element={<ProtectedRoute roles={ANY}><Profile /></ProtectedRoute>} />

        <Route path="admin" element={<ProtectedRoute roles={ADMINS}><AdminLayout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="users" element={<ProtectedRoute roles={['SUPER_ADMIN']}><AdminUsers /></ProtectedRoute>} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
