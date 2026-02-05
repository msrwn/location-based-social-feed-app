import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';

import { LoginScreen } from '../screens/Auth/LoginScreen';
import { SignupScreen } from '../screens/Auth/SignupScreen';
import { FeedScreen } from '../screens/Main/FeedScreen';
import { MapScreen } from '../screens/Main/MapScreen';
import { ProfileScreen } from '../screens/Main/ProfileScreen';
import { PostDetailScreen } from '../screens/Main/PostDetailScreen';
import { CreatePostScreen } from '../screens/Main/CreatePostScreen';

import { AuthStackParamList, MainTabParamList, RootStackParamList } from './types';
import { theme } from '../theme';
import { permissionService, LocationPermissionStatus } from '../services/permissionService';
import { PermissionRequestScreen } from '../screens/Main/PermissionRequestScreen';
import { useAuthStore } from '../store/authStore';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const MainTab = createBottomTabNavigator<MainTabParamList>();
const RootStack = createNativeStackNavigator<RootStackParamList>();

const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="Signup" component={SignupScreen} />
  </AuthStack.Navigator>
);

const TabNavigator = () => (
  <MainTab.Navigator
    screenOptions={{
      tabBarActiveTintColor: theme.colors.primary,
      tabBarInactiveTintColor: theme.colors.text.secondary,
      headerShown: true,
    }}
  >
    <MainTab.Screen name="Feed" component={FeedScreen} options={{ title: 'Nearby' }} />
    <MainTab.Screen name="Map" component={MapScreen} options={{ title: 'Map' }} />
    <MainTab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
  </MainTab.Navigator>
);

export const RootNavigator = () => {
  const { isAuthenticated, isLoading: isAuthLoading, restoreSession } = useAuthStore();
  const [permissionStatus, setPermissionStatus] = React.useState<LocationPermissionStatus | null>(
    null,
  );

  React.useEffect(() => {
    restoreSession();
    checkPermission();
  }, []);

  const checkPermission = async () => {
    const status = await permissionService.checkLocationPermission();
    setPermissionStatus(status);
  };

  if (permissionStatus === null || isAuthLoading) {
    return null; // Or a splash screen
  }

  const isLocationGranted = permissionService.isGranted(permissionStatus);

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        ) : !isLocationGranted ? (
          <RootStack.Screen name="Permission" options={{ headerShown: false }}>
            {() => <PermissionRequestScreen onPermissionStatusChange={checkPermission} />}
          </RootStack.Screen>
        ) : (
          <>
            <RootStack.Screen name="Main" component={TabNavigator} />
            <RootStack.Screen
              name="PostDetail"
              component={PostDetailScreen}
              options={{ headerShown: true, title: 'Post' }}
            />
            <RootStack.Screen
              name="CreatePost"
              component={CreatePostScreen}
              options={{
                headerShown: false,
                presentation: 'modal',
              }}
            />
          </>
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};
