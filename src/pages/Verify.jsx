import { useEffect, useState } from "react";
import { verifyDocument, publicKeyInfo } from "../lib/crypto";
import { fetchPublicKeys } from "../lib/supabase";
import FileInput from "../components/FileInput";
import Inspector from "../components/Inspector";

// Tampilkan hash dengan karakter yang berbeda diberi warna (avalanche effect)
function HashDiff({ a, b }) {
  return (
    <code className="mono">
      {[...a].map((ch, i) => (
        <span key={i} className={b[i] === ch ? "" : "diff"}>{ch}</span>
      ))}
    </code>
  );
}

export default function Verify() {
  const [doc, setDoc] = useState(null);
  const [sigFile, setSigFile] = useState(null);
  const [pubFile, setPubFile] = useState(null);
  const [directory, setDirectory] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPublicKeys().then(setDirectory).catch(() => {});
  }, []);

  async function handleVerify() {
    setError("");
    setResult(null);
    try {
      if (!doc || !sigFile) throw new Error("Unggah dokumen dan berkas tanda tangan.");
      let publicPem, keyOwner;
      if (pubFile) {
        publicPem = await pubFile.text();
        keyOwner = pubFile.name;
      } else if (selectedId) {
        const entry = directory.find((d) => String(d.id) === selectedId);
        publicPem = entry.public_key_pem;
        keyOwner = entry.name;
      } else throw new Error("Pilih atau unggah kunci publik pengirim.");

      const sigJson = JSON.parse(await sigFile.text());
      const bytes = new Uint8Array(await doc.arrayBuffer());
      const r = await verifyDocument(bytes, sigJson, publicPem);
      setResult({ ...r, sigJson, keyOwner, Q: await publicKeyInfo(publicPem) });
    } catch (e) {
      setError("❌ " + (e.message || "Verifikasi gagal. Periksa format berkas."));
    }
  }

  return (
    <section className="card">
      <h2>3. Verifikasi Dokumen (Bob)</h2>
      <p className="muted">
        Hash dokumen dihitung ulang (e′), lalu ECDSA Verification memeriksa apakah v = r
        menggunakan (r, s) dan Kunci Publik pengirim (Q).
      </p>

      <FileInput label="Dokumen yang diterima" accept=".pdf,.docx,.txt,image/*" file={doc} onFile={setDoc} />
      <FileInput label="Berkas Tanda Tangan (.json / .sig)" accept=".json,.sig" file={sigFile} onFile={setSigFile} />

      <label className="label">Kunci Publik Pengirim</label>
      <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)}>
        <option value="">— pilih dari direktori —</option>
        {directory.map((d) => (
          <option key={d.id} value={d.id}>{d.name}</option>
        ))}
      </select>
      <FileInput label="…atau unggah Kunci Publik (.pem)" accept=".pem" file={pubFile} onFile={setPubFile} />

      <div className="actions">
        <button onClick={handleVerify}>🛡️ Verifikasi</button>
      </div>
      {error && <p className="status error">{error}</p>}

      {result && (
        <>
          <div className={`banner ${result.valid ? "valid" : "invalid"}`}>
            {result.valid
              ? "✅ VALID: Dokumen Asli & Utuh"
              : "❌ TIDAK VALID: Dokumen Telah Dimodifikasi / Tanda Tangan Palsu"}
          </div>

          <div className="inspector">
            <h3>📊 Perbandingan Hash SHA-256</h3>
            <div className="field">
              <span className="label">Hash asli (tercatat di berkas tanda tangan)</span>
              <HashDiff a={result.originalHash} b={result.recomputedHash} />
            </div>
            <div className="field">
              <span className="label">Hash dihitung ulang e′ = SHA-256(dokumen diterima)</span>
              <HashDiff a={result.recomputedHash} b={result.originalHash} />
            </div>
            <p className={result.hashMatch ? "ok" : "bad"}>
              {result.hashMatch ? "Hash identik" : "Hash berbeda — karakter merah menunjukkan perubahan (avalanche effect)"}
            </p>
            <p className="muted">
              Penandatangan (menurut berkas): <b>{result.sigJson.signer?.name}</b> · Kunci yang dipakai verifikasi:{" "}
              <b>{result.keyOwner}</b> · Waktu tanda tangan:{" "}
              {new Date(result.sigJson.timestamp).toLocaleString("id-ID")}
            </p>
          </div>

          <Inspector
            rows={[
              { label: "Tanda tangan r (hex)", value: result.sigJson.signature.r },
              { label: "Tanda tangan s (hex)", value: result.sigJson.signature.s },
              { label: "Kunci Publik Q — x (hex)", value: result.Q.x },
              { label: "Kunci Publik Q — y (hex)", value: result.Q.y },
              { label: "Hasil ECDSA Verify (v = r ?)", value: result.valid ? "true — v = r" : "false — v ≠ r" },
            ]}
          />
        </>
      )}
    </section>
  );
}
