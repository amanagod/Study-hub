import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import NoteCard from '../components/NoteCard';
import SkeletonCard from '../components/SkeletonCard';
import { fetchNotes } from '../services/api';
import PageTransition from '../components/PageTransition';

const CATEGORIES = ['All', 'Math', 'Physics', 'Chemistry', 'CS', 'English', 'Other'];

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('recent');
  const sentinel = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const loadNotes = useCallback(async (p = 1, append = false) => {
    if (p === 1) setLoading(true); else setLoadingMore(true);
    try {
      const data = await fetchNotes({
        page: p, limit: 12,
        search: debouncedSearch || undefined,
        category: category !== 'All' ? category : undefined,
        sort: sort === 'popular' ? 'popular' : undefined,
      });
      setNotes((prev) => append ? [...prev, ...(data.notes || [])] : (data.notes || []));
      setTotalPages(data.totalPages || 1);
      setPage(p);
    } catch (err) { console.error(err); }
    finally { setLoading(false); setLoadingMore(false); }
  }, [debouncedSearch, category, sort]);

  useEffect(() => { loadNotes(1); }, [loadNotes]);

  useEffect(() => {
    if (!sentinel.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && page < totalPages && !loadingMore) {
        loadNotes(page + 1, true);
      }
    }, { threshold: 0.1 });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [page, totalPages, loadingMore, loadNotes]);

  const handleDelete = (id) => setNotes((prev) => prev.filter((n) => n._id !== id));

  return (
    <PageTransition>
      <section className="container py-5">
        <h2 className="text-center mb-4">All Notes</h2>

        {/* Search + Filters */}
        <div className="row g-3 mb-4">
          <div className="col-md-5">
            <input
              type="text" className="form-control" placeholder="Search notes..."
              value={search} onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <div className="d-flex gap-1 flex-wrap">
              {CATEGORIES.map((c) => (
                <button key={c} className={`btn btn-sm ${category === c ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setCategory(c)}>{c}</button>
              ))}
            </div>
          </div>
          <div className="col-md-3">
            <select className="form-select form-select-sm" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="recent">Most Recent</option>
              <option value="popular">Most Popular</option>
            </select>
          </div>
        </div>

        {/* Grid */}
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {loading && Array.from({ length: 6 }).map((_, i) => <div className="col" key={i}><SkeletonCard /></div>)}
          {!loading && notes.map((note) => (
            <div className="col" key={note._id}><NoteCard note={note} onDelete={handleDelete} /></div>
          ))}
        </div>

        {!loading && notes.length === 0 && (
          <p className="text-center text-body-secondary mt-4">No notes found.</p>
        )}

        {/* Infinite scroll sentinel */}
        <div ref={sentinel} className="text-center py-3">
          {loadingMore && <div className="spinner-border spinner-border-sm" />}
        </div>

        <div className="text-center mt-2">
          <Link to="/#upload" className="btn btn-primary">
            <i className="fa-solid fa-upload me-1" /> Upload Notes
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}
