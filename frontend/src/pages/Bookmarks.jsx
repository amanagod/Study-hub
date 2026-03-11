import { useState, useEffect } from 'react';
import NoteCard from '../components/NoteCard';
import SkeletonCard from '../components/SkeletonCard';
import { fetchBookmarks } from '../services/api';
import PageTransition from '../components/PageTransition';

export default function Bookmarks() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookmarks()
      .then(setNotes)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <PageTransition>
      <section className="container py-5">
        <h2 className="text-center mb-4">
          <i className="fa-solid fa-bookmark me-2" />My Saved Notes
        </h2>
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {loading && Array.from({ length: 6 }).map((_, i) => <div className="col" key={i}><SkeletonCard /></div>)}
          {!loading && notes.map((note) => <div className="col" key={note._id}><NoteCard note={note} /></div>)}
        </div>
        {!loading && notes.length === 0 && (
          <p className="text-center text-body-secondary mt-4">No bookmarked notes yet.</p>
        )}
      </section>
    </PageTransition>
  );
}
