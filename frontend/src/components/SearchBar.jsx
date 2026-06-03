import { useState } from "react";

export default function SearchBar({ onSearch, loading }) {
  const [query, setQuery] = useState("");

  const handleSubmit = () => {
    const q = query.trim();
    if (!q || loading) return;
    onSearch(q);
  };

  return (
    <div style={{
      display:         "flex",
      gap:             8,
      padding:         "8px 14px",
      borderBottom:    "1px solid var(--border)",
      backgroundColor: "var(--bg-subtle)",
      flexShrink:      0,
    }}>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        placeholder='Search files in this room…'
        disabled={loading}
        style={{
          flex:            1,
          padding:         "7px 12px",
          borderRadius:    "var(--radius)",
          border:          "1px solid var(--border)",
          fontSize:        "var(--text-sm)",
          outline:         "none",
          color:           "var(--text)",
          backgroundColor: loading ? "var(--bg-subtle)" : "var(--bg)",
        }}
        onFocus={(e) => e.target.style.borderColor = "var(--border-focus)"}
        onBlur={(e)  => e.target.style.borderColor = "var(--border)"}
      />
      <button
        onClick={handleSubmit}
        disabled={loading || !query.trim()}
        style={{
          padding:         "7px 14px",
          borderRadius:    "var(--radius)",
          border:          "1px solid var(--border)",
          backgroundColor: loading || !query.trim() ? "var(--bg-subtle)" : "var(--accent)",
          color:           loading || !query.trim() ? "var(--text-light)" : "#fff",
          fontSize:        "var(--text-sm)",
          fontWeight:      600,
          cursor:          loading || !query.trim() ? "not-allowed" : "pointer",
          whiteSpace:      "nowrap",
          flexShrink:      0,
        }}
      >
        {loading ? "Searching…" : "Search"}
      </button>
    </div>
  );
}