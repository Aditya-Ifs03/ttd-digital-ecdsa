import { useState } from "react";
import { generateKeyPair, downloadText } from "../lib/crypto";
import { publishPublicKey } from "../lib/supabase";
import Inspector from "../components/Inspector";

export default function KeyGen() {
  const [name, setName] = useState("");
  const [keys, setKeys] = useState(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [published, setPublished] = useState(false);

  const fileBase = (name.trim() || "user").replace(/\s+/g, "_");

  async function handleGenerate() {
    const k = await generateKeyPair();
    setKeys(k);
    setPublished(false);
    setStatus("✅ Pasangan kunci berhasil dibangkitkan. Segera unduh kunci privat!");
  }

  async function handlePublish() {
    if (!name.trim()) return setStatus("⚠️ Isi nama terlebih dahulu.");
    setBusy(true);
    setStatus("⏳ Mempublikasikan…");
    try {
      await publishPublicKey(name.trim(), keys.publicPem);
      setPublished(true);
      setStatus(`✅ Kunci publik "${name.trim()}" dipublikasikan ke direktori.`);
    } catch (e) {
      setStatus("❌ Gagal publikasi: " + e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card">
      <h2>1. Manajemen Pasangan Kunci</h2>
      <p className="muted">
        Kunci dibangkitkan di browser (ECDSA P-256). Kunci privat hanya diunduh ke
        perangkat kamu dan <b>tidak pernah dikirim ke server</b>.
      </p>

      <label className="label">Nama / identitas pemilik kunci</label>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="mis. Alice" />

      <div className="actions">
        <button onClick={handleGenerate}>🔑 Bangkitkan Pasangan Kunci</button>
      </div>

      {keys && (
        <div className="actions">
          <button onClick={() => downloadText(keys.privatePem, `${fileBase}_private.pem`)}>
            ⬇️ Unduh Kunci Privat (.pem)
          </button>
          <button onClick={() => downloadText(keys.publicPem, `${fileBase}_public.pem`)}>
            ⬇️ Unduh Kunci Publik (.pem)
          </button>
          <button className="secondary" onClick={handlePublish} disabled={busy || published}>
            {busy ? "⏳ Memproses…" : published ? "✅ Sudah Dipublikasikan" : "🌐 Publikasikan Kunci Publik"}
          </button>
        </div>
      )}

      {status && (
        <p className={status.startsWith("❌") ? "status error" : "status"}>{status}</p>
      )}

      {keys && (
        <Inspector
          rows={[
            { label: "Kunci Publik Q — koordinat x (hex)", value: keys.Q.x },
            { label: "Kunci Publik Q — koordinat y (hex)", value: keys.Q.y },
            { label: "Kunci Publik (PEM / SPKI)", value: keys.publicPem },
          ]}
        />
      )}
    </section>
  );
}