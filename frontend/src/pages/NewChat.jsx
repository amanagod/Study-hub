import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createChat } from '../services/api';
import toast from 'react-hot-toast';
import PageTransition from '../components/PageTransition';

export default function NewChat() {
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData(e.target);
      await createChat({ description: formData.get('description') });
      toast.success('Comment posted!');
      navigate('/chats');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageTransition>
      <section className="container py-5">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="card shadow">
              <div className="card-body p-4">
                <h2 className="card-title text-center mb-4">New Comment</h2>
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label htmlFor="description" className="form-label fw-semibold">Comment</label>
                    <textarea className="form-control" id="description" name="description" rows="6" required />
                  </div>
                  <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
                    <i className="fa-solid fa-paper-plane me-1" />
                    {submitting ? 'Submitting...' : 'Submit'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
