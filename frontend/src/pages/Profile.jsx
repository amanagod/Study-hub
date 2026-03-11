import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NoteCard from '../components/NoteCard';
import { fetchUserProfile, fetchUserNotes, updateProfile } from '../services/api';
import toast from 'react-hot-toast';
import PageTransition from '../components/PageTransition';

export default function Profile() {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [notes, setNotes] = useState([]);
  const [editing, setEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [tab, setTab] = useState('notes');

  const isOwn = currentUser && (id === currentUser._id || id === 'me');
  const profileId = isOwn ? currentUser._id : id;

  useEffect(() => {
    fetchUserProfile(profileId).then((p) => { setProfile(p); setBio(p.bio || ''); }).catch(console.error);
    fetchUserNotes(profileId).then(setNotes).catch(console.error);
  }, [profileId]);

  const handleSave = async () => {
    try {
      const updated = await updateProfile({ bio });
      setProfile((p) => ({ ...p, ...updated }));
      setEditing(false);
      toast.success('Profile updated');
    } catch { toast.error('Failed to update profile'); }
  };

  if (!profile) return <div className="text-center py-5"><div className="spinner-border" /></div>;

  return (
    <PageTransition>
      <section className="container py-5">
        <div className="row">
          <div className="col-md-4 text-center mb-4">
            <div className="card shadow-sm p-4">
              {profile.avatar ? (
                <img src={profile.avatar} alt={profile.name} className="rounded-circle mx-auto mb-3" width="100" height="100" />
              ) : (
                <div className="rounded-circle mx-auto mb-3 bg-primary d-flex align-items-center justify-content-center text-white" style={{ width: 100, height: 100, fontSize: 40 }}>
                  {profile.name?.[0]?.toUpperCase()}
                </div>
              )}
              <h4>{profile.name}</h4>
              <span className="badge bg-secondary mb-2">{profile.role}</span>
              {editing ? (
                <div>
                  <textarea className="form-control mb-2" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} maxLength={300} />
                  <button className="btn btn-primary btn-sm me-2" onClick={handleSave}>Save</button>
                  <button className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>Cancel</button>
                </div>
              ) : (
                <div>
                  <p className="text-body-secondary">{profile.bio || 'No bio yet'}</p>
                  {isOwn && <button className="btn btn-outline-primary btn-sm" onClick={() => setEditing(true)}>Edit Bio</button>}
                </div>
              )}
              <hr />
              <div className="d-flex justify-content-around">
                <div><strong>{profile.noteCount || 0}</strong><br /><small className="text-body-secondary">Notes</small></div>
                <div><strong>{profile.chatCount || 0}</strong><br /><small className="text-body-secondary">Comments</small></div>
              </div>
              <small className="text-body-secondary mt-2 d-block">Joined {new Date(profile.createdAt).toLocaleDateString()}</small>
            </div>
          </div>
          <div className="col-md-8">
            <ul className="nav nav-tabs mb-3">
              <li className="nav-item">
                <button className={`nav-link ${tab === 'notes' ? 'active' : ''}`} onClick={() => setTab('notes')}>Notes</button>
              </li>
            </ul>
            {tab === 'notes' && (
              <div className="row row-cols-1 row-cols-md-2 g-4">
                {notes.map((n) => <div className="col" key={n._id}><NoteCard note={n} /></div>)}
                {notes.length === 0 && <p className="text-body-secondary">No notes uploaded yet.</p>}
              </div>
            )}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
