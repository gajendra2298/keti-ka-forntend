import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store';
import { getAllProducts } from '../../store/slices/products.slice';
import { SearchStackParamList } from '../../types/navigation';
import { Product } from '../../types/api';

type SearchResultsScreenNavigationProp = StackNavigationProp<SearchStackParamList, 'SearchResults'>;
type SearchResultsScreenRouteProp = RouteProp<SearchStackParamList, 'SearchResults'>;

export default function SearchResultsScreen() {
  const navigation = useNavigation<SearchResultsScreenNavigationProp>();
  const route = useRoute<SearchResultsScreenRouteProp>();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  
  const { query } = route.params;
  const { products, isLoading, error } = useAppSelector((state) => state.products);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);

  // Load products on component mount
  useEffect(() => {
    dispatch(getAllProducts());
  }, [dispatch]);

  // Filter products based on search query
  useEffect(() => {
    if (products && Array.isArray(products) && products.length > 0 && query) {
      const filtered = products.filter(product => {
        if (!product) return false;
        
        const searchQuery = (query || '').toLowerCase();
        
        // Safe property access with fallbacks
        const name = (product.title || '').toLowerCase();
        const description = (product.description || '').toLowerCase();
        const category = (product.category || '').toLowerCase();
        
        return name.includes(searchQuery) ||
               description.includes(searchQuery) ||
               category.includes(searchQuery);
      });
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts([]);
    }
  }, [products, query]);

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity 
      style={styles.productCard}
      onPress={() => {
        // Navigate to ProductDetails in HomeStack
        (navigation as any).navigate('HomeStack', { 
          screen: 'ProductDetails', 
          params: { productId: item._id || item.id } 
        });
      }}
    >
      <Image 
        source={{ 
          uri: item.image || 'https://via.placeholder.com/200x120?text=No+Image' 
        }} 
        style={styles.productImage} 
      />
      <View style={styles.productInfo}>
        <Text style={styles.productTitle}>{item.title || 'Untitled Product'}</Text>
        <Text style={styles.productPrice}>₹{(item.price || 0).toFixed(2)}</Text>
        <View style={styles.productMeta}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.category || 'Uncategorized'}</Text>
          </View>
          <View style={styles.stockInfo}>
            <Ionicons 
              name={(item.quantity || 0) > 0 ? "checkmark-circle" : "close-circle"} 
              size={16} 
              color={(item.quantity || 0) > 0 ? "#4CAF50" : "#FF5252"} 
            />
            <Text style={[
              styles.stockText,
              { color: (item.quantity || 0) > 0 ? "#4CAF50" : "#FF5252" }
            ]}>
              {(item.quantity || 0) > 0 ? `${item.quantity} available` : 'Out of stock'}
            </Text>
          </View>
        </View>
      </View>
      <TouchableOpacity style={styles.favoriteButton}>
        <Ionicons name="heart-outline" size={20} color="#666" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>"{query || 'Search Results'}"</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.resultsHeader}>
        <Text style={styles.resultsCount}>
          {filteredProducts.length} results found
        </Text>
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="filter" size={20} color="#4CAF50" />
          <Text style={styles.filterText}>Filter</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Loading products...</Text>
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          renderItem={renderProduct}
          keyExtractor={(item, index) => item.id || (item as any)._id || `product-${index}`}
          contentContainerStyle={styles.productsList}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="search-outline" size={64} color="#ccc" />
              <Text style={styles.emptyStateText}>No products found</Text>
              <Text style={styles.emptyStateSubtext}>
                Try adjusting your search terms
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
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'white',
  },
  resultsCount: {
    fontSize: 14,
    color: '#666',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#4CAF50',
    borderRadius: 15,
  },
  filterText: {
    color: '#4CAF50',
    fontSize: 14,
    marginLeft: 4,
  },
  productsList: {
    padding: 20,
  },
  productCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productImage: {
    width: 100,
    height: 100,
    borderRadius: 10,
    marginRight: 15,
  },
  productInfo: {
    flex: 1,
  },
  productTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  productPrice: {
    fontSize: 18,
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
  categoryText: {
    color: '#4CAF50',
    fontSize: 12,
    fontWeight: '500',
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
  favoriteButton: {
    padding: 8,
    alignSelf: 'flex-start',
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
