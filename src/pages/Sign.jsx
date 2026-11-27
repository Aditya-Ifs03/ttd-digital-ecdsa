import { useEffect, useState } from "react";
import { signDocument, publicKeyInfo, downloadText } from "../lib/crypto";
import { fetchPublicKeys } from "../lib/supabase";
import FileInput from "../components/FileInput";
import Inspector from "../components/Inspector";

export default function Sign() {
  const [doc, setDoc] = useState(null);
  const [privFile, setPrivFile] = useState(null);
  const [pubFile, setPubFile] = useState(null);
  const [directory, setDirectory] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [signerName, setSignerName] = useState("");
  const [result, setResult] = useState(null);
  const [Q, setQ] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPublicKeys().then(setDirectory).catch(() => {});
  }, []);

  async function handleSign() {
    setError("");
    setResult(null);
    try {
      if (!doc || !privFile) throw new Error("Unggah dokumen dan kunci privat.");
      let publicPem, name = signerName.trim();
      if (pubFile) publicPem = await pubFile.text();
      else if (selectedId) {
        const entry = directory.find((d) => String(d.id) === selectedId);
        publicPem = entry.public_key_pem;
        name = name || entry.name;
      } else throw new Error("Pilih kunci publik dari direktori atau unggah file .pem.");

      const bytes = new Uint8Array(await doc.arrayBuffer());
      const privatePem = await privFile.text();
      const sig = await signDocument(bytes, doc.name, privatePem, publicPem, name || "Tanpa Nama");
      setResult(sig);
      setQ(await publicKeyInfo(publicPem));
    } catch (e) {
      setError("❌ " + (e.message || "Gagal menandatangani. Pastikan kunci privat valid."));
    }
  }

  return (
    <section className="card">
      <h2>2. Penandatanganan Dokumen (Alice)</h2>
      <p className="muted">
        Hash SHA-256 dihitung di browser, lalu ditandatangani dengan ECDSA menghasilkan (r, s).
        Hasilnya berkas tanda tangan terpisah (<i>detached signature</i>) berformat .json.
      </p>

      <FileInput label="Dokumen (PDF, DOCX, gambar, TXT)" accept=".pdf,.docx,.txt,image/*" file={doc} onFile={setDoc} />
      <FileInput label="Kunci Privat kamu (.pem)" accept=".pem" file={privFile} onFile={setPrivFile} />

      <label className="label">Kunci Publik penandatangan (untuk identitas di berkas tanda tangan)</label>
      <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
        <option value="">— pilih dari direktori —</option>
        {directory.map((d) => (
          <option key={d.id} value={d.id}>{d.name}</option>
        ))}
      </select>
      <FileInput label="…atau unggah Kunci Publik (.pem)" accept=".pem" file={pubFile} onFile={setPubFile} />

      <label className="label">Nama penandatangan (opsional)</label>
      <input value={signerName} onChange={(e) => setSignerName(e.target.value)} placeholder="mis. Alice" />

      <div className="actions">
        <button onClick={handleSign}>✍️ Tandatangani Dokumen</button>
        {result && (
          <button
            className="secondary"
            onClick={() =>
              downloadText(JSON.stringify(result, null, 2), `${result.document.name}.sig.json`, "application/json")
            }
          >
            ⬇️ Unduh Berkas Tanda Tangan (.sig.json)
          </button>
        )}
      </div>
      {error && <p className="status error">{error}</p>}

      {result && (
        <>
          <p className="status">✅ Dokumen berhasil ditandatangani pada {new Date(result.timestamp).toLocaleString("id-ID")}.</p>
          <Inspector
            rows={[
              { label: "Message Digest e = SHA-256(dokumen) — hex", value: result.document.sha256 },
              { label: "Tanda tangan r (hex)", value: result.signature.r },
              { label: "Tanda tangan s (hex)", value: result.signature.s },
              { label: "Tanda tangan (r‖s) — Base64", value: result.signature.base64 },
              { label: "Kunci Publik Q — x (hex)", value: Q?.x },
              { label: "Kunci Publik Q — y (hex)", value: Q?.y },
              { label: "Isi berkas .sig.json", value: JSON.stringify(result, null, 2) },
            ]}
          />
        </>
      )}
    </section>
  );
}
