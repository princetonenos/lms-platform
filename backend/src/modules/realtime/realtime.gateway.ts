import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
  namespace: '/realtime',
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(RealtimeGateway.name);

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token || client.handshake.headers.authorization?.split(' ')[1];
      if (!token) {
        client.disconnect();
        return;
      }

      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.getOrThrow<string>('jwt.secret'),
      });

      client.data.userId = payload.sub;
      client.data.tenantId = payload.tenantId;

      // Join tenant room
      if (payload.tenantId) {
        client.join(`tenant:${payload.tenantId}`);
      }

      // Join user room for private notifications
      client.join(`user:${payload.sub}`);

      this.logger.log(`Client connected: ${client.id} (user: ${payload.sub})`);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  private canAccessRoom(client: Socket, room: string): boolean {
    const userId = client.data.userId as string;
    const tenantId = client.data.tenantId as string | undefined;
    // Allow user-private rooms and tenant rooms the client belongs to
    if (room === `user:${userId}`) return true;
    if (tenantId && room.startsWith(`tenant:${tenantId}`)) return true;
    // Allow rooms the socket already belongs to
    if (client.rooms.has(room)) return true;
    return false;
  }

  @SubscribeMessage('join:room')
  handleJoinRoom(
    @MessageBody() room: string,
    @ConnectedSocket() client: Socket,
  ) {
    if (!this.canAccessRoom(client, room)) {
      return { status: 'denied', room };
    }
    client.join(room);
    return { status: 'joined', room };
  }

  @SubscribeMessage('leave:room')
  handleLeaveRoom(
    @MessageBody() room: string,
    @ConnectedSocket() client: Socket,
  ) {
    client.leave(room);
    return { status: 'left', room };
  }

  @SubscribeMessage('message:send')
  handleMessage(
    @MessageBody() data: { room: string; message: string },
    @ConnectedSocket() client: Socket,
  ) {
    if (!this.canAccessRoom(client, data.room)) {
      throw new UnauthorizedException('Not authorized for this room');
    }
    this.server.to(data.room).emit('message:received', {
      userId: client.data.userId,
      message: data.message,
      timestamp: new Date().toISOString(),
    });
  }

  // Broadcast methods for other services
  broadcastToTenant(tenantId: string, event: string, data: unknown) {
    this.server.to(`tenant:${tenantId}`).emit(event, data);
  }

  broadcastToUser(userId: string, event: string, data: unknown) {
    this.server.to(`user:${userId}`).emit(event, data);
  }

  broadcastToRoom(room: string, event: string, data: unknown) {
    this.server.to(room).emit(event, data);
  }
}
