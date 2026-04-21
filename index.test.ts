import { describe, test, expect } from '@jest/globals';
import {WebSocket} from "ws";

const BACKEND_URL = "ws://localhost:8081"

describe("Chat application", () => {

  test("Message sent from room1 reaches another participant", async () => {

    const ws1 = new WebSocket(BACKEND_URL);
    const ws2 = new WebSocket(BACKEND_URL);

    await new Promise<void>((resolve) => {
      let count = 0;

      ws1.onopen = () => {
        count++;
        if (count === 2) resolve();
      };

      ws2.onopen = () => {
        count++;
        if (count === 2) resolve();
      };
    });

    ws1.send(JSON.stringify({
      type: "join-room",
      room: "Room1"
    }));

    ws2.send(JSON.stringify({
      type: "join-room",
      room: "Room1"
    }));

    await new Promise(r => setTimeout(r, 100))

    await new Promise<void>((resolve) => {

      ws2.onmessage = ({ data }) => {

        const parseData = JSON.parse(data.toString());

        expect(parseData.type).toBe("chat");
        expect(parseData.message).toBe("hi there");

        resolve();
      };

      ws1.send(JSON.stringify({
        type: "chat",
        room: "Room1",
        message: "hi there"
      }));

    });

  });

});