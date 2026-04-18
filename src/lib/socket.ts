import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:5000";

/**
 * Singleton Socket.io client instance.
 * For production, the URL might come from an environment variable.
 */
export const socket = io(SOCKET_URL, {
  autoConnect: true,
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});
