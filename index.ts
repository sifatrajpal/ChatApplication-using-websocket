import { WebSocketServer, WebSocket } from "ws";

const wss = new WebSocketServer({ port: 8081 });

const BACKEND_URL = "ws://localhost:3001";
const relayerSocket = new WebSocket(BACKEND_URL);

interface Room {
  socket: WebSocket[];
}

const rooms: Record<string, Room> = {};

type typeString =
  | { type: "join-room"; room: string }
  | { type: "chat"; room: string; message: string };

relayerSocket.on("message", (data) => {
  const parsed = JSON.parse(data.toString());
  const room = parsed.room;



  console.log("The control reached near ther user-ws when realyer send the data. ");
  
  if (rooms[room]) {
    rooms[room].socket.forEach((socket) => {
      socket.send(data);
    });
  }
});

wss.on("connection", (ws) => {
  ws.on("error", console.error);

  ws.on("message", (data: Buffer) => {
    const parsed: typeString = JSON.parse(data.toString());

    if (parsed.type === "join-room") {
      const room = parsed.room;

      if (!rooms[room]) {
        rooms[room] = { socket: [] };
      }

      rooms[room].socket.push(ws);
    }
    if (parsed.type == "chat") {


        console.log("The control reached here near the chat in websocket  ");
        

      relayerSocket.send(data.toString());
    }
  });
});