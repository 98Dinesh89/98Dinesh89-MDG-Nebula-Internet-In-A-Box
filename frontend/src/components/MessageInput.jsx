import { useState } from "react";

export default function MessageInput({ send, disabled }) {
  const [text, setText] = useState("");

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    send(trimmed);
    setText("");
  };

  return (
    <div style={{
      display:         "flex",
      gap:             8,
      padding:         "10px 14px",
      borderTop:       "1px solid var(--border)",
      backgroundColor: "var(--bg)",
      flexShrink:      0,
    }}>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
          }
        }}
        placeholder={disabled ? "Connecting…" : "Message #room"}
        disabled={disabled}
        style={{
          flex:            1,
          padding:         "9px 13px",
          borderRadius:    "var(--radius)",
          border:          "1px solid var(--border)",
          fontSize:        "var(--text-base)",
          outline:         "none",
          backgroundColor: disabled ? "var(--bg-subtle)" : "var(--bg)",
          color:           "var(--text)",
          transition:      "border-color 0.15s",
        }}
        onFocus={(e) => e.target.style.borderColor = "var(--border-focus)"}
        onBlur={(e)  => e.target.style.borderColor = "var(--border)"}
      />
      <button
        onClick={handleSend}
        disabled={disabled || !text.trim()}
        style={{
          padding:         "9px 18px",
          borderRadius:    "var(--radius)",
          border:          "none",
          backgroundColor: disabled || !text.trim() ? "var(--bg-subtle)" : "var(--accent)",
          color:           disabled || !text.trim() ? "var(--text-light)" : "#fff",
          fontWeight:      600,
          fontSize:        "var(--text-sm)",
          cursor:          disabled || !text.trim() ? "not-allowed" : "pointer",
          transition:      "background-color 0.15s",
          flexShrink:      0,
        }}
      >
        Send
      </button>
    </div>
  );
}