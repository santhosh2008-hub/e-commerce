import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate, useParams, Navigate } from 'react-router-dom';
import { api, useStore } from './store.jsx';

const money = (n) => '$' + n.toFixed(2);

function Nav() {
  const { user, setUser, cart } = useStore();
  const count = cart.reduce((s, i) => s + i.qty, 0);
  return (
    <header className="nav">
      <Link to="/" className="brand">Hearth &amp; Hand</Link>
      <nav>
        <NavLink to="/">Shop</NavLink>
        {user?.isAdmin && <NavLink to="/admin">Manage</NavLink>}
        {user && <NavLink to="/orders">My orders</NavLink>}
        {user ? <button className="link" onClick={() => setUser(null)}>Sign out</button> : <NavLink to="/login">Sign in</NavLink>}
        <NavLink to="/cart">Cart ({count})</NavLink>
      </nav>
    </header>
  );
}

function Home() {
  const { add } = useStore();
  const [products, setProducts] = useState(null);
  const [q, setQ] = useState(''); const [category, setCategory] = useState('');
  useEffect(() => {
    const t = setTimeout(() => api(`/products?q=${encodeURIComponent(q)}&category=${category}`).then(setProducts), 200);
    return () => clearTimeout(t);
  }, [q, category]);
  return (
    <main>
      <h1 className="hero">Objects made to be used every day.</h1>
      <div className="filters">
        <input placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {['Kitchen', 'Living', 'Garden'].map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      {!products ? <p>Loading…</p> : !products.length ? <p>No products match. Try a different search.</p> : (
        <div className="grid">
          {products.map((p) => (
            <article key={p._id} className="card">
              <Link to={`/product/${p._id}`}><img src={p.image} alt={p.name} /></Link>
              <h3>{p.name}</h3>
              <p className="muted">{money(p.price)}</p>
              <button disabled={!p.stock} onClick={() => add(p)}>{p.stock ? 'Add to cart' : 'Sold out'}</button>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

function Product() {
  const { id } = useParams(); const { add } = useStore(); const [p, setP] = useState(null);
  useEffect(() => { api('/products/' + id).then(setP); }, [id]);
  if (!p) return <main><p>Loading…</p></main>;
  return (
    <main className="detail">
      <img src={p.image} alt={p.name} />
      <div>
        <h1>{p.name}</h1><p className="price">{money(p.price)}</p><p>{p.description}</p>
        <p className="muted">{p.stock ? `${p.stock} in stock` : 'Sold out'}</p>
        <button disabled={!p.stock} onClick={() => add(p)}>Add to cart</button>
      </div>
    </main>
  );
}

function Cart() {
  const { cart, setQty, total, user, clear } = useStore(); const nav = useNavigate();
  const [address, setAddress] = useState(''); const [err, setErr] = useState('');
  const checkout = async () => {
    try {
      await api('/orders', { method: 'POST', token: user.token, body: { address, items: cart.map((i) => ({ product: i._id, qty: i.qty })) } });
      clear(); nav('/orders');
    } catch (e) { setErr(e.message); }
  };
  if (!cart.length) return <main><h1>Your cart is empty</h1><Link to="/">Browse products</Link></main>;
  return (
    <main>
      <h1>Your cart</h1>
      {cart.map((i) => (
        <div className="row" key={i._id}>
          <span>{i.name}</span>
          <input type="number" min="0" max={i.stock} value={i.qty} onChange={(e) => setQty(i._id, +e.target.value)} />
          <span>{money(i.price * i.qty)}</span>
        </div>
      ))}
      <h2>Total {money(total)}</h2>
      {user ? (
        <>
          <input placeholder="Delivery address" value={address} onChange={(e) => setAddress(e.target.value)} />
          {err && <p className="error">{err}</p>}
          <button disabled={!address} onClick={checkout}>Place order</button>
        </>
      ) : <Link to="/login">Sign in to check out</Link>}
    </main>
  );
}

function Auth({ mode }) {
  const { setUser } = useStore(); const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' }); const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    try { setUser(await api(`/auth/${mode}`, { method: 'POST', body: f })); nav('/'); } catch (x) { setErr(x.message); }
  };
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <main className="narrow">
      <h1>{mode === 'login' ? 'Sign in' : 'Create account'}</h1>
      <form onSubmit={submit}>
        {mode === 'register' && <input placeholder="Name" value={f.name} onChange={set('name')} required />}
        <input type="email" placeholder="Email" value={f.email} onChange={set('email')} required />
        <input type="password" placeholder="Password" value={f.password} onChange={set('password')} required minLength={6} />
        {err && <p className="error">{err}</p>}
        <button>{mode === 'login' ? 'Sign in' : 'Create account'}</button>
      </form>
      <p>{mode === 'login' ? <Link to="/register">New here? Create an account</Link> : <Link to="/login">Have an account? Sign in</Link>}</p>
    </main>
  );
}

function Orders() {
  const { user } = useStore(); const [orders, setOrders] = useState(null);
  useEffect(() => { user && api('/orders/mine', { token: user.token }).then(setOrders); }, [user]);
  if (!user) return <Navigate to="/login" />;
  return (
    <main><h1>My orders</h1>
      {!orders ? <p>Loading…</p> : !orders.length ? <p>No orders yet.</p> : orders.map((o) => (
        <div className="order" key={o._id}>
          <b>{new Date(o.createdAt).toLocaleDateString()}</b> · {o.status} · {money(o.total)}
          <ul>{o.items.map((i) => <li key={i.product}>{i.qty} × {i.name}</li>)}</ul>
        </div>
      ))}
    </main>
  );
}

function Admin() {
  const { user } = useStore(); const [products, setProducts] = useState([]); const [orders, setOrders] = useState([]);
  const blank = { name: '', price: '', stock: '', category: '', image: '', description: '' };
  const [f, setF] = useState(blank);
  const refresh = () => { api('/products').then(setProducts); api('/orders', { token: user.token }).then(setOrders); };
  useEffect(() => { user?.isAdmin && refresh(); }, []);
  if (!user?.isAdmin) return <Navigate to="/" />;
  const save = async (e) => {
    e.preventDefault();
    await api('/products', { method: 'POST', token: user.token, body: { ...f, price: +f.price, stock: +f.stock } });
    setF(blank); refresh();
  };
  const remove = async (id) => { await api('/products/' + id, { method: 'DELETE', token: user.token }); refresh(); };
  return (
    <main>
      <h1>Manage store</h1>
      <form onSubmit={save} className="admin-form">
        {Object.keys(blank).map((k) => (
          <input key={k} placeholder={k} value={f[k]} required={['name', 'price'].includes(k)}
            type={['price', 'stock'].includes(k) ? 'number' : 'text'} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
        ))}
        <button>Add product</button>
      </form>
      {products.map((p) => <div className="row" key={p._id}><span>{p.name}</span><span>{money(p.price)} · {p.stock} left</span>
        <button className="link" onClick={() => remove(p._id)}>Delete</button></div>)}
      <h2>Customer orders</h2>
      {orders.map((o) => <div className="row" key={o._id}><span>{o.user?.name}</span><span>{o.items.length} items</span><span>{money(o.total)}</span></div>)}
    </main>
  );
}

export default function App() {
  return (
    <>
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<Product />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register" element={<Auth mode="register" />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </>
  );
}
