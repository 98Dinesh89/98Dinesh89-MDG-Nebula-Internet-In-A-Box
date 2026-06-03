import { useState, useEffect }  from "react";
import RoomBrowser              from "../components/RoomBrowser";
import CreateRoomModal          from "../components/CreateRoomModal";

export default function LobbyPage({ onJoin, savedSession, liveRooms, onRoomsChange }) {
  const [username,     setUsername]     = useState(savedSession?.username ?? "");
  const [selectedRoom, setSelectedRoom] = useState(savedSession?.room ?? "");
  const [rooms,        setRooms]        = useState(liveRooms ?? []);
  const [showModal,    setShowModal]    = useState(false);
  const [error,        setError]        = useState("");
  const [loadingRooms, setLoadingRooms] = useState(true);

  useEffect(() => { fetchRooms(); }, []);

  useEffect(() => {
    if (liveRooms) setRooms(liveRooms);
  }, [liveRooms]);

  const fetchRooms = async () => {
    try {
      const res  = await fetch(`http://${window.location.hostname}:8080/api/rooms`);
      const data = await res.json();
      if (data.ok) {
        setRooms(data.rooms);
        if (onRoomsChange) onRoomsChange(data.rooms);
      }
    } catch {}
    finally { setLoadingRooms(false); }
  };

  const handleJoin = () => {
    const name = username.trim();
    if (!name || name.length < 2) { setError("Username must be at least 2 characters"); return; }
    if (!selectedRoom)             { setError("Please select a room"); return; }
    onJoin({ username: name, room: selectedRoom });
  };

  const handleRoomCreated = (roomName) => {
    setShowModal(false);
    setSelectedRoom(roomName);
    fetchRooms();
  };

  const handleDeleteRoom = async (roomName) => {
    const name = username.trim();
    if (!name) { setError("Enter your username first"); return; }
    if (!window.confirm(`Delete #${roomName}? This cannot be undone.`)) return;
    try {
      const res  = await fetch(
        `http://${window.location.hostname}:8080/api/rooms/${roomName}`,
        {
          method:  "DELETE",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({ requestingUsername: name }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete room");
      if (selectedRoom === roomName) setSelectedRoom("");
      fetchRooms();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{
      minHeight:       "100vh",
      display:         "flex",
      alignItems:      "center",
      justifyContent:  "center",
      backgroundColor: "var(--bg-subtle)",
      fontFamily:      "var(--font)",
      padding:         16,
    }}>
      <div style={{
        backgroundColor: "var(--bg)",
        borderRadius:    "var(--radius-lg)",
        padding:         36,
        width:           "100%",
        maxWidth:        400,
        border:          "1px solid var(--border)",
      }}>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontWeight: 700, fontSize: "var(--text-lg)", color: "var(--text)" }}>
            Internet In A Box
          </div>
          <div style={{ fontSize: "var(--text-xs)", color: "var(--text-light)", marginTop: 3 }}>
            Local network · no internet needed
          </div>
        </div>

        {/* Username */}
        <label style={{
          display:      "block",
          fontSize:     "var(--text-xs)",
          fontWeight:   600,
          color:        "var(--text-muted)",
          letterSpacing:"0.06em",
          textTransform:"uppercase",
          marginBottom: 6,
        }}>
          Username
        </label>
        <input
          type="text"
          value={username}
          onChange={(e) => { setUsername(e.target.value); setError(""); }}
          onKeyDown={(e) => e.key === "Enter" && handleJoin()}
          placeholder="e.g. Dinesh"
          maxLength={20}
          style={{
            display:         "block",
            width:           "100%",
            marginBottom:    24,
            padding:         "9px 12px",
            borderRadius:    "var(--radius)",
            border:          "1px solid var(--border)",
            fontSize:        "var(--text-base)",
            outline:         "none",
            boxSizing:       "border-box",
            backgroundColor: "var(--bg)",
            color:           "var(--text)",
          }}
          onFocus={(e) => e.target.style.borderColor = "var(--border-focus)"}
          onBlur={(e)  => e.target.style.borderColor = "var(--border)"}
        />

        {/* Rooms header */}
        <div style={{
          display:        "flex",
          justifyContent: "space-between",
          alignItems:     "center",
          marginBottom:   10,
        }}>
          <label style={{
            fontSize:      "var(--text-xs)",
            fontWeight:    600,
            color:         "var(--text-muted)",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}>
            Rooms
          </label>
          <button
            onClick={() => setShowModal(true)}
            style={{
              padding:         "3px 10px",
              borderRadius:    "var(--radius)",
              border:          "1px solid var(--border)",
              backgroundColor: "var(--bg)",
              color:           "var(--text-muted)",
              fontSize:        "var(--text-xs)",
              cursor:          "pointer",
              fontWeight:      500,
            }}
          >
            + New room
          </button>
        </div>

        {/* Room list */}
        <div style={{
          marginBottom: 20,
          maxHeight:    260,
          overflowY:    "auto",
          borderRadius: "var(--radius)",
          border:       "1px solid var(--border)",
          overflowY:    "auto",
          overflowX:    "hidden",
        }}>
          {loadingRooms ? (
            <div style={{
              padding:  "12px 14px",
              fontSize: "var(--text-sm)",
              color:    "var(--text-light)",
            }}>
              Loading rooms…
            </div>
          ) : (
            <RoomBrowser
              rooms={rooms}
              selectedRoom={selectedRoom}
              onSelect={(name) => { setSelectedRoom(name); setError(""); }}
              currentUsername={username.trim()}
              onDeleteRoom={handleDeleteRoom}
            />
          )}
        </div>

        {/* Last session */}
        {savedSession?.username && savedSession?.room && (
          <div style={{
            fontSize:        "var(--text-xs)",
            color:           "var(--text-muted)",
            marginBottom:    14,
            padding:         "7px 10px",
            backgroundColor: "var(--bg-subtle)",
            border:          "1px solid var(--border)",
            borderRadius:    "var(--radius)",
          }}>
            Last session: <strong>{savedSession.username}</strong> in <strong>#{savedSession.room}</strong>
          </div>
        )}

        {error && (
          <div style={{
            fontSize:        "var(--text-xs)",
            color:           "var(--danger)",
            marginBottom:    12,
            padding:         "6px 10px",
            backgroundColor: "var(--danger-bg)",
            border:          "1px solid var(--danger-border)",
            borderRadius:    "var(--radius)",
          }}>
            {error}
          </div>
        )}

        <button
          onClick={handleJoin}
          disabled={!selectedRoom || !username.trim()}
          style={{
            width:           "100%",
            padding:         "10px 0",
            borderRadius:    "var(--radius)",
            border:          "none",
            backgroundColor: !selectedRoom || !username.trim()
              ? "var(--bg-subtle)"
              : "var(--text)",
            color:           !selectedRoom || !username.trim()
              ? "var(--text-light)"
              : "#fff",
            fontWeight:      600,
            fontSize:        "var(--text-sm)",
            cursor:          !selectedRoom || !username.trim() ? "not-allowed" : "pointer",
            fontFamily:      "var(--font)",
          }}
        >
          Join room →
        </button>
      </div>

      {showModal && (
        <CreateRoomModal
          username={username.trim() || "anonymous"}
          onClose={() => setShowModal(false)}
          onCreate={handleRoomCreated}
        />
      )}
    </div>
  );
}