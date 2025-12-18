import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { getToken } from "../auth.js";

export default function Users() {
  const token = getToken();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ok = true;
    (async () => {
      try {
        const data = await api("/api/users", { token });
        if (ok) setUsers(data);
      } catch (e) {
        if (ok) setError(e.message);
      } finally {
        if (ok) setLoading(false);
      }
    })();
    return () => {
      ok = false;
    };
  }, [token]);

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="text-xl font-semibold">Пользователи</h1>
      <p className="mt-1 text-sm text-gray-600">Нажми на пользователя, чтобы открыть чат</p>

      {loading && <div className="mt-6 text-sm text-gray-600">Загрузка...</div>}
      {error && <div className="mt-6 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      <div className="mt-4 grid gap-3">
        {users.map((u) => (
          <Link
            key={u.id}
            to={`/chat/${u.id}`}
            className="rounded-2xl border bg-white p-4 shadow-sm hover:bg-gray-50"
          >
            <div className="font-medium">{u.username}</div>
            <div className="text-sm text-gray-600">{u.email}</div>
          </Link>
        ))}

        {!loading && !error && users.length === 0 && (
          <div className="mt-6 text-sm text-gray-600">Пока нет других пользователей.</div>
        )}
      </div>
    </div>
  );
}
