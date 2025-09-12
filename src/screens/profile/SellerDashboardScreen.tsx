import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  getMyProductRequests,
  updateRentalRequest,
} from '../../store/slices/rental-requests.slice';
import { OrdersService } from '../../services/orders.service';
import { RentalRequest, Order, RentalRequestStatus, OrderStatus } from '../../types/api';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

interface SellerRequestItemProps {
  item: RentalRequest | Order;
  type: 'rental' | 'order';
  onUpdateRental: (id: string, status: RentalRequestStatus) => void;
  onUpdateOrder: (id: string, status: OrderStatus) => void;
  onChatWithBuyer: (buyerId: string, buyerName: string) => void;
}

function SellerRequestItem({ item, type, onUpdateRental, onUpdateOrder, onChatWithBuyer }: SellerRequestItemProps) {
  const handleStatusUpdate = (newStatus: RentalRequestStatus | OrderStatus) => {
    const statusMessages = {
      approved: 'approve',
      rejected: 'reject',
      completed: 'mark as completed',
      cancelled: 'cancel',
    };

    Alert.alert(
      'Update Request',
      `Are you sure you want to ${statusMessages[newStatus as keyof typeof statusMessages]} this ${type}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Confirm', 
            onPress: () => {
              if (type === 'rental') {
                onUpdateRental(item.id, newStatus as RentalRequestStatus);
              } else {
                // Use _id if available, fallback to id
                const orderId = (item as Order)._id || (item as Order).id;
                onUpdateOrder(orderId, newStatus as OrderStatus);
              }
            }
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#FF9800';
      case 'approved':
      case 'processing':
        return '#4CAF50';
      case 'rejected':
      case 'cancelled':
        return '#f44336';
      case 'completed':
      case 'delivered':
        return '#2196F3';
      case 'shipped':
        return '#9C27B0';
      default:
        return '#666';
    }
  };

  const getStatusActions = (status: string, type: 'rental' | 'order') => {
    if (type === 'rental') {
      const rentalItem = item as RentalRequest;
      if (status === 'pending') {
        return [
          { label: 'Approve', status: 'approved' as RentalRequestStatus, color: '#4CAF50' },
          { label: 'Reject', status: 'rejected' as RentalRequestStatus, color: '#f44336' },
        ];
      } else if (status === 'approved') {
        return [
          { label: 'Mark Complete', status: 'completed' as RentalRequestStatus, color: '#2196F3' },
        ];
      }
    } else {
      const orderItem = item as Order;
      if (status === 'pending') {
        return [
          { label: 'Complete', status: 'completed' as OrderStatus, color: '#4CAF50' },
          { label: 'Cancel', status: 'cancelled' as OrderStatus, color: '#f44336' },
        ];
      }
    }
    return [];
  };

  const statusActions = getStatusActions(item.status, type);
  const isRental = type === 'rental';
  const rentalItem = isRental ? item as RentalRequest : null;
  const orderItem = !isRental ? item as Order : null;
  
  // Get buyer information
  const buyerId = isRental ? rentalItem?.requester?.id : orderItem?.user?.id;
  const buyerName = isRental ? rentalItem?.requester?.name : orderItem?.user?.name;
  
  // Debug logging for order items
  if (!isRental && orderItem) {
    console.log('Order item details:', {
      id: orderItem.id,
      _id: orderItem._id,
      status: orderItem.status,
      type: type,
      finalId: orderItem._id || orderItem.id
    });
  }

  return (
    <View style={styles.requestItem}>
      <View style={styles.requestHeader}>
        <View style={styles.typeIndicator}>
          <Ionicons 
            name={isRental ? 'time-outline' : 'bag-outline'} 
            size={16} 
            color={isRental ? '#FF6B35' : '#4CAF50'} 
          />
          <Text style={[styles.typeText, { color: isRental ? '#FF6B35' : '#4CAF50' }]}>
            {isRental ? 'RENTAL' : 'ORDER'}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.requestDetails}>
        <Text style={styles.productName}>
          {isRental 
            ? (rentalItem?.product?.title || 'Product')
            : (orderItem?.products?.[0]?.product?.title || 'Product')
          }
        </Text>
        
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Customer:</Text> {
            isRental 
              ? (rentalItem?.requester?.name || 'Unknown')
              : (orderItem?.user?.name || 'Unknown')
          }
        </Text>
        
        <Text style={styles.detailText}>
          <Text style={styles.detailLabel}>Date:</Text> {formatDate(item.createdAt)}
        </Text>

        {isRental && rentalItem && (
          <>
            <Text style={styles.detailText}>
              <Text style={styles.detailLabel}>Duration:</Text> {
                Math.ceil((new Date(rentalItem.endDate).getTime() - new Date(rentalItem.startDate).getTime()) / (1000 * 60 * 60 * 24))
              } days
            </Text>
            <Text style={styles.detailText}>
              <Text style={styles.detailLabel}>Start:</Text> {formatDate(rentalItem.startDate)}
            </Text>
            <Text style={styles.detailText}>
              <Text style={styles.detailLabel}>End:</Text> {formatDate(rentalItem.endDate)}
            </Text>
            {rentalItem.message && (
              <Text style={styles.detailText}>
                <Text style={styles.detailLabel}>Message:</Text> {rentalItem.message}
              </Text>
            )}
          </>
        )}

        {!isRental && orderItem && (
          <>
            <Text style={styles.detailText}>
              <Text style={styles.detailLabel}>Items:</Text> {orderItem.products?.length || 0}
            </Text>
            <Text style={styles.detailText}>
              <Text style={styles.detailLabel}>Total:</Text> ₹{orderItem.totalPrice || 0}
            </Text>
            {orderItem.shippingAddress && (
              <Text style={styles.detailText}>
                <Text style={styles.detailLabel}>Address:</Text> {orderItem.shippingAddress.addressLine1}, {orderItem.shippingAddress.city}
              </Text>
            )}
          </>
        )}
      </View>

      <View style={styles.requestActions}>
        {/* Chat with Buyer Button */}
        {buyerId && buyerName && (
          <TouchableOpacity
            style={[styles.actionButton, styles.chatButton]}
            onPress={() => onChatWithBuyer(buyerId, buyerName)}
          >
            <Ionicons name="chatbubble-outline" size={14} color="#fff" />
            <Text style={styles.actionButtonText}>Chat</Text>
          </TouchableOpacity>
        )}
        
        {/* Status Action Buttons */}
        {statusActions.map((action, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.actionButton, { backgroundColor: action.color }]}
            onPress={() => handleStatusUpdate(action.status)}
          >
            <Text style={styles.actionButtonText}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

export default function SellerDashboardScreen() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<StackNavigationProp<any>>();
  const { myProductRequests, isLoading: rentalLoading } = useAppSelector(
    (state) => state.rentalRequests
  );
  const [orders, setOrders] = useState<Order[]>([]);

  // Debug logging
  console.log('SellerDashboard - myProductRequests:', myProductRequests);
  console.log('SellerDashboard - orders:', orders);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'orders' | 'rentals'>('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      console.log('Loading seller data...');
      await Promise.all([
        dispatch(getMyProductRequests()).unwrap(),
        loadSellerOrders(),
      ]);
      console.log('Seller data loaded successfully');
    } catch (error) {
      console.error('Failed to load seller data:', error);
      Alert.alert('Error', 'Failed to load seller data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadSellerOrders = async () => {
    try {
      console.log('Loading seller orders...');
      const sellerOrders = await OrdersService.getSellerOrders();
      console.log('Seller orders loaded:', sellerOrders);
      setOrders(sellerOrders);
    } catch (error) {
      console.error('Failed to load seller orders:', error);
      Alert.alert('Error', 'Failed to load seller orders. Please try again.');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleUpdateRentalRequest = async (id: string, status: RentalRequestStatus) => {
    try {
      await dispatch(updateRentalRequest({ id, requestData: { status } })).unwrap();
      Alert.alert('Success', 'Rental request updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update rental request');
    }
  };

  const handleUpdateOrder = async (id: string, status: OrderStatus) => {
    try {
      console.log('Updating order with ID:', id, 'Status:', status);
      if (!id) {
        Alert.alert('Error', 'Order ID is missing');
        return;
      }
      await OrdersService.updateOrderStatus(id, { status });
      Alert.alert('Success', 'Order updated successfully');
      await loadSellerOrders(); // Refresh orders
    } catch (error) {
      console.error('Error updating order:', error);
      Alert.alert('Error', 'Failed to update order');
    }
  };

  const handleChatWithBuyer = (buyerId: string, buyerName: string) => {
    try {
      console.log('Opening chat with buyer:', buyerId, buyerName);
      (navigation as any).navigate('ChatStack', {
        screen: 'Chat',
        params: {
          chatId: buyerId,
          userName: buyerName,
          recipientId: buyerId,
        },
      });
    } catch (error) {
      console.error('Error opening chat:', error);
      Alert.alert('Error', 'Failed to open chat');
    }
  };

  const getFilteredData = () => {
    const safeMyProductRequests = Array.isArray(myProductRequests) ? myProductRequests : [];
    const safeOrders = Array.isArray(orders) ? orders : [];
    
    console.log('getFilteredData - safeMyProductRequests:', safeMyProductRequests.length);
    console.log('getFilteredData - safeOrders:', safeOrders.length);
    
    const allData: Array<{ item: RentalRequest | Order; type: 'rental' | 'order' }> = [
      ...safeMyProductRequests.map(item => ({ item, type: 'rental' as const })),
      ...safeOrders.map(item => ({ item, type: 'order' as const })),
    ];

    console.log('getFilteredData - allData total:', allData.length);

    // Sort by creation date (newest first)
    allData.sort((a, b) => new Date(b.item.createdAt).getTime() - new Date(a.item.createdAt).getTime());

    switch (activeTab) {
      case 'orders':
        const orderData = allData.filter(data => data.type === 'order');
        console.log('getFilteredData - filtered orders:', orderData.length);
        return orderData;
      case 'rentals':
        const rentalData = allData.filter(data => data.type === 'rental');
        console.log('getFilteredData - filtered rentals:', rentalData.length);
        return rentalData;
      default:
        console.log('getFilteredData - returning all data:', allData.length);
        return allData;
    }
  };

  const renderRequest = ({ item }: { item: { item: RentalRequest | Order; type: 'rental' | 'order' } }) => (
    <SellerRequestItem
      item={item.item}
      type={item.type}
      onUpdateRental={handleUpdateRentalRequest}
      onUpdateOrder={handleUpdateOrder}
      onChatWithBuyer={handleChatWithBuyer}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="clipboard-outline" size={64} color="#ccc" />
      <Text style={styles.emptyStateTitle}>No Requests</Text>
      <Text style={styles.emptyStateText}>
        {activeTab === 'orders' 
          ? "You haven't received any orders yet."
          : activeTab === 'rentals'
          ? "You haven't received any rental requests yet."
          : "You haven't received any orders or rental requests yet."
        }
      </Text>
    </View>
  );

  const filteredData = getFilteredData();

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Seller Dashboard</Text>
          <Text style={styles.headerSubtitle}>Manage your orders and rental requests</Text>
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading your requests...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Seller Dashboard</Text>
        <Text style={styles.headerSubtitle}>Manage your orders and rental requests</Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'all' && styles.activeTab]}
          onPress={() => setActiveTab('all')}
        >
          <Text style={[styles.tabText, activeTab === 'all' && styles.activeTabText]}>
            All ({filteredData.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'orders' && styles.activeTab]}
          onPress={() => setActiveTab('orders')}
        >
          <Text style={[styles.tabText, activeTab === 'orders' && styles.activeTabText]}>
            Orders ({Array.isArray(orders) ? orders.length : 0})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'rentals' && styles.activeTab]}
          onPress={() => setActiveTab('rentals')}
        >
          <Text style={[styles.tabText, activeTab === 'rentals' && styles.activeTabText]}>
            Rentals ({Array.isArray(myProductRequests) ? myProductRequests.length : 0})
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredData}
        renderItem={renderRequest}
        keyExtractor={(item, index) => `${item.type}-${item.item.id}-${index}`}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#4CAF50',
  },
  tabText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
  },
  activeTabText: {
    color: '#4CAF50',
  },
  listContainer: {
    padding: 16,
    flexGrow: 1,
  },
  requestItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  typeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeText: {
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  requestDetails: {
    marginBottom: 16,
  },
  productName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  detailLabel: {
    fontWeight: 'bold',
    color: '#333',
  },
  requestActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  chatButton: {
    backgroundColor: '#2196F3',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});
