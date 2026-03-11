import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { fetchAllUsers, adminDeleteUser, adminDeleteNote, adminDeleteChat } from '../services/api';
import toast from 'react-hot-toast';
import PageTransition from '../components/PageTransition';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchAllUsers().then(setUsers).catch(console.error);
  }, []);

  if (!user || user.role !== 'admin') return <Navigate to="/" replace />;

  const handleDeleteUser = async (id) => {
    if (!confirm('Delete this user and all their content?')) return;
    try {
      await adminDeleteUser(id);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      toast.success('User deleted');
    } catch { toast.error('Failed to delete user'); }
  };

  return (
    <PageTransition>
      <section className="container py-5">
        <h2 className="mb-4">Admin Dashboard</h2>
        <div className="card shadow-sm">
          <div className="card-header"><h5 className="mb-0">Users ({users.length})</h5></div>
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td><span className={`badge ${u.role === 'admin' ? 'bg-danger' : 'bg-secondary'}`}>{u.role}</span></td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td>
                      {u._id !== user._id && (
                        <button className="btn btn-outline-danger btn-sm" onClick={() => handleDeleteUser(u._id)}>
                          <i className="fa-solid fa-trash" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
