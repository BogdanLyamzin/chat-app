import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api.js";
import { getMe, getToken } from "../auth.js";
import { connectSocket } from "../socket.js";

export default function Chat() {
  const { userId } = useParams();
  const token = getToken();
  const me = getMe();

  const [history, setHistory] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [peer, setPeer] = useState(null);

  const socket = useMemo(() => connectSocket(token), [token]);
  const bottomRef = useRef(null);

  function scrollToBottom() {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  // load peer + history
  useEffect(() => {
    let ok = true;
    setLoading(true);
    setError("");
    setPeer(null);

    (async () => {
      try {
        const [peerData, messages] = await Promise.all([
          api(`/api/users/${userId}`, { token }),
          api(`/api/messages/with/${userId}`, { token })
        ]);
        if (!ok) return;
        setPeer(peerData);
        setHistory(messages);
      } catch (e) {
        if (ok) setError(e.message);
      } finally {
        if (ok) setLoading(false);
        setTimeout(scrollToBottom, 0);
      }
    })();

    return () => {
      ok = false;
    };
  }, [token, userId]);

  // realtime listener
  useEffect(() => {
    function onNewMessage(msg) {
      const isThisChat =
        (msg.from === me.id && msg.to === userId) || (msg.from === userId && msg.to === me.id);
      if (!isThisChat) return;

      setHistory((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
      setTimeout(scrollToBottom, 0);
    }

    socket.on("message:new", onNewMessage);
    return () => {
      socket.off("message:new", onNewMessage);
    };
  }, [socket, me?.id, userId]);

  function send() {
    const trimmed = text.trim();
    if (!trimmed) return;

    setText("");
    setError("");

    socket.emit("message:send", { to: userId, text: trimmed }, (ack) => {
      if (!ack?.ok) setError(ack?.error || "Send failed");
    });
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-65px)] max-w-4xl flex-col p-6">
      <div className="rounded-2xl border bg-white p-4 shadow-sm">
        <div className="text-sm text-gray-600">Чат с</div>
        <div className="font-semibold">
          {peer ? `${peer.username} (${peer.email})` : userId}
        </div>
      </div>

      <div className="mt-4 flex-1 overflow-auto rounded-2xl border bg-white p-4 shadow-sm">
        {loading && <div className="text-sm text-gray-600">Загрузка истории...</div>}
        {error && <div className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        <div className="space-y-3">
          {history.map((m) => {
            const mine = m.from === me.id;
            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm leading-relaxed ${
                    mine ? "bg-black text-white" : "bg-gray-100 text-gray-900"
                  }`}
                >
                  <div>{m.text}</div>
                  <div className={`mt-1 text-xs ${mine ? "text-white/70" : "text-gray-500"}`}>
                    {new Date(m.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <input
          className="flex-1 rounded-xl border bg-white p-3"
          placeholder="Сообщение..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") send();
          }}
        />
        <button className="rounded-xl bg-black px-4 py-3 text-white" onClick={send}>
          Отправить
        </button>
      </div>
    </div>
  );
}
