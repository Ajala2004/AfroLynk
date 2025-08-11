// pages/api/socketio.ts
import { NextApiRequest } from "next";
import { NextApiResponseServerIO } from "../../types/next";
import { Server as IOServer } from "socket.io";

export default function handler(req: NextApiRequest, res: NextApiResponseServerIO) {
  if (res.socket.server.io) {
    res.end();
    return;
  }

  const io = new IOServer(res.socket.server as any, {
    path: "/api/socketio",
    cors: { origin: "*" },
  });

  res.socket.server.io = io;
  // set global reference so other API routes can emit
  (global as any).io = io;

  io.on("connection", (socket) => {
    socket.on("joinEvent", ({ eventId }: { eventId: string }) => {
      socket.join(String(eventId));
    });
  });

  console.log("Socket.io server initialized");
  res.end();
}
