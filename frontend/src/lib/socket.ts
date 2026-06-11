import { io, Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

let socket: Socket | null = null;

function getAuthToken(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  return localStorage.getItem('access_token') || undefined;
}

export function getSocket(): Socket {
  if (!socket) {
    const token = getAuthToken();

    socket = io(`${SOCKET_URL}/realtime`, {
      auth: { token },
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
      console.log('[Socket] Connected:', socket?.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
    });

    socket.on('connect_error', (error) => {
      console.error('[Socket] Connection error:', error.message);
    });
  }

  return socket;
}

export function updateSocketToken(token?: string) {
  if (socket) {
    socket.auth = { token };
  }
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function reconnectSocket() {
  disconnectSocket();
  return getSocket();
}

// Event helpers
export function joinRoom(room: string) {
  const s = getSocket();
  s.emit('join:room', room);
}

export function leaveRoom(room: string) {
  const s = getSocket();
  s.emit('leave:room', room);
}

export function sendMessage(room: string, message: string) {
  const s = getSocket();
  s.emit('message:send', { room, message });
}

// Listen for events
export function onAnnouncement(callback: (data: any) => void) {
  const s = getSocket();
  s.on('announcement', callback);
  return () => {
    s.off('announcement', callback);
  };
}

export function onNotification(callback: (data: any) => void) {
  const s = getSocket();
  s.on('notification', callback);
  return () => {
    s.off('notification', callback);
  };
}

export function onAttendanceUpdate(callback: (data: any) => void) {
  const s = getSocket();
  s.on('attendance:updated', callback);
  return () => {
    s.off('attendance:updated', callback);
  };
}

export function onMessageReceived(callback: (data: any) => void) {
  const s = getSocket();
  s.on('message:received', callback);
  return () => {
    s.off('message:received', callback);
  };
}
