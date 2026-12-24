"use client";

import { createContext, useContext, useLayoutEffect, useState } from "react";
import { DEFAULT_LOOK, LOOKS, STORAGE_KEY } from "./looks";

const LookContext = createContext({ look: DEFAULT_LOOK, setLook: () => {} });

export const useLook = () => useContext(LookContext);

export function LookProvider({ children }) {
  const [look, setLookState] = useState(DEFAULT_LOOK);

  // The server always renders the default look. LookScript has already put the
  // saved one on <html>, so switch to it before the first visible paint.
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (LOOKS.some((l) => l.id === root.dataset.look)) {
      setLookState(root.dataset.look);
    }
    delete root.dataset.lookPending;
  }, []);

  const setLook = (next) => {
    document.documentElement.dataset.look = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the choice then lasts until the page reloads
    }
    setLookState(next);
  };

  return (
    <LookContext.Provider value={{ look, setLook }}>
      {children}
    </LookContext.Provider>
  );
}

export function LookSwitch({ github, huggingface, vscode }) {
  const { look } = useLook();
  return { github, huggingface, vscode }[look];
}
