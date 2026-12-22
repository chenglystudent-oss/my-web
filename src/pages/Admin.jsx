import { useState } from 'react';
import api, { useFetch, errorText } from '../api';
import { Form, State } from '../components/ui';

const fields = [['name', 'Name'], ['category', 'Category', ['Perfumes', 'Cosmetics', 'Accessories', 'Recipe Kits']], ['price', 'Price (USD)', 'number'],
  ['stock', 'Stock', 'number'], ['image', 'Image URL', 'url', true], ['description', 'Description', 'textarea', true]];

export default function Admin() {
  const products = useFetch('/products'), orders = useFetch('/orders'), users = useFetch('/users');
  const [editing, setEditing] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const run = async (action, after) => { try { await action(); after(); } catch (e) { alert(errorText(e)); } };
  const save = async v => {
    await (editing ? api.put(`/products/${editing._id}`, v) : api.post('/products', v));
    setEditing(null); setFormKey(k => k + 1); products.reload();
  };
  const sales = orders.data?.filter(o => o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0) || 0;
  return <>
    <h1>Dashboard</h1>
    <div className="grid-list mb-6">
      {[['Order value', `$${sales.toFixed(2)}`], ['Orders', orders.data?.length], ['Products', products.data?.length], ['Customers', users.data?.filter(u => u.role === 'customer').length]]
        .map(([label, value]) => <div key={label} className="card">{label}<h2>{value ?? '…'}</h2></div>)}
    </div>
    <h2>{editing ? 'Edit product' : 'Add product'}</h2>
    <Form key={editing?._id || formKey} fields={fields} initial={editing || {}} label="Save product" onSubmit={save} />
    <State {...products}>{list => list.map(p => <div key={p._id} className="card mb-2 flex flex-wrap gap-2">
      <span className="mr-auto">{p.name} ({p.stock} in stock)</span>
      <button className="btn" onClick={() => setEditing(p)}>Edit</button>
      <button className="btn" onClick={() => confirm(`Delete ${p.name}?`) && run(() => api.delete(`/products/${p._id}`), products.reload)}>Delete</button>
    </div>)}</State>
    <h2 className="mt-6">Orders</h2>
    <State {...orders}>{list => list.map(o => <div key={o._id} className="card mb-2">
      <p>{o.user?.name}: ${o.total.toFixed(2)}, {o.address}, {o.phone}</p><p>{o.items.map(i => `${i.name} × ${i.qty}`).join(', ')}</p>
      <select aria-label="Order status" className="input" value={o.status} disabled={o.status === 'Cancelled'}
        onChange={e => run(() => api.put(`/orders/${o._id}`, { status: e.target.value }), orders.reload)}>
        {['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(s => <option key={s}>{s}</option>)}
      </select>
    </div>)}</State>
    <h2 className="mt-6">People</h2>
    <State {...users}>{list => list.map(u => <p key={u._id} className="card mb-2 break-words">{u.name}, {u.email} ({u.role})</p>)}</State>
  </>;
}
