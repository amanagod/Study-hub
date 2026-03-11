import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NoteCard from '../components/NoteCard';
import ChatCard from '../components/ChatCard';
import SkeletonCard from '../components/SkeletonCard';
import DropZone from '../components/DropZone';
import { fetchNotes, fetchChats, uploadNote } from '../services/api';
import homeImg from '../assets/home.jpg';
import toast from 'react-hot-toast';
import PageTransition from '../components/PageTransition';

const CATEGORIES = ['Other', 'Math', 'Physics', 'Chemistry', 'CS', 'English'];

export default function Home() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState(null);

  useEffect(() => {
    Promise.all([
      fetchNotes({ limit: 6 }),
      fetchChats({ limit: 6 }),
    ]).then(([n, c]) => {
      setNotes(n.notes || []);
      setChats(c.chats || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to upload'); return; }
    setUploading(true);
    try {
      const formData = new FormData(e.target);
      if (file) { formData.delete('file'); formData.append('file', file); }
      await uploadNote(formData);
      e.target.reset();
      setFile(null);
      toast.success('Note uploaded!');
      const updated = await fetchNotes({ limit: 6 });
      setNotes(updated.notes || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleNoteDelete = (id) => setNotes((prev) => prev.filter((n) => n._id !== id));
  const handleChatDelete = (id) => setChats((prev) => prev.filter((c) => c._id !== id));

  return (
    <PageTransition>
      {/* Hero */}
      <section className="container col-xxl-8 px-4 py-5">
        <div className="row flex-lg-row-reverse align-items-center g-5 py-5">
          <div className="col-10 col-sm-8 col-lg-6">
            <img src={homeImg} className="d-block mx-lg-auto img-fluid shadow rounded" alt="Study Hub" width="700" height="500" loading="lazy" />
          </div>
          <div className="col-lg-6">
            <h1 className="display-5 fw-bold text-body-emphasis lh-1 mb-3">Study Hub</h1>
            <p className="lead">A platform where you can download and upload various types of notes. Prepare for your exams with help from your peers.</p>
            <div className="d-flex gap-2">
              <a href="#upload" className="btn btn-primary btn-lg px-4">Upload Notes</a>
              <Link to="/notes" className="btn btn-outline-secondary btn-lg px-4">Find Notes</Link>
            </div>
          </div>
        </div>
      </section>

      <div className="b-example-divider" />

      {/* Recent Notes */}
      <section className="container py-5">
        <h2 className="text-center mb-4">Recent Notes</h2>
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {loading && Array.from({ length: 6 }).map((_, i) => <div className="col" key={i}><SkeletonCard /></div>)}
          {!loading && notes.map((note) => (
            <div className="col" key={note._id}><NoteCard note={note} onDelete={handleNoteDelete} /></div>
          ))}
        </div>
        {!loading && notes.length > 0 && (
          <div className="text-center mt-4"><Link to="/notes" className="btn btn-outline-primary">View All Notes</Link></div>
        )}
        {!loading && notes.length === 0 && (
          <p className="text-center text-body-secondary">No notes uploaded yet. Be the first!</p>
        )}
      </section>

      <div className="b-example-divider" />

      {/* Upload Form */}
      <section id="upload" className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="card shadow">
              <div className="card-body p-4">
                <h2 className="card-title text-center mb-4">Upload Notes</h2>
                {!user && <div className="alert alert-info text-center"><Link to="/login">Login</Link> to upload notes</div>}
                <form onSubmit={handleUpload}>
                  <div className="mb-3">
                    <label htmlFor="name" className="form-label fw-semibold">Title</label>
                    <input type="text" className="form-control" id="name" name="name" required />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="description" className="form-label fw-semibold">Description</label>
                    <textarea className="form-control" id="description" name="description" rows="3" />
                  </div>
                  <div className="row mb-3">
                    <div className="col">
                      <label htmlFor="category" className="form-label fw-semibold">Category</label>
                      <select className="form-select" id="category" name="category">
                        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="col">
                      <label htmlFor="tags" className="form-label fw-semibold">Tags</label>
                      <input type="text" className="form-control" id="tags" name="tags" placeholder="comma,separated" />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">File</label>
                    <DropZone onFileSelect={setFile} file={file} />
                  </div>
                  <button type="submit" className="btn btn-primary w-100" disabled={uploading || !user}>
                    <i className="fa-solid fa-cloud-arrow-up me-1" />
                    {uploading ? 'Uploading...' : 'Upload'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="b-example-divider" />

      {/* Recent Conversations */}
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
            <div className="col" key={chat._id}><ChatCard chat={chat} onDelete={handleChatDelete} /></div>
          ))}
        </div>
        {!loading && chats.length > 0 && (
          <div className="text-center mt-4"><Link to="/chats" className="btn btn-outline-primary">View All Conversations</Link></div>
        )}
      </section>
    </PageTransition>
  );
}
