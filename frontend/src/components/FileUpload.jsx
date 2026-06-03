import { useRef, useState } from "react";
import { useIsMobile }      from "../hooks/useIsMobile";

export default function FileUpload({ username, room, disabled }) {
  const inputRef              = useRef(null);
  const isMobile              = useIsMobile();
  const [uploading, setUploading] = useState(false);
  const [feedback,  setFeedback]  = useState(null);

  const clearFeedback = () => setFeedback(null);

  const handleFile = async (file) => {
    if (!file) return;
    setFeedback(null);
    setUploading(true);

    const formData = new FormData();
    formData.append("file",     file);
    formData.append("username", username);
    formData.append("room",     room);

    try {
      const res  = await fetch(
        `http://${window.location.hostname}:8080/api/upload`,
        { method: "POST", body: formData }
      );
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || `Server error (${res.status})`);

      const kind = file.type.startsWith("image/") ? "Image"
                 : file.type === "application/pdf" ? "PDF"
                 : file.type.startsWith("video/")  ? "Video"
                 : file.type.startsWith("audio/")  ? "Audio"
                 : "File";

      setFeedback({ ok: true, text: `${kind} shared` });
      setTimeout(clearFeedback, 3000);
    } catch (err) {
      const msg = err.message === "Failed to fetch"
        ? "Cannot reach server"
        : err.message;
      setFeedback({ ok: false, text: msg });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div style={{
      borderTop:       "1px solid var(--border)",
      padding:         "7px 14px",
      display:         "flex",
      // On mobile: stack vertically when there's feedback to show
      flexDirection:   isMobile && feedback ? "column" : "row",
      alignItems:      isMobile && feedback ? "stretch" : "center",
      gap:             8,
      backgroundColor: "var(--bg)",
      flexShrink:      0,
    }}>
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => !disabled && !uploading && inputRef.current?.click()}
        style={{
          flex:            1,
          padding:         "7px 12px",
          border:          "1px dashed var(--border)",
          borderRadius:    "var(--radius)",
          fontSize:        "var(--text-sm)",
          color:           disabled ? "var(--text-light)" : "var(--text-muted)",
          backgroundColor: "var(--bg-subtle)",
          cursor:          disabled || uploading ? "not-allowed" : "pointer",
          userSelect:      "none",
          whiteSpace:      "nowrap",
          overflow:        "hidden",
          textOverflow:    "ellipsis",
          // On mobile, make it slightly taller for easier tapping
          minHeight:       isMobile ? 38 : "auto",
          display:         "flex",
          alignItems:      "center",
        }}
      >
        {uploading
          ? "Uploading…"
          : isMobile
            ? "Tap to share a file"
            : "Drop a file or click to share"}
      </div>

      {/* Feedback — inline on desktop, below on mobile */}
      {feedback && (
        <div style={{
          fontSize:        "var(--text-xs)",
          fontWeight:      500,
          color:           feedback.ok ? "var(--success)" : "var(--danger)",
          flexShrink:      0,
          whiteSpace:      "nowrap",
          // On desktop: fixed width keeps layout stable
          // On mobile: full width below the drop zone
          width:           isMobile ? "100%" : 120,
          textAlign:       isMobile ? "left" : "right",
        }}>
          {feedback.ok ? `✓ ${feedback.text}` : `✗ ${feedback.text}`}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        style={{ display: "none" }}
        onChange={(e) => handleFile(e.target.files[0])}
      />
    </div>
  );
}