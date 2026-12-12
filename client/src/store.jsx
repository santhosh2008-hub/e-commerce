import { createContext, useContext, useEffect, useState } from 'react';
const Ctx = createContext();
export const useStore = () => useContext(Ctx);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

export const api = async (path, { method = 'GET', body, token } = {}) => {
  const res = await fetch('/api' + path, { method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: body && JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
};

export function Provider({ children }) {
  const [user, setUser] = useState(() => load('user', null));
  const [cart, setCart] = useState(() => load('cart', []));
  useEffect(() => localStorage.setItem('user', JSON.stringify(user)), [user]);
  useEffect(() => localStorage.setItem('cart', JSON.stringify(cart)), [cart]);
  const add = (p) => setCart((c) => c.some((i) => i._id === p._id)
    ? c.map((i) => (i._id === p._id ? { ...i, qty: Math.min(i.qty + 1, p.stock) } : i)) : [...c, { ...p, qty: 1 }]);
  const setQty = (id, qty) => setCart((c) => c.map((i) => (i._id === id ? { ...i, qty } : i)).filter((i) => i.qty > 0));
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  return <Ctx.Provider value={{ user, setUser, cart, add, setQty, clear: () => setCart([]), total }}>{children}</Ctx.Provider>;
}
