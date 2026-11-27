export default function FileInput({ label, accept, onFile, file }) {
  return (
    <label className="file-input">
      <span className="label">{label}</span>
      <input
        type="file"
        accept={accept}
        onChange={(e) => onFile(e.target.files[0] || null)}
      />
      {file && <small>{file.name} ({file.size.toLocaleString()} byte)</small>}
    </label>
  );
}
