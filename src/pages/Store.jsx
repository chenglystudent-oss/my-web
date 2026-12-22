import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import api, { useFetch } from '../api';
import { useStore } from '../context';
import { Form, State } from '../components/ui';

const looks = { Perfumes: 'bg-blush', Cosmetics: 'bg-[#f3e3c3]', Accessories: 'bg-[#d5e4dc]', 'Recipe Kits': 'bg-[#eee1c8]' };
function Art({ category }) {
  if (category === 'Perfumes') return <div className="flex flex-col items-center"><i className="h-[14%] w-8 rounded-t bg-plum" style={{ height: 24 }} /><i className="h-2 w-5 bg-gold" /><i className="h-24 w-20 rounded-2xl border-4 border-white/70 bg-gradient-to-br from-gold/80 to-rose shadow-xl" /></div>;
  if (category === 'Cosmetics') return <div className="flex flex-col items-center"><i className="h-12 w-8 rounded-tl-full bg-rose" /><i className="h-6 w-10 bg-gold" /><i className="h-16 w-12 rounded-b-lg bg-plum shadow-xl" /></div>;
  if (category === 'Recipe Kits') return <div className="relative h-28 w-24"><i className="absolute inset-x-2 bottom-0 h-24 rounded-t-lg border-4 border-plum bg-[#fff7e6] shadow-xl" /><i className="absolute left-7 top-3 h-3 w-10 rounded bg-gold" /><i className="absolute left-6 top-9 h-2 w-12 rounded bg-rose" /><i className="absolute left-6 top-14 h-2 w-12 rounded bg-gold" /></div>;
  return <div className="relative h-28 w-28"><i className="absolute inset-0 rounded-full border-[10px] border-gold shadow-xl" /><i className="absolute -top-2 left-10 h-8 w-8 rotate-45 rounded bg-plum" /></div>;
}
const Picture = ({ p }) => p.image ? <img src={p.image} alt={p.name} className="aspect-square w-full rounded-xl object-cover" />
  : <div aria-hidden="true" className={`grid aspect-square place-items-center rounded-xl ${looks[p.category]}`}><Art category={p.category} /></div>;

export function Shop() {
  const [filter, setFilter] = useState({ q: '', category: '', sort: '' });
  const products = useFetch(`/products?${new URLSearchParams(filter)}`);
  const set = key => e => setFilter({ ...filter, [key]: e.target.value });
  return <>
    <section className="mb-6 grid items-center gap-6 overflow-hidden rounded-3xl bg-plum p-8 text-white md:grid-cols-2 md:p-14">
      <div>
        <p className="font-display text-5xl leading-tight md:text-6xl">Wear something that feels like you</p>
        <p className="my-5 max-w-sm text-blush">Perfumes, cosmetics, accessories, and recipe kits for everyday moments and special ones.</p>
        <a href="#products" className="inline-block rounded-full bg-gold px-8 py-3 font-extrabold text-plum">Shop the collection</a>
      </div>
      <div aria-hidden="true" className="flex h-64 items-end justify-center gap-6 rounded-t-full bg-blush pb-10"><Art category="Cosmetics" /><div className="scale-125"><Art category="Perfumes" /></div><div className="hidden scale-75 sm:block"><Art category="Accessories" /></div></div>
    </section>
    <div className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {Object.keys(looks).map(name => <button key={name} aria-pressed={filter.category === name} onClick={() => setFilter({ ...filter, category: filter.category === name ? '' : name })}
        className={`rounded-2xl p-6 text-left font-display text-2xl ${looks[name]} ${filter.category === name ? 'ring-4 ring-plum' : ''}`}>{name}</button>)}
    </div>
    <h1 id="products" className="scroll-mt-32">Our collection</h1>
    <div className="mb-6 grid gap-3 sm:grid-cols-3">
      <input className="input" aria-label="Search products" placeholder="Search products" value={filter.q} onChange={set('q')} />
      <select className="input" aria-label="Category" value={filter.category} onChange={set('category')}>
        <option value="">All categories</option>{Object.keys(looks).map(n => <option key={n}>{n}</option>)}
      </select>
      <select className="input" aria-label="Sort" value={filter.sort} onChange={set('sort')}>
        <option value="">Newest</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
      </select>
    </div>
    <State {...products}>{list => <div className="grid-list">{list.map(p =>
      <Link key={p._id} to={`/products/${p._id}`} className="card transition hover:-translate-y-1 hover:shadow-xl"><Picture p={p} />
        <h3 className="mt-3">{p.name}</h3><p className="text-xs text-plum/60">{p.category}</p><p className="mt-1 text-lg font-extrabold text-rose">${p.price.toFixed(2)}</p></Link>)}</div>}</State>
  </>;
}
export function Product() {
  const product = useFetch(`/products/${useParams().id}`);
  const { cart, setQty } = useStore();
  return <State {...product}>{p => {
    const qty = cart.find(i => i._id === p._id)?.qty || 0;
    return <div className="grid gap-6 md:grid-cols-2"><Picture p={p} /><div>
      <h1>{p.name}</h1><p>{p.category}</p><p className="my-3 text-2xl">${p.price.toFixed(2)}</p><p className="mb-4">{p.description}</p>
      <button className="btn" disabled={qty >= p.stock} onClick={() => setQty(p, qty + 1)}>{p.stock ? 'Add to cart' : 'Sold out'}</button>
      {qty > 0 && <p className="mt-2">{qty} in your cart</p>}
    </div></div>;
  }}</State>;
}
export function Cart() {
  const { cart, setQty, setCart, user } = useStore();
  const navigate = useNavigate();
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  if (!cart.length) return <p>Your cart is empty. <Link to="/" className="underline">Browse products</Link></p>;
  const order = async details => {
    await api.post('/orders', { ...details, items: cart.map(i => ({ product: i._id, qty: i.qty })) });
    setCart([]); navigate('/account');
  };
  return <>
    <h1>Your cart</h1>
    {cart.map(i => <div key={i._id} className="card mb-2 flex flex-wrap items-center gap-3">
      <span className="mr-auto">{i.name} (${i.price.toFixed(2)})</span>
      <button className="btn" aria-label="Decrease" onClick={() => setQty(i, i.qty - 1)}>−</button>{i.qty}
      <button className="btn" aria-label="Increase" onClick={() => setQty(i, i.qty + 1)}>+</button>
    </div>)}
    <h2>Total ${total.toFixed(2)}</h2>
    {user?.role === 'customer'
      ? <Form label="Place order (cash on delivery)" initial={user} onSubmit={order} fields={[['address', 'Delivery address'], ['phone', 'Phone', 'tel']]} />
      : <p><Link to="/login" className="underline">Sign in with a customer account</Link> to check out.</p>}
  </>;
}
