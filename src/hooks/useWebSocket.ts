/**
 * WebSocket Hook for Real-time Chat
 * Provides easy integration of WebSocket functionality in React components
 */

import { useEffect, useRef, useCallback, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import { addMessage, setCurrentConversation } from '../store/slices/chat.slice';
import { webSocketService, WebSocketEventHandlers, WebSocketMessage } from '../services/websocket.service';

interface UseWebSocketOptions {
  autoConnect?: boolean;
  onMessage?: (message: WebSocketMessage) => void;
  onTyping?: (data: { senderId: string; isTyping: boolean }) => void;
  onRead?: (data: { messageId: string; readBy: string }) => void;
  onStatus?: (data: { userId: string; isOnline: boolean }) => void;
}

interface UseWebSocketReturn {
  isConnected: boolean;
  connectionState: string;
  connect: () => Promise<void>;
  disconnect: () => void;
  sendMessage: (message: Omit<WebSocketMessage, 'id' | 'timestamp'>) => boolean;
  sendTyping: (recipientId: string, isTyping: boolean) => boolean;
  sendReadReceipt: (messageId: string) => boolean;
  isTyping: { [userId: string]: boolean };
  onlineUsers: { [userId: string]: boolean };
}

export function useWebSocket(options: UseWebSocketOptions = {}): UseWebSocketReturn {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { currentConversation } = useAppSelector((state) => state.chat);
  
  const [isConnected, setIsConnected] = useState(false);
  const [connectionState, setConnectionState] = useState('CLOSED');
  const [isTyping, setIsTyping] = useState<{ [userId: string]: boolean }>({});
  const [onlineUsers, setOnlineUsers] = useState<{ [userId: string]: boolean }>({});
  
  const typingTimeoutRef = useRef<{ [userId: string]: NodeJS.Timeout }>({});
  const { autoConnect = true } = options;

  // Update connection state
  useEffect(() => {
    const interval = setInterval(() => {
      const state = webSocketService.getConnectionState();
      setConnectionState(state);
      setIsConnected(state === 'OPEN');
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Auto-connect when user is authenticated
  useEffect(() => {
    if (autoConnect && user && !isConnected) {
      connect();
    }
  }, [user, autoConnect, isConnected]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      webSocketService.disconnect();
    };
  }, []);

  const connect = useCallback(async () => {
    if (!user) {
      console.warn('Cannot connect WebSocket: No authenticated user');
      return;
    }

    const handlers: WebSocketEventHandlers = {
      onConnect: () => {
        console.log('WebSocket connected');
        setIsConnected(true);
      },
      
      onDisconnect: () => {
        console.log('WebSocket disconnected');
        setIsConnected(false);
      },
      
      onError: (error) => {
        console.error('WebSocket error:', error);
        setIsConnected(false);
      },
      
      onMessage: (message) => {
        console.log('Received WebSocket message:', message);
        
        // Transform WebSocket message to Message format
        const transformedMessage = {
          id: message.id,
          sender: { id: message.senderId } as any, // Simplified sender object
          content: message.content || '',
          type: 'text' as const, // Default to text type
          isRead: message.isRead || false,
          createdAt: message.timestamp,
          updatedAt: message.timestamp,
        };
        
        // Add message to Redux store
        dispatch(addMessage(transformedMessage));
        
        // Call custom message handler
        options.onMessage?.(message);
      },
      
      onTyping: (data) => {
        console.log('Received typing indicator:', data);
        
        // Update typing state
        setIsTyping(prev => ({
          ...prev,
          [data.senderId]: data.isTyping,
        }));
        
        // Clear typing indicator after 3 seconds
        if (typingTimeoutRef.current[data.senderId]) {
          clearTimeout(typingTimeoutRef.current[data.senderId]);
        }
        
        if (data.isTyping) {
          typingTimeoutRef.current[data.senderId] = setTimeout(() => {
            setIsTyping(prev => ({
              ...prev,
              [data.senderId]: false,
            }));
            delete typingTimeoutRef.current[data.senderId];
          }, 3000);
        } else {
          delete typingTimeoutRef.current[data.senderId];
        }
        
        // Call custom typing handler
        options.onTyping?.(data);
      },
      
      onRead: (data) => {
        console.log('Received read receipt:', data);
        
        // Call custom read handler
        options.onRead?.(data);
      },
      
      onStatus: (data) => {
        console.log('Received status update:', data);
        
        // Update online users
        setOnlineUsers(prev => ({
          ...prev,
          [data.userId]: data.isOnline,
        }));
        
        // Call custom status handler
        options.onStatus?.(data);
      },
    };

    await webSocketService.connect(handlers);
  }, [user, dispatch, options]);

  const disconnect = useCallback(() => {
    webSocketService.disconnect();
    setIsConnected(false);
  }, []);

  const sendMessage = useCallback((message: Omit<WebSocketMessage, 'id' | 'timestamp'>) => {
    if (!isConnected) {
      console.warn('Cannot send message: WebSocket not connected');
      return false;
    }

    return webSocketService.sendMessage(message);
  }, [isConnected]);

  const sendTyping = useCallback((recipientId: string, isTyping: boolean) => {
    if (!isConnected) {
      return false;
    }

    return webSocketService.sendTyping(recipientId, isTyping);
  }, [isConnected]);

  const sendReadReceipt = useCallback((messageId: string) => {
    if (!isConnected) {
      return false;
    }

    return webSocketService.sendReadReceipt(messageId);
  }, [isConnected]);

  return {
    isConnected,
    connectionState,
    connect,
    disconnect,
    sendMessage,
    sendTyping,
    sendReadReceipt,
    isTyping,
    onlineUsers,
  };
}
