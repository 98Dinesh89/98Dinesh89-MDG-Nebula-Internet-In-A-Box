export default function HiddenUsersPanel({ hiddenUsers, onUnhide, onClose }) {
  return (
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
        fontFamily:      "'DM Mono', 'Fira Mono', 'Consolas', monospace",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "#fff",
          borderRadius:    10,
          padding:         28,
          width:           300,
          border:          "1px solid #e5e7eb",
        }}
      >
        <div style={{ fontWeight: 700, fontSize: 14, color: "#111827", marginBottom: 4 }}>
          Hidden users
        </div>
        <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 18 }}>
          Messages from these users are hidden for you only.
        </div>

        {hiddenUsers.length === 0 ? (
          <div style={{ fontSize: 13, color: "#9ca3af", padding: "8px 0" }}>
            No hidden users.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {hiddenUsers.map((u) => (
              <div
                key={u}
                style={{
                  display:        "flex",
                  justifyContent: "space-between",
                  alignItems:     "center",
                  padding:        "8px 10px",
                  border:         "1px solid #e5e7eb",
                  borderRadius:   6,
                }}
              >
                <span style={{ fontSize: 13, color: "#374151" }}>{u}</span>
                <button
                  onClick={() => onUnhide(u)}
                  style={{
                    padding:         "3px 10px",
                    borderRadius:    5,
                    border:          "1px solid #e5e7eb",
                    backgroundColor: "#fff",
                    color:           "#374151",
                    fontSize:        12,
                    cursor:          "pointer",
                    fontFamily:      "inherit",
                  }}
                >
                  Unhide
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={onClose}
          style={{
            marginTop:       18,
            width:           "100%",
            padding:         "8px 0",
            borderRadius:    6,
            border:          "1px solid #e5e7eb",
            backgroundColor: "#fff",
            color:           "#6b7280",
            fontSize:        13,
            cursor:          "pointer",
            fontFamily:      "inherit",
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
}