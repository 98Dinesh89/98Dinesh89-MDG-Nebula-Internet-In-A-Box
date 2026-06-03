import { useState } from "react";

const REASONS = [
  "Spamming messages",
  "Sharing inappropriate content",
  "Harassment",
  "Sharing harmful files",
  "Other",
];

export default function ReportModal({ reportedUser, currentUser, room, onClose }) {
  const [reason,  setReason]  = useState("");
  const [custom,  setCustom]  = useState("");
  const [loading, setLoading] = useState(false);
  const [done,    setDone]    = useState(false);
  const [error,   setError]   = useState("");

  const handleSubmit = async () => {
    const finalReason = reason === "Other" ? custom.trim() : reason;
    if (!finalReason) { setError("Please select or enter a reason"); return; }

    setLoading(true);
    setError("");

    try {
      const res  = await fetch(
        `http://${window.location.hostname}:8080/api/report`,
        {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({
            reporterUsername: currentUser,
            reportedUsername: reportedUser,
            room,
            reason: finalReason,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Report failed");
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position:        "fixed",
        inset:           0,
        backgroundColor: "rgba(0,0,0,0.3)",
        display:         "flex",
        alignItems:      "center",
        justifyContent:  "center",
        zIndex:          100,
        fontFamily:      "'DM Mono', 'Fira Mono', 'Consolas', monospace",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "#fff",
          borderRadius:    10,
          padding:         28,
          width:           320,
          border:          "1px solid #e5e7eb",
        }}
      >
        {done ? (
          // Success state
          <div style={{ textAlign: "center", padding: "8px 0" }}>
            <div style={{ fontSize: 24, marginBottom: 10 }}>✓</div>
            <div style={{ fontWeight: 700, fontSize: 14, color: "#111827", marginBottom: 6 }}>
              Report submitted
            </div>
            <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 20 }}>
              Thank you. The report has been recorded.
            </div>
            <button
              onClick={onClose}
              style={{
                padding:         "8px 20px",
                borderRadius:    6,
                border:          "1px solid #e5e7eb",
                backgroundColor: "#fff",
                fontSize:        13,
                cursor:          "pointer",
                fontFamily:      "inherit",
              }}
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <div style={{ fontWeight: 700, fontSize: 14, color: "#111827", marginBottom: 4 }}>
              Report {reportedUser}
            </div>
            <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 18 }}>
              Reports are stored and reviewed by room admins.
            </div>

            <div style={{ fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 8 }}>
              REASON
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
              {REASONS.map((r) => (
                <label
                  key={r}
                  style={{
                    display:         "flex",
                    alignItems:      "center",
                    gap:             8,
                    fontSize:        13,
                    color:           "#374151",
                    cursor:          "pointer",
                    padding:         "6px 10px",
                    borderRadius:    6,
                    border:          reason === r ? "1.5px solid #4338ca" : "1px solid #e5e7eb",
                    backgroundColor: reason === r ? "#eff6ff" : "#fff",
                  }}
                >
                  <input
                    type="radio"
                    name="reason"
                    value={r}
                    checked={reason === r}
                    onChange={() => { setReason(r); setError(""); }}
                    style={{ accentColor: "#4338ca" }}
                  />
                  {r}
                </label>
              ))}
            </div>

            {reason === "Other" && (
              <textarea
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                placeholder="Describe the issue..."
                rows={3}
                style={{
                  width:        "100%",
                  padding:      "8px 10px",
                  borderRadius: 6,
                  border:       "1px solid #d1d5db",
                  fontSize:     12,
                  fontFamily:   "inherit",
                  outline:      "none",
                  resize:       "vertical",
                  boxSizing:    "border-box",
                  marginBottom: 12,
                  color:        "#111827",
                }}
              />
            )}

            {error && (
              <div style={{ fontSize: 12, color: "#dc2626", marginBottom: 10 }}>
                {error}
              </div>
            )}

            <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
              <button
                onClick={onClose}
                style={{
                  flex:            1,
                  padding:         "8px 0",
                  borderRadius:    6,
                  border:          "1px solid #e5e7eb",
                  backgroundColor: "#fff",
                  color:           "#6b7280",
                  fontSize:        13,
                  cursor:          "pointer",
                  fontFamily:      "inherit",
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading || !reason}
                style={{
                  flex:            1,
                  padding:         "8px 0",
                  borderRadius:    6,
                  border:          "none",
                  backgroundColor: loading || !reason ? "#f3f4f6" : "#dc2626",
                  color:           loading || !reason ? "#9ca3af" : "#fff",
                  fontSize:        13,
                  fontWeight:      600,
                  cursor:          loading || !reason ? "not-allowed" : "pointer",
                  fontFamily:      "inherit",
                }}
              >
                {loading ? "Sending…" : "Submit report"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}