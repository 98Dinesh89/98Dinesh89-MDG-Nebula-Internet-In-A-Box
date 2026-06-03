import { useState } from "react";

export default function UserList({ users, currentUser, onHideUser, onReportUser }) {
  const [menuFor, setMenuFor] = useState(null);

  const handleClick = (u) => {
    if (u === currentUser) return;
    setMenuFor(menuFor === u ? null : u);
  };

  return (
    <div style={{
      width:           156,
      borderLeft:      "1px solid var(--border)",
      padding:         "14px 10px",
      flexShrink:      0,
      overflowY:       "auto",
      backgroundColor: "var(--bg-subtle)",
    }}>
      <div style={{
        fontSize:      "var(--text-xs)",
        fontWeight:    600,
        color:         "var(--text-light)",
        letterSpacing: "0.07em",
        marginBottom:  10,
        textTransform: "uppercase",
        paddingLeft:   4,
      }}>
        Online · {users.length}
      </div>

      {users.map((u) => (
        <div key={u} style={{ position: "relative", marginBottom: 1 }}>
          <div
            onClick={() => handleClick(u)}
            style={{
              display:         "flex",
              alignItems:      "center",
              gap:             7,
              padding:         "5px 6px",
              fontSize:        "var(--text-sm)",
              color:           u === currentUser ? "var(--accent)" : "var(--text)",
              fontWeight:      u === currentUser ? 600 : 400,
              borderRadius:    "var(--radius)",
              cursor:          u === currentUser ? "default" : "pointer",
              backgroundColor: menuFor === u ? "var(--bg-hover)" : "transparent",
              userSelect:      "none",
            }}
          >
            <span style={{
              width:           6,
              height:          6,
              borderRadius:    "50%",
              backgroundColor: "var(--success)",
              flexShrink:      0,
            }} />
            <span style={{
              overflow:     "hidden",
              textOverflow: "ellipsis",
              whiteSpace:   "nowrap",
            }}>
              {u}{u === currentUser ? " (you)" : ""}
            </span>
          </div>

          {menuFor === u && (
            <div style={{
              position:        "absolute",
              top:             "100%",
              left:            0,
              right:           0,
              backgroundColor: "var(--bg)",
              border:          "1px solid var(--border)",
              borderRadius:    "var(--radius)",
              zIndex:          50,
              overflow:        "hidden",
              boxShadow:       "0 4px 14px rgba(0,0,0,0.07)",
            }}>
              <button
                onClick={() => { onHideUser(u); setMenuFor(null); }}
                style={{
                  display:         "block",
                  width:           "100%",
                  padding:         "8px 12px",
                  border:          "none",
                  borderBottom:    "1px solid var(--border)",
                  backgroundColor: "var(--bg)",
                  textAlign:       "left",
                  fontSize:        "var(--text-sm)",
                  color:           "var(--text)",
                  cursor:          "pointer",
                  fontFamily:      "var(--font)",
                }}
              >
                Hide user
              </button>
              <button
                onClick={() => { onReportUser(u); setMenuFor(null); }}
                style={{
                  display:         "block",
                  width:           "100%",
                  padding:         "8px 12px",
                  border:          "none",
                  backgroundColor: "var(--bg)",
                  textAlign:       "left",
                  fontSize:        "var(--text-sm)",
                  color:           "var(--danger)",
                  cursor:          "pointer",
                  fontFamily:      "var(--font)",
                }}
              >
                Report user
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}