import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container py-5 text-center">
      <h1 className="display-1 fw-bold text-body-secondary">404</h1>
      <p className="lead">The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary mt-3">
        <i className="fa-solid fa-house me-1"></i> Back to Home
      </Link>
    </div>
  );
}
