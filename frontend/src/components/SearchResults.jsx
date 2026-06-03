function formatTime(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString([], {
    month:  "short",
    day:    "numeric",
    hour:   "2-digit",
    minute: "2-digit",
  });
}

// Single colored dot — no text, no percentage, no bar.
// Green = strong match, orange = moderate, red = weak
function MatchDot({ score }) {
  const color = score >= 70 ? "var(--success)"
              : score >= 40 ? "#d97706"
              : "var(--danger)";
  return (
    <span
      title={`Relevance: ${score}%`}   // visible on hover for devs, hidden from casual users
      style={{
        display:         "inline-block",
        width:           9,
        height:          9,
        borderRadius:    "50%",
        backgroundColor: color,
        flexShrink:      0,
      }}
    />
  );
}

// Cleans up preview text — removes excess whitespace and newlines
// that come from PDF extraction, keeps it to one readable line
function cleanSnippet(text, maxLen = 160) {
  if (!text) return null;
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length === 0) return null;
  return cleaned.length > maxLen
    ? "…" + cleaned.slice(0, maxLen) + "…"
    : cleaned;
}

// File type badge label
function typeBadge(fileType) {
  if (!fileType) return "FILE";
  if (fileType.startsWith("image/"))     return "IMAGE";
  if (fileType === "application/pdf")    return "PDF";
  if (fileType.startsWith("video/"))     return "VIDEO";
  if (fileType.startsWith("audio/"))     return "AUDIO";
  if (fileType.startsWith("text/"))      return "TEXT";
  return fileType.split("/")[1]?.toUpperCase().slice(0, 6) ?? "FILE";
}

export default function SearchResults({ results, query, onClose }) {
  if (!results) return null;

  return (
    <div style={{
      position:        "absolute",
      top:             0,
      left:            0,
      right:           0,
      bottom:          0,
      backgroundColor: "var(--bg)",
      zIndex:          10,
      display:         "flex",
      flexDirection:   "column",
      fontFamily:      "var(--font)",
    }}>

      {/* Header */}
      <div style={{
        display:         "flex",
        justifyContent:  "space-between",
        alignItems:      "center",
        padding:         "0 20px",
        height:          52,
        borderBottom:    "1px solid var(--border)",
        flexShrink:      0,
        backgroundColor: "var(--bg)",
      }}>
        <div>
          <span style={{
            fontWeight: 600,
            fontSize:   "var(--text-base)",
            color:      "var(--text)",
          }}>
            {results.length} result{results.length !== 1 ? "s" : ""}
          </span>
          <span style={{
            fontSize:  "var(--text-sm)",
            color:     "var(--text-light)",
            marginLeft: 8,
          }}>
            for "{query}"
          </span>
        </div>
        <button
          onClick={onClose}
          style={{
            padding:         "5px 14px",
            borderRadius:    "var(--radius)",
            border:          "1px solid var(--border)",
            backgroundColor: "var(--bg)",
            color:           "var(--text-muted)",
            fontSize:        "var(--text-sm)",
            cursor:          "pointer",
            fontFamily:      "var(--font)",
          }}
        >
          ← Back
        </button>
      </div>

      {/* Results */}
      <div style={{
        flex:      1,
        overflowY: "auto",
        padding:   "16px 20px",
      }}>
        {results.length === 0 ? (
          <div style={{
            textAlign:  "center",
            color:      "var(--text-light)",
            fontSize:   "var(--text-sm)",
            marginTop:  60,
          }}>
            No files found for "{query}" in this room.
          </div>
        ) : (
          results.map((r, i) => {
            const snippet = cleanSnippet(r.preview);
            const badge   = typeBadge(r.fileType);

            return (
              <div
                key={i}
                style={{
                  padding:         "14px 16px",
                  border:          "1px solid var(--border)",
                  borderRadius:    "var(--radius-md)",
                  marginBottom:    8,
                  backgroundColor: "var(--bg)",
                }}
              >
                {/* Top row: filename + type badge + match dot */}
                <div style={{
                  display:        "flex",
                  justifyContent: "space-between",
                  alignItems:     "flex-start",
                  gap:            10,
                  marginBottom:   snippet ? 8 : 6,
                }}>
                  <div style={{
                    display:    "flex",
                    alignItems: "center",
                    gap:        8,
                    minWidth:   0,
                    flex:       1,
                  }}>
                    <span style={{
                      fontSize:     "var(--text-base)",
                      fontWeight:   600,
                      color:        "var(--text)",
                      overflow:     "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace:   "nowrap",
                    }}>
                      {r.fileName}
                    </span>
                    <span style={{
                      fontSize:        "var(--text-xs)",
                      color:           "var(--text-light)",
                      padding:         "1px 6px",
                      border:          "1px solid var(--border)",
                      borderRadius:    "var(--radius-sm)",
                      backgroundColor: "var(--bg-subtle)",
                      flexShrink:      0,
                    }}>
                      {badge}
                    </span>
                  </div>

                  {/* Match dot — no number, no bar */}
                  <MatchDot score={r.relevance} />
                </div>

                {/* Snippet — the "why this result" moment */}
                {snippet && (
                  <div style={{
                    fontSize:     "var(--text-sm)",
                    color:        "var(--text-muted)",
                    lineHeight:   1.6,
                    marginBottom: 10,
                    paddingLeft:  10,
                    borderLeft:   "2px solid var(--border)",
                    // Clamp to 3 lines on mobile
                    display:             "-webkit-box",
                    WebkitLineClamp:     3,
                    WebkitBoxOrient:     "vertical",
                    overflow:            "hidden",
                  }}>
                    {snippet}
                  </div>
                )}

                {/* Bottom row: meta + action */}
                <div style={{
                  display:    "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap:   "wrap",
                  gap:        8,
                }}>
                  <div style={{
                    display:  "flex",
                    gap:      14,
                    fontSize: "var(--text-xs)",
                    color:    "var(--text-light)",
                  }}>
                    <span>{r.username}</span>
                    <span>{formatTime(r.timestamp)}</span>
                    <span>#{r.room}</span>
                  </div>

                  <a
                    href={r.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontSize:        "var(--text-xs)",
                      color:           "var(--accent)",
                      textDecoration:  "none",
                      fontWeight:      500,
                      flexShrink:      0,
                    }}
                  >
                    Open / Download →
                  </a>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}