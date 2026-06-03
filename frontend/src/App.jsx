import { useState }   from "react";
import { useSession } from "./hooks/useSession";
import LobbyPage      from "./pages/LobbyPage";
import ChatPage       from "./pages/ChatPage";

export default function App() {
  const { session, saveSession, clearSession } = useSession();
  const [joined, setJoined] = useState(!!(session?.username && session?.room));

  // liveRooms: updated by room_created / room_deleted WebSocket events
  // so LobbyPage always has a fresh list without polling
  const [liveRooms, setLiveRooms] = useState(null);

  const handleJoin = ({ username, room }) => {
    saveSession({ username, room });
    setJoined(true);
  };

  const handleLeave = () => {
    clearSession();
    setJoined(false);
  };

  // Called by ChatPage when it receives a room_created or room_deleted event
  const handleRoomEvent = (event) => {
    if (!liveRooms) return;

    if (event.type === "room_created") {
      setLiveRooms((prev) => [
        ...(prev ?? []),
        {
          name:            event.name,
          creatorUsername: event.creatorUsername,
          online:          0,
          createdAt:       event.createdAt,
        },
      ]);
    }

    if (event.type === "room_deleted") {
      setLiveRooms((prev) => (prev ?? []).filter((r) => r.name !== event.name));
    }
  };

  if (!joined || !session?.room) {
    return (
      <LobbyPage
        onJoin={handleJoin}
        savedSession={session}
        liveRooms={liveRooms}
        onRoomsChange={setLiveRooms}
      />
    );
  }

  return (
    <ChatPage
      username={session.username}
      room={session.room}
      onLeave={handleLeave}
      onRoomEvent={handleRoomEvent}
    />
  );
}