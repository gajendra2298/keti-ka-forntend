import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { AddStackParamList } from '../../types/navigation';
import { useAppDispatch, useAppSelector } from '../../store';
import { getAllAddresses } from '../../store/slices/addresses.slice';

type AddProductScreenNavigationProp = StackNavigationProp<AddStackParamList, 'AddProduct'>;

export default function AddProductScreen() {
  const navigation = useNavigation<AddProductScreenNavigationProp>();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  
  const { addresses, isLoading } = useAppSelector((state) => state.addresses);

  // Load addresses when component mounts
  useEffect(() => {
    dispatch(getAllAddresses());
  }, [dispatch]);

  // Refresh addresses when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      dispatch(getAllAddresses());
    }, [dispatch])
  );

  // Show success message when user comes back with addresses
  useEffect(() => {
    if (addresses.length > 0 && !isLoading) {
      // Small delay to ensure smooth transition
      const timer = setTimeout(() => {
        // You can add a success message here if needed
        // Alert.alert('Success', 'Address added successfully! You can now create your product.');
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [addresses.length, isLoading]);

  const handleAddProduct = () => {
    // Check if user has any addresses
    if (addresses.length === 0) {
      Alert.alert(
        'Address Required',
        'You need to add an address before creating a product. This helps buyers know where the product is located.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Add Address',
            onPress: () => {
              // Navigate to AddAddress screen in HomeStack
              // We need to use the root navigator to navigate between stacks
              (navigation as any).getParent()?.navigate('HomeStack', {
                screen: 'AddAddress',
              });
            },
          },
        ]
      );
    } else {
      // User has addresses, proceed to add product
      navigation.navigate('AddProductDetails');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('addProduct')}</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="add-circle" size={100} color="#4CAF50" />
        </View>
        
        <Text style={styles.title}>{t('addProduct')}</Text>
        <Text style={styles.subtitle}>
          Add your agricultural products and equipment to reach more customers
        </Text>

        <TouchableOpacity 
          style={[styles.addButton, isLoading && styles.addButtonDisabled]} 
          onPress={handleAddProduct}
          disabled={isLoading}
        >
          <Ionicons name="add" size={24} color="white" />
          <Text style={styles.addButtonText}>
            {isLoading ? 'Checking...' : t('addProduct')}
          </Text>
        </TouchableOpacity>

        {/* Address Status Indicator */}
        <View style={styles.addressStatusContainer}>
          <Ionicons 
            name={addresses.length > 0 ? "checkmark-circle" : "alert-circle"} 
            size={20} 
            color={addresses.length > 0 ? "#4CAF50" : "#FF9800"} 
          />
          <Text style={[
            styles.addressStatusText,
            { color: addresses.length > 0 ? "#4CAF50" : "#FF9800" }
          ]}>
            {addresses.length > 0 
              ? `${addresses.length} address${addresses.length > 1 ? 'es' : ''} available`
              : 'No addresses found'
            }
          </Text>
        </View>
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
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  iconContainer: {
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  addButtonDisabled: {
    backgroundColor: '#A5D6A7',
    opacity: 0.7,
  },
  addressStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  addressStatusText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
});
