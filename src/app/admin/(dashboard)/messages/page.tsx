"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  Mail,
  MailOpen,
  Reply,
  Search,
  Trash2,
} from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { formatRelativeDate } from "@/lib/utils";

interface MsgRow {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function AdminMessagesPage() {
  const { notify } = useToast();
  const router = useRouter();
  const [messages, setMessages] = useState<MsgRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "UNREAD" | "READ">("ALL");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<MsgRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/messages");
      const j = (await res.json()) as { messages?: MsgRow[] };
      const list = j.messages || [];
      setMessages(list);
      setSelected((prev) => (prev ? list.find((m) => m.id === prev.id) || null : list[0] || null));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggleRead(m: MsgRow, nextState: boolean) {
    const res = await fetch(`/api/admin/messages/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead: nextState }),
    });
    if (res.ok) {
      notify({
        title: nextState ? "Marked as read" : "Marked as unread",
        kind: "success",
      });
      await load();
      router.refresh();
    }
  }

  async function remove(m: MsgRow) {
    if (!window.confirm(`Delete message from "${m.name}"?`)) return;
    const res = await fetch(`/api/admin/messages/${m.id}`, { method: "DELETE" });
    if (res.ok) {
      notify({ title: "Message deleted", kind: "info" });
      await load();
      router.refresh();
    }
  }

  const visible = messages.filter((m) => {
    if (filter === "UNREAD" && m.isRead) return false;
    if (filter === "READ" && !m.isRead) return false;
    const q = query.trim().toLowerCase();
    return (
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q)
    );
  });

  const unreadCount = messages.filter((m) => !m.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#171126]">
            Contact Messages Inbox
          </h1>
          <p className="text-sm text-[#171126]/65">
            {unreadCount} unread · {messages.length} total submission(s) saved in PostgreSQL.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8B5CF6]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search inbox..."
            className="w-full rounded-full border border-[#E6D9FF] bg-[#FFFFFF] py-2 pl-10 pr-4 text-sm focus:border-[#8B5CF6] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex gap-2">
        {(["ALL", "UNREAD", "READ"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${
              filter === f
                ? "bg-[#24113F] text-[#FFFFFF]"
                : "bg-[#FFFFFF] border border-[#E6D9FF] text-[#171126]/75"
            }`}
          >
            {f === "ALL"
              ? `All (${messages.length})`
              : f === "UNREAD"
              ? `Unread (${unreadCount})`
              : `Read (${messages.length - unreadCount})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-12 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#8B5CF6]" />
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] p-12 text-center">
          <Mail className="mx-auto h-9 w-9 text-[#8B5CF6] mb-3" />
          <p className="font-display text-lg font-bold text-[#24113F]">
            No messages found
          </p>
          <p className="text-sm text-[#171126]/60 mt-1">
            Submit the contact form on the public site to test real inbox persistence.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* List */}
          <div className="lg:col-span-5 space-y-2.5 max-h-[68vh] overflow-y-auto pr-1">
            {visible.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelected(m)}
                className={`w-full text-left rounded-2xl border p-4 transition cursor-pointer ${
                  selected?.id === m.id
                    ? "border-[#5B21B6] bg-[#F3EEFF] shadow-sm"
                    : m.isRead
                    ? "border-[#E6D9FF] bg-[#FFFFFF] hover:border-[#8B5CF6]"
                    : "border-[#8B5CF6]/50 bg-[#F3EEFF]/50 hover:border-[#5B21B6]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-[#171126] truncate flex items-center gap-2">
                    {!m.isRead && (
                      <span className="h-2 w-2 rounded-full bg-[#5B21B6] shrink-0" />
                    )}
                    {m.name}
                  </span>
                  <span className="text-[11px] text-[#171126]/50 shrink-0">
                    {formatRelativeDate(m.createdAt)}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#5B21B6] truncate mt-0.5">
                  {m.subject}
                </p>
                <p className="text-xs text-[#171126]/65 line-clamp-2 mt-1">
                  {m.message}
                </p>
              </button>
            ))}
          </div>

          {/* Reader */}
          <div className="lg:col-span-7">
            {selected ? (
              <div className="rounded-3xl border border-[#E6D9FF] bg-[#FFFFFF] p-6 sm:p-8 shadow-sm space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E6D9FF] pb-5">
                  <div>
                    <span className="rounded-full bg-[#E6D9FF] px-3 py-0.5 text-[10px] font-bold uppercase text-[#5B21B6]">
                      {selected.isRead ? "Read" : "Unread"}
                    </span>
                    <h2 className="font-display text-xl font-extrabold text-[#171126] mt-2">
                      {selected.subject}
                    </h2>
                    <p className="text-sm text-[#5B21B6] font-medium mt-0.5">
                      {selected.name} &lt;{selected.email}&gt;
                    </p>
                    <p className="text-xs text-[#171126]/50 mt-1">
                      Received {formatRelativeDate(selected.createdAt)}
                    </p>
                  </div>
                </div>

                <p className="text-[15px] leading-relaxed text-[#171126]/85 whitespace-pre-line min-h-[120px]">
                  {selected.message}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E6D9FF]">
                  <a
                    href={`mailto:${selected.email}?subject=${encodeURIComponent(
                      `Re: ${selected.subject}`
                    )}`}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5B21B6] to-[#8B5CF6] px-5 py-2.5 text-xs font-semibold text-[#FFFFFF]"
                  >
                    <Reply className="h-3.5 w-3.5" />
                    Reply via Email
                  </a>
                  <button
                    type="button"
                    onClick={() => void toggleRead(selected, !selected.isRead)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#F3EEFF] border border-[#E6D9FF] px-5 py-2.5 text-xs font-semibold text-[#5B21B6] hover:bg-[#E6D9FF] cursor-pointer"
                  >
                    {selected.isRead ? (
                      <>
                        <MailOpen className="h-3.5 w-3.5" />
                        Mark Unread
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Read
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => void remove(selected)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] border border-[#E6D9FF] px-4 py-2.5 text-xs font-semibold text-[#24113F] hover:bg-[#24113F] hover:text-[#FFFFFF] transition cursor-pointer ml-auto"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
