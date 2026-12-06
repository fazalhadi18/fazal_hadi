import { useCallback, useEffect, useRef, useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import { categoryService, videoService } from '../services/videoService';
import { errMsg } from '../services/api';
import VideoCard from './VideoCard';
import VideoModal from './VideoModal';

const PAGE = 9;

export default function Portfolio() {
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('all');
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [videos, setVideos] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [active, setActive] = useState(null);
  const ctrl = useRef(null);

  useEffect(() => { categoryService.list().then(setCategories).catch(() => {}); }, []);
  useEffect(() => { const t = setTimeout(() => setSearch(input.trim()), 350); return () => clearTimeout(t); }, [input]);

  const load = useCallback(async (pageNo, replace) => {
    ctrl.current?.abort();
    ctrl.current = new AbortController();
    pageNo === 1 ? setStatus('loading') : setLoadingMore(true);
    try {
      const res = await videoService.list({ page: pageNo, limit: PAGE, category, search: search || undefined }, ctrl.current.signal);
      setVideos((v) => (replace ? res.data : [...v, ...res.data]));
      setHasMore(res.pagination.hasMore);
      setPage(pageNo);
      setStatus('ready');
    } catch (e) {
      if (e.code === 'ERR_CANCELED') return;
      setError(errMsg(e));
      setStatus('error');
    } finally {
      setLoadingMore(false);
    }
  }, [category, search]);

  useEffect(() => { load(1, true); return () => ctrl.current?.abort(); }, [load]);

  const nameOf = (slug) => categories.find((c) => c.slug === slug)?.name || slug;

  return (
    <section id="portfolio" className="section">
      <div className="container">
        <h2 className="section-title">Portfolio</h2>
        <p className="section-sub">Selected work. Tap any project to watch it.</p>

        <div className="filters">
          <div className="chips" role="tablist" aria-label="Filter by category">
            {[{ slug: 'all', name: 'All Projects' }, ...categories].map((c) => (
              <button key={c.slug} role="tab" aria-selected={category === c.slug} className={`chip ${category === c.slug ? 'on' : ''}`} onClick={() => setCategory(c.slug)}>{c.name}</button>
            ))}
          </div>
          <label className="search">
            <FiSearch aria-hidden />
            <input type="search" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Search projects" aria-label="Search projects" />
          </label>
        </div>

        {status === 'loading' && <div className="vgrid">{Array.from({ length: 6 }, (_, i) => <div key={i} className="vcard skeleton" />)}</div>}
        {status === 'error' && (
          <div className="empty"><h3>Couldn’t load projects</h3><p>{error}</p><button className="btn btn-ghost" onClick={() => load(1, true)}>Try again</button></div>
        )}
        {status === 'ready' && videos.length === 0 && (
          <div className="empty">
            <h3>{search || category !== 'all' ? 'No projects match your filters' : 'New projects are on the way'}</h3>
            <p>{search || category !== 'all' ? 'Try another category or a different search.' : 'Fresh work is being added to the portfolio. Check back soon.'}</p>
            {(search || category !== 'all') && <button className="btn btn-ghost" onClick={() => { setCategory('all'); setInput(''); }}>Clear filters</button>}
          </div>
        )}
        {status === 'ready' && videos.length > 0 && (
          <>
            <div className="vgrid">{videos.map((v) => <VideoCard key={v._id} video={v} categoryName={nameOf(v.category)} onOpen={setActive} />)}</div>
            {hasMore && (
              <div className="center"><button className="btn btn-ghost" disabled={loadingMore} onClick={() => load(page + 1, false)}>{loadingMore ? 'Loading…' : 'Load more'}</button></div>
            )}
          </>
        )}
      </div>
      <VideoModal video={active} onClose={() => setActive(null)} />
    </section>
  );
}
