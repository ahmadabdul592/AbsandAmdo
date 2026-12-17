"use client";

import { ChatIcon } from "./icons";

export default function OpenChatButton({
  label = "Chat with our concierge",
  light = false,
}: {
  label?: string;
  light?: boolean;
}) {
  return (
    <button
      type="button"
      className={`btn ${light ? "btn--outline-light" : "btn--gold"} btn--lg`}
      onClick={() => window.dispatchEvent(new Event("amdo:open-chat"))}
    >
      <ChatIcon size={18} /> {label}
    </button>
  );
}
