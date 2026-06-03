function formatBytes(bytes) {
  if (bytes < 1024)         return `${bytes} B`;
  if (bytes < 1024 * 1024)  return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Returns a clean display label instead of the raw filename
function getDisplayLabel(fileType, fileName) {
  if (fileType?.startsWith("image/"))      return "Image shared";
  if (fileType === "application/pdf")      return "PDF shared";
  if (fileType?.startsWith("video/"))      return "Video shared";
  if (fileType?.startsWith("audio/"))      return "Audio shared";
  if (fileType?.includes("zip") ||
      fileType?.includes("compressed"))    return "Archive shared";
  // For named documents keep the name but truncate if too long
  if (fileName && fileName.length > 28)
    return fileName.slice(0, 25) + "…";
  return fileName || "File shared";
}

// SVG icons — no emoji, clean shapes
function ImageIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="2" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.2"/>
      <circle cx="5.5" cy="6" r="1.2" fill="currentColor"/>
      <path d="M1 11l4-3.5 3 2.5 2.5-2 3.5 3" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
    </svg>
  );
}

function PdfIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M3 1h7l4 4v10H3V1z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
      <path d="M10 1v4h4" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
      <path d="M5 8h6M5 10.5h4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
    </svg>
  );
}

function FileIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M3 1h7l4 4v10H3V1z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
      <path d="M10 1v4h4" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
    </svg>
  );
}

export default function FileMessage({ msg }) {
  const { fileName, fileSize, fileType, fileUrl } = msg;
  const isImage  = fileType?.startsWith("image/");
  const isPDF    = fileType === "application/pdf";
  const label    = getDisplayLabel(fileType, fileName);

  const cardStyle = {
    display:         "flex",
    alignItems:      "center",
    gap:             10,
    padding:         "9px 12px",
    border:          "1px solid var(--border)",
    borderRadius:    "var(--radius-md)",
    backgroundColor: "var(--bg-subtle)",
    maxWidth:        "min(260px, 85vw)",
  };

  const iconWrapStyle = (color, bg) => ({
    width:           32,
    height:          32,
    borderRadius:    "var(--radius)",
    backgroundColor: bg,
    color:           color,
    display:         "flex",
    alignItems:      "center",
    justifyContent:  "center",
    flexShrink:      0,
  });

  const downloadLink = (
    <a
      href={fileUrl}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display:         "inline-flex",
        alignItems:      "center",
        gap:             4,
        marginTop:       6,
        fontSize:        "var(--text-xs)",
        color:           "var(--accent)",
        textDecoration:  "none",
        fontWeight:      500,
      }}
    >
      Open / Download →
    </a>
  );

  if (isImage) {
    return (
      <div>
        <a href={fileUrl} target="_blank" rel="noopener noreferrer">
          <img
            src={fileUrl}
            alt={fileName}
            style={{
              maxWidth:     "min(260px, 85vw)",
              maxHeight:    180,
              borderRadius: "var(--radius-md)",
              border:       "1px solid var(--border)",
              display:      "block",
              cursor:       "pointer",
            }}
          />
        </a>
        <div style={{
          display:    "flex",
          alignItems: "center",
          gap:        6,
          marginTop:  5,
          fontSize:   "var(--text-xs)",
          color:      "var(--text-light)",
        }}>
          <ImageIcon />
          {label} · {formatBytes(fileSize)}
        </div>
      </div>
    );
  }

  if (isPDF) {
    return (
      <div style={cardStyle}>
        <div style={iconWrapStyle("var(--danger)", "var(--danger-bg)")}>
          <PdfIcon />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{
            fontSize:     "var(--text-sm)",
            fontWeight:   600,
            color:        "var(--text)",
          }}>
            {label}
          </div>
          <div style={{ fontSize: "var(--text-xs)", color: "var(--text-light)", marginTop: 1 }}>
            {fileName.length > 24 ? fileName.slice(0, 21) + "…" : fileName} · {formatBytes(fileSize)}
          </div>
          {downloadLink}
        </div>
      </div>
    );
  }

  // Generic file
  return (
    <div style={cardStyle}>
      <div style={iconWrapStyle("var(--text-muted)", "var(--bg-hover)")}>
        <FileIcon />
      </div>
      <div style={{ minWidth: 0 }}>
        <div style={{
          fontSize:   "var(--text-sm)",
          fontWeight: 600,
          color:      "var(--text)",
        }}>
          {label}
        </div>
        <div style={{ fontSize: "var(--text-xs)", color: "var(--text-light)", marginTop: 1 }}>
          {fileName.length > 24 ? fileName.slice(0, 21) + "…" : fileName} · {formatBytes(fileSize)}
        </div>
        {downloadLink}
      </div>
    </div>
  );
}