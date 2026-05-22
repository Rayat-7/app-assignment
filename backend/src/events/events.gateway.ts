import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

export type RealtimeEvent =
  | { type: 'board.updated'; boardId: string }
  | { type: 'card.created'; boardId: string; cardId: string }
  | { type: 'card.updated'; boardId: string; cardId: string }
  | { type: 'card.moved'; boardId: string; cardId: string }
  | { type: 'card.deleted'; boardId: string; cardId: string }
  | { type: 'comment.created'; boardId: string; cardId: string }
  | { type: 'activity.created'; boardId: string };

@WebSocketGateway({
  cors: { origin: '*' },
})
export class EventsGateway {
  @WebSocketServer()
  server: Server;

  emitBoardEvent(boardId: string, event: RealtimeEvent) {
    this.server.to(`board:${boardId}`).emit('board:event', event);
    this.server.emit('global:event', event);
  }

  @SubscribeMessage('joinBoard')
  handleJoinBoard(
    @MessageBody() boardId: string,
    @ConnectedSocket() client: Socket,
  ) {
    client.join(`board:${boardId}`);
    return { joined: boardId };
  }

  @SubscribeMessage('leaveBoard')
  handleLeaveBoard(
    @MessageBody() boardId: string,
    @ConnectedSocket() client: Socket,
  ) {
    client.leave(`board:${boardId}`);
    return { left: boardId };
  }
}
