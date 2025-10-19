// socketSingleton.ts
import { io, Socket } from 'socket.io-client';

let singleton: Socket | null = null;

export const getSocket = (url: string, withCredentials = true): Socket => {
  if (!singleton) {
    singleton = io(url, { withCredentials });
  }
  return singleton;
};
