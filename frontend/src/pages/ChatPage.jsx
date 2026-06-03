import { useState, useEffect }  from "react";
import { useWebSocket }         from "../hooks/useWebSocket";
import { useHiddenUsers }       from "../hooks/useHiddenUsers";
import { useIsMobile }          from "../hooks/useIsMobile";
import ChatWindow               from "../components/ChatWindow";
import MessageInput             from "../components/MessageInput";
import StatusBadge              from "../components/StatusBadge";
import UserList                 from "../components/UserList";
import FileUpload               from "../components/FileUpload";
import SearchBar                from "../components/SearchBar";
import SearchResults            from "../components/SearchResults";
import ReportModal              from "../components/ReportModal";
import HiddenUsersPanel         from "../components/HiddenUsersPanel";

export default function ChatPage({ username, room, onLeave, onRoomEvent }) {
  const { messages, status, users, send, roomEvents } = useWebSocket(username, room);
  const { hiddenUsers, hideUser, unhideUser, isHidden } = useHiddenUsers();
  const isMobile = useIsMobile();

  const [searchResults,   setSearchResults]   = useState(null);
  const [searchQuery,     setSearchQuery]     = useState("");
  const [searching,       setSearching]       = useState(false);
  const [searchError,     setSearchError]     = useState("");
  const [kicked,          setKicked]          = useState(false);
  const [reportTarget,    setReportTarget]    = useState(null);
  const [showHiddenPanel, setShowHiddenPanel] = useState(false);
  const [showUserList,    setShowUserList]    = useState(false); // mobile: toggle
  const [roomInfo,        setRoomInfo]        = useState(null);

  const isConnected = status === "connected";

  useEffect(() => {
    fetch(`http://${window.location.hostname}:8080/api/rooms`)
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) {
          const found = data.rooms.find((r) => r.name === room);
          if (found) setRoomInfo(found);
        }
      })
      .catch(() => {});
  }, [room]);

  useEffect(() => {
    if (!roomEvents) return;
    if (roomEvents.type === "room_deleted" && roomEvents.name === room) {
      setKicked(true);
    }
    if (onRoomEvent) onRoomEvent(roomEvents);
  }, [roomEvents]);

  const handleSearch = async (query) => {
    setSearching(true);
    setSearchError("");
    setSearchQuery(query);
    try {
      const res  = await fetch(
        `http://${window.location.hostname}:8080/api/search`,
        {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({ query, room, limit: 5 }),
        }
      );
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Search failed");
      setSearchResults(data.results);
    } catch (err) {
      setSearchError(
        err.message.includes("fetch") ? "Search service unreachable" : err.message
      );
    } finally {
      setSearching(false);
    }
  };

  const handleCloseSearch = () => {
    setSearchResults(null);
    setSearchQuery("");
    setSearchError("");
  };

  return (
    <div style={{
      display:         "flex",
      flexDirection:   "column",
      height:          "100vh",
      maxWidth:        980,
      margin:          "0 auto",
      fontFamily:      "var(--font)",
      backgroundColor: "var(--bg)",
      overflow:        "hidden",
    }}>

      {/* ── Header ───────────────────────────────────────────────── */}
      <div style={{
        display:         "flex",
        justifyContent:  "space-between",
        alignItems:      "center",
        padding:         "0 14px",
        height:          isMobile ? 48 : 52,
        borderBottom:    "1px solid var(--border)",
        backgroundColor: "var(--bg)",
        flexShrink:      0,
        gap:             8,
        minWidth:        0,   // allow flex children to shrink
      }}>

        {/* Left: room name + owner — truncates gracefully */}
        <div style={{
          display:    "flex",
          alignItems: "baseline",
          gap:        8,
          minWidth:   0,
          flex:       1,
          overflow:   "hidden",
        }}>
          <div style={{
            fontWeight:   700,
            fontSize:     "var(--text-md)",
            color:        "var(--text)",
            whiteSpace:   "nowrap",
            overflow:     "hidden",
            textOverflow: "ellipsis",
            flexShrink:   0,
          }}>
            #{room}
          </div>

          {/* Owner badge — hide on very small screens to save space */}
          {!isMobile && roomInfo?.creatorUsername &&
           roomInfo.creatorUsername !== "system" && (
            <div style={{
              fontSize:        "var(--text-xs)",
              color:           "var(--text-light)",
              padding:         "1px 7px",
              border:          "1px solid var(--border)",
              borderRadius:    "var(--radius-sm)",
              backgroundColor: "var(--bg-subtle)",
              whiteSpace:      "nowrap",
              flexShrink:      0,
            }}>
              by {roomInfo.creatorUsername}
            </div>
          )}

          {/* Username — hide on mobile, visible in user list */}
          {!isMobile && (
            <div style={{
              fontSize:  "var(--text-xs)",
              color:     "var(--text-light)",
              whiteSpace:"nowrap",
              flexShrink: 0,
            }}>
              {username}
            </div>
          )}
        </div>

        {/* Right: controls */}
        <div style={{
          display:    "flex",
          alignItems: "center",
          gap:        8,
          flexShrink: 0,
        }}>
          <StatusBadge status={status} />

          {/* On mobile: show user count button that opens user list panel */}
          {isMobile && (
            <button
              onClick={() => setShowUserList(true)}
              style={{
                padding:         "4px 9px",
                borderRadius:    "var(--radius)",
                border:          "1px solid var(--border)",
                backgroundColor: "var(--bg-subtle)",
                color:           "var(--text-muted)",
                fontSize:        "var(--text-xs)",
                cursor:          "pointer",
              }}
            >
              {users.length} online
            </button>
          )}

          {hiddenUsers.length > 0 && (
            <button
              onClick={() => setShowHiddenPanel(true)}
              style={{
                padding:         "4px 9px",
                borderRadius:    "var(--radius)",
                border:          "1px solid var(--border)",
                backgroundColor: "var(--bg-subtle)",
                color:           "var(--text-muted)",
                fontSize:        "var(--text-xs)",
                cursor:          "pointer",
              }}
            >
              {isMobile ? `H(${hiddenUsers.length})` : `Hidden (${hiddenUsers.length})`}
            </button>
          )}

          <button
            onClick={onLeave}
            style={{
              padding:         "5px 12px",
              borderRadius:    "var(--radius)",
              border:          "1px solid var(--border)",
              backgroundColor: "var(--bg)",
              color:           "var(--text-muted)",
              fontSize:        "var(--text-sm)",
              cursor:          "pointer",
              whiteSpace:      "nowrap",
            }}
          >
            Leave
          </button>
        </div>
      </div>

      {/* ── Body ─────────────────────────────────────────────────── */}
      <div style={{
        display:  "flex",
        flex:     1,
        overflow: "hidden",
        position: "relative",
      }}>
        {/* Main chat column */}
        <div style={{
          display:       "flex",
          flexDirection: "column",
          flex:          1,
          overflow:      "hidden",
          minWidth:      0,
        }}>
          <SearchBar onSearch={handleSearch} loading={searching} />

          {searchError && (
            <div style={{
              padding:         "7px 14px",
              fontSize:        "var(--text-xs)",
              color:           "var(--danger)",
              backgroundColor: "var(--danger-bg)",
              borderBottom:    "1px solid var(--danger-border)",
              flexShrink:      0,
            }}>
              {searchError}
            </div>
          )}

          <ChatWindow
            messages={messages}
            currentUser={username}
            isHidden={isHidden}
          />
          <FileUpload username={username} room={room} disabled={!isConnected} />
          <MessageInput send={send} disabled={!isConnected} />

          {searchResults !== null && (
            <SearchResults
              results={searchResults}
              query={searchQuery}
              onClose={handleCloseSearch}
            />
          )}
        </div>

        {/* UserList — sidebar on desktop, hidden on mobile
            (shown via the "N online" button as a modal instead) */}
        {!isMobile && (
          <UserList
            users={users}
            currentUser={username}
            onHideUser={hideUser}
            onReportUser={(u) => setReportTarget(u)}
          />
        )}

        {/* Kicked overlay */}
        {kicked && (
          <div style={{
            position:        "absolute",
            inset:           0,
            backgroundColor: "rgba(255,255,255,0.97)",
            display:         "flex",
            flexDirection:   "column",
            alignItems:      "center",
            justifyContent:  "center",
            zIndex:          20,
            gap:             14,
            padding:         20,
          }}>
            <div style={{
              fontSize:        "var(--text-sm)",
              fontWeight:      600,
              color:           "var(--text-muted)",
              letterSpacing:   "0.05em",
              textTransform:   "uppercase",
              border:          "1px solid var(--border)",
              padding:         "4px 12px",
              borderRadius:    "var(--radius)",
              backgroundColor: "var(--bg-subtle)",
            }}>
              Room deleted
            </div>
            <div style={{
              fontWeight: 700,
              fontSize:   "var(--text-lg)",
              color:      "var(--text)",
              textAlign:  "center",
            }}>
              #{room} no longer exists
            </div>
            <div style={{
              fontSize:   "var(--text-sm)",
              color:      "var(--text-muted)",
              textAlign:  "center",
              maxWidth:   260,
              lineHeight: 1.6,
            }}>
              Return to the lobby to join another room.
            </div>
            <button
              onClick={onLeave}
              style={{
                marginTop:       8,
                padding:         "9px 24px",
                borderRadius:    "var(--radius)",
                border:          "none",
                backgroundColor: "var(--text)",
                color:           "#fff",
                fontSize:        "var(--text-sm)",
                fontWeight:      600,
                cursor:          "pointer",
              }}
            >
              Back to lobby →
            </button>
          </div>
        )}
      </div>

      {/* ── Mobile user list panel (slides in as modal) ──────────── */}
      {isMobile && showUserList && (
        <div
          onClick={() => setShowUserList(false)}
          style={{
            position:        "fixed",
            inset:           0,
            backgroundColor: "rgba(0,0,0,0.3)",
            zIndex:          50,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position:        "absolute",
              top:             0,
              right:           0,
              bottom:          0,
              width:           220,
              backgroundColor: "var(--bg)",
              borderLeft:      "1px solid var(--border)",
              display:         "flex",
              flexDirection:   "column",
            }}
          >
            <div style={{
              padding:      "14px 14px 10px",
              borderBottom: "1px solid var(--border)",
              display:      "flex",
              justifyContent: "space-between",
              alignItems:   "center",
            }}>
              <span style={{
                fontSize:   "var(--text-xs)",
                fontWeight: 600,
                color:      "var(--text-muted)",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
              }}>
                Online · {users.length}
              </span>
              <button
                onClick={() => setShowUserList(false)}
                style={{
                  border:          "none",
                  backgroundColor: "transparent",
                  color:           "var(--text-muted)",
                  fontSize:        18,
                  cursor:          "pointer",
                  lineHeight:      1,
                  padding:         "0 4px",
                }}
              >
                ×
              </button>
            </div>
            <div style={{ flex: 1, overflowY: "auto" }}>
              <UserList
                users={users}
                currentUser={username}
                onHideUser={(u) => { hideUser(u); setShowUserList(false); }}
                onReportUser={(u) => { setReportTarget(u); setShowUserList(false); }}
              />
            </div>
          </div>
        </div>
      )}

      {/* ── Modals ───────────────────────────────────────────────── */}
      {reportTarget && (
        <ReportModal
          reportedUser={reportTarget}
          currentUser={username}
          room={room}
          onClose={() => setReportTarget(null)}
        />
      )}

      {showHiddenPanel && (
        <HiddenUsersPanel
          hiddenUsers={hiddenUsers}
          onUnhide={unhideUser}
          onClose={() => setShowHiddenPanel(false)}
        />
      )}
    </div>
  );
}