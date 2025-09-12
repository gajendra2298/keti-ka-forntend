/**
 * WebSocket Service for Real-time Chat
 * Handles WebSocket connections, message sending/receiving, and connection management
 */

import { API_CONFIG } from '../config/api';
import { getValidToken } from '../utils/storage';

export interface WebSocketMessage {
  id: string;
  type: 'message' | 'typing' | 'read' | 'status';
  senderId: string;
  recipientId: string;
  content?: string;
  timestamp: string;
  isRead?: boolean;
  metadata?: any;
}

export interface WebSocketEventHandlers {
  onMessage?: (message: WebSocketMessage) => void;
  onTyping?: (data: { senderId: string; isTyping: boolean }) => void;
  onRead?: (data: { messageId: string; readBy: string }) => void;
  onStatus?: (data: { userId: string; isOnline: boolean }) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Error) => void;
}

class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = API_CONFIG.WEBSOCKET.MAX_RECONNECT_ATTEMPTS;
  private reconnectInterval = API_CONFIG.WEBSOCKET.RECONNECT_INTERVAL;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private eventHandlers: WebSocketEventHandlers = {};
  private isConnecting = false;
  private shouldReconnect = true;

  /**
   * Connect to WebSocket server
   */
  async connect(handlers: WebSocketEventHandlers = {}): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN) {
      console.log('WebSocket already connected');
      return;
    }

    if (this.isConnecting) {
      console.log('WebSocket connection already in progress');
      return;
    }

    this.eventHandlers = handlers;
    this.isConnecting = true;

    try {
      const token = await getValidToken();
      if (!token) {
        throw new Error('No valid authentication token found');
      }

      const wsUrl = `${API_CONFIG.WEBSOCKET.URL}/chat?token=${token}`;
      console.log('Connecting to WebSocket:', wsUrl);

      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        this.eventHandlers.onConnect?.();
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this.handleMessage(data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.ws.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason);
        this.isConnecting = false;
        this.eventHandlers.onDisconnect?.();
        
        if (this.shouldReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.scheduleReconnect();
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.isConnecting = false;
        this.eventHandlers.onError?.(error as Error);
      };

    } catch (error) {
      console.error('Error connecting to WebSocket:', error);
      this.isConnecting = false;
      this.eventHandlers.onError?.(error as Error);
    }
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect(): void {
    this.shouldReconnect = false;
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  /**
   * Send a message through WebSocket
   */
  sendMessage(message: Omit<WebSocketMessage, 'id' | 'timestamp'>): boolean {
    if (!this.isConnected()) {
      console.error('WebSocket not connected');
      return false;
    }

    try {
      const fullMessage: WebSocketMessage = {
        ...message,
        id: this.generateMessageId(),
        timestamp: new Date().toISOString(),
      };

      this.ws?.send(JSON.stringify(fullMessage));
      return true;
    } catch (error) {
      console.error('Error sending WebSocket message:', error);
      return false;
    }
  }

  /**
   * Send typing indicator
   */
  sendTyping(recipientId: string, isTyping: boolean): boolean {
    return this.sendMessage({
      type: 'typing',
      senderId: '', // Will be set by server
      recipientId,
      metadata: { isTyping },
    });
  }

  /**
   * Send read receipt
   */
  sendReadReceipt(messageId: string): boolean {
    return this.sendMessage({
      type: 'read',
      senderId: '', // Will be set by server
      recipientId: '', // Will be set by server
      metadata: { messageId },
    });
  }

  /**
   * Check if WebSocket is connected
   */
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  /**
   * Get connection state
   */
  getConnectionState(): string {
    if (!this.ws) return 'CLOSED';
    
    switch (this.ws.readyState) {
      case WebSocket.CONNECTING:
        return 'CONNECTING';
      case WebSocket.OPEN:
        return 'OPEN';
      case WebSocket.CLOSING:
        return 'CLOSING';
      case WebSocket.CLOSED:
        return 'CLOSED';
      default:
        return 'UNKNOWN';
    }
  }

  /**
   * Handle incoming WebSocket messages
   */
  private handleMessage(data: any): void {
    switch (data.type) {
      case 'message':
        this.eventHandlers.onMessage?.(data);
        break;
      case 'typing':
        this.eventHandlers.onTyping?.(data);
        break;
      case 'read':
        this.eventHandlers.onRead?.(data);
        break;
      case 'status':
        this.eventHandlers.onStatus?.(data);
        break;
      default:
        console.log('Unknown WebSocket message type:', data.type);
    }
  }

  /**
   * Schedule reconnection attempt
   */
  private scheduleReconnect(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }

    this.reconnectAttempts++;
    const delay = this.reconnectInterval * Math.pow(2, this.reconnectAttempts - 1);
    
    console.log(`Scheduling WebSocket reconnect attempt ${this.reconnectAttempts} in ${delay}ms`);
    
    this.reconnectTimer = setTimeout(() => {
      this.connect(this.eventHandlers);
    }, delay);
  }

  /**
   * Generate unique message ID
   */
  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// Export singleton instance
export const webSocketService = new WebSocketService();
export default webSocketService;
