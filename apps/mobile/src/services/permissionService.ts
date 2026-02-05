import { Platform } from 'react-native';
import {
  check,
  request,
  PERMISSIONS,
  RESULTS,
  PermissionStatus,
} from 'react-native-permissions';

export type LocationPermissionStatus = PermissionStatus;

const LOCATION_PERMISSION = Platform.select({
  ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
  android: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
})!;

export const permissionService = {
  checkLocationPermission: async (): Promise<LocationPermissionStatus> => {
    try {
      return await check(LOCATION_PERMISSION);
    } catch (error) {
      console.error('Error checking location permission:', error);
      return RESULTS.DENIED;
    }
  },

  requestLocationPermission: async (): Promise<LocationPermissionStatus> => {
    try {
      return await request(LOCATION_PERMISSION);
    } catch (error) {
      console.error('Error requesting location permission:', error);
      return RESULTS.DENIED;
    }
  },

  isGranted: (status: LocationPermissionStatus): boolean => {
    return status === RESULTS.GRANTED || status === RESULTS.LIMITED;
  },

  shouldShowRationale: (status: LocationPermissionStatus): boolean => {
    return status === RESULTS.DENIED;
  },
};
