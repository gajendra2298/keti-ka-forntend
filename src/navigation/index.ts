// Export all navigation components and utilities
export { default as AppNavigator } from './AppNavigator';
export { default as AuthNavigator } from './AuthNavigator';
export { default as NavigationGuard, withAuthGuard, useAuthGuard, useAuthenticatedNavigation } from './NavigationGuard';
export { navigationService, navigationRef, NavigationHelpers } from './NavigationService';

// Re-export navigation types for convenience
export type {
  RootStackParamList,
  AuthStackParamList,
  AppTabParamList,
  HomeStackParamList,
  SearchStackParamList,
  AddStackParamList,
  ChatStackParamList,
  ProfileStackParamList,
  NavigationParams,
} from '../types/navigation';
