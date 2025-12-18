import { io } from "socket.io-client";
import { API_URL } from "./api";

let socket;

export function connectSocket(token) {
  if (socket) return socket;
  socket = io(API_URL, {
    autoConnect: true,
    auth: { token }
  });
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = undefined;
  }
}
