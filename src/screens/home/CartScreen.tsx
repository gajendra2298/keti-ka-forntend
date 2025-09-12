import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store';
import { getCart, updateCartItem, removeFromCart, clearCart } from '../../store/slices/cart.slice';
import { HomeStackParamList } from '../../types/navigation';
import { CartItem, CartItemType } from '../../types/api';

type CartScreenNavigationProp = StackNavigationProp<HomeStackParamList, 'Cart'>;

export default function CartScreen() {
  const navigation = useNavigation<CartScreenNavigationProp>();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  
  const { cart, isLoading, error } = useAppSelector((state) => state.cart);
  const [quantities, setQuantities] = useState<{[key: string]: number}>({});

  // Load cart on component mount
  useEffect(() => {
    dispatch(getCart());
  }, [dispatch]);

  // Update quantities when cart changes
  useEffect(() => {
    console.log('Cart changed:', cart);
    if (cart?.items) {
      console.log('Cart items:', cart.items);
      const newQuantities: {[key: string]: number} = {};
      cart.items.forEach(item => {
        const itemId = item._id || item.id;
        console.log('Processing item:', item, 'itemId:', itemId);
        newQuantities[itemId] = item.quantity;
      });
      console.log('New quantities:', newQuantities);
      setQuantities(newQuantities);
    }
  }, [cart]);

  // Refresh cart when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      dispatch(getCart());
    }, [dispatch])
  );

  // Show error alerts
  useEffect(() => {
    if (error) {
      Alert.alert('Error', error);
    }
  }, [error]);

  const handleQuantityChange = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) {
      Alert.alert(
        'Remove Item',
        'Are you sure you want to remove this item from your cart?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Remove', style: 'destructive', onPress: () => handleRemoveItem(itemId) }
        ]
      );
      return;
    }

    try {
      await dispatch(updateCartItem({
        itemId,
        itemData: { quantity: newQuantity }
      })).unwrap();
      setQuantities(prev => ({ ...prev, [itemId]: newQuantity }));
    } catch (error) {
      console.error('Error updating cart item:', error);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      await dispatch(removeFromCart(itemId)).unwrap();
    } catch (error) {
      console.error('Error removing cart item:', error);
    }
  };

  const handleClearCart = () => {
    Alert.alert(
      'Clear Cart',
      'Are you sure you want to remove all items from your cart?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: () => dispatch(clearCart()) }
      ]
    );
  };

  const handleCheckout = () => {
    if (!cart || !cart.items || cart.items.length === 0) {
      Alert.alert('Empty Cart', 'Your cart is empty. Add some items to proceed.');
      return;
    }
    navigation.navigate('Checkout');
  };

  const renderCartItem = (item: CartItem) => {
    const itemId = item._id || item.id;
    const isRental = item.itemType === CartItemType.RENT;
    const itemPrice = isRental ? (item.rentalDays || 1) * item.price : item.price;
    
    console.log('Rendering cart item:', item, 'itemId:', itemId);
    return (
      <View key={itemId} style={styles.cartItem}>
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
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => handleRemoveItem(itemId)}
          >
            <Ionicons name="close" size={18} color="#FF5252" />
          </TouchableOpacity>
        </View>

        <View style={styles.itemContent}>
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
              <View style={styles.stockInfo}>
                <Ionicons 
                  name={item.product.quantity > 0 ? "checkmark-circle" : "close-circle"} 
                  size={12} 
                  color={item.product.quantity > 0 ? "#4CAF50" : "#FF5252"} 
                />
                <Text style={[
                  styles.stockText,
                  { color: item.product.quantity > 0 ? "#4CAF50" : "#FF5252" }
                ]}>
                  {item.product.quantity > 0 ? 'Available' : 'Unavailable'}
                </Text>
              </View>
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
          <View style={styles.quantityControls}>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => handleQuantityChange(itemId, quantities[itemId] - 1)}
            >
              <Ionicons name="remove" size={16} color="#4CAF50" />
            </TouchableOpacity>
            <TextInput
              style={styles.quantityInput}
              value={quantities[itemId]?.toString() || '1'}
              onChangeText={(text) => {
                const newQuantity = parseInt(text) || 1;
                if (newQuantity !== quantities[itemId]) {
                  handleQuantityChange(itemId, newQuantity);
                }
              }}
              keyboardType="numeric"
              selectTextOnFocus
            />
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => handleQuantityChange(itemId, quantities[itemId] + 1)}
              disabled={item.product.quantity <= quantities[itemId]}
            >
              <Ionicons name="add" size={16} color="#4CAF50" />
            </TouchableOpacity>
          </View>
          <View style={styles.itemTotal}>
            <Text style={styles.itemTotalLabel}>
              {isRental ? 'Rental Total' : 'Total'}
            </Text>
            <Text style={styles.itemTotalPrice}>
              ₹{(itemPrice * quantities[itemId]).toFixed(2)}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderEmptyCart = () => (
    <View style={styles.emptyCart}>
      <Ionicons name="cart-outline" size={80} color="#ccc" />
      <Text style={styles.emptyCartText}>Your cart is empty</Text>
      <Text style={styles.emptyCartSubtext}>Add some products to get started</Text>
      <TouchableOpacity
        style={styles.continueShoppingButton}
        onPress={() => navigation.navigate('Home')}
      >
        <Text style={styles.continueShoppingText}>Continue Shopping</Text>
      </TouchableOpacity>
    </View>
  );

  if (isLoading && (!cart || !cart.items || cart.items.length === 0)) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Shopping Cart</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Loading cart...</Text>
        </View>
      </SafeAreaView>
    );
  }

  console.log('Cart display check - cart:', cart, 'items:', cart?.items, 'length:', cart?.items?.length);
  
  if (!cart || !cart.items || cart.items.length === 0) {
    console.log('Showing empty cart');
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Shopping Cart</Text>
          <View style={{ width: 24 }} />
        </View>
        {renderEmptyCart()}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Shopping Cart ({cart.items?.length || 0})</Text>
        <TouchableOpacity onPress={handleClearCart}>
          <Ionicons name="trash-outline" size={24} color="#FF5252" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {cart.items?.map(renderCartItem) || []}

        <View style={styles.summary}>
          <View style={styles.summaryHeader}>
            <Ionicons name="receipt-outline" size={20} color="#4CAF50" />
            <Text style={styles.summaryTitle}>Order Summary</Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Items ({cart.items?.length || 0})</Text>
            <Text style={styles.summaryValue}>₹{(cart.totalAmount || 0).toFixed(2)}</Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery Fee</Text>
            <Text style={styles.summaryValue}>₹0.00</Text>
          </View>
          
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>₹{(cart.totalAmount || 0).toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomActions}>
        <TouchableOpacity 
          style={styles.checkoutButton}
          onPress={handleCheckout}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Text style={styles.checkoutText}>
              Proceed to Checkout - ₹{(cart.totalAmount || 0).toFixed(2)}
            </Text>
          )}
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
  cartItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginVertical: 8,
    padding: 16,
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
  itemContent: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  productImage: {
    width: 90,
    height: 90,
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
  stockInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stockText: {
    fontSize: 11,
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
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  quantityButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0F8FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  quantityInput: {
    width: 50,
    height: 36,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    fontSize: 14,
    fontWeight: '600',
    backgroundColor: 'white',
  },
  removeButton: {
    padding: 4,
  },
  itemTotal: {
    alignItems: 'flex-end',
  },
  itemTotalLabel: {
    fontSize: 11,
    color: '#666',
    marginBottom: 2,
  },
  itemTotalPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  emptyCart: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyCartText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#666',
    marginTop: 20,
    marginBottom: 8,
  },
  emptyCartSubtext: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginBottom: 32,
  },
  continueShoppingButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  continueShoppingText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  summary: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginVertical: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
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
  bottomActions: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  checkoutButton: {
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
  checkoutText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
});
