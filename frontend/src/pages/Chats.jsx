import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ChatCard from '../components/ChatCard';
import SkeletonCard from '../components/SkeletonCard';
import { fetchChats } from '../services/api';
import PageTransition from '../components/PageTransition';

export default function Chats() {
  const { user } = useAuth();
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const sentinel = useRef(null);

  const loadChats = useCallback(async (p = 1, append = false) => {
    if (p === 1) setLoading(true); else setLoadingMore(true);
    try {
      const data = await fetchChats({ page: p, limit: 12 });
      setChats((prev) => append ? [...prev, ...(data.chats || [])] : (data.chats || []));
      setTotalPages(data.totalPages || 1);
      setPage(p);
    } catch (err) { console.error(err); }
    finally { setLoading(false); setLoadingMore(false); }
  }, []);

  useEffect(() => { loadChats(1); }, [loadChats]);

  useEffect(() => {
    if (!sentinel.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && page < totalPages && !loadingMore) {
        loadChats(page + 1, true);
      }
    }, { threshold: 0.1 });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [page, totalPages, loadingMore, loadChats]);

  const handleDelete = (id) => setChats((prev) => prev.filter((c) => c._id !== id));

  return (
    <PageTransition>
      <section className="container py-5">
        <h2 className="text-center mb-4">Conversation Zone</h2>
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          <div className="col">
            <Link to={user ? '/chats/new' : '/login'} className="text-decoration-none">
              <div className="card h-100 shadow-sm border-dashed text-center">
                <div className="card-body d-flex flex-column justify-content-center py-5">
                  <i className="fa-solid fa-plus fa-2x text-primary mb-2" />
                  <h5 className="card-title text-primary">Add Comment</h5>
                </div>
              </div>
            </Link>
          </div>
          {loading && Array.from({ length: 5 }).map((_, i) => <div className="col" key={i}><SkeletonCard /></div>)}
          {!loading && chats.map((chat) => (
            <div className="col" key={chat._id}><ChatCard chat={chat} onDelete={handleDelete} /></div>
          ))}
        </div>

        <div ref={sentinel} className="text-center py-3">
          {loadingMore && <div className="spinner-border spinner-border-sm" />}
        </div>
      </section>
    </PageTransition>
  );
}
