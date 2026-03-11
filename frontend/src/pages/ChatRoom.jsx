import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { fetchReplies } from '../services/api';
import PageTransition from '../components/PageTransition';

export default function ChatRoom() {
  const { roomId } = useParams();
  const socket = useSocket();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    fetchReplies(roomId).then(setMessages).catch(console.error);
  }, [roomId]);

  useEffect(() => {
    if (!socket) return;
    socket.emit('joinRoom', roomId);

    socket.on('newMessage', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });
    socket.on('userTyping', ({ user: u }) => setTyping(u.name));
    socket.on('userStoppedTyping', () => setTyping(null));

    return () => {
      socket.emit('leaveRoom', roomId);
      socket.off('newMessage');
      socket.off('userTyping');
      socket.off('userStoppedTyping');
    };
  }, [socket, roomId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = (e) => {
    e.preventDefault();
    if (!input.trim() || !socket) return;
    socket.emit('sendMessage', { roomId, description: input.trim() });
    socket.emit('stopTyping', { roomId });
    setInput('');
  };

  const handleTyping = (e) => {
    setInput(e.target.value);
    if (socket) socket.emit('typing', { roomId });
  };

  return (
    <PageTransition>
      <section className="container py-4" style={{ maxWidth: 700 }}>
        <h4 className="mb-3"><i className="fa-solid fa-comments me-2" />Chat Room</h4>
        <div className="card shadow-sm">
          <div className="card-body" style={{ height: 400, overflowY: 'auto' }}>
            {messages.map((m) => (
              <div key={m._id} className={`mb-2 ${m.author?._id === user?._id ? 'text-end' : ''}`}>
                <small className="text-body-secondary fw-semibold">{m.author?.name || m.name}</small>
                <div className={`d-inline-block p-2 rounded ${m.author?._id === user?._id ? 'bg-primary text-white' : 'bg-body-secondary'}`}>
                  {m.description}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          {typing && <div className="px-3 pb-1 text-body-secondary small">{typing} is typing...</div>}
          <div className="card-footer">
            <form onSubmit={send} className="d-flex gap-2">
              <input className="form-control" value={input} onChange={handleTyping} placeholder="Type a message..." />
              <button className="btn btn-primary" type="submit"><i className="fa-solid fa-paper-plane" /></button>
            </form>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
