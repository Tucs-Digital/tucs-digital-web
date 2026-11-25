"use client";

import { createContext, useContext } from "react";

export const EditorFeedback = createContext<{
  unsaved: boolean; setUnsaved: (value: boolean) => void; notify: (message: string) => void;
}>({
  unsaved: false,
  setUnsaved: () => {},
  notify: () => {},
});

export function useEditorFeedback() {
  return useContext(EditorFeedback);
}
