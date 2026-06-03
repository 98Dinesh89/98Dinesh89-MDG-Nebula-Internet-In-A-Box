import { useEffect, useRef } from "react";
import FileMessage from "./FileMessage";

export default function ChatWindow({ messages, currentUser, isHidden }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const visible = messages.filter((msg) => {
    if (msg.type !== "chat" && msg.type !== "file_meta") return true;
    return !isHidden(msg.username);
  });

  return (
    <div style={{
      flex:          1,
      overflowY:     "auto",
      padding:       "16px 20px",
      display:       "flex",
      flexDirection: "column",
      gap:           8,
    }}>
      {visible.map((msg, i) => {
        const isMe   = msg.username === currentUser;
        const isFile = msg.type === "file_meta";

        // History separator
        if (msg.type === "history_separator") {
          return (
            <div key={i} style={{
              display:    "flex",
              alignItems: "center",
              gap:        10,
              margin:     "10px 0",
            }}>
              <div style={{ flex: 1, height: 1, backgroundColor: "var(--border)" }} />
              <span style={{
                fontSize:  "var(--text-xs)",
                color:     "var(--text-light)",
                whiteSpace:"nowrap",
              }}>
                earlier messages
              </span>
              <div style={{ flex: 1, height: 1, backgroundColor: "var(--border)" }} />
            </div>
          );
        }

        // System / join / leave
        if (msg.type !== "chat" && msg.type !== "file_meta") {
          return (
            <div key={i} style={{
              alignSelf:       "center",
              fontSize:        "var(--text-xs)",
              color:           "var(--text-light)",
              padding:         "3px 12px",
              borderRadius:    20,
              backgroundColor: "var(--bg-subtle)",
              border:          "1px solid var(--border)",
              maxWidth:        "80%",
              textAlign:       "center",
            }}>
              {msg.text}
            </div>
          );
        }

        // Chat or file
        return (
          <div key={i} style={{
            display:       "flex",
            flexDirection: "column",
            alignItems:    isMe ? "flex-end" : "flex-start",
          }}>
            {!isMe && (
              <div style={{
                fontSize:     "var(--text-xs)",
                fontWeight:   600,
                color:        "var(--accent)",
                marginBottom: 3,
                paddingLeft:  2,
              }}>
                {msg.username}
              </div>
            )}

            <div style={{
              padding:         isFile ? 0 : "10px 14px",
              borderRadius:    isMe ? "10px 2px 10px 10px" : "2px 10px 10px 10px",
              backgroundColor: isFile
                ? "transparent"
                : isMe ? "var(--accent-bg)" : "var(--bg-subtle)",
              border: isFile
                ? "none"
                : isMe
                  ? "1px solid var(--accent-border)"
                  : "1px solid var(--border)",
              maxWidth:   "78%",
              fontSize:   "var(--text-md)",    // ← Task 1: was 14px, now 15px
              color:      "var(--text)",
              lineHeight: 1.55,
            }}>
              {isFile ? <FileMessage msg={msg} /> : msg.text}
            </div>

            <div style={{
              fontSize:    "var(--text-xs)",
              color:       "var(--text-light)",
              marginTop:   3,
              paddingLeft: isMe ? 0 : 2,
              paddingRight: isMe ? 2 : 0,
            }}>
              {new Date(msg.timestamp).toLocaleTimeString([], {
                hour: "2-digit", minute: "2-digit",
              })}
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}