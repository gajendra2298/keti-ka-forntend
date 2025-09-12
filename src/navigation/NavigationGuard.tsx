import React, { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useAppSelector } from '../store';
import { RootStackParamList } from '../types/navigation';
import { navigationService } from './NavigationService';

type NavigationGuardProps = {
  children: React.ReactNode;
};

type NavigationGuardNavigationProp = StackNavigationProp<RootStackParamList>;

export default function NavigationGuard({ children }: NavigationGuardProps) {
  const navigation = useNavigation<NavigationGuardNavigationProp>();
  const { isAuthenticated, isLoading, user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    // Only handle navigation when authentication state is determined
    if (!isLoading) {
      if (!isAuthenticated) {
        // User is not authenticated, redirect to auth
        navigation.replace('Auth');
      } else if (isAuthenticated && user) {
        // User is authenticated, ensure they're in the app
        const currentRoute = navigationService.getCurrentRoute();
        if (currentRoute === 'Auth' || currentRoute === 'Splash') {
          navigation.replace('App');
        }
      }
    }
  }, [isAuthenticated, isLoading, user, navigation]);

  // Show loading or children based on authentication state
  if (isLoading) {
    return null; // Let the splash screen handle loading
  }

  if (!isAuthenticated) {
    return null; // Will be redirected to auth
  }

  return <>{children}</>;
}

// Higher-order component for protecting routes
export function withAuthGuard<P extends object>(
  Component: React.ComponentType<P>
) {
  return function AuthGuardedComponent(props: P) {
    return (
      <NavigationGuard>
        <Component {...props} />
      </NavigationGuard>
    );
  };
}

// Hook for checking authentication status
export function useAuthGuard() {
  const { isAuthenticated, isLoading, user } = useAppSelector((state) => state.auth);
  const navigation = useNavigation<NavigationGuardNavigationProp>();

  const requireAuth = () => {
    if (!isAuthenticated) {
      navigation.navigate('Auth');
      return false;
    }
    return true;
  };

  const requireGuest = () => {
    if (isAuthenticated) {
      navigation.navigate('App');
      return false;
    }
    return true;
  };

  return {
    isAuthenticated,
    isLoading,
    user,
    requireAuth,
    requireGuest,
  };
}

// Hook for navigation with authentication checks
export function useAuthenticatedNavigation() {
  const { requireAuth } = useAuthGuard();
  const navigation = useNavigation<NavigationGuardNavigationProp>();

  const navigateWithAuth = (screen: keyof RootStackParamList, params?: any) => {
    if (requireAuth()) {
      navigation.navigate(screen, params);
    }
  };

  const navigateToTabWithAuth = (tabName: string, screenName: string, params?: any) => {
    if (requireAuth()) {
      navigation.navigate('App', { screen: tabName, params: { screen: screenName, params } });
    }
  };

  return {
    navigateWithAuth,
    navigateToTabWithAuth,
  };
}
