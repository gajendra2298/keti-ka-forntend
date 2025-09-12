import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { HomeStackParamList } from '../../types/navigation';
import { useAppDispatch, useAppSelector } from '../../store';
import { getMyOrders } from '../../store/slices/orders.slice';

type MyOrdersScreenNavigationProp = StackNavigationProp<HomeStackParamList, 'MyOrders'>;

export default function MyOrdersScreen() {
  const navigation = useNavigation<MyOrdersScreenNavigationProp>();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { myOrders, isLoading, error } = useAppSelector((state) => state.orders);
  
  // Debug logging
  useEffect(() => {
    console.log('MyOrdersScreen - Redux state:', { myOrders, isLoading, error });
    console.log('MyOrdersScreen - myOrders type:', typeof myOrders);
    console.log('MyOrdersScreen - myOrders is array:', Array.isArray(myOrders));
    console.log('MyOrdersScreen - myOrders length:', myOrders?.length || 0);
  }, [myOrders, isLoading, error]);
  const [activeTab, setActiveTab] = useState<'purchased' | 'rent'>('purchased');
  const [refreshing, setRefreshing] = useState(false);
  const [screenData, setScreenData] = useState(Dimensions.get('window'));

  // Handle screen size changes and orientation
  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setScreenData(window);
    });

    return () => subscription?.remove();
  }, []);

  // Calculate responsive values
  const isTablet = screenData.width >= 768;
  const isLandscape = screenData.width > screenData.height;
  const screenWidth = screenData.width;

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      console.log('Loading orders...');
      const result = await dispatch(getMyOrders()).unwrap();
      console.log('Orders loaded successfully:', result);
      console.log('Orders count:', result?.length || 0);
    } catch (error) {
      console.error('Failed to load orders:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  const renderOrder = ({ item }: { item: any }) => {
    // Handle the correct order structure from backend
    const order = item;
    const firstProduct = order.products && order.products.length > 0 ? order.products[0] : null;
    const productCount = order.products ? order.products.length : 0;
    
    const getStatusColor = (status: string) => {
      switch (status) {
        case 'completed':
          return { bg: '#E8F5E8', text: '#4CAF50', icon: 'checkmark-circle' };
        case 'pending':
          return { bg: '#FFF3E0', text: '#FF9800', icon: 'time-outline' };
        case 'cancelled':
          return { bg: '#FFEBEE', text: '#F44336', icon: 'close-circle' };
        case 'processing':
          return { bg: '#E3F2FD', text: '#2196F3', icon: 'refresh-outline' };
        default:
          return { bg: '#F5F5F5', text: '#666', icon: 'help-circle-outline' };
      }
    };

    const statusInfo = getStatusColor(order.status);
    
    return (
      <TouchableOpacity 
        style={[
          styles.orderCard,
          { 
            marginHorizontal: isTablet ? 0 : 0,
            marginBottom: isTablet ? 20 : 15,
            padding: isTablet ? 20 : 15,
          }
        ]}
        onPress={() => navigation.navigate('OrderDetails', { orderId: order.id || order._id })}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <View style={styles.orderNumberSection}>
            <Ionicons name="receipt-outline" size={isTablet ? 18 : 16} color="#666" />
            <Text style={[styles.orderNumberText, { fontSize: isTablet ? 14 : 12 }]}>
              {order.orderNumber || `#${order.id?.slice(-8) || 'N/A'}`}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusInfo.bg }]}>
            <Ionicons name={statusInfo.icon as any} size={isTablet ? 16 : 14} color={statusInfo.text} />
            <Text style={[styles.statusText, { color: statusInfo.text, fontSize: isTablet ? 13 : 12 }]}>
              {order.status?.charAt(0).toUpperCase() + order.status?.slice(1) || 'Unknown'}
            </Text>
          </View>
        </View>

        <View style={styles.cardContent}>
          <View style={styles.imageContainer}>
            {firstProduct && firstProduct.product ? (
              <Image 
                source={{ 
                  uri: firstProduct.product.image || 'https://via.placeholder.com/100x100?text=No+Image' 
                }} 
                style={[
                  styles.productImage,
                  { 
                    width: isTablet ? 100 : 80,
                    height: isTablet ? 100 : 80,
                    borderRadius: isTablet ? 12 : 10,
                  }
                ]} 
              />
            ) : (
              <View style={[
                styles.productImage,
                styles.placeholderImage,
                { 
                  width: isTablet ? 100 : 80,
                  height: isTablet ? 100 : 80,
                  borderRadius: isTablet ? 12 : 10,
                }
              ]}>
                <Ionicons name="bag-outline" size={isTablet ? 40 : 32} color="#ccc" />
              </View>
            )}
            {productCount > 1 && (
              <View style={styles.moreItemsBadge}>
                <Text style={[styles.moreItemsText, { fontSize: isTablet ? 12 : 10 }]}>
                  +{productCount - 1}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.orderInfo}>
            <Text style={[styles.productTitle, { fontSize: isTablet ? 18 : 16 }]}>
              {firstProduct && firstProduct.product ? firstProduct.product.title : 'Order Items'}
            </Text>
            {productCount > 1 && (
              <Text style={[styles.productSubtitle, { fontSize: isTablet ? 14 : 12 }]}>
                +{productCount - 1} more item{productCount - 1 > 1 ? 's' : ''}
              </Text>
            )}
            
            <View style={styles.priceSection}>
              <Text style={[styles.productPrice, { fontSize: isTablet ? 22 : 18 }]}>
                ₹{order.totalPrice?.toFixed(2) || '0.00'}
              </Text>
              <View style={styles.orderTypeBadge}>
                <Ionicons 
                  name={activeTab === 'purchased' ? 'card-outline' : 'time-outline'} 
                  size={isTablet ? 16 : 14} 
                  color="#4CAF50" 
                />
                <Text style={[styles.orderTypeText, { fontSize: isTablet ? 12 : 10 }]}>
                  {activeTab === 'purchased' ? 'Purchase' : 'Rental'}
                </Text>
              </View>
            </View>

            <View style={styles.dateSection}>
              <View style={styles.dateItem}>
                <Ionicons name="calendar-outline" size={isTablet ? 16 : 14} color="#666" />
                <Text style={[styles.orderDate, { fontSize: isTablet ? 14 : 12 }]}>
                  {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Unknown date'}
                </Text>
              </View>
              {order.status === 'completed' && order.updatedAt && (
                <View style={styles.dateItem}>
                  <Ionicons name="checkmark-circle-outline" size={isTablet ? 16 : 14} color="#4CAF50" />
                  <Text style={[styles.deliveryDate, { fontSize: isTablet ? 14 : 12 }]}>
                    {new Date(order.updatedAt).toLocaleDateString()}
                  </Text>
                </View>
              )}
            </View>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <TouchableOpacity style={styles.viewDetailsButton}  onPress={() => navigation.navigate('OrderDetails', { orderId: order.id || order._id })}>
            <Text style={[styles.viewDetailsText, { fontSize: isTablet ? 14 : 12 }]}>
              View Details
            </Text>
            <Ionicons name="chevron-forward" size={isTablet ? 16 : 14} color="#4CAF50" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.header, { paddingHorizontal: isTablet ? 30 : 20 }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={isTablet ? 28 : 24} color="#333" />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { fontSize: isTablet ? 22 : 18 }]}>{t('orders')}</Text>
        <View style={{ width: isTablet ? 28 : 24 }} />
      </View>

      <View style={[styles.tabContainer, { paddingHorizontal: isTablet ? 30 : 0 }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'purchased' && styles.activeTab]}
          onPress={() => setActiveTab('purchased')}
        >
          <Ionicons 
            name="card-outline" 
            size={isTablet ? 20 : 18} 
            color={activeTab === 'purchased' ? '#4CAF50' : '#666'} 
            style={{ marginRight: 8 }}
          />
          <Text style={[styles.tabText, activeTab === 'purchased' && styles.activeTabText, { fontSize: isTablet ? 18 : 16 }]}>
            {t('purchasedItems')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'rent' && styles.activeTab]}
          onPress={() => setActiveTab('rent')}
        >
          <Ionicons 
            name="time-outline" 
            size={isTablet ? 20 : 18} 
            color={activeTab === 'rent' ? '#4CAF50' : '#666'} 
            style={{ marginRight: 8 }}
          />
          <Text style={[styles.tabText, activeTab === 'rent' && styles.activeTabText, { fontSize: isTablet ? 18 : 16 }]}>
            {t('rentItems')}
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={[styles.loadingText, { fontSize: isTablet ? 18 : 16 }]}>Loading orders...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={isTablet ? 64 : 48} color="#f44336" />
          <Text style={[styles.errorText, { fontSize: isTablet ? 18 : 16 }]}>Failed to load orders</Text>
          <TouchableOpacity style={[styles.retryButton, { paddingHorizontal: isTablet ? 32 : 24, paddingVertical: isTablet ? 16 : 12 }]} onPress={loadOrders}>
            <Ionicons name="refresh" size={isTablet ? 20 : 18} color="#fff" style={{ marginRight: 8 }} />
            <Text style={[styles.retryButtonText, { fontSize: isTablet ? 16 : 14 }]}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={myOrders}
          renderItem={renderOrder}
          keyExtractor={(item, index) => item.id || (item as any)._id || `order-${index}`}
          contentContainerStyle={[
            styles.ordersList,
            { 
              paddingHorizontal: isTablet ? 30 : 20,
              paddingTop: isTablet ? 20 : 15,
            }
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={handleRefresh}
              colors={['#4CAF50']}
              tintColor="#4CAF50"
            />
          }
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Ionicons name="bag-outline" size={isTablet ? 80 : 64} color="#ccc" />
              <Text style={[styles.emptyText, { fontSize: isTablet ? 18 : 16 }]}>No orders found</Text>
              <Text style={[styles.emptySubtext, { fontSize: isTablet ? 16 : 14 }]}>
                Your {activeTab === 'purchased' ? 'purchase' : 'rental'} history will appear here
              </Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    fontWeight: 'bold',
    color: '#333',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginTop: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  activeTab: {
    borderBottomColor: '#4CAF50',
    backgroundColor: '#F8FFF8',
  },
  tabText: {
    color: '#666',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  ordersList: {
    paddingBottom: 20,
  },
  orderCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
    marginBottom: 12,
  },
  orderNumberSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderNumberText: {
    marginLeft: 6,
    color: '#666',
    fontWeight: '500',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    marginLeft: 4,
    fontWeight: 'bold',
  },
  cardContent: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  imageContainer: {
    position: 'relative',
    marginRight: 15,
  },
  productImage: {
    backgroundColor: '#F8F8F8',
  },
  placeholderImage: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  moreItemsBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  moreItemsText: {
    color: 'white',
    fontWeight: 'bold',
  },
  orderInfo: {
    flex: 1,
  },
  productTitle: {
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
    lineHeight: 22,
  },
  productSubtitle: {
    color: '#666',
    marginBottom: 8,
    fontStyle: 'italic',
  },
  priceSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  productPrice: {
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  orderTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  orderTypeText: {
    marginLeft: 4,
    color: '#4CAF50',
    fontWeight: '500',
  },
  dateSection: {
    gap: 6,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderDate: {
    marginLeft: 6,
    color: '#666',
  },
  deliveryDate: {
    marginLeft: 6,
    color: '#4CAF50',
    fontWeight: '500',
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: '#F5F5F5',
    paddingTop: 12,
  },
  viewDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FFF8',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8F5E8',
  },
  viewDetailsText: {
    color: '#4CAF50',
    fontWeight: '600',
    marginRight: 6,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorText: {
    color: '#f44336',
    marginBottom: 16,
    textAlign: 'center',
    marginTop: 16,
  },
  retryButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    color: '#666',
    marginTop: 16,
    fontWeight: '600',
  },
  emptySubtext: {
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});
