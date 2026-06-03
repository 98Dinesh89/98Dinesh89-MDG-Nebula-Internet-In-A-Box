import { useState } from "react";

export default function CreateRoomModal({ onClose, onCreate, username }) {
  const [name,    setName]    = useState("");
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    const clean = name.trim().toLowerCase().replace(/\s+/g, "-");
    if (!clean) { setError("Room name is required"); return; }

    setLoading(true);
    setError("");

    try {
      const res  = await fetch(
        `http://${window.location.hostname}:8080/api/rooms`,
        {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({ name: clean, creatorUsername: username }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create room");
      onCreate(clean);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    // Backdrop
    <div
      onClick={onClose}
      style={{
        position:        "fixed",
        inset:           0,
        backgroundColor: "rgba(0,0,0,0.3)",
        display:         "flex",
        alignItems:      "center",
        justifyContent:  "center",
        zIndex:          100,
      }}
    >
      {/* Modal — stop click propagating to backdrop */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "#fff",
          borderRadius:    10,
          padding:         32,
          width:           320,
          border:          "1px solid #e5e7eb",
          fontFamily:      "inherit",
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4, color: "#111827" }}>
          Create a room
        </div>
        <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 20 }}>
          Letters, numbers, and hyphens only
        </div>

        <div style={{ fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
          ROOM NAME
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 0, marginBottom: 16 }}>
          <span style={{
            padding:         "9px 10px",
            border:          "1px solid #d1d5db",
            borderRight:     "none",
            borderRadius:    "6px 0 0 6px",
            fontSize:        13,
            color:           "#9ca3af",
            backgroundColor: "#f9fafb",
          }}>
            #
          </span>
          <input
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setError(""); }}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            placeholder="e.g. placements"
            maxLength={30}
            autoFocus
            style={{
              flex:         1,
              padding:      "9px 12px",
              border:       "1px solid #d1d5db",
              borderRadius: "0 6px 6px 0",
              fontSize:     13,
              fontFamily:   "inherit",
              outline:      "none",
              color:        "#111827",
            }}
          />
        </div>

        {error && (
          <div style={{ fontSize: 12, color: "#dc2626", marginBottom: 12 }}>
            {error}
          </div>
        )}

        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={onClose}
            style={{
              flex:            1,
              padding:         "9px 0",
              borderRadius:    6,
              border:          "1px solid #e5e7eb",
              backgroundColor: "#fff",
              color:           "#6b7280",
              fontSize:        13,
              cursor:          "pointer",
              fontFamily:      "inherit",
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={loading || !name.trim()}
            style={{
              flex:            1,
              padding:         "9px 0",
              borderRadius:    6,
              border:          "none",
              backgroundColor: loading || !name.trim() ? "#f3f4f6" : "#111827",
              color:           loading || !name.trim() ? "#9ca3af" : "#fff",
              fontSize:        13,
              fontWeight:      600,
              cursor:          loading || !name.trim() ? "not-allowed" : "pointer",
              fontFamily:      "inherit",
            }}
          >
            {loading ? "Creating…" : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}