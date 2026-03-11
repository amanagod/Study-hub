export default function SkeletonCard() {
  return (
    <div className="card h-100 shadow-sm placeholder-glow">
      <div className="card-img-top placeholder bg-secondary" style={{ height: 180 }} />
      <div className="card-body">
        <h5><span className="placeholder col-8 bg-secondary rounded" /></h5>
        <p><span className="placeholder col-12 bg-secondary rounded" /></p>
        <p><span className="placeholder col-6 bg-secondary rounded" /></p>
      </div>
    </div>
  );
}
