import { createContext, useContext, useEffect, useState } from 'react';
import api from './api';
const Context = createContext();
export const useStore = () => useContext(Context);
export function Provider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('cart') || '[]'));
  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => {
    api.get('/me').then(r => setUser(r.data)).catch(() => localStorage.removeItem('token')).finally(() => setReady(true));
  }, []);
  const login = ({ token, user }) => { localStorage.setItem('token', token); setUser(user); };
  const logout = () => { localStorage.removeItem('token'); setUser(null); setCart([]); };
  const setQty = (p, qty) => setCart(c => {
    const rest = c.filter(i => i._id !== p._id);
    if (qty < 1) return rest;
    const item = { ...p, qty: Math.min(qty, p.stock) };
    return c.some(i => i._id === p._id) ? c.map(i => i._id === p._id ? item : i) : [...rest, item];
  });
  return <Context.Provider value={{ user, setUser, ready, login, logout, cart, setCart, setQty }}>{children}</Context.Provider>;
}
