import { createNavigationContainerRef, CommonActions, StackActions } from '@react-navigation/native';
import { RootStackParamList, AppTabParamList } from '../types/navigation';

// Create a navigation reference
export const navigationRef = createNavigationContainerRef<RootStackParamList>();

// Navigation service class
class NavigationService {
  // Navigate to a specific screen
  navigate<T extends keyof RootStackParamList>(
    name: T,
    params?: RootStackParamList[T]
  ) {
    if (navigationRef.isReady()) {
      navigationRef.navigate(name, params);
    }
  }

  // Navigate to a tab screen
  navigateToTab<T extends keyof AppTabParamList>(
    name: T,
    params?: AppTabParamList[T]
  ) {
    if (navigationRef.isReady()) {
      navigationRef.navigate('App', { screen: name, params });
    }
  }

  // Go back to previous screen
  goBack() {
    if (navigationRef.isReady() && navigationRef.canGoBack()) {
      navigationRef.goBack();
    }
  }

  // Reset navigation stack
  reset(routeName: keyof RootStackParamList, params?: any) {
    if (navigationRef.isReady()) {
      navigationRef.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: routeName, params }],
        })
      );
    }
  }

  // Replace current screen
  replace<T extends keyof RootStackParamList>(
    name: T,
    params?: RootStackParamList[T]
  ) {
    if (navigationRef.isReady()) {
      navigationRef.dispatch(StackActions.replace(name, params));
    }
  }

  // Push a new screen
  push<T extends keyof RootStackParamList>(
    name: T,
    params?: RootStackParamList[T]
  ) {
    if (navigationRef.isReady()) {
      navigationRef.dispatch(StackActions.push(name, params));
    }
  }

  // Pop to top
  popToTop() {
    if (navigationRef.isReady()) {
      navigationRef.dispatch(StackActions.popToTop());
    }
  }

  // Get current route name
  getCurrentRoute() {
    if (navigationRef.isReady()) {
      return navigationRef.getCurrentRoute()?.name;
    }
    return null;
  }

  // Check if navigation is ready
  isReady() {
    return navigationRef.isReady();
  }
}

// Export singleton instance
export const navigationService = new NavigationService();

// Helper functions for common navigation patterns
export const NavigationHelpers = {
  // Navigate to product details
  goToProductDetails: (productId: string) => {
    navigationService.navigateToTab('HomeStack', {
      screen: 'ProductDetails',
      params: { productId }
    });
  },

  // Navigate to order details
  goToOrderDetails: (orderId: string) => {
    navigationService.navigateToTab('HomeStack', {
      screen: 'OrderDetails',
      params: { orderId }
    });
  },

  // Navigate to chat
  goToChat: (chatId: string, userName: string, recipientId: string) => {
    navigationService.navigateToTab('ChatStack', {
      screen: 'Chat',
      params: { chatId, userName, recipientId }
    });
  },

  // Navigate to edit profile
  goToEditProfile: () => {
    navigationService.navigateToTab('ProfileStack', {
      screen: 'EditProfile'
    });
  },

  // Navigate to my products
  goToMyProducts: () => {
    navigationService.navigateToTab('AddStack', {
      screen: 'MyProducts'
    });
  },

  // Navigate to my orders
  goToMyOrders: () => {
    navigationService.navigateToTab('HomeStack', {
      screen: 'MyOrders'
    });
  },

  // Navigate to my addresses
  goToMyAddresses: () => {
    navigationService.navigateToTab('HomeStack', {
      screen: 'MyAddresses'
    });
  },

  // Navigate to notifications
  goToNotifications: () => {
    navigationService.navigateToTab('ProfileStack', {
      screen: 'Notifications'
    });
  },

  // Navigate to rental requests
  goToRentalRequests: () => {
    navigationService.navigateToTab('ProfileStack', {
      screen: 'RentalRequests'
    });
  },

  // Navigate to cart
  goToCart: () => {
    navigationService.navigateToTab('HomeStack', {
      screen: 'Cart'
    });
  },

  // Navigate to checkout
  goToCheckout: () => {
    navigationService.navigateToTab('HomeStack', {
      screen: 'Checkout'
    });
  },

  // Navigate to add product
  goToAddProduct: () => {
    navigationService.navigateToTab('AddStack', {
      screen: 'AddProduct'
    });
  },

  // Navigate to search
  goToSearch: () => {
    navigationService.navigateToTab('SearchStack', {
      screen: 'Search'
    });
  },

  // Navigate to profile
  goToProfile: () => {
    navigationService.navigateToTab('ProfileStack', {
      screen: 'Profile'
    });
  },

  // Navigate to chats
  goToChats: () => {
    navigationService.navigateToTab('ChatStack', {
      screen: 'Chats'
    });
  },

  // Navigate to home
  goToHome: () => {
    navigationService.navigateToTab('HomeStack', {
      screen: 'Home'
    });
  },

  // Navigate to settings
  goToSettings: () => {
    navigationService.navigateToTab('ProfileStack', {
      screen: 'Settings'
    });
  },

  // Navigate to FAQ
  goToFAQ: () => {
    navigationService.navigateToTab('ProfileStack', {
      screen: 'FAQ'
    });
  },

  // Navigate to customer service
  goToCustomerService: () => {
    navigationService.navigateToTab('ProfileStack', {
      screen: 'CustomerService'
    });
  },

  // Navigate to customer support chat
  goToCustomerSupport: () => {
    navigationService.navigateToTab('ChatStack', {
      screen: 'CustomerSupport'
    });
  },

  // Navigate to edit address
  goToEditAddress: (address: any) => {
    navigationService.navigateToTab('HomeStack', {
      screen: 'AddressEdit',
      params: { address }
    });
  },

  // Navigate to edit product
  goToEditProduct: (product: any) => {
    navigationService.navigateToTab('AddStack', {
      screen: 'ProductEdit',
      params: { product }
    });
  },

  // Navigate to add address
  goToAddAddress: () => {
    navigationService.navigateToTab('HomeStack', {
      screen: 'AddAddress'
    });
  },

  // Navigate to order success
  goToOrderSuccess: (orderId: string) => {
    navigationService.navigateToTab('HomeStack', {
      screen: 'OrderSuccess',
      params: { orderId }
    });
  },

  // Navigate to product saved
  goToProductSaved: (productId: string) => {
    navigationService.navigateToTab('AddStack', {
      screen: 'ProductSaved',
      params: { productId }
    });
  },

  // Navigate to search results
  goToSearchResults: (query: string, filters?: any) => {
    navigationService.navigateToTab('SearchStack', {
      screen: 'SearchResults',
      params: { query, filters }
    });
  },

  // Navigate to category products
  goToCategoryProducts: (categoryId: string, categoryName: string) => {
    navigationService.navigateToTab('HomeStack', {
      screen: 'CategoryProducts',
      params: { categoryId, categoryName }
    });
  },

  // Navigate to seller profile
  goToSellerProfile: (sellerId: string) => {
    navigationService.navigateToTab('HomeStack', {
      screen: 'SellerProfile',
      params: { sellerId }
    });
  },

  // Navigate to new chat
  goToNewChat: () => {
    navigationService.navigateToTab('ChatStack', {
      screen: 'NewChat'
    });
  },

  // Navigate to chat settings
  goToChatSettings: (chatId: string) => {
    navigationService.navigateToTab('ChatStack', {
      screen: 'ChatSettings',
      params: { chatId }
    });
  },

  // Navigate to product analytics
  goToProductAnalytics: (productId: string) => {
    navigationService.navigateToTab('AddStack', {
      screen: 'ProductAnalytics',
      params: { productId }
    });
  },

  // Navigate to filter screen
  goToFilterScreen: (onApplyFilters: (filters: any) => void) => {
    navigationService.navigateToTab('SearchStack', {
      screen: 'FilterScreen',
      params: { onApplyFilters }
    });
  },

  // Navigate to category screen
  goToCategoryScreen: () => {
    navigationService.navigateToTab('SearchStack', {
      screen: 'CategoryScreen'
    });
  },

  // Navigate to about
  goToAbout: () => {
    navigationService.navigateToTab('ProfileStack', {
      screen: 'About'
    });
  },

  // Navigate to privacy policy
  goToPrivacyPolicy: () => {
    navigationService.navigateToTab('ProfileStack', {
      screen: 'PrivacyPolicy'
    });
  },

  // Navigate to terms of service
  goToTermsOfService: () => {
    navigationService.navigateToTab('ProfileStack', {
      screen: 'TermsOfService'
    });
  },

  // Navigate to help
  goToHelp: () => {
    navigationService.navigateToTab('ProfileStack', {
      screen: 'Help'
    });
  },

  // Navigate to language settings
  goToLanguageSettings: () => {
    navigationService.navigateToTab('ProfileStack', {
      screen: 'LanguageSettings'
    });
  },

  // Navigate to theme settings
  goToThemeSettings: () => {
    navigationService.navigateToTab('ProfileStack', {
      screen: 'ThemeSettings'
    });
  },

  // Navigate to forgot password
  goToForgotPassword: () => {
    navigationService.navigate('Auth', { screen: 'ForgotPassword' });
  },

  // Navigate to reset password
  goToResetPassword: (token: string) => {
    navigationService.navigate('Auth', { screen: 'ResetPassword', params: { token } });
  },

  // Navigate to login
  goToLogin: () => {
    navigationService.navigate('Auth', { screen: 'Login' });
  },

  // Navigate to signup
  goToSignup: () => {
    navigationService.navigate('Auth', { screen: 'Signup' });
  },

  // Navigate to app (main app)
  goToApp: () => {
    navigationService.navigate('App');
  },

  // Navigate to splash
  goToSplash: () => {
    navigationService.navigate('Splash');
  },

  // Reset to auth stack
  resetToAuth: () => {
    navigationService.reset('Auth');
  },

  // Reset to app stack
  resetToApp: () => {
    navigationService.reset('App');
  },

  // Reset to splash
  resetToSplash: () => {
    navigationService.reset('Splash');
  }
};

export default NavigationService;
