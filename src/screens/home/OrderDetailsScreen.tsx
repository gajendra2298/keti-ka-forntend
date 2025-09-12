import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store';
import { getOrderById } from '../../store/slices/orders.slice';
import { Order } from '../../types/api';
import { HomeStackParamList, AppTabParamList } from '../../types/navigation';

type OrderDetailsScreenNavigationProp = CompositeNavigationProp<
  StackNavigationProp<HomeStackParamList, 'OrderDetails'>,
  BottomTabNavigationProp<AppTabParamList>
> & {
  navigate: (screen: string, params?: any) => void;
};

interface RouteParams {
  orderId: string;
}

export default function OrderDetailsScreen() {
  const navigation = useNavigation<OrderDetailsScreenNavigationProp>();
  const route = useRoute();
  const dispatch = useAppDispatch();
  const { currentOrder, isLoading, error } = useAppSelector((state) => state.orders);
  const { orderId } = (route.params as RouteParams) || {};

  useEffect(() => {
    if (orderId) {
      loadOrderDetails();
    }
  }, [orderId]);

  const loadOrderDetails = async () => {
    if (!orderId) return;
    
    try {
      console.log('Loading order details for ID:', orderId);
      const result = await dispatch(getOrderById(orderId)).unwrap();
      console.log('Order details loaded:', result);
    } catch (error) {
      console.error('Failed to load order details:', error);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#FF9800';
      case 'completed':
        return '#4CAF50';
      case 'cancelled':
        return '#f44336';
      default:
        return '#666';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return 'time-outline';
      case 'completed':
        return 'checkmark-circle-outline';
      case 'cancelled':
        return 'close-circle-outline';
      default:
        return 'help-circle-outline';
    }
  };

  const handleContactSupport = () => {
    Alert.alert('Contact Support', 'Contact support feature coming soon!');
  };

  const handleTrackOrder = () => {
    Alert.alert('Track Order', 'Order tracking feature coming soon!');
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Loading order details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !currentOrder) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Order Details</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#f44336" />
          <Text style={styles.errorText}>
            {error || 'Order not found'}
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={loadOrderDetails}
          >
            <Ionicons name="refresh" size={20} color="white" />
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Details</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(currentOrder.status) }]}>
          <Ionicons name={getStatusIcon(currentOrder.status)} size={16} color="white" />
          <Text style={styles.statusText}>{currentOrder.status.toUpperCase()}</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Order Information */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="receipt-outline" size={20} color="#4CAF50" />
            <Text style={styles.sectionTitle}>Order Information</Text>
          </View>
          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Order Number:</Text>
              <Text style={styles.infoValue}>{currentOrder.orderNumber || `#${(currentOrder.id || currentOrder._id)?.slice(-8)}`}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Order Date:</Text>
              <Text style={styles.infoValue}>{formatDate(currentOrder.createdAt)}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Total Amount:</Text>
              <Text style={[styles.infoValue, styles.totalAmount]}>₹{currentOrder.totalPrice?.toFixed(2) || '0.00'}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Payment Method:</Text>
              <Text style={styles.infoValue}>Cash on Delivery</Text>
            </View>
          </View>
        </View>

        {/* Order Items */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="bag-outline" size={20} color="#4CAF50" />
            <Text style={styles.sectionTitle}>Order Items ({currentOrder.products?.length || 0})</Text>
          </View>
          {currentOrder.products?.map((item: any, index: number) => (
            <View key={index} style={styles.orderItem}>
              <View style={styles.itemHeader}>
                <Image 
                  source={{ 
                    uri: item.product?.image || 'https://via.placeholder.com/100x100?text=No+Image' 
                  }} 
                  style={styles.itemImage} 
                />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.product?.title || 'Product'}</Text>
                  <Text style={styles.itemPrice}>₹{item.price?.toFixed(2) || '0.00'}</Text>
                  <Text style={styles.itemQuantity}>Quantity: {item.quantity}</Text>
                </View>
              </View>
              <View style={styles.itemFooter}>
                <Text style={styles.itemTotalLabel}>Item Total:</Text>
                <Text style={styles.itemTotal}>₹{((item.price || 0) * (item.quantity || 0)).toFixed(2)}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Chat with Seller */}
        {currentOrder.products && currentOrder.products.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="chatbubbles-outline" size={20} color="#4CAF50" />
              <Text style={styles.sectionTitle}>Need Help?</Text>
            </View>
            <TouchableOpacity
              style={styles.chatWithSellerButton}
              onPress={() => {
                try {
                  console.log('OrderDetailsScreen - Chat with Seller - currentOrder:', currentOrder);
                  console.log('OrderDetailsScreen - Chat with Seller - products:', currentOrder.products);
                  
                  // Get the first product's seller ID
                  const firstProduct = currentOrder.products?.[0];
                  console.log('OrderDetailsScreen - Chat with Seller - firstProduct:', firstProduct);
                  
                  if (!firstProduct) {
                    Alert.alert('Error', 'No products found in this order');
                    return;
                  }
                  
                  if (!firstProduct.seller) {
                    Alert.alert('Error', 'Seller information not available for this product');
                    return;
                  }
                  
                  const sellerId = typeof firstProduct.seller === 'string' 
                    ? firstProduct.seller 
                    : (firstProduct.seller as any)?._id || (firstProduct.seller as any)?.id;
                  const sellerName = typeof firstProduct.seller === 'object' 
                    ? (firstProduct.seller as any)?.name || 'Seller'
                    : 'Seller';
                  
                  console.log('OrderDetailsScreen - Chat with Seller - sellerId:', sellerId);
                  console.log('OrderDetailsScreen - Chat with Seller - sellerName:', sellerName);
                  
                  if (!sellerId) {
                    Alert.alert('Error', 'Unable to determine seller ID');
                    return;
                  }
                  
                  // Navigate to ChatStack first, then to Chat screen
                  navigation.navigate('ChatStack', {
                    screen: 'Chat',
                    params: {
                      chatId: sellerId,
                      userName: sellerName,
                      recipientId: sellerId
                    }
                  });
                } catch (error) {
                  console.error('OrderDetailsScreen - Chat with Seller - Error:', error);
                  Alert.alert('Error', 'Failed to contact seller. Please try again.');
                }
              }}
            >
              <View style={styles.chatButtonContent}>
                <Ionicons name="person-outline" size={24} color="#4CAF50" />
                <View style={styles.chatButtonText}>
                  <Text style={styles.chatButtonTitle}>Chat with Seller</Text>
                  <Text style={styles.chatButtonSubtitle}>Get help with your order</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#666" />
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Delivery Address */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="location-outline" size={20} color="#4CAF50" />
            <Text style={styles.sectionTitle}>Delivery Address</Text>
          </View>
          <View style={styles.addressCard}>
            <View style={styles.addressHeader}>
              <View style={styles.addressIconContainer}>
                <Ionicons name="home" size={20} color="#4CAF50" />
              </View>
              <View style={styles.addressInfo}>
                <Text style={styles.addressTitle}>{currentOrder.shippingAddress?.fullName || 'Delivery Address'}</Text>
                <Text style={styles.addressType}>
                  {currentOrder.shippingAddress?.addressType || 'Home'}
                </Text>
              </View>
            </View>
            <View style={styles.addressDetails}>
              <Text style={styles.addressText}>
                {currentOrder.shippingAddress?.addressLine1}
              </Text>
              {currentOrder.shippingAddress?.addressLine2 && (
                <Text style={styles.addressText}>
                  {currentOrder.shippingAddress.addressLine2}
                </Text>
              )}
              <Text style={styles.addressText}>
                {currentOrder.shippingAddress?.city}, {currentOrder.shippingAddress?.state} {currentOrder.shippingAddress?.pincode}
              </Text>
              <Text style={styles.phoneText}>
                Phone: {currentOrder.shippingAddress?.phoneNumber}
              </Text>
            </View>
          </View>
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="calculator-outline" size={20} color="#4CAF50" />
            <Text style={styles.sectionTitle}>Order Summary</Text>
          </View>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Items ({currentOrder.products?.length || 0})</Text>
              <Text style={styles.summaryValue}>₹{currentOrder.totalPrice?.toFixed(2) || '0.00'}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Fee</Text>
              <Text style={styles.summaryValue}>₹0.00</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>₹{currentOrder.totalPrice?.toFixed(2) || '0.00'}</Text>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          {currentOrder.status === 'pending' && (
            <TouchableOpacity
              style={[styles.actionButton, styles.contactButton]}
              onPress={() => {
                try {
                  console.log('OrderDetailsScreen - currentOrder:', currentOrder);
                  console.log('OrderDetailsScreen - products:', currentOrder.products);
                  
                  // Get the first product's seller ID
                  const firstProduct = currentOrder.products?.[0];
                  console.log('OrderDetailsScreen - firstProduct:', firstProduct);
                  
                  if (!firstProduct) {
                    Alert.alert('Error', 'No products found in this order');
                    return;
                  }
                  
                  if (!firstProduct.seller) {
                    Alert.alert('Error', 'Seller information not available for this product');
                    return;
                  }
                  
                  const sellerId = typeof firstProduct.seller === 'string' 
                    ? firstProduct.seller 
                    : (firstProduct.seller as any)?._id || (firstProduct.seller as any)?.id;
                  const sellerName = typeof firstProduct.seller === 'object' 
                    ? (firstProduct.seller as any)?.name || 'Seller'
                    : 'Seller';
                  
                  console.log('OrderDetailsScreen - sellerId:', sellerId);
                  console.log('OrderDetailsScreen - sellerName:', sellerName);
                  
                  if (!sellerId) {
                    Alert.alert('Error', 'Unable to determine seller ID');
                    return;
                  }
                  
                  // Navigate to ChatStack first, then to Chat screen
                  navigation.navigate('ChatStack', {
                    screen: 'Chat',
                    params: {
                      chatId: sellerId,
                      userName: sellerName,
                      recipientId: sellerId
                    }
                  });
                } catch (error) {
                  console.error('OrderDetailsScreen - Error in contact seller:', error);
                  Alert.alert('Error', 'Failed to contact seller. Please try again.');
                }
              }}
            >
              <Ionicons name="chatbubble-outline" size={20} color="white" />
              <Text style={styles.actionButtonText}>Contact Seller</Text>
            </TouchableOpacity>
          )}

          {currentOrder.status === 'completed' && (
            <TouchableOpacity
              style={[styles.actionButton, styles.reorderButton]}
              onPress={() => Alert.alert('Order completed')}
            >
              <Text style={styles.actionButtonText}>Order complete</Text>
            </TouchableOpacity>
          )}

         
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    paddingVertical: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  infoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: '#1A1A1A',
    fontWeight: '600',
  },
  totalAmount: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '700',
  },
  orderItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  itemHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  itemImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: '#F5F5F5',
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4CAF50',
    marginBottom: 4,
  },
  itemQuantity: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  itemTotalLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 15,
    color: '#666',
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 15,
    color: '#1A1A1A',
    fontWeight: '600',
  },
  totalRow: {
    borderTopWidth: 2,
    borderTopColor: '#F0F0F0',
    paddingTop: 16,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#4CAF50',
  },
  addressCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  addressIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  addressInfo: {
    flex: 1,
  },
  addressTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  addressType: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  addressDetails: {
    marginBottom: 12,
  },
  addressText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 2,
  },
  phoneText: {
    fontSize: 14,
    color: '#666',
    fontWeight: 'bold',
  },
  actionsContainer: {
    paddingVertical: 20,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  contactButton: {
    backgroundColor: '#2196F3',
  },
  reorderButton: {
    backgroundColor: '#FF9800',
  },
  shareButton: {
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
  },
  shareButtonText: {
    color: '#4CAF50',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 40,
  },
  errorText: {
    fontSize: 16,
    color: '#f44336',
    marginBottom: 16,
    textAlign: 'center',
    fontWeight: '500',
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  retryButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  chatWithSellerButton: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  chatButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chatButtonText: {
    flex: 1,
    marginLeft: 12,
  },
  chatButtonTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  chatButtonSubtitle: {
    fontSize: 12,
    color: '#666',
  },
});

