import { useState, useEffect, useCallback } from "react";
import { connect, sendMessage, disconnect } from "../services/websocketService";

export function useWebSocket(username, room) {
  const [messages,   setMessages]   = useState([]);
  const [status,     setStatus]     = useState("connecting");
  const [users,      setUsers]      = useState([]);
  const [roomEvents, setRoomEvents] = useState(null);
  const [kicked,     setKicked]     = useState(false);

  useEffect(() => {
    if (!username || !room) return;

    const handleMessage = (msg) => {
      switch (msg.type) {
        case "room_history":
          if (msg.messages.length > 0) {
            setMessages([
              ...msg.messages,
              {
                type:      "history_separator",
                text:      "earlier messages",
                timestamp: new Date().toISOString(),
              },
            ]);
          }
          break;

        case "chat":
        case "system":
        case "room_join":
        case "room_leave":
        case "file_meta":
          setMessages((prev) => [...prev, msg]);
          break;

        case "user_list":
          setUsers(msg.users);
          break;

        case "room_created":
          setRoomEvents(msg);
          break;

        case "room_deleted":
          setRoomEvents(msg);
          break;

        case "error":
          console.error("[Server error]", msg.text);
          break;

        default:
          console.warn("[WS] Unknown type:", msg.type);
      }
    };

    const onOpen = () => {
      sendMessage({ type: "room_join", username, room });
    };

    connect(handleMessage, setStatus, onOpen);

    return () => disconnect();
  }, [username, room]);

  const send = useCallback((text) => {
    if (!text.trim()) return;
    sendMessage({
      type:      "chat",
      username,
      room,
      text,
      timestamp: new Date().toISOString(),
    });
  }, [username, room]);

  return { messages, status, users, send, roomEvents };
}