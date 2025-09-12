import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  TextInput,
  RefreshControl,
  Alert,
  ActivityIndicator,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store';
import { getAllProducts, clearError } from '../../store/slices/products.slice';
import { getCart } from '../../store/slices/cart.slice';
import { HomeStackParamList } from '../../types/navigation';
import { Product } from '../../types/api';

type HomeScreenNavigationProp = StackNavigationProp<HomeStackParamList, 'Home'>;

export default function HomeScreen() {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  
  const { products, isLoading, error } = useAppSelector((state) => state.products);
  const { itemCount } = useAppSelector((state) => state.cart);
  const { user } = useAppSelector((state) => state.auth);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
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
  const screenHeight = screenData.height;

  const recentSearches = ['Tractor', 'Pickup Truck', 'Hammer', 'Seeds', 'Fertilizer'];
  const popularCategories = [
    { name: 'Tractors', icon: 'car-outline', category: 'tractor' },
    { name: 'Trucks', icon: 'car-sport-outline', category: 'truck' },
    { name: 'Tools', icon: 'hammer-outline', category: 'tools' },
    { name: 'Seeds', icon: 'leaf-outline', category: 'seeds' },
  ];

  // Load products on component mount
  useEffect(() => {
    dispatch(getAllProducts());
    dispatch(getCart());
  }, [dispatch]);

  // Filter products based on search query
  useEffect(() => {
    if (searchQuery.trim()) {
      const filtered = products.filter(product =>
        product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (product.category && product.category.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
  }, [searchQuery, products]);

  // Handle refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        dispatch(getAllProducts()).unwrap(),
        dispatch(getCart()).unwrap(),
      ]);
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setRefreshing(false);
    }
  }, [dispatch]);

  // Show error alerts
  useEffect(() => {
    if (error) {
      Alert.alert('Error', error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  // Refresh data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      dispatch(getAllProducts());
      dispatch(getCart());
    }, [dispatch])
  );

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleCategoryPress = (category: string) => {
    setSearchQuery(category);
  };

  const renderProduct = ({ item }: { item: Product }) => {
    const productCardWidth = isTablet ? (screenWidth - 60) / (isLandscape ? 4 : 3) : 200;
    
    return (
      <TouchableOpacity
        style={[styles.productCard, { width: productCardWidth }]}
        onPress={() => navigation.navigate('ProductDetails', { productId: item._id || item.id })}
      >
        <Image 
          source={{ 
            uri: item.image || 'https://via.placeholder.com/200x120?text=No+Image' 
          }} 
          style={[styles.productImage, { height: isTablet ? 150 : 120 }]} 
        />
        <View style={styles.productInfo}>
          <Text style={[styles.productTitle, { fontSize: isTablet ? 16 : 14 }]} numberOfLines={2}>{item.title}</Text>
          <Text style={[styles.productPrice, { fontSize: isTablet ? 18 : 16 }]}>₹{item.price.toFixed(2)}</Text>
          <View style={styles.productMeta}>
            <View style={styles.categoryBadge}>
              <Text style={[styles.categoryText, { fontSize: isTablet ? 13 : 12 }]}>{item.category || 'Uncategorized'}</Text>
            </View>
            <View style={styles.stockInfo}>
              <Ionicons 
                name={item.quantity > 0 ? "checkmark-circle" : "close-circle"} 
                size={isTablet ? 18 : 16} 
                color={item.quantity > 0 ? "#4CAF50" : "#FF5252"} 
              />
              <Text style={[
                styles.stockText,
                { 
                  color: item.quantity > 0 ? "#4CAF50" : "#FF5252",
                  fontSize: isTablet ? 13 : 12
                }
              ]}>
                {item.quantity > 0 ? `${item.quantity} available` : 'Out of stock'}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="search-outline" size={64} color="#ccc" />
      <Text style={styles.emptyStateText}>No products found</Text>
      <Text style={styles.emptyStateSubtext}>
        {searchQuery ? 'Try adjusting your search terms' : 'Products will appear here'}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#4CAF50']}
            tintColor="#4CAF50"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.header, { paddingHorizontal: isTablet ? 30 : 20 }]}>
          <View style={styles.headerContent}>
            <Text style={[styles.headerTitle, { fontSize: isTablet ? 24 : 20 }]}>Welcome to Khetiwala</Text>
            <Text style={[styles.headerSubtitle, { fontSize: isTablet ? 16 : 14 }]}>
              {user ? `Hello, ${user.name}!` : 'Find agricultural products & equipment'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.cartButton}
            onPress={() => navigation.navigate('Cart')}
          >
            <Ionicons name="cart" size={isTablet ? 28 : 24} color="#4CAF50" />
            {itemCount > 0 && (
              <View style={styles.cartBadge}>
                <Text style={styles.cartBadgeText}>{itemCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={[styles.searchSection, { paddingHorizontal: isTablet ? 30 : 20 }]}>
          <View style={[styles.searchContainer, { minHeight: isTablet ? 60 : 50 }]}>
            <Ionicons name="search" size={isTablet ? 24 : 20} color="#666" style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, { fontSize: isTablet ? 18 : 16 }]}
              placeholder="Search products, equipment, seeds..."
              value={searchQuery}
              onChangeText={handleSearch}
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={isTablet ? 24 : 20} color="#666" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {!searchQuery && (
          <>
            <View style={[styles.recentSearches, { paddingHorizontal: isTablet ? 30 : 20 }]}>
              <Text style={[styles.sectionTitle, { fontSize: isTablet ? 18 : 16 }]}>Recent Searches</Text>
              <View style={styles.searchTags}>
                {recentSearches.map((search, index) => (
                  <TouchableOpacity 
                    key={index} 
                    style={[styles.searchTag, { paddingHorizontal: isTablet ? 16 : 12, paddingVertical: isTablet ? 8 : 6 }]}
                    onPress={() => handleSearch(search)}
                  >
                    <Text style={[styles.searchTagText, { fontSize: isTablet ? 16 : 14 }]}>{search}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={[styles.popularCategories, { paddingHorizontal: isTablet ? 30 : 20 }]}>
              <Text style={[styles.sectionTitle, { fontSize: isTablet ? 18 : 16 }]}>Popular Categories</Text>
              <View style={[styles.categoryGrid, { 
                justifyContent: isTablet ? 'flex-start' : 'space-around',
                flexWrap: isTablet ? 'wrap' : 'nowrap',
                gap: isTablet ? 20 : 0
              }]}>
                {popularCategories.map((category, index) => (
                  <TouchableOpacity 
                    key={index} 
                    style={[styles.categoryCard, { 
                      minWidth: isTablet ? 120 : 80,
                      padding: isTablet ? 20 : 15
                    }]}
                    onPress={() => handleCategoryPress(category.category)}
                  >
                    <Ionicons name={category.icon as any} size={isTablet ? 40 : 30} color="#4CAF50" />
                    <Text style={[styles.categoryText, { fontSize: isTablet ? 14 : 12 }]}>{category.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </>
        )}

        <View style={[styles.productsSection, { paddingHorizontal: isTablet ? 30 : 20 }]}>
          <View style={styles.productsHeader}>
            <Text style={[styles.sectionTitle, { fontSize: isTablet ? 18 : 16 }]}>
              {searchQuery ? `Search Results (${filteredProducts.length})` : 'Featured Products'}
            </Text>
            {isLoading && <ActivityIndicator size="small" color="#4CAF50" />}
          </View>
          
          {isLoading && filteredProducts.length === 0 ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#4CAF50" />
              <Text style={[styles.loadingText, { fontSize: isTablet ? 16 : 14 }]}>Loading products...</Text>
            </View>
          ) : (
            <View style={styles.productsContainer}>
              {isTablet ? (
                // Grid layout for tablets
                <View style={styles.productsGrid}>
                  {filteredProducts.map((item, index) => (
                    <View key={item.id || (item as any)._id || `product-${index}`} style={styles.gridItem}>
                      {renderProduct({ item })}
                    </View>
                  ))}
                </View>
              ) : (
                // Horizontal scroll for phones
                <FlatList
                  data={filteredProducts}
                  renderItem={renderProduct}
                  keyExtractor={(item, index) => item.id || (item as any)._id || `product-${index}`}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.productsList}
                  ListEmptyComponent={renderEmptyState}
                />
              )}
              {filteredProducts.length === 0 && !isLoading && renderEmptyState()}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  cartButton: {
    position: 'relative',
    padding: 8,
  },
  cartBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#FF5252',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartBadgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  searchSection: {
    paddingVertical: 15,
    backgroundColor: 'white',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    minHeight: 50,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  recentSearches: {
    paddingVertical: 15,
    backgroundColor: 'white',
    marginTop: 5,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  searchTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  searchTag: {
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  searchTagText: {
    color: '#4CAF50',
    fontSize: 14,
  },
  popularCategories: {
    paddingVertical: 15,
    backgroundColor: 'white',
    marginTop: 5,
  },
  categoryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  categoryCard: {
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    minWidth: 80,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  categoryText: {
    marginTop: 8,
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
    fontWeight: '500',
   
  },
  productsSection: {
    paddingVertical: 15,
    backgroundColor: 'white',
    marginTop: 5,
    minHeight: 300,
  },
  productsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  productsList: {
    paddingRight: 20,
  },
  productCard: {
    marginRight: 15,
    backgroundColor: 'white',
    borderRadius: 12,    
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  productImage: {
    width: '100%',
    height: 120,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  productInfo: {
    padding: 12,
  },
  productTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
    lineHeight: 18,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 8,
  },
  productMeta: {
    flexDirection: 'column',
    gap: 4,
  },
  categoryBadge: {
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },

  stockInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stockText: {
    fontSize: 12,
    fontWeight: '500',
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
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  productsContainer: {
    flex: 1,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 15,
  },
  gridItem: {
    marginBottom: 15,
  },
});
