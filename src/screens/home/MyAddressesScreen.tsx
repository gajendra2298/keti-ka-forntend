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
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAppDispatch, useAppSelector } from '../../store';
import { getAllAddresses, deleteAddress, setActiveAddress } from '../../store/slices/addresses.slice';
import { Address } from '../../types/api';
import { HomeStackParamList } from '../../types/navigation';

type MyAddressesScreenNavigationProp = StackNavigationProp<HomeStackParamList, 'MyAddresses'>;

interface AddressItemProps {
  address: Address;
  onEdit: (address: Address) => void;
  onDelete: (addressId: string) => void;
  onSetActive: (addressId: string) => void;
}

function AddressItem({ address, onEdit, onDelete, onSetActive }: AddressItemProps) {
  const handleDelete = () => {
    console.log('AddressItem: Delete button pressed for address:', address);
    console.log('AddressItem: Address ID:', address.id);
    console.log('AddressItem: Address _id:', (address as any)._id);
    
    Alert.alert(
      'Delete Address',
      'Are you sure you want to delete this address?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => {
          const addressId = address.id || (address as any)._id;
          console.log('AddressItem: Using address ID for deletion:', addressId);
          onDelete(addressId);
        }},
      ]
    );
  };

  const handleSetActive = () => {
    if (!address.isActive) {
      const addressId = address.id || (address as any)._id;
      onSetActive(addressId);
    }
  };

  return (
    <View style={[styles.addressItem, address.isActive && styles.activeAddressItem]}>
      <View style={styles.addressHeader}>
        <View style={styles.addressInfo}>
          <Text style={styles.addressLabel}>{address.user?.name || address.fullName || 'User'}</Text>
          {address.isActive && (
            <View style={styles.activeBadge}>
              <Text style={styles.activeBadgeText}>Active</Text>
            </View>
          )}
        </View>
        <View style={styles.addressActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onEdit(address)}
          >
            <Text style={styles.actionButtonText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={handleDelete}
          >
            <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.addressDetails}>
        <Text style={styles.addressText}>{address.addressLine1}</Text>
        {address.addressLine2 && (
          <Text style={styles.addressText}>{address.addressLine2}</Text>
        )}
        <Text style={styles.addressText}>
          {address.city}, {address.state} {address.pincode}
        </Text>
        <Text style={styles.phoneText}>Phone: {address.phoneNumber}</Text>
      </View>

      {!address.isActive && (
        <TouchableOpacity
          style={styles.setActiveButton}
          onPress={handleSetActive}
        >
          <Text style={styles.setActiveButtonText}>Set as Active</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function MyAddressesScreen() {
  const navigation = useNavigation<MyAddressesScreenNavigationProp>();
  const dispatch = useAppDispatch();
  const { addresses, isLoading, error } = useAppSelector((state) => state.addresses);
  const { user } = useAppSelector((state) => state.auth);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAddresses();
  }, []);

  // Debug Redux state
  useEffect(() => {
    console.log('Redux addresses state:', addresses);
    console.log('Addresses length:', addresses?.length || 0);
    console.log('Is loading:', isLoading);
    console.log('Error:', error);
  }, [addresses, isLoading, error]);

  const loadAddresses = async () => {
    try {
      console.log('Loading addresses...');
      console.log('Current user:', user);
      
      const result = await dispatch(getAllAddresses()).unwrap();
      console.log('Addresses loaded successfully:', result);
      console.log('Addresses count:', result?.length || 0);
    } catch (error) {
      console.error('Failed to load addresses:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadAddresses();
    setRefreshing(false);
  };
  const handleEditAddress = (address: Address) => {
    navigation.navigate('AddressEdit', { address });
  };

  const handleDeleteAddress = async (addressId: string) => {
    try {
      console.log('Deleting address with ID:', addressId);
      console.log('ID type:', typeof addressId);
      console.log('ID length:', addressId?.length);
      console.log('ID format check:', /^[0-9a-fA-F]{24}$/.test(addressId));
      
      const result = await dispatch(deleteAddress(addressId)).unwrap();
      console.log('Address deletion result:', result);
      Alert.alert('Success', 'Address deleted successfully');
    } catch (error: any) {
      console.error('Address deletion error:', error);
      Alert.alert('Error', `Failed to delete address: ${error.message || 'Unknown error'}`);
    }
  };

  const handleSetActiveAddress = async (addressId: string) => {
    try {
      await dispatch(setActiveAddress(addressId)).unwrap();
      Alert.alert('Success', 'Address set as active');
    } catch (error) {
      Alert.alert('Error', 'Failed to set active address');
    }
  };

  const handleAddAddress = () => {
    navigation.navigate('AddAddress');
  };

  const renderAddress = ({ item }: { item: Address }) => (
    <AddressItem
      address={item}
      onEdit={handleEditAddress}
      onDelete={handleDeleteAddress}
      onSetActive={handleSetActiveAddress}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateTitle}>No Addresses</Text>
      <Text style={styles.emptyStateText}>
        Add your first delivery address to get started
      </Text>
      <TouchableOpacity style={styles.addButton} onPress={handleAddAddress}>
        <Text style={styles.addButtonText}>Add Address</Text>
      </TouchableOpacity>
    </View>
  );

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Failed to load addresses</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadAddresses}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Addresses</Text>
        <View style={styles.headerActions}>
          {/* Debug button - remove in production */}
          {__DEV__ && (
            <TouchableOpacity 
              style={[styles.addButton, styles.debugButton]} 
              onPress={async () => {
                console.log('=== DEBUG INFO ===');
                console.log('User:', user);
                console.log('Addresses in Redux:', addresses);
                console.log('Is Loading:', isLoading);
                console.log('Error:', error);
                console.log('==================');
                
                // Try to fetch addresses manually
                try {
                  const result = await dispatch(getAllAddresses()).unwrap();
                  console.log('Manual fetch result:', result);
                } catch (err) {
                  console.error('Manual fetch error:', err);
                }
              }}
            >
              <Text style={styles.addButtonText}>Debug</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.addButton} onPress={handleAddAddress}>
            <Text style={styles.addButtonText}>+ Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={addresses}
        renderItem={renderAddress}
        keyExtractor={(item, index) => item.id || (item as any)._id || `address-${index}`}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 8,
  },
  debugButton: {
    backgroundColor: '#FF9800',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  listContainer: {
    padding: 16,
    flexGrow: 1,
  },
  addressItem: {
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
  activeAddressItem: {
    borderWidth: 2,
    borderColor: '#4CAF50',
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  addressInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  addressLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 8,
  },
  activeBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  activeBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  addressActions: {
    flexDirection: 'row',
  },
  actionButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 8,
  },
  deleteButton: {
    // Additional styles for delete button if needed
  },
  actionButtonText: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: 'bold',
  },
  deleteButtonText: {
    color: '#f44336',
  },
  addressDetails: {
    marginBottom: 12,
  },
  addressText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  phoneText: {
    fontSize: 14,
    color: '#666',
    fontWeight: 'bold',
  },
  setActiveButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  setActiveButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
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
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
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
