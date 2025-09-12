import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store';
import { createAddress, clearError, ensureValidState } from '../../store/slices/addresses.slice';
import { HomeStackParamList } from '../../types/navigation';
import { CreateAddressDto, AddressType } from '../../types/api';
import { getValidToken } from '../../utils/storage';

type AddAddressScreenNavigationProp = StackNavigationProp<HomeStackParamList, 'AddAddress'>;

export default function AddAddressScreen() {
  const navigation = useNavigation<AddAddressScreenNavigationProp>();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  
  const { isLoading, error } = useAppSelector((state) => state.addresses);
  const { user } = useAppSelector((state) => state.auth);
  
  const [formData, setFormData] = useState({
    phoneNumber: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    addressType: AddressType.HOME,
  });

  const [errors, setErrors] = useState<{[key: string]: string}>({});

  // Ensure state is valid on mount
  useEffect(() => {
    dispatch(ensureValidState());
  }, [dispatch]);

  // Show error alerts
  useEffect(() => {
    if (error) {
      Alert.alert('Error', error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: {[key: string]: string} = {};
    
    // Validate phone number
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    } else if (!/^(\+91|91)?[6-9]\d{9}$/.test(formData.phoneNumber.trim())) {
      newErrors.phoneNumber = 'Please provide a valid Indian phone number';
    }

    // Validate address line 1
    if (!formData.addressLine1.trim()) {
      newErrors.addressLine1 = 'Address is required';
    } else if (formData.addressLine1.trim().length < 5) {
      newErrors.addressLine1 = 'Address must be at least 5 characters long';
    }

    // Validate city
    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    } else if (!/^[a-zA-Z\s]+$/.test(formData.city.trim())) {
      newErrors.city = 'City can only contain letters and spaces';
    }

    // Validate state
    if (!formData.state.trim()) {
      newErrors.state = 'State is required';
    } else if (!/^[a-zA-Z\s]+$/.test(formData.state.trim())) {
      newErrors.state = 'State can only contain letters and spaces';
    }

    // Validate pincode
    if (!formData.pincode.trim()) {
      newErrors.pincode = 'Pincode is required';
    } else if (!/^[1-9][0-9]{5}$/.test(formData.pincode.trim())) {
      newErrors.pincode = 'Please enter a valid 6-digit Indian pincode';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveAddress = async () => {
    if (!validateForm()) {
      return;
    }

    const addressData: CreateAddressDto = {
      fullName: user?.name || 'User',
      phoneNumber: formData.phoneNumber.trim(),
      addressLine1: formData.addressLine1.trim(),
      addressLine2: formData.addressLine2.trim() || undefined,
      city: formData.city.trim(),
      state: formData.state.trim(),
      pincode: formData.pincode.trim(),
      country: 'India',
      addressType: formData.addressType,
      isActive: true, // Set as active address by default
    };

    console.log('Sending address data:', JSON.stringify(addressData, null, 2));
    console.log('API Base URL:', 'http://192.168.1.3:5000/api');

    try {
      // Ensure state is valid before making the request
      dispatch(ensureValidState());
      
      // Add timeout to prevent hanging
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout - please check your network connection')), 15000);
      });

      const result = await Promise.race([
        dispatch(createAddress(addressData)).unwrap(),
        timeoutPromise
      ]);
      
      console.log('Address creation result:', result);
      Alert.alert('Success', 'Address saved successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error: any) {
      console.error('Address creation error:', error);
      
      // Show specific error message
      let errorMessage = 'Failed to save address. Please try again.';
      
      if (error.message?.includes('timeout')) {
        errorMessage = 'Request timed out. Please check your network connection and try again.';
      } else if (error.message?.includes('Network Error') || error.message?.includes('Network request failed')) {
        errorMessage = 'Cannot connect to server. Please make sure the backend server is running on 192.168.1.3:5000';
      } else if (error.message?.includes('push is not a function')) {
        errorMessage = 'Application error. Please restart the app and try again.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      Alert.alert('Error', errorMessage);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add New Address</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView 
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Contact Details</Text>
                    
                    <View style={styles.userInfoContainer}>
                      <Ionicons name="person-outline" size={20} color="#4CAF50" style={styles.userInfoIcon} />
                      <Text style={styles.userInfoText}>Name: {user?.name || 'User'}</Text>
                    </View>

                    <View style={styles.inputContainer}>
              <Ionicons name="call-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, errors.phoneNumber ? styles.inputError : null]}
                placeholder="Phone Number *"
                value={formData.phoneNumber}
                onChangeText={(value) => handleInputChange('phoneNumber', value)}
                keyboardType="phone-pad"
                maxLength={13}
                editable={!isLoading}
              />
            </View>
            {errors.phoneNumber ? <Text style={styles.errorText}>{errors.phoneNumber}</Text> : null}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Address Information</Text>
            
            <View style={styles.inputContainer}>
              <Ionicons name="location-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, styles.multilineInput, errors.addressLine1 ? styles.inputError : null]}
                placeholder="Complete Address *"
                value={formData.addressLine1}
                onChangeText={(value) => handleInputChange('addressLine1', value)}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                editable={!isLoading}
              />
            </View>
            {errors.addressLine1 ? <Text style={styles.errorText}>{errors.addressLine1}</Text> : null}

            <View style={styles.inputContainer}>
              <Ionicons name="reload-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, errors.addressLine2 ? styles.inputError : null]}
                placeholder="Street/Locality (Optional)"
                value={formData.addressLine2}
                onChangeText={(value) => handleInputChange('addressLine2', value)}
                editable={!isLoading}
              />
            </View>
            {errors.addressLine2 ? <Text style={styles.errorText}>{errors.addressLine2}</Text> : null}

            <View style={styles.row}>
              <View style={[styles.inputContainer, { flex: 1, marginRight: 10 }]}>
                <Ionicons name="business-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, errors.city ? styles.inputError : null]}
                  placeholder="City *"
                  value={formData.city}
                  onChangeText={(value) => handleInputChange('city', value)}
                  autoCapitalize="words"
                  editable={!isLoading}
                />
              </View>
              {errors.city ? <Text style={styles.errorText}>{errors.city}</Text> : null}

              <View style={[styles.inputContainer, { flex: 1, marginLeft: 10 }]}>
                <Ionicons name="flag-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, errors.state ? styles.inputError : null]}
                  placeholder="State *"
                  value={formData.state}
                  onChangeText={(value) => handleInputChange('state', value)}
                  autoCapitalize="words"
                  editable={!isLoading}
                />
              </View>
              {errors.state ? <Text style={styles.errorText}>{errors.state}</Text> : null}
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, errors.pincode ? styles.inputError : null]}
                placeholder="Pincode *"
                value={formData.pincode}
                onChangeText={(value) => handleInputChange('pincode', value)}
                keyboardType="numeric"
                maxLength={6}
                editable={!isLoading}
              />
            </View>
            {errors.pincode ? <Text style={styles.errorText}>{errors.pincode}</Text> : null}

            <View style={styles.inputContainer}>
              <Ionicons name="bookmark-outline" size={20} color="#666" style={styles.inputIcon} />
              <View style={styles.addressTypeContainer}>
                <TouchableOpacity
                  style={[
                    styles.addressTypeButton,
                    formData.addressType === AddressType.HOME && styles.addressTypeButtonActive
                  ]}
                  onPress={() => handleInputChange('addressType', AddressType.HOME)}
                  disabled={isLoading}
                >
                  <Text style={[
                    styles.addressTypeText,
                    formData.addressType === AddressType.HOME && styles.addressTypeTextActive
                  ]}>
                    Home
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.addressTypeButton,
                    formData.addressType === AddressType.WORK && styles.addressTypeButtonActive
                  ]}
                  onPress={() => handleInputChange('addressType', AddressType.WORK)}
                  disabled={isLoading}
                >
                  <Text style={[
                    styles.addressTypeText,
                    formData.addressType === AddressType.WORK && styles.addressTypeTextActive
                  ]}>
                    Work
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.addressTypeButton,
                    formData.addressType === AddressType.OTHER && styles.addressTypeButtonActive
                  ]}
                  onPress={() => handleInputChange('addressType', AddressType.OTHER)}
                  disabled={isLoading}
                >
                  <Text style={[
                    styles.addressTypeText,
                    formData.addressType === AddressType.OTHER && styles.addressTypeTextActive
                  ]}>
                    Other
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

                  <View style={styles.helpSection}>
                    <Ionicons name="information-circle-outline" size={20} color="#4CAF50" />
                    <Text style={styles.helpText}>
                      Your name is automatically filled from your profile. Fields marked with * are required. This address will be set as your default delivery address.
                    </Text>
                  </View>
        </ScrollView>

        <View style={styles.bottomActions}>
          <TouchableOpacity 
            style={[styles.confirmButton, isLoading ? styles.confirmButtonDisabled : null]} 
            onPress={handleSaveAddress}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Text style={styles.confirmButtonText}>Save Address</Text>
            )}
          </TouchableOpacity>
          
        
        </View>
      </KeyboardAvoidingView>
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
    backgroundColor: 'white',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    paddingVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  userInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
  },
  userInfoIcon: {
    marginRight: 10,
  },
  userInfoText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    marginBottom: 8,
    paddingHorizontal: 15,
    backgroundColor: '#F9F9F9',
    minHeight: 50,
  },
  inputIcon: {
    marginRight: 10,
    marginTop: 15,
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 16,
    color: '#333',
  },
  multilineInput: {
    minHeight: 80,
    paddingTop: 15,
  },
  inputError: {
    borderColor: '#FF5252',
    backgroundColor: '#FFEBEE',
  },
  errorText: {
    color: '#FF5252',
    fontSize: 12,
    marginBottom: 10,
    marginLeft: 5,
  },
  row: {
    flexDirection: 'row',
  },
  helpSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#E8F5E8',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
  },
  helpText: {
    flex: 1,
    fontSize: 14,
    color: '#4CAF50',
    marginLeft: 10,
    lineHeight: 20,
  },
  bottomActions: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    backgroundColor: 'white',
  },
  confirmButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    minHeight: 50,
    justifyContent: 'center',
  },
  confirmButtonDisabled: {
    backgroundColor: '#A5D6A7',
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  addressTypeContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  addressTypeButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginHorizontal: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#F9F9F9',
    alignItems: 'center',
  },
  addressTypeButtonActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  addressTypeText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  addressTypeTextActive: {
    color: 'white',
    fontWeight: 'bold',
  },
  debugButton: {
    backgroundColor: '#FF9800',
    marginTop: 10,
  },
});
