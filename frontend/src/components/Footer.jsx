import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-body-tertiary mt-5 border-top">
      <div className="container py-4">
        <div className="row">
          <div className="col-md-4 mb-3">
            <h5>Study Hub</h5>
            <p className="text-body-secondary">
              A platform where students can share and download study materials.
            </p>
          </div>
          <div className="col-md-4 mb-3">
            <h5>Quick Links</h5>
            <ul className="nav flex-column">
              <li className="nav-item"><Link to="/" className="nav-link p-0 text-body-secondary">Home</Link></li>
              <li className="nav-item"><Link to="/notes" className="nav-link p-0 text-body-secondary">Notes</Link></li>
              <li className="nav-item"><Link to="/chats" className="nav-link p-0 text-body-secondary">Conversations</Link></li>
              <li className="nav-item"><Link to="/bookmarks" className="nav-link p-0 text-body-secondary">Saved Notes</Link></li>
            </ul>
          </div>
          <div className="col-md-4 mb-3">
            <h5>Subscribe</h5>
            <p className="text-body-secondary">Get updates about new study materials.</p>
            <form className="d-flex gap-2" onSubmit={(e) => e.preventDefault()}>
              <input type="email" className="form-control form-control-sm" placeholder="Email address" />
              <button className="btn btn-primary btn-sm" type="button">Subscribe</button>
            </form>
          </div>
        </div>
        <div className="d-flex justify-content-between align-items-center pt-3 border-top">
          <p className="mb-0 text-body-secondary">&copy; 2025 Nishant Panchal. All rights reserved.</p>
          <ul className="list-unstyled d-flex mb-0 gap-3">
            <li><a className="text-body-secondary" href="#"><i className="fa-brands fa-github"></i></a></li>
            <li><a className="text-body-secondary" href="#"><i className="fa-brands fa-instagram"></i></a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
