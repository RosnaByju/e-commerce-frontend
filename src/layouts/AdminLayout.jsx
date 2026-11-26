import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/orders', label: 'Orders' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="admin">
      <div className="admin-top">
        <button className="menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">☰</button>
        <strong>MiniShop Admin</strong>
      </div>
      {open && <div className="sidebar-scrim" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand light">Mini<span>Shop</span></div>
        <nav>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setOpen(false)}>{l.label}</NavLink>
          ))}
          <NavLink to="/" onClick={() => setOpen(false)}>View storefront</NavLink>
        </nav>
        <div className="sidebar-foot">
          <div className="small">{user?.name}</div>
          <div className="small faded">{user?.email}</div>
          <button className="btn btn-ghost-light" onClick={async () => { await logout(); navigate('/login'); }}>Log out</button>
        </div>
      </aside>
      <main className="admin-main"><Outlet /></main>
    </div>
  );
}
