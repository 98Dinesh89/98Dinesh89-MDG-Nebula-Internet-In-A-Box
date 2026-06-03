export default function RoomBrowser({
  rooms, selectedRoom, onSelect, currentUsername, onDeleteRoom,
}) {
  if (rooms.length === 0) {
    return (
      <div style={{
        padding:  "12px 14px",
        fontSize: "var(--text-sm)",
        color:    "var(--text-light)",
      }}>
        No rooms yet. Create one above.
      </div>
    );
  }

  return (
    <div>
      {rooms.map((room, idx) => {
        const isSelected = room.name === selectedRoom;
        const isCreator  = room.creatorUsername === currentUsername;
        const canDelete  = isCreator && room.creatorUsername !== "system";

        return (
          <div
            key={room.name}
            onClick={() => onSelect(room.name)}
            style={{
              display:         "flex",
              alignItems:      "center",
              justifyContent:  "space-between",
              padding:         "10px 14px",
              borderBottom:    idx < rooms.length - 1 ? "1px solid var(--border)" : "none",
              backgroundColor: isSelected ? "var(--accent-bg)" : "var(--bg)",
              cursor:          "pointer",
              userSelect:      "none",
              transition:      "background-color 0.1s",
            }}
            onMouseEnter={(e) => {
              if (!isSelected) e.currentTarget.style.backgroundColor = "var(--bg-subtle)";
            }}
            onMouseLeave={(e) => {
              if (!isSelected) e.currentTarget.style.backgroundColor = "var(--bg)";
            }}
          >
            {/* Left */}
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{
                fontSize:   "var(--text-base)",
                fontWeight: isSelected ? 600 : 400,
                color:      isSelected ? "var(--accent)" : "var(--text)",
              }}>
                #{room.name}
              </span>
              {room.creatorUsername !== "system" && (
                <span style={{
                  fontSize:  "var(--text-xs)",
                  color:     "var(--text-light)",
                }}>
                  by {room.creatorUsername}
                </span>
              )}
            </div>

            {/* Right */}
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <span style={{
                  width:           6,
                  height:          6,
                  borderRadius:    "50%",
                  backgroundColor: room.online > 0 ? "var(--success)" : "var(--border)",
                  display:         "inline-block",
                }} />
                <span style={{
                  fontSize: "var(--text-xs)",
                  color:    "var(--text-light)",
                }}>
                  {room.online}
                </span>
              </div>

              {canDelete && (
                <button
                  onClick={(e) => { e.stopPropagation(); onDeleteRoom(room.name); }}
                  style={{
                    padding:         "2px 8px",
                    borderRadius:    "var(--radius-sm)",
                    border:          "1px solid var(--danger-border)",
                    backgroundColor: "var(--bg)",
                    color:           "var(--danger)",
                    fontSize:        "var(--text-xs)",
                    cursor:          "pointer",
                    fontFamily:      "var(--font)",
                  }}
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}