import type { Metadata } from "next";
import AdminChatInbox from "@/components/admin/AdminChatInbox";
import { getChatSessions } from "@/lib/db";

export const metadata: Metadata = {
  title: "Live chats | Admin",
};

export default function AdminChatsPage() {
  const sessions = getChatSessions();
  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <span className="admin-eyebrow">Support</span>
          <h2>Live chats</h2>
          <p>
            Answer customers in real time. The bot handles quick questions and
            hands off to you when someone asks for a person.
          </p>
        </div>
        <span className="admin-live-pill">
          <i /> Live updates every 3 seconds
        </span>
      </div>
      <AdminChatInbox initialSessions={sessions} />
    </div>
  );
}
