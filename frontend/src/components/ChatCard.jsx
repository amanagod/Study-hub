import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { deleteChat, createChat, fetchReplies } from '../services/api';
import toast from 'react-hot-toast';

export default function ChatCard({ chat, onDelete }) {
  const { user } = useAuth();
  const [replies, setReplies] = useState([]);
  const [showReplies, setShowReplies] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replying, setReplying] = useState(false);

  const isOwner = user && chat.author && (user._id === (chat.author._id || chat.author));

  const handleDelete = async () => {
    if (!confirm('Delete this comment?')) return;
    try {
      await deleteChat(chat._id);
      toast.success('Comment deleted');
      onDelete?.(chat._id);
    } catch { toast.error('Failed to delete'); }
  };

  const loadReplies = async () => {
    if (showReplies) { setShowReplies(false); return; }
    try {
      const data = await fetchReplies(chat._id);
      setReplies(data);
      setShowReplies(true);
    } catch { toast.error('Failed to load replies'); }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setReplying(true);
    try {
      const reply = await createChat({ description: replyText.trim(), parentId: chat._id });
      setReplies((prev) => [...prev, reply]);
      setReplyText('');
      setShowReplies(true);
    } catch { toast.error('Failed to reply'); }
    finally { setReplying(false); }
  };

  return (
    <div className="card h-100 shadow-sm">
      <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
        <h5 className="card-title mb-0">{chat.author?.name || chat.name}</h5>
        <div className="d-flex gap-1">
          <Link to={`/chats/room/${chat._id}`} className="btn btn-sm btn-light" title="Live chat">
            <i className="fa-solid fa-comments" />
          </Link>
          {isOwner && (
            <button className="btn btn-sm btn-outline-light" onClick={handleDelete} title="Delete">
              <i className="fa-solid fa-trash" />
            </button>
          )}
        </div>
      </div>
      <div className="card-body">
        <p className="card-text">{chat.description}</p>
      </div>
      <div className="card-footer">
        <div className="d-flex justify-content-between align-items-center">
          <small className="text-body-secondary">{chat.createdAt ? new Date(chat.createdAt).toLocaleDateString() : ''}</small>
          <button className="btn btn-sm btn-link p-0" onClick={loadReplies}>
            {showReplies ? 'Hide' : 'Replies'}
          </button>
        </div>
        {showReplies && (
          <div className="mt-2 border-top pt-2">
            {replies.map((r) => (
              <div key={r._id} className="mb-2 ps-3 border-start">
                <small className="fw-semibold">{r.author?.name || r.name}</small>
                <p className="mb-0 small">{r.description}</p>
              </div>
            ))}
            {user && (
              <form onSubmit={handleReply} className="d-flex gap-1 mt-2">
                <input className="form-control form-control-sm" value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Reply..." />
                <button className="btn btn-primary btn-sm" type="submit" disabled={replying}>
                  <i className="fa-solid fa-reply" />
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
