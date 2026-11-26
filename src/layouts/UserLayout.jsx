import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function UserLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const close = () => setOpen(false);

  const onLogout = async () => { await logout(); close(); navigate('/'); };

  return (
    <div className="shell">
      <header className="navbar">
        <div className="container row between">
          <Link to="/" className="brand" onClick={close}>Mini<span>Shop</span></Link>
          <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Toggle menu">☰</button>
          <nav className={`nav-links ${open ? 'open' : ''}`}>
            <NavLink to="/" end onClick={close}>Shop</NavLink>
            {user?.role === 'user' && <NavLink to="/my-orders" onClick={close}>My orders</NavLink>}
            {user?.role === 'admin' && <NavLink to="/admin" onClick={close}>Admin panel</NavLink>}
            {user ? (
              <>
                <span className="nav-user">Hi, {user.name.split(' ')[0]}</span>
                <button className="btn btn-ghost" onClick={onLogout}>Log out</button>
              </>
            ) : (
              <>
                <NavLink to="/login" onClick={close}>Log in</NavLink>
                <Link to="/register" className="btn btn-primary" onClick={close}>Create account</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="container page"><Outlet /></main>
      <footer className="footer"><div className="container muted small">© {new Date().getFullYear()} MiniShop – a MERN demo store</div></footer>
    </div>
  );
}
