import React, { useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store';
import { getCart, clearCart } from '../../store/slices/cart.slice';
import { getActiveAddress, getAllAddresses } from '../../store/slices/addresses.slice';
import { createOrder } from '../../store/slices/orders.slice';
import { HomeStackParamList } from '../../types/navigation';
import { CartItem, CartItemType, CreateOrderDto, CreateOrderItemDto } from '../../types/api';

type CheckoutScreenNavigationProp = StackNavigationProp<HomeStackParamList, 'Checkout'>;

export default function CheckoutScreen() {
  const navigation = useNavigation<CheckoutScreenNavigationProp>();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  
  const { cart, isLoading: cartLoading } = useAppSelector((state) => state.cart);
  const { activeAddress, addresses, isLoading: addressLoading } = useAppSelector((state) => state.addresses);
  const { isLoading: orderLoading } = useAppSelector((state) => state.orders);

  // Load cart and active address on component mount
  useEffect(() => {
    dispatch(getCart());
    dispatch(getActiveAddress());
    dispatch(getAllAddresses()); // Also get all addresses for debugging
  }, [dispatch]);

  // Debug: Log active address changes
  useEffect(() => {
    console.log('Active Address State:', activeAddress);
    console.log('All Addresses State:', addresses);
    console.log('Address Loading State:', addressLoading);
  }, [activeAddress, addresses, addressLoading]);

  const isLoading = cartLoading || addressLoading || orderLoading;
  const total = cart?.totalAmount || 0;

  // Helper function to get a valid address (active address or first available address)
  const getValidAddress = () => {
    if (activeAddress && activeAddress.fullName && activeAddress.addressLine1) {
      return activeAddress;
    }
    // If no active address, try to use the first available address
    if (addresses && addresses.length > 0) {
      const firstAddress = addresses[0];
      if (firstAddress && firstAddress.fullName && firstAddress.addressLine1) {
        console.log('Using first available address as fallback:', firstAddress);
        return firstAddress;
      }
    }
    return null;
  };

  const validAddress = getValidAddress();

  const handleConfirmOrder = async () => {
    if (!cart?.items || cart.items.length === 0) {
      return;
    }

    // Check if we have a valid address
    if (!validAddress) {
      console.log('No valid address found, showing alert');
      // You can add an Alert here to show error to user
      return;
    }

    try {
      // Prepare order items
      const orderItems: CreateOrderItemDto[] = cart.items.map(item => ({
        product: item.product._id || item.product.id,
        quantity: item.quantity,
        price: item.price,
      }));

      // Debug: Log the valid address being used
      console.log('Valid Address:', validAddress);
      
      // Prepare order data
      const orderData: CreateOrderDto = {
        products: orderItems,
        totalPrice: total,
        shippingAddress: {
          fullName: validAddress.fullName || '',
          phoneNumber: validAddress.phoneNumber || '',
          addressLine1: validAddress.addressLine1 || '',
          addressLine2: validAddress.addressLine2 || '',
          city: validAddress.city || '',
          state: validAddress.state || '',
          pincode: validAddress.pincode || '',
          addressType: validAddress.addressType || 'Home',
        },
      };
      
      // Debug: Log the order data being sent
      console.log('Order Data:', JSON.stringify(orderData, null, 2));

      // Create order
      const result = await dispatch(createOrder(orderData)).unwrap();
      
      // Clear cart after successful order creation
      await dispatch(clearCart()).unwrap();
      
      // Navigate to order success screen with real order ID
      navigation.navigate('OrderSuccess', { orderId: result.id || (result as any)._id });
      
    } catch (error) {
      console.error('Error creating order:', error);
      // You can add an alert here to show error to user
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 24 }} />
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Loading checkout details...</Text>
        </View>
      ) : (
        <ScrollView style={styles.content}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="location-outline" size={20} color="#4CAF50" />
              <Text style={styles.sectionTitle}>Delivery Address</Text>
            </View>
            {validAddress ? (
              <View style={styles.addressCard}>
                <View style={styles.addressHeader}>
                  <View style={styles.addressIconContainer}>
                    <Ionicons name="home" size={20} color="#4CAF50" />
                  </View>
                  <View style={styles.addressInfo}>
                    <Text style={styles.addressTitle}>Delivery Address</Text>
                    <Text style={styles.addressType}>
                      {validAddress.addressType || 'Home'}
                    </Text>
                  </View>
                </View>
                <View style={styles.addressDetails}>
                  <Text style={styles.addressText}>
                    {validAddress.addressLine1}
                  </Text>
                  {validAddress.addressLine2 && (
                    <Text style={styles.addressText}>
                      {validAddress.addressLine2}
                    </Text>
                  )}
                  <Text style={styles.addressText}>
                    {validAddress.city}, {validAddress.state} {validAddress.pincode}
                  </Text>
                </View>
                <TouchableOpacity 
                  style={styles.editAddressButton}
                  onPress={() => navigation.navigate('MyAddresses')}
                >
                  <Ionicons name="create-outline" size={16} color="#4CAF50" />
                  <Text style={styles.editAddressText}>Edit Address</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.addressCard}>
                <View style={styles.addressHeader}>
                  <View style={styles.addressIconContainer}>
                    <Ionicons name="location-outline" size={20} color="#666" />
                  </View>
                  <View style={styles.addressInfo}>
                    <Text style={styles.addressTitle}>No Address Selected</Text>
                    <Text style={styles.addressSubtitle}>Add an address to continue</Text>
                  </View>
                </View>
                <TouchableOpacity 
                  style={styles.addAddressButton}
                  onPress={() => navigation.navigate('AddAddress')}
                >
                  <Ionicons name="add" size={16} color="white" />
                  <Text style={styles.addAddressText}>Add Address</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="bag-outline" size={20} color="#4CAF50" />
              <Text style={styles.sectionTitle}>Order Items</Text>
            </View>
            {cart?.items && cart.items.length > 0 ? (
              cart.items.map((item: CartItem) => {
                const itemId = item._id || item.id;
                const isRental = item.itemType === CartItemType.RENT;
                const itemPrice = isRental ? (item.rentalDays || 1) * item.price : item.price;
                
                return (
                  <View key={itemId} style={styles.productCard}>
                    <View style={styles.itemHeader}>
                      <View style={styles.itemTypeBadge}>
                        <Ionicons 
                          name={isRental ? "time-outline" : "card-outline"} 
                          size={12} 
                          color={isRental ? "#FF6B35" : "#4CAF50"} 
                        />
                        <Text style={[
                          styles.itemTypeText,
                          { color: isRental ? "#FF6B35" : "#4CAF50" }
                        ]}>
                          {isRental ? 'RENT' : 'BUY'}
                        </Text>
                      </View>
                    </View>
                    
                    <View style={styles.productContent}>
                      <Image 
                        source={{ 
                          uri: item.product.image || 'https://via.placeholder.com/100x100?text=No+Image' 
                        }} 
                        style={styles.productImage} 
                      />
                      <View style={styles.productInfo}>
                        <Text style={styles.productTitle} numberOfLines={2}>
                          {item.product.title}
                        </Text>
                        <Text style={styles.productPrice}>
                          ₹{item.product.price.toFixed(2)}
                          {isRental && item.rentalDays && (
                            <Text style={styles.rentalInfo}> × {item.rentalDays} days</Text>
                          )}
                        </Text>
                        <View style={styles.productMeta}>
                          <Text style={styles.categoryText}>
                            {item.product.category || 'Uncategorized'}
                          </Text>
                          <Text style={styles.quantityText}>Qty: {item.quantity}</Text>
                        </View>
                        {isRental && item.rentalStartDate && item.rentalEndDate && (
                          <View style={styles.rentalDates}>
                            <Text style={styles.rentalDateText}>
                              📅 {new Date(item.rentalStartDate).toLocaleDateString()} - {new Date(item.rentalEndDate).toLocaleDateString()}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                    
                    <View style={styles.itemFooter}>
                      <Text style={styles.itemTotalLabel}>
                        {isRental ? 'Rental Total' : 'Item Total'}
                      </Text>
                      <Text style={styles.itemTotalPrice}>
                        ₹{(itemPrice * item.quantity).toFixed(2)}
                      </Text>
                    </View>
                  </View>
                );
              })
            ) : (
              <View style={styles.emptyCart}>
                <Ionicons name="cart-outline" size={48} color="#ccc" />
                <Text style={styles.emptyCartText}>Your cart is empty</Text>
              </View>
            )}
          </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="receipt-outline" size={20} color="#4CAF50" />
            <Text style={styles.sectionTitle}>Order Summary</Text>
          </View>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Items ({cart?.items?.length || 0})</Text>
              <Text style={styles.summaryValue}>₹{total.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Fee</Text>
              <Text style={styles.summaryValue}>₹0.00</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>₹{total.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="card-outline" size={20} color="#4CAF50" />
            <Text style={styles.sectionTitle}>Payment Method</Text>
          </View>
          <View style={styles.paymentCard}>
            <View style={styles.paymentMethod}>
              <View style={styles.paymentIconContainer}>
                <Ionicons name="cash-outline" size={20} color="#4CAF50" />
              </View>
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentText}>Cash on Delivery</Text>
                <Text style={styles.paymentSubtext}>Pay when you receive your order</Text>
              </View>
            </View>
            <View style={styles.paymentSelected}>
              <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
            </View>
          </View>
        </View>
        </ScrollView>
      )}

      <View style={styles.bottomActions}>
        <TouchableOpacity 
          style={[
            styles.confirmButton,
            (!cart?.items || cart.items.length === 0 || !validAddress) && styles.confirmButtonDisabled
          ]}
          onPress={handleConfirmOrder}
          disabled={!cart?.items || cart.items.length === 0 || !validAddress}
        >
          <Text style={styles.confirmButtonText}>
            Confirm Order - ₹{total.toFixed(2)}
          </Text>
        </TouchableOpacity>
      </View>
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
  addressSubtitle: {
    fontSize: 12,
    color: '#666',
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
  editAddressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
  },
  editAddressText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '600',
  },
  productCard: {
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
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F8FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  itemTypeText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  productContent: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 16,
    backgroundColor: '#F5F5F5',
  },
  productInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  productTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 6,
    lineHeight: 22,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4CAF50',
    marginBottom: 8,
  },
  rentalInfo: {
    fontSize: 12,
    color: '#FF6B35',
    fontWeight: '500',
  },
  productMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  categoryText: {
    fontSize: 11,
    color: '#666',
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    fontWeight: '500',
  },
  quantityText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  rentalDates: {
    marginTop: 4,
  },
  rentalDateText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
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
  itemTotalPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  emptyCart: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  emptyCartText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
    fontWeight: '500',
  },
  addAddressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  addAddressText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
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
  paymentCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentText: {
    fontSize: 16,
    color: '#1A1A1A',
    fontWeight: '600',
    marginBottom: 2,
  },
  paymentSubtext: {
    fontSize: 12,
    color: '#666',
  },
  paymentSelected: {
    marginLeft: 12,
  },
  bottomActions: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  confirmButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  confirmButtonDisabled: {
    backgroundColor: '#A5D6A7',
    shadowOpacity: 0.1,
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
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
});
