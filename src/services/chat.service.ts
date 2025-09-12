import { apiGet, apiPost, apiGetUnwrapped, apiPostUnwrapped } from './api';
import { Message, CreateMessageDto, Conversation } from '../types/api';

export class ChatService {
  /**
   * Send a message
   */
  static async sendMessage(messageData: CreateMessageDto): Promise<Message> {
    console.log('ChatService.sendMessage - sending message:', messageData);
    const response = await apiPostUnwrapped<any>('/chat/messages', messageData);
    console.log('ChatService.sendMessage - API response:', response);
    const transformedMessage = this.transformMessage(response);
    console.log('ChatService.sendMessage - transformed message:', transformedMessage);
    return transformedMessage;
  }

  /**
   * Transform backend message format to frontend Message interface
   */
  private static transformMessage(backendMessage: any): Message {
    return {
      id: backendMessage._id || backendMessage.id,
      sender: { id: backendMessage.sender } as any, // Simplified sender object
      recipient: backendMessage.receiver ? { id: backendMessage.receiver } as any : undefined,
      content: backendMessage.text || backendMessage.content,
      type: backendMessage.messageType || backendMessage.type || 'text',
      isRead: backendMessage.isRead || false,
      createdAt: backendMessage.createdAt,
      updatedAt: backendMessage.updatedAt,
    };
  }

  /**
   * Get chat messages
   */
  static async getMessages(params?: {
    recipientId?: string;
    limit?: number;
    offset?: number;
  }): Promise<Message[]> {
    const queryParams = new URLSearchParams();
    
    if (params?.recipientId) {
      queryParams.append('recipientId', params.recipientId);
    }
    if (params?.limit) {
      queryParams.append('limit', params.limit.toString());
    }
    if (params?.offset) {
      queryParams.append('offset', params.offset.toString());
    }

    const url = queryParams.toString() 
      ? `/chat/messages?${queryParams.toString()}`
      : '/chat/messages';

    console.log('ChatService.getMessages - calling API with URL:', url);
    const response = await apiGetUnwrapped<any[]>(url);
    console.log('ChatService.getMessages - API response:', response);
    const transformedMessages = response.map(message => this.transformMessage(message));
    console.log('ChatService.getMessages - transformed messages:', transformedMessages);
    return transformedMessages;
  }

  /**
   * Get user conversations
   */
  static async getConversations(): Promise<Conversation[]> {
    console.log('ChatService.getConversations - calling API...');
    const result = await apiGetUnwrapped<Conversation[]>('/chat/conversations');
    console.log('ChatService.getConversations - API result:', result);
    return result;
  }

  /**
   * Get order-related conversations (buyer-seller chats)
   */
  static async getOrderRelatedConversations(): Promise<Conversation[]> {
    console.log('ChatService.getOrderRelatedConversations - calling API...');
    const result = await apiGetUnwrapped<Conversation[]>('/chat/conversations/orders');
    console.log('ChatService.getOrderRelatedConversations - API result:', result);
    return result;
  }
}
