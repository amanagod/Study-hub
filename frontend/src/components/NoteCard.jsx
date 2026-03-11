import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDownloadUrl, toggleLike, toggleBookmark, deleteNote } from '../services/api';
import NoteModal from './NoteModal';
import homeImg from '../assets/home.jpg';
import toast from 'react-hot-toast';

export default function NoteCard({ note, onDelete, onUpdate }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(note.likes?.includes(user?._id));
  const [likesCount, setLikesCount] = useState(note.likes?.length || 0);
  const [bookmarked, setBookmarked] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const isOwner = user && note.author && (user._id === (note.author._id || note.author));

  const handleLike = async (e) => {
    e.stopPropagation();
    if (!user) return toast.error('Login to like notes');
    try {
      const res = await toggleLike(note._id);
      setLiked(res.liked);
      setLikesCount(res.likesCount);
    } catch { toast.error('Failed to like'); }
  };

  const handleBookmark = async (e) => {
    e.stopPropagation();
    if (!user) return toast.error('Login to bookmark notes');
    try {
      const res = await toggleBookmark(note._id);
      setBookmarked(res.bookmarked);
      toast.success(res.bookmarked ? 'Bookmarked!' : 'Removed bookmark');
    } catch { toast.error('Failed to bookmark'); }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!confirm('Delete this note?')) return;
    try {
      await deleteNote(note._id);
      toast.success('Note deleted');
      onDelete?.(note._id);
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <>
      <div className="card h-100 shadow-sm note-card" style={{ cursor: 'pointer' }} onClick={() => setShowModal(true)}>
        <img src={homeImg} className="card-img-top" alt={note.name} />
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-start">
            <h5 className="card-title mb-1">{note.name}</h5>
            {note.category && <span className="badge bg-secondary">{note.category}</span>}
          </div>
          <p className="card-text text-body-secondary small">{note.description}</p>
          {note.author?.name && (
            <Link to={`/profile/${note.author._id}`} className="text-body-secondary small" onClick={(e) => e.stopPropagation()}>
              <i className="fa-solid fa-user me-1" />{note.author.name}
            </Link>
          )}
        </div>
        <div className="card-footer bg-transparent d-flex justify-content-between align-items-center">
          <div className="d-flex gap-3">
            <button className="btn btn-sm p-0 border-0" onClick={handleLike}>
              <i className={`fa-${liked ? 'solid' : 'regular'} fa-heart ${liked ? 'text-danger' : ''}`} /> {likesCount}
            </button>
            <button className="btn btn-sm p-0 border-0" onClick={handleBookmark}>
              <i className={`fa-${bookmarked ? 'solid' : 'regular'} fa-bookmark ${bookmarked ? 'text-warning' : ''}`} />
            </button>
            <span className="small text-body-secondary"><i className="fa-solid fa-download" /> {note.downloads || 0}</span>
          </div>
          <div className="d-flex gap-1">
            {isOwner && (
              <button className="btn btn-outline-danger btn-sm" onClick={handleDelete} title="Delete">
                <i className="fa-solid fa-trash" />
              </button>
            )}
            <a href={getDownloadUrl(note._id)} className="btn btn-primary btn-sm" onClick={(e) => e.stopPropagation()}>
              <i className="fa-solid fa-download" />
            </a>
          </div>
        </div>
      </div>
      {showModal && <NoteModal note={note} onClose={() => setShowModal(false)} />}
    </>
  );
}
