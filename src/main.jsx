import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { Provider, useStore } from './context';
import { Shop, Product, Cart } from './pages/Store';
import { Login, Account } from './pages/Account';
import Jobs from './pages/Jobs';
import Admin from './pages/Admin';
import './index.css';

function Protected({ roles, children }) {
  const { user, ready } = useStore();
  if (!ready) return <p>Loading…</p>;
  if (!user) return <Navigate to="/login" />;
  return !roles || roles.includes(user.role) ? children : <Navigate to="/" />;
}
function App() {
  const { user, cart, logout } = useStore();
  return <>
    <nav className="sticky top-0 z-10 flex flex-wrap items-center gap-5 bg-plum px-5 py-4 text-sm font-semibold text-white sm:px-10">
      <NavLink to="/" className="mr-auto w-full font-display text-3xl sm:w-auto">Maison</NavLink>
      <NavLink to="/">Shop</NavLink><NavLink to="/jobs">Jobs</NavLink>
      <NavLink to="/cart">Cart ({cart.reduce((n, i) => n + i.qty, 0)})</NavLink>
      {user?.role === 'admin' && <NavLink to="/admin">Dashboard</NavLink>}
      {user ? <><NavLink to="/account">Account</NavLink><button onClick={logout}>Sign out</button></> : <NavLink to="/login">Sign in</NavLink>}
    </nav>
    <main className="mx-auto min-h-screen max-w-6xl p-4 sm:py-8">
      <Routes>
        <Route path="/" element={<Shop />} />
        <Route path="/products/:id" element={<Product />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/login" element={<Login />} />
        <Route path="/account" element={<Protected><Account /></Protected>} />
        <Route path="/admin" element={<Protected roles={['admin']}><Admin /></Protected>} />
        <Route path="*" element={<p>Page not found.</p>} />
      </Routes>
    </main>
    <footer className="mt-12 bg-plum px-5 py-10 text-center text-blush"><p className="font-display text-3xl">Maison</p><p>Perfume, cosmetics and accessories.</p></footer>
  </>;
}
ReactDOM.createRoot(document.getElementById('root')).render(<BrowserRouter><Provider><App /></Provider></BrowserRouter>);
