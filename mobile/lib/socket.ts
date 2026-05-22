import { io, Socket } from 'socket.io-client';
import { WS_BASE } from './config';
import { RealtimeEvent } from './types';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(WS_BASE, { transports: ['websocket'] });
  }
  return socket;
}

export function joinBoard(boardId: string) {
  getSocket().emit('joinBoard', boardId);
}

export function leaveBoard(boardId: string) {
  getSocket().emit('leaveBoard', boardId);
}

export function onBoardEvent(handler: (event: RealtimeEvent) => void) {
  const client = getSocket();
  client.on('board:event', handler);
  client.on('global:event', handler);
  return () => {
    client.off('board:event', handler);
    client.off('global:event', handler);
  };
}
