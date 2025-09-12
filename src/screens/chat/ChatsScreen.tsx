import React, { useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store';
import { getConversations, getOrderRelatedConversations, markMessagesAsRead, markConversationAsRead } from '../../store/slices/chat.slice';
import { ChatStackParamList } from '../../types/navigation';
import { Conversation } from '../../types/api';

type ChatsScreenNavigationProp = StackNavigationProp<ChatStackParamList, 'Chats'>;

export default function ChatsScreen() {
  const navigation = useNavigation<ChatsScreenNavigationProp>();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  
  const { conversations, orderConversations, isLoading, error } = useAppSelector((state) => state.chat);

  // Debug logging
  console.log('ChatsScreen - conversations:', conversations);
  console.log('ChatsScreen - orderConversations:', orderConversations);

  // Format date to DD-MM-YYYY
  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '';
      
      const day = date.getDate().toString().padStart(2, '0');
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const year = date.getFullYear();
      
      return `${day}-${month}-${year}`;
    } catch (error) {
      console.error('Error formatting date:', error);
      return '';
    }
  };

  // Prepare data safely
  const allConversations = React.useMemo(() => {
    const safeOrderConversations = Array.isArray(orderConversations) ? orderConversations : [];
    const safeConversations = Array.isArray(conversations) ? conversations : [];
    return [...safeOrderConversations, ...safeConversations];
  }, [orderConversations, conversations]);

  // Load conversations on component mount and when screen comes into focus
  useEffect(() => {
    dispatch(getConversations());
    dispatch(getOrderRelatedConversations());
  }, [dispatch]);

  useFocusEffect(
    React.useCallback(() => {
      console.log('ChatsScreen - Refreshing conversations on focus');
      dispatch(getConversations());
      dispatch(getOrderRelatedConversations());
    }, [dispatch])
  );

  // Set up periodic refresh for conversations to update unread counts
  useEffect(() => {
    const refreshInterval = setInterval(() => {
      console.log('ChatsScreen - Periodic refresh of conversations');
      dispatch(getConversations());
      dispatch(getOrderRelatedConversations());
    }, 5000); // Refresh every 5 seconds

    return () => clearInterval(refreshInterval);
  }, [dispatch]);

  // Handle conversation tap - mark messages as read and navigate
  const handleConversationTap = (item: Conversation) => {
    const recipientId = item.userId || '';
    
    if (recipientId) {
      console.log('Marking messages as read for conversation:', recipientId);
      // Mark messages as read immediately when conversation is tapped
      dispatch(markMessagesAsRead(recipientId));
      dispatch(markConversationAsRead(recipientId));
      
      // Refresh conversations after a short delay to update unread counts
      setTimeout(() => {
        dispatch(getConversations());
        dispatch(getOrderRelatedConversations());
      }, 100);
    }
    
    // Navigate to chat
    navigation.navigate('Chat', { 
      chatId: recipientId,
      userName: item.userName || 'Unknown User',
      recipientId: recipientId
    });
  };

  const renderChat = ({ item }: { item: Conversation }) => {
    if (!item) return null;
    const isOrderRelated = item.relatedProduct && item.product;
    
    return (
      <TouchableOpacity
        style={styles.chatItem}
        onPress={() => handleConversationTap(item)}
      >
        <View style={styles.avatarContainer}>
          <View style={[styles.avatar, { backgroundColor: isOrderRelated ? '#FF6B35' : '#4CAF50' }]}>
            <Text style={styles.avatarText}>
              {(item.userName || 'U').charAt(0).toUpperCase()}
            </Text>
          </View>
          {isOrderRelated && (
            <View style={styles.orderBadge}>
              <Ionicons name="bag" size={12} color="white" />
            </View>
          )}
        </View>
        
        <View style={styles.chatInfo}>
          <View style={styles.chatHeader}>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{item.userName || 'Unknown User'}</Text>
              {isOrderRelated && (
                <View style={styles.orderIndicator}>
                  <Text style={styles.orderText}>Order Chat</Text>
                </View>
              )}
            </View>
            <Text style={styles.timestamp}>{formatDate(item.lastMessageTime)}</Text>
          </View>
          {isOrderRelated && item.product && (
            <Text style={styles.productInfo} numberOfLines={1}>
              📦 {item.product.title || 'Product'}
            </Text>
          )}
          <View style={styles.messageContainer}>
            <Text style={styles.lastMessage} numberOfLines={1}>
              {item.lastMessage || 'No messages'}
            </Text>
            {(item.unreadCount || 0) > 0 && (
              <View style={styles.unreadDot} />
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('chats')}</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('CustomerSupport')}
        >
          <Ionicons name="headset" size={24} color="#4CAF50" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Loading conversations...</Text>
        </View>
      ) : (
        <FlatList
          data={allConversations}
          renderItem={renderChat}
          keyExtractor={(item, index) => item?.userId || (item as any)?.id || (item as any)?._id || `chat-${index}`}
          contentContainerStyle={styles.chatsList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="chatbubbles-outline" size={64} color="#ccc" />
              <Text style={styles.emptyStateText}>No conversations yet</Text>
              <Text style={styles.emptyStateSubtext}>
                Start a conversation with sellers or customer support
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  chatsList: {
    padding: 20,
  },
  chatItem: {
    flexDirection: 'row',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 15,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  orderBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4CAF50',
    borderWidth: 2,
    borderColor: 'white',
  },
  chatInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  orderIndicator: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 8,
  },
  orderText: {
    fontSize: 10,
    color: 'white',
    fontWeight: '600',
  },
  productInfo: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    fontStyle: 'italic',
  },
  timestamp: {
    fontSize: 12,
    color: '#666',
  },
  messageContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessage: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
    marginLeft: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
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
});
