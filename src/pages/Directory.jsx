import { useEffect, useState } from "react";
import { fetchPublicKeys } from "../lib/supabase";
import { downloadText } from "../lib/crypto";

export default function Directory() {
  const [list, setList] = useState([]);
  const [error, setError] = useState("");

  async function load() {
    try {
      setList(await fetchPublicKeys());
    } catch (e) {
      setError("❌ " + e.message);
    }
  }
  useEffect(() => { load(); }, []);

  return (
    <section className="card">
      <h2>Direktori Kunci Publik</h2>
      <div className="actions"><button className="secondary" onClick={load}>🔄 Muat ulang</button></div>
      {error && <p className="status error">{error}</p>}
      {list.length === 0 && <p className="muted">Belum ada kunci publik yang dipublikasikan.</p>}
      {list.map((k) => (
        <div key={k.id} className="inspector">
          <h3>{k.name}</h3>
          <p className="muted">Dipublikasikan: {new Date(k.created_at).toLocaleString("id-ID")}</p>
          <code className="mono">{k.public_key_pem}</code>
          <div className="actions">
            <button className="secondary" onClick={() => downloadText(k.public_key_pem, `${k.name.replace(/\s+/g, "_")}_public.pem`)}>
              ⬇️ Unduh .pem
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}
