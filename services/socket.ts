import { io, Socket } from "socket.io-client";
let socket: Socket | null = null;
export const getSocket = () => {
  if (!socket) {
    socket = io("ws://10.0.2.2:8000", { transports: ["websocket"], autoConnect: false });
  }
  return socket;
};
