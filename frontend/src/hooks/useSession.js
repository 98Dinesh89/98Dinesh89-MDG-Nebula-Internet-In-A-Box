import { useState } from "react";

const SESSION_KEY = "iiab_session";

export function useSession() {
  const saved = (() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  })();

  const [session, setSessionState] = useState(saved);

  const saveSession = ({ username, room }) => {
    const s = { username, room };
    localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    setSessionState(s);
  };


  const clearSession = () => {
    const current = (() => {
      try {
        const raw = localStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    })();

  
    const updated = { username: current?.username ?? "", room: null };
    localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
    setSessionState(updated);
  };

  return { session, saveSession, clearSession };
}