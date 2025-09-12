import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { HomeStackParamList } from '../../types/navigation';
import { useAppDispatch, useAppSelector } from '../../store';
import { getProductById } from '../../store/slices/products.slice';
import { addToCart, getCart } from '../../store/slices/cart.slice';
import { CartItemType } from '../../types/api';

type ProductDetailsScreenNavigationProp = StackNavigationProp<HomeStackParamList, 'ProductDetails'>;
type ProductDetailsScreenRouteProp = RouteProp<HomeStackParamList, 'ProductDetails'>;

export default function ProductDetailsScreen() {
  const navigation = useNavigation<ProductDetailsScreenNavigationProp>();
  const route = useRoute<ProductDetailsScreenRouteProp>();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { currentProduct, isLoading, error } = useAppSelector((state) => state.products);
  const { cart } = useAppSelector((state) => state.cart);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isInCart, setIsInCart] = useState(false);

  const { productId } = route.params;

  useEffect(() => {
    if (productId) {
      dispatch(getProductById(productId));
      dispatch(getCart()); // Also fetch cart to check if product is already in cart
    }
  }, [productId, dispatch]);

  // Check if product is already in cart
  useEffect(() => {
    if (cart && currentProduct) {
      const productInCart = cart.items?.some(item => {
        // Handle both cases: item.product as object or as string
        const itemProductId = typeof item.product === 'object' 
          ? (item.product._id || item.product.id)
          : item.product;
        const currentProductId = currentProduct._id || currentProduct.id;
        return String(itemProductId) === String(currentProductId);
      });
      setIsInCart(!!productInCart);
    }
  }, [cart, currentProduct]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Loading product...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !currentProduct) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            {error || 'Product not found'}
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => dispatch(getProductById(productId))}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const product = currentProduct;

  const handleBook = async () => {
    // If already in cart, navigate to cart
    if (isInCart) {
      navigation.navigate('Cart');
      return;
    }

    try {
      // Determine item type based on product type
      const itemType = product.productType === 'rent' || product.productType === 'both' 
        ? CartItemType.RENT 
        : CartItemType.SALE;
      
      await dispatch(addToCart({
        productId: product._id || product.id,
        quantity: 1,
        itemType: itemType,
      })).unwrap();
      
      setIsInCart(true);
      Alert.alert('Success', 'Product added to cart!', [
        { text: 'OK', onPress: () => navigation.navigate('Cart') }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to add product to cart');
    }
  };

  const handleAddToCart = async () => {
    // If already in cart, navigate to cart
    if (isInCart) {
      navigation.navigate('Cart');
      return;
    }

    try {
      // Determine item type based on product type
      const itemType = product.productType === 'rent' || product.productType === 'both' 
        ? CartItemType.RENT 
        : CartItemType.SALE;
      
      await dispatch(addToCart({
        productId: product._id || product.id,
        quantity: 1,
        itemType: itemType,
      })).unwrap();
      
      setIsInCart(true);
      Alert.alert('Success', 'Product added to cart!');
    } catch (error) {
      Alert.alert('Error', 'Failed to add product to cart');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('productDetails')}</Text>
        <TouchableOpacity onPress={() => setIsFavorite(!isFavorite)}>
          <Ionicons 
            name={isFavorite ? "heart" : "heart-outline"} 
            size={24} 
            color={isFavorite ? "#FF6B6B" : "#333"} 
          />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <Image source={{ uri: product.image }} style={styles.productImage} />
        
        <View style={styles.productInfo}>
          <Text style={styles.productTitle}>{product.title}</Text>
          <Text style={styles.productPrice}>${product.price.toFixed(2)}</Text>
          
          <View style={styles.ratingContainer}>
            <View style={styles.rating}>
              <Ionicons name="star" size={16} color="#FFD700" />
              <Text style={styles.ratingText}>4.5</Text>
            </View>
            <Text style={styles.distance}>Available for pickup</Text>
          </View>

          <View style={styles.tagsContainer}>
            {product.category && (
              <View style={styles.tag}>
                <Text style={styles.tagText}>{product.category}</Text>
              </View>
            )}
            <View style={styles.tag}>
              <Text style={styles.tagText}>{product.condition || 'New'}</Text>
            </View>
          </View>

          <Text style={styles.descriptionTitle}>Description</Text>
          <Text style={styles.description}>{product.description}</Text>
        </View>
      </ScrollView>

      <View style={styles.bottomActions}>
        <TouchableOpacity 
          style={[styles.addToCartButton, isInCart && styles.addToCartButtonAdded]} 
          onPress={handleAddToCart}
        >
          <Ionicons 
            name={isInCart ? "checkmark-circle" : "cart-outline"} 
            size={20} 
            color={isInCart ? "#4CAF50" : "#4CAF50"} 
          />
          <Text style={[styles.addToCartText, isInCart && styles.addToCartTextAdded]}>
            {isInCart ? 'In Cart' : t('addToCart')}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.bookButton, isInCart && styles.bookButtonAdded]} 
          onPress={handleBook}
        >
          <Text style={[styles.bookButtonText, isInCart && styles.bookButtonTextAdded]}>
            {isInCart ? 'View Cart' : t('book')}
          </Text>
        </TouchableOpacity>
      </View>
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
  content: {
    flex: 1,
  },
  productImage: {
    width: '100%',
    height: 250,
    resizeMode: 'cover',
  },
  productInfo: {
    padding: 20,
  },
  productTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  productPrice: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 15,
  },
  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    marginLeft: 4,
    fontSize: 16,
    color: '#666',
  },
  distance: {
    fontSize: 14,
    color: '#666',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  tag: {
    backgroundColor: '#E8F5E8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    color: '#4CAF50',
    fontSize: 12,
    fontWeight: '500',
  },
  descriptionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  bottomActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    backgroundColor: 'white',
  },
  addToCartButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderWidth: 2,
    borderColor: '#4CAF50',
    borderRadius: 10,
    marginRight: 10,
  },
  addToCartText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  addToCartButtonAdded: {
    backgroundColor: '#E8F5E8',
    borderColor: '#4CAF50',
  },
  addToCartTextAdded: {
    color: '#4CAF50',
  },
  bookButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  bookButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bookButtonAdded: {
    backgroundColor: '#2E7D32',
  },
  bookButtonTextAdded: {
    color: 'white',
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
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorText: {
    fontSize: 16,
    color: '#f44336',
    marginBottom: 16,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
