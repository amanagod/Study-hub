import { useDropzone } from 'react-dropzone';

export default function DropZone({ onFileSelect, file }) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    maxFiles: 1,
    onDrop: (accepted) => { if (accepted[0]) onFileSelect(accepted[0]); },
  });

  return (
    <div
      {...getRootProps()}
      className={`border-dashed rounded p-4 text-center cursor-pointer ${isDragActive ? 'border-primary bg-primary bg-opacity-10' : ''}`}
      style={{ cursor: 'pointer' }}
    >
      <input {...getInputProps()} name="file" />
      {file ? (
        <div>
          <i className="fa-solid fa-file fa-2x text-success mb-2" />
          <p className="mb-0 fw-semibold">{file.name}</p>
          <small className="text-body-secondary">{(file.size / 1024).toFixed(1)} KB</small>
        </div>
      ) : (
        <div>
          <i className="fa-solid fa-cloud-arrow-up fa-2x text-primary mb-2" />
          <p className="mb-0">{isDragActive ? 'Drop the file here' : 'Drag & drop a file here, or click to browse'}</p>
        </div>
      )}
    </div>
  );
}
