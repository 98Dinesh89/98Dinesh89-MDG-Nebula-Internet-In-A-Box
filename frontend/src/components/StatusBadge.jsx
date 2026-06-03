export default function StatusBadge({ status }) {
  const map = {
    connected:    { color: "var(--success)",    label: "Connected" },
    connecting:   { color: "#d97706",           label: "Connecting…" },
    disconnected: { color: "var(--danger)",     label: "Disconnected" },
  };

  const { color, label } = map[status] ?? map.disconnected;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span style={{
        width:           7,
        height:          7,
        borderRadius:    "50%",
        backgroundColor: color,
        display:         "inline-block",
        flexShrink:      0,
      }} />
      <span style={{
        fontSize: "var(--text-xs)",
        color:    "var(--text-muted)",
        fontWeight: 500,
      }}>
        {label}
      </span>
    </div>
  );
}