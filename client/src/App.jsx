import React from "react";
import { Navigate, Route, Routes, Link, useNavigate } from "react-router-dom";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import Users from "./pages/Users.jsx";
import Chat from "./pages/Chat.jsx";
import { clearAuth, getMe, getToken } from "./auth.js";
import { disconnectSocket } from "./socket.js";

function PrivateRoute({ children }) {
  const token = getToken();
  return token ? children : <Navigate to="/login" replace />;
}

function Topbar() {
  const me = getMe();
  const nav = useNavigate();
  return (
    <div className="border-b bg-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between p-4">
        <Link to="/users" className="font-semibold">Chat</Link>
        <div className="flex items-center gap-3">
          {me && <div className="text-sm text-gray-600">{me.username}</div>}
          {me && (
            <button
              className="rounded-lg border px-3 py-1 text-sm hover:bg-gray-50"
              onClick={() => {
                clearAuth();
                disconnectSocket();
                nav("/login");
              }}
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const token = getToken();
  return (
    <div className="min-h-full bg-gray-50">
      {token && <Topbar />}
      <Routes>
        <Route path="/" element={<Navigate to={token ? "/users" : "/login"} replace />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/users"
          element={
            <PrivateRoute>
              <Users />
            </PrivateRoute>
          }
        />
        <Route
          path="/chat/:userId"
          element={
            <PrivateRoute>
              <Chat />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}
