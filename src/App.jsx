import { useState } from "react";
import KeyGen from "./pages/KeyGen";
import Sign from "./pages/Sign";
import Verify from "./pages/Verify";
import Directory from "./pages/Directory";
import "./App.css";

const TABS = [
  { id: "keygen", label: "🔑 Kunci" },
  { id: "sign", label: "✍️ Tanda Tangan" },
  { id: "verify", label: "🛡️ Verifikasi" },
  { id: "directory", label: "📇 Direktori" },
];

export default function App() {
  const [tab, setTab] = useState("keygen");

  return (
    <div className="container">
      <header>
        <h1>Tanda Tangan Digital Dokumen</h1>
        <p className="muted">
          SHA-256 + ECDSA (P-256) · Web Crypto API · semua proses kriptografi di browser
        </p>
      </header>

      <nav>
        {TABS.map((t) => (
          <button
            key={t.id}
            className={tab === t.id ? "tab active" : "tab"}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* Tab Kunci tetap ter-mount agar kunci yang dibangkitkan tidak hilang */}
      <div hidden={tab !== "keygen"}>
        <KeyGen />
      </div>

      {/* Tab lain dimuat ulang setiap dibuka agar daftar direktori selalu terbaru */}
      {tab === "sign" && <Sign />}
      {tab === "verify" && <Verify />}
      {tab === "directory" && <Directory />}
    </div>
  );
}