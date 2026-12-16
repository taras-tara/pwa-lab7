import { useCallback, useEffect, useState } from 'react';
import NetworkStatus from './components/NetworkStatus';
import InstallButton from './components/InstallButton';
import { useOnlineStatus } from './hooks/useOnlineStatus';

interface Post { id: number; userId: number; title: string; body: string; }
const API_URL = 'https://jsonplaceholder.typicode.com/posts?_limit=12';

export default function App() {
  const online = useOnlineStatus();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setPosts(await res.json());
    } catch (e) {
      setError('Не вдалося завантажити дані (немає мережі та кешу).');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  // Автооновлення даних, коли мережа повертається
  useEffect(() => { if (online) load(); }, [online, load]);

  const filtered = posts.filter((p) => p.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="app">
      <header className="header">
        <h1>Каталог публікацій</h1>
        <div className="header__actions"><NetworkStatus /><InstallButton /></div>
      </header>
      <input className="search" placeholder="Пошук за назвою…" value={query}
             onChange={(e) => setQuery(e.target.value)} />
      {loading && <p className="info">Завантаження…</p>}
      {error && <p className="info info--err">{error}</p>}
      <ul className="grid">
        {filtered.map((p) => (
          <li key={p.id} className="card">
            <span className="card__id">#{p.id}</span>
            <h2>{p.title}</h2>
            <p>{p.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
