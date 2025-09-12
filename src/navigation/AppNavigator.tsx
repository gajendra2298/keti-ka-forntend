import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { useTranslation } from 'react-i18next';
import { Text, View, Platform, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets, SafeAreaView } from 'react-native-safe-area-context';
import { useAppSelector } from '../store';

import { AppTabParamList, HomeStackParamList, SearchStackParamList, AddStackParamList, ChatStackParamList, ProfileStackParamList } from '../types/navigation';

// Import all screens
import HomeScreen from '../screens/home/HomeScreen';
import ProductDetailsScreen from '../screens/home/ProductDetailsScreen';
import CartScreen from '../screens/home/CartScreen';
import CheckoutScreen from '../screens/home/CheckoutScreen';
import AddAddressScreen from '../screens/home/AddAddressScreen';
import OrderSuccessScreen from '../screens/home/OrderSuccessScreen';
import MyOrdersScreen from '../screens/home/MyOrdersScreen';
import OrderDetailsScreen from '../screens/home/OrderDetailsScreen';
import MyAddressesScreen from '../screens/home/MyAddressesScreen';
import AddressEditScreen from '../screens/home/AddressEditScreen';

import SearchScreen from '../screens/search/SearchScreen';
import SearchResultsScreen from '../screens/search/SearchResultsScreen';

import AddProductScreen from '../screens/add/AddProductScreen';
import AddProductDetailsScreen from '../screens/add/AddProductDetailsScreen';
import ProductSavedScreen from '../screens/add/ProductSavedScreen';
import MyProductsScreen from '../screens/add/MyProductsScreen';
import ProductEditScreen from '../screens/add/ProductEditScreen';

import ChatsScreen from '../screens/chat/ChatsScreen';
import ChatScreen from '../screens/chat/ChatScreen';
import ChatSettingsScreen from '../screens/chat/ChatSettingsScreen';
import CustomerSupportScreen from '../screens/chat/CustomerSupportScreen';

import ProfileScreen from '../screens/profile/ProfileScreen';
import EditProfileScreen from '../screens/profile/EditProfileScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';
import FAQScreen from '../screens/profile/FAQScreen';
import CustomerServiceScreen from '../screens/profile/CustomerServiceScreen';
import NotificationsScreen from '../screens/profile/NotificationsScreen';
import RentalRequestsScreen from '../screens/profile/RentalRequestsScreen';
import SellerDashboardScreen from '../screens/profile/SellerDashboardScreen';

const Tab = createBottomTabNavigator<AppTabParamList>();

// Stack Navigators
const HomeStack = createStackNavigator<HomeStackParamList>();
const SearchStack = createStackNavigator<SearchStackParamList>();
const AddStack = createStackNavigator<AddStackParamList>();
const ChatStack = createStackNavigator<ChatStackParamList>();
const ProfileStack = createStackNavigator<ProfileStackParamList>();

// Custom Tab Bar Component with Safe Area and Badge Support
function CustomTabBar({ state, descriptors, navigation }: any) {
  const insets = useSafeAreaInsets();
  const { unreadCount } = useAppSelector((state: any) => state.notifications);
  const { conversations = [] } = useAppSelector((state: any) => state.chat || {});
  
  // Calculate unread chat count
  const unreadChatCount = Array.isArray(conversations) 
    ? conversations.reduce((count: number, conversation: any) => {
        return count + (conversation.unreadCount || 0);
      }, 0)
    : 0;

  return (
    <View style={{
      backgroundColor: 'white',
      borderTopWidth: 1,
      borderTopColor: '#E0E0E0',
      paddingBottom: insets.bottom,
      elevation: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
    }}>
      <View style={{
        flexDirection: 'row',
        height: 60,
        paddingTop: 5,
      }}>
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const label = options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
            ? options.title
            : route.name;

          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          let iconName: keyof typeof Ionicons.glyphMap;
          let badgeCount = 0;
          
          if (route.name === 'HomeStack') {
            iconName = isFocused ? 'home' : 'home-outline';
          } else if (route.name === 'SearchStack') {
            iconName = isFocused ? 'search' : 'search-outline';
          } else if (route.name === 'AddStack') {
            iconName = isFocused ? 'add-circle' : 'add-circle-outline';
          } else if (route.name === 'ChatStack') {
            iconName = isFocused ? 'chatbubbles' : 'chatbubbles-outline';
            badgeCount = unreadChatCount;
          } else if (route.name === 'ProfileStack') {
            iconName = isFocused ? 'person' : 'person-outline';
            badgeCount = unreadCount;
          } else {
            iconName = 'help-outline';
          }

          return (
            <TouchableOpacity 
              key={index} 
              style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
              onPress={onPress}
              activeOpacity={0.7}
            >
              <View style={{ position: 'relative' }}>
                <Ionicons
                  name={iconName}
                  size={24}
                  color={isFocused ? '#4CAF50' : 'gray'}
                />
                {badgeCount > 0 && (
                  <View style={{
                    position: 'absolute',
                    top: -4,
                    right: -4,
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: '#f44336',
                  }} />
                )}
              </View>
              <Text style={{
                color: isFocused ? '#4CAF50' : 'gray',
                fontSize: 12,
                marginTop: 2,
              }}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="Home" component={HomeScreen} />
      <HomeStack.Screen name="ProductDetails" component={ProductDetailsScreen} />
      <HomeStack.Screen name="Cart" component={CartScreen} />
      <HomeStack.Screen name="Checkout" component={CheckoutScreen} />
      <HomeStack.Screen name="AddAddress" component={AddAddressScreen} />
      <HomeStack.Screen name="OrderSuccess" component={OrderSuccessScreen} />
      <HomeStack.Screen name="MyOrders" component={MyOrdersScreen} />
      <HomeStack.Screen name="OrderDetails" component={OrderDetailsScreen} />
      <HomeStack.Screen name="MyAddresses" component={MyAddressesScreen} />
      <HomeStack.Screen name="AddressEdit" component={AddressEditScreen} />
    </HomeStack.Navigator>
  );
}

function SearchStackNavigator() {
  return (
    <SearchStack.Navigator screenOptions={{ headerShown: false }}>
      <SearchStack.Screen name="Search" component={SearchScreen} />
      <SearchStack.Screen name="SearchResults" component={SearchResultsScreen} />
    </SearchStack.Navigator>
  );
}

function AddStackNavigator() {
  return (
    <AddStack.Navigator screenOptions={{ headerShown: false }}>
      <AddStack.Screen name="AddProduct" component={AddProductScreen} />
      <AddStack.Screen name="AddProductDetails" component={AddProductDetailsScreen} />
      <AddStack.Screen name="ProductSaved" component={ProductSavedScreen} />
      <AddStack.Screen name="MyProducts" component={MyProductsScreen} />
      <AddStack.Screen name="ProductEdit" component={ProductEditScreen} />
    </AddStack.Navigator>
  );
}

function ChatStackNavigator() {
  return (
    <ChatStack.Navigator screenOptions={{ headerShown: false }}>
      <ChatStack.Screen name="Chats" component={ChatsScreen} />
      <ChatStack.Screen name="Chat" component={ChatScreen} />
      <ChatStack.Screen name="ChatSettings" component={ChatSettingsScreen} />
      <ChatStack.Screen name="CustomerSupport" component={CustomerSupportScreen} />
    </ChatStack.Navigator>
  );
}

function ProfileStackNavigator() {
  return (
    <ProfileStack.Navigator screenOptions={{ headerShown: false }}>
      <ProfileStack.Screen name="Profile" component={ProfileScreen} />
      <ProfileStack.Screen name="EditProfile" component={EditProfileScreen} />
      <ProfileStack.Screen name="Settings" component={SettingsScreen} />
      <ProfileStack.Screen name="FAQ" component={FAQScreen} />
      <ProfileStack.Screen name="CustomerService" component={CustomerServiceScreen} />
      <ProfileStack.Screen name="Notifications" component={NotificationsScreen} />
      <ProfileStack.Screen name="RentalRequests" component={RentalRequestsScreen} />
      <ProfileStack.Screen name="SellerDashboard" component={SellerDashboardScreen} />
    </ProfileStack.Navigator>
  );
}

export default function AppNavigator() {
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen 
        name="HomeStack" 
        component={HomeStackNavigator}
        options={{ tabBarLabel: t('home') }}
      />
      <Tab.Screen 
        name="SearchStack" 
        component={SearchStackNavigator}
        options={{ tabBarLabel: t('searchTab') }}
      />
      <Tab.Screen 
        name="AddStack" 
        component={AddStackNavigator}
        options={{ tabBarLabel: t('addTab') }}
      />
      <Tab.Screen 
        name="ChatStack" 
        component={ChatStackNavigator}
        options={{ tabBarLabel: t('chatTab') }}
      />
      <Tab.Screen 
        name="ProfileStack" 
        component={ProfileStackNavigator}
        options={{ tabBarLabel: t('profileTab') }}
      />
    </Tab.Navigator>
  );
}
