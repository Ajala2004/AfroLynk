// src/types/next.d.ts
import { Server as SocketServer } from "socket.io";
import { NextApiResponse } from "next";

export type NextApiResponseServerIO = NextApiResponse & {
  socket: {
    server: {
      io?: SocketServer;
    }
  }
};

//delete