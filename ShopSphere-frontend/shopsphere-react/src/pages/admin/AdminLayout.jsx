import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout() {
  const { isSuperAdmin } = useAuth();
  return (
    <>
      <div className="subnav">
        <NavLink to="/admin" end>Dashboard</NavLink>
        <NavLink to="/admin/products">Products</NavLink>
        <NavLink to="/admin/categories">Categories</NavLink>
        <NavLink to="/admin/orders">Orders</NavLink>
        {isSuperAdmin && <NavLink to="/admin/users">Users</NavLink>}
      </div>
      <Outlet />
    </>
  );
}
