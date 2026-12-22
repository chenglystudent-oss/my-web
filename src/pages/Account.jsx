import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import api, { useFetch } from '../api';
import { useStore } from '../context';
import { Form, State } from '../components/ui';

export function Login() {
  const { user, login } = useStore();
  const [isNew, setNew] = useState(false);
  if (user) return <Navigate to="/account" />;
  const basic = [['email', 'Email', 'email'], ['password', 'Password', 'password']];
  return <>
    <h1>{isNew ? 'Create account' : 'Sign in'}</h1>
    <Form key={String(isNew)} label={isNew ? 'Create account' : 'Sign in'}
      fields={isNew ? [['name', 'Name'], ...basic, ['role', 'I am a', ['customer', 'jobseeker', 'employer']]] : basic}
      onSubmit={async v => login((await api.post(isNew ? '/register' : '/login', v)).data)} />
    <button className="underline" onClick={() => setNew(!isNew)}>{isNew ? 'I already have an account' : 'Create a new account'}</button>
  </>;
}
function Orders() {
  const orders = useFetch('/orders');
  return <><h2>My orders</h2><State {...orders}>{list => list.map(o => <div key={o._id} className="card mb-2">
    <h3>{o.status}: ${o.total.toFixed(2)}</h3><p>{o.items.map(i => `${i.name} × ${i.qty}`).join(', ')}</p>
  </div>)}</State></>;
}
export function Account() {
  const { user, setUser } = useStore();
  return <>
    <h1>{user.name}</h1>
    <Form label="Save profile" initial={user} onSubmit={async v => setUser((await api.put('/me', v)).data)}
      fields={[['name', 'Name'], ['phone', 'Phone', 'tel', true], ['address', 'Address', 'text', true]]} />
    {user.role === 'customer' && <Orders />}
  </>;
}
