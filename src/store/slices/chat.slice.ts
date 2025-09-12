import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { ChatState, Message, CreateMessageDto, Conversation } from '../../types/api';
import { ChatService } from '../../services/chat.service';

// Initial state
const initialState: ChatState = {
  messages: [],
  conversations: [],
  orderConversations: [],
  currentConversation: null,
  isLoading: false,
  error: null,
};

// Helper function to ensure messages is always an array
const ensureMessagesArray = (state: ChatState): Message[] => {
  if (!Array.isArray(state.messages)) {
    console.warn('messages is not an array, resetting to empty array');
    return [];
  }
  return state.messages;
};

// Async thunks
export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async (messageData: CreateMessageDto, { rejectWithValue }) => {
    try {
      const message = await ChatService.sendMessage(messageData);
      return message;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to send message');
    }
  }
);

export const getMessages = createAsyncThunk(
  'chat/getMessages',
  async (params?: {
    recipientId?: string;
    limit?: number;
    offset?: number;
  }, { rejectWithValue }) => {
    try {
      const messages = await ChatService.getMessages(params);
      return messages;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch messages');
    }
  }
);

export const getConversations = createAsyncThunk(
  'chat/getConversations',
  async (_, { rejectWithValue }) => {
    try {
      const conversations = await ChatService.getConversations();
      return conversations;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch conversations');
    }
  }
);

export const getOrderRelatedConversations = createAsyncThunk(
  'chat/getOrderRelatedConversations',
  async (_, { rejectWithValue }) => {
    try {
      const conversations = await ChatService.getOrderRelatedConversations();
      return conversations;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch order conversations');
    }
  }
);

export const markMessagesAsRead = createAsyncThunk(
  'chat/markMessagesAsRead',
  async (recipientId: string, { rejectWithValue }) => {
    try {
      // You can implement a markAsRead API call here if the backend supports it
      // For now, we'll just return the recipientId to update local state
      return recipientId;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to mark messages as read');
    }
  }
);

// Chat slice
const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentConversation: (state, action: PayloadAction<string | null>) => {
      state.currentConversation = action.payload;
    },
    addMessage: (state, action: PayloadAction<Message>) => {
      console.log('addMessage called with state:', state);
      console.log('addMessage called with action:', action);
      const messages = ensureMessagesArray(state);
      state.messages = [...messages, action.payload];
    },
    clearMessages: (state) => {
      state.messages = [];
    },
    markConversationAsRead: (state, action: PayloadAction<string>) => {
      const recipientId = action.payload;
      // Update conversations
      if (Array.isArray(state.conversations)) {
        state.conversations = state.conversations.map(conv => 
          conv.userId === recipientId ? { ...conv, unreadCount: 0 } : conv
        );
      }
      // Update order conversations
      if (Array.isArray(state.orderConversations)) {
        state.orderConversations = state.orderConversations.map(conv => 
          conv.userId === recipientId ? { ...conv, unreadCount: 0 } : conv
        );
      }
    },
  },
  extraReducers: (builder) => {
    // Send Message
    builder
      .addCase(sendMessage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action: PayloadAction<Message>) => {
        console.log('sendMessage.fulfilled called with state:', state);
        console.log('sendMessage.fulfilled called with action:', action);
        state.isLoading = false;
        const messages = ensureMessagesArray(state);
        state.messages = [...messages, action.payload];
        state.error = null;
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Get Messages
    builder
      .addCase(getMessages.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getMessages.fulfilled, (state, action: PayloadAction<Message[]>) => {
        console.log('getMessages.fulfilled - action.payload:', action.payload);
        state.isLoading = false;
        state.messages = Array.isArray(action.payload) ? action.payload : [];
        state.error = null;
      })
      .addCase(getMessages.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Get Conversations
    builder
      .addCase(getConversations.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getConversations.fulfilled, (state, action: PayloadAction<Conversation[]>) => {
        console.log('getConversations.fulfilled - action.payload:', action.payload);
        state.isLoading = false;
        state.conversations = action.payload;
        state.error = null;
      })
      .addCase(getConversations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Get Order Related Conversations
    builder
      .addCase(getOrderRelatedConversations.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getOrderRelatedConversations.fulfilled, (state, action: PayloadAction<Conversation[]>) => {
        console.log('getOrderRelatedConversations.fulfilled - action.payload:', action.payload);
        state.isLoading = false;
        state.orderConversations = action.payload;
        state.error = null;
      })
      .addCase(getOrderRelatedConversations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Mark Messages as Read
    builder
      .addCase(markMessagesAsRead.fulfilled, (state, action: PayloadAction<string>) => {
        const recipientId = action.payload;
        // Update conversations
        if (Array.isArray(state.conversations)) {
          state.conversations = state.conversations.map(conv => 
            conv.userId === recipientId ? { ...conv, unreadCount: 0 } : conv
          );
        }
        // Update order conversations
        if (Array.isArray(state.orderConversations)) {
          state.orderConversations = state.orderConversations.map(conv => 
            conv.userId === recipientId ? { ...conv, unreadCount: 0 } : conv
          );
        }
      });
  },
});

export const { clearError, setCurrentConversation, addMessage, clearMessages, markConversationAsRead } = chatSlice.actions;
export default chatSlice.reducer;
