import { useState } from "react";

const STORAGE_KEY = "iiab_hidden_users";

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function save(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

export function useHiddenUsers() {
  const [hiddenUsers, setHiddenUsers] = useState(load);

  const hideUser = (username) => {
    setHiddenUsers((prev) => {
      if (prev.includes(username)) return prev;
      const next = [...prev, username];
      save(next);
      return next;
    });
  };

  const unhideUser = (username) => {
    setHiddenUsers((prev) => {
      const next = prev.filter((u) => u !== username);
      save(next);
      return next;
    });
  };

  const isHidden = (username) => hiddenUsers.includes(username);

  return { hiddenUsers, hideUser, unhideUser, isHidden };
}