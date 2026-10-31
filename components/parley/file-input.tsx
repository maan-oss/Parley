"use client";

import { useRef } from "react";

// A hidden file input and a way to open it: the photo, video and document pickers across the app. Kept on its own so a
// screen that only picks files doesn't load the pickers module (pickers.tsx re-exports it).
export function useFileInput(accept: string, multiple: boolean, onFiles: (files: FileList) => void) {
  const ref = useRef<HTMLInputElement>(null);
  const input = (
    <input
      ref={ref}
      type="file"
      accept={accept}
      multiple={multiple}
      className="hidden"
      onChange={(e) => {
        if (e.target.files?.length) onFiles(e.target.files);
        e.target.value = "";
      }}
    />
  );
  return { input, open: () => ref.current?.click() };
}
