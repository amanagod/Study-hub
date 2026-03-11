import { getDownloadUrl } from '../services/api';

export default function NoteModal({ note, onClose }) {
  if (!note) return null;

  const ext = note.url?.split('.').pop()?.toLowerCase() || '';
  const isImage = ['jpg', 'jpeg', 'png', 'gif'].includes(ext);
  const isPdf = ext === 'pdf';

  return (
    <div className="modal show d-block" tabIndex="-1" onClick={onClose} style={{ backgroundColor: 'rgba(0,0,0,.5)' }}>
      <div className="modal-dialog modal-lg modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">{note.name}</h5>
            <button type="button" className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            {isPdf && (
              <iframe src={getDownloadUrl(note._id)} title="PDF Preview" className="w-100 rounded" style={{ height: 400 }} />
            )}
            {isImage && (
              <img src={getDownloadUrl(note._id)} alt={note.name} className="img-fluid rounded" />
            )}
            {!isPdf && !isImage && (
              <div className="text-center py-4 text-body-secondary">
                <i className="fa-solid fa-file fa-3x mb-3" />
                <p>Preview not available for .{ext} files</p>
              </div>
            )}
            <hr />
            <p>{note.description || 'No description'}</p>
            <div className="d-flex gap-3 text-body-secondary small">
              {note.author && <span><i className="fa-solid fa-user me-1" />{note.author.name}</span>}
              <span><i className="fa-solid fa-calendar me-1" />{new Date(note.createdAt).toLocaleDateString()}</span>
              <span><i className="fa-solid fa-download me-1" />{note.downloads || 0} downloads</span>
              <span className="badge bg-secondary">{note.category || 'Other'}</span>
            </div>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose}>Close</button>
            <a href={getDownloadUrl(note._id)} className="btn btn-primary">
              <i className="fa-solid fa-download me-1" />Download
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
