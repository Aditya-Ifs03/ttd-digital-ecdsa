// Modul 4: Panel Inspeksi Kriptografi (edukatif)
export default function Inspector({ title = "Panel Inspeksi Kriptografi", rows }) {
  const shown = rows.filter((r) => r.value);
  if (shown.length === 0) return null;
  return (
    <div className="inspector">
      <h3>🔍 {title}</h3>
      {shown.map((r) => (
        <div key={r.label} className="field">
          <span className="label">{r.label}</span>
          <code className={r.highlight ? `mono ${r.highlight}` : "mono"}>{r.value}</code>
        </div>
      ))}
    </div>
  );
}
