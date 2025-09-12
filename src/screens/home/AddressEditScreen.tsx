import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAppDispatch } from '../../store';
import { updateAddress } from '../../store/slices/addresses.slice';
import { Address, UpdateAddressDto, AddressType } from '../../types/api';

interface RouteParams {
  address: Address;
}

export default function AddressEditScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useAppDispatch();
  const { address } = (route.params as RouteParams) || {};

  const [formData, setFormData] = useState({
    phoneNumber: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    addressType: AddressType.HOME,
  });

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (address) {
      setFormData({
        phoneNumber: address.phoneNumber || '',
        addressLine1: address.addressLine1 || '',
        addressLine2: address.addressLine2 || '',
        city: address.city || '',
        state: address.state || '',
        pincode: address.pincode || '',
        addressType: address.addressType || AddressType.HOME,
      });
    }
  }, [address]);

  const handleInputChange = (field: string, value: string | AddressType) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = (): boolean => {
    if (!formData.phoneNumber.trim()) {
      Alert.alert('Error', 'Phone number is required');
      return false;
    }
    if (!formData.addressLine1.trim()) {
      Alert.alert('Error', 'Address is required');
      return false;
    }
    if (!formData.city.trim()) {
      Alert.alert('Error', 'City is required');
      return false;
    }
    if (!formData.state.trim()) {
      Alert.alert('Error', 'State is required');
      return false;
    }
    if (!formData.pincode.trim()) {
      Alert.alert('Error', 'Pincode is required');
      return false;
    }

    // Validate phone number format
    const phoneRegex = /^(\+91|91)?[6-9]\d{9}$/;
    if (!phoneRegex.test(formData.phoneNumber.trim())) {
      Alert.alert('Error', 'Please enter a valid Indian phone number');
      return false;
    }

    // Validate pincode format
    const pincodeRegex = /^[1-9][0-9]{5}$/;
    if (!pincodeRegex.test(formData.pincode.trim())) {
      Alert.alert('Error', 'Please enter a valid 6-digit Indian pincode');
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    if (!validateForm() || !address) return;

    setIsLoading(true);
    try {
      const updateData: UpdateAddressDto = {
        phoneNumber: formData.phoneNumber.trim(),
        addressLine1: formData.addressLine1.trim(),
        addressLine2: formData.addressLine2.trim() || undefined,
        city: formData.city.trim(),
        state: formData.state.trim(),
        pincode: formData.pincode.trim(),
        addressType: formData.addressType,
      };

      const addressId = address.id || (address as any)._id;
      console.log('AddressEditScreen: Updating address with ID:', addressId);
      console.log('AddressEditScreen: Address object:', address);
      
      if (!addressId) {
        Alert.alert('Error', 'Address ID not found');
        return;
      }
      
      await dispatch(updateAddress({ id: addressId, addressData: updateData })).unwrap();
      
      Alert.alert('Success', 'Address updated successfully', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to update address');
    } finally {
      setIsLoading(false);
    }
  };

  if (!address) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Address not found</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Edit Address</Text>
      </View>

      <View style={styles.form}>
        {/* Phone Number */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Phone Number *</Text>
          <TextInput
            style={styles.input}
            value={formData.phoneNumber}
            onChangeText={(value) => handleInputChange('phoneNumber', value)}
            placeholder="Enter phone number"
            keyboardType="phone-pad"
            maxLength={13}
          />
        </View>

        {/* Complete Address */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Complete Address *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.addressLine1}
            onChangeText={(value) => handleInputChange('addressLine1', value)}
            placeholder="Enter complete address"
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Address Line 2 */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Street/Locality (Optional)</Text>
          <TextInput
            style={styles.input}
            value={formData.addressLine2}
            onChangeText={(value) => handleInputChange('addressLine2', value)}
            placeholder="Enter street/locality"
          />
        </View>

        {/* City */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>City *</Text>
          <TextInput
            style={styles.input}
            value={formData.city}
            onChangeText={(value) => handleInputChange('city', value)}
            placeholder="Enter city"
          />
        </View>

        {/* State */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>State *</Text>
          <TextInput
            style={styles.input}
            value={formData.state}
            onChangeText={(value) => handleInputChange('state', value)}
            placeholder="Enter state"
          />
        </View>

        {/* Pincode */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Pincode *</Text>
          <TextInput
            style={styles.input}
            value={formData.pincode}
            onChangeText={(value) => handleInputChange('pincode', value)}
            placeholder="Enter pincode"
            keyboardType="numeric"
            maxLength={6}
          />
        </View>

        {/* Address Type */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Address Type</Text>
          <TextInput
            style={styles.input}
            value={formData.addressType}
            onChangeText={(value) => handleInputChange('addressType', value)}
            placeholder="e.g., Home, Work, Other"
          />
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => navigation.goBack()}
            disabled={isLoading}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.saveButton, isLoading && styles.disabledButton]}
            onPress={handleSave}
            disabled={isLoading}
          >
            <Text style={styles.saveButtonText}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  form: {
    padding: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 8,
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  cancelButtonText: {
    color: '#666',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  saveButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorText: {
    fontSize: 18,
    color: '#f44336',
    marginBottom: 16,
    textAlign: 'center',
  },
  backButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
