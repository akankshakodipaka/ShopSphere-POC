import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isCustomer, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);        // mobile menu

  const close = () => setOpen(false);
  const onLogout = () => { logout(); close(); navigate('/'); };

  return (
    <header className="topbar">
      <Link className="brand" to="/" onClick={close}>ShopSphere</Link>
      <button className="menu-btn outline small" onClick={() => setOpen(o => !o)} aria-label="Menu">☰</button>

      <nav className={'nav' + (open ? ' open' : '')} onClick={close}>
        <NavLink to="/products">Shop</NavLink>
        {isCustomer && <NavLink to="/orders">My orders</NavLink>}
        {isAdmin && <NavLink to="/admin">Admin</NavLink>}
        <span className="spacer" />
        {isCustomer && (
          <NavLink to="/cart">Cart {itemCount > 0 && <span className="count">{itemCount}</span>}</NavLink>
        )}
        {user ? (
          <>
            <NavLink to="/profile">Hi, {user.name}</NavLink>
            <a href="#logout" onClick={e => { e.preventDefault(); onLogout(); }}>Logout</a>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
