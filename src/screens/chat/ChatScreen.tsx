import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store';
import { sendMessage, getMessages, clearError, markMessagesAsRead, markConversationAsRead } from '../../store/slices/chat.slice';
import { ChatStackParamList } from '../../types/navigation';
import { Message } from '../../types/api';
import { useWebSocket } from '../../hooks/useWebSocket';

type ChatScreenNavigationProp = StackNavigationProp<ChatStackParamList, 'Chat'>;
type ChatScreenRouteProp = RouteProp<ChatStackParamList, 'Chat'>;

export default function ChatScreen() {
  const navigation = useNavigation<ChatScreenNavigationProp>();
  const route = useRoute<ChatScreenRouteProp>();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  
  const { chatId, userName } = route.params;
  const { messages, isLoading, error } = useAppSelector((state) => state.chat);
  const { user } = useAppSelector((state) => state.auth);
  
  // WebSocket functionality
  const { 
    isConnected, 
    sendMessage: sendWebSocketMessage, 
    sendTyping, 
    sendReadReceipt,
    isTyping: isWebSocketTyping
  } = useWebSocket({
    onMessage: (message) => {
      // Message is automatically added to Redux store by the hook
      console.log('New message received:', message);
      // Refresh messages to ensure real-time updates
      setTimeout(() => {
        dispatch(getMessages({ recipientId: chatId }));
      }, 100);
    },
    onTyping: (data) => {
      console.log('Typing indicator:', data);
    },
  });
  
  const [message, setMessage] = useState('');
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Load messages on component mount
  useEffect(() => {
    dispatch(getMessages({ recipientId: chatId }));
  }, [dispatch, chatId]);

  // Reload messages when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      dispatch(getMessages({ recipientId: chatId }));
    }, [dispatch, chatId])
  );

  // Mark messages as read when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      // Mark messages as read when user opens the chat
      console.log('Marking messages as read for chat:', chatId);
      dispatch(markMessagesAsRead(chatId));
      dispatch(markConversationAsRead(chatId));
    }, [dispatch, chatId])
  );

  // Set up periodic refresh for real-time updates
  useEffect(() => {
    // Clear any existing interval
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current);
    }

    // Set up new interval to refresh messages every 3 seconds
    refreshIntervalRef.current = setInterval(() => {
      dispatch(getMessages({ recipientId: chatId }));
    }, 3000);

    // Cleanup interval on unmount
    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
      }
    };
  }, [dispatch, chatId]);

  // Show error alerts
  useEffect(() => {
    if (error) {
      Alert.alert('Error', error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  // Auto-scroll to show newest messages (index 0 with inverted list)
  useEffect(() => {
    if (messages && messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({ index: 0, animated: true });
      }, 100);
    }
  }, [messages?.length]);

  // Auto-scroll to show newest messages when component mounts or messages change
  useEffect(() => {
    if (messages && messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({ index: 0, animated: false });
      }, 300);
    }
  }, [messages]);

  // Force scroll to show newest messages when messages are loaded
  useEffect(() => {
    if (messages && messages.length > 0 && !isLoading) {
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({ index: 0, animated: false });
      }, 500);
    }
  }, [isLoading, messages]);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isSent = item.sender?.id === user?.id;
    
    
    
    return (
      <View style={[
        styles.messageWrapper,
        isSent ? styles.sentMessageWrapper : styles.receivedMessageWrapper
      ]}>
        <View style={[
          styles.messageContainer,
          isSent ? styles.sentMessage : styles.receivedMessage
        ]}>
          <Text style={[
            styles.messageText,
            isSent ? styles.sentMessageText : styles.receivedMessageText
          ]}>
            {item.content}
          </Text>
          {/* Sender indicator */}
          <Text style={styles.senderIndicator}>
            {isSent ? 'YOU' : ''}
          </Text>
          <View style={styles.messageFooter}>
            <Text style={[
              styles.messageTime,
              isSent ? styles.sentMessageTime : styles.receivedMessageTime
            ]}>
              {formatTime(item.createdAt)}
            </Text>
            {item.isRead && isSent && (
              <View style={styles.readStatus}>
                <Ionicons name="checkmark-done" size={12} color="#4CAF50" />
              </View>
            )}
          </View>
        </View>
      </View>
    );
  };

  const handleSendMessage = async () => {
    if (!message.trim() || !user) return;

    const messageContent = message.trim();
    setMessage('');

    // Try WebSocket first, fallback to API
    if (isConnected && user?.id) {
      const success = sendWebSocketMessage({
        type: 'message',
        senderId: user.id,
        recipientId: chatId,
        content: messageContent,
      });

      if (success) {
        return; // Message sent via WebSocket
      }
    }

    // Fallback to API
    const messageData = {
      recipientId: chatId,
      content: messageContent,
      messageType: 'text' as const,
      chatType: 'user_to_user' as const,
    };

    try {
      await dispatch(sendMessage(messageData)).unwrap();
      // Refresh messages after sending to ensure latest messages are loaded
      setTimeout(() => {
        dispatch(getMessages({ recipientId: chatId }));
      }, 500);
    } catch (error) {
      console.error('Error sending message:', error);
      // Restore message if sending failed
      setMessage(messageContent);
    }
  };

  const handleAttachment = (type: string) => {
    setShowAttachmentMenu(false);
    Alert.alert('Coming Soon', `${type} attachment feature will be available soon`);
  };

  const handleTyping = (text: string) => {
    setMessage(text);
    
    if (isConnected) {
      // Send typing indicator
      if (text.length > 0 && !isTyping) {
        setIsTyping(true);
        sendTyping(chatId, true);
      } else if (text.length === 0 && isTyping) {
        setIsTyping(false);
        sendTyping(chatId, false);
      }

      // Clear existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Set timeout to stop typing indicator
      if (text.length > 0) {
        typingTimeoutRef.current = setTimeout(() => {
          setIsTyping(false);
          sendTyping(chatId, false);
        }, 2000);
      }
    }
  };

  const renderTypingIndicator = () => {
    const otherUserTyping = isTyping[chatId as keyof typeof isTyping];
    
    if (!otherUserTyping) return null;
    
    return (
      <View style={styles.typingContainer}>
        <View style={styles.typingBubble}>
          <View style={styles.typingDot} />
          <View style={[styles.typingDot, styles.typingDotDelay1]} />
          <View style={[styles.typingDot, styles.typingDotDelay2]} />
        </View>
        <Text style={styles.typingText}>{userName} is typing...</Text>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="chatbubbles-outline" size={64} color="#ccc" />
      <Text style={styles.emptyStateText}>Start a conversation</Text>
      <Text style={styles.emptyStateSubtext}>Send a message to begin chatting with {userName}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>{userName}</Text>
          <Text style={styles.headerSubtitle}>
            {isTyping ? 'typing...' : 'online'}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('ChatSettings', { chatId })}
        >
          <Ionicons name="ellipsis-vertical" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        style={styles.chatContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {isLoading && (!messages || messages.length === 0) ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4CAF50" />
            <Text style={styles.loadingText}>Loading messages...</Text>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages || []}
            renderItem={renderMessage}
            keyExtractor={(item, index) => item.id || (item as any)._id || `message-${index}`}
            contentContainerStyle={[
              styles.messagesList,
              (!messages || messages.length === 0) && styles.emptyMessagesList
            ]}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={renderEmptyState}
            ListHeaderComponent={isTyping ? renderTypingIndicator : null}
            inverted={true}
            onContentSizeChange={() => {
              setTimeout(() => {
                if (messages && messages.length > 0) {
                  flatListRef.current?.scrollToIndex({ index: 0, animated: true });
                }
              }, 100);
            }}
            onLayout={() => {
              setTimeout(() => {
                if (messages && messages.length > 0) {
                  flatListRef.current?.scrollToIndex({ index: 0, animated: false });
                }
              }, 100);
            }}
          />
        )}

        <View style={styles.inputContainer}>
          <TouchableOpacity
            style={styles.attachmentButton}
            onPress={() => setShowAttachmentMenu(!showAttachmentMenu)}
          >
            <Ionicons name="add" size={24} color="#4CAF50" />
          </TouchableOpacity>

          <View style={styles.textInputContainer}>
            <TextInput
              style={styles.textInput}
              placeholder="Type a message..."
              value={message}
              onChangeText={handleTyping}
              multiline
              maxLength={1000}
            />
          </View>

          <TouchableOpacity 
            style={[
              styles.sendButton,
              !message.trim() && styles.sendButtonDisabled
            ]} 
            onPress={handleSendMessage}
            disabled={!message.trim() || isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Ionicons name="send" size={20} color="white" />
            )}
          </TouchableOpacity>
        </View>

        {showAttachmentMenu && (
          <View style={styles.attachmentMenu}>
            <TouchableOpacity 
              style={styles.attachmentOption}
              onPress={() => handleAttachment('camera')}
            >
              <Ionicons name="camera" size={24} color="#4CAF50" />
              <Text style={styles.attachmentText}>Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.attachmentOption}
              onPress={() => handleAttachment('gallery')}
            >
              <Ionicons name="images" size={24} color="#4CAF50" />
              <Text style={styles.attachmentText}>Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.attachmentOption}
              onPress={() => handleAttachment('location')}
            >
              <Ionicons name="location" size={24} color="#4CAF50" />
              <Text style={styles.attachmentText}>Location</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.attachmentOption}
              onPress={() => handleAttachment('document')}
            >
              <Ionicons name="document" size={24} color="#4CAF50" />
              <Text style={styles.attachmentText}>Document</Text>
            </TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECE5DD',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    backgroundColor: 'white',
  },
  headerInfo: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 2,
  },
  chatContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  messagesList: {
    padding: 20,
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  emptyMessagesList: {
    justifyContent: 'center',
    flexGrow: 1,
  },
  messageWrapper: {
    marginBottom: 15,
    width: '100%',
    flexDirection: 'row',
  },
  sentMessageWrapper: {
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
  },
  receivedMessageWrapper: {
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  messageContainer: {
    maxWidth: '80%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  sentMessage: {
    backgroundColor: '#DCF8C6',
    borderBottomRightRadius: 4,
  },
  receivedMessage: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  sentMessageText: {
    color: '#303030',
  },
  receivedMessageText: {
    color: '#303030',
  },
  messageFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  messageTime: {
    fontSize: 11,
    opacity: 0.7,
  },
  sentMessageTime: {
    color: '#666',
  },
  receivedMessageTime: {
    color: '#666',
  },
  readStatus: {
    marginLeft: 4,
  },
  senderIndicator: {
    fontSize: 10,
    color: '#4CAF50',
    fontWeight: 'bold',
    marginTop: 2,
    textAlign: 'right',
  },
  typingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 15,
    marginRight: 8,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4CAF50',
    marginHorizontal: 2,
  },
  typingDotDelay1: {
    transform: [{translateY: 0}], // Use transform instead of animationDelay
  },
  typingDotDelay2: {
    transform: [{translateY: 0}], // Use transform instead of animationDelay
  },
  typingText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    backgroundColor: '#F0F0F0',
  },
  attachmentButton: {
    padding: 8,
    marginRight: 10,
  },
  textInputContainer: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    maxHeight: 100,
    backgroundColor: '#F9F9F9',
  },
  textInput: {
    fontSize: 16,
    minHeight: 20,
    color: '#333',
  },
  sendButton: {
    backgroundColor: '#4CAF50',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  sendButtonDisabled: {
    backgroundColor: '#A5D6A7',
  },
  attachmentMenu: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: '#F9F9F9',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  attachmentOption: {
    alignItems: 'center',
    padding: 10,
  },
  attachmentText: {
    fontSize: 12,
    color: '#4CAF50',
    marginTop: 4,
    fontWeight: '500',
  },
});
