import axios from 'axios';
import { useEffect, useState } from 'react';
const api = axios.create({ baseURL: '/api' });
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export const errorText = e => e.response?.data?.message || 'Could not reach the server. Try again.';
export function useFetch(url) {
  const [state, setState] = useState({ data: null, error: '' });
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let live = true;
    api.get(url).then(r => live && setState({ data: r.data, error: '' })).catch(e => live && setState({ data: null, error: errorText(e) }));
    return () => { live = false; };
  }, [url, version]);
  return { ...state, reload: () => setVersion(v => v + 1) };
}
export default api;
