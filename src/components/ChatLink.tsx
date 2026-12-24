"use client";

import type { ReactNode } from "react";

/** Opens the studio's own assistant, the one piece of work the page can run. */
export default function ChatLink({
  className,
  children,
  ask,
}: {
  className?: string;
  children: ReactNode;
  ask?: string;
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={() =>
        window.dispatchEvent(
          new CustomEvent("open-chat-widget", ask ? { detail: { ask } } : undefined)
        )
      }
    >
      {children}
    </button>
  );
}
