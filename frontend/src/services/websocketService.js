const WS_URL = `ws://${window.location.hostname}:8080`;

let socket = null;

export function connect(onMessage, onStatusChange, onOpen) {
  // If a socket exists but is in CLOSING or CLOSED state, clean it up first
  if (socket) {
    if (socket.readyState === WebSocket.OPEN) return;
    socket.onopen    = null;
    socket.onmessage = null;
    socket.onclose   = null;
    socket.onerror   = null;
    socket = null;
  }

  onStatusChange("connecting");
  socket = new WebSocket(WS_URL);

  socket.onopen = () => {
    console.log("[WS] Connected");
    onStatusChange("connected");
    // onOpen is called HERE, inside onopen, so the socket is
    // guaranteed to be fully open when we try to send room_join.
    if (onOpen) onOpen();
  };

  socket.onmessage = (event) => {
    try {
      const parsed = JSON.parse(event.data);
      onMessage(parsed);
    } catch {
      console.warn("[WS] Non-JSON:", event.data);
    }
  };

  socket.onclose = () => {
    console.log("[WS] Disconnected");
    onStatusChange("disconnected");
    socket = null;
  };

  socket.onerror = () => {
    console.error("[WS] Error");
  };
}

export function sendMessage(msgObject) {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(msgObject));
  } else {
    console.warn("[WS] Cannot send — not connected");
  }
}

export function disconnect() {
  if (socket) {
    socket.onopen    = null;
    socket.onmessage = null;
    socket.onclose   = null;
    socket.onerror   = null;
    socket.close();
    socket = null;
  }
}