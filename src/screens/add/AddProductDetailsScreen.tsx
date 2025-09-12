import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { AddStackParamList } from '../../types/navigation';
import { useAppDispatch, useAppSelector } from '../../store';
import { createProduct } from '../../store/slices/products.slice';
import { getAllAddresses } from '../../store/slices/addresses.slice';
import { useImageUpload } from '../../hooks/useImageUpload';
import { UploadedImage } from '../../services/imageUpload.service';
import { ProductType } from '../../types/api';

type AddProductDetailsScreenNavigationProp = StackNavigationProp<AddStackParamList, 'AddProductDetails'>;

export default function AddProductDetailsScreen() {
  const navigation = useNavigation<AddProductDetailsScreenNavigationProp>();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  
  const { addresses } = useAppSelector((state) => state.addresses);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    rentalPrice: '',
    category: '',
    condition: 'new',
    quantity: '1',
    productType: 'sale',
    location: '', // Address ID for rental products
  });
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<UploadedImage | null>(null);

  // Refresh addresses when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      dispatch(getAllAddresses());
    }, [dispatch])
  );

  // Check if user has addresses when component mounts
  useEffect(() => {
    if (addresses.length === 0) {
      Alert.alert(
        'Address Required',
        'You need to add an address before creating a product. This helps buyers know where the product is located.',
        [
          {
            text: 'Go Back',
            onPress: () => navigation.goBack(),
          },
          {
            text: 'Add Address',
            onPress: () => {
              // Navigate to AddAddress screen in HomeStack
              (navigation as any).getParent()?.navigate('HomeStack', {
                screen: 'AddAddress',
              });
            },
          },
        ]
      );
    }
  }, [addresses.length, navigation]);


  // Image upload functionality
  const { isUploading: isImageUploading, showImagePicker } = useImageUpload({
    onSuccess: (image) => {
      setSelectedImage(image);
    },
    onError: (error) => {
      Alert.alert('Error', error);
    },
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      
      // Reset location when product type changes to sale (not rental)
      if (field === 'productType' && (value === 'sale')) {
        newData.location = '';
      }
      
      return newData;
    });
  };

  const validateForm = (): boolean => {
    // Validate title
    if (!formData.title.trim()) {
      Alert.alert('Error', 'Title is required');
      return false;
    }
    if (formData.title.trim().length < 3 || formData.title.trim().length > 100) {
      Alert.alert('Error', 'Title must be between 3 and 100 characters');
      return false;
    }
    if (!/^[a-zA-Z0-9\s\-_.,!()]+$/.test(formData.title.trim())) {
      Alert.alert('Error', 'Title can only contain letters, numbers, spaces, and basic punctuation');
      return false;
    }

    // Validate description
    if (!formData.description.trim()) {
      Alert.alert('Error', 'Description is required');
      return false;
    }
    if (formData.description.trim().length < 10 || formData.description.trim().length > 1000) {
      Alert.alert('Error', 'Description must be between 10 and 1000 characters');
      return false;
    }

    // Validate price
    if (!formData.price || isNaN(Number(formData.price)) || Number(formData.price) <= 0) {
      Alert.alert('Error', 'Please enter a valid price (minimum 0.01)');
      return false;
    }
    if (Number(formData.price) > 1000000) {
      Alert.alert('Error', 'Price must not exceed 10,00,000 INR');
      return false;
    }

    // Validate rental price if provided
    if (formData.rentalPrice && (isNaN(Number(formData.rentalPrice)) || Number(formData.rentalPrice) <= 0)) {
      Alert.alert('Error', 'Please enter a valid rental price (minimum 0.01)');
      return false;
    }
    if (formData.rentalPrice && Number(formData.rentalPrice) > 10000) {
      Alert.alert('Error', 'Rental price must not exceed 10,000 INR per day');
      return false;
    }

    // Validate quantity
    if (!formData.quantity || isNaN(Number(formData.quantity)) || Number(formData.quantity) < 1) {
      Alert.alert('Error', 'Please enter a valid quantity (minimum 1)');
      return false;
    }
    if (Number(formData.quantity) > 10000) {
      Alert.alert('Error', 'Quantity must not exceed 10,000');
      return false;
    }

    // Validate category if provided
    if (formData.category && (formData.category.trim().length < 2 || formData.category.trim().length > 50)) {
      Alert.alert('Error', 'Category must be between 2 and 50 characters');
      return false;
    }
    if (formData.category && !/^[a-zA-Z\s]+$/.test(formData.category.trim())) {
      Alert.alert('Error', 'Category can only contain letters and spaces');
      return false;
    }

    // Validate condition
    const validConditions = ['new', 'used', 'excellent', 'good', 'fair'];
    if (!validConditions.includes(formData.condition)) {
      Alert.alert('Error', 'Condition must be one of: new, used, excellent, good, fair');
      return false;
    }

    // Validate image
    if (!selectedImage) {
      Alert.alert('Error', 'Please select a product image');
      return false;
    }

    // Validate rental products
    if (formData.productType === 'rent' || formData.productType === 'both') {
      if (!formData.location || formData.location === 'undefined' || formData.location === '') {
        Alert.alert('Error', 'Please select a location for rental products');
        return false;
      }
      if (!formData.rentalPrice || isNaN(Number(formData.rentalPrice)) || Number(formData.rentalPrice) <= 0) {
        Alert.alert('Error', 'Rental price is required and must be greater than 0 for rental products');
        return false;
      }
    }

    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    // Double-check that user still has addresses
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
              (navigation as any).getParent()?.navigate('HomeStack', {
                screen: 'AddAddress',
              });
            },
          },
        ]
      );
      return;
    }

    setIsLoading(true);
    try {
      const productData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        price: Number(formData.price),
        rentalPrice: formData.rentalPrice ? Number(formData.rentalPrice) : undefined,
        image: selectedImage!.url,
        productType: formData.productType as ProductType,
        isAvailable: true,
        quantity: Number(formData.quantity),
        category: formData.category.trim() || undefined,
        condition: formData.condition,
        location: (formData.location && formData.location !== 'undefined') ? formData.location : undefined, // Include location for rental products
      };

      await dispatch(createProduct(productData)).unwrap();
      
      Alert.alert('Success', 'Product saved successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error: any) {
      console.error('Product creation error:', error);
      
      // Extract validation error message if available
      let errorMessage = 'Failed to save product. Please try again.';
      if (error?.message) {
        errorMessage = error.message;
      } else if (error?.data?.message) {
        errorMessage = error.data.message;
      } else if (Array.isArray(error?.data)) {
        errorMessage = error.data.join(', ');
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('addProductDetails')}</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Address Status Indicator */}
      <View style={styles.addressStatusContainer}>
        <Ionicons 
          name={addresses.length > 0 ? "checkmark-circle" : "alert-circle"} 
          size={16} 
          color={addresses.length > 0 ? "#4CAF50" : "#FF9800"} 
        />
        <Text style={[
          styles.addressStatusText,
          { color: addresses.length > 0 ? "#4CAF50" : "#FF9800" }
        ]}>
          {addresses.length > 0 
            ? `Product location: ${addresses.length} address${addresses.length > 1 ? 'es' : ''} available`
            : 'No addresses found - Add address required'
          }
        </Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.form}>
          {/* Image Upload Section */}
          <View style={styles.imageSection}>
            <Text style={styles.label}>Product Image</Text>
            <TouchableOpacity 
              style={styles.imageUploadButton}
              onPress={() => showImagePicker()}
              disabled={isImageUploading}
            >
              {selectedImage ? (
                <Image source={{ uri: selectedImage.url }} style={styles.productImage} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Ionicons name="camera" size={32} color="#ccc" />
                  <Text style={styles.imagePlaceholderText}>
                    {isImageUploading ? 'Uploading...' : 'Tap to add image'}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>{t('productTitle')} *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter product title"
              value={formData.title}
              onChangeText={(value) => handleInputChange('title', value)}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Category</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g., Vegetables, Fruits, Tools"
              value={formData.category}
              onChangeText={(value) => handleInputChange('category', value)}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Condition</Text>
            <View style={styles.conditionContainer}>
              {['new', 'excellent', 'good', 'fair', 'used'].map((condition) => (
                <TouchableOpacity
                  key={condition}
                  style={[
                    styles.conditionButton,
                    formData.condition === condition && styles.conditionButtonSelected
                  ]}
                  onPress={() => handleInputChange('condition', condition)}
                >
                  <Text style={[
                    styles.conditionButtonText,
                    formData.condition === condition && styles.conditionButtonTextSelected
                  ]}>
                    {condition.charAt(0).toUpperCase() + condition.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Product Type</Text>
            <View style={styles.typeContainer}>
              {['sale', 'rent', 'both'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.typeButton,
                    formData.productType === type && styles.typeButtonSelected
                  ]}
                  onPress={() => handleInputChange('productType', type)}
                >
                  <Text style={[
                    styles.typeButtonText,
                    formData.productType === type && styles.typeButtonTextSelected
                  ]}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Address Selection - Only show for rental products */}
          {(formData.productType === 'rent' || formData.productType === 'both') && (
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Product Location *</Text>
              <Text style={styles.helpText}>
                Select the address where this product will be available for rental
              </Text>
              {addresses.map((address, index) => {
                // Use _id (MongoDB ObjectId) from the address object
                const addressId = address._id || address.id;
                const isSelected = formData.location === String(addressId);
                
                return (
                  <TouchableOpacity
                    key={addressId}
                    style={[
                      styles.addressOption,
                      isSelected && styles.addressOptionSelected
                    ]}
                    onPress={() => handleInputChange('location', String(addressId))}
                  >
                    <View style={styles.addressInfo}>
                      <Text style={styles.addressType}>
                        {address.addressType ? address.addressType.charAt(0).toUpperCase() + address.addressType.slice(1) : 'Address'}
                      </Text>
                      <Text style={styles.addressText}>
                        {address.addressLine1}
                      </Text>
                      {address.addressLine2 && (
                        <Text style={styles.addressText}>
                          {address.addressLine2}
                        </Text>
                      )}
                      <Text style={styles.addressText}>
                        {address.city}, {address.state} - {address.pincode}
                      </Text>
                    </View>
                    <Ionicons 
                      name={isSelected ? "radio-button-on" : "radio-button-off"} 
                      size={20} 
                      color={isSelected ? "#4CAF50" : "#ccc"} 
                    />
                  </TouchableOpacity>
                );
              })}
              {addresses.length === 0 && (
                <View style={styles.noAddressContainer}>
                  <Ionicons name="location-outline" size={24} color="#ccc" />
                  <Text style={styles.noAddressText}>No addresses available</Text>
                  <TouchableOpacity
                    style={styles.addAddressButton}
                    onPress={() => {
                      (navigation as any).getParent()?.navigate('HomeStack', {
                        screen: 'AddAddress',
                      });
                    }}
                  >
                    <Text style={styles.addAddressButtonText}>Add Address</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          <View style={styles.inputContainer}>
            <View style={styles.labelContainer}>
              <Text style={styles.label}>{t('productDescription')} *</Text>
              <Text style={[
                styles.characterCount,
                formData.description.length < 10 || formData.description.length > 1000 
                  ? styles.characterCountError 
                  : styles.characterCountValid
              ]}>
                {formData.description.length}/1000
              </Text>
            </View>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Enter product description (minimum 10 characters)"
              value={formData.description}
              onChangeText={(value) => handleInputChange('description', value)}
              multiline
              numberOfLines={4}
              maxLength={1000}
            />
            {formData.description.length > 0 && formData.description.length < 10 && (
              <Text style={styles.helpText}>
                Description must be at least 10 characters long
              </Text>
            )}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Sale Price (₹) *</Text>
            <View style={styles.priceContainer}>
              <Text style={styles.currencySymbol}>₹</Text>
              <TextInput
                style={styles.priceInput}
                placeholder="0.00"
                value={formData.price}
                onChangeText={(value) => handleInputChange('price', value)}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>
              Rental Price (₹/day)
              {(formData.productType === 'rent' || formData.productType === 'both') && ' *'}
            </Text>
            <View style={styles.priceContainer}>
              <Text style={styles.currencySymbol}>₹</Text>
              <TextInput
                style={styles.priceInput}
                placeholder="0.00"
                value={formData.rentalPrice}
                onChangeText={(value) => handleInputChange('rentalPrice', value)}
                keyboardType="numeric"
              />
            </View>
            {(formData.productType === 'rent' || formData.productType === 'both') && (
              <Text style={styles.helpText}>
                Rental price is required for rental products
              </Text>
            )}
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Quantity *</Text>
            <TextInput
              style={styles.input}
              placeholder="1"
              value={formData.quantity}
              onChangeText={(value) => handleInputChange('quantity', value)}
              keyboardType="numeric"
            />
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomActions}>
        <TouchableOpacity 
          style={[styles.saveButton, isLoading && styles.disabledButton]} 
          onPress={handleSave}
          disabled={isLoading}
        >
          <Text style={styles.saveButtonText}>
            {isLoading ? 'Saving...' : t('save')}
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
  form: {
    padding: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#F9F9F9',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    backgroundColor: '#F9F9F9',
  },
  currencySymbol: {
    fontSize: 18,
    color: '#666',
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  priceInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
  },
  bottomActions: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    backgroundColor: 'white',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  imageSection: {
    marginBottom: 20,
  },
  imageUploadButton: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
  },
  productImage: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderText: {
    marginTop: 8,
    fontSize: 14,
    color: '#666',
  },
  conditionContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  conditionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#F9F9F9',
  },
  conditionButtonSelected: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  conditionButtonText: {
    fontSize: 14,
    color: '#666',
  },
  conditionButtonTextSelected: {
    color: 'white',
    fontWeight: 'bold',
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#F9F9F9',
    alignItems: 'center',
  },
  typeButtonSelected: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  typeButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  typeButtonTextSelected: {
    color: 'white',
    fontWeight: 'bold',
  },
  labelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  characterCount: {
    fontSize: 12,
    fontWeight: '500',
  },
  characterCountValid: {
    color: '#4CAF50',
  },
  characterCountError: {
    color: '#FF5252',
  },
  helpText: {
    fontSize: 12,
    color: '#FF5252',
    marginTop: 4,
    marginLeft: 4,
  },
  addressStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: '#F5F5F5',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  addressStatusText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 6,
    flex: 1,
  },
  addressOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    marginBottom: 10,
    backgroundColor: '#F9F9F9',
  },
  addressOptionSelected: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E8',
  },
  addressInfo: {
    flex: 1,
  },
  addressType: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 4,
  },
  addressText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  noAddressContainer: {
    alignItems: 'center',
    padding: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    backgroundColor: '#F9F9F9',
  },
  noAddressText: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    marginBottom: 15,
  },
  addAddressButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  addAddressButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
